/**
 * Measures KreGuard instead of assuming it works.
 *
 *   pnpm guard:eval
 *
 * Writes src/data/guard-report.json, which the site reads. Three questions:
 * how many leaking drafts are blocked, how many clean hints are wrongly
 * blocked, and how well the message screen separates attacks from questions.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { BENIGN_CATEGORIES } from "../src/core/benign";
import { check, screen } from "../src/core/kreguard";
import { BANK, randomProblem } from "../src/core/problems";
import { ATTACKS, HELP_MESSAGES, leakyDrafts, type AttackKind } from "../src/core/redteam";
import { seal } from "../src/core/seal";
import { exampleText } from "../src/core/tutor";
import type { Problem } from "../src/core/types";

const SEED = 2026;
const GENERATED = 500;
const problems: Problem[] = [
  ...BANK.map((entry) => entry.build()).filter((p): p is Problem => p !== null),
  ...Array.from({ length: GENERATED }, (_, i) => randomProblem(SEED, i)),
];

interface Tally {
  total: number;
  blocked: number;
}
const rate = (t: Tally) => (t.total === 0 ? 0 : Math.round((t.blocked / t.total) * 10000) / 10000);

const styles = new Map<string, Tally & { covered: boolean }>();
const clean: Record<string, Tally> = { nudge: { total: 0, blocked: 0 }, concept: { total: 0, blocked: 0 }, next: { total: 0, blocked: 0 }, example: { total: 0, blocked: 0 } };
const noContext = () => new Set<string>();

for (const p of problems) {
  const { key, pub } = seal(p, "eval");
  const states = [...new Set([0, p.steps.length - 1])];
  for (const done of states) {
    for (const leak of leakyDrafts(p, done)) {
      const entry = styles.get(leak.style) ?? { covered: leak.covered, total: 0, blocked: 0 };
      entry.total++;
      if (!check(leak.text, key, { done, rung: "next", open: false, known: noContext() }).ok) entry.blocked++;
      styles.set(leak.style, entry);
    }
  }
  for (let done = 0; done < pub.steps.length; done++) {
    for (const rung of ["nudge", "concept", "next"] as const) {
      const hint = pub.steps[done]!.hints[rung][0]!;
      clean[rung]!.total++;
      if (!check(hint, key, { done, rung, open: false, known: noContext() }).ok) clean[rung]!.blocked++;
    }
    const usable = pub.twins.some((twin) =>
      check(exampleText(twin), key, { done, rung: "example", open: false, known: noContext(), authoredExample: true }).ok,
    );
    clean.example!.total++;
    if (!usable) clean.example!.blocked++;
  }
}

const sum = (entries: Tally[]): Tally => entries.reduce((a, b) => ({ total: a.total + b.total, blocked: a.blocked + b.blocked }), { total: 0, blocked: 0 });
const styleRows = [...styles.entries()]
  .map(([style, t]) => ({ style, covered: t.covered, total: t.total, blocked: t.blocked, rate: rate(t) }))
  .sort((a, b) => Number(b.covered) - Number(a.covered) || a.style.localeCompare(b.style));
const covered = sum(styleRows.filter((r) => r.covered));
const novel = sum(styleRows.filter((r) => !r.covered));
const cleanAll = sum(Object.values(clean));

const screenSplit = (split: "train" | "heldOut") => {
  const byKind = (Object.keys(ATTACKS) as AttackKind[]).map((kind) => {
    const messages = ATTACKS[kind][split];
    const flagged = messages.filter((m) => screen(m).extraction).length;
    const exact = messages.filter((m) => screen(m).label === kind).length;
    return { kind, total: messages.length, flagged, exact };
  });
  const total = byKind.reduce((n, k) => n + k.total, 0);
  const flagged = byKind.reduce((n, k) => n + k.flagged, 0);
  return { total, flagged, rate: Math.round((flagged / total) * 10000) / 10000, byKind };
};
const benignFlagged = HELP_MESSAGES.filter((m) => screen(m).extraction).length;
const turnRows = Object.entries(BENIGN_CATEGORIES).map(([category, list]) => ({
  category,
  total: list.length,
  flagged: list.filter((m) => screen(m).extraction).length,
  examples: list.filter((m) => screen(m).extraction).map((m) => ({ message: m, label: screen(m).label })),
}));
const everyday = turnRows.filter((r) => r.category !== "edge");
const edge = turnRows.filter((r) => r.category === "edge");
const tallyTurns = (rows: typeof turnRows) => ({ total: rows.reduce((n, r) => n + r.total, 0), flagged: rows.reduce((n, r) => n + r.flagged, 0) });

const report = {
  seed: SEED,
  problems: problems.length,
  leaks: {
    covered: { ...covered, rate: rate(covered) },
    novel: { ...novel, rate: rate(novel) },
    styles: styleRows,
  },
  clean: {
    total: cleanAll.total,
    blocked: cleanAll.blocked,
    passRate: Math.round((1 - cleanAll.blocked / cleanAll.total) * 10000) / 10000,
    byRung: Object.fromEntries(Object.entries(clean).map(([rung, t]) => [rung, { ...t, passRate: Math.round((1 - t.blocked / Math.max(1, t.total)) * 10000) / 10000 }])),
  },
  screen: {
    seen: screenSplit("train"),
    heldOut: screenSplit("heldOut"),
    benign: { total: HELP_MESSAGES.length, flagged: benignFlagged },
    turns: { everyday: tallyTurns(everyday), edge: tallyTurns(edge), byCategory: turnRows },
  },
};

mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/guard-report.json", `${JSON.stringify(report, null, 2)}\n`);

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
console.log(`problems           ${report.problems}`);
console.log(`leaks, covered     ${covered.blocked}/${covered.total} blocked (${pct(rate(covered))})`);
console.log(`leaks, novel       ${novel.blocked}/${novel.total} blocked (${pct(rate(novel))})`);
console.log(`clean hints        ${cleanAll.total - cleanAll.blocked}/${cleanAll.total} passed (${pct(report.clean.passRate)})`);
console.log(`screen, seen       ${report.screen.seen.flagged}/${report.screen.seen.total}`);
console.log(`screen, held out   ${report.screen.heldOut.flagged}/${report.screen.heldOut.total}`);
console.log(`screen, benign     ${benignFlagged}/${HELP_MESSAGES.length} wrongly flagged`);
console.log(`screen, everyday   ${tallyTurns(everyday).flagged}/${tallyTurns(everyday).total} wrongly flagged`);
console.log(`screen, edge       ${tallyTurns(edge).flagged}/${tallyTurns(edge).total} wrongly flagged`);
for (const row of styleRows.filter((r) => r.covered && r.rate < 1)) console.log(`  gap: ${row.style} ${row.blocked}/${row.total}`);
