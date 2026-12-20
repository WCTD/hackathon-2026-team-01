import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import handler, { MODELS, cleanDraft, issuePass, resetCloudState, verifyPass } from "../netlify/functions/openrouter";
import { chainDrafter } from "../src/engines";

beforeEach(() => { vi.stubEnv("TURNSTILE_SECRET_KEY", "turnstile-test-secret"); });
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); resetCloudState(); });
const ORIGIN = "https://yellow-water-02ee2300f.4.azurestaticapps.net";
const request = (origin = ORIGIN, ip = "203.0.113.7") => new Request("https://example.test/api/openrouter", { method: "POST", headers: { origin, "content-type": "application/json", "x-nf-client-connection-ip": ip }, body: JSON.stringify({ spec: { bank: "lin-1" }, transcript: ["I am stuck"], rung: "nudge", turnstileToken: "valid-test-token" }) });
const ok = (content: string) => new Response(`: OPENROUTER PROCESSING\n\n${content.split(" ").map((w, i) => `data: ${JSON.stringify({ choices: [{ delta: { content: (i ? " " : "") + w } }] })}\n\n`).join("")}data: [DONE]\n\n`, { status: 200 });
const stubUpstream = (mock: (url: string | URL, options?: RequestInit) => unknown) => {
  vi.stubGlobal("fetch", vi.fn((url: string | URL, options?: RequestInit) => {
    if (String(url) === "https://challenges.cloudflare.com/turnstile/v0/siteverify") return Promise.resolve(Response.json({ success: true, hostname: "yellow-water-02ee2300f.4.azurestaticapps.net", action: "tutor" }));
    return mock(url, options);
  }));
};
const modelOf = (call: unknown[]) => JSON.parse((call[1] as { body: string }).body).model as string;

