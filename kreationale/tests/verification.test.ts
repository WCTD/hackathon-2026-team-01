import { afterEach, describe, expect, it, vi } from "vitest";
import { cloudDrafter, type CloudMeta } from "../src/engines";

afterEach(() => { vi.unstubAllGlobals(); });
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
});
