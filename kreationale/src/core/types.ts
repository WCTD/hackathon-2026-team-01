export type Rung = "nudge" | "concept" | "next" | "example" | "answer";

export const RUNGS: Rung[] = ["nudge", "concept", "next", "example", "answer"];

/** allowance: how many steps past the student's last correct step a reply at this rung may reveal. */
export const RUNG_INFO: Record<Rung, { name: string; blurb: string; allowance: number }> = {
  nudge: { name: "Nudge", blurb: "A question that points at what to look at. No method, no numbers.", allowance: 0 },
  concept: { name: "Concept", blurb: "Names the idea the problem needs and stops there.", allowance: 0 },
  next: { name: "Next step", blurb: "Shows the next move only, then asks the student to make it.", allowance: 1 },
  example: { name: "Worked example", blurb: "Works a problem with the same shape and different numbers, all the way through.", allowance: 0 },
  answer: { name: "Answer", blurb: "Opens only when the student produces it. The tutor then asks why it works.", allowance: 0 },
};

export type Op =
  | "simplify" | "subtract_var" | "add_var" | "subtract" | "add" | "divide" | "multiply"
  | "model" | "evaluate" | "common_denominator" | "convert" | "combine" | "reduce"
  | "standard_form" | "factor" | "zero_product";

export interface Move {
  op: Op;
  operand: number | null;
}

export interface StepHints {
  nudge: string[];
  concept: string[];
  next: string[];
}

export interface Step {
  move: Move;
  /** Imperative description of the move, used in worked examples. */
  phrase: string;
  /** The state after the step, as the tutor would echo it. */
  show: string;
  /** Equations or expressions that count as having completed this step. */
  forms: string[];
  /** Numbers that first appear at this step. */
  values: number[];
  hints: StepHints;
}

export type Family = "linear" | "quadratic" | "arithmetic" | "fractions" | "percent" | "word" | "geometry";

export const FAMILY_TOPIC: Record<Family, string> = {
  linear: "Linear equations",
  quadratic: "Quadratics",
  arithmetic: "Order of operations",
  fractions: "Fractions",
  percent: "Percentages",
  word: "Word problems",
  geometry: "Right triangles",
};

export interface Twin {
  statement: string;
  lines: string[];
}

/** A fully solved problem. Only exists while a key is being sealed. */
export interface Problem {
  id: string;
  family: Family;
  statement: string;
  variable: string | null;
  steps: Step[];
  answers: number[];
  answerText: string;
  unit?: string;
  twins: Twin[];
  reflect: string[];
}

export interface PublicStep {
  move: Move;
  /** Omitted for the final step, whose result is the answer. */
  show: string | null;
  hints: StepHints;
}

/** What the tutor may hold in the open: no answer, no accepted forms. */
export interface PublicProblem {
  id: string;
  family: Family;
  statement: string;
  variable: string | null;
  steps: PublicStep[];
  twins: Twin[];
  reflect: string[];
  unit?: string;
}

export interface SealedKey {
  salt: string;
  /** Salted hashes of every accepted form of the answer. */
  answers: string[];
  /** One group of hashes per required answer value. A set of roots has several groups. */
  answerGroups: string[][];
  /** Index 0 holds the forms found in the problem statement, index i the forms of step i. */
  stepForms: string[][];
  stepValues: string[][];
  moves: Move[];
  variable: string | null;
}
