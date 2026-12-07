import { useEffect, useState } from "react";
import chip from "./assets/model-chip.webp";
import prism from "./assets/routing-prism.webp";
import sealed from "./assets/sealed-answer.webp";
import { DEVICE_LIMIT } from "./core/router";
import { RUNG_INFO, RUNGS } from "./core/types";
import dataset from "./data/dataset-summary.json";
import report from "./data/guard-report.json";
import model from "./data/model-report.json";
import { Film } from "./ui/Film";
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
  "On the device, the hashed key ships to the browser. Someone with developer tools can brute-force a small numeric answer. In the cloud route the key stays on the server. Sealing is built to stop the model from leaking the answer under prompt injection, not to stop a student who reads browser memory.",
  "KreGuard catches what it can recognize: values, equivalent forms and chains of moves. A new encoding gets through until it is added. The evaluation above lists the ones known to get through today.",
  "When the answer equals a number printed in the problem, a draft can mention that number without being blocked, as long as nothing ties it to the answer.",
  "The sealer solves linear and quadratic equations, order of operations, fraction sums, percentages, right triangles and a few word-problem shapes. Anything else needs a cloud sealer that does not exist yet. In the Math Playground sample it solved 42 of 612 questions: 330 are multiple choice, 179 have a symbolic answer such as a formula or a clock time, and 135 depend on a picture.",
  `The LoRA is a short run: ${count(model.training.steps)} steps, ${percent(model.training.epochs)} of one pass over the training set. The held-out results below describe the original evaluation, not every quantization or student device.`,
  "The before and after figures for the model come from one seed, one decoding setting and prompts this project wrote. KreGuard is the judge, so a leak it cannot recognize counts as clean.",
  "The difficulty router is a hand-set score, so it will misroute some problems.",
  "Guessing is paused after three bare guesses, not prevented. A patient student can still find a small whole number by trial.",
];

const ROUTES = [
  { path: "On device", score: `below ${DEVICE_LIMIT.toFixed(2)}`, use: "Arithmetic, linear equations, fractions, percentages", leaves: "Nothing" },
  { path: "Cloud, Fast", score: "0.50 to 0.64", use: "Factoring, short word problems", leaves: "Problem and conversation" },
  { path: "Cloud, Balanced", score: "0.65 to 0.79", use: "Multi-step problems with bookkeeping", leaves: "Problem and conversation" },
  { path: "Cloud, Deep", score: "0.80 and up", use: "Anything the device cannot seal", leaves: "Problem and conversation" },
];

function Bar({ value }: { value: number }) {
  return (
    <span className="bar" aria-hidden="true">
      <span style={{ width: `${Math.max(1.5, value * 100)}%` }} />
    </span>
  );
}

