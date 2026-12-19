/**
 * The Kreationale tutor inside Math Playground. The playground announces each
 * question; this module seals it, lists its steps inside the problem, and drafts
 * replies with the trained adapter once the student loads it on the device.
 */
import "./tutor.css";
import { openSession, takeTurn, type Session } from "../core/tutor";
import type { Rung } from "../core/types";
import type { LoadedTutor, ModelProgress } from "../model/browser";
import { ADAPTER_SHA256, DISPLAY_NAME, downloadSize } from "../model/contract";
import { inspectDevice, type DeviceProfile } from "../model/device";
import { readable, screened, sealQuestion, type PlayLesson, type PlayQuestion } from "./seal";
import { shareMessage } from "./share";
import { guidedSteps, workedSolution, type GuidedStep } from "./steps";

type Line = { who: "you" | "tutor"; text: string; note?: string };
interface Thread {
  /** Keeps element ids apart when a hidden view still holds an older panel. */
  id: number;
  question: PlayQuestion;
  lesson: string;
  session: Session;
  leaks: (text: string) => boolean;
  lines: Line[];
  rung: Rung;
  busy: boolean;
  closed: boolean;
  examples: boolean;
  steps: GuidedStep[];
  /** The steps on screen so far, in order. The model may have rewritten the text. */
  revealed: { text: string; note: string }[];
  /** Set once the playground has marked the question and printed its answer. */
  result: { ok: boolean; lines: string[] } | null;
}
interface Mount { root: HTMLElement; body: HTMLElement; live: HTMLElement; thread: Thread }
interface Announcement { box: HTMLElement; q: PlayQuestion; ctx?: PlayLesson; ok?: boolean; ans?: string }
interface Review { box: HTMLElement; items: { q: PlayQuestion; ans: string }[] }

const RUNGS: { rung: Rung; label: string; message: string }[] = [
  { rung: "nudge", label: "Nudge", message: "I am stuck. Can I have a nudge?" },
  { rung: "concept", label: "Concept", message: "I am stuck. Which idea do I need?" },
  { rung: "next", label: "Next step", message: "I am stuck. What is the next step?" },
  { rung: "example", label: "Example", message: "I am stuck. Can I see an example with other numbers?" },
];
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M9 11h6M9 15h3"/></svg>';
const LICENSE = `${import.meta.env.BASE_URL}models/kreationale-${ADAPTER_SHA256.slice(0, 8)}/LFM-LICENSE.txt`;

const threads = new WeakMap<object, Thread>();
let serial = 0;
const mounts = new Set<Mount>();
let expanded = true;
const engine = {
  profile: undefined as DeviceProfile | undefined,
  probeFailed: false,
  loaded: null as LoadedTutor | null,
  progress: null as ModelProgress | null,
  error: "",
  operation: null as AbortController | null,
};

const esc = (text: string) => text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function threadFor(question: PlayQuestion, lesson: PlayLesson): Thread {
  const known = threads.get(question);
  if (known) return known;
  const sealed = sealQuestion(question, lesson);
  const session = openSession(sealed.problem);
  const steps = guidedSteps(question, sealed, session);
  const thread: Thread = {
    id: ++serial, question, lesson: lesson.title, session, leaks: sealed.leaks, lines: [], rung: "nudge",
    busy: false, closed: false, examples: sealed.problem.twins.length > 0,
    steps, revealed: steps.slice(0, 1).map((step) => ({ text: step.text, note: "" })), result: null,
  };
  threads.set(question, thread);
  return thread;
}

