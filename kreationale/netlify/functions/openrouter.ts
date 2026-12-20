/**
 * Cloud route. Drafts a tutor reply with OpenRouter and screens it with
 * KreGuard before anything is returned.
 *
 * The browser sends the problem and the student's messages, never a claimed
 * state. Progress is replayed here from the transcript, so a client cannot
 * talk the server into opening the key.
 *
 * Every request is charged against a per-client and per-instance budget before
 * any work is done, and bodies over 64 KB are refused unread.
 *
 * Free models only. A 429 cools down that model's pool, an exhausted or
 * revoked key pauses cloud drafts for the instance, and daily caps bound what
 * one client and one instance can spend. The key never leaves this function.
 *
 * A verified Turnstile token earns a signed pass bound to the client address,
 * so later turns in the same session skip the challenge for thirty minutes.
 * The pass is an HMAC under the Turnstile secret; rotating that secret
 * revokes every outstanding pass. Rate and daily limits still apply per turn.
 *
 * Environment: OPENROUTER_API_KEY, OPENROUTER_FALLBACK_API_KEY and TURNSTILE_SECRET_KEY (server-side).
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Config } from "@netlify/functions";
import { BANK, problemFromText } from "../../src/core/problems";
import { openSession, systemPrompt, takeTurn, type Drafter } from "../../src/core/tutor";
import { RUNGS, type Rung } from "../../src/core/types";
import { MAX_BODY_BYTES, SECURITY_HEADERS, admit, clientKey, createLimiter, isJson, refuse } from "../../server/shield";

const DEFAULT_URL = "https://openrouter.ai/api/v1/chat/completions";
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

/** Joins the content deltas of an OpenAI-style chat stream. Reasoning deltas are ignored. */
export function readChatStream(raw: string): { text: string; error: string | null } {
  let text = "";
  for (const line of raw.split(/\r?\n/)) {
    if (!line.startsWith("data:")) continue;
    const payload = line.slice(5).trim();
    if (payload === "[DONE]") break;
    try {
      const event = JSON.parse(payload) as { error?: { message?: unknown }; choices?: { delta?: { content?: unknown } }[] };
      if (event.error) return { text, error: typeof event.error.message === "string" ? event.error.message.toLowerCase() : "error" };
      const piece = event.choices?.[0]?.delta?.content;
      if (typeof piece === "string") text += piece;
    } catch {
      continue;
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

/**
 * GLM 5.3 first, then Recursive Flint, then Nemotron Lightning, which answers
 * in a few seconds when the others are rate limited or slow. `maxMs` caps a
 * model so a slow one cannot spend the time the next one needs. Models in the
 * same pool share an upstream rate limit.
 */
const LOW_REASONING = { effort: "low", exclude: true };
export const MODELS: readonly { id: string; pool: string; maxMs: number; reasoning: object }[] = [
  { id: "z-ai/glm-5.3:free", pool: "glm", maxMs: 8_000, reasoning: LOW_REASONING },
  { id: "recursive/flint-v1.1:free", pool: "flint", maxMs: 9_000, reasoning: LOW_REASONING },
  // Nemotron otherwise spends the whole token budget reasoning and returns no text.
  { id: "nvidia/nemotron-3.5-lightning:free", pool: "nemotron", maxMs: 20_000, reasoning: { enabled: false } },
  { id: "~recursive/flint-latest:free", pool: "flint", maxMs: 20_000, reasoning: LOW_REASONING },
];

/**
 * Whole-turn budget. Netlify ends the function at about 30 seconds and free
 * Flint takes 9 to 45, so each model gets what is left and the route always
 * answers in time. The client then falls back to the on-device tutor.
 */
const TURN_BUDGET_MS = 22_000;
const MIN_ATTEMPT_MS = 3_000;
const DAY = 86_400_000;
/** Upstream calls one instance may make per day, so a single instance cannot burn the free key's whole allowance. */
const DAILY_UPSTREAM_CALLS = 400;
const DAILY_CLIENT_TURNS = 80;

const poolCooldown = new Map<string, number>();
const keyBlockedUntil = [0, 0];
let dayStart = Date.now();
let dayCalls = 0;
let clientDaily = createLimiter({ limit: DAILY_CLIENT_TURNS, windowMs: DAY });

/** Test hook: clears cooldowns, the key breaker and the daily counters. */
export function resetCloudState() {
  poolCooldown.clear();
  keyBlockedUntil.fill(0);
  dayStart = Date.now();
  dayCalls = 0;
  clientDaily = createLimiter({ limit: DAILY_CLIENT_TURNS, windowMs: DAY });
}

/** Fetch and read the body under one hard deadline, since a slow body can outlive a fetch-level timeout. */
async function fetchWithin(url: URL, init: RequestInit, ms: number): Promise<{ response: Response; body: string }> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const expired = new Promise<never>((_, reject) => {
    timer = setTimeout(() => { controller.abort(); reject(new DOMException("deadline", "TimeoutError")); }, ms);
  });
  try {
    return await Promise.race([
      (async () => {
        const response = await fetch(url, { ...init, signal: controller.signal });
        const body = (await response.text()).slice(0, 262_145);
        return { response, body };
      })(),
      expired,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export function cloudHealthy(now = Date.now()): boolean {
  return configuredKeys().some(({ slot }) => now >= (keyBlockedUntil[slot] ?? 0));
}

type ConfiguredKey = { slot: number; value: string };
function configuredKeys(): ConfiguredKey[] {
  return [process.env.OPENROUTER_API_KEY, process.env.OPENROUTER_FALLBACK_API_KEY]
    .flatMap((value, slot) => value ? [{ slot, value }] : []);
}

function spendUpstreamCall(now: number): boolean {
  if (now - dayStart >= DAY) { dayStart = now; dayCalls = 0; }
  if (dayCalls >= DAILY_UPSTREAM_CALLS) return false;
  dayCalls++;
  return true;
}

/**
 * Removes chain-of-thought the model may emit inside its answer. A dangling
 * think tag means the reasoning was cut off part way, so nothing is released.
 */
export function cleanDraft(raw: string): string | null {
  let text = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/<\|[^|>]{1,40}\|>/g, "");
  if (/<\/?think>/i.test(text)) return null;
  text = text.trim().replace(/^(tutor|assistant|kreationale)\s*:\s*/i, "").replace(/^["\u201c]([\s\S]*)["\u201d]$/, "$1").trim();
  if (!text || text.length > 800) return null;
  return text;
}

function upstreamError(response: Response, body: string): { message: string; retryAfter: number } {
  const header = Number(response.headers.get("retry-after"));
  let message = "";
  let retryAfter = Number.isFinite(header) && header > 0 ? header : 0;
  try {
    const raw = body.slice(0, 8_192);
    const data = JSON.parse(raw) as { error?: { message?: unknown; metadata?: { raw?: unknown; retry_after_seconds?: unknown } } };
    message = [data.error?.message, data.error?.metadata?.raw].filter((part) => typeof part === "string").join(" ").toLowerCase();
    const hinted = Number(data.error?.metadata?.retry_after_seconds);
    if (Number.isFinite(hinted) && hinted > 0) retryAfter = hinted;
  } catch {
    // The status code alone decides what happens next.
  }
  return { message, retryAfter };
}

function openrouterDrafter(effort: Effort, meta: { effort: string | null; model: string | null }): Drafter {
  const deadline = Date.now() + TURN_BUDGET_MS;
  return {
    name: "openrouter",
    async draft(input) {
      const prompt = [
        systemPrompt(input.pub, input.done, input.rung, input.label, input.attempt),
        input.feedback ? `Your previous draft was rejected: ${input.feedback} Write a reply that reveals less.` : "",
        `Student: ${input.message}`,
        "Write the tutor's reply and nothing else. Do not show your reasoning. Keep it under sixty words.",
      ].filter(Boolean).join("\n\n");
      const endpoint = new URL(DEFAULT_URL);
      if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password) return null;
      for (const { id: model, pool, maxMs, reasoning } of MODELS) {
        const now = Date.now();
        if (!cloudHealthy(now)) return null;
        if ((poolCooldown.get(pool) ?? 0) > now) continue;
        const remaining = deadline - now;
        if (remaining < MIN_ATTEMPT_MS) return null;
        for (const key of configuredKeys()) {
        const keyNow = Date.now();
        if (keyNow < (keyBlockedUntil[key.slot] ?? 0)) continue;
        const keyRemaining = deadline - keyNow;
        if (keyRemaining < MIN_ATTEMPT_MS) return null;
        if (!spendUpstreamCall(keyNow)) { console.warn("OpenRouter daily call budget spent"); return null; }
        try {
          const { response, body } = await fetchWithin(endpoint, {
            method: "POST",
            redirect: "error",
            headers: { authorization: `Bearer ${key.value}`, "content-type": "application/json", "x-title": "Kreationale" },
            body: JSON.stringify({ model, max_tokens: 600, stream: true, reasoning, messages: [{ role: "user", content: prompt }] }),
          }, Math.min(keyRemaining, maxMs));
          if (!response.ok) {
            const { message, retryAfter } = upstreamError(response, body);
            const revoked = response.status === 401 || response.status === 403;
            if (revoked || response.status === 402 || /free-models-per-day|insufficient credits|key limit|daily.{0,30}(limit|quota)|free.{0,30}(daily|per.day)/.test(message)) {
              keyBlockedUntil[key.slot] = Date.now() + (revoked ? 3_600_000 : 900_000);
              console.warn("OpenRouter key unavailable, trying another key", response.status);
              continue;
            }
            if (response.status === 429) poolCooldown.set(pool, Date.now() + Math.min(60, Math.max(5, retryAfter || 10)) * 1000);
            console.warn("OpenRouter model request failed", model, response.status);
            break;
          }
          if (body.length > 262_144) break;
          const streamed = readChatStream(body);
          if (streamed.error) {
            if (/free-models-per-day|insufficient credits|key limit|daily.{0,30}(limit|quota)|free.{0,30}(daily|per.day)/.test(streamed.error)) {
              keyBlockedUntil[key.slot] = Date.now() + 900_000;
              continue;
            }
            if (/rate|429|limit/.test(streamed.error)) poolCooldown.set(pool, Date.now() + 10_000);
            console.warn("OpenRouter stream ended with an error", model);
            break;
          }
          const cleaned = cleanDraft(streamed.text);
          if (!cleaned) { console.warn("OpenRouter returned no usable text", model); break; }
          meta.effort = effort;
          meta.model = model;
          return cleaned;
        } catch (error) { console.warn("OpenRouter request unavailable", model, error instanceof Error ? error.name : "unknown"); break; }
        }
      }
      return null;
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

async function verifyTurnstile(token: unknown): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || typeof token !== "string" || token.length === 0 || token.length > 2048) return false;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ secret, response: token }), signal: AbortSignal.timeout(6_000),
    });
    if (!response.ok) return false;
    const result = await response.json() as { success?: boolean; hostname?: string; action?: string };
    return result.success === true && result.action === "tutor" && (result.hostname === "yellow-water-02ee2300f.4.azurestaticapps.net" || result.hostname === "kreationale-api--kreationale-wctd-team01.netlify.app");
  } catch { return false; }
}

