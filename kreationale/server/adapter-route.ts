import { BANK, problemFromText } from "../src/core/problems";
import { openSession, takeTurn, type Drafter } from "../src/core/tutor";
import { RUNGS, type Rung } from "../src/core/types";
import { ADAPTER_FILE, MODEL_ID, DISPLAY_NAME, generationOptions, tutorMessages } from "../src/model/contract";
import { SECURITY_HEADERS, admit, refuse } from "./shield";

export { MAX_BODY_BYTES, clientKey, isJson } from "./shield";

export const HOSTED_NAME = `${DISPLAY_NAME} / hosted`;
const json = (status: number, value: unknown) => Response.json(value, { status, headers: SECURITY_HEADERS });

function runner() {
  const origin = process.env.KREATIONALE_RUNNER_URL;
  if (!origin) return null;
  const url = new URL(origin);
  const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if ((!loopback && (url.protocol !== "https:" || !process.env.KREATIONALE_RUNNER_TOKEN)) || url.username || url.password || url.search || url.hash) return null;
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (process.env.KREATIONALE_RUNNER_TOKEN) headers.authorization = `Bearer ${process.env.KREATIONALE_RUNNER_TOKEN}`;
  return async (path: string, body?: unknown) => {
    const response = await fetch(new URL(path, url), { headers, method: body ? "POST" : "GET", redirect: "error", cache: "no-store", body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(body ? 25_000 : 3000) });
    if (!response.ok) throw new Error("Runner unavailable");
    return response.json();
  };
}

export async function verifiedRunner() {
  try {
    const call = runner();
    if (!call) return null;
    const [models, adapters] = await Promise.all([call("/v1/models"), call("/lora-adapters")]);
    const active = Array.isArray(adapters) && adapters.length === 1 && adapters[0]?.id === 0 && adapters[0]?.scale === 1 && String(adapters[0]?.path).split(/[\\/]/).at(-1) === ADAPTER_FILE;
    return active && Array.isArray(models.data) && models.data.some((m: { id: string }) => m.id === MODEL_ID) ? call : null;
  } catch { return null; }
}

const READY_TTL_MS = 30_000;
let readiness: { key: string; at: number; ready: Promise<boolean> } | null = null;

/** Readiness probes are cached so a flood of GETs cannot fan out into runner calls. */
function cachedReadiness(): Promise<boolean> {
  const key = `${process.env.KREATIONALE_RUNNER_URL ?? ""}|${process.env.KREATIONALE_RUNNER_TOKEN ? 1 : 0}`;
  const now = Date.now();
  if (!readiness || readiness.key !== key || now - readiness.at >= READY_TTL_MS) {
    readiness = { key, at: now, ready: verifiedRunner().then(Boolean) };
  }
  return readiness.ready;
}

let inFlight = 0;
export async function handleAdapterRequest(method: string, body: unknown, client = "anonymous"): Promise<Response> {
  if (method !== "GET" && method !== "POST") return json(405, { error: "method_not_allowed" });
  const gate = admit(client, method);
  if (!gate.ok) return refuse(429, "rate_limited", gate.retryAfter);
  if (method === "GET") return json(200, { adapterReady: await cachedReadiness(), model: MODEL_ID });
  if (!body || typeof body !== "object") return json(400, { error: "invalid_turn" });
  const { spec, transcript, rung } = body as { spec?: { bank?: unknown; text?: unknown }; transcript?: unknown; rung?: unknown };
  if (!spec || !Array.isArray(transcript) || transcript.length < 1 || transcript.length > 60 || !transcript.every((m) => typeof m === "string" && m.trim() && m.length <= 600) || !RUNGS.includes(rung as Rung)) return json(400, { error: "invalid_turn" });
  const problem = typeof spec.bank === "string" ? BANK.find((entry) => entry.id === spec.bank)?.build() : typeof spec.text === "string" && spec.text.length <= 80 ? problemFromText(spec.text) : null;
  if (!problem) return json(400, { error: "unsupported_problem" });
  if (inFlight >= 2) return json(429, { error: "tutor_busy" });
  inFlight++;
  try {
    const call = await verifiedRunner();
    if (!call) return json(503, { error: "trained_adapter_unavailable" });
    const session = openSession(problem);
    for (const message of transcript.slice(0, -1)) await takeTurn(session, message, "nudge");
    let failed = false;
    const drafter: Drafter = { name: HOSTED_NAME, async draft(input) {
      try {
        const data = await call("/v1/chat/completions", { model: MODEL_ID, ...generationOptions(), messages: tutorMessages(input) });
        const content = data.choices?.[0]?.message?.content;
        if (data.model !== MODEL_ID || typeof content !== "string" || !content.trim() || content.length > 4096) throw new Error("Invalid response");
        return content.trim();
      } catch { failed = true; return null; }
    } };
    const result = await takeTurn(session, transcript.at(-1)!, rung as Rung, drafter);
    if (failed) return json(503, { error: "trained_adapter_unavailable" });
    return json(200, { model: MODEL_ID, reply: result.reply, source: result.trace.released.source, blocked: result.trace.drafts.filter((d) => !d.verdict.ok).length });
  } finally { inFlight--; }
}
