import { leakyDrafts } from "./core/redteam";
import type { Effort } from "./core/router";
import type { Drafter } from "./core/tutor";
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
}

/** Sends the turn to the cloud route. Returns null when the server fell back to its own authored hint. */
export function cloudDrafter(spec: ProblemSpec, transcript: () => string[], rung: () => Rung, effort: Effort | "auto", onMeta: (meta: CloudMeta) => void): Drafter {
  return {
    name: "openrouter",
    async draft() {
      const response = await fetch(CLOUD_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ spec, transcript: transcript(), rung: rung(), effort }),
      });
      if (!response.ok) return null;
      const data = (await response.json()) as { draft: string | null; effort: string | null; blockedDrafts: number };
      onMeta({ effort: data.effort, blockedDrafts: data.blockedDrafts });
      return data.draft;
    },
  };
}

export async function cloudAvailable(): Promise<boolean> {
  try {
    const response = await fetch(CLOUD_URL, { headers: { accept: "application/json" } });
    if (!response.ok) return false;
    const data = (await response.json()) as { cloud?: boolean };
    return data.cloud === true;
  } catch {
    return false;
  }
}