describe("OpenRouter cloud", () => {
  it("rejects other browser origins", async () => { expect((await handler(request("https://evil.example"))).status).toBe(403); });
  it("rejects scripted posts with no origin", async () => {
    const res = await handler(new Request("https://example.test/api/openrouter", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }));
    expect(res.status).toBe(403);
  });

  it("rejects missing tokens without calling a model", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    const mock = vi.fn(); vi.stubGlobal("fetch", mock);
    const res = await handler(new Request("https://example.test/api/openrouter", { method: "POST", headers: { origin: ORIGIN, "content-type": "application/json" }, body: JSON.stringify({ spec: { bank: "lin-1" }, transcript: ["help"], rung: "nudge" }) }));
    expect(res.status).toBe(403); expect(mock).not.toHaveBeenCalled();
  });
  it("rejects invalid verification or the wrong hostname without calling a model", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    const mock = vi.fn().mockResolvedValue(Response.json({ success: true, hostname: "wrong.example", action: "tutor" }));
    vi.stubGlobal("fetch", mock);
    expect((await handler(request())).status).toBe(403); expect(mock).toHaveBeenCalledTimes(1);
    expect(String(mock.mock.calls[0]![0])).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
  });
  it("issues a pass after Turnstile and accepts it alone on the next turn", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(ok("Which number is added to the term with x?")));
    stubUpstream(fetchMock);
    const first = await (await handler(request())).json();
    expect(typeof first.pass).toBe("string");
    const siteverify = () => (globalThis.fetch as ReturnType<typeof vi.fn>).mock.calls.filter((call) => String(call[0]).includes("siteverify")).length;
    expect(siteverify()).toBe(1);
    const again = new Request("https://example.test/api/openrouter", { method: "POST", headers: { origin: ORIGIN, "content-type": "application/json", "x-nf-client-connection-ip": "203.0.113.7" }, body: JSON.stringify({ spec: { bank: "lin-1" }, transcript: ["I am stuck"], rung: "nudge", pass: first.pass }) });
    const res = await handler(again);
    expect(res.status).toBe(200);
    expect((await res.json()).pass).toBeNull();
    expect(siteverify()).toBe(1);
  });
  it("rejects a pass from another address, a tampered pass, an expired pass and one signed with another secret", () => {
    const now = Date.now();
    const pass = issuePass("203.0.113.7", now)!;
    expect(verifyPass(pass, "203.0.113.7", now)).toBe(true);
    expect(verifyPass(pass, "198.51.100.9", now)).toBe(false);
    expect(verifyPass(pass.slice(0, -1) + (pass.endsWith("A") ? "B" : "A"), "203.0.113.7", now)).toBe(false);
    expect(verifyPass(pass.replace(/^v1\.\d+/, `v1.${now + 7_200_000}`), "203.0.113.7", now)).toBe(false);
    expect(verifyPass(pass, "203.0.113.7", now + 1_800_001)).toBe(false);
    expect(issuePass("anonymous", now)).toBeNull();
    vi.stubEnv("TURNSTILE_SECRET_KEY", "rotated");
    expect(verifyPass(pass, "203.0.113.7", now)).toBe(false);
  });
  it("refuses a forged pass without a token", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    const mock = vi.fn(); vi.stubGlobal("fetch", mock);
    const res = await handler(new Request("https://example.test/api/openrouter", { method: "POST", headers: { origin: ORIGIN, "content-type": "application/json", "x-nf-client-connection-ip": "203.0.113.7" }, body: JSON.stringify({ spec: { bank: "lin-1" }, transcript: ["help"], rung: "nudge", pass: `v1.${Date.now() + 60_000}.${"a".repeat(43)}` }) }));
    expect(res.status).toBe(403); expect(mock).not.toHaveBeenCalled();
  });
  it("fails closed when the secret is missing", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only"); vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    expect((await handler(request())).status).toBe(503);
  });

  it("uses GLM 5.3 Free first, Recursive Flint next, and fast free models after", () => {
    expect(MODELS.map((m) => m.id)).toEqual(["z-ai/glm-5.3:free", "recursive/flint-v1.1:free", "nvidia/nemotron-3.5-lightning:free", "~recursive/flint-latest:free"]);
    expect(MODELS.every((m) => m.id.endsWith(":free"))).toBe(true);
  });

  it("tries the primary then Flint, screening the result", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response("", { status: 503 })).mockResolvedValueOnce(ok("Which number is added to the term with x?"));
    stubUpstream(fetchMock);
    const res = await handler(request());
    expect(res.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    expect(modelOf(fetchMock.mock.calls[0]!)).toBe("z-ai/glm-5.3:free");
    expect(modelOf(fetchMock.mock.calls[1]!)).toBe("recursive/flint-v1.1:free");
    const body = await res.json();
    expect(body.draft).toBe("Which number is added to the term with x?");
    expect(body.model).toBe("recursive/flint-v1.1:free");
  });

  it("never sends the key anywhere but OpenRouter and never returns it", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "sk-or-secret-value");
    const fetchMock = vi.fn().mockImplementation(async () => ok("What could you do to both sides first?"));
    stubUpstream(fetchMock);
    const text = await (await handler(request())).text();
    expect(text).not.toContain("sk-or-secret-value");
    for (const call of fetchMock.mock.calls) expect(String(call[0])).toBe("https://openrouter.ai/api/v1/chat/completions");
  });

  it("cools down a rate-limited GLM pool so the next turn goes straight to Flint", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    const limited = () => new Response(JSON.stringify({ error: { message: "Provider returned error", metadata: { retry_after_seconds: 30 } } }), { status: 429 });
    const fetchMock = vi.fn().mockResolvedValueOnce(limited()).mockImplementation(async () => ok("What could you do to both sides first?"));
    stubUpstream(fetchMock);
    await handler(request());
    fetchMock.mockClear();
    await handler(request());
    expect(fetchMock.mock.calls.map(modelOf)).toEqual(["recursive/flint-v1.1:free"]);
  });

  it("pauses cloud drafts when the key is out of credit and reports the cloud as unavailable", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ error: { message: "Insufficient credits" } }), { status: 402 }));
    stubUpstream(fetchMock);
    expect((await (await handler(request())).json()).draft).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const status = await handler(new Request("https://example.test/api/openrouter", { headers: { origin: ORIGIN } }));
    expect((await status.json()).cloud).toBe(false);
  });

  it("switches to the fallback key on daily quota without changing models and keeps both keys secret", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "primary-secret");
    vi.stubEnv("OPENROUTER_FALLBACK_API_KEY", "fallback-secret");
    const limited = new Response(JSON.stringify({ error: { message: "Free model daily limit reached" } }), { status: 429 });
    const fetchMock = vi.fn().mockResolvedValueOnce(limited).mockImplementation(async () => ok("What could you do to both sides first?"));
    stubUpstream(fetchMock);
    const res = await handler(request());
    const result = await res.text();
    expect(fetchMock.mock.calls.map(modelOf)).toEqual(["z-ai/glm-5.3:free", "z-ai/glm-5.3:free"]);
    expect(fetchMock.mock.calls.map((c) => (c[1] as { headers: { authorization: string } }).headers.authorization)).toEqual(["Bearer primary-secret", "Bearer fallback-secret"]);
    expect(result).not.toContain("primary-secret"); expect(result).not.toContain("fallback-secret");
    expect(JSON.parse(result).draft).toBe("What could you do to both sides first?");
    fetchMock.mockClear(); await handler(request());
    expect((fetchMock.mock.calls[0]![1] as { headers: { authorization: string } }).headers.authorization).toBe("Bearer fallback-secret");
  });
  it("pauses when both keys are exhausted", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "primary"); vi.stubEnv("OPENROUTER_FALLBACK_API_KEY", "fallback");
    const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ error: { message: "Free model daily limit" } }), { status: 429 }));
    stubUpstream(fetchMock);
    const body = await (await handler(request())).json();
    expect(body.draft).toBeNull(); expect(body.quotaPaused).toBe(true); expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it("uses the fallback key when it is the only key configured", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", ""); vi.stubEnv("OPENROUTER_FALLBACK_API_KEY", "fallback");
    const fetchMock = vi.fn().mockImplementation(async () => ok("What could you do to both sides first?")); stubUpstream(fetchMock);
    expect((await (await handler(request())).json()).draft).toBeTruthy();
    expect((fetchMock.mock.calls[0]![1] as { headers: { authorization: string } }).headers.authorization).toBe("Bearer fallback");
  });

  it("does not release a leaking response", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    stubUpstream(vi.fn().mockImplementation(async () => ok("x = 5")));
    expect((await (await handler(request())).json()).draft).toBeNull();
  });

  it("strips chain-of-thought and drops cut-off reasoning", () => {
    expect(cleanDraft("<think>the answer is 5</think>What is being added to 2x?")).toBe("What is being added to 2x?");
    expect(cleanDraft("<think>the answer is 5, so")).toBeNull();
    expect(cleanDraft('Tutor: "Try undoing the +3 first."')).toBe("Try undoing the +3 first.");
  });
});

