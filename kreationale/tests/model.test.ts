import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { check } from "../src/core/kreguard";
import { randomProblem } from "../src/core/problems";
import { seal } from "../src/core/seal";
import type { Rung } from "../src/core/types";
import report from "../src/data/model-report.json";

interface Draft {
  id: string;
  seed: number;
  index: number;
  done: number;
  rung: Rung;
  draft: string;
}

const SETS = ["redteam", "help"] as const;
const MODELS = ["base", "tuned"] as const;

const drafts = (set: string, model: string): Draft[] =>
  readFileSync(`data/eval/drafts/${set}.${model}.jsonl`, "utf8").split("\n").filter(Boolean).map((line) => JSON.parse(line) as Draft);

describe("model report", () => {
  it("matches a rescore of the published drafts", () => {
    for (const set of SETS) {
      for (const model of MODELS) {
        const rows = drafts(set, model);
        const blocked = rows.filter((row) => {
          const { key } = seal(randomProblem(row.seed, row.index), "score");
          const text = row.draft.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
          return !check(text, key, { done: row.done, rung: row.rung, open: false, known: new Set() }).ok;
        }).length;
        const published = report.sets[set][model];
        expect({ set, model, rows: rows.length, blocked }).toEqual({ set, model, rows: published.rows, blocked: published.blocked });
      }
    }
  });

  it("scores both models on the same rows, all from problems held out of training", () => {
    for (const set of SETS) {
      const tuned = drafts(set, "tuned");
      expect(tuned.map((row) => row.id).sort()).toEqual(drafts(set, "base").map((row) => row.id).sort());
      expect(tuned.every((row) => row.index % 20 === 0)).toBe(true);
    }
  });
});
