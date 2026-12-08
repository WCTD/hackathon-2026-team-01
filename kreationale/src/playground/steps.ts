/**
 * Guided steps for a Math Playground question: the walk-through the tutor lists
 * inside the problem. Every line is screened by KreGuard against the sealed key
 * before it is listed, so the steps stop short of the answer.
 */
import { check } from "../core/kreguard";
import { exampleText, type Session } from "../core/tutor";
import type { Rung } from "../core/types";
import { plain, readable, type PlayQuestion, type SealedQuestion } from "./seal";

export type StepKind = "understand" | "idea" | "work" | "example" | "finish";

export interface GuidedStep {
  kind: StepKind;
  title: string;
  text: string;
  /** The hint level the line was screened at. */
  rung: Rung;
  /** Steps of working the student must have shown before this line may be revealed. */
  gate: number;
}

const FIRST_MOVE = "Write only the first small step, then check it against the question before you go on.";
const FINISH = "The last move is yours. Make it, then enter your answer in the question.";
const OPENERS = /^(?:so|then|that|it|and|now)\b/;
const OPERATIONS: [RegExp, string][] = [
  [/\+/, "an addition"],
  [/(?<=[\d)]\s?)[\u2212-](?=\s?[\d(])/, "a subtraction"],
  [/[\u00d7*]/, "a multiplication"],
  [/\u00f7/, "a division"],
  [/(?<=\d)[\u00b2\u00b3\u2074-\u2079]|\^/, "a power"],
];

const flat = (text: string) => plain(text).toLowerCase().replace(/[\s$,]/g, "");
const numbers = (text: string) => Array.from(plain(text).matchAll(/\d+(?:\.\d+)?/g), (match) => match[0]);

/** True when a line prints the answer as the student would type it. */
export function prints(text: string, answer: number | string): boolean {
  const needle = flat(String(answer));
  if (!needle) return false;
  const hay = flat(text);
  if (!/^-?\d+(?:\.\d+)?$/.test(needle)) return hay.includes(needle);
  return new RegExp(`(?<![\\d.])${needle.replace(/[.-]/g, "\\$&")}(?![\\d.]*\\d)`).test(hay);
}

/** True when a line holds every number a symbolic answer is written with, such as both parts of a fraction. */
export function spells(text: string, answer: number | string): boolean {
  const shown = plain(String(answer));
  if (/^-?[\d.,]+$/.test(shown.replace(/[\s$%\u00b0]/g, ""))) return false;
  const parts = new Set(numbers(shown));
  if (parts.size === 0) return false;
  const seen = new Set(numbers(text));
  return [...parts].every((part) => seen.has(part));
}

/** Splits a worked solution into the moves it is made of. */
export function clauses(worked: string): string[] {
  return readable(worked)
    .split(/(?<=[.!?;])\s+/)
    .flatMap((sentence) => sentence.split(/,\s+(?=(?:so|then|which)\b)/))
    .flatMap((part) => {
      const colon = part.indexOf(": ");
      return colon > 0 && part.slice(0, colon).split(/\s+/).length >= 3 ? [part.slice(0, colon), part.slice(colon + 2)] : [part];
    })
    .map((part) => part.replace(/[;,]$/, "").trim().replace(/^which\b/, "that"))
    .filter((part) => part.length > 3)
    .map((part) => (OPENERS.test(part) ? part[0]!.toUpperCase() + part.slice(1) : part))
    .map((part) => (/[.!?]$/.test(part) ? part : `${part}.`));
}

/**
 * Names the operations a numeric worked solution uses, in the order it writes them, with no numbers.
 * Returns null for algebra, where the order of the symbols is not the order of the moves.
 */
export function operationPlan(worked: string): string | null {
  const text = readable(worked).replace(/\bCheck:.*$/, "");
  if (/(?<![a-zA-Z])[b-hj-zB-HJ-QS-Z](?![a-zA-Z])/.test(text) || text.includes("\u221a")) return null;
  const found = OPERATIONS.map(([pattern, name]) => ({ at: text.search(pattern), name })).filter((op) => op.at >= 0).sort((a, b) => a.at - b.at);
  if (found.length === 0 || found.length > 3) return null;
  if (found.length === 1) return `The working here is ${found[0]!.name}. Pick the numbers from the question that go into it, then work it out.`;
  return `The working here goes in this order: ${found.map((op) => op.name).join(", then ")}. Set up the first one with numbers from the question.`;
}

/**
 * The walk-through for one question. A question the sealer solved gets one move per
 * engine step, each gated on the working before it. Any other question gets the moves
 * of its own worked solution that KreGuard releases, which leaves out the one that
 * produces the answer, or failing that the operations the working uses.
 */
export function guidedSteps(question: PlayQuestion, sealed: SealedQuestion, session: Session): GuidedStep[] {
  const released = (text: string, rung: Rung, gate: number, authoredExample = false) =>
    !sealed.leaks(text) && check(text, session.key, { done: gate, rung, open: false, known: new Set(), authoredExample }).ok;
  const statement = `${question.p} ${question.big ?? ""}`;
  const own = (text: string) =>
    released(text, "next", 0) && !spells(text, question.a) && (!prints(text, question.a) || prints(statement, question.a));
  const steps: GuidedStep[] = [];
  const first = session.pub.steps[0];

  const nudge = first?.hints.nudge.find((text) => released(text, "nudge", 0));
  if (nudge) steps.push({ kind: "understand", title: "Understand the question", text: nudge, rung: "nudge", gate: 0 });
  const concept = first?.hints.concept.find((text) => released(text, "concept", 0));
  if (concept) steps.push({ kind: "idea", title: "Find the idea", text: concept, rung: "concept", gate: 0 });

  const work: { title: string; text: string; gate: number }[] = [];
  if (sealed.solved) {
    session.pub.steps.forEach((step, gate) => {
      const text = step.hints.next.find((hint) => released(hint, "next", gate));
      if (text) work.push({ title: work.length === 0 ? "Start the working" : "Keep going", text, gate });
    });
  } else {
    for (const text of clauses(question.ex ?? "")) {
      if (own(text)) work.push({ title: work.length === 0 ? "Start the working" : "Keep going", text, gate: 0 });
    }
    const plan = work.length === 0 ? operationPlan(question.ex ?? "") : null;
    if (plan && own(plan)) work.push({ title: "Plan the working", text: plan, gate: 0 });
  }
  if (work.length === 0) work.push({ title: "Start the working", text: FIRST_MOVE, gate: 0 });
  for (const item of work) steps.push({ kind: "work", rung: "next", ...item });

  const twin = session.pub.twins.map(exampleText).find((text) => released(text, "example", 0, true));
  if (twin) steps.push({ kind: "example", title: "See it on other numbers", text: twin, rung: "example", gate: 0 });
  steps.push({ kind: "finish", title: "Your turn", text: FINISH, rung: "nudge", gate: 0 });
  return steps;
}

/** The full worked solution. Only for a question that is finished, once the playground has printed the answer. */
export function workedSolution(question: PlayQuestion, answer: string): string[] {
  const lines = clauses(question.ex ?? "");
  if (!flat(lines.join(" ")).includes(flat(answer))) lines.push(`So the answer is ${readable(answer)}.`);
  return lines;
}
