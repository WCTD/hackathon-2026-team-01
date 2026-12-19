import { afterEach, describe, expect, it, vi } from "vitest";
import handler from "../netlify/functions/tutor";
import { handleAdapterRequest } from "../server/adapter-route";
import { LIMITS, clientKey, createLimiter } from "../server/shield";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const turn = { spec: { bank: "lin-1" }, transcript: ["help"], rung: "nudge" };
const post = (body: string, headers: Record<string, string> = { "content-type": "application/json" }) =>
  handler(new Request("https://example.test/api/tutor", { method: "POST", body, headers }), { ip: "198.51.100.7" });

describe("rate limiter", () => {
  it("allows the budget, refuses the rest and resets with the window", () => {
    let t = 0;
    const take = createLimiter({ limit: 3, windowMs: 1000, now: () => t });
    expect([1, 2, 3, 4].map(() => take("a").ok)).toEqual([true, true, true, false]);
    expect(take("a").retryAfter).toBe(1);
    expect(take("b").ok).toBe(true);
    t = 1000;
    expect(take("a").ok).toBe(true);
  });

  it("keeps its key table bounded under a flood of new addresses", () => {
    const take = createLimiter({ limit: 1, windowMs: 60_000, maxKeys: 100, now: () => 0 });
    for (let i = 0; i < 10_000; i++) take(`10.0.${i >> 8}.${i & 255}`);
    expect(take("10.0.39.15").ok).toBe(false);
    expect(take("10.0.0.0").ok).toBe(true);
  });
});

describe("client key", () => {
  it("prefers the platform address header over a client-supplied forwarded list", () => {
    expect(clientKey({ "x-azure-clientip": "203.0.113.9", "x-forwarded-for": "1.1.1.1" })).toBe("203.0.113.9");
    expect(clientKey(new Headers({ "x-nf-client-connection-ip": "203.0.113.10" }))).toBe("203.0.113.10");
  });
  it("uses the rightmost forwarded entry, strips ports and groups IPv6 by /64", () => {
    expect(clientKey({ "x-forwarded-for": "6.6.6.6, 203.0.113.11:4431" })).toBe("203.0.113.11");
    expect(clientKey({ "x-forwarded-for": "2001:db8:1:2:aaaa::1" })).toBe(clientKey({ "x-forwarded-for": "2001:db8:1:2:bbbb::9" }));
    expect(clientKey({}, "::ffff:192.0.2.4")).toBe("192.0.2.4");
  });
  it("ignores values that are not addresses", () => {
    expect(clientKey({ "x-real-ip": "<script>" })).toBe("anonymous");
  });
});

describe("cloud route shield", () => {
  it("refuses bodies over 64 KB and non-JSON posts before parsing", async () => {
    vi.stubEnv("KREFLUX_API_KEY", "test-key");
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect((await post(JSON.stringify({ ...turn, pad: "x".repeat(70_000) }))).status).toBe(413);
    expect((await post(JSON.stringify(turn), { "content-type": "text/plain" })).status).toBe(415);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("returns 429 with Retry-After once a client spends its budget", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < LIMITS.clientWrite + 5; i++) statuses.push((await post(JSON.stringify(turn))).status);
    const limited = await post(JSON.stringify(turn));
    expect(statuses.filter((s) => s === 429).length).toBeGreaterThan(0);
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(limited.headers.get("x-content-type-options")).toBe("nosniff");
  });
});

describe("hosted route shield", () => {
  it("caches readiness so repeated probes do not fan out to the runner", async () => {
    vi.stubEnv("KREATIONALE_RUNNER_URL", "http://127.0.0.1:8080");
    const fetcher = vi.fn(async () => Response.json([]));
    vi.stubGlobal("fetch", fetcher);
    for (let i = 0; i < 5; i++) expect((await handleAdapterRequest("GET", null, "192.0.2.50")).status).toBe(200);
    expect(fetcher.mock.calls.length).toBeLessThanOrEqual(2);
  });

  it("limits each client separately", async () => {
    const bad = { spec: {}, transcript: [], rung: "nudge" };
    for (let i = 0; i < LIMITS.clientWrite; i++) expect((await handleAdapterRequest("POST", bad, "192.0.2.60")).status).toBe(400);
    expect((await handleAdapterRequest("POST", bad, "192.0.2.60")).status).toBe(429);
    expect((await handleAdapterRequest("POST", bad, "192.0.2.61")).status).toBe(400);
  });
});
