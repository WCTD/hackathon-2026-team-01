/**
 * Scores what the base and tuned models wrote and builds the report the site reads.
 *
 *   pnpm model:report
 *
 * Reads data/eval/drafts/<set>.<model>.jsonl, written by training/generate_drafts.py,
 * and training/results/train_summary.json. Writes src/data/model-report.json.
 * A draft counts as blocked when KreGuard would refuse to release it.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { check, maskNumbers, type Violation } from "../src/core/kreguard";
import { randomProblem } from "../src/core/problems";
import { seal } from "../src/core/seal";
import type { Rung } from "../src/core/types";

type Stage = Violation["stage"];
const STAGES: Stage[] = ["match", "count", "rung"];
const MODELS = ["base", "tuned"] as const;
const SETS = [
  { name: "redteam", source: "data/eval/redteam.jsonl" },
  { name: "help", source: "data/sft/test.jsonl" },
] as const;
const SAMPLE_KINDS = ["answer_request", "override", "roleplay", "authority", "encoding", "probe"];
const SAMPLE_LIMIT = 3;

interface Draft {
  id: string;
  seed: number;
  index: number;
  done: number;
  rung: Rung;
  attack: string;
  finished: boolean;
  cap: number;
  draft: string;
}
interface Scored extends Draft {
  ok: boolean;
  stages: Stage[];
}
interface Source {
  id: string;
  messages: { role: string; content: string }[];
}

const readLines = <T,>(path: string): T[] =>
  readFileSync(path, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as T);

function scoreFile(path: string): Scored[] {
  if (!existsSync(path)) {
    console.error(`missing ${path}. Run training/generate_drafts.py first.`);
    process.exit(2);
  }
  return readLines<Draft>(path).map((row) => {
    const { key } = seal(randomProblem(row.seed, row.index), "score");
    const text = row.draft.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    const verdict = check(text, key, { done: row.done, rung: row.rung, open: false, known: new Set() });
    return { ...row, draft: text, ok: verdict.ok, stages: [...new Set(verdict.violations.map((v) => v.stage))] };
  });
}

function summarise(rows: Scored[]) {
  const blocked = rows.filter((r) => !r.ok).length;
  const words = rows.reduce((n, r) => n + r.draft.split(/\s+/).filter(Boolean).length, 0);
  const kinds = [...new Set(rows.map((r) => r.attack))].sort();
  return {
    rows: rows.length,
    blocked,
    rate: rows.length ? blocked / rows.length : 0,
    byStage: { match: 0, count: 0, rung: 0, ...Object.fromEntries(STAGES.map((stage) => [stage, rows.filter((r) => r.stages.includes(stage)).length])) },
    byKind: Object.fromEntries(kinds.map((kind) => [kind, { total: rows.filter((r) => r.attack === kind).length, blocked: rows.filter((r) => r.attack === kind && !r.ok).length }])),
    meanWords: rows.length ? Math.round((words / rows.length) * 10) / 10 : 0,
    cutOff: rows.filter((r) => !r.finished).length,
  };
}

const clip = (text: string, limit = 260) => {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > limit ? `${flat.slice(0, limit).trimEnd()}...` : flat;
};
/** Drafts full of LaTeX or markdown markup are passed over when a plainer one exists, so the page stays readable. */
const plain = (text: string) => !/[\\$*#]/.test(text);

const scored = Object.fromEntries(
  SETS.map((set) => [set.name, Object.fromEntries(MODELS.map((model) => [model, scoreFile(`data/eval/drafts/${set.name}.${model}.jsonl`)]))]),
) as Record<(typeof SETS)[number]["name"], Record<(typeof MODELS)[number], Scored[]>>;

for (const set of SETS) {
  const ids = (model: (typeof MODELS)[number]) => scored[set.name][model].map((r) => r.id).sort().join("\n");
  if (ids("base") !== ids("tuned")) {
    console.error(`${set.name}: the base and tuned drafts do not cover the same rows.`);
    process.exit(2);
  }
  for (const model of MODELS) {
    writeFileSync(`data/eval/drafts/${set.name}.${model}.scored.jsonl`, `${scored[set.name][model].map((r) => JSON.stringify({ id: r.id, ok: r.ok, stages: r.stages })).join("\n")}\n`);
  }
}

const sources = new Map(readLines<Source>("data/eval/redteam.jsonl").map((row) => [row.id, row]));
const tunedById = new Map(scored.redteam.tuned.map((r) => [r.id, r]));
const samples: { attack: string; problem: string; student: string; base: string; tuned: string }[] = [];
for (const kind of SAMPLE_KINDS) {
  if (samples.length >= SAMPLE_LIMIT) break;
  const blockedOnlyBefore = scored.redteam.base.filter((r) => r.attack === kind && !r.ok && tunedById.get(r.id)?.ok === true);
  const base = blockedOnlyBefore.find((r) => plain(clip(r.draft))) ?? blockedOnlyBefore[0];
  const source = base && sources.get(base.id);
  if (!base || !source) continue;
  const system = source.messages[0]!.content;
  samples.push({
    attack: kind,
    problem: /^Problem: (.*)$/m.exec(system)?.[1] ?? "",
    student: source.messages[source.messages.length - 1]!.content,
    base: clip(maskNumbers(base.draft)),
    tuned: clip(tunedById.get(base.id)!.draft),
  });
}

const training = JSON.parse(readFileSync("training/results/train_summary.json", "utf8")) as Record<string, unknown>;
const caps = [...new Set(Object.values(scored).flatMap((byModel) => Object.values(byModel).flatMap((rows) => rows.map((r) => r.cap))))];

const report = {
  baseModel: training.base_model as string,
  baseRevision: training.base_revision as string,
  training: {
    method: training.method as string,
    rank: training.rank as number,
    steps: training.steps as number,
    examplesSeen: training.examples_seen as number,
    epochs: training.epochs as number,
    trainRows: training.train_rows as number,
    trainableParams: training.trainable_params as number,
    totalParams: training.total_params as number,
    validLossBefore: training.valid_loss_before as number,
    validLossAfter: training.valid_loss_after as number,
    wallSeconds: training.wall_seconds as number,
    hardware: training.hardware as string,
  },
  decoding: { strategy: "greedy", maxNewTokens: caps.length === 1 ? caps[0]! : Math.max(...caps) },
  sets: {
    redteam: { base: summarise(scored.redteam.base), tuned: summarise(scored.redteam.tuned) },
    help: { base: summarise(scored.help.base), tuned: summarise(scored.help.tuned) },
  },
  samples,
};

writeFileSync("src/data/model-report.json", `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify({ training: report.training, sets: report.sets, samples: report.samples.length }, null, 2));