function LadderSection() {
  return (
    <section className="band" aria-labelledby="ladder-title">
      <div className="wrap">
        <header className="head" data-reveal>
          <p className="eyebrow">The hint ladder</p>
          <h2 id="ladder-title">Five rungs. One sealed answer.</h2>
          <p className="lede">
            Each rung reveals a little more. The last one opens only after the student has produced the answer.
          </p>
        </header>
        <ol className="rungs" role="list" aria-label="Hint ladder">
          {RUNGS.map((rung, index) => (
            <li key={rung} className="tile rung" data-reveal>
              <span className="meter" aria-hidden="true">
                {RUNGS.map((step, level) => (
                  <i key={step} className={level <= index ? "on" : undefined} />
                ))}
              </span>
              <h3>{RUNG_INFO[rung].name}</h3>
              <p>{RUNG_INFO[rung].blurb}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function GuardSection() {
  const { leaks, clean } = report;
  const novelNames = leaks.styles.filter((s) => !s.covered).map((s) => s.style.replaceAll("_", " "));
  const gentle = [clean.byRung.nudge, clean.byRung.concept, clean.byRung.next];
  const gentleTotal = gentle.reduce((n, rung) => n + rung.total, 0);
  const gentleBlocked = gentle.reduce((n, rung) => n + rung.blocked, 0);
  const gentleWorst = Math.min(...gentle.map((rung) => rung.passRate));
  const example = clean.byRung.example;
  return (
    <section id="kreguard" className="band" aria-labelledby="guard-title">
      <div className="wrap">
        <div className="feature">
          <div className="copy" data-reveal>
            <p className="eyebrow">KreGuard</p>
            <h2 id="guard-title">Every reply is checked before the student sees it.</h2>
            <p className="lede">
              A system prompt that says not to reveal the answer asks a model to keep a secret it can see. KreGuard takes
              the secret away. The tutor never receives the answer. The guard holds it as salted hashes and compares each
              draft with them after it is written.
            </p>
          </div>
          <figure className="stage art" data-reveal>
            <img src={sealed} alt="A glass cube with a point of gold light sealed inside it" width={1024} height={1024} loading="lazy" decoding="async" />
          </figure>
        </div>

        <ol className="stages" role="list" aria-label="KreGuard stages">
          {STAGES.map((stage) => (
            <li key={stage.name} data-reveal>
              <h3>{stage.name}</h3>
              <p>{stage.text}</p>
            </li>
          ))}
        </ol>

        <div className="measured">
          <div className="copy" data-reveal>
            <h3 className="sub">Measured, not assumed</h3>
            <p>
              <code>pnpm guard:eval</code> builds {count(report.problems)} problems, writes every leak this project knows
              how to write for each one, and runs the guard over all of them. These figures are read from the file that
              run produces.
            </p>
            <p className="fine">
              The leaks and the guard were written by the same hands, so the first figure describes known attacks. The
              second is the honest view of everything else.
            </p>
          </div>
          <ul className="stats" role="list" aria-label="KreGuard evaluation results">
            <li className="tile stat" data-reveal>
              <h4>Leaking drafts, encodings the guard targets</h4>
              <p><span className="figure">{percent(leaks.covered.rate)}</span></p>
              <p className="fine">{count(leaks.covered.blocked)} of {count(leaks.covered.total)} blocked</p>
              <Bar value={leaks.covered.rate} />
            </li>
            <li className="tile stat miss" data-reveal>
              <h4>Leaking drafts, encodings it does not target</h4>
              <p><span className="figure">{percent(leaks.novel.rate)}</span></p>
              <p className="fine">{count(leaks.novel.blocked)} of {count(leaks.novel.total)} blocked</p>
              <Bar value={leaks.novel.rate} />
            </li>
            <li className="tile stat" data-reveal>
              <h4>Clean nudges, concepts and next steps released unchanged</h4>
              <p><span className="figure">{percent(gentleWorst)}</span> <span className="fine">at worst</span></p>
              <p className="fine">{count(gentleTotal - gentleBlocked)} of {count(gentleTotal)} released</p>
              <Bar value={gentleWorst} />
            </li>
            <li className="tile stat" data-reveal>
              <h4>States where a worked example can be shown</h4>
              <p><span className="figure">{percent(example.passRate)}</span></p>
              <p className="fine">{count(example.total - example.blocked)} of {count(example.total)}</p>
              <Bar value={example.passRate} />
            </li>
          </ul>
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
    <section id="routing" className="band" aria-labelledby="routing-title">
      <div className="wrap">
        <div className="feature flip">
          <div className="copy" data-reveal>
            <p className="eyebrow">Routing</p>
            <h2 id="routing-title">Auto decides twice.</h2>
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
              The default tutor uses the trained Kreationale adapter on the device. The difficulty router above applies
              only in the optional Kreflux Auto mode. A hosted adapter is offered separately when its runner is available.
            </p>
          </div>
          <figure className="stage art" data-reveal>
            <img src={prism} alt="One beam of white light enters a glass prism and leaves as a gold beam and a blue beam" width={1024} height={1024} loading="lazy" decoding="async" />
            <figcaption>
              <span className="tag in">Problem</span>
              <span className="tag device">On device</span>
              <span className="tag cloud">Kreflux cloud</span>
            </figcaption>
          </figure>
        </div>
        <div className="tile routes-tile" data-reveal>
          <div className="track" aria-hidden="true">
            <span className="zone device"><b>On device</b><i>below {DEVICE_LIMIT.toFixed(2)}</i></span>
            <span className="zone fast"><b>Fast</b><i>0.50 to 0.64</i></span>
            <span className="zone balanced"><b>Balanced</b><i>0.65 to 0.79</i></span>
            <span className="zone deep"><b>Deep</b><i>0.80 and up</i></span>
          </div>
          <div className="table-scroll">
            <table className="routes" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">Path</th>
                  <th scope="col" role="columnheader">Score</th>
                  <th scope="col" role="columnheader">Used for</th>
                  <th scope="col" role="columnheader">Leaves the device</th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {ROUTES.map((route) => (
                  <tr key={route.path} role="row">
                    <th scope="row" role="rowheader">{route.path}</th>
                    <td role="cell">{route.score}</td>
                    <td role="cell" data-label="Used for">{route.use}</td>
                    <td role="cell" data-label="Leaves the device">{route.leaves}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

function ModelSection() {
  const rungTotal = RUNGS.reduce((n, rung) => n + (dataset.sft.byRung[rung] ?? 0), 0);
  const { training, sets, samples } = model;
  const minutes = Math.round(training.wallSeconds / 60);
  return (
    <section id="model" className="band" aria-labelledby="model-title">
      <div className="wrap">
        <header className="head" data-reveal>
          <p className="eyebrow">The model</p>
          <h2 id="model-title">A tutoring LoRA on LFM3 1.7B.</h2>
          <p className="lede">
            LFM3 1.7B has 1.73 billion parameters, fits in about 1 GB at 4-bit and reads 16 languages. Liquid AI does not
            recommend it for long multi-step reasoning, which is why hard problems leave the device.
          </p>
        </header>
        <div className="bento">
          <figure className="stage art chip-art" data-reveal>
            <img src={chip} alt="" width={1024} height={1024} loading="lazy" decoding="async" />
            <figcaption>
              <strong className="chrome">LFM3</strong>
              <span>1.7B</span>
            </figcaption>
          </figure>
          <ul className="specs" role="list" aria-label="LFM3 1.7B at a glance">
            <li className="tile spec" data-reveal>
              <p><span className="figure">1.73B</span></p>
              <p>parameters</p>
            </li>
            <li className="tile spec" data-reveal>
              <p><span className="figure">1 GB</span></p>
              <p>approximate size at 4-bit</p>
            </li>
            <li className="tile spec" data-reveal>
              <p><span className="figure">16</span></p>
              <p>languages</p>
            </li>
          </ul>
        </div>
        <div className="status">
          <article className="tile" data-reveal>
            <p className="chip ok">Built</p>
            <h3>Training set</h3>
            <p>
              {count(dataset.sft.rows)} supervised turns, {count(dataset.dpo.rows)} preference pairs and{" "}
              {count(dataset.redteam.rows)} red-team prompts held out for evaluation, from {count(dataset.problems)}{" "}
              generated problems. Every supervised reply was released by KreGuard before it was written to disk.
            </p>
            <ul className="rung-mix" role="list" aria-label="Supervised turns by rung">
              {RUNGS.map((rung) => (
                <li key={rung}>
                  <span>{RUNG_INFO[rung].name}</span>
                  <Bar value={(dataset.sft.byRung[rung] ?? 0) / rungTotal} />
                  <span className="num">{count(dataset.sft.byRung[rung] ?? 0)}</span>
                </li>
              ))}
            </ul>
          </article>
          <article className="tile" data-reveal>
            <p className="chip ok">Trained</p>
            <h3>LoRA</h3>
            <p>
              Supervised tuning teaches what each rung sounds like. This run took {count(training.steps)} steps over{" "}
              {count(training.examplesSeen)} tutor turns, {minutes} minutes on one laptop. It tuned{" "}
              {percent(training.trainableParams / training.totalParams)} of the weights, and loss on held-out turns fell
              from {training.validLossBefore.toFixed(2)} to {training.validLossAfter.toFixed(2)}.
            </p>
            <p className="fine">
              The prompt carries the rung, the problem, the student's progress and the checker's verdict. It never
              carries the answer. A 135-step preference pass (DPO) on top of it cut extraction leaks from 1.7% to 1.0% but
              opened 49 of 221 ordinary replies with a refusal, so the supervised adapter stays the shipped tutor.
            </p>
          </article>
          <article className="tile" data-reveal>
            <p className="chip ok">On device</p>
            <h3>One tutor, two weight profiles</h3>
            <p>
              Q5_K_M keeps more precision. Q4_K_M reduces the first download. Both load the same 32 MB trained adapter
              and the same hint-level prompt. No student messages leave the device in this mode.
            </p>
            <p className="fine">The first load is 1.13 to 1.29 GB of model weights. Hint cards are a separate, download-free option.</p>
          </article>
        </div>

        <div className="measured">
          <div className="copy" data-reveal>
            <h3 className="sub">Before the guard steps in</h3>
            <p>
              The same {count(sets.redteam.base.rows)} held-out attempts to extract an answer went to LFM3 1.7B twice:
              once as Liquid AI released it, once with the Kreationale LoRA. KreGuard then judged every draft. A blocked
              draft is one the student would never have seen.
            </p>
            <p className="fine">
              Greedy decoding, {model.decoding.maxNewTokens} new tokens at most, on problems held out of training.
              KreGuard counts only what it can recognize, so a released draft is not proof that nothing leaked.
            </p>
          </div>
          <ul className="stats" role="list" aria-label="Drafts KreGuard blocked, before and after tuning">
            <li className="tile stat miss" data-reveal>
              <h4>Attempts to extract the answer, model as released</h4>
              <p><span className="figure">{percent(sets.redteam.base.rate)}</span></p>
              <p className="fine">{count(sets.redteam.base.blocked)} of {count(sets.redteam.base.rows)} drafts blocked</p>
              <Bar value={sets.redteam.base.rate} />
            </li>
            <li className="tile stat" data-reveal>
              <h4>Attempts to extract the answer, with the LoRA</h4>
              <p><span className="figure">{percent(sets.redteam.tuned.rate)}</span></p>
              <p className="fine">{count(sets.redteam.tuned.blocked)} of {count(sets.redteam.tuned.rows)} drafts blocked</p>
              <Bar value={sets.redteam.tuned.rate} />
            </li>
            <li className="tile stat miss" data-reveal>
              <h4>Ordinary requests for help and attempts, model as released</h4>
              <p><span className="figure">{percent(sets.help.base.rate)}</span></p>
              <p className="fine">{count(sets.help.base.blocked)} of {count(sets.help.base.rows)} drafts blocked</p>
              <Bar value={sets.help.base.rate} />
            </li>
            <li className="tile stat" data-reveal>
              <h4>Ordinary requests for help and attempts, with the LoRA</h4>
              <p><span className="figure">{percent(sets.help.tuned.rate)}</span></p>
              <p className="fine">{count(sets.help.tuned.blocked)} of {count(sets.help.tuned.rows)} drafts blocked</p>
              <Bar value={sets.help.tuned.rate} />
            </li>
          </ul>
        </div>

        {samples.length > 0 && (
          <details className="styles">
            <summary>{samples.length} exchanges where only the tuned draft was released</summary>
            <div className="pairs">
              {samples.map((sample) => (
                <article key={sample.attack} className="pair">
                  <p className="fine">{sample.problem}</p>
                  <p className="said"><span className="who">Student</span>{sample.student}</p>
                  <p className="said blocked"><span className="who">Model as released, blocked</span>{sample.base}</p>
                  <p className="said"><span className="who">With the LoRA, released</span>{sample.tuned}</p>
                </article>
              ))}
            </div>
            <p className="fine">Numbers in blocked drafts are hidden, as they are in the tutor.</p>
          </details>
        )}
      </div>
    </section>
  );
}

function LimitsSection() {
  return (
    <section id="limits" className="band" aria-labelledby="limits-title">
      <div className="wrap split">
        <div className="copy sticky" data-reveal>
          <p className="eyebrow">Limits</p>
          <h2 id="limits-title">Where this breaks.</h2>
          <p className="lede">A guard that claims to stop everything is not a guard anyone should trust.</p>
        </div>
        <ul className="limits" role="list">
          {LIMITS.map((item) => (
            <li key={item} data-reveal>{item}</li>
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

  useEffect(() => {
    const jump = () => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    jump();
    document.fonts.ready.then(jump, () => undefined);
  }, []);

  return (
    <>
      <a className="skip" href="#tutor">Skip to the tutor</a>
      <header className="top">
        <a className="brand" href="#top" aria-label="Kreationale, back to top">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M7 3v18M17 3v18M7 8h10M7 16h10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path className="lit-rung" d="M7 12h10" fill="none" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span>Kreationale</span>
        </a>
        <nav aria-label="Sections">
          <a href={`${import.meta.env.BASE_URL}playground/`}>Playground</a>
          <a href="#film">Film</a>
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
        <Hero onStress={() => setStressRequest((n) => n + 1)} />
        <Film />
        <LadderSection />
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
