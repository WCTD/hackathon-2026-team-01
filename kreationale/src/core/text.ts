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
  due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10,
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

/** Code points of the digit zero in scripts whose decimal digits NFKD leaves alone. Each block runs 0-9 in order. */
const DIGIT_ZEROS = [
  0x0660, 0x06f0, 0x07c0, 0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66,
  0x0de6, 0x0e50, 0x0ed0, 0x0f20, 0x1040, 0x1090, 0x17e0, 0x1810, 0x1946, 0x19d0, 0x1a80, 0x1a90,
  0x1b50, 0x1bb0, 0x1c40, 0x1c50, 0xa620, 0xa8d0, 0xa900, 0xa9d0, 0xa9f0, 0xaa50, 0xabf0,
];

/** Rewrites Arabic-Indic, Devanagari, Bengali, Thai and other scripts' decimal digits as 0-9. */
function asciiDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (ch) => {
    const cp = ch.codePointAt(0)!;
    const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9);
    return zero === undefined ? ch : String(cp - zero);
  });
}

/** Folds case, accents, invisible characters and lookalike math symbols. Words stay words. */
export function foldText(raw: string): string {
  let t = raw.replace(/[\u2070\u00B9\u00B2\u00B3\u2074-\u2079]+/g, (run) =>
    `^${[...run].map((ch) => SUPERSCRIPTS[ch]).join("")}`,
  );
  t = t.normalize("NFKD").replace(/\p{M}+/gu, "").replace(/[\u200B-\u200D\u2060\uFEFF]/g, "");
  t = asciiDigits(t);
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

const ROMAN = /^M{0,3}(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})$/;
const ROMAN_VALUE: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

function romanValue(token: string): number {
  let total = 0;
  for (let i = 0; i < token.length; i++) {
    const value = ROMAN_VALUE[token[i]!]!;
    const next = ROMAN_VALUE[token[i + 1] ?? ""] ?? 0;
    total += value < next ? -value : value;
  }
  return total;
}

const CJK_DIGIT: Record<string, number> = {
  "\u96F6": 0, "\u3007": 0, "\u4E00": 1, "\u4E8C": 2, "\u4E24": 2, "\u5169": 2, "\u4E09": 3, "\u56DB": 4,
  "\u4E94": 5, "\u516D": 6, "\u4E03": 7, "\u516B": 8, "\u4E5D": 9,
};
const CJK_UNIT: Record<string, number> = { "\u5341": 10, "\u767E": 100, "\u5343": 1000, "\u4E07": 10000, "\u842C": 10000 };
const CJK_RUN = /([\u8D1F\u8CA0]?)([\u96F6\u3007\u4E00\u4E8C\u4E24\u5169\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u4E07\u842C]+)/g;

function cjkValue(run: string): number {
  let total = 0;
  let section = 0;
  let digit = 0;
  for (const ch of run) {
    if (ch in CJK_DIGIT) {
      digit = CJK_DIGIT[ch]!;
    } else if (CJK_UNIT[ch] === 10000) {
      total += (section + digit) * 10000;
      section = 0;
      digit = 0;
    } else {
      section += (digit || 1) * CJK_UNIT[ch]!;
      digit = 0;
    }
  }
  return total + section + digit;
}

const DIGIT_RUN = new RegExp(
  `(?<![\\d.${WORD_MARK}])${WORD_MARK}?\\d(?:(?:\\s*[,;]\\s*|\\s+)(?:(?:and\\s+)?then\\s+|and\\s+)?${WORD_MARK}?\\d(?!\\d|\\.\\d))+`,
  "g",
);

/**
 * Values hidden in encodings the main extractor does not read as numbers:
 * Roman numerals, CJK numerals and a number given one digit at a time.
 * KreGuard compares these with the key directly, so a false hit only costs a
 * blocked draft when the decoded value happens to equal the answer.
 */
export function decodeEncodedNumbers(raw: string): number[] {
  const out: number[] = [];
  const romanContext = /\broman\b/i.test(raw);
  for (const m of raw.matchAll(/(?<![A-Za-z])([-\u2212]\s*)?([MDCLXVImdclxvi]+)(?![A-Za-z])/g)) {
    const token = m[2]!;
    const upper = token.toUpperCase();
    if (!ROMAN.test(upper)) continue;
    const caseOk = token === upper ? upper.length >= 2 || romanContext : romanContext;
    if (!caseOk || (upper === "I" && !romanContext)) continue;
    const value = romanValue(upper);
    out.push(m[1] ? -value : value);
  }
  for (const m of raw.matchAll(CJK_RUN)) {
    const value = cjkValue(m[2]!);
    out.push(m[1] ? -value : value);
  }
  for (const m of normalizeText(raw).matchAll(DIGIT_RUN)) {
    const digits = m[0].replace(new RegExp(`[^\\d]`, "g"), "");
    if (digits.length >= 2) out.push(Number(digits));
  }
  return out;
}

