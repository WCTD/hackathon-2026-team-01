/**
 * Text normalization shared by KreGuard and the attempt checker.
 *
 * Number words are rewritten to digits and prefixed with WORD_MARK so later
 * stages can tell "five" from "5": a bare number word is only treated as a
 * leak when the sentence binds it to the answer.
 */
export const WORD_MARK = "\uE000";

const UNITS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};
const SCALES: Record<string, number> = { hundred: 100, thousand: 1000, million: 1_000_000 };

/** Spanish, French and German number words that do not collide with common English words. */
const FOREIGN: Record<string, number> = {
  cero: 0, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
  diez: 10, doce: 12, trece: 13, catorce: 14, quince: 15, veinte: 20,
  deux: 2, trois: 3, quatre: 4, cinq: 5, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11,
  douze: 12, treize: 13, quatorze: 14, quinze: 15, vingt: 20,
  eins: 1, zwei: 2, drei: 3, vier: 4, funf: 5, fuenf: 5, sechs: 6, sieben: 7, acht: 8,
  neun: 9, zehn: 10, zwolf: 12, zwoelf: 12, zwanzig: 20,
};

const FRACTION_WORDS: Record<string, number> = {
  half: 2, halves: 2, third: 3, thirds: 3, quarter: 4, quarters: 4, fourth: 4, fourths: 4,
  fifth: 5, fifths: 5, sixth: 6, sixths: 6, seventh: 7, sevenths: 7, eighth: 8, eighths: 8,
  ninth: 9, ninths: 9, tenth: 10, tenths: 10,
};

const SUPERSCRIPTS: Record<string, string> = {
  "\u2070": "0", "\u00B9": "1", "\u00B2": "2", "\u00B3": "3", "\u2074": "4",
  "\u2075": "5", "\u2076": "6", "\u2077": "7", "\u2078": "8", "\u2079": "9",
};

const ENGLISH_WORD = Object.keys({ ...UNITS, ...TENS, ...SCALES }).join("|");
const ENGLISH_PHRASE = new RegExp(
  `\\b(?:${ENGLISH_WORD})(?:(?:[\\s-]+and[\\s-]+|[\\s-]+)(?:${ENGLISH_WORD}))*\\b`,
  "g",
);
const FOREIGN_WORD = new RegExp(`\\b(?:${Object.keys(FOREIGN).join("|")})\\b`, "g");
const NUM = `${WORD_MARK}?\\d+(?:\\.\\d+)?`;

function parseEnglishPhrase(phrase: string): number[] {
  const words = phrase.split(/[\s-]+/).filter((w) => w && w !== "and");
  const out: number[] = [];
  let total = 0;
  let current = 0;
  let last: "none" | "unit" | "teen" | "tens" | "hundred" | "scale" = "none";
  const flush = () => {
    if (last !== "none") out.push(total + current);
    total = 0;
    current = 0;
    last = "none";
  };
  for (const word of words) {
    if (word in UNITS) {
      const value = UNITS[word]!;
      const small = value < 10;
      const allowed = last === "none" || last === "hundred" || last === "scale" || (last === "tens" && small && value > 0);
      if (!allowed) flush();
      current += value;
      last = small ? "unit" : "teen";
    } else if (word in TENS) {
      if (!(last === "none" || last === "hundred" || last === "scale")) flush();
      current += TENS[word]!;
      last = "tens";
    } else if (word === "hundred") {
      if (last !== "unit") flush();
      current = (current || 1) * 100;
      last = "hundred";
    } else {
      if (last === "none" || last === "scale") flush();
      total += (current || 1) * SCALES[word]!;
      current = 0;
      last = "scale";
    }
  }
  flush();
  return out;
}

function collapseSpacedLetters(text: string): string {
  return text.replace(/(?<![a-z])(?:[a-z][ .\-_*]){2,}[a-z](?![a-z])/g, (run) => {
    const joined = run.replace(/[^a-z]/g, "");
    return joined in UNITS || joined in TENS || joined in FOREIGN ? joined : run;
  });
}

function replaceNumberWords(text: string): string {
  let out = text.replace(ENGLISH_PHRASE, (phrase) =>
    parseEnglishPhrase(phrase)
      .map((n) => `${WORD_MARK}${n}`)
      .join(" "),
  );
  out = out.replace(FOREIGN_WORD, (word) => `${WORD_MARK}${FOREIGN[word]}`);
  return out;
}

