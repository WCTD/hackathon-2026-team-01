import { FAMILY_TOPIC, type Family, type PublicProblem } from "./types";

export type Effort = "low" | "medium" | "max";

export const EFFORT_NAME: Record<Effort, string> = { low: "Fast", medium: "Balanced", max: "Deep" };

export interface Route {
  score: number;
  target: "device" | "cloud";
  /** kreflux-preview effort, when the problem leaves the device. */
  effort: Effort | null;
  reasons: string[];
}

const BASE: Record<Family, number> = {
  arithmetic: 0.08,
  percent: 0.1,
  linear: 0.12,
  fractions: 0.2,
  geometry: 0.3,
  word: 0.4,
  quadratic: 0.5,
};

/** Below this score a problem stays on the device. */
export const DEVICE_LIMIT = 0.5;

function decide(score: number, reasons: string[]): Route {
  const rounded = Math.round(Math.min(1, Math.max(0, score)) * 100) / 100;
  if (rounded < DEVICE_LIMIT) return { score: rounded, target: "device", effort: null, reasons };
  return { score: rounded, target: "cloud", effort: rounded < 0.65 ? "low" : rounded < 0.8 ? "medium" : "max", reasons };
}

/** Difficulty from the shape of the solution: topic, number of moves, and what kind of moves. */
export function routeProblem(pub: PublicProblem): Route {
  const steps = pub.steps.length;
  const ops = pub.steps.map((s) => s.move.op);
  const reasons = [FAMILY_TOPIC[pub.family], `${steps} ${steps === 1 ? "move" : "moves"}`];
  let score = BASE[pub.family] + 0.06 * (steps - 1);
  if (ops.includes("subtract_var") || ops.includes("add_var")) {
    score += 0.1;
    reasons.push("unknown on both sides");
  }
  if (ops.includes("simplify")) {
    score += 0.06;
    reasons.push("needs expanding");
  }
  if (pub.statement.length > 90) {
    score += 0.05;
    reasons.push("long statement");
  }
  return decide(score, reasons);
}

/** A problem the on-device sealer cannot solve is treated as hard and sent to the cloud at Deep. */
export function routeUnsealed(): Route {
  return decide(0.9, ["outside the families the device can seal"]);
}