function modelRow(): string {
  const { profile, loaded, progress, error } = engine;
  if (loaded && profile) {
    return `<p class="kt-fine" role="status"><b>AI tutor ready.</b> ${esc(DISPLAY_NAME)}, ${profile.precision}, ${loaded.engine}. Your messages stay on this device.</p><button type="button" class="kt-link" data-kt="unload">Unload</button>`;
  }
  if (progress) {
    const value = progress.percent === undefined ? "" : ` value="${progress.percent}"`;
    return `<p class="kt-fine" role="status">${esc(progress.stage)}${progress.percent === undefined ? "" : `: ${progress.percent}%`}</p><progress max="100"${value} aria-label="${esc(progress.stage)}"></progress><button type="button" class="kt-link" data-kt="cancel">Cancel</button>`;
  }
  if (engine.probeFailed) return '<p class="kt-fine">This browser did not report its hardware, so the AI tutor is off. Hint cards still work.</p>';
  if (!profile) return '<p class="kt-fine">Checking this device.</p>';
  if (!profile.capable) return '<p class="kt-fine">The AI tutor needs a secure browser with WebAssembly. Hint cards still work.</p>';
  const tight = profile.constrained ? "Storage or memory looks tight here, so hint cards may suit this device better. " : "";
  return `<button type="button" class="btn ghost kt-load" data-kt="load">Load the AI tutor</button><p class="kt-fine">${downloadSize(profile.precision)} the first time, then kept on this device. ${profile.precision} weights picked for this ${profile.gpu ? "graphics chip" : "processor"}. ${tight}Nothing you type leaves the browser.</p>${error ? `<p class="kt-fine kt-err" role="alert">${esc(error)}</p>` : ""}`;
}

const row = (index: number, body: string, state = "is-shown") =>
  `<li class="kt-step ${state}"><span class="kt-n" aria-hidden="true">${index + 1}</span><div>${body}</div></li>`;

function stepList(thread: Thread): string {
  const shown = thread.revealed.length;
  const rows = thread.steps.map((step, i) => {
    const line = thread.revealed[i];
    const title = `<b><span class="kt-sr">Step ${i + 1}: </span>${esc(step.title)}</b>`;
    if (!line) return row(i, `${title}<span class="kt-sr"> Not shown yet.</span>`, i === shown ? "is-next" : "is-todo");
    return row(i, `${title}<p>${esc(line.text)}</p>${line.note ? `<small>${esc(line.note)}</small>` : ""}`);
  }).join("");
  const next = thread.steps[shown];
  const count = `<span class="kt-count">${shown} of ${thread.steps.length} steps shown. KreGuard checks each one first.</span>`;
  let go: string;
  if (!next) go = '<b class="kt-all">All steps shown. The last move is yours.</b>';
  else if (thread.session.done < next.gate) go = '<b class="kt-all">Type your working for the step above in the box below. The tutor checks it, then opens the next step.</b>';
  else go = `<button type="button" class="btn kt-next" data-kt="step"${thread.busy ? ' aria-disabled="true"' : ""}>Show step ${shown + 1}: ${esc(next.title)}</button>`;
  return `<ol class="kt-steps" aria-label="Steps for this question">${rows}</ol><div class="kt-go">${go}${count}</div>`;
}

const PLAYGROUND_URL = () => new URL(`${import.meta.env.BASE_URL}playground/`, location.origin).href;

function shareBar(lesson: string): string {
  const share = shareMessage(lesson, PLAYGROUND_URL());
  const links = share.targets.map((target) => `<a class="btn ghost kt-share-${target.id}" href="${esc(target.href)}" target="_blank" rel="noopener noreferrer">${esc(target.label)}<span class="kt-sr"> (opens in a new tab)</span></a>`).join("");
  const native = typeof navigator.share === "function" ? '<button type="button" class="btn ghost" data-kt="share">More</button>' : "";
  return `<div class="kt-share" role="group" aria-label="Share that you solved it"><p class="kt-fine">Share that you solved it. The message names the lesson and links here. It never includes the question or the answer.</p><div class="kt-share-row">${links}${native}</div></div>`;
}

function resultBlock(result: NonNullable<Thread["result"]>, reflect: string, lesson: string): string {
  const rows = result.lines.map((line, i) => row(i, `<p><span class="kt-sr">Step ${i + 1}: </span>${esc(line)}</p>`)).join("");
  const close = result.ok ? reflect : "Compare it with what you tried, then take the next question.";
  return `<div class="kt-result ${result.ok ? "is-right" : "is-wrong"}"><b>${result.ok ? "Correct. This is why it works." : "This is the full working, one step at a time."}</b><ol class="kt-steps" aria-label="Worked solution">${rows}</ol><p class="kt-fine">${esc(close)}</p>${result.ok ? shareBar(lesson) : ""}</div>`;
}

