import { useEffect, useState, type FormEvent } from "react";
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
  const route = routeProblem(active.session.pub);
  const selectedMode = stressRequest > dismissedStress ? "demo" : mode;
  const useCloud = cloud && (selectedMode === "cloud" || (selectedMode === "auto" && route.target === "cloud"));

  useEffect(() => {
    let live = true;
    void cloudAvailable().then((available) => { if (live) setCloud(available); });
    return () => { live = false; };
  }, []);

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
    <section id="tutor" className="band alt" tabIndex={-1} aria-labelledby="tutor-title">
      <div className="wrap">
        <p className="kicker">Tutor</p>
        <h2 id="tutor-title">Try a problem</h2>
        <div className="workbench">
          <aside className="panel controls" aria-label="Tutor settings">
            <label htmlFor="practice">Practice problem</label>
            <select id="practice" disabled={busy} value={"bank" in active.spec ? active.spec.bank : ""} onChange={({ target }) => {
              const entry = BANK.find(({ id }) => id === target.value);
              const problem = entry?.build();
              if (entry && problem) reset(problem, { bank: entry.id });
            }}>
              <option value="" disabled>Custom problem</option>
              {BANK.map(({ id, title }) => <option value={id} key={id}>{title}</option>)}
            </select>
            <form onSubmit={submitProblem}>
              <label htmlFor="custom">Or enter a math problem</label>
              <input id="custom" value={custom} maxLength={80} onChange={({ target }) => setCustom(target.value)} placeholder="e.g. 15% of 80" required disabled={busy} />
              <button disabled={busy}>Load problem</button>
              {problemError && <p role="alert">{problemError}</p>}
            </form>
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
          </aside>
          <div className="panel tutor">
            <h3>{active.session.pub.statement}</h3>
            <p className="fine">{active.session.done} of {active.session.pub.steps.length} steps checked · {active.session.solved ? "Solved" : "Answer sealed"}</p>
            <div className="turns" role="log" aria-label="Tutor conversation" aria-live="polite">
              {turns.length === 0 && <p className="fine">Show a step you tried or ask for a hint.</p>}
              {turns.map(({ message: student, result }, i) => (
                <article className="turn" key={i}>
                  <p><strong>You:</strong> {student}</p>
                  <p className="reply"><strong>Kreationale:</strong> {result.reply}</p>
                  <p className="fine">{result.trace.released.source} · {result.trace.drafts.filter(({ verdict }) => !verdict.ok).length} drafts blocked</p>
                </article>
              ))}
            </div>
            <form onSubmit={(event) => { event.preventDefault(); void submitTurn(); }}>
              <label htmlFor="rung">Hint level</label>
              <select id="rung" value={rung} disabled={busy} onChange={({ target }) => setRung(target.value as Rung)} aria-describedby="rung-note">
                {RUNGS.map((level) => <option key={level} value={level} disabled={level === "answer" && !active.session.solved}>{RUNG_INFO[level].name}</option>)}
              </select>
              <p id="rung-note" className="fine">{RUNG_INFO[rung].blurb}</p>
              <label htmlFor="message">Your work or question</label>
              <textarea id="message" value={message} maxLength={600} onChange={({ target }) => setMessage(target.value)} disabled={busy} rows={2} />
              {turnError && <p role="alert">{turnError}</p>}
              <div className="actions">
                <button className="primary" disabled={busy || !message.trim()}>{busy ? "Checking…" : "Send"}</button>
                <button type="button" disabled={busy} onClick={() => void submitTurn(true)}>Get a hint</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
