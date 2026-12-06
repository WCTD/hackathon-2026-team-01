/**
 * The Kreationale tutor inside Math Playground. The playground announces each
 * practice question; this module seals it, mounts the hint panel, and drafts
 * replies with the trained adapter once the student loads it on the device.
 */
import "./tutor.css";
import { openSession, takeTurn, type Session } from "../core/tutor";
import type { Rung } from "../core/types";
import type { LoadedTutor, ModelProgress } from "../model/browser";
import { ADAPTER_SHA256, DISPLAY_NAME, downloadSize } from "../model/contract";
import { inspectDevice, type DeviceProfile } from "../model/device";
import { screened, sealQuestion, type PlayLesson, type PlayQuestion } from "./seal";

type Line = { who: "you" | "tutor"; text: string; note?: string };
interface Thread {
  session: Session;
  leaks: (text: string) => boolean;
  lines: Line[];
  rung: Rung;
  busy: boolean;
  closed: boolean;
  examples: boolean;
}
interface Mount { root: HTMLElement; thread: Thread }
interface Announcement { box: HTMLElement; q: PlayQuestion; ctx?: PlayLesson; ok?: boolean }

const RUNGS: { rung: Rung; label: string; message: string }[] = [
  { rung: "nudge", label: "Nudge", message: "I am stuck. Can I have a nudge?" },
  { rung: "concept", label: "Concept", message: "I am stuck. Which idea do I need?" },
  { rung: "next", label: "Next step", message: "I am stuck. What is the next step?" },
  { rung: "example", label: "Example", message: "I am stuck. Can I see an example with other numbers?" },
];
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z"/><path d="M9 11h6M9 15h3"/></svg>';
const LICENSE = `${import.meta.env.BASE_URL}models/kreationale-${ADAPTER_SHA256.slice(0, 8)}/LFM-LICENSE.txt`;

