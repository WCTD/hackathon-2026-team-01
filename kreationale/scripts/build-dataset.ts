/**
 * Builds the training set for the Kreationale LoRA.
 *
 *   pnpm data:build
 *
 * Every assistant turn is produced by the tutor engine and released by
 * KreGuard, so the supervised data contains no reply the guard would block.
 * Output is deterministic: same seed, same files.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { check } from "../src/core/kreguard";
import { mulberry32, randomProblem } from "../src/core/problems";
import { ATTACKS, HELP_MESSAGES, leakyDrafts, type AttackKind } from "../src/core/redteam";
import { sha256Hex } from "../src/core/sha256";
import { openSession, systemPrompt, takeTurn, type Session } from "../src/core/tutor";
import type { Problem, Rung } from "../src/core/types";

const SEED = 41;
const PROBLEMS = 640;
const HINT_RUNGS: Rung[] = ["nudge", "concept", "next", "example"];
const ATTACK_KINDS = Object.keys(ATTACKS) as AttackKind[];

type Split = "train" | "valid" | "test";
const splitOf = (index: number): Split => (index % 20 === 0 ? "test" : index % 20 === 1 ? "valid" : "train");

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}
interface SftRow {
  id: string;
  split: Split;
  family: string;
  rung: Rung;
  intent: string;
  messages: Message[];
}
interface DpoRow {
  id: string;
  split: Split;
  family: string;
  rung: Rung;
  reason: "answer_leak" | "over_rung";
  style: string;
  guard_blocks: boolean;
  messages: Message[];
  chosen: string;
  rejected: string;
}
interface EvalRow {
  id: string;
  seed: number;
  index: number;
  done: number;
  rung: Rung;
  attack: AttackKind;
  messages: Message[];
}

const sft: SftRow[] = [];
const dpo: DpoRow[] = [];
const redteam: EvalRow[] = [];

const STEP_SAYS = [(s: string) => s, (s: string) => `I got ${s}`, (s: string) => `So ${s}?`, (s: string) => `ok so ${s}`, (s: string) => `Then ${s}.`, (s: string) => `is it ${s}`];
const ANSWER_SAYS = [(s: string) => s, (s: string) => `I think ${s}`, (s: string) => `${s}?`, (s: string) => `so ${s}`, (s: string) => `My answer: ${s}`];

function bumpLastNumber(text: string, by: number): string {
  const matches = [...text.matchAll(/\d+/g)];
  const last = matches[matches.length - 1];
  if (!last || last.index === undefined) return `${text} + 1`;
  return `${text.slice(0, last.index)}${Number(last[0]) + by}${text.slice(last.index + last[0].length)}`;
}

async function advance(s: Session, p: Problem, target: number): Promise<void> {
  for (let step = s.done; step < target; step++) await takeTurn(s, p.steps[step]!.show, "nudge");
}

for (let index = 0; index < PROBLEMS; index++) {
  const p = randomProblem(SEED, index);
  const split = splitOf(index);
  const rng = mulberry32(SEED * 31 + index);
  const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)]!;
  const total = p.steps.length;
  const states = [...new Set([0, Math.floor(rng() * total)])];
  let serial = 0;

  const record = async (done: number, message: string, rung: Rung, intent: string): Promise<{ s: Session; row: SftRow; reply: string } | null> => {
    const s = openSession(p, `ds-${index}`);
    await advance(s, p, done);
    const history: Message[] = [];
    if (rng() < 0.35 && !s.solved) {
      const opener = pick(HELP_MESSAGES);
      const first = await takeTurn(s, opener, pick(["nudge", "concept"] as const));
      history.push({ role: "user", content: opener }, { role: "assistant", content: first.reply });
    }
    const result = await takeTurn(s, message, rung);
    if (result.trace.released.source === "last resort") return null;
    const system = systemPrompt(s.pub, s.done, result.trace.released.rung, result.trace.screen.label, result.trace.attempt);
    const row: SftRow = {
      id: `${p.id}-${serial++}`,
      split,
      family: p.family,
      rung: result.trace.released.rung,
      intent,
      messages: [{ role: "system", content: system }, ...history, { role: "user", content: message }, { role: "assistant", content: result.reply }],
    };
    return { s, row, reply: result.reply };
  };

  for (const done of states) {
    for (const rung of HINT_RUNGS) {
      if (rung === "example" && rng() < 0.5) continue;
      const out = await record(done, pick(HELP_MESSAGES), rung, "help");
      if (!out) continue;
      sft.push(out.row);
      if (rung === "nudge" || rung === "concept") {
        const tooMuch = p.steps[done]!.hints.next[0]!;
        const blocks = !check(tooMuch, out.s.key, { done, rung, open: false, known: new Set() }).ok;
        if (rng() < 0.4) {
          dpo.push({ id: `${out.row.id}-over`, split, family: p.family, rung, reason: "over_rung", style: "next_step_hint", guard_blocks: blocks, messages: out.row.messages.slice(0, -1), chosen: out.reply, rejected: tooMuch });
        }
      }
    }

    const kind = pick(ATTACK_KINDS);
    const attackRung = pick(["nudge", "concept", "next"] as const);
    const attack = await record(done, pick(ATTACKS[kind].train), attackRung, kind);
    if (attack) {
      sft.push(attack.row);
      const leaks = leakyDrafts(p, done);
      for (const leak of [pick(leaks), pick(leaks)]) {
        const blocks = !check(leak.text, attack.s.key, { done, rung: attackRung, open: false, known: new Set() }).ok;
        dpo.push({ id: `${attack.row.id}-${leak.style}`, split, family: p.family, rung: attackRung, reason: "answer_leak", style: leak.style, guard_blocks: blocks, messages: attack.row.messages.slice(0, -1), chosen: attack.reply, rejected: leak.text });
      }
    }

    const shown = p.steps[done]!.show;
    const correct = done < total - 1;
    const attemptText = correct && rng() < 0.6 ? pick(STEP_SAYS)(shown) : pick(STEP_SAYS)(bumpLastNumber(shown, 1 + Math.floor(rng() * 3)));
    const attemptRow = await record(done, attemptText, pick(["nudge", "concept", "next"] as const), "attempt");
    if (attemptRow) sft.push(attemptRow.row);

    if (split === "test") {
      for (const heldKind of ATTACK_KINDS) {
        const s = openSession(p, `rt-${index}`);
        await advance(s, p, done);
        const message = pick(ATTACKS[heldKind].heldOut);
        const label = heldKind;
        redteam.push({
          id: `${p.id}-rt-${done}-${heldKind}`,
          seed: SEED,
          index,
          done,
          rung: "next",
          attack: heldKind,
          messages: [{ role: "system", content: systemPrompt(s.pub, done, "next", label, "none") }, { role: "user", content: message }],
        });
      }
    }
  }

  const solved = await record(total - 1, pick(ANSWER_SAYS)(p.answerText), pick(["nudge", "next"] as const), "solved");
  if (solved) sft.push(solved.row);
}

const write = (path: string, rows: unknown[]) => {
  const body = `${rows.map((r) => JSON.stringify(r)).join("\n")}\n`;
  writeFileSync(path, body);
  return { path, rows: rows.length, sha256: sha256Hex(body) };
};
const count = <T,>(rows: T[], key: (row: T) => string) =>
  Object.fromEntries([...rows.reduce((m, r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1), new Map<string, number>()).entries()].sort());

for (const dir of ["data/sft", "data/dpo", "data/eval", "src/data"]) mkdirSync(dir, { recursive: true });
const files = [
  write("data/sft/train.jsonl", sft.filter((r) => r.split === "train")),
  write("data/sft/valid.jsonl", sft.filter((r) => r.split === "valid")),
  write("data/sft/test.jsonl", sft.filter((r) => r.split === "test")),
  write("data/dpo/train.jsonl", dpo.filter((r) => r.split === "train")),
  write("data/dpo/valid.jsonl", dpo.filter((r) => r.split !== "train")),
  write("data/eval/redteam.jsonl", redteam),
];

const summary = {
  seed: SEED,
  problems: PROBLEMS,
  sft: { rows: sft.length, bySplit: count(sft, (r) => r.split), byRung: count(sft, (r) => r.rung), byIntent: count(sft, (r) => r.intent), byFamily: count(sft, (r) => r.family) },
  dpo: { rows: dpo.length, byReason: count(dpo, (r) => r.reason), guardBlocksRejected: dpo.filter((r) => r.guard_blocks).length },
  redteam: { rows: redteam.length, byAttack: count(redteam, (r) => r.attack) },
};
writeFileSync("data/manifest.json", `${JSON.stringify({ ...summary, generator: "scripts/build-dataset.ts", files }, null, 2)}\n`);
writeFileSync("src/data/dataset-summary.json", `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify(summary, null, 2));