function panel(thread: Thread): string {
  if (!expanded) {
    return `<button type="button" class="btn kt-open" data-kt="open">${ICON}<span>Solve it step by step</span></button><span class="kt-tag">Kreationale tutor. Hints only. You find the answer.</span>`;
  }
  const shut = thread.closed ? " disabled" : "";
  const wait = thread.busy ? ' aria-disabled="true"' : "";
  const log = thread.lines.map((line) => line.who === "you"
    ? `<li class="kt-you"><p><span class="kt-sr">You: </span>${esc(line.text)}</p></li>`
    : `<li class="kt-tutor"><p><span class="kt-sr">Tutor: </span>${esc(line.text)}</p>${line.note ? `<small>${esc(line.note)}</small>` : ""}</li>`).join("");
  const rungs = RUNGS.filter((item) => item.rung !== "example" || thread.examples).map((item) =>
    `<button type="button" data-kt="rung" data-rung="${item.rung}" aria-pressed="${thread.rung === item.rung}"${wait}>${item.label}</button>`).join("");
  const ask = thread.closed ? "" : `<form class="kt-ask"><label class="kt-label" for="kt-message-${thread.id}">Ask the tutor, or type your working to have it checked</label><div class="kt-field"><input id="kt-message-${thread.id}" name="message" maxlength="300" autocomplete="off" placeholder="Ask a question or type a step"${shut}><button class="btn ghost"${wait}>Ask</button></div></form>
<p class="kt-label" id="kt-levels-${thread.id}">Or pick a hint level</p><div class="kt-rungs" role="group" aria-labelledby="kt-levels-${thread.id}">${rungs}</div>`;
  return `<header class="kt-h"><span class="kt-ico">${ICON}</span><div><h3>Kreationale tutor</h3><p>${thread.result ? "This question is finished. The working is below." : "Step by step. The answer stays sealed until you find it."}</p></div><span class="kt-chip">${engine.loaded ? "AI tutor on this device" : "Hint cards"}</span><button type="button" class="kt-link" data-kt="close">Hide</button></header>
${thread.result ? resultBlock(thread.result, thread.session.pub.reflect[0] ?? "", thread.lesson) : stepList(thread)}
<ol class="kt-log" aria-label="Tutor conversation">${log}${thread.busy ? '<li class="kt-wait">The tutor is thinking.</li>' : ""}${thread.closed ? '<li class="kt-wait">This question is finished. The tutor opens again on the next one.</li>' : ""}</ol>
${ask}
<div class="kt-model">${modelRow()}</div>
<p class="kt-foot"><a href="${import.meta.env.BASE_URL}#kreguard">How the answer stays sealed</a><a href="${LICENSE}">Liquid AI model license</a></p>`;
}

function paint(mount: Mount) {
  if (!mount.root.isConnected) { mounts.delete(mount); return; }
  const input = mount.body.querySelector<HTMLInputElement>("input");
  const typed = input?.value ?? "";
  const held = document.activeElement instanceof HTMLElement && mount.body.contains(document.activeElement) ? document.activeElement : null;
  const control = held?.dataset.kt ? `[data-kt="${held.dataset.kt}"]${held.dataset.rung ? `[data-rung="${held.dataset.rung}"]` : ""}` : held ? "input" : "";
  mount.root.classList.toggle("is-shut", !expanded);
  mount.body.innerHTML = panel(mount.thread);
  const next = mount.body.querySelector<HTMLInputElement>("input");
  if (next) next.value = typed;
  // Repainting replaces the control that had focus, so hand focus to its replacement or the nearest thing left.
  if (control) (mount.body.querySelector<HTMLElement>(control) ?? mount.body.querySelector<HTMLElement>("[data-kt=step], input, [data-kt=close], [data-kt=open]"))?.focus();
  const log = mount.body.querySelector(".kt-log");
  if (log) log.scrollTop = log.scrollHeight;
}
const paintAll = () => mounts.forEach(paint);
const paintModel = () => mounts.forEach((mount) => {
  const row = mount.body.querySelector(".kt-model");
  if (row) row.innerHTML = modelRow();
});
const say = (thread: Thread, text: string) => mounts.forEach((mount) => {
  if (mount.thread === thread) mount.live.textContent = text;
});

