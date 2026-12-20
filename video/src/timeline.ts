import pacing from "./data/pacing.json";
import review from "./data/review.json";
import reviewClips from "./data/review-timeline.json";
import script from "./data/script.json";
import clips from "./data/timeline.json";
import { FPS } from "./theme";

export type Cue = { id: string; text: string; from: number; frames: number; hl?: string[] };
export type SceneTiming = {
  id: string;
  from: number;
  frames: number;
  lines: Cue[];
  at: (id: string, fraction?: number) => number;
};
type Pacing = { lead: number; gap: number; tail: number; hold?: Record<string, number> };
type Script = { scenes: { id: string; lines: { id: string; text: string; hl?: string[] }[] }[] };

const toFrames = (value: number) => Math.round(value * FPS);

export function buildTimeline(source: Script, timing: Record<string, { seconds: number }>, pace: Pacing): { scenes: SceneTiming[]; total: number } {
  const hold = pace.hold ?? {};
  let cursor = 0;
  const built = source.scenes.map((scene) => {
    let clock = pace.lead;
    const lines: Cue[] = scene.lines.map((line) => {
      const clip = timing[line.id];
      if (!clip) throw new Error(`No narration clip for ${line.id}. Run pnpm tts.`);
      const cue = { id: line.id, text: line.text, from: toFrames(clock), frames: toFrames(clip.seconds), hl: line.hl };
      clock += clip.seconds + pace.gap;
      return cue;
    });
    const find = (id: string) => {
      const cue = lines.find((line) => line.id === id);
      if (!cue) throw new Error(`Unknown cue ${id}`);
      return cue;
    };
    const t: SceneTiming = {
      id: scene.id,
      from: cursor,
      frames: toFrames(clock - pace.gap + pace.tail + (hold[scene.id] ?? 0)),
      lines,
      at: (id, fraction = 0) => find(id).from + Math.round(find(id).frames * fraction),
    };
    cursor += t.frames;
    return t;
  });
  return { scenes: built, total: cursor };
}

const judges = buildTimeline(script, clips as Record<string, { seconds: number }>, pacing);
export const scenes = judges.scenes;
export const totalFrames = judges.total;

const code = buildTimeline(review as Script, reviewClips as Record<string, { seconds: number }>, (review as unknown as { pacing: Pacing }).pacing);
export const reviewScenes = code.scenes;
export const reviewFrames = code.total;
