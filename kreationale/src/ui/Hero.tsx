import { RUNG_INFO, RUNGS, type Rung } from "../core/types";
import { Film } from "./Film";
import { Icon } from "./Icon";
import { LadderScene } from "./LadderScene";
import "./hero.css";

const guides: Record<Rung, string> = {
  nudge: "A question points you in the right direction.",
  concept: "Find out which idea applies to this problem.",
  next: "See just the next move, then try it yourself.",
  example: "See the method with a different set of numbers.",
  answer: "The answer unlocks once you find it yourself.",
};

type Props = { dark: boolean; level: number; setLevel: (level: number) => void };

export function Hero({ dark, level, setLevel }: Props) {
  const rung = RUNGS[level]!;
  const advance = (direction: number) => setLevel((level + RUNGS.length + direction) % RUNGS.length);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-inner wrap">
        <div className="hero-body">
          <div className="hero-copy">
            <h1 id="hero-title">Find the <span>next step.</span></h1>
            <p>A free math tutor that helps you solve problems without giving away the answer.</p>
            <div className="actions">
              <a href="#tutor" className="button primary">Try the tutor <Icon name="forward" /></a>
              <Film />
            </div>
          </div>
          <LadderScene active={level} dark={dark} choose={setLevel} />
        </div>
        <div className="hint-deck" id="ladder" role="group" aria-label="Explore the hint ladder">
          <div className="ladder-controls">
            <h2>Hint ladder</h2>
            <div className="scale" role="group" aria-label="Hint levels">
              {RUNGS.map((r, index) => (
                <button key={r} type="button" title={RUNG_INFO[r].name} aria-label={`Show ${RUNG_INFO[r].name}`} aria-pressed={r === rung} onClick={() => setLevel(index)}>
                  <span />
                </button>
              ))}
            </div>
          </div>
          <div aria-live="polite" aria-atomic="true" className="description-slot">
            <p key={rung} className="level-description">
              <strong>{rung === "answer" && <Icon name="lock" size={17} />}{RUNG_INFO[rung].name}</strong>
              <span>{guides[rung]}</span>
            </p>
          </div>
          <div className="level-arrows">
            <button type="button" className="round" aria-label="Previous hint level" onClick={() => advance(-1)}><Icon name="back" /></button>
            <button type="button" className="round" aria-label="Next hint level" onClick={() => advance(1)}><Icon name="forward" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
