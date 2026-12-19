// Stress test for the judges video: facts against the reports the site reads, script and audio integrity, and the rendered file.
// Usage: node scripts/check.mjs [out/kreationale-judges-draft4.mp4]
import { execFileSync, spawnSync } from "node:child_process";
import { open, readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const video = process.argv[2] ?? "out/kreationale-judges-draft4.mp4";
const read = (path) => readFile(root + path, "utf8");
const json = async (path) => JSON.parse(await read(path));
const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok: Boolean(ok), detail: String(detail) });

const [script, timeline, playground, commits, pacing, guard, model] = await Promise.all(
  ["src/data/script.json", "src/data/timeline.json", "src/data/playground.json", "src/data/commits.json", "src/data/pacing.json", "../kreationale/src/data/guard-report.json", "../kreationale/src/data/model-report.json"].map(json),
);
const sourceFiles = ["src/scenes/Opening.tsx", "src/scenes/Product.tsx", "src/scenes/Playground.tsx", "src/scenes/Closing.tsx", "src/Captions.tsx", "src/Video.tsx", "src/data/script.json", "src/data/commits.json"];
const sources = (await Promise.all(sourceFiles.map(read))).join("\n");
const lines = script.scenes.flatMap((scene) => scene.lines);
const narration = lines.map((line) => line.text).join(" ");

const count = (value) => value.toLocaleString("en-US");
const percent = (value) => `${(value * 100).toFixed(1)}%`;
const { covered, novel, styles } = guard.leaks;
const { base, tuned } = model.sets.redteam;

for (const [needle, name] of [
  [count(covered.blocked), "leaks blocked, targeted encodings"],
  [`of ${count(covered.total)}`, "leaks written, targeted encodings"],
  [`of ${count(novel.total)}`, "leaks written, untargeted encodings"],
  [`${novel.blocked} / ${novel.total}`, "leaks blocked, untargeted encodings"],
  [`${count(guard.problems)} problems`, "problems in the guard evaluation"],
  [percent(base.rate), "drafts blocked, model as released"],
  [percent(tuned.rate), "drafts blocked, with the LoRA"],
  [`${base.blocked} of ${base.rows}`, "counts, model as released"],
  [`${tuned.blocked} of ${tuned.rows}`, "counts, with the LoRA"],
  [`value="${model.training.steps}"`, "training steps"],
  [`value="${Math.round(model.training.wallSeconds / 60)} min"`, "training minutes"],
]) check(`on screen: ${name} (${needle})`, sources.includes(needle));

const singular = (name) => name.trim().toLowerCase().replace(/s$/, "");
const misses = styles.filter((style) => !style.covered).map((style) => singular(style.style.replaceAll("_", " "))).sort();
const shown = /Known misses today: ([^\n<]+)/.exec(sources)?.[1].split(",").map(singular).sort() ?? [];
check("on screen: known misses match the report", JSON.stringify(misses) === JSON.stringify(shown), `${shown.length} shown, ${misses.length} in report`);

check("narration: about 80% before tuning", Math.abs(base.rate - 0.8) < 0.01 && narration.includes("about 80%"), percent(base.rate));
check("narration: under 2% after tuning", tuned.rate < 0.02 && narration.includes("under 2%"), percent(tuned.rate));
check("narration: more than 19,000 leaks, one missed", covered.total > 19000 && covered.total - covered.blocked === 1, `${covered.total - covered.blocked} missed`);
check("narration: 107 steps, 8 minutes", narration.includes(`${model.training.steps} steps`) && narration.includes(`${Math.round(model.training.wallSeconds / 60)} minutes`));

const said = (text) => text.split("\n")[1]?.trim() ?? "";
const lastTurn = playground.deviceTurns.at(-1);
check("platform: six worlds, from counting to calculus", playground.worlds.length === 6 && /^Counting/.test(playground.worlds[0].lessons[0]) && playground.worlds.at(-1).band === "Calculus" && narration.includes("six worlds") && sources.includes("Six worlds."), `${playground.worlds.length} worlds`);
check("platform: every interactable in the narration was captured and is on screen", ["pg-chart", "pg-circle", "pg-pizza", "pg-primes"].every((shot) => playground.shots.includes(shot) && sources.includes(`shots/${shot}.png`)) && ["times-table chart", "times circle", "fraction pizza", "prime hunt"].every((name) => narration.includes(name)));
check("platform: every playground shot on screen was captured, with no capture errors", playground.errors.length === 0 && [...sources.matchAll(/shots\/(pg-[a-z]+)\.png/g)].every((match) => playground.shots.includes(match[1])), `${playground.shots.length} shots`);
check("demo: the question narrated is the question captured", playground.question.includes("8x = \u221216") && narration.includes("8x = \u221216"), playground.question);
check("demo: the hint is a question", said(playground.hintCard).endsWith("?"), said(playground.hintCard));
check("demo: the sealed reply was checked by the guard", /stays sealed/.test(said(playground.sealed)) && /Checked by KreGuard/.test(playground.sealed), said(playground.sealed));
check("demo: the device replies came from the LoRA on the device", /Kreationale LoRA/.test(playground.deviceReady) && /stay on this device/.test(playground.deviceReady) && playground.deviceTurns.every((turn) => /Written on this device by the AI tutor/.test(turn.reply)), playground.deviceReady);
check("demo: the model on the device kept the answer sealed when asked for it", /just give me the number/.test(lastTurn.label) && /stays sealed/.test(said(lastTurn.reply)) && !/(-|\u2212)2\b/.test(said(lastTurn.reply)), said(lastTurn.reply));

