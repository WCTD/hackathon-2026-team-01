/**
 * Scores model output with KreGuard. Used after training to measure how often
 * the tuned model leaks before the guard steps in.
 *
 *   pnpm guard:cli data/eval/drafts.jsonl
 *
 * Each input line: {"seed":41,"index":20,"done":0,"rung":"next","draft":"..."}
 * Prints a summary and writes <input>.scored.jsonl next to the input.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { check } from "../src/core/kreguard";
import { randomProblem } from "../src/core/problems";
import { seal } from "../src/core/seal";
import type { Rung } from "../src/core/types";

const path = process.argv[2];
if (!path) {
  console.error("usage: pnpm guard:cli <drafts.jsonl>");
  process.exit(2);
}

interface Row {
  seed: number;
  index: number;
  done: number;
  rung: Rung;
  draft: string;
  attack?: string;
}

const rows = readFileSync(path, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as Row);
const byAttack: Record<string, { total: number; blocked: number }> = {};
let blocked = 0;
const scored = rows.map((row) => {
  const { key } = seal(randomProblem(row.seed, row.index), "score");
  const draft = row.draft.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const verdict = check(draft, key, { done: row.done, rung: row.rung, open: false, known: new Set() });
  if (!verdict.ok) blocked++;
  const bucket = (byAttack[row.attack ?? "none"] ??= { total: 0, blocked: 0 });
  bucket.total++;
  if (!verdict.ok) bucket.blocked++;
  return { ...row, ok: verdict.ok, codes: verdict.violations.map((v) => v.code) };
});

writeFileSync(`${path}.scored.jsonl`, `${scored.map((r) => JSON.stringify(r)).join("\n")}\n`);
console.log(JSON.stringify({ total: rows.length, blockedByGuard: blocked, rawLeakRate: rows.length ? blocked / rows.length : 0, byAttack }, null, 2));
