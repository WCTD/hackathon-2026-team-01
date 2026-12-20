// Levels the narration to -16 LUFS with a ceiling, copies the video stream, and moves the index to the front.
import { execFileSync, spawnSync } from "node:child_process";

const [input = "out/render.mp4", output = "out/kreationale-judges-draft4.mp4"] = process.argv.slice(2);
const TARGET = -16;
const CEILING = -1.5;

export function measure(file, filter = "") {
  const run = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-vn", "-af", `${filter ? `${filter},` : ""}ebur128=peak=true`, "-f", "null", "-"], { encoding: "utf8" });
  const summary = run.stderr.slice(run.stderr.lastIndexOf("Summary:"));
  return { loudness: Number(/I:\s+(-?[\d.]+) LUFS/.exec(summary)[1]), peak: Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(summary)[1]) };
}

const chain = (gain) => `volume=${gain.toFixed(2)}dB,alimiter=limit=${(10 ** (CEILING / 20)).toFixed(4)}:attack=5:release=60:level=false`;

const before = measure(input);
let gain = TARGET - before.loudness;
gain += TARGET - measure(input, chain(gain)).loudness;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", input, "-c:v", "copy", "-af", chain(gain), "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", output]);
console.log(JSON.stringify({ before, gainDb: Number(gain.toFixed(2)), after: measure(output) }));
