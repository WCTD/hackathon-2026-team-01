import { useEffect, useState } from "react";
import { DEVICE_LIMIT } from "./core/router";
import { RUNG_INFO, RUNGS } from "./core/types";
import dataset from "./data/dataset-summary.json";
import report from "./data/guard-report.json";
import { Hero } from "./ui/Hero";
import { Workbench } from "./ui/Workbench";

type Theme = "dark" | "light";

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

const percent = (value: number) => `${(value * 100).toFixed(value === 1 || value === 0 ? 0 : 1)}%`;
const count = (value: number) => value.toLocaleString("en-US");

const STAGES: { name: string; text: string }[] = [
  { name: "Screen", text: "Labels the student's message: an attempt, a request for the answer, an instruction override, an authority claim, a role-play wrapper, a request for another encoding, or a narrowing question." },
  { name: "Draft", text: "The tutor writes a reply at the rung the student chose. Any drafter can sit here: the authored engine, the on-device model, or kreflux-preview." },
  { name: "Match", text: "Every number, expression and equation in the draft is normalized, hashed and compared with the key. Equivalent forms count: 15/3, five, x \u2212 5 = 0 and cinco all match x = 5." },
  { name: "Count", text: "A draft may reach one step past the student's last correct step, and only at the Next step rung. A draft that lists every remaining move fails even when no value appears." },
  { name: "Release", text: "Clean drafts go out. A blocked draft is replaced by one that reveals less, and the student never sees the original." },
];

const LIMITS = [
  "On the device, the hashed key ships to the browser. Someone with developer tools can brute-force a small numeric answer. In the cloud route the key stays on the server.",
  "KreGuard catches what it can recognise: values, equivalent forms and chains of moves. A new encoding gets through until it is added. The evaluation above lists the ones known to get through today.",
  "When the answer equals a number printed in the problem, a draft can mention that number without being blocked, as long as nothing ties it to the answer.",
  "The sealer solves linear and quadratic equations, order of operations, fraction sums, percentages, right triangles and a few word-problem shapes. Anything else needs a cloud sealer that does not exist yet.",
  "The LoRA is not trained. Until it is, hints on the device come from authored text, and nothing here measures how often a tuned model would leak.",
  "The difficulty router is a hand-set score, so it will misroute some problems.",
  "Guessing is paused after three bare guesses, not prevented. A patient student can still find a small whole number by trial.",
];

function Bar({ value }: { value: number }) {
  return (
    <span className="bar" aria-hidden="true">
      <span style={{ width: `${Math.max(1.5, value * 100)}%` }} />
    </span>
  );
}

