import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const host = "https://kreationale-media--kreationale-wctd-team01.netlify.app";
describe("offloaded media", () => {
  it("uses the media host for the film, deck, and playground videos", () => {
    expect(read("../src/ui/Film.tsx")).toContain(`${host}/media/kreationale-judges.mp4`);
    const deck = read("../public/deck/index.html");
    expect(deck).toContain(`${host}/media/kreationale-judges.mp4`);
    expect(deck).toContain(`${host}/media/kreationale-code-review.mp4`);
    const playground = read("../public/playground/app.js");
    expect(playground).toContain(`${host}/playground/video/math-playground-intro.mp4`);
    expect(playground).toContain(`${host}/playground/video/lessons/`);
  });
  it("allows media playback, caches versioned assets and excludes only mp4 files from Azure", () => {
    const config = JSON.parse(read("../../staticwebapp.config.json")) as { globalHeaders: Record<string, string>; routes: { route: string; headers?: Record<string, string> }[] };
    expect(config.globalHeaders["Content-Security-Policy"]).toContain(`media-src 'self' blob: ${host}`);
    expect(config.routes.find((route) => route.route === "/assets/*")?.headers?.["Cache-Control"]).toContain("immutable");
    expect(read("../../.github/workflows/publish-site.yml")).toContain('find dist/media dist/playground/video -type f -name "*.mp4" -delete');
    expect(existsSync(new URL("../public/media/kreationale-judges.mp4", import.meta.url))).toBe(true);
  });
});
