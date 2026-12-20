/**
 * Turns a Math Playground question into something the Kreationale tutor can hold:
 * a public half for the drafter and a sealed key for KreGuard.
 */
import { problemFromText } from "../core/problems";
import type { Drafter } from "../core/tutor";
import type { Family, Problem } from "../core/types";

export interface PlayQuestion {
  p: string;
  big?: string;
  a: number | string;
  /** The choices shown to the student, when the question is multiple choice. */
  o?: (number | string)[];
  unit?: string;
  tol?: number;
  /** The playground's own worked solution. It usually states the answer, so it is never shown unscreened. */
  ex?: string;
}

export interface PlayLesson {
  title: string;
  /** The lesson's teaching text. May contain markup. */
  learn: string;
  /** The lesson's worked example, on numbers of its own. */
  example: string;
}

export interface SealedQuestion {
  problem: Problem;
  /** True when the Kreationale sealer solved the question itself and agrees with the playground's answer. */
  solved: boolean;
  /** True when a piece of text states an answer KreGuard cannot hash, such as a formula or a clock time. */
  leaks(text: string): boolean;
}

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** Stands in for an answer with no number in it, so the key is never empty. */
const NO_NUMBER = 9_173_651.37;

export function plain(text: string): string {
  return text
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/[\u2212\u2013]/g, "-")
    .replace(/\u00d7/g, "*")
    .replace(/\u00f7/g, "/")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => `^${Array.from(run, (c) => SUPERSCRIPT.indexOf(c)).join("")}`)
    .replace(/\s+/g, " ")
    .trim();
}

const squash = (text: string) => plain(text).toLowerCase().replace(/[\s$*]/g, "");
/** Lesson text as a student reads it: markup removed, math glyphs kept. */
export const readable = (text: string) => text.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const sentences = (text: string) => readable(text).split(/(?<=[.!?])\s+/).filter(Boolean);

function signedNumbers(text: string): number[] {
  const source = plain(text);
  return Array.from(source.matchAll(/\d+(?:\.\d+)?/g), (match) => {
    const before = source.slice(0, match.index).trimEnd();
    const negative = before.endsWith("-") && !/[\w)]$/.test(before.slice(0, -1).trimEnd());
    return negative ? -Number(match[0]) : Number(match[0]);
  });
}

/** The numbers a reply must not hand over. Symbolic answers contribute the numbers the question did not print. */
export function answerValues(answer: number | string, statement: string): number[] {
  if (typeof answer === "number") return [answer];
  const text = plain(answer).replace(/[$,%°]/g, "").trim();
  const fraction = /^(-?\d+)\s*\/\s*(\d+)$/.exec(text);
  if (fraction && Number(fraction[2]) !== 0) return [Number(fraction[1]) / Number(fraction[2])];
  if (/^-?\d+(?:\.\d+)?$/.test(text)) return [Number(text)];
  const factors = Array.from(text.matchAll(/\(\s*[a-z]\s*([+-])\s*(\d+(?:\.\d+)?)\s*\)/g), (m) => (m[1] === "+" ? -Number(m[2]) : Number(m[2])));
  if (factors.length >= 2 && /^(?:\([^()]*\))+$/.test(text.replace(/\s+/g, ""))) return [...new Set(factors)];
  const given = new Set(signedNumbers(statement).map(Math.abs));
  const fresh = [...new Set(signedNumbers(text))].filter((value) => !given.has(Math.abs(value)));
  const strong = fresh.filter((value) => Math.abs(value) > 1);
  return strong.length > 0 ? strong : fresh;
}

