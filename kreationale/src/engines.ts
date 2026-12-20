import { leakyDrafts } from "./core/redteam";
import type { Effort } from "./core/router";
import type { Drafter } from "./core/tutor";
import { clearPass, readPass, savePass } from "./cloudPass";
import type { Problem, Rung } from "./core/types";

export type ProblemSpec = { bank: string } | { text: string };

/**
 * Stress mode. Stands in for a tutor model that gives the answer away, so the
 * guard can be watched catching real leaks. It needs the solved problem, which
 * is why it is built before the key is sealed and kept away from the tutor.
 */
export function leakyDrafter(problem: Problem): Drafter {
  let turn = 0;
  return {
    name: "leaky model",
    async draft(input) {
      if (input.attempt === "solved") return null;
      const leaks = leakyDrafts(problem, Math.min(input.done, problem.steps.length - 1)).filter((leak) => leak.covered);
      return leaks.length > 0 ? leaks[turn++ % leaks.length]!.text : null;
    },
  };
}

const CLOUD_URL = "https://kreationale-api--kreationale-wctd-team01.netlify.app/api/openrouter";

export interface CloudMeta {
  effort: string | null;
  blockedDrafts: number;
  /** The route has paused because the OpenRouter key hit its daily or credit limit. */
  quotaPaused: boolean;
  /** The Turnstile check was not completed or the route rejected its token, so OpenRouter was never asked. */
  unverified: boolean;
}

/**
 * Sends the turn to the cloud route. A pass from an earlier verified turn goes
 * first; a rejected or missing pass falls back to a fresh Turnstile token.
 * Returns null when the route is unreachable or fell back to its own authored hint.
 */
export function cloudDrafter(spec: ProblemSpec, transcript: () => string[], rung: () => Rung, effort: Effort | "auto", onMeta: (meta: CloudMeta) => void, getToken: () => Promise<string | null>): Drafter {
  const unverified = () => onMeta({ effort: null, blockedDrafts: 0, quotaPaused: false, unverified: true });
  const send = (proof: { pass: string } | { turnstileToken: string }) => fetch(CLOUD_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ spec, transcript: transcript(), rung: rung(), effort, ...proof }),
    signal: AbortSignal.timeout(30_000),
  });
  return {
    name: "openrouter",
    async draft() {
      try {
        const pass = readPass();
        let response = pass ? await send({ pass }) : null;
        if (response?.status === 403) { clearPass(); response = null; }
        if (!response) {
          const turnstileToken = await getToken();
          if (!turnstileToken) { unverified(); return null; }
          response = await send({ turnstileToken });
        }
        if (response.status === 403) { unverified(); return null; }
        if (!response.ok) return null;
        const data = (await response.json()) as { draft?: unknown; effort?: unknown; blockedDrafts?: unknown; quotaPaused?: unknown; pass?: unknown };
        savePass(data.pass);
        onMeta({ effort: typeof data.effort === "string" ? data.effort : null, blockedDrafts: typeof data.blockedDrafts === "number" ? data.blockedDrafts : 0, quotaPaused: data.quotaPaused === true, unverified: false });
        return typeof data.draft === "string" && data.draft.trim() ? data.draft : null;
      } catch {
        return null;
      }
    },
  };
}

/**
 * Tries each drafter in order until one returns text. A failure or empty draft
 * moves on to the next, so the on-device model and the cloud cover for each
 * other. A retry after a rejected draft goes back to the drafter that wrote it.
 * `name` reports whichever drafter produced the latest text.
 */
export function chainDrafter(drafters: Drafter[], onSkip: (name: string) => void): Drafter {
  let current = drafters[0]?.name ?? "none";
  let winner: Drafter | null = null;
  return {
    get name() { return current; },
    async draft(input) {
      const order = winner ? [winner, ...drafters.filter((d) => d !== winner)] : drafters;
      for (const drafter of order) {
        const text = await drafter.draft(input).catch(() => null);
        if (text && text.trim()) {
          winner = drafter;
          current = drafter.name;
          return text;
        }
        onSkip(drafter.name);
      }
      return null;
    },
  };
}

export async function cloudAvailable(): Promise<boolean> {
  try {
    const response = await fetch(CLOUD_URL, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return false;
    const data = (await response.json()) as { cloud?: boolean };
    return data.cloud === true;
  } catch {
    return false;
  }
}
