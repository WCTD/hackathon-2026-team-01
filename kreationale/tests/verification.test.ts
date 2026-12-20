import { afterEach, describe, expect, it, vi } from "vitest";
import { clearPass, readPass } from "../src/cloudPass";
import { cloudDrafter, type CloudMeta } from "../src/engines";

afterEach(() => { vi.unstubAllGlobals(); clearPass(); });
const PASS = `v1.${Date.now() + 1_800_000}.${"a".repeat(43)}`;
const input = {} as Parameters<ReturnType<typeof cloudDrafter>["draft"]>[0];
const drafter = (token: string | null, metas: CloudMeta[]) =>
  cloudDrafter({ bank: "lin-1" }, () => ["help"], () => "nudge", "auto", (meta) => metas.push(meta), async () => token);

describe("cloud verification", () => {
  it("reports an unfinished check and never calls the route", async () => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    const metas: CloudMeta[] = [];
    expect(await drafter(null, metas).draft(input)).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(metas).toEqual([{ effort: null, blockedDrafts: 0, quotaPaused: false, unverified: true }]);
  });
  it("reports a token the route rejected", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: "verification_failed" }, { status: 403 })));
    const metas: CloudMeta[] = [];
    expect(await drafter("token", metas).draft(input)).toBeNull();
    expect(metas[0]?.unverified).toBe(true);
  });
  it("sends the token and returns the draft", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ draft: "What is added to 2x?", effort: "auto", blockedDrafts: 0, quotaPaused: false }));
    vi.stubGlobal("fetch", fetchMock);
    const metas: CloudMeta[] = [];
    expect(await drafter("token-1", metas).draft(input)).toBe("What is added to 2x?");
    expect(JSON.parse((fetchMock.mock.calls[0]![1] as { body: string }).body).turnstileToken).toBe("token-1");
    expect(metas[0]?.unverified).toBe(false);
  });
  it("keeps the pass from a verified turn and skips the check on the next turn", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ draft: "Which side has the 7?", pass: PASS }));
    vi.stubGlobal("fetch", fetchMock);
    const getToken = vi.fn().mockResolvedValue("token-1");
    const metas: CloudMeta[] = [];
    const cloud = cloudDrafter({ bank: "lin-1" }, () => ["help"], () => "nudge", "auto", (meta) => metas.push(meta), getToken);
    await cloud.draft(input);
    expect(readPass()).toBe(PASS);
    await cloud.draft(input);
    expect(getToken).toHaveBeenCalledTimes(1);
    const second = JSON.parse((fetchMock.mock.calls[1]![1] as { body: string }).body);
    expect(second.pass).toBe(PASS);
    expect(second.turnstileToken).toBeUndefined();
  });
  it("drops a rejected pass and verifies again in the same turn", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({ draft: "First", pass: PASS }))
      .mockResolvedValueOnce(Response.json({ error: "verification_failed" }, { status: 403 }))
      .mockResolvedValueOnce(Response.json({ draft: "Second" }));
    vi.stubGlobal("fetch", fetchMock);
    const getToken = vi.fn().mockResolvedValueOnce("token-1").mockResolvedValueOnce("token-2");
    const cloud = cloudDrafter({ bank: "lin-1" }, () => ["help"], () => "nudge", "auto", () => {}, getToken);
    await cloud.draft(input);
    expect(await cloud.draft(input)).toBe("Second");
    expect(JSON.parse((fetchMock.mock.calls[2]![1] as { body: string }).body).turnstileToken).toBe("token-2");
    expect(readPass()).toBeNull();
  });
  it("ignores a malformed or expired pass", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ draft: "x", pass: "v1.1.not-a-signature" })));
    await drafter("token", []).draft(input);
    expect(readPass()).toBeNull();
  });
});
