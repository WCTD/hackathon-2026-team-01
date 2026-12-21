import { useEffect, useRef, useState, type CSSProperties } from "react";
import { RUNG_INFO, RUNGS } from "../core/types";
import { Icon } from "./Icon";
import { useLang } from "../i18n";
import type { buildStairs } from "./step-scene";

type Props = { active: number; dark: boolean; choose: (level: number) => void };

export function LadderScene({ active, dark, choose }: Props) {
  const { t } = useLang();
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof buildStairs> | null>(null);
  const state = useRef({ active, dark });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    state.current = { active, dark };
    scene.current?.update(active, dark);
  }, [active, dark]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const context = element.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) return;
    let disposed = false;
    let frame = 0;
    const lost = () => setReady(false);
    const restored = () => setReady(true);
    element.addEventListener("webglcontextlost", lost);
    element.addEventListener("webglcontextrestored", restored);
    void import("./step-scene").then(({ buildStairs }) => {
      if (disposed) return;
      const { active, dark } = state.current;
      scene.current = buildStairs(element, context, active, dark, choose);
      frame = requestAnimationFrame(() => setReady(!context.isContextLost()));
    }).catch(() => { if (!disposed) setReady(false); });
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      element.removeEventListener("webglcontextlost", lost);
      element.removeEventListener("webglcontextrestored", restored);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [choose]);

  return (
    <div className="sculpture" data-ready={ready}>
      <div className="model-frame">
        <div className="still-stairs">
          {RUNGS.map((rung, i) => (
            <button type="button" key={rung} className="still-step" style={{ "--order": i - 2 } as CSSProperties}
              aria-label={t(RUNG_INFO[rung].name)} aria-pressed={i === active} onClick={() => choose(i)}>
              <i />{i === active && <b />}
            </button>
          ))}
        </div>
        <canvas ref={canvas} tabIndex={ready ? 0 : -1} role="slider" aria-label={t("Rotate the hint ladder. Use arrows to turn it, Home to reset, or the hint level buttons to move the ball.")} aria-hidden={!ready} aria-valuemin={-180} aria-valuemax={180} aria-valuenow={0} />
      </div>
      <div className="model-caption">
        {ready ? <><Icon name="rotate" size={22} /> {t("Move the ball or drag to rotate")} <button type="button" onClick={() => scene.current?.reset()} aria-label={t("Reset rotation")} title={t("Reset rotation")}><Icon name="reset" size={16} /></button></> : t("Choose a step to move the ball")}
      </div>
    </div>
  );
}