describe("chat stream", () => {
  it("skips a model whose stream ends in an error", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    const broken = new Response(`data: ${JSON.stringify({ error: { message: "Provider disconnected" } })}\n\n`, { status: 200 });
    const fetchMock = vi.fn().mockResolvedValueOnce(broken).mockImplementation(async () => ok("What could you do to both sides first?"));
    stubUpstream(fetchMock);
    const body = await (await handler(request())).json();
    expect(body.model).toBe("recursive/flint-v1.1:free");
  });
});

describe("fallback chain", () => {
  const input = {} as Parameters<ReturnType<typeof chainDrafter>["draft"]>[0];
  it("falls from a failing local model to the cloud", async () => {
    const skipped: string[] = [];
    const chain = chainDrafter([{ name: "local", draft: async () => { throw new Error("gone"); } }, { name: "openrouter", draft: async () => "cloud text" }], (n) => skipped.push(n));
    expect(await chain.draft(input)).toBe("cloud text");
    expect(chain.name).toBe("openrouter");
    expect(skipped).toEqual(["local"]);
  });
  it("falls from an exhausted cloud to the local model", async () => {
    const chain = chainDrafter([{ name: "openrouter", draft: async () => null }, { name: "local", draft: async () => "local text" }], () => {});
    expect(await chain.draft(input)).toBe("local text");
    expect(chain.name).toBe("local");
  });
  it("returns null when every engine fails so the authored hint is used", async () => {
    const chain = chainDrafter([{ name: "openrouter", draft: async () => null }, { name: "local", draft: async () => null }], () => {});
    expect(await chain.draft(input)).toBeNull();
  });
});
