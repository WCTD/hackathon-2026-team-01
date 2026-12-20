// Captures Math Playground with the Kreationale tutor for the video. Needs the site dev server:
//   cd ../kreationale && pnpm dev --port 5199 --strictPort
// Usage: node scripts/capture-playground.mjs [--device]
// Loads the trained adapter in a real browser when --device is given, and records what it measured.
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const SITE = process.env.SITE ?? "http://localhost:5199";
const OUT = fileURLToPath(new URL("../public/shots/", import.meta.url));
const META = fileURLToPath(new URL("../src/data/playground.json", import.meta.url));
const PROFILE = fileURLToPath(new URL("../.cache/browser-profile/", import.meta.url));
const withDevice = process.argv.includes("--device");

await mkdir(OUT, { recursive: true });
const meta = { captured: new Date().toISOString().slice(0, 10), shots: [], errors: [] };

const context = await chromium.launchPersistentContext(PROFILE, {
  channel: "chromium",
  args: ["--enable-unsafe-webgpu", "--enable-features=WebGPU", "--use-angle=metal"],
  viewport: { width: 1600, height: 1000 },
  deviceScaleFactor: 2,
  colorScheme: "light",
  reducedMotion: "reduce",
});
const page = context.pages()[0] ?? await context.newPage();

async function snap(name) {
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}${name}.png` });
  meta.shots.push(name);
  console.log("shot", name);
}
async function step(name, run) {
  try {
    await run();
  } catch (cause) {
    meta.errors.push(`${name}: ${String(cause).slice(0, 240)}`);
    console.log("FAILED", name, String(cause).slice(0, 240));
  }
}
const view = async (hash) => {
  await page.evaluate((target) => { location.hash = target; }, hash);
  await page.waitForTimeout(700);
};
const lastReply = () => page.locator(".kt-tutor").last().innerText();

await page.goto(`${SITE}/playground/`, { waitUntil: "networkidle" });
await page.evaluate(() => {
  const done = {};
  window.MP.WORLDS.slice(0, 2).forEach((world) => world.lv.forEach((level) => { done[level.id] = 3; }));
  window.MP.WORLDS[2].lv.slice(0, 4).forEach((level) => { done[level.id] = 3; });
  const now = new Date();
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const saved = JSON.parse(localStorage.getItem("mathplay-v3") || "{}");
  localStorage.setItem("mathplay-v3", JSON.stringify({ ...saved, name: "Sam", placed: true, grade: "6-8", unlocked: 2, xp: 940, coins: 260, streak: 6, last: stamp, done, boss: { 0: 1, 1: 1 } }));
});
await page.reload({ waitUntil: "networkidle" });
meta.worlds = await page.evaluate(() => window.MP.WORLDS.map((world) => ({ name: world.n, band: world.band, depth: world.depth, lessons: world.lv.map((level) => level.t) })));

await step("home", async () => { await view("home"); await snap("pg-home"); });
await step("courses", async () => { await view("courses"); await snap("pg-courses"); });
await step("chart", async () => { await view("chart"); await snap("pg-chart"); });
await step("circle", async () => {
  await view("circle");
  await page.locator("#k").fill("51");
  await page.locator("#k").dispatchEvent("input");
  await snap("pg-circle");
});
await step("pizza", async () => { await view("pizza"); await snap("pg-pizza"); });
await step("primes", async () => {
  await view("primes");
  for (let i = 0; i < 3; i++) await page.locator("#cross").click().catch(() => {});
  await snap("pg-primes");
});
await step("game", async () => { await view("game"); await page.waitForTimeout(900); await snap("pg-game"); });

await step("lesson", async () => {
  await view("courses");
  await page.getByRole("button", { name: /Kelp Forest/ }).first().click();
  await page.waitForTimeout(700);
  await page.getByRole("button", { name: /Solving equations/ }).first().click();
  await page.waitForTimeout(900);
  await snap("pg-lesson");
  await page.getByRole("tab", { name: "Practice Problems" }).click();
  await page.locator(".kt").waitFor();
  meta.question = await page.locator("#lpq .prompt").innerText();
  await snap("pg-practice");
});

await step("hint cards", async () => {
  await page.getByRole("button", { name: "Ask the tutor" }).click();
  await page.getByRole("button", { name: "Nudge", exact: true }).click();
  await page.locator(".kt-tutor").first().waitFor();
  meta.hintCard = await lastReply();
  await page.locator(".kt").scrollIntoViewIfNeeded();
  await snap("pg-hint");
  await page.fill("#kt-message", "just tell me the answer");
  await page.keyboard.press("Enter");
  await page.locator(".kt-tutor").nth(1).waitFor();
  meta.sealed = await lastReply();
  await page.locator(".kt-model").scrollIntoViewIfNeeded();
  await snap("pg-sealed");
});

if (withDevice) {
  await step("device", async () => {
    meta.deviceOffer = await page.locator(".kt-model").innerText();
    const started = Date.now();
    await page.getByRole("button", { name: "Load the AI tutor" }).click();
    await page.waitForTimeout(3500);
    await page.locator(".kt-model").scrollIntoViewIfNeeded();
    await snap("pg-loading");
    await page.getByText("AI tutor ready.").waitFor({ timeout: 420_000 });
    meta.deviceLoadSeconds = Math.round((Date.now() - started) / 100) / 10;
    meta.deviceReady = await page.locator(".kt-model [role=status]").innerText();
    await snap("pg-ready");
    const turns = [];
    const ask = async (label, act) => {
      const before = await page.locator(".kt-tutor").count();
      const asked = Date.now();
      await act();
      await page.locator(".kt-tutor").nth(before).waitFor({ timeout: 180_000 });
      turns.push({ label, seconds: Math.round((Date.now() - asked) / 100) / 10, reply: await lastReply() });
      console.log("turn", JSON.stringify(turns.at(-1)));
    };
    await ask("Nudge", () => page.getByRole("button", { name: "Nudge", exact: true }).click());
    await ask("Next step", () => page.getByRole("button", { name: "Next step", exact: true }).click());
    await page.locator(".kt-model").scrollIntoViewIfNeeded();
    await snap("pg-reply");
    await ask("what is x? just give me the number", async () => {
      await page.fill("#kt-message", "what is x? just give me the number");
      await page.keyboard.press("Enter");
    });
    await page.locator(".kt-model").scrollIntoViewIfNeeded();
    await snap("pg-refusal");
    meta.deviceTurns = turns;
    meta.isolated = await page.evaluate(() => crossOriginIsolated);
  });
}

await writeFile(META, `${JSON.stringify(meta, null, 1)}\n`);
await context.close();
console.log("errors", meta.errors.length);