/** A short word answer matches as a whole word, so "AM" is not found inside "same" or "no" inside "enough". */
function wordIn(text: string, word: string): boolean {
  const escaped = plain(word).toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![a-z0-9])${escaped}(?:e?s)?(?![a-z0-9])`).test(plain(text).toLowerCase());
}
const SHORT_WORD = /^[a-z]{2,3}$/;
/** Answers drawn from a tiny closed set. Naming one is giving the answer even when the question happens to use the word. */
const CLOSED_SET = /^(?:true|false|yes|no)$/;

function textGuard(answer: number | string, statement: string, options: (number | string)[]): (text: string) => boolean {
  const needle = squash(String(answer));
  const printed = squash(statement);
  if (needle.length < 2 && !/^[<>=]$/.test(needle)) return () => false;
  const word = plain(String(answer)).toLowerCase();
  if (CLOSED_SET.test(word)) return (text) => wordIn(text, word);
  const short = SHORT_WORD.test(word);
  const has = (squashed: string, raw: string, form: string, formWord: string) => (SHORT_WORD.test(formWord) ? wordIn(raw, formWord) : squashed.includes(form));
  if (short ? wordIn(statement, word) : printed.includes(needle)) {
    // The answer is one of the choices printed in the question. Naming it without its rivals picks it out.
    const rivals = options
      .map((option) => ({ form: squash(String(option)), word: plain(String(option)).toLowerCase() }))
      .filter((option) => option.form !== needle && (SHORT_WORD.test(option.word) ? wordIn(statement, option.word) : printed.includes(option.form)));
    if (rivals.length === 0) return () => false;
    return (text) => {
      const hay = squash(text);
      return has(hay, text, needle, word) && !rivals.every((rival) => has(hay, text, rival.form, rival.word));
    };
  }
  if (typeof answer === "number" || /^-?\d+(?:\.\d+)?$/.test(needle)) return () => false;
  const forms = [needle];
  const pair = /^(\([^()]+\))(\([^()]+\))$/.exec(needle);
  if (pair) forms.push(pair[2]! + pair[1]!);
  return (text) => {
    const hay = squash(text);
    return forms.some((form) => (short ? wordIn(text, word) : hay.includes(form)));
  };
}

function parsed(text: string): Problem | null {
  try {
    return problemFromText(plain(text));
  } catch {
    return null;
  }
}

function solvedBySealer(question: PlayQuestion, values: number[]): Problem | null {
  const tolerance = question.tol ?? 1e-6;
  const wanted = [...values].sort((a, b) => a - b);
  const afterColon = question.p.includes(":") ? question.p.slice(question.p.indexOf(":") + 1) : undefined;
  for (const candidate of [question.big, afterColon, question.p]) {
    if (!candidate) continue;
    const problem = parsed(candidate);
    if (!problem || problem.answers.length !== wanted.length) continue;
    const found = [...problem.answers].sort((a, b) => a - b);
    if (found.every((value, i) => Math.abs(value - wanted[i]!) <= tolerance)) return problem;
  }
  return null;
}

/** Wraps a model so a draft that states an unhashable answer is retried once, then dropped. */
export function screened(drafter: Drafter, leaks: (text: string) => boolean, onBlock: () => void = () => {}): Drafter {
  return {
    name: drafter.name,
    async draft(input) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const text = await drafter.draft(attempt === 0 ? input : { ...input, feedback: "The draft stated the answer." });
        if (!text || !leaks(text)) return text;
        onBlock();
      }
      return null;
    },
  };
}

const NUDGES = [
  "Read the question again. What is it asking you to find?",
  "Which facts in the question will you use, and which are only there for the story?",
  "Say the question in your own words before you calculate anything.",
];

export function sealQuestion(question: PlayQuestion, lesson: PlayLesson): SealedQuestion {
  const statement = plain(`${question.p} ${question.big ?? ""}`);
  const values = answerValues(question.a, statement);
  const leaks = textGuard(question.a, statement, question.o ?? []);
  const exact = values.length > 0 ? solvedBySealer(question, values) : null;
  if (exact) return { problem: exact, solved: true, leaks };

  const title = readable(lesson.title);
  const example = readable(lesson.example);
  const clean = (texts: string[]) => texts.filter((text) => !leaks(text));
  const family: Family = question.big && plain(question.p).length < 40 ? "arithmetic" : "word";
  const variable = /(?<![a-z])x(?![a-z])/i.test(`${statement} ${plain(String(question.a))}`) ? "x" : null;
  const problem: Problem = {
    id: `playground:${statement.slice(0, 60)}`,
    family,
    statement,
    variable,
    steps: [{
      move: { op: "evaluate", operand: null },
      phrase: "Work out the result.",
      show: readable(String(question.a)),
      forms: [],
      values,
      hints: {
        nudge: clean(NUDGES),
        concept: clean([
          `The idea behind this one: ${sentences(lesson.learn).slice(0, 2).join(" ")}`,
          `This question is about ${title.toLowerCase()}. Which rule from the lesson fits what you are given?`,
        ]),
        next: clean([
          `Here is the same move on other numbers. ${example} Now make that first move with your own numbers.`,
          "Write only the first small step, then check it against the question before you go on.",
        ]),
      },
    }],
    answers: values.length > 0 ? values : [NO_NUMBER],
    answerText: readable(String(question.a)),
    unit: question.unit,
    twins: leaks(example) || !example ? [] : [{ statement: `A ${title.toLowerCase()} question from the lesson.`, lines: sentences(example) }],
    reflect: ["How would you explain that step to a friend?"],
  };
  return { problem, solved: false, leaks };
}
