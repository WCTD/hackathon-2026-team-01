// Copies real code from the repository into src/data/snippets.json, with true line numbers, for the code review video.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const read = (file) => readFileSync(repo + file, "utf8").split("\n");
const git = (...args) => execFileSync("git", args, { cwd: repo, encoding: "utf8" });
const strip = (text) => text.replace(/\u001b\[[0-9;]*m/g, "");

function range(file, from, to) {
  const lines = read(file);
  const start = lines.findIndex((line) => from.test(line));
  if (start < 0) throw new Error(`${file}: no line matches ${from}`);
  let end = to ? lines.findIndex((line, i) => i > start && to.test(line)) : lines.length;
  if (end < 0) end = lines.length;
  while (end > start && lines[end - 1].trim() === "") end--;
  return { file, start: start + 1, lines: lines.slice(start, end), kind: "code" };
}

function diff(commit, file, keep) {
  const out = git("show", "--format=", "--unified=1", commit, "--", file).split("\n");
  const body = out.filter((line) => !/^(diff --git|index |--- |\+\+\+ )/.test(line));
  const lines = keep ? body.filter((line, i) => keep(line, i, body)) : body;
  return { file: `${file} (${commit})`, start: 0, lines: lines.filter((l, i, a) => !(l === "" && i === a.length - 1)), kind: "diff" };
}

const tests = (() => {
  try { return strip(readFileSync("/tmp/v0-test.txt", "utf8")).split("\n").filter((l) => l.trim()).slice(-14); } catch { return []; }
})();

const log = git("show", "-s", "--format=%h %an: %s%n%(trailers:key=Co-authored-by,valueonly,separator=%x2C )", "d0de739", "981efc7", "a9a2156", "2b86ce2", "24a8689", "3df11f8", "dd89339", "71c3ec4").split("\n").filter((l) => l.trim()).map((l) => (/^[0-9a-f]{7} /.test(l) ? l : `        Co-authored-by: ${l}`));

const snippets = {
  tree: {
    file: "README.md, Repository",
    start: 0,
    kind: "text",
    lines: read("README.md").slice(read("README.md").findIndex((l) => l.startsWith("kreationale/  ")), read("README.md").findIndex((l) => l.startsWith(".github/workflows/")) + 1),
  },
  loop: range("kreationale/src/core/tutor.ts", /^export async function takeTurn/, /^const MESSAGE_TYPE/),
  seal: range("kreationale/src/core/seal.ts", /^export function hashOf/),
  check: range("kreationale/src/core/kreguard.ts", /^export function check\(/, /^export function /),
  italian: {
    ...diff("24a8689", "kreationale/src/core/text.ts"),
    extra: diff("24a8689", "kreationale/src/core/extract.ts").lines,
  },
  prime: diff("3df11f8", "kreationale/public/playground/app.js", (line) => /prime|isP|found\.size|nx|chosen\*chosen|smallest number/i.test(line) && /^[-+]/.test(line)),
  training: { file: "README.md, Trained on one laptop", start: 0, kind: "text", lines: read("README.md").filter((l) => l.startsWith("| Held-out prompts") || l.startsWith("| 294 ") || l.startsWith("| 221 ") || l.startsWith("| Useful hints") || l.startsWith("| Ordinary requests answered")) },
  tests: { file: "kreationale $ pnpm test", start: 0, kind: "term", lines: tests },
  workflow: range(".github/workflows/publish-site.yml", /^jobs:/),
  log: { file: "git log, WCTD/hackathon-2026-team-01", start: 0, kind: "term", lines: log },
};
writeFileSync(new URL("../src/data/snippets.json", import.meta.url), JSON.stringify(snippets, null, 1) + "\n");
for (const [k, v] of Object.entries(snippets)) console.log(k, v.file, v.start, v.lines.length);
