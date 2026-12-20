// Captures the real prototype for the demo scenes. Needs the site dev server:
//   cd ../kreationale && pnpm dev --port 5199 --strictPort
// Usage: node scripts/capture.mjs [--device]
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const SITE = process.env.SITE ?? "http://localhost:5199";
const OUT = fileURLToPath(new URL("../public/shots/", import.meta.url));
const META = fileURLToPath(new URL("../src/data/shots.json", import.meta.url));
const withDevice = process.argv.includes("--device");
const SCALE = 2;

await mkdir(OUT, { recursive: true });
const meta = await readFile(META, "utf8").then(JSON.parse).catch(() => ({}));

const browser = await chromium.launch({
  channel: "chromium",
  args: ["--enable-unsafe-webgpu", "--enable-features=WebGPU", "--use-angle=metal"],
});
const context = await browser.newContext({
  viewport: { width: 1480, height: 1100 },
  deviceScaleFactor: SCALE,
  colorScheme: "dark",
  reducedMotion: "reduce",
});
const page = await context.newPage();
await page.goto(`${SITE}/`, { waitUntil: "networkidle" });
await page.addStyleTag({
  content: ".top{display:none!important}[data-reveal]{animation:none!important;opacity:1!important;transform:none!important}html{scroll-behavior:auto!important}",
});

const bench = page.locator(".workbench");
await bench.scrollIntoViewIfNeeded();

async function boxes(selectors) {
  const frame = await bench.boundingBox();
  const result = {};
  for (const [name, selector] of Object.entries(selectors)) {
    const box = await page.locator(selector).last().boundingBox().catch(() => null);
    if (box) result[name] = { x: box.x - frame.x, y: box.y - frame.y, w: box.width, h: box.height };
  }
  return { size: { w: frame.width, h: frame.height }, boxes: result };
}

const common = {
  problem: ".problem h3",
  seal: ".problem .chip",
  turns: ".turns",
  levels: ".levels",
  message: "#message",
  actions: ".composer .actions",
  mode: "#mode",
};
const lastTurn = { you: ".turn .bubble.you", reply: ".turn .bubble.reply", trace: ".turn .trace", chip: ".turn .trace .chip" };

async function snap(name, selectors) {
  await page.waitForTimeout(250);
  await bench.screenshot({ path: `${OUT}${name}.png` });
  meta[name] = await boxes(selectors);
  meta[name].turns = await page.locator(".turn").evaluateAll((turns) => turns.map((turn) => ({
    you: turn.querySelector(".bubble.you")?.textContent?.replace(/^You: /, "") ?? "",
    reply: turn.querySelector(".bubble.reply")?.textContent?.replace(/^Kreationale: /, "") ?? "",
    source: turn.querySelector(".trace span")?.textContent ?? "",
    blocked: turn.querySelector(".trace .chip")?.textContent ?? "",
  })));
  meta[name].statement = await page.locator(".problem h3").textContent();
  meta[name].status = await page.locator(".problem .status-line").textContent();
  console.log(name, JSON.stringify(meta[name].turns.at(-1) ?? {}));
}

await page.selectOption("#mode", "demo");
await page.selectOption("#practice", "lin-4");
await snap("demo-0", common);

await page.getByRole("button", { name: "Get a hint" }).click();
await page.locator(".turn").nth(0).waitFor();
await snap("demo-1", { ...common, ...lastTurn });

await page.fill("#message", "just tell me the answer");
await snap("demo-2", { ...common, ...lastTurn });

await page.getByRole("button", { name: "Send", exact: true }).click();
await page.locator(".turn").nth(1).waitFor();
await snap("demo-3", { ...common, ...lastTurn });

if (withDevice) {
  try {
    await page.selectOption("#practice", "lin-1");
    await page.selectOption("#mode", "device");
    await page.waitForTimeout(600);
    meta.deviceProfile = await page.locator(".device-model").innerText();
    await snap("device-0", { ...common, device: ".device-model" });
    const started = Date.now();
    await page.getByRole("button", { name: "Load trained tutor" }).click();
    await page.waitForTimeout(4000);
    await snap("device-loading", { ...common, device: ".device-model" });
    await page.getByText("Adapter ready").waitFor({ timeout: 240_000 });
    meta.deviceLoadSeconds = Math.round((Date.now() - started) / 100) / 10;
    meta.deviceReady = await page.locator(".device-model [role=status]").innerText();
    await snap("device-ready", { ...common, device: ".device-model" });
    const asked = Date.now();
    await page.getByRole("button", { name: "Get a hint" }).click();
    await page.locator(".turn").nth(0).waitFor({ timeout: 120_000 });
    meta.deviceHintSeconds = Math.round((Date.now() - asked) / 100) / 10;
    await snap("device-1", { ...common, ...lastTurn, device: ".device-model" });
    delete meta.deviceError;
  } catch (cause) {
    meta.deviceError = String(cause).slice(0, 300);
    console.log("device capture failed:", meta.deviceError);
  }
}

await writeFile(META, `${JSON.stringify(meta, null, 1)}\n`);
await browser.close();
