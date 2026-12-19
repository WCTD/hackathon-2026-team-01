/**
 * Request shield for the tutor routes. Fixed-window counters per client and per
 * instance, a bounded key table so a flood of new addresses cannot exhaust memory,
 * and a client key taken from the platform's own address header.
 *
 * Counters live in the function instance. They cap what one instance will spend;
 * the platform edge absorbs volumetric floods before they reach it.
 */

export interface Verdict {
  ok: boolean;
  retryAfter: number;
}

export interface LimiterOptions {
  limit: number;
  windowMs: number;
  maxKeys?: number;
  now?: () => number;
}

export function createLimiter({ limit, windowMs, maxKeys = 10_000, now = Date.now }: LimiterOptions) {
  const windows = new Map<string, { start: number; count: number }>();
  return (key: string): Verdict => {
    const t = now();
    let entry = windows.get(key);
    if (!entry || t - entry.start >= windowMs) {
      windows.delete(key);
      if (windows.size >= maxKeys) {
        for (const [k, v] of windows) if (t - v.start >= windowMs) windows.delete(k);
        while (windows.size >= maxKeys) windows.delete(windows.keys().next().value as string);
      }
      entry = { start: t, count: 0 };
      windows.set(key, entry);
    }
    entry.count++;
    return { ok: entry.count <= limit, retryAfter: Math.max(1, Math.ceil((entry.start + windowMs - t) / 1000)) };
  };
}

const ADDRESS = /^[0-9a-f:.]{2,45}$/i;

function normalize(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim().toLowerCase();
  const bracketed = /^\[([^\]]+)\](?::\d+)?$/.exec(value);
  if (bracketed) value = bracketed[1]!;
  else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(value)) value = value.slice(0, value.lastIndexOf(":"));
  if (value.startsWith("::ffff:") && value.includes(".")) value = value.slice(7);
  if (!ADDRESS.test(value)) return null;
  if (value.includes(":")) {
    const head = value.split("::")[0]!.split(":").filter(Boolean);
    return `${head.slice(0, 4).join(":")}::/64`;
  }
  return value;
}

type HeaderSource = { get(name: string): string | null } | Record<string, string | string[] | undefined>;

function header(source: HeaderSource, name: string): string | null {
  if (typeof (source as { get?: unknown }).get === "function") return (source as { get(n: string): string | null }).get(name);
  const value = (source as Record<string, string | string[] | undefined>)[name];
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

/**
 * Picks the client address the hosting platform vouches for. The rightmost
 * X-Forwarded-For entry is the one the nearest proxy appended, so a spoofed
 * leftmost entry does not buy a fresh quota.
 */
export function clientKey(headers: HeaderSource, fallback?: string | null): string {
  for (const name of ["x-azure-clientip", "x-nf-client-connection-ip", "x-real-ip"]) {
    const found = normalize(header(headers, name));
    if (found) return found;
  }
  const forwarded = header(headers, "x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean);
  const last = normalize(forwarded?.at(-1));
  if (last) return last;
  return normalize(fallback) ?? "anonymous";
}

const MINUTE = 60_000;

export const LIMITS = { clientWrite: 20, clientRead: 60, instanceWrite: 300 } as const;

const clientWrites = createLimiter({ limit: LIMITS.clientWrite, windowMs: MINUTE });
const clientReads = createLimiter({ limit: LIMITS.clientRead, windowMs: MINUTE });
const instanceWrites = createLimiter({ limit: LIMITS.instanceWrite, windowMs: MINUTE, maxKeys: 1 });

/** Charges one request against the client's budget and, for writes, the instance's. */
export function admit(client: string, method: string): Verdict {
  if (method !== "POST") return clientReads(client);
  const own = clientWrites(client);
  if (!own.ok) return own;
  return instanceWrites("instance");
}

export const MAX_BODY_BYTES = 65_536;

export const SECURITY_HEADERS = {
  "cache-control": "no-store",
  "content-type": "application/json",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "cross-origin-resource-policy": "same-origin",
} as const;

export function refuse(status: number, error: string, retryAfter?: number): Response {
  const headers: Record<string, string> = { ...SECURITY_HEADERS };
  if (retryAfter) headers["retry-after"] = String(retryAfter);
  return new Response(JSON.stringify({ error }), { status, headers });
}

export function isJson(contentType: string | null | undefined): boolean {
  return typeof contentType === "string" && /^application\/json\s*(;|$)/i.test(contentType.trim());
}