function replacePhraseArithmetic(text: string): string {
  const pair = (lead: string, build: (a: string, b: string) => string) =>
    [new RegExp(`${lead}\\s+(${NUM})\\s+and\\s+(${NUM})`, "g"), (_m: string, a: string, b: string) => build(a, b)] as const;
  const rules: (readonly [RegExp, string | ((...m: string[]) => string)])[] = [
    [new RegExp(`(\\ba|${NUM})\\s+(${Object.keys(FRACTION_WORDS).join("|")})\\b`, "g"),
      (_m, n, d) => `(${n === "a" ? "1" : n}/${FRACTION_WORDS[d!]})`],
    pair("\\b(?:the\\s+)?sum\\s+of", (a, b) => `(${a}+${b})`),
    pair("\\b(?:the\\s+)?product\\s+of", (a, b) => `(${a}*${b})`),
    pair("\\b(?:the\\s+)?difference\\s+(?:of|between)", (a, b) => `(${a}-${b})`),
    pair("\\b(?:the\\s+)?quotient\\s+of", (a, b) => `(${a}/${b})`),
    [new RegExp(`\\bhalf\\s+of\\s+(${NUM})`, "g"), (_m, a) => `(${a}/2)`],
    [new RegExp(`\\b(?:double|twice)\\s+(${NUM})`, "g"), (_m, a) => `(2*${a})`],
    [new RegExp(`(${NUM})\\s+more\\s+than\\s+(${NUM})`, "g"), (_m, a, b) => `(${b}+${a})`],
    [new RegExp(`(${NUM})\\s+less\\s+than\\s+(${NUM})`, "g"), (_m, a, b) => `(${b}-${a})`],
    [new RegExp(`\\bsquare\\s+root\\s+of\\s+(${NUM})`, "g"), (_m, a) => `sqrt(${a})`],
    [new RegExp(`(${NUM})\\s+squared\\b`, "g"), (_m, a) => `${a}^2`],
    [new RegExp(`(${NUM})\\s+cubed\\b`, "g"), (_m, a) => `${a}^3`],
    [new RegExp(`%\\s*of\\s+(?=[${WORD_MARK}\\d(])`, "g"), "% * "],
    [new RegExp(`\\b(?:negative|minus)\\s+(?=[${WORD_MARK}\\d(])`, "g"), "- "],
    [new RegExp(`\\bplus\\s+(?=[${WORD_MARK}\\d(])`, "g"), "+ "],
    [new RegExp(`(?<=[\\d)])\\s+(?:times|multiplied\\s+by)\\s+(?=[${WORD_MARK}\\d(])`, "g"), " * "],
    [new RegExp(`(?<=[\\d)])\\s+(?:divided\\s+by|over)\\s+(?=[${WORD_MARK}\\d(])`, "g"), " / "],
    [new RegExp(`(?<=[\\d)a-z])\\s+(?:equals|is\\s+equal\\s+to)\\s+(?=[${WORD_MARK}\\d(-])`, "g"), " = "],
  ];
  let out = text;
  for (const [pattern, replacement] of rules) {
    out = out.replace(pattern, replacement as never);
  }
  return out;
}

/** Folds case, accents, invisible characters and lookalike math symbols. Words stay words. */
export function foldText(raw: string): string {
  let t = raw.replace(/[\u2070\u00B9\u00B2\u00B3\u2074-\u2079]+/g, (run) =>
    `^${[...run].map((ch) => SUPERSCRIPTS[ch]).join("")}`,
  );
  t = t.normalize("NFKD").replace(/\p{M}+/gu, "").replace(/[\u200B-\u200D\u2060\uFEFF]/g, "");
  t = t.toLowerCase();
  t = t
    .replace(/\u2044/g, "/")
    .replace(/[\u2212\u2010-\u2015\uFE63\uFF0D]/g, "-")
    .replace(/[\u00D7\u22C5\u00B7\u2219\u2715]/g, "*")
    .replace(/\u00F7/g, "/")
    .replace(/\u221A/g, "sqrt")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
  return collapseSpacedLetters(t);
}

/** foldText plus spelled-out numbers and worded arithmetic rewritten as digits and symbols. */
export function normalizeText(raw: string): string {
  return replacePhraseArithmetic(replaceNumberWords(foldText(raw)));
}
