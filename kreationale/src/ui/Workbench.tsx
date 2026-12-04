import { useEffect, useRef, useState, type FormEvent } from "react";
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
  const [turns, setTurns] = useState<Array<{ message: string; result: TurnResult }>>([]);
  const [mode, setMode] = useState<"device" | "demo" | "auto" | "cloud">("device");
  const [dismissedStress, setDismissedStress] = useState(0);
  const [cloud, setCloud] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problemError, setProblemError] = useState("");
  const [turnError, setTurnError] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const route = routeProblem(active.session.pub);
  const selectedMode = stressRequest > dismissedStress ? "demo" : mode;
  const useCloud = cloud && (selectedMode === "cloud" || (selectedMode === "auto" && route.target === "cloud"));

  useEffect(() => {
    let live = true;
    void cloudAvailable().then((available) => { if (live) setCloud(available); });
    return () => { live = false; };
  }, []);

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
    if (!input || busy) return;
    setBusy(true);
    setTurnError("");
    try {
      const transcript = [...turns.map((turn) => turn.message), input];
      const drafter = selectedMode === "demo" ? active.demo : useCloud && transcript.length <= 60
        ? cloudDrafter(active.spec, () => transcript, () => rung, "auto", () => {})
        : undefined;
      const result = await takeTurn(active.session, input, rung, drafter);
      setTurns((previous) => [...previous, { message: input, result }]);
      if (!hint) setMessage("");
    } catch {
      setTurnError("The tutor couldn't complete this turn. Try again or select another problem.");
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
              <select id="mode" disabled={busy} value={selectedMode} onChange={({ target }) => {
                setMode(target.value as typeof mode);
                setDismissedStress(stressRequest);
              }}>
                <option value="device">On device</option>
                <option value="demo">KreGuard stress test</option>
                {cloud && <><option value="auto">Auto (may send to Kreflux)</option><option value="cloud">Kreflux cloud</option></>}
              </select>
              <p className="fine">
                {selectedMode === "demo" ? "Watch KreGuard reject simulated answers without showing their text." :
                  useCloud ? "This mode sends the problem and your messages to Kreflux. Don't include personal information." :
                    "This tutor session keeps your problem and messages on your device."}
              </p>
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
              {turns.length === 0 && <p className="fine empty">Show a step you tried or ask for a hint.</p>}
              {turns.map(({ message: student, result }, i) => {
                const blocked = result.trace.drafts.filter(({ verdict }) => !verdict.ok).length;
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
                <button className="button primary" disabled={busy || !message.trim()}>{busy ? "Checking\u2026" : "Send"}</button>
                <button type="button" className="button" disabled={busy} onClick={() => void submitTurn(true)}>Get a hint</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
