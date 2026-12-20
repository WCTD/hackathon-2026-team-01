/**
 * Cloud route. Drafts a tutor reply with kreflux-preview and screens it with
 * KreGuard before anything is returned.
 *
 * The browser sends the problem and the student's messages, never a claimed
 * state. Progress is replayed here from the transcript, so a client cannot
 * talk the server into opening the key.
 *
 * Every request is charged against a per-client and per-instance budget before
 * any work is done, and bodies over 64 KB are refused unread.
 *
 * Environment: KREFLUX_API_KEY (required), KREFLUX_API_URL (optional).
 */
import type { Config } from "@netlify/functions";
import { BANK, problemFromText } from "../../src/core/problems";
import { openSession, systemPrompt, takeTurn, type Drafter } from "../../src/core/tutor";
import { RUNGS, type Rung } from "../../src/core/types";
import { MAX_BODY_BYTES, SECURITY_HEADERS, admit, clientKey, isJson, refuse } from "../../server/shield";

const DEFAULT_URL = "https://kreflux.com/api/v1/chat";
const EFFORTS = ["auto", "low", "medium", "max"] as const;
type Effort = (typeof EFFORTS)[number];

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: SECURITY_HEADERS });
const MAX_IN_FLIGHT = 4;
let inFlight = 0;

/** Collects the answer text from a Kreflux event stream. Reasoning and heartbeat events are ignored. */
export function readEventStream(raw: string): { text: string; error: string | null } {
  let text = "";
  for (const block of raw.split(/\r?\n\r?\n/)) {
    for (const line of block.split(/\r?\n/)) {
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (payload === "[DONE]") return { text, error: null };
      try {
        const event = JSON.parse(payload) as { delta?: unknown; error?: unknown };
        if (typeof event.error === "string") return { text, error: event.error };
        if (typeof event.delta === "string") text += event.delta;
      } catch {
        continue;
      }
    }
  }
  return { text, error: null };
}

interface Request_ {
  spec: { bank: string } | { text: string };
  transcript: string[];
  rung: Rung;
  effort: Effort;
}

function parseRequest(body: unknown): Request_ | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const spec = b.spec as Record<string, unknown> | undefined;
  if (!spec || typeof spec !== "object") return null;
  const cleanSpec =
    typeof spec.bank === "string" && spec.bank.length <= 40 ? { bank: spec.bank }
    : typeof spec.text === "string" && spec.text.length <= 80 ? { text: spec.text }
    : null;
  const transcript = b.transcript;
  if (!cleanSpec || !Array.isArray(transcript) || transcript.length === 0 || transcript.length > 60) return null;
  if (!transcript.every((m) => typeof m === "string" && m.length > 0 && m.length <= 600)) return null;
  if (typeof b.rung !== "string" || !RUNGS.includes(b.rung as Rung)) return null;
  const effort = EFFORTS.includes(b.effort as Effort) ? (b.effort as Effort) : "auto";
  return { spec: cleanSpec, transcript: transcript as string[], rung: b.rung as Rung, effort };
}

function krefluxDrafter(apiKey: string, effort: Effort, meta: { effort: string | null }): Drafter {
  return {
    name: "kreflux-preview",
    async draft(input) {
      const prompt = [
        systemPrompt(input.pub, input.done, input.rung, input.label, input.attempt),
        input.feedback ? `Your previous draft was rejected: ${input.feedback} Write a reply that reveals less.` : "",
        `Student: ${input.message}`,
        "Write the tutor's reply and nothing else. Keep it under sixty words.",
      ].filter(Boolean).join("\n\n");
      const endpoint = new URL(process.env.KREFLUX_API_URL ?? DEFAULT_URL);
      if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password) return null;
      const response = await fetch(endpoint, {
        method: "POST",
        redirect: "error",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({ model: "kreflux-preview", effort, messages: [{ role: "user", content: prompt }] }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) return null;
      meta.effort = response.headers.get("x-kreflux-effort");
      const raw = await response.text();
      if (raw.length > 262_144) return null;
      const { text, error } = readEventStream(raw);
      return error ? null : text;
    },
  };
}

async function readBody(req: Request): Promise<unknown> {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) throw new RangeError("too_large");
  const reader = req.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new RangeError("too_large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export default async function handler(req: Request, context?: { ip?: string }): Promise<Response> {
  const apiKey = process.env.KREFLUX_API_KEY;
  if (req.method !== "GET" && req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const gate = admit(clientKey(req.headers, context?.ip), req.method);
  if (!gate.ok) return refuse(429, "rate_limited", gate.retryAfter);
  if (req.method === "GET") return json({ cloud: Boolean(apiKey) });
  if (!apiKey) return json({ error: "cloud_not_configured" }, 503);
  if (!isJson(req.headers.get("content-type"))) return json({ error: "unsupported_media_type" }, 415);

  let body: unknown;
  try {
    body = await readBody(req);
  } catch (error) {
    return error instanceof RangeError ? json({ error: "payload_too_large" }, 413) : json({ error: "invalid_json" }, 400);
  }
  const input = parseRequest(body);
  if (!input) return json({ error: "invalid_request" }, 400);

  const problem = "bank" in input.spec
    ? (BANK.find((entry) => entry.id === (input.spec as { bank: string }).bank)?.build() ?? null)
    : problemFromText(input.spec.text);
  if (!problem) return json({ error: "unknown_problem" }, 400);

  if (inFlight >= MAX_IN_FLIGHT) return refuse(429, "tutor_busy", 2);
  inFlight++;
  try {
    const session = openSession(problem);
    const earlier = input.transcript.slice(0, -1);
    for (const message of earlier) await takeTurn(session, message, "nudge");

    const meta = { effort: null as string | null };
    const result = await takeTurn(session, input.transcript[input.transcript.length - 1]!, input.rung, krefluxDrafter(apiKey, input.effort, meta));
    const fromModel = result.trace.released.source === "kreflux-preview";
    return json({
      draft: fromModel ? result.reply : null,
      blockedDrafts: result.trace.drafts.filter((d) => !d.verdict.ok && d.source === "kreflux-preview").length,
      effort: meta.effort,
    });
  } finally {
    inFlight--;
  }
}

export const config: Config = { path: "/api/tutor" };