const PASS_TTL_MS = 30 * 60_000;
const PASS_SHAPE = /^v1\.(\d{13})\.([\w-]{43})$/;

function passSignature(secret: string, expires: number, client: string): string {
  return createHmac("sha256", secret).update(`kreationale-cloud-pass:v1:${expires}:${client}`).digest("base64url");
}

/** Signs a short-lived pass for a client that just passed Turnstile. Unidentified clients get none. */
export function issuePass(client: string, now = Date.now()): string | null {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || client === "anonymous") return null;
  const expires = now + PASS_TTL_MS;
  return `v1.${expires}.${passSignature(secret, expires, client)}`;
}

export function verifyPass(pass: unknown, client: string, now = Date.now()): boolean {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || client === "anonymous" || typeof pass !== "string" || pass.length > 80) return false;
  const match = PASS_SHAPE.exec(pass);
  if (!match) return false;
  const expires = Number(match[1]);
  if (expires <= now || expires > now + PASS_TTL_MS) return false;
  const given = Buffer.from(match[2]!);
  const expected = Buffer.from(passSignature(secret, expires, client));
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function handle(req: Request, context?: { ip?: string }): Promise<Response> {
  const keys = configuredKeys();
  if (req.method !== "GET" && req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const client = clientKey(req.headers, context?.ip);
  const gate = admit(client, req.method);
  if (!gate.ok) return refuse(429, "rate_limited", gate.retryAfter);
  if (req.method === "GET") return json({ cloud: keys.length > 0 && Boolean(process.env.TURNSTILE_SECRET_KEY) && cloudHealthy() });
  if (!keys.length) return json({ error: "cloud_not_configured" }, 503);
  if (!isJson(req.headers.get("content-type"))) return json({ error: "unsupported_media_type" }, 415);

  let body: unknown;
  try {
    body = await readBody(req);
  } catch (error) {
    return error instanceof RangeError ? json({ error: "payload_too_large" }, 413) : json({ error: "invalid_json" }, 400);
  }
  const input = parseRequest(body);
  if (!input) return json({ error: "invalid_request" }, 400);
  if (!process.env.TURNSTILE_SECRET_KEY) return json({ error: "verification_not_configured" }, 503);
  const proof = body as Record<string, unknown>;
  const passed = verifyPass(proof.pass, client);
  if (!passed && !await verifyTurnstile(proof.turnstileToken)) return json({ error: "verification_failed" }, 403);
  const pass = passed ? null : issuePass(client);

  const problem = "bank" in input.spec
    ? (BANK.find((entry) => entry.id === (input.spec as { bank: string }).bank)?.build() ?? null)
    : problemFromText(input.spec.text);
  if (!problem) return json({ error: "unknown_problem" }, 400);

  if (inFlight >= MAX_IN_FLIGHT) return refuse(429, "tutor_busy", 2);
  const daily = clientDaily(client);
  if (!daily.ok) return refuse(429, "daily_limit", daily.retryAfter);
  inFlight++;
  try {
    const session = openSession(problem);
    const earlier = input.transcript.slice(0, -1);
    for (const message of earlier) await takeTurn(session, message, "nudge");

    const meta = { effort: null as string | null, model: null as string | null };
    const result = await takeTurn(session, input.transcript[input.transcript.length - 1]!, input.rung, openrouterDrafter(input.effort, meta));
    const fromModel = result.trace.released.source === "openrouter";
    return json({
      draft: fromModel ? result.reply : null,
      blockedDrafts: result.trace.drafts.filter((d) => !d.verdict.ok && d.source === "openrouter").length,
      quotaPaused: !cloudHealthy(),
      effort: meta.effort,
      model: fromModel ? meta.model : null,
      pass,
    });
  } finally {
    inFlight--;
  }
}

const ALLOWED_ORIGIN = "https://yellow-water-02ee2300f.4.azurestaticapps.net";
/** The Netlify alias serves the same app, so its own pages may call the route too. */
const SAME_SITE_ORIGIN = "https://kreationale-api--kreationale-wctd-team01.netlify.app";
export default async function handler(req: Request, context?: { ip?: string }): Promise<Response> {
  const origin = req.headers.get("origin");
  if (origin && origin !== ALLOWED_ORIGIN && origin !== SAME_SITE_ORIGIN) return new Response(null, { status: 403 });
  // Browsers always send Origin on POST, so a POST without one is a script spending the free quota.
  if (req.method === "POST" && !origin) return new Response(null, { status: 403 });
  const response = req.method === "OPTIONS" ? new Response(null, { status: 204 }) : await handle(req, context);
  const headers = new Headers(response.headers);
  if (origin === ALLOWED_ORIGIN) {
    headers.set("access-control-allow-origin", ALLOWED_ORIGIN);
    headers.set("access-control-allow-methods", "GET, POST, OPTIONS");
    headers.set("access-control-allow-headers", "content-type");
    headers.set("cross-origin-resource-policy", "cross-origin");
    headers.set("vary", "Origin");
  }
  return new Response(response.body, { status: response.status, headers });
}
export const config: Config = { path: "/api/openrouter" };