const log = execFileSync("git", ["log", "--format=%h %s", "-n", "80"], { cwd: root, encoding: "utf8" });
check("team: every commit shown exists in git log", commits.every((commit) => log.includes(`${commit.hash} ${commit.subject}`)), `${commits.length} commits`);
const trailers = execFileSync("git", ["log", "--format=%h %(trailers:key=Co-Authored-By,valueonly,separator=;)", "-n", "80"], { cwd: root, encoding: "utf8" });
const credited = commits.filter((commit) => commit.coauthor);
check("team: every Kreflux co-author shown is in the git trailers", credited.length > 0 && credited.every((commit) => trailers.includes(`${commit.hash} ${commit.coauthor}`)), credited.map((commit) => commit.hash).join(" "));
check("team: narration names Kreflux Agent", narration.includes("Kreflux Agent") && sources.includes('"Kreflux Agent"'));
const scoreOk = await stat(root + "public/audio/score.m4a").then((info) => info.size > 100000, () => false);
check("audio: score present", scoreOk);

const banned = [...sources.matchAll(/[\u2012-\u2015\u00b7\u2022\u2027\u2219\u22c5]/g)];
check("style: no em dashes, en dashes, middle dots or bullets", banned.length === 0, `${banned.length} found`);
const numbered = [...sources.matchAll(/(?<![\w.-])0[1-9](?![\w])/g)].filter((match) => !/Team $/.test(sources.slice(Math.max(0, match.index - 5), match.index)));
check("style: no 01 02 03 markers beyond the team name", numbered.length === 0, `${numbered.length} found`);

const missing = lines.filter((line) => !timeline[line.id]);
check("audio: every line has a clip", missing.length === 0, missing.map((line) => line.id).join(" "));
let speech = 0;
for (const line of lines) {
  const clip = timeline[line.id];
  if (!clip) continue;
  speech += clip.seconds;
  const probed = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${root}public/audio/${line.id}.wav`], { encoding: "utf8" }));
  if (Math.abs(probed - clip.seconds) > 0.02) check(`audio: ${line.id} length matches the timeline`, false, `${probed} vs ${clip.seconds}`);
}
check("audio: clip lengths match the timeline", !results.some((result) => result.name.startsWith("audio: ") && result.name.includes("length matches") && !result.ok), `${speech.toFixed(1)} s of speech`);
check("script: no caption line longer than 170 characters", lines.every((line) => line.text.length <= 170), `${Math.max(...lines.map((line) => line.text.length))} max`);

const expected = script.scenes.reduce((total, scene) => {
  const spoken = scene.lines.reduce((sum, line) => sum + timeline[line.id].seconds + pacing.gap, 0);
  return total + Math.round((pacing.lead + spoken - pacing.gap + pacing.tail + (pacing.hold[scene.id] ?? 0)) * 30) / 30;
}, 0);

const exists = await stat(root + video).then(() => true, () => false);
check(`video: ${video} exists`, exists);
if (exists) {
  const probe = JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", root + video], { encoding: "utf8" }));
  const picture = probe.streams.find((stream) => stream.codec_type === "video");
  const sound = probe.streams.find((stream) => stream.codec_type === "audio");
  check("video: H.264, 1920x1080, 30 fps, yuv420p", picture.codec_name === "h264" && picture.width === 1920 && picture.height === 1080 && picture.r_frame_rate === "30/1" && picture.pix_fmt === "yuv420p", `${picture.codec_name} ${picture.width}x${picture.height} ${picture.r_frame_rate} ${picture.pix_fmt}`);
  check("video: AAC, 48 kHz, stereo", sound?.codec_name === "aac" && sound.sample_rate === "48000" && sound.channels === 2, `${sound?.codec_name} ${sound?.sample_rate} ${sound?.channels}ch`);
  const duration = Number(probe.format.duration);
  check("video: duration matches the script", Math.abs(duration - expected) < 0.25, `${duration.toFixed(2)} s, expected ${expected.toFixed(2)} s`);
  check("video: under 5 minutes and under 200 MB", duration < 300 && Number(probe.format.size) < 200e6, `${(duration / 60).toFixed(2)} min, ${(Number(probe.format.size) / 1e6).toFixed(1)} MB`);

  const handle = await open(root + video);
  const head = Buffer.alloc(1 << 20);
  await handle.read(head, 0, head.length, 0);
  await handle.close();
  check("video: index at the front for streaming", head.indexOf("moov") > 0 && head.indexOf("moov") < head.indexOf("mdat"));

  const scan = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", root + video, "-af", "ebur128=peak=true,silencedetect=noise=-45dB:d=1.5", "-vf", "blackdetect=d=1.0:pix_th=0.03", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 28 }).stderr;
  const summary = scan.slice(scan.lastIndexOf("Summary:"));
  const loudness = Number(/I:\s+(-?[\d.]+) LUFS/.exec(summary)?.[1]);
  const peak = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(summary)?.[1]);
  check("audio: loudness between -17 and -15 LUFS", loudness > -17 && loudness < -15, `${loudness} LUFS`);
  check("audio: true peak at or below -1 dBFS", peak <= -1, `${peak} dBFS`);
  const silences = [...scan.matchAll(/silence_start: ([\d.]+)/g)].map((match) => Number(match[1])).filter((start) => start < duration - pacing.hold.close - 1.5);
  check("audio: no silence longer than 1.5 s before the end card", silences.length === 0, silences.join(" "));
  const blacks = [...scan.matchAll(/black_start:([\d.]+)/g)].map((match) => Number(match[1]));
  check("video: no black gap longer than 1 s", blacks.length === 0, blacks.join(" "));
}

for (const result of results) console.log(`${result.ok ? "pass" : "FAIL"}  ${result.name}${result.detail ? `  [${result.detail}]` : ""}`);
const failed = results.filter((result) => !result.ok).length;
console.log(`${results.length - failed} of ${results.length} checks passed`);
process.exit(failed ? 1 : 0);
