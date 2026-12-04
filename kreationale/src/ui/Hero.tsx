import { RUNG_INFO, RUNGS } from "../core/types";

export function Hero({ dark, onStress }: { dark: boolean; onStress: () => void }) {
  return (
    <section className="hero band" aria-labelledby="hero-title">
      <div className="wrap split">
        <div>
          <p className="kicker">Free math tutor · UN SDG 4</p>
          <h1 id="hero-title">Find the next step.</h1>
          <p className="lede">Start with a nudge. Ask for more help when you need it. Work out the answer yourself.</p>
          <div className="actions">
            <a className="button primary" href="#tutor">Try the tutor</a>
            <button type="button" onClick={() => {
              onStress();
              document.getElementById("tutor")?.focus();
            }}>Stress-test KreGuard</button>
          </div>
        </div>
        <ol className="ladder" data-tone={dark ? "dark" : "light"} aria-label="Hint ladder">
          {RUNGS.map((rung) => <li key={rung}><strong>{RUNG_INFO[rung].name}</strong> <span>{RUNG_INFO[rung].blurb}</span></li>)}
        </ol>
      </div>
    </section>
  );
}