/** Returns the screened drafter for the loaded model and a counter of the drafts it had to drop. */
function liveDrafter(thread: Thread) {
  const live = engine.loaded;
  const dropped = { count: 0 };
  return { live, dropped, drafter: live ? screened(live.drafter, thread.leaks, () => { dropped.count++; }) : undefined };
}

async function ask(thread: Thread, message: string, rung: Rung) {
  if (thread.busy || thread.closed) return;
  thread.busy = true;
  thread.rung = rung;
  thread.lines.push({ who: "you", text: message });
  paintAll();
  const { live, dropped, drafter } = liveDrafter(thread);
  try {
    const result = await takeTurn(thread.session, message, rung, drafter);
    const blocked = dropped.count + result.trace.drafts.filter((draft) => !draft.verdict.ok).length;
    const source = live && result.trace.released.source === live.drafter.name ? "Written on this device by the AI tutor." : "Hint card.";
    const guard = blocked > 0 ? `KreGuard blocked ${blocked} ${blocked === 1 ? "draft" : "drafts"} first.` : "Checked by KreGuard.";
    thread.lines.push({ who: "tutor", text: result.reply, note: `${source} ${guard}` });
    say(thread, result.reply);
  } catch {
    thread.lines.push({ who: "tutor", text: "The tutor could not answer that. Choose a hint level instead." });
  } finally {
    thread.busy = false;
    paintAll();
  }
}

/** Shows the next step. With the model loaded, it writes the two opening steps in its own words; the working always comes from the screened plan. */
async function revealStep(thread: Thread) {
  const step = thread.steps[thread.revealed.length];
  if (!step || thread.busy || thread.closed || thread.session.done < step.gate) return;
  let line = { text: step.text, note: "" };
  const { live, dropped, drafter } = liveDrafter(thread);
  if (live && (step.kind === "understand" || step.kind === "idea")) {
    thread.busy = true;
    paintAll();
    const result = await takeTurn(thread.session, RUNGS.find((item) => item.rung === step.rung)!.message, step.rung, drafter).catch(() => null);
    thread.busy = false;
    if (result && result.trace.released.source === live.drafter.name) {
      const blocked = dropped.count + result.trace.drafts.filter((draft) => !draft.verdict.ok).length;
      line = { text: result.reply, note: `Written on this device by the AI tutor.${blocked > 0 ? ` KreGuard blocked ${blocked} ${blocked === 1 ? "draft" : "drafts"} first.` : ""}` };
    }
  }
  if (thread.closed) { paintAll(); return; }
  thread.revealed.push(line);
  say(thread, `Step ${thread.revealed.length}, ${step.title}. ${line.text}`);
  paintAll();
}

async function loadModel() {
  const profile = engine.profile;
  if (!profile?.capable || engine.loaded || engine.operation) return;
  const operation = new AbortController();
  engine.operation = operation;
  engine.error = "";
  engine.progress = { stage: "Opening the local engine" };
  paintModel();
  try {
    const { loadBrowserTutor } = await import("../model/browser");
    const loaded = await loadBrowserTutor(profile, profile.precision, operation.signal, (progress) => {
      if (operation.signal.aborted) return;
      engine.progress = progress;
      paintModel();
    });
    if (operation.signal.aborted) { await loaded.close(); return; }
    engine.loaded = loaded;
  } catch (cause) {
    if (!operation.signal.aborted) {
      engine.error = cause instanceof Error && /adapter|incomplete/i.test(cause.message) && cause.message.length < 140
        ? cause.message
        : "The AI tutor could not load. Check storage space and the connection. Hint cards still work.";
    }
  } finally {
    if (engine.operation === operation) { engine.operation = null; engine.progress = null; }
    paintAll();
  }
}

async function unloadModel() {
  const previous = engine.loaded;
  engine.loaded = null;
  paintAll();
  await previous?.close();
}

