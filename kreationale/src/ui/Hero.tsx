import ladder from "../assets/hero-ladder.webp";

export function Hero({ onStress }: { onStress: () => void }) {
  return (
    <section className="hero stage" aria-labelledby="hero-title">
      <div className="wrap hero-copy">
        <p className="eyebrow">Free math tutor, built for UN SDG 4</p>
        <h1 id="hero-title">
          <span className="chrome">Find the</span> <span className="lit">next step.</span>
        </h1>
        <p className="lede">Start with a nudge. Ask for more help when you need it. Work out the answer yourself.</p>
        <div className="actions">
          <a className="button primary" href={`${import.meta.env.BASE_URL}playground/`}>Open Math Playground</a>
          <a className="button" href="#tutor">Try the tutor</a>
          <button type="button" className="button" onClick={() => {
            onStress();
            document.getElementById("tutor")?.focus();
          }}>Stress-test KreGuard</button>
        </div>
      </div>
      <div className="hero-art">
        <img src={ladder} alt="" width={1536} height={1536} fetchPriority="high" decoding="async" />
      </div>
    </section>
  );
}
