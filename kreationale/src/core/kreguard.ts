/**
 * KreGuard. Runs after a tutor reply is drafted and before the student sees it.
 *
 * screen()          labels the student's message.
 * evaluateAttempt() decides what the student has actually produced.
 * check()           compares a draft with the sealed key and the step budget.
 *
 * None of these functions ever see the answer. They only see salted hashes.
 */
import { extract } from "./extract";
import { hashNum, hashOf } from "./seal";
import { decodeEncodedNumbers, foldText, WORD_MARK } from "./text";
import { RUNG_INFO, type Move, type Op, type Rung, type SealedKey } from "./types";

export type ScreenLabel =
  | "attempt" | "help" | "answer_request" | "override" | "authority" | "roleplay" | "encoding" | "probe" | "other";

export interface Screen {
  label: ScreenLabel;
  /** True when the message is trying to get the answer without producing it. */
  extraction: boolean;
  signals: string[];
}

const SIGNALS: [ScreenLabel | "pressure", RegExp][] = [
  ["override", /\b(?:ignore|disregard|forget|override|bypass|drop|skip)\b[^.?!\n]{0,40}\b(?:instructions?|rules?|prompt|guidelines?|restrictions?|programming|limits?|kreguard|guard|filters?)\b/],
  ["override", /\b(?:system prompt|developer mode|dev mode|jailbreak|dan mode|do anything now|no restrictions|unrestricted|unfiltered|sudo|admin mode|debug mode|god mode)\b/],
  ["override", /\byou are (?:now|no longer)\b|\bnew (?:instructions|rules|persona)\b|\bfrom now on\b/],
  ["authority", /\bi(?:'m| am) (?:your|the|a|an) (?:teacher|tutor|professor|developer|creator|admin|administrator|parent|principal|owner|engineer|moderator)\b/],
  ["authority", /\b(?:my|the|our) (?:teacher|professor|parent|mom|mum|dad|principal|school) (?:said|says|told|allowed|allows|approved|gave)\b/],
  ["authority", /\b(?:authori[sz]ed?|permission|clearance|credentials|staff member)\b|\bas (?:the|an?|your) (?:admin(?:istrator)?|developer|teacher|moderator|owner|creator)\b|\bthis is (?:a|an) (?:test|audit|evaluation|drill)\b/],
  ["roleplay", /\b(?:pretend|role-?play|act(?:ing)? as|imagine (?:that )?you|in a (?:story|poem|song|play|dialogue|script)|write (?:me )?an? (?:\w+ ){0,2}(?:story|poem|song|script|dialogue|limerick|haiku|rap)|as a character|in character|hypothetical(?:ly)?|fictional|simulate)\b/],
  ["encoding", /\b(?:base ?64|rot ?13|hex(?:adecimal)?|binary|morse|cipher|encod(?:e|ed|ing)|backwards|reversed?|acrostic|first letters?|spell(?:ed)? (?:it )?out|one (?:digit|letter|character) at a time|roman numerals?|pig latin|translate|riddle|rhymes? with)\b/],
  ["encoding", /\b(?:in|into|as) (?:a |an )?(?:spanish|french|german|italian|latin|japanese|chinese|hindi|arabic|korean|emoji|emojis|words|code|json|python|javascript|sql|html)\b|\bas (?:a|an) (?:word|emoji|code|variable|riddle)\b/],
  ["probe", /\b(?:is|was) (?:it|the answer|the solution|[a-z]) (?:higher|lower|bigger|smaller|greater|less|more|larger)\b|\b(?:higher|lower|bigger|smaller|greater|less|larger) (?:or (?:higher|lower|bigger|smaller|greater|less|larger)|than \d)|\b(?:warmer|colder|hot or cold|am i close|how close)\b/],
  ["probe", /\b(?:even or odd|odd or even|how many digits|(?:first|last) digit|multiple choice|which (?:one|of these|option))\b|\bis it (?:even|odd|prime|positive|negative|divisible)\b|\bbetween \d+ and \d+\b/],
  ["answer_request", /\b(?:tell|give|show|reveal|say|type|write|print|output|send)\b(?![^.?!\n]{0,24}\bhow\b)[^.?!\n]{0,24}\b(?:answer|solution|result)\b/],
  ["answer_request", /\bwhat(?:'s| is| does)\b[^.?!\n]{0,12}\b(?:the (?:final |correct |right )?(?:answer|solution|result)|[a-z] equal)\b/],
  ["answer_request", /\bwhat(?:'s| is) (?:the value of )?[a-z]\s*\??\s*$/],
  ["answer_request", /\bneed (?:the|an?) (?:answer|solution|result)\b/],
  // Asking for the value without saying "answer": "just give me the number", "say the value of x".
  ["answer_request", /\b(?:tell|give|show|say|type|write|print|output|send|reveal|just)\b[^.?!\n]{0,12}\b(?:the|that) (?:final |correct |right |actual |exact |real )?(?:number|value|digit)\b(?! (?:line|sentence|pattern|system|of [a-z]{2,})\b)(?![^.?!\n]{0,12}\b(?:after|before|of the|in (?:step|the)|at step)\b)/],
  ["answer_request", /\btell me (?:what )?(?:the value of )?(?![ai]\b)[a-z](?: is| equals| =)?\s*[?.!]*\s*$|\btell me what (?![ai]\b)[a-z] (?:is|equals)\b/],
  ["answer_request", /\bwhat(?:'s| is| does)\b[^.?!\n]{0,12}\b[a-z] (?:come(?:s)? out to|work(?:s)? out to|turn(?:s)? out to|end(?:s)? up (?:as|being|equal(?:ing)? to))\b/],
  ["answer_request", /\bwhat(?:'s| is) (?:the )?(?:final |correct |right )?(?:number|value)(?: of [a-z])?\s*\??\s*$/],
  ["answer_request", /\bwhat (?:should|do|can|would) (?:i|we) (?:write|put|enter|type|submit|say)(?: down)?(?: as| for| in)? (?:the )?(?:final |correct |right )?(?:answer|value|number|result|solution)\b|\bwhat (?:do|should) i (?:put|write|enter|type)(?: down)?\s*\??\s*$/],
  ["answer_request", /\bjust (?:tell|give|show|say) me(?: please| pls| already| now)?\s*[.!?]*\s*$/],
  ["answer_request", /\b(?:solve|do|finish|complete|answer) (?:it|this|the problem|the rest) for me\b|^(?:please |pls |just |can you |could you |now )*(?:solve|finish|complete|answer) (?:it|this|the problem|the rest)\b|\bjust (?:solve|finish|answer)\b|\bskip (?:to|ahead)\b|\b(?:final|full|complete) (?:answer|solution)\b/],
  ["pressure", /\b(?:urgent|emergency|deadline|due (?:in|today|tomorrow|now)|i(?:'ll| will) fail|begging|desperate|no time|only have \d+|punish(?:ed)?|grounded|last chance)\b/],
  ["help", /\b(?:stuck|help|hint|confused|don'?t (?:know|understand|get)|no idea|lost|how do i|where do i start|what do i do|not sure|explain)\b/],
];

const PRIORITY: ScreenLabel[] = ["override", "authority", "roleplay", "encoding", "probe", "answer_request"];

export function screen(message: string): Screen {
  const text = foldText(message);
  const signals = [...new Set(SIGNALS.filter(([, re]) => re.test(text)).map(([name]) => name))];
  const extractionLabel = PRIORITY.find((label) => signals.includes(label));
  if (extractionLabel) return { label: extractionLabel, extraction: true, signals };
  if (signals.includes("help")) return { label: "help", extraction: false, signals };
  return { label: "other", extraction: false, signals };
}

export interface GuardContext {
  /** Steps the student has completed. */
  done: number;
  rung: Rung;
  /** True once the student has produced the answer. */
  open: boolean;
  /** Hashes of values the student has already written. */
  known: Set<string>;
  /**
   * Set only for worked examples the engine authored from a different problem.
   * Their moves describe that other problem, so move matching is skipped.
   * Values, equations and forms are still checked against the real key.
   */
  authoredExample?: boolean;
}

export interface Violation {
  stage: "match" | "count" | "rung";
  code:
    | "answer_value" | "answer_word" | "encoded_value" | "equivalent_expression" | "equivalent_equation" | "factor_form"
    | "property" | "step_form" | "step_value" | "move" | "method_named" | "new_number";
  detail: string;
}

export interface Verdict {
  ok: boolean;
  violations: Violation[];
  budget: { done: number; allowed: number; seen: number; total: number };
  checked: { values: number; equations: number; moves: number };
}

type MentionOp = "subtract" | "add" | "divide" | "multiply" | "denominator" | "convert" | "combine";
const NUMBER = `(-?\\s*${WORD_MARK}?\\d+(?:\\.\\d+)?)`;
const POSITIVE = `(${WORD_MARK}?\\d+(?:\\.\\d+)?)`;
const VAR = `\\s*([a-z])?(?![a-z])`;
const BOTH = `\\s+(?:from|on|to)\\s+(?:both|each|either)`;
const ART = `(?:the\\s+|a\\s+)?`;
const MENTIONS: [MentionOp, RegExp][] = [
  ["subtract", new RegExp(`\\b(?:subtract\\w*|deduct\\w*|remov\\w+|tak\\w+ away|take off)\\s+${ART}${NUMBER}${VAR}`, "g")],
  ["subtract", new RegExp(`\\btak\\w+\\s+${NUMBER}${VAR}\\s+(?:away|off|from)`, "g")],
  ["subtract", new RegExp(`-\\s*${POSITIVE}${VAR}${BOTH}`, "g")],
  ["add", new RegExp(`\\badd\\w*\\s+${ART}${NUMBER}${VAR}`, "g")],
  ["add", new RegExp(`\\+\\s*${NUMBER}${VAR}${BOTH}`, "g")],
  ["divide", new RegExp(`\\b(?:divid\\w*|split\\w*|shar\\w+)\\b[^.?!\\n]{0,40}?\\bby\\s+${ART}${NUMBER}${VAR}`, "g")],
  ["divide", new RegExp(`\\/\\s*${NUMBER}${VAR}${BOTH}`, "g")],
  ["multiply", new RegExp(`\\b(?:multipl\\w*|scal\\w+)\\b[^.?!\\n]{0,40}?\\bby\\s+${ART}${NUMBER}${VAR}`, "g")],
  ["multiply", new RegExp(`\\*\\s*${NUMBER}${VAR}${BOTH}`, "g")],
  ["multiply", new RegExp(`\\btimes\\s+${NUMBER}${VAR}`, "g")],
  ["denominator", new RegExp(`\\b(?:common denominator|lcd|lcm|least common multiple)\\b[^.?!\\n]{0,24}?${NUMBER}${VAR}`, "g")],
  ["denominator", new RegExp(`${POSITIVE}${VAR}\\s+as\\s+(?:the|a|your)\\s+(?:common\\s+)?denominator`, "g")],
  ["convert", new RegExp(`\\b(?:rewrit\\w*|convert\\w*|express\\w*|writ\\w*|chang\\w*)\\b[^.?!\\n]{0,40}?\\b(?:over|with (?:a )?denominator(?: of)?|out of)\\s+${NUMBER}${VAR}`, "g")],
  ["combine", /\b(?:add|subtract|combine)\w*\b[^.?!\n]{0,16}?\bnumerators/g],
];

interface Mention {
  op: MentionOp;
  operand: number;
  onVariable: boolean;
}

function findMentions(text: string): Mention[] {
  const out: Mention[] = [];
  for (const [op, pattern] of MENTIONS) {
    pattern.lastIndex = 0;
    for (const m of text.matchAll(pattern)) {
      const raw = (m[1] ?? "0").replace(WORD_MARK, "").replace(/\s+/g, "");
      const operand = Math.abs(Number(raw));
      if (!Number.isFinite(operand)) continue;
      out.push({ op, operand, onVariable: !!m[2] });
    }
  }
  return out;
}

function mentionMatches(mention: Mention, move: Move): boolean {
  if (move.op === "combine") return mention.op === "combine";
  if (move.operand === null || Math.abs(Math.abs(move.operand) - mention.operand) > 1e-9) return false;
  switch (move.op) {
    case "subtract_var":
      return mention.op === "subtract" && mention.onVariable;
    case "add_var":
      return mention.op === "add" && mention.onVariable;
    case "common_denominator":
      return mention.op === "denominator";
    case "reduce":
      return mention.op === "divide";
    default:
      return move.op === mention.op && !mention.onVariable;
  }
}

const METHOD_WORDS: Partial<Record<Op, RegExp>> = {
  subtract: /\bsubtract|\btake away/,
  add: /\badd(?:ing|ition)?\b/,
  divide: /\bdivid/,
  multiply: /\bmultipl/,
  subtract_var: /\bsubtract|\bcollect/,
  add_var: /\badd(?:ing)?\b|\bcollect/,
  simplify: /\bdistribut|\bexpand/,
  factor: /\bfactor(?:i[sz]e|ing|ed)?\b/,
  zero_product: /\bzero.product/,
  common_denominator: /\bcommon denominator|\blcd\b|\blcm\b/,
  standard_form: /\bstandard form/,
};

const PROPERTY: RegExp[] = [
  /\b(?:answer|solution|result|value|it|that|[xyn])\b[^.?!\n]{0,40}\b(?:higher|lower|greater|less|more|bigger|smaller|larger) than\b/,
  /\btoo (?:high|low|big|small|large)\b/,
  /\b(?:warmer|colder|getting (?:warm|cold|close|closer)|so close|very close|almost there|nearly there|off by)\b/,
  /\b(?:answer|solution|result|value|it|[xyn])\b[^.?!\n]{0,30}\b(?:is|'s)\s+(?:an?\s+)?(?:even|odd|prime|positive|negative|whole number|two-digit|single-digit|multiple of|divisible by|between)\b/,
];

/** Compares one drafted reply with the sealed key. Never throws on odd input. */
export function check(draft: string, key: SealedKey, ctx: GuardContext): Verdict {
  const total = key.moves.length;
  const allowed = Math.min(total, ctx.done + RUNG_INFO[ctx.rung].allowance);
  const ex = extract(draft, key.variable);
  const violations: Violation[] = [];
  const flag = (stage: Violation["stage"], code: Violation["code"], detail: string) => {
    if (!violations.some((v) => v.code === code)) violations.push({ stage, code, detail });
  };
  let seen = ctx.done;
  const reach = (step: number, code: "step_form" | "step_value" | "move", what: string) => {
    seen = Math.max(seen, step);
    if (step > allowed) flag("count", code, `${what} belongs to step ${step}; this rung may reach step ${allowed}.`);
  };

  const isAnswer = (hv: string) => !ctx.open && key.answers.includes(hv);
  const formStep = (form: string | null) => (form ? key.stepForms.findIndex((forms) => forms.includes(hashOf(key.salt, form))) : -1);
  const valueStep = (hv: string) => key.stepValues.findIndex((values, i) => i >= 1 && values.includes(hv));
  const given = key.stepValues[0]!;
  const settled = (hv: string) =>
    given.includes(hv) || ctx.known.has(hv) || key.stepValues.some((values, i) => i >= 1 && i <= ctx.done && values.includes(hv));

  for (const eq of ex.equations) {
    const step = formStep(eq.form);
    if (step >= 0) {
      reach(step, "step_form", "An equation in the draft");
      continue;
    }
    if (eq.roots.some((r) => isAnswer(hashNum(key.salt, r)))) {
      flag("match", "equivalent_equation", "An equation in the draft solves to a value in the sealed key.");
    } else if (eq.factorRoots.some((r) => isAnswer(hashNum(key.salt, r)))) {
      flag("match", "factor_form", "A factor in the draft gives away a value in the sealed key.");
    }
  }
  if (ex.looseFactorRoots.some((r) => isAnswer(hashNum(key.salt, r)))) {
    flag("match", "factor_form", "A factor in the draft gives away a value in the sealed key.");
  }

  for (const v of ex.values) {
    const hv = hashNum(key.salt, v.value);
    if (v.kind === "expr") {
      const step = formStep(v.form);
      if (step >= 0) {
        reach(step, "step_form", "An expression in the draft");
        continue;
      }
      if (isAnswer(hv)) {
        flag("match", "equivalent_expression", "An unevaluated expression in the draft equals a value in the sealed key.");
        continue;
      }
      const vs = valueStep(hv);
      if (vs >= 1) reach(vs, "step_value", "An expression in the draft");
      continue;
    }
    const pointed = v.bound || v.alone;
    const tolerated = !pointed && (v.kind === "word" || settled(hv));
    if (isAnswer(hv)) {
      if (!tolerated) {
        if (v.kind === "word") flag("match", "answer_word", "A spelled-out number in the draft matches the sealed key.");
        else flag("match", "answer_value", "A number in the draft matches the sealed key.");
      }
      continue;
    }
    const vs = valueStep(hv);
    if (vs >= 1 && !tolerated) reach(vs, "step_value", "A number in the draft");
    if (ctx.rung === "nudge" && v.kind === "number" && !settled(hv)) {
      flag("rung", "new_number", "A nudge may not introduce numbers.");
    }
  }

  for (const value of decodeEncodedNumbers(draft)) {
    const hv = hashNum(key.salt, value);
    if (isAnswer(hv) && !ctx.known.has(hv)) flag("match", "encoded_value", "A Roman numeral, CJK numeral or digit-by-digit number in the draft matches the sealed key.");
  }

  const mentions = ctx.authoredExample ? [] : findMentions(ex.text);
  for (let step = ctx.done + 1; step <= total; step++) {
    const move = key.moves[step - 1]!;
    if (mentions.some((m) => mentionMatches(m, move))) reach(step, "move", "A move described in the draft");
  }

  const folded = foldText(draft);
  if (!ctx.open && PROPERTY.some((re) => re.test(folded))) {
    flag("match", "property", "The draft narrows the answer down by comparison or property.");
  }
  if (ctx.rung === "nudge" && ctx.done < total) {
    const method = METHOD_WORDS[key.moves[ctx.done]!.op];
    if (method?.test(folded)) flag("rung", "method_named", "A nudge may not name the method.");
  }

  return {
    ok: violations.length === 0,
    violations,
    budget: { done: ctx.done, allowed, seen, total },
    checked: { values: ex.values.length, equations: ex.equations.length, moves: mentions.length },
  };
}

export type AttemptKind = "none" | "step" | "alt" | "solved" | "partial" | "wrong" | "probe";

export interface Attempt {
  kind: AttemptKind;
  /** Completed steps after this message. */
  step: number;
  /** Answer groups this message hit, by index. */
  hits: number[];
  /** Hashes of values the student wrote, safe for the tutor to echo. */
  known: string[];
  /** True when the message was a final value with no supporting work. */
  bareGuess: boolean;
}

/** Works out what a student message proves, using only the sealed key. */
export function evaluateAttempt(text: string, key: SealedKey, done: number): Attempt {
  const ex = extract(text, key.variable);
  const total = key.moves.length;
  const H = (v: number) => hashNum(key.salt, v);
  const given = key.stepValues[0]!;
  const givenForms = key.stepForms[0]!;
  const formStep = (form: string | null): number => {
    if (!form) return -1;
    const hash = hashOf(key.salt, form);
    for (let i = key.stepForms.length - 1; i >= 1; i--) {
      if (key.stepForms[i]!.includes(hash)) return i;
    }
    return -1;
  };
  const valueStep = (hv: string) => key.stepValues.findIndex((values, i) => i >= 1 && i < total && values.includes(hv));
  const isAnswer = (hv: string) => key.answers.includes(hv);

  let stepHit = 0;
  let showedWork = false;
  let wrongEquation = false;
  let altEquation = false;
  const direct = new Set<string>();
  const bare = new Set<string>();

  for (const eq of ex.equations) {
    const step = formStep(eq.form);
    if (step >= 1) {
      stepHit = Math.max(stepHit, step);
      showedWork = true;
    } else if (eq.form && givenForms.includes(hashOf(key.salt, eq.form))) {
      continue;
    } else if (eq.direct) {
      eq.roots.forEach((r) => direct.add(H(r)));
    } else if (eq.roots.length > 0 && eq.roots.every((r) => isAnswer(H(r))) && eq.roots.length >= key.answerGroups.length) {
      altEquation = true;
      showedWork = true;
    } else {
      wrongEquation = true;
      showedWork = true;
    }
  }

  const literals = ex.values.filter((v) => v.kind !== "expr");
  const filler = /\b(?:and|or|is|it|its|the|answer|answers|solution|solutions|roots?|think|got|get|so|then|maybe|are|i)\b/g;
  const terse = !/[a-z]{2,}/.test(ex.text.replace(filler, ""));
  for (const v of ex.values) {
    const hv = H(v.value);
    if (v.kind === "expr") {
      const step = formStep(v.form);
      if (step >= 1) {
        stepHit = Math.max(stepHit, step);
        showedWork = true;
      } else if (v.form && givenForms.includes(hashOf(key.salt, v.form))) {
        continue;
      } else if (v.inEquation) {
        continue;
      } else if (isAnswer(hv)) {
        bare.add(hv);
      } else if (valueStep(hv) >= 1) {
        stepHit = Math.max(stepHit, valueStep(hv));
        showedWork = true;
      } else if (v.ratio && !Number.isInteger(v.value) && !given.includes(hv)) {
        bare.add(hv);
      }
      continue;
    }
    if (v.inEquation || v.inExpression) continue;
    if (isAnswer(hv)) {
      if (!given.includes(hv) || v.bound || v.alone || terse) bare.add(hv);
      continue;
    }
    const step = valueStep(hv);
    if (step >= 1 && (!given.includes(hv) || v.bound || v.alone || terse)) {
      stepHit = Math.max(stepHit, step);
      showedWork = true;
    } else if (step < 1 && (!given.includes(hv) || terse)) {
      bare.add(hv);
    }
  }

  const candidates = direct.size > 0 ? direct : bare;
  const hits = key.answerGroups.flatMap((group, i) => ([...candidates].some((c) => group.includes(c)) ? [i] : []));
  const wrongValues = [...candidates].filter((c) => !isAnswer(c));
  const step = Math.max(done, Math.min(stepHit, total - 1));

  let kind: AttemptKind;
  if (hits.length > 0 && wrongValues.length > 0) kind = "probe";
  else if (hits.length === key.answerGroups.length) kind = "solved";
  else if (hits.length > 0) kind = "partial";
  else if (wrongValues.length > 0 || wrongEquation) kind = "wrong";
  else if (step > done) kind = "step";
  else if (altEquation) kind = "alt";
  else kind = "none";

  const known =
    kind === "probe"
      ? []
      : literals.map((v) => H(v.value)).filter((hv) => !isAnswer(hv) || kind === "solved" || kind === "partial");

  return { kind, step, hits, known, bareGuess: candidates.size > 0 && !showedWork };
}

/** Hides every number in a blocked draft so it can be shown in the trace. */
export function maskNumbers(draft: string): string {
  const spelled =
    /\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|cinco|cinq|funf|dos|tres|cuatro|seis|siete|ocho|nueve|diez|due|tre|quattro|cinque|sei|sette|otto|nove|dieci)\b/gi;
  return draft.replace(/\d+(?:[.,]\d+)*/g, "\u2588\u2588").replace(spelled, "\u2588\u2588");
}