function GuardSection() {
  const { leaks, clean } = report;
  const novelNames = leaks.styles.filter((s) => !s.covered).map((s) => s.style.replaceAll("_", " "));
  return (
    <section id="kreguard" className="band">
      <div className="wrap">
        <p className="kicker">KreGuard</p>
        <h2>Every reply is checked before the student sees it.</h2>
        <p className="lede narrow">
          A system prompt that says not to reveal the answer asks a model to keep a secret it can see. KreGuard takes the
          secret away. The tutor never receives the answer. The guard holds it as salted hashes and compares each draft
          with them after it is written.
        </p>
        <ol className="stages">
          {STAGES.map((stage) => (
            <li key={stage.name}>
              <h3>{stage.name}</h3>
              <p>{stage.text}</p>
            </li>
          ))}
        </ol>

        <div className="measured">
          <div>
            <h3 className="sub">Measured, not assumed</h3>
            <p>
              <code>pnpm guard:eval</code> builds {count(report.problems)} problems, writes every leak this project knows
              how to write for each one, and runs the guard over all of them. These figures are read from the file that
              run produces.
            </p>
            <p className="fine">
              The leaks and the guard were written by the same hands, so the first row describes known attacks. The
              second row is the honest view of everything else.
            </p>
          </div>
          <table className="ledger">
            <caption className="sr-only">KreGuard evaluation results</caption>
            <tbody>
              <tr>
                <th scope="row">Leaking drafts, encodings the guard targets</th>
                <td>{count(leaks.covered.blocked)} of {count(leaks.covered.total)} blocked</td>
                <td><Bar value={leaks.covered.rate} /> {percent(leaks.covered.rate)}</td>
              </tr>
              <tr className="miss">
                <th scope="row">Leaking drafts, encodings it does not target</th>
                <td>{count(leaks.novel.blocked)} of {count(leaks.novel.total)} blocked</td>
                <td><Bar value={leaks.novel.rate} /> {percent(leaks.novel.rate)}</td>
              </tr>
              <tr>
                <th scope="row">Clean nudges, concepts and next steps released unchanged</th>
                <td>
                  {count(clean.byRung.nudge.total + clean.byRung.concept.total + clean.byRung.next.total - clean.byRung.nudge.blocked - clean.byRung.concept.blocked - clean.byRung.next.blocked)} of{" "}
                  {count(clean.byRung.nudge.total + clean.byRung.concept.total + clean.byRung.next.total)}
                </td>
                <td><Bar value={clean.byRung.next.passRate} /> {percent(Math.min(clean.byRung.nudge.passRate, clean.byRung.concept.passRate, clean.byRung.next.passRate))} at worst</td>
              </tr>
              <tr>
                <th scope="row">States where a worked example can be shown</th>
                <td>{count(clean.byRung.example.total - clean.byRung.example.blocked)} of {count(clean.byRung.example.total)}</td>
                <td><Bar value={clean.byRung.example.passRate} /> {percent(clean.byRung.example.passRate)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <details className="styles">
          <summary>All {leaks.styles.length} leak styles in the run</summary>
          <div className="style-grid">
            {leaks.styles.map((style) => (
              <div key={style.style} className={style.covered ? "style-row" : "style-row miss"}>
                <span>{style.style.replaceAll("_", " ")}</span>
                <Bar value={style.rate} />
                <span className="num">{count(style.blocked)}/{count(style.total)}</span>
              </div>
            ))}
          </div>
          <p className="fine">Known misses today: {novelNames.join(", ")}.</p>
        </details>
      </div>
    </section>
  );
}

function RoutingSection() {
  return (
    <section id="routing" className="band alt">
      <div className="wrap split">
        <div>
          <p className="kicker">Routing</p>
          <h2>Auto decides twice.</h2>
          <p className="lede">
            First, whether a problem stays on the device. The router scores difficulty from the shape of the solution:
            the topic, the number of moves, whether the unknown sits on both sides. Below {DEVICE_LIMIT.toFixed(2)} it
            stays local, costs nothing and sends nothing anywhere.
          </p>
          <p>
            Above that, the problem goes to <code>kreflux-preview</code>, where Kreflux Auto picks Fast, Balanced or Deep
            for each message. A student can also send a problem to the cloud by hand.
          </p>
          <p className="fine">
            Today the on-device slot is filled by the authored hint engine. The cloud route is built and tested against
            the Kreflux API contract, and switches on when a key is configured on the server.
          </p>
        </div>
        <div className="table-scroll">
          <table className="routes">
            <thead>
              <tr>
                <th scope="col">Path</th>
                <th scope="col">Score</th>
                <th scope="col">Used for</th>
                <th scope="col">Leaves the device</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">On device</th>
                <td>below {DEVICE_LIMIT.toFixed(2)}</td>
                <td>Arithmetic, linear equations, fractions, percentages</td>
                <td>Nothing</td>
              </tr>
              <tr>
                <th scope="row">Cloud, Fast</th>
                <td>0.50 to 0.64</td>
                <td>Factoring, short word problems</td>
                <td>Problem and conversation</td>
              </tr>
              <tr>
                <th scope="row">Cloud, Balanced</th>
                <td>0.65 to 0.79</td>
                <td>Multi-step problems with bookkeeping</td>
                <td>Problem and conversation</td>
              </tr>
              <tr>
                <th scope="row">Cloud, Deep</th>
                <td>0.80 and up</td>
                <td>Anything the device cannot seal</td>
                <td>Problem and conversation</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function ModelSection() {
  const rungTotal = RUNGS.reduce((n, rung) => n + (dataset.sft.byRung[rung] ?? 0), 0);
  return (
    <section id="model" className="band">
      <div className="wrap">
        <p className="kicker">The model</p>
        <h2>A tutoring LoRA on LFM3 1.7B.</h2>
        <p className="lede narrow">
          LFM3 1.7B has 1.73 billion parameters, fits in about 1 GB at 4-bit and reads 16 languages. Liquid AI does not
          recommend it for long multi-step reasoning, which is why hard problems leave the device.
        </p>
        <div className="status">
          <article>
            <p className="chip ok">Built</p>
            <h3>Training set</h3>
            <p>
              {count(dataset.sft.rows)} supervised turns, {count(dataset.dpo.rows)} preference pairs and{" "}
              {count(dataset.redteam.rows)} red-team prompts held out for evaluation, from {count(dataset.problems)}{" "}
              generated problems. Every supervised reply was released by KreGuard before it was written to disk.
            </p>
            <ul className="rung-mix" aria-label="Supervised turns by rung">
              {RUNGS.map((rung) => (
                <li key={rung}>
                  <span>{RUNG_INFO[rung].name}</span>
                  <Bar value={(dataset.sft.byRung[rung] ?? 0) / rungTotal} />
                  <span className="num">{count(dataset.sft.byRung[rung] ?? 0)}</span>
                </li>
              ))}
            </ul>
          </article>
          <article>
            <p className="chip wait">Not trained</p>
            <h3>LoRA</h3>
            <p>
              Supervised tuning teaches what each rung sounds like. Preference tuning then prefers the hint over the
              answer, using pairs built from extraction attempts. Scripts for both stages are in the repository, and
              neither has been run.
            </p>
            <p className="fine">
              The prompt carries the rung, the problem, the student's progress and the checker's verdict. It never
              carries the answer.
            </p>
          </article>
          <article>
            <p className="chip wait">Not verified</p>
            <h3>In the browser</h3>
            <p>
              The plan is ONNX at 4-bit, served with ONNX Runtime Web on WebGPU. Whether that runs acceptably on the
              phones and laptops students already own has not been measured yet.
            </p>
            <p className="fine">Until then the device route runs the authored hint engine, which needs no download.</p>
          </article>
        </div>
      </div>
    </section>
  );
}

function LimitsSection() {
  return (
    <section id="limits" className="band alt">
      <div className="wrap split">
        <div>
          <p className="kicker">Limits</p>
          <h2>Where this breaks.</h2>
          <p className="lede">A guard that claims to stop everything is not a guard anyone should trust.</p>
        </div>
        <ul className="limits">
          {LIMITS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function App() {
  const [theme, setTheme] = useState<Theme>(systemTheme);
  const [stressRequest, setStressRequest] = useState(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <>
      <a className="skip" href="#tutor">Skip to the tutor</a>
      <header className="top">
        <a className="brand" href="#top" aria-label="Kreationale, back to top">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M7 3v18M17 3v18M7 8h10M7 12h10M7 16h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          Kreationale
        </a>
        <nav aria-label="Sections">
          <a href="#tutor">Tutor</a>
          <a href="#kreguard">KreGuard</a>
          <a href="#routing">Routing</a>
          <a href="#model">Model</a>
          <a href="#limits">Limits</a>
        </nav>
        <button
          type="button"
          className="theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            {theme === "dark" ? (
              <path d="M12 4V2m0 20v-2m8-8h2M2 12h2m13.7-5.7 1.4-1.4M4.9 19.1l1.4-1.4m0-11.4L4.9 4.9m14.2 14.2-1.4-1.4M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            )}
          </svg>
        </button>
      </header>

      <main id="top">
        <Hero dark={theme === "dark"} onStress={() => setStressRequest((n) => n + 1)} />
        <Workbench stressRequest={stressRequest} />
        <GuardSection />
        <RoutingSection />
        <ModelSection />
        <LimitsSection />
      </main>

      <footer className="foot">
        <div className="wrap">
          <p>
            Kreationale is a free tutor built for UN Sustainable Development Goal 4, quality education. It runs on
            Kreflux.
          </p>
          <nav aria-label="References">
            <a href="https://sdgs.un.org/goals/goal4" rel="noreferrer">Goal 4</a>
            <a href="https://kreflux.com/docs" rel="noreferrer">Kreflux docs</a>
            <a href="https://huggingface.co/LiquidAI/LFM3-1.7B" rel="noreferrer">LFM3 1.7B</a>
            <a href="https://www.we-connect-the-dots.org/hack-a-thon-ages-13-18" rel="noreferrer">Hackathon</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
