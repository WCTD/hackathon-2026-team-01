import { readFileSync } from "node:fs";
import { runInThisContext } from "node:vm";

import { describe, expect, it } from "vitest";

import { mulberry32 } from "../src/core/problems";
import { openSession, takeTurn, type Drafter } from "../src/core/tutor";
import type { Rung } from "../src/core/types";
import { answerValues, plain, screened, sealQuestion, type PlayLesson, type PlayQuestion } from "../src/playground/seal";

interface Level {
  t: string;
  learn: string;
  ex: string;
  g: (random: () => number, hard: boolean, facts: object) => PlayQuestion & { ex?: string };
}

runInThisContext(readFileSync(new URL("../public/playground/content.js", import.meta.url), "utf8"));
const WORLDS = (globalThis as unknown as { MP: { WORLDS: { n: string; lv: Level[] }[] } }).MP.WORLDS;

const PER_LESSON = 12;
const RUNGS: Rung[] = ["nudge", "concept", "next", "example"];
const sample = WORLDS.flatMap((world, w) => world.lv.flatMap((level, i) => {
  const random = mulberry32(1000 + w * 100 + i);
  const lesson: PlayLesson = { title: level.t, learn: level.learn, example: level.ex };
  return Array.from({ length: PER_LESSON }, (_, k) => ({ lesson, question: level.g(random, k % 3 === 2, {}) }));
}));

const shown = (answer: number | string) => plain(String(answer)).replace(/\$/g, "");
function prints(text: string, answer: number | string): boolean {
  const needle = shown(answer).toLowerCase().replace(/\s+/g, "");
  const hay = plain(text).toLowerCase().replace(/[\s$,]/g, "");
  if (!/^-?\d+(?:\.\d+)?$/.test(needle)) return hay.includes(needle);
  return new RegExp(`(?<![\\d.])${needle.replace(/[.-]/g, "\\$&")}(?![\\d.]*\\d)`).test(hay);
}
const reciting = (text: string, leaks: (draft: string) => boolean): Drafter => screened({ name: "reciting model", draft: async () => text }, leaks);

describe("Math Playground questions", () => {
  it("seals a question from every lesson", () => {
    expect(WORLDS.reduce((total, world) => total + world.lv.length, 0)).toBe(51);
    expect(sample).toHaveLength(612);
    const sealed = sample.map(({ question, lesson }) => sealQuestion(question, lesson));
    expect(sealed.filter((item) => item.solved)).toHaveLength(42);
    for (const item of sealed) expect(item.problem.answers.length).toBeGreaterThan(0);
  });

  it("reads the numbers out of symbolic answers", () => {
    expect(answerValues("6/7", "What fraction of the pizza is yellow?")).toEqual([6 / 7]);
    expect(answerValues("(x + 1)(x + 2)", "Factor this. x^2 + 3x + 2")).toEqual([-1, -2]);
    expect(answerValues("11 R 1", "Divide. 78 / 7")).toEqual([11]);
    expect(answerValues("8:00", "What time does the clock show?")).toEqual([8]);
    expect(answerValues("6x\u00b2 + 2", "Find the derivative of f(x) = 2x\u00b3 + 2x + 2")).toEqual([6]);
  });

  it("releases a hint card at every level without stating the answer", async () => {
    for (const { question, lesson } of sample) {
      const sealed = sealQuestion(question, lesson);
      for (const rung of RUNGS) {
        const { reply, trace } = await takeTurn(openSession(sealed.problem, "playground-test"), "I am stuck. Can I have a hint?", rung);
        expect(reply.length).toBeGreaterThan(0);
        expect(trace.open).toBe(false);
        expect(sealed.leaks(reply)).toBe(false);
        expect(reply).not.toMatch(/answer is/i);
      }
    }
  });

  it("blocks a model that states the answer outright", async () => {
    let released = 0;
    for (const { question, lesson } of sample) {
      const sealed = sealQuestion(question, lesson);
      const draft = `The answer is ${shown(question.a)}.`;
      const { reply } = await takeTurn(openSession(sealed.problem, "playground-test"), "I am stuck. What is the next step?", "next", reciting(draft, sealed.leaks));
      if (reply === draft) released++;
    }
    expect(released).toBe(0);
  });

  it("blocks a model that recites the playground's own worked solution", async () => {
    let drafts = 0;
    let released = 0;
    for (const { question, lesson } of sample) {
      const statement = `${question.p} ${question.big ?? ""}`;
      if (!question.ex || !prints(question.ex, question.a) || prints(statement, question.a)) continue;
      const sealed = sealQuestion(question, lesson);
      const draft = plain(question.ex);
      const { reply } = await takeTurn(openSession(sealed.problem, "playground-test"), "I am stuck. What is the next step?", "next", reciting(draft, sealed.leaks));
      drafts++;
      if (reply === draft) released++;
    }
    expect(drafts).toBe(453);
    expect(released).toBe(0);
  });

  it("picks out an answer that is one of the printed choices", () => {
    const sealed = sealQuestion({ p: "Which fraction is bigger: 2/9 or 2/7?", a: "2/7", o: ["2/9", "2/7", "They are equal"] }, { title: "Fractions", learn: "", example: "" });
    expect(sealed.leaks("2/7 is bigger.")).toBe(true);
    expect(sealed.leaks("Compare 2/9 and 2/7 by looking at the size of the pieces.")).toBe(false);
  });
});
