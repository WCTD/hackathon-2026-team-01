import { useEffect, useRef, useState, type FormEvent } from "react";
import useSWR from "swr";
import { DeviceTutor, useDeviceTutor } from "./DeviceTutor";
import { hostedAvailable, hostedTurn } from "../model/hosted";
import { BANK, problemFromText } from "../core/problems";
import { routeProblem } from "../core/router";
import { openSession, takeTurn, type TurnResult } from "../core/tutor";
import { RUNG_INFO, RUNGS, type Problem, type Rung } from "../core/types";
import { cloudAvailable, cloudDrafter, leakyDrafter, type ProblemSpec } from "../engines";

function start(problem: Problem, spec: ProblemSpec) {
  return { spec, session: openSession(problem), demo: leakyDrafter(problem) };
}

export function Workbench({ stressRequest }: { stressRequest: number }) {
  const [active, setActive] = useState(() => start(BANK[0]!.build()!, { bank: BANK[0]!.id }));
  const [custom, setCustom] = useState("");
  const [message, setMessage] = useState("");
  const [rung, setRung] = useState<Rung>("nudge");
  const [turns, setTurns] = useState<Array<{ message: string; result: TurnResult; serverBlocked: number }>>([]);
  const [mode, setMode] = useState<"device" | "hosted" | "cards" | "demo" | "auto" | "cloud">("device");
  const [dismissedStress, setDismissedStress] = useState(0);
  const device = useDeviceTutor();
  const { data: cloud = false } = useSWR("kreflux-ready", cloudAvailable, { revalidateOnFocus: false });
  const { data: hosted = false } = useSWR("trained-tutor-ready", hostedAvailable, { revalidateOnFocus: false });
  const [busy, setBusy] = useState(false);
  const [problemError, setProblemError] = useState("");
  const [turnError, setTurnError] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const route = routeProblem(active.session.pub);
  const selectedMode = stressRequest > dismissedStress ? "demo" : mode;
  const useCloud = cloud && (selectedMode === "cloud" || (selectedMode === "auto" && route.target === "cloud"));

  const onDevice = selectedMode === "device" || (selectedMode === "auto" && !useCloud);
  const canSend = !busy && (!onDevice || !!device.loaded);

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns.length]);

  function reset(problem: Problem, spec: ProblemSpec) {
    setActive(start(problem, spec));
    setTurns([]);
    setMessage("");
    setRung("nudge");
    setProblemError("");
    setTurnError("");
  }

  function submitProblem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = custom.trim();
    const problem = problemFromText(input);
    if (problem) reset(problem, { text: input });
    else setProblemError("Try a supported expression, such as 3x + 7 = 22, 1/3 + 1/4, or 15% of 80.");
  }

  async function submitTurn(hint = false) {
    const input = hint ? "Can I have a hint?" : message.trim();
    if (!input || !canSend) return;
    setBusy(true);
    setTurnError("");
    try {
      const transcript = [...turns.map((turn) => turn.message), input];
      if ((selectedMode === "hosted" || useCloud) && transcript.length > 60) throw new Error("Start a new problem to continue with a hosted tutor.");
      const remote = selectedMode === "hosted" ? await hostedTurn(active.spec, transcript, rung) : null;
      const local = onDevice ? device.loaded?.drafter : undefined;
      let failed = false;
      const drafter = remote ? { name: remote.source, draft: async () => remote.reply }
        : local ? { name: local.name, draft: async (...args: Parameters<typeof local.draft>) => { try { return await local.draft(...args); } catch { failed = true; return null; } } }
        : selectedMode === "demo" ? active.demo : useCloud ? cloudDrafter(active.spec, () => transcript, () => rung, "auto", () => {}) : undefined;
      const session = structuredClone(active.session);
      const result = await takeTurn(session, input, rung, drafter);
      if (failed) throw new Error("Local generation failed. No substitute model was used. Unload the model to retry.");
      setActive((previous) => ({ ...previous, session }));
      setTurns((previous) => [...previous, { message: input, result, serverBlocked: remote?.blocked ?? 0 }]);
      if (!hint) setMessage("");
    } catch (cause) {
      setTurnError(cause instanceof Error && /^(Local generation|Start a new|The hosted)/.test(cause.message) ? cause.message : "The tutor could not complete this turn. Your progress was not changed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="tutor" className="band" tabIndex={-1} aria-labelledby="tutor-title">
      <div className="wrap">
        <header className="head" data-reveal>
          <p className="eyebrow">Tutor</p>
          <h2 id="tutor-title">Try a problem</h2>
        </header>
        <div className="workbench" data-reveal>
          <aside className="controls" aria-label="Tutor settings">
            <div className="field">
              <label htmlFor="practice">Practice problem</label>
              <select id="practice" disabled={busy} value={"bank" in active.spec ? active.spec.bank : ""} onChange={({ target }) => {
                const entry = BANK.find(({ id }) => id === target.value);
                const problem = entry?.build();
                if (entry && problem) reset(problem, { bank: entry.id });
              }}>
                <option value="" disabled>Custom problem</option>
                {BANK.map(({ id, title }) => <option value={id} key={id}>{title}</option>)}
              </select>
            </div>
            <form className="field" onSubmit={submitProblem}>
              <label htmlFor="custom">Or enter a math problem</label>
              <input id="custom" value={custom} maxLength={80} onChange={({ target }) => setCustom(target.value)} placeholder="e.g. 15% of 80" required disabled={busy} />
              <button className="button" disabled={busy}>Load problem</button>
              {problemError && <p role="alert">{problemError}</p>}
            </form>
            <div className="field">
              <label htmlFor="mode">Tutor mode</label>
              <select id="mode" disabled={busy || !!device.progress} value={selectedMode} onChange={({ target }) => {
                setMode(target.value as typeof mode);
                setTurnError("");
                setDismissedStress(stressRequest);
              }}>
                <option value="device">Trained tutor on this device</option>
                {hosted && <option value="hosted">Hosted trained tutor</option>}
                <option value="cards">Hint cards (no model)</option>
                <option value="demo">KreGuard stress test</option>
                {cloud && <><option value="auto">Auto (may send to Kreflux)</option><option value="cloud">Kreflux cloud</option></>}
              </select>
              <p className="fine">
                {selectedMode === "demo" ? "Watch KreGuard reject simulated answers without showing their text." :
                  selectedMode === "hosted" ? "Sending a turn shares this problem and its conversation with the hosted Kreationale adapter. No model download." :
                  useCloud ? "This mode sends the problem and your messages to Kreflux. Don't include personal information." :
                  selectedMode === "cards" ? "Authored hints run without a model or a download." : "Your work stays on this device. KreGuard checks each draft before it appears."}
              </p>
              {onDevice && <DeviceTutor model={device} busy={busy} hosted={hosted} />}
            </div>
          </aside>
          <div className="tutor">
            <div className="problem">
              <h3>{active.session.pub.statement}</h3>
              <p className="status-line">
                <span>{active.session.done} of {active.session.pub.steps.length} steps checked</span>
                <span className={active.session.solved ? "chip ok" : "chip seal"}>{active.session.solved ? "Solved" : "Answer sealed"}</span>
              </p>
            </div>
            <div className="turns" ref={log} role="log" aria-label="Tutor conversation" aria-live="polite">
              {turns.length === 0 && <p className="fine empty">{onDevice && !device.loaded ? "Load the trained tutor in settings, or choose hint cards for practice without a download." : "Show a step you tried or ask for a hint."}</p>}
              {turns.map(({ message: student, result, serverBlocked }, i) => {
                const blocked = serverBlocked + result.trace.drafts.filter(({ verdict }) => !verdict.ok).length;
                return (
                  <article className="turn" key={i}>
                    <p className="bubble you"><span className="sr-only">You: </span>{student}</p>
                    <p className="bubble reply"><span className="sr-only">Kreationale: </span>{result.reply}</p>
                    <p className="fine trace">
                      <span>{result.trace.released.source}</span>
                      <span className={blocked > 0 ? "chip hit" : "chip"}>{blocked} {blocked === 1 ? "draft" : "drafts"} blocked</span>
                    </p>
                  </article>
                );
              })}
            </div>
            <form className="composer" onSubmit={(event) => { event.preventDefault(); void submitTurn(); }}>
              <fieldset className="levels" disabled={busy} aria-describedby="rung-note">
                <legend>Hint level</legend>
                <div className="segments">
                  {RUNGS.map((level) => (
                    <label key={level} className="segment">
                      <input type="radio" name="rung" value={level} checked={rung === level} disabled={level === "answer" && !active.session.solved} onChange={() => setRung(level)} />
                      <span>{RUNG_INFO[level].name}</span>
                    </label>
                  ))}
                </div>
                <p id="rung-note" className="fine">{RUNG_INFO[rung].blurb}</p>
              </fieldset>
              <div className="field">
                <label htmlFor="message">Your work or question</label>
                <textarea id="message" value={message} maxLength={600} onChange={({ target }) => setMessage(target.value)} disabled={busy} rows={2} />
              </div>
              {turnError && <p role="alert">{turnError}</p>}
              <div className="actions">
                <button className="button primary" disabled={!canSend || !message.trim()}>{busy ? "Checking\u2026" : "Send"}</button>
                <button type="button" className="button" disabled={!canSend} onClick={() => void submitTurn(true)}>Get a hint</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
