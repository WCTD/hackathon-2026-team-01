import { interpolate } from "remotion";
import { scenes, totalFrames } from "./timeline";

const UNDER = 0.13;
const OPEN = 0.3;
const FINALE = 0.62;
const ATTACK = 6;
const RELEASE = 14;

const speech = scenes.flatMap((scene) => scene.lines.map((cue) => [scene.from + cue.from, scene.from + cue.from + cue.frames] as const));
const finale = scenes[scenes.length - 1]!;
const lastWord = speech[speech.length - 1]![1];

const ducked = (frame: number) => {
  let duck = 0;
  for (const [start, end] of speech) {
    if (frame < start - ATTACK || frame > end + RELEASE) continue;
    const into = interpolate(frame, [start - ATTACK, start], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const out = interpolate(frame, [end, end + RELEASE], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    duck = Math.max(duck, Math.min(into, out));
  }
  return duck;
};

export const musicVolume = (frame: number) => {
  const open = frame < finale.from ? OPEN : interpolate(frame, [lastWord, lastWord + 20], [OPEN, FINALE], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const level = open + (UNDER - open) * ducked(frame);
  const fadeIn = interpolate(frame, [0, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [totalFrames - 50, totalFrames - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return level * fadeIn * fadeOut;
};
