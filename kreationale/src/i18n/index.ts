/**
 * Display-only translation. The tutor, the answer checker and KreGuard keep
 * working on English; only what is drawn on screen changes. The page always
 * opens in English: nothing reads the browser language or location.
 */
import { useMemo, useSyncExternalStore } from "react";
import { INTERFACE } from "./interface";
import { SLOT_WORDS, TUTOR_TEXT } from "./tutorText";

export const LANGUAGES = [["en", "English"], ["es", "Español"], ["fr", "Français"]] as const;
export type Lang = (typeof LANGUAGES)[number][0];

const NUMBER = "[-−]?\\d+(?:[.,/]\\d+)*";
const SLOTS: Record<string, string> = {
  v: "[a-z]", k: NUMBER, m1: NUMBER, m2: NUMBER, g: NUMBER, L: NUMBER, M: NUMBER, A: NUMBER, B: NUMBER, a: NUMBER, b: NUMBER, c: NUMBER, p: NUMBER,
  term: "[-−]?[\\d./]*[a-z]", verb: "add|subtract", unit: "miles|weeks|months", name: "[A-Z][a-z]+", other: "[A-Z][a-z]+",
  sub: "[^a-zA-Z?!]+?", math: "[^A-Z?!\\n]+?", show: "[^\\n]+?",
};

/** Longest fixed text first, so a specific sentence wins over a general one. */
const PATTERNS = TUTOR_TEXT.map(([en, es, fr]) => {
  const seen = new Set<string>();
  const source = en.split(/(\{\w+\})/).map((part) => {
    const slot = /^\{(\w+)\}$/.exec(part)?.[1];
    if (!slot) return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (seen.has(slot)) return `\\k<${slot}>`;
    seen.add(slot);
    return `(?<${slot}>${SLOTS[slot]})`;
  }).join("");
  return { pattern: new RegExp(`^${source}(?= |$)`), es, fr, weight: en.replace(/\{\w+\}/g, "").length };
}).sort((a, b) => b.weight - a.weight);

/** Translates a tutor reply or problem statement. Returns it unchanged if any sentence is unknown. */
export function translateTutor(text: string, lang: Lang): string {
  if (lang === "en") return text;
  const column = lang === "es" ? 0 : 1;
  const lines: string[] = [];
  for (const line of text.split("\n")) {
    const out: string[] = [];
    let rest = line;
    while (rest) {
      let found: { length: number; text: string } | null = null;
      for (const entry of PATTERNS) {
        const match = entry.pattern.exec(rest);
        if (!match) continue;
        found = {
          length: match[0].length,
          text: (column ? entry.fr : entry.es).replace(/\{(\w+)\}/g, (_m, name: string) =>
            (match.groups?.[name] ?? "").replace(/\b(add|subtract|miles|weeks|months|or)\b/g, (word) => SLOT_WORDS[word]![column]!)),
        };
        break;
      }
      if (!found) return text;
      out.push(found.text);
      rest = rest.slice(found.length).replace(/^ /, "");
    }
    lines.push(out.join(" "));
  }
  return lines.join("\n");
}

const WORDS = new Map(INTERFACE.map(([en, es, fr]) => [en, { es, fr }]));
export const translate = (text: string, lang: Lang) => (lang === "en" ? text : WORDS.get(text)?.[lang] ?? text);

const STORAGE_KEY = "kreationale.lang";
const listeners = new Set<() => void>();
let current: Lang = "en";
try {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (LANGUAGES.some(([code]) => code === saved)) current = saved as Lang;
} catch { /* no storage, stay in English */ }
if (typeof document !== "undefined") document.documentElement.lang = current;

export function setLang(lang: Lang): void {
  current = lang;
  document.documentElement.lang = lang;
  try { sessionStorage.setItem(STORAGE_KEY, lang); } catch { /* lasts until reload */ }
  for (const listener of listeners) listener();
}

export function useLang() {
  const lang = useSyncExternalStore((listener) => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => current, () => "en" as Lang);
  return useMemo(() => ({ lang, t: (text: string) => translate(text, lang), tr: (text: string) => translateTutor(text, lang) }), [lang]);
}