function mount(box: HTMLElement, question: PlayQuestion, lesson: PlayLesson) {
  const thread = threadFor(question, lesson);
  const root = document.createElement("section");
  root.className = "kt";
  root.setAttribute("aria-label", "Kreationale tutor");
  const body = document.createElement("div");
  const live = document.createElement("p");
  live.className = "kt-sr";
  live.setAttribute("aria-live", "polite");
  root.append(body, live);
  const entry: Mount = { root, body, live, thread };
  root.addEventListener("click", (event) => {
    const control = (event.target as Element).closest<HTMLElement>("[data-kt]");
    if (!control) return;
    const action = control.dataset.kt;
    if (action === "open" || action === "close") {
      expanded = action === "open";
      paintAll();
      body.querySelector<HTMLElement>(expanded ? "[data-kt=step], input, [data-kt=close]" : "[data-kt=open]")?.focus();
    } else if (action === "step") void revealStep(thread);
    else if (action === "rung") {
      const choice = RUNGS.find((item) => item.rung === control.dataset.rung);
      if (choice) void ask(thread, choice.message, choice.rung);
    } else if (action === "load") void loadModel();
    else if (action === "cancel") engine.operation?.abort();
    else if (action === "unload") void unloadModel();
    else if (action === "share") {
      const share = shareMessage(thread.lesson, PLAYGROUND_URL());
      void navigator.share({ title: share.title, text: share.text, url: share.url }).catch(() => undefined);
    }
  });
  root.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.isComposing || event.keyCode === 229)) event.preventDefault();
  });
  root.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = body.querySelector<HTMLInputElement>("input");
    const message = input?.value.trim();
    if (!input || !message || thread.busy) return;
    input.value = "";
    void ask(thread, message, thread.rung);
  });
  box.append(root);
  mounts.add(entry);
  paint(entry);
}

/** The end-of-practice recap: each missed question with its working, one step at a time. */
function review({ box, items }: Review) {
  if (items.length === 0) { box.replaceChildren(); return; }
  const cards = items.map((item, i) => {
    const rows = workedSolution(item.q, item.ans).map((line, n) => row(n, `<p><span class="kt-sr">Step ${n + 1}: </span>${esc(line)}</p>`)).join("");
    return `<details class="kt-miss"${i === 0 ? " open" : ""}><summary><span>${esc(readable(`${item.q.p} ${item.q.big ?? ""}`))}</span></summary><ol class="kt-steps" aria-label="Worked solution">${rows}</ol></details>`;
  }).join("");
  box.innerHTML = `<section class="card kt-review" aria-label="Tutor review"><header class="kt-h"><span class="kt-ico">${ICON}</span><div><h3>Go over the ones you missed</h3><p>${items.length === 1 ? "One question" : `${items.length} questions`}, worked one step at a time by the Kreationale tutor.</p></div></header>${cards}</section>`;
}

document.addEventListener("kre:question", (event) => {
  const { box, q, ctx } = (event as CustomEvent<Announcement>).detail;
  if (ctx) mount(box, q, ctx);
});
document.addEventListener("kre:result", (event) => {
  const { q, ok, ans } = (event as CustomEvent<Announcement>).detail;
  const thread = threads.get(q);
  if (!thread) return;
  thread.closed = true;
  thread.result = { ok: ok === true, lines: workedSolution(q, ans ?? readable(String(q.a))) };
  paintAll();
});
document.addEventListener("kre:review", (event) => review((event as CustomEvent<Review>).detail));
for (const box of document.querySelectorAll<HTMLElement & { _kq?: Announcement }>("[data-kq]")) {
  if (box._kq?.ctx && !box.querySelector(".kt")) mount(box, box._kq.q, box._kq.ctx);
}
for (const box of document.querySelectorAll<HTMLElement & { _krev?: Review }>("[data-krev]")) {
  if (box._krev && !box.querySelector(".kt-review")) review(box._krev);
}
inspectDevice().then((profile) => { engine.profile = profile; }, () => { engine.probeFailed = true; }).finally(paintAll);
