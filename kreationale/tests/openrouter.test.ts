import { afterEach, describe, expect, it, vi } from "vitest";
import handler from "../netlify/functions/openrouter";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
const request = (origin = "https://yellow-water-02ee2300f.4.azurestaticapps.net") => new Request("https://example.test/api/openrouter", { method: "POST", headers: { origin, "content-type": "application/json" }, body: JSON.stringify({ spec: { bank: "lin-1" }, transcript: ["I am stuck"], rung: "nudge" }) });
describe("OpenRouter cloud", () => {
  it("rejects other browser origins", async () => { expect((await handler(request("https://evil.example"))).status).toBe(403); });
  it("tries the selected primary then Flint, screening the result", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response("", { status: 503 })).mockResolvedValueOnce(new Response(JSON.stringify({ choices: [{ message: { content: "Which number is added to the term with x?" } }] }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await handler(request());
    expect(res.headers.get("access-control-allow-origin")).toBe("https://yellow-water-02ee2300f.4.azurestaticapps.net");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).model).toBe("z-ai/glm-5.3:free");
    expect(JSON.parse(fetchMock.mock.calls[1][1].body).model).toBe("recursive/flint-v1.1:free");
    expect((await res.json()).draft).toBe("Which number is added to the term with x?");
  });
  it("does not release a leaking response", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-only");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: "x = 5" } }] }), { status: 200 })));
    expect((await (await handler(request())).json()).draft).toBeNull();
  });
});
