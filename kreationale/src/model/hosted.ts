import type { Rung } from "../core/types";
import type { ProblemSpec } from "../engines";
import { MODEL_ID } from "./contract";

export async function hostedAvailable(): Promise<boolean> {
  try {
    const res = await fetch("/api/chat", { cache: "no-store", headers: { accept: "application/json" }, signal: AbortSignal.timeout(4000) });
    if (!res.ok) return false;
    const body = await res.json();
    return body.adapterReady === true && body.model === MODEL_ID;
  } catch { return false; }
}

export async function hostedTurn(spec: ProblemSpec, transcript: string[], rung: Rung): Promise<{ reply: string; source: string; blocked: number }> {
  const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ spec, transcript, rung }), signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(res.status === 429 ? "The hosted tutor is busy. Try the same turn again." : "The hosted adapter is unavailable. No substitute model was used.");
  const body = await res.json();
  if (body.model !== MODEL_ID || typeof body.reply !== "string" || typeof body.source !== "string" || !Number.isInteger(body.blocked)) throw new Error("The hosted adapter response could not be verified.");
  return { reply: body.reply, source: body.source, blocked: body.blocked };
}
