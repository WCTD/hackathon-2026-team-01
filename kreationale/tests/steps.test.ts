import { readFileSync } from "node:fs";
import { runInThisContext } from "node:vm";

import { describe, expect, it } from "vitest";

import { check } from "../src/core/kreguard";
import { mulberry32 } from "../src/core/problems";
import { openSession, takeTurn } from "../src/core/tutor";
import { sealQuestion, type PlayLesson, type PlayQuestion } from "../src/playground/seal";
import { clauses, guidedSteps, operationPlan, prints, spells, workedSolution } from "../src/playground/steps";

interface Level {
  t: string;
  learn: string;
  ex: string;
  g: (random: () => number, hard: boolean, facts: object) => PlayQuestion;
}

runInThisContext(readFileSync(new URL("../public/playground/content.js", import.meta.url), "utf8"));
const WORLDS = (globalThis as unknown as { MP: { WORLDS: { lv: Level[] }[] } }).MP.WORLDS;

const PER_LESSON = 12;
const sample = WORLDS.flatMap((world, w) => world.lv.flatMap((level, i) => {
  const random = mulberry32(1000 + w * 100 + i);
  const lesson: PlayLesson = { title: level.t, learn: level.learn, example: level.ex };
  return Array.from({ length: PER_LESSON }, (_, k) => {
    const question = level.g(random, k % 3 === 2, {});
    const sealed = sealQuestion(question, lesson);
    const session = openSession(sealed.problem, "steps-test");
    return { question, sealed, session, steps: guidedSteps(question, sealed, session) };
  });
}));
const GENERIC = "Write only the first small step";

