import { useEffect, useRef, useState, type FormEvent } from "react";
import useSWR from "swr";
import { DeviceTutor, useDeviceTutor } from "./DeviceTutor";
import { Icon } from "./Icon";
import { hostedAvailable, hostedTurn } from "../model/hosted";
import { BANK, problemFromText } from "../core/problems";
import { routeProblem } from "../core/router";
import { openSession, takeTurn, type TurnResult } from "../core/tutor";
import { RUNG_INFO, RUNGS, type Problem } from "../core/types";
import { chainDrafter, cloudAvailable, cloudDrafter, leakyDrafter, type ProblemSpec } from "../engines";
import type { Drafter } from "../core/tutor";
import { useTurnstile } from "../turnstile";
import { useLang } from "../i18n";

const engineLabel = (name: string) => (name === "openrouter" ? "OpenRouter" : "The on-device tutor");

function start(problem: Problem, spec: ProblemSpec) {
  return { spec, session: openSession(problem), demo: leakyDrafter(problem) };
}

type Props = { stressRequest: number; level: number; setLevel: (index: number) => void };

export function Workbench({ stressRequest, level, setLevel }: Props) {
  const { lang, t, tr } = useLang();
  const [active, setActive] = useState(() => start(BANK[0]!.build()!, { bank: BANK[0]!.id }));
  const [custom, setCustom] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const customSettings = useRef<HTMLDetailsElement>(null);
  const [message, setMessage] = useState("");
  const requested = RUNGS[level]!;
  const locked = requested === "answer" && !active.session.solved;
  const rung = locked ? "nudge" : requested;
  const [turns, setTurns] = useState<Array<{ message: string; result: TurnResult; serverBlocked: number }>>([]);
  const [mode, setMode] = useState<"device" | "hosted" | "cards" | "demo" | "auto" | "cloud">("auto");
  const [dismissedStress, setDismissedStress] = useState(0);
  const device = useDeviceTutor();
  const { data: cloud = false } = useSWR("openrouter-ready", cloudAvailable, { revalidateOnFocus: false });
  const { data: hosted = false } = useSWR("trained-tutor-ready", hostedAvailable, { revalidateOnFocus: false });
  const [busy, setBusy] = useState(false);
  const [problemError, setProblemError] = useState("");
  const [turnError, setTurnError] = useState("");
  const [notice, setNotice] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const getHint = useRef<HTMLButtonElement>(null);
  const route = routeProblem(active.session.pub);
  const requestedMode = stressRequest > dismissedStress ? "demo" : mode;
  // The models write English, so other languages use the written hints, which are translated.
  const englishOnly = lang === "en";
  const availableMode = !cloud && (requestedMode === "auto" || requestedMode === "cloud") ? "device" : requestedMode;
  const selectedMode = englishOnly || availableMode === "demo" ? availableMode : "cards";
  const useCloud = cloud && (selectedMode === "cloud" || selectedMode === "auto");
  const verification = useTurnstile(useCloud);
  const cloudFirst = selectedMode === "cloud" || (selectedMode === "auto" && (route.target === "cloud" || !device.loaded));

  const onDevice = selectedMode === "device" || selectedMode === "auto";
  const needsModel = selectedMode === "device" && !device.loaded;
  const canSend = !busy && !needsModel;
  const total = active.session.pub.steps.length;

  useEffect(() => {
    const el = log.current;
    if (!el) return;
    const showLatest = () => { el.scrollTop = el.scrollHeight; };
    showLatest();
    const observer = new ResizeObserver(showLatest);
    observer.observe(el);
    return () => observer.disconnect();
  }, [turns.length, needsModel]);

  function reset(problem: Problem, spec: ProblemSpec) {
    if (settingsOpen || "text" in spec || active.session.solved) {
      requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    }
    if (customSettings.current) customSettings.current.open = false;
    setSettingsOpen(false);
    setActive(start(problem, spec));
    setTurns([]);
    setMessage("");
    if (requested === "answer") setLevel(RUNGS.indexOf("nudge"));
    setProblemError("");
    setTurnError("");
    setNotice("");
  }

  function nextProblem() {
    const id = "bank" in active.spec ? active.spec.bank : null;
    const next = BANK[(BANK.findIndex((entry) => entry.id === id) + 1) % BANK.length]!;
    reset(next.build()!, { bank: next.id });
  }

  function submitProblem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = custom.trim();
    const problem = problemFromText(input);
    if (problem) reset(problem, { text: input });
    else setProblemError("Try a supported expression, such as 3x + 7 = 22, 1/3 + 1/4, or 15% of 80.");
  }

  async function submitTurn(action: "message" | "hint" | "card" = "message") {
    const hint = action !== "message";
    const input = hint ? "Can I have a hint?" : message.trim();
    const firstCard = action === "card" && needsModel && !device.progress;
    if (!input || busy || (!canSend && !firstCard)) return;
    if (firstCard) {
      setDismissedStress(stressRequest);
      setMode("cards");
    }
    setBusy(true);
    setTurnError("");
    setNotice("");
    try {
      const transcript = [...turns.map((turn) => turn.message), input];
      if ((selectedMode === "hosted" || useCloud) && transcript.length > 60) throw new Error("Start a new problem to continue with a hosted tutor.");
      const remote = selectedMode === "hosted" ? await hostedTurn(active.spec, transcript, rung) : null;
      let serverBlocked = remote?.blocked ?? 0;
      let quotaPaused = false;
      let unverified = false;
      const skipped: string[] = [];
      const local = selectedMode === "device" || useCloud ? device.loaded?.drafter : undefined;
      const remoteCloud = useCloud ? cloudDrafter(active.spec, () => transcript, () => rung, "auto", (meta) => { serverBlocked += meta.blockedDrafts; quotaPaused ||= meta.quotaPaused; unverified ||= meta.unverified; }, verification.getToken) : undefined;
      const engines = (cloudFirst ? [remoteCloud, local] : [local, remoteCloud]).filter((engine): engine is Drafter => Boolean(engine));
      const drafter = remote ? { name: remote.source, draft: async () => remote.reply }
        : selectedMode === "demo" ? active.demo
        : selectedMode === "cards" || engines.length === 0 ? undefined
        : chainDrafter(engines, (name) => skipped.push(name));
      const session = structuredClone(active.session);
      const result = await takeTurn(session, input, rung, drafter);
      if (skipped.length > 0) {
        const source = result.trace.released.source;
        const answered = engines.find((engine) => engine.name === source);
        const missedNames = [...new Set(skipped.filter((name) => name !== source))];
        const reasons = missedNames.map((name) => name === "openrouter" && quotaPaused ? "OpenRouter reached its free daily limit" : name === "openrouter" && unverified ? "The cloud verification check wasn't completed" : `${engineLabel(name)} didn't answer${answered ? "" : " in time"}`);
        const fallback = answered ? `${engineLabel(source).replace(/^The/, "the")} wrote this reply` : "this is an authored hint";
        const retry = quotaPaused && !local ? " Load the AI tutor to keep model replies going." : unverified && !answered ? " Complete the check above the problem and send again." : answered ? "" : " Try again in a moment.";
        setNotice(`${reasons.join(" and ").replace(/ and The/, " and the")}, so ${fallback}.${retry}`);
      }
      setActive((previous) => ({ ...previous, session }));
      setTurns((previous) => [...previous, { message: input, result, serverBlocked }]);
      if (!hint) setMessage("");
    } catch (cause) {
      setTurnError(cause instanceof Error && /^(Local generation|Start a new|The hosted)/.test(cause.message) ? cause.message : "The tutor could not complete this turn. Your progress was not changed.");
    } finally {
      setBusy(false);
      if (firstCard) requestAnimationFrame(() => getHint.current?.focus({ preventScroll: true }));
    }
  }

  return (
    <section id="tutor" className="band" tabIndex={-1} aria-labelledby="tutor-title">
      <div className="wrap">
        <header className="workbench-head">
          <h2 id="tutor-title">{t("Try a problem.")}</h2>
          <a className="button playground" href={`${import.meta.env.BASE_URL}playground/`}>{t("Practice in Math Playground")} <Icon name="diagonal" size={16} /></a>
        </header>
        <div className="workbench" data-reveal>
          <button className="settings-toggle" type="button" aria-controls="options" aria-expanded={settingsOpen} onClick={() => setSettingsOpen((open) => !open)}>
            {t(selectedMode === "demo" ? "KreGuard stress test settings" : "Problem and tutor settings")} <Icon name="down" size={18} />
          </button>
          <aside className="controls" id="options" aria-label={t("Tutor settings")}>
            <div className="field">
              <label htmlFor="practice">{t("Practice problem")}</label>
              <select id="practice" disabled={busy} value={"bank" in active.spec ? active.spec.bank : ""} onChange={({ target }) => {
                const entry = BANK.find(({ id }) => id === target.value);
                const problem = entry?.build();
                if (entry && problem) reset(problem, { bank: entry.id });
              }}>
                <option value="" disabled>{t("Custom problem")}</option>
                {BANK.map(({ id, title }) => <option value={id} key={id}>{title}</option>)}
              </select>
            </div>
            <details ref={customSettings} className="custom-settings">
              <summary>{t("Enter your own problem")}</summary>
              <form className="field" onSubmit={submitProblem}>
                <label className="sr-only" htmlFor="custom">{t("Or enter a math problem")}</label>
                <input id="custom" value={custom} maxLength={80} onChange={({ target }) => setCustom(target.value)} placeholder={t("e.g. 15% of 80")} required disabled={busy} />
                <button className="button" disabled={busy}>{t("Load problem")}</button>
                {problemError && <p role="alert">{t(problemError)}</p>}
              </form>
            </details>
            <div className="field">
              <label htmlFor="mode">{t("Tutor mode")}</label>
              <select id="mode" disabled={busy || !!device.progress} value={selectedMode} onChange={({ target }) => {
                setMode(target.value as typeof mode);
                setTurnError("");
                setDismissedStress(stressRequest);
              }}>
                {englishOnly && <option value="device">On-device tutor</option>}
                {englishOnly && hosted && <option value="hosted">Hosted trained tutor</option>}
                <option value="cards">{t("Hint cards (no model)")}</option>
                <option value="demo">{t("KreGuard stress test")}</option>
                {englishOnly && cloud && <><option value="auto">Auto: on-device and OpenRouter</option><option value="cloud">OpenRouter cloud</option></>}
              </select>
              <p className="fine">
                {selectedMode === "demo" ? t("Watch KreGuard reject simulated answers without showing their text.") :
                  !englishOnly ? t("The AI models reply in English only, so this language uses the written hints.") :
                  selectedMode === "hosted" ? "Sending a turn shares this problem and its conversation with the hosted Kreationale adapter. No model download." :
                  selectedMode === "auto" ? "Uses the on-device tutor when it's loaded and suits the problem, and OpenRouter's free models otherwise. Each covers for the other if one fails. Cloud turns send the problem and your messages to OpenRouter, so don't include personal information." :
                  selectedMode === "cloud" ? "Sends the problem and your messages to OpenRouter's free models. If they don't answer, a loaded on-device tutor or an authored hint takes over. Don't include personal information." :
                  selectedMode === "cards" ? "Authored hints run without a model or a download." : "Your work stays on this device. KreGuard checks each draft before it appears. If the model doesn't answer, you get an authored hint."}
              </p>
              {onDevice && <DeviceTutor model={device} busy={busy} hosted={hosted} />}
            </div>
          </aside>
          <div className="tutor">
            <div className="problem">
              {useCloud && (
                <div className="tutor-verification" role="group" aria-label="Cloud tutor verification">
                  <div ref={verification.container} />
                  {verification.state === "interactive" && <p className="fine" role="status">Tick the box to send turns to OpenRouter. It confirms a person is asking.</p>}
                  {verification.state === "error" && <p className="fine" role="status">{"Cloudflare's check didn't load, so turns use the on-device tutor or authored hints. It retries on your next turn."}</p>}
                </div>
              )}
              <h3 tabIndex={-1} ref={heading}>{tr(active.session.pub.statement)}</h3>
              <p className="status-line">
                <span className="step-count">
                  <progress aria-label={t("Steps checked")} max={total} value={active.session.done} />
                  {active.session.done} {t("of")} {total} {t(total === 1 ? "step checked" : "steps checked")}
                </span>
                <span className={active.session.solved ? "chip ok" : "chip seal"} role="status">
                  <Icon name={active.session.solved ? "open" : "lock"} size={15} />{t(active.session.solved ? "Solved" : "Answer sealed")}
                </span>
                {active.session.solved && (
                  <button className="text-action" type="button" onClick={nextProblem} disabled={busy}>
                    {t(selectedMode === "demo" ? "Test a new problem" : "Next problem")} <Icon name="forward" size={16} />
                  </button>
                )}
              </p>
            </div>
            <div className="turns" ref={log} role="log" aria-label={t("Tutor conversation")} aria-live="polite" aria-busy={busy}>
              {turns.length === 0 && !needsModel && (
                <div className="empty">
                  <p>{t(selectedMode === "demo" ? "Ask for a hint to see how many simulated drafts KreGuard blocks." : "Show a step you tried or ask for a hint.")}</p>
                </div>
              )}
              {turns.map(({ message: student, result, serverBlocked }, i) => {
                const blocked = serverBlocked + result.trace.drafts.filter(({ verdict }) => !verdict.ok).length;
                return (
                  <article className="turn" key={i}>
                    <p className="bubble you"><span className="sr-only">{t("You: ")}</span>{student === "Can I have a hint?" ? t(student) : student}</p>
                    <p className="bubble reply"><span className="sr-only">Kreationale: </span>{tr(result.reply)}</p>
                    <p className="fine trace">
                      <span>{t(result.trace.released.source)}</span><span>{t(RUNG_INFO[result.trace.released.rung].name)}</span>
                      {blocked > 0 && <span className="chip hit">{blocked} {t(blocked === 1 ? "draft blocked" : "drafts blocked")}</span>}
                    </p>
                  </article>
                );
              })}
              {needsModel && (
                <div className="empty">
                  <p>{device.progress ? device.progress.stage : "Load the AI tutor in settings or start with a download-free hint card."}</p>
                  {!device.progress && <button className="button" type="button" disabled={busy} onClick={() => void submitTurn("card")}>
                    Get a hint card <Icon name="forward" size={17} />
                  </button>}
                </div>
              )}
            </div>
            <form className="composer" onSubmit={(event) => { event.preventDefault(); void submitTurn(); }}>
              <fieldset className="levels" disabled={busy} aria-describedby="rung-note">
                <legend>{t("Hint level")}</legend>
                <div className="segments">
                  {RUNGS.map((option, index) => (
                    <label key={option} className="segment">
                      <input type="radio" name="rung" value={option} checked={rung === option} disabled={option === "answer" && !active.session.solved} onChange={() => setLevel(index)} />
                      <span>{option === "answer" && <Icon name={active.session.solved ? "open" : "lock"} size={15} />}{t(RUNG_INFO[option].name)}</span>
                    </label>
                  ))}
                </div>
                <p id="rung-note" className="fine">{t(locked ? "Answer is locked until you solve the problem. Start with a nudge." : RUNG_INFO[rung].blurb)}</p>
              </fieldset>
              <div className="field">
                <label htmlFor="message">{t("Your work or question")}</label>
                <textarea id="message" value={message} maxLength={600} onChange={({ target }) => setMessage(target.value)} readOnly={busy} rows={2}
                  placeholder={t("Show your work or describe where you got stuck.")}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
                    if (!canSend || !message.trim() || matchMedia("(pointer: coarse)").matches) return;
                    event.preventDefault();
                    void submitTurn();
                  }} />
              </div>
              {turnError && <p role="alert">{t(turnError)}</p>}
              {notice && <p className="fine" role="status">{notice}</p>}
              <div className="actions">
                <button className="button primary" disabled={!canSend || !message.trim()}>{t(busy ? "Checking\u2026" : "Send")}<Icon name="send" size={17} /></button>
                <button ref={getHint} type="button" className="button" disabled={!canSend} onClick={() => void submitTurn("hint")}>{t("Get a hint")}</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
