import pacing from "./data/pacing.json";
import script from "./data/script.json";
import clips from "./data/timeline.json";
import { FPS } from "./theme";

export type Cue = { id: string; text: string; from: number; frames: number };
export type SceneTiming = {
  id: string;
  from: number;
  frames: number;
  lines: Cue[];
  at: (id: string, fraction?: number) => number;
};

const { lead: LEAD, gap: GAP, tail: TAIL } = pacing;
const HOLD: Record<string, number> = pacing.hold;
const seconds = clips as Record<string, { seconds: number }>;
const toFrames = (value: number) => Math.round(value * FPS);

let cursor = 0;
export const scenes: SceneTiming[] = script.scenes.map((scene) => {
  let clock = LEAD;
  const lines: Cue[] = scene.lines.map((line) => {
    const clip = seconds[line.id];
    if (!clip) throw new Error(`No narration clip for ${line.id}. Run pnpm tts.`);
    const cue = { id: line.id, text: line.text, from: toFrames(clock), frames: toFrames(clip.seconds) };
    clock += clip.seconds + GAP;
    return cue;
  });
  const find = (id: string) => {
    const cue = lines.find((line) => line.id === id);
    if (!cue) throw new Error(`Unknown cue ${id}`);
    return cue;
  };
  const timing: SceneTiming = {
    id: scene.id,
    from: cursor,
    frames: toFrames(clock - GAP + TAIL + (HOLD[scene.id] ?? 0)),
    lines,
    at: (id, fraction = 0) => find(id).from + Math.round(find(id).frames * fraction),
  };
  cursor += timing.frames;
  return timing;
});

export const totalFrames = cursor;