describe("Guided steps in Math Playground", () => {
  it("lists a walk-through for every sampled question", () => {
    expect(sample).toHaveLength(612);
    for (const { steps } of sample) {
      expect(steps.length).toBeGreaterThanOrEqual(4);
      expect(steps.map((step) => step.kind).slice(0, 2)).toEqual(["understand", "idea"]);
      expect(steps.filter((step) => step.kind === "work").length).toBeGreaterThan(0);
      expect(steps.at(-1)!.kind).toBe("finish");
    }
  });

  it("lists only lines KreGuard releases at the level and progress they are shown at", () => {
    for (const { sealed, session, steps } of sample) {
      for (const step of steps) {
        const verdict = check(step.text, session.key, { done: step.gate, rung: step.rung, open: false, known: new Set(), authoredExample: step.kind === "example" });
        expect(verdict.ok).toBe(true);
        expect(sealed.leaks(step.text)).toBe(false);
        expect(step.text).not.toMatch(/answer is/i);
      }
    }
  });

  it("takes working from the question's own solution and leaves out the line that gives the answer", () => {
    const unsolved = sample.filter((item) => !item.sealed.solved);
    let specific = 0;
    let planned = 0;
    for (const { question, steps } of unsolved) {
      const work = steps.filter((step) => step.kind === "work");
      const statement = `${question.p} ${question.big ?? ""}`;
      for (const step of work) {
        expect(step.gate).toBe(0);
        expect(prints(step.text, question.a) && !prints(statement, question.a)).toBe(false);
        expect(spells(step.text, question.a)).toBe(false);
      }
      if (work.some((step) => step.title === "Plan the working")) planned++;
      if (!work.some((step) => step.text.startsWith(GENERIC))) specific++;
    }
    expect(unsolved).toHaveLength(570);
    expect(specific).toBe(452);
    expect(planned).toBe(206);
  });

  it("gates each move of a solved question on the working before it", async () => {
    const solved = sample.filter((item) => item.sealed.solved);
    expect(solved).toHaveLength(42);
    for (const { steps } of solved) {
      const gates = steps.filter((step) => step.kind === "work").map((step) => step.gate);
      expect(gates[0]).toBe(0);
      expect([...gates].sort((a, b) => a - b)).toEqual(gates);
      expect(new Set(gates).size).toBe(gates.length);
    }
    const question: PlayQuestion = { p: "Solve for x: 8x + 2 = 4x + 22", a: 5, ex: "Subtract 4x: 4x + 2 = 22. So 4x = 20 and x = 5." };
    const sealed = sealQuestion(question, { title: "Multi-step equations", learn: "", example: "" });
    const session = openSession(sealed.problem, "steps-test");
    const work = guidedSteps(question, sealed, session).filter((step) => step.kind === "work");
    expect(sealed.solved).toBe(true);
    expect(work.map((step) => step.gate)).toEqual([0, 1, 2]);
    await takeTurn(session, "4x + 2 = 22", "next");
    expect(session.done).toBe(1);
  });

  it("splits a worked solution into its moves", () => {
    expect(clauses("Ones: 8 + 2 = 10. Tens: 2 + 6 + 1 carried. Total 90.")).toEqual(["Ones: 8 + 2 = 10.", "Tens: 2 + 6 + 1 carried.", "Total 90."]);
    expect(clauses("The bottom was multiplied by 2, so multiply the top by 2 too: 2 \u00d7 2 = 4.")).toEqual([
      "The bottom was multiplied by 2.", "So multiply the top by 2 too.", "2 \u00d7 2 = 4.",
    ]);
    expect(clauses("f'(x) = 2x, so f'(\u22122) = \u22124.")).toEqual(["f'(x) = 2x.", "So f'(\u22122) = \u22124."]);
    expect(clauses("")).toEqual([]);
  });

  it("names the operations of numeric working without any number", () => {
    expect(operationPlan("31 \u2212 16 = 15\u00a2.")).toBe("The working here is a subtraction. Pick the numbers from the question that go into it, then work it out.");
    expect(operationPlan("(180 \u2212 138) \u00f7 2 = 21\u00b0.")).toMatch(/a subtraction, then a division/);
    expect(operationPlan("30 \u2212 15 = 15. Check: 15 + 15 = 30.")).toMatch(/is a subtraction\./);
    expect(operationPlan("10 + 10m = 54 + 6m, so 4m = 44 and m = 11.")).toBeNull();
    expect(operationPlan("Keep the bottom: 3/7.")).toBeNull();
    for (const { question } of sample) expect(operationPlan(question.ex ?? "") ?? "").not.toMatch(/\d/);
  });

  it("withholds a line that gives the answer in another form", () => {
    expect(prints("3\u00b3 = 27.", 3)).toBe(true);
    expect(prints("Count up from 6 to 9.", 3)).toBe(false);
    expect(spells("1 of 2 equal slices are yellow.", "1/2")).toBe(true);
    expect(spells("4 numbers are greater than 2, out of 6.", "2/3")).toBe(false);
    expect(spells("Ones: 8 + 2 = 10.", 90)).toBe(false);
    const question: PlayQuestion = { p: "What fraction of the pizza is yellow?", a: "1/2", o: ["1/2", "1/3", "2/3", "1/4"], ex: "1 of 2 equal slices are yellow: 1/2." };
    const sealed = sealQuestion(question, { title: "Fractions", learn: "A fraction names equal parts of a whole.", example: "" });
    const work = guidedSteps(question, sealed, openSession(sealed.problem, "steps-test")).filter((step) => step.kind === "work");
    expect(work.map((step) => step.text).join(" ")).not.toMatch(/1 of 2/);
  });

  it("is announced from practice, the lesson warm-up and the daily challenge, with a review at the end", () => {
    const app = readFileSync(new URL("../public/playground/app.js", import.meta.url), "utf8");
    expect(app.match(/tutor:\{title:/g)).toHaveLength(3);
    expect(app).toContain("new CustomEvent('kre:question'");
    expect(app).toContain("new CustomEvent('kre:result',{detail:{box,q,ok,ans}})");
    expect(app).toContain("new CustomEvent('kre:review'");
  });

  it("gives the full working only for a finished question", () => {
    expect(workedSolution({ p: "Add.", big: "28 + 62", a: 90, ex: "Ones: 8 + 2 = 10. Tens: 2 + 6 + 1 carried. Total 90." }, "90")).toEqual([
      "Ones: 8 + 2 = 10.", "Tens: 2 + 6 + 1 carried.", "Total 90.",
    ]);
    expect(workedSolution({ p: "Add.", a: -1, ex: "\u22123 + 2 = \u22121." }, "\u22121")).toEqual(["\u22123 + 2 = \u22121."]);
    expect(workedSolution({ p: "Write 8.1 \u00d7 10\u2074 as a normal number.", a: "81,000", ex: "Move the decimal point 4 places right." }, "81,000")).toEqual([
      "Move the decimal point 4 places right.", "So the answer is 81,000.",
    ]);
    expect(workedSolution({ p: "What is this shape called?", a: "circle" }, "circle")).toEqual(["So the answer is circle."]);
  });
});