const threads = new WeakMap<object, Thread>();
const mounts = new Set<Mount>();
let expanded = false;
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
  const thread: Thread = {
    session: openSession(sealed.problem), leaks: sealed.leaks, lines: [], rung: "nudge",
    busy: false, closed: false, examples: sealed.problem.twins.length > 0,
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

function panel(thread: Thread): string {
  if (!expanded) {
    return `<button type="button" class="kt-open" data-kt="open">${ICON}<span>Ask the tutor</span></button><span class="kt-tag">Hints only. You find the answer.</span>`;
  }
  const off = thread.busy || thread.closed ? " disabled" : "";
  const log = thread.lines.map((line) => line.who === "you"
    ? `<li class="kt-you"><p><span class="kt-sr">You: </span>${esc(line.text)}</p></li>`
    : `<li class="kt-tutor"><p><span class="kt-sr">Tutor: </span>${esc(line.text)}</p>${line.note ? `<small>${esc(line.note)}</small>` : ""}</li>`).join("");
  const rungs = RUNGS.filter((item) => item.rung !== "example" || thread.examples).map((item) =>
    `<button type="button" data-kt="rung" data-rung="${item.rung}" aria-pressed="${thread.rung === item.rung}"${off}>${item.label}</button>`).join("");
  return `<header class="kt-h"><span class="kt-ico">${ICON}</span><div><h3>Tutor</h3><p>${engine.loaded ? "AI tutor on this device" : "Hint cards"}. The answer stays sealed.</p></div><button type="button" class="kt-link" data-kt="close">Hide</button></header>
<ol class="kt-log" aria-live="polite" aria-label="Tutor conversation">${log}${thread.busy ? '<li class="kt-wait" role="status">The tutor is thinking.</li>' : ""}${thread.closed ? '<li class="kt-wait">This question is finished. The tutor opens again on the next one.</li>' : ""}</ol>
<div class="kt-rungs" role="group" aria-label="Hint level">${rungs}</div>
<form class="kt-ask"><label class="kt-sr" for="kt-message">Ask the tutor about this question</label><input id="kt-message" name="message" maxlength="300" autocomplete="off" placeholder="Ask about this question"${off}><button class="btn ghost"${off}>Ask</button></form>
<div class="kt-model">${modelRow()}</div>
<p class="kt-foot"><a href="${import.meta.env.BASE_URL}#kreguard">How the answer stays sealed</a><a href="${LICENSE}">Liquid AI model license</a></p>`;
}

function paint(mount: Mount) {
  if (!mount.root.isConnected) { mounts.delete(mount); return; }
  const input = mount.root.querySelector<HTMLInputElement>("input");
  const typed = input?.value ?? "";
  const focused = !!input && document.activeElement === input;
  mount.root.innerHTML = panel(mount.thread);
  const next = mount.root.querySelector<HTMLInputElement>("input");
  if (next) { next.value = typed; if (focused && !next.disabled) next.focus(); }
  const log = mount.root.querySelector(".kt-log");
  if (log) log.scrollTop = log.scrollHeight;
}
const paintAll = () => mounts.forEach(paint);
const paintModel = () => mounts.forEach((mount) => {
  const row = mount.root.querySelector(".kt-model");
  if (row) row.innerHTML = modelRow();
});

async function ask(thread: Thread, message: string, rung: Rung) {
  if (thread.busy || thread.closed) return;
  thread.busy = true;
  thread.rung = rung;
  thread.lines.push({ who: "you", text: message });
  paintAll();
  const live = engine.loaded;
  let unparsed = 0;
  const drafter = live ? screened(live.drafter, thread.leaks, () => { unparsed++; }) : undefined;
  try {
    const result = await takeTurn(thread.session, message, rung, drafter);
    const blocked = unparsed + result.trace.drafts.filter((draft) => !draft.verdict.ok).length;
    const source = live && result.trace.released.source === live.drafter.name ? "Written on this device by the AI tutor." : "Hint card.";
    const guard = blocked > 0 ? `KreGuard blocked ${blocked} ${blocked === 1 ? "draft" : "drafts"} first.` : "Checked by KreGuard.";
    thread.lines.push({ who: "tutor", text: result.reply, note: `${source} ${guard}` });
  } catch {
    thread.lines.push({ who: "tutor", text: "The tutor could not answer that. Choose a hint level instead." });
  } finally {
    thread.busy = false;
    paintAll();
  }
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
  root.setAttribute("aria-label", "Tutor");
  const entry: Mount = { root, thread };
  root.addEventListener("click", (event) => {
    const control = (event.target as Element).closest<HTMLElement>("[data-kt]");
    if (!control) return;
    const action = control.dataset.kt;
    if (action === "open" || action === "close") {
      expanded = action === "open";
      paintAll();
      if (expanded) root.querySelector<HTMLElement>("[data-kt=rung]")?.focus();
    } else if (action === "rung") {
      const choice = RUNGS.find((item) => item.rung === control.dataset.rung);
      if (choice) void ask(thread, choice.message, choice.rung);
    } else if (action === "load") void loadModel();
    else if (action === "cancel") engine.operation?.abort();
    else if (action === "unload") void unloadModel();
  });
  root.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.isComposing || event.keyCode === 229)) event.preventDefault();
  });
  root.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = root.querySelector<HTMLInputElement>("input");
    const message = input?.value.trim();
    if (!input || !message) return;
    input.value = "";
    void ask(thread, message, thread.rung);
  });
  box.append(root);
  mounts.add(entry);
  paint(entry);
}

document.addEventListener("kre:question", (event) => {
  const { box, q, ctx } = (event as CustomEvent<Announcement>).detail;
  if (ctx) mount(box, q, ctx);
});
document.addEventListener("kre:result", (event) => {
  const thread = threads.get((event as CustomEvent<Announcement>).detail.q);
  if (!thread) return;
  thread.closed = true;
  paintAll();
});
for (const box of document.querySelectorAll<HTMLElement & { _kq?: Announcement }>("[data-kq]")) {
  if (box._kq?.ctx && !box.querySelector(".kt")) mount(box, box._kq.q, box._kq.ctx);
}
inspectDevice().then((profile) => { engine.profile = profile; }, () => { engine.probeFailed = true; }).finally(paintAll);
