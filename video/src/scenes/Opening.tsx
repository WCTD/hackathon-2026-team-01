import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Count, LogoDraw, Rays, Shine, Shock, Slam, Sparks, Tilt, Words, pop, shake } from "../fx";
import { C, gold } from "../theme";
import type { SceneTiming } from "../timeline";
import { Art, Eyebrow, Heading, Lock, Mono, Rise, Scene, clamp, ease, lerp, ramp } from "../ui";

export type SceneProps = { t: SceneTiming };

const big: React.CSSProperties = { fontSize: 100, fontWeight: 700, lineHeight: 1.06, letterSpacing: "-0.05em" };
const PATH = ["7x + 4 = 3x + 24", "4x + 4 = 24", "4x = 20", "x = 5"];

const Arrow: React.FC<{ opacity: number }> = ({ opacity }) => (
  <svg viewBox="0 0 28 16" width={28} height={16} style={{ flexShrink: 0, opacity }}>
    <path d="M2 8h22M17 2l7 6-7 6" fill="none" stroke={C.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Hook: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const h1 = t.at("h1");
  const h2 = t.at("h2");
  const ask = "Solve 7x + 4 = 3x + 24";
  const typed = Math.round(interpolate(frame, [h1 + 4, h1 + 40], [0, ask.length], clamp));
  const hit = t.at("h1", 0.66);
  const land = hit + 8;
  const math = t.at("h2", 0.5);
  const shift = ramp(frame, Math.max(h2 - 8, land + 32), 22);
  const jolt = shake(frame, land, 18);
  const bubble: React.CSSProperties = { padding: "22px 34px", borderRadius: 34, fontSize: 44, fontWeight: 500, letterSpacing: "-0.02em" };
  return (
    <Scene frames={t.frames}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 170, transform: `translate(${jolt.x}px, ${jolt.y}px)` }}>
        <div style={{ width: 1000, transform: `translateY(${lerp(shift, 0, -270)}px) scale(${lerp(shift, 1, 0.6)})`, opacity: lerp(shift, 1, 0.3), filter: shift > 0 ? `blur(${shift * 6}px)` : undefined }}>
          <Tilt at={2} rx={14} ry={-22} float={1.5}>
            <div style={{ position: "relative", padding: "30px 36px 40px", borderRadius: 44, background: C.surface, border: `1px solid ${C.line}`, boxShadow: `0 60px 140px rgba(0, 0, 0, 0.7), 0 0 120px ${gold(0.06)}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ width: 13, height: 13, borderRadius: 13, background: "rgba(255, 255, 255, 0.16)" }} />
                ))}
                <Mono style={{ marginLeft: 12, color: C.muted, fontSize: 24 }}>Any AI chatbot</Mono>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 30, minHeight: 102 }}>
                <Rise at={h1} style={{ ...bubble, background: C.raised }}>
                  {ask.slice(0, typed) || "\u00a0"}
                  <span style={{ color: C.gold, opacity: typed < ask.length && frame % 14 < 8 ? 1 : 0 }}>|</span>
                </Rise>
              </div>
              <div style={{ position: "relative", display: "flex", marginTop: 22, minHeight: 124 }}>
                <Slam at={hit} split style={{ ...bubble, fontSize: 64, fontWeight: 700, background: C.text, color: C.bg, transformOrigin: "20% 50%" }}>
                  x = 5
                </Slam>
                <Shock at={land} size={1300} style={{ left: 130, top: 62 }} />
                <Sparks at={land} seed="hook" count={34} power={420} style={{ left: 130, top: 62 }} />
              </div>
              <Shine at={land} length={22} radius={44} />
            </div>
          </Tilt>
        </div>
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center" }}>
          <div style={big}>
            <Words text="You get the answer." at={h2} chrome />
          </div>
          <Slam at={math} from={1.8} split style={{ ...big, color: C.gold }}>
            You do not get the math.
          </Slam>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginTop: 46 }}>
            {PATH.map((step, i) => {
              const on = ramp(frame, math + 4 + i * 3, 12);
              const cut = i === 1 || i === 2 ? ramp(frame, math + 16 + i * 5, 8) : 0;
              return (
                <React.Fragment key={step}>
                  {i > 0 ? <Arrow opacity={on * 0.8} /> : null}
                  <div style={{ position: "relative", padding: "10px 22px", borderRadius: 16, border: `1px solid ${i === 3 ? gold(0.7) : C.line}`, background: C.surface, opacity: on * lerp(cut, 1, 0.45), transform: `translateY(${(1 - on) * 18}px)` }}>
                    <Mono style={{ fontSize: 30, color: i === 3 ? C.gold : C.text }}>{step}</Mono>
                    <div style={{ position: "absolute", left: "4%", top: "50%", width: `${cut * 92}%`, height: 4, marginTop: -2, borderRadius: 4, background: C.gold }} />
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const COUNTRIES = Array.from({ length: 57 }, (_, i) => i);

const Figure: React.FC<{ value: string; year: string; from: number; at: number; dim?: boolean; ghost?: number }> = ({ value, year, from, at, dim, ghost }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at + 2, at + 34], [0, 1], { ...clamp, easing: ease });
  const width = lerp(p, from, Number.parseInt(value, 10)) * 11;
  return (
    <div>
      <div style={{ fontSize: 236, fontWeight: 700, lineHeight: 0.95, letterSpacing: "-0.06em", color: dim ? C.muted : undefined }}>
        <Count value={value} from={from} at={at + 2} length={32} chrome={!dim} />
      </div>
      <div style={{ position: "relative", width: 41 * 11, height: 12, marginTop: 22 }}>
        {ghost === undefined ? null : <div style={{ position: "absolute", left: 0, top: 0, width: ghost * 11, height: 12, boxSizing: "border-box", borderRadius: 999, border: `1.5px dashed ${gold(0.55)}`, opacity: p }} />}
        <div style={{ position: "absolute", left: 0, top: 0, width, height: 12, borderRadius: 999, background: dim ? C.muted : C.gold, boxShadow: dim ? undefined : `0 0 24px ${gold(0.5)}` }} />
      </div>
      <Mono style={{ display: "block", marginTop: 14, color: C.muted, fontSize: 26 }}>{year}</Mono>
    </div>
  );
};

export const Problem: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const out = t.at("p4") - 8;
  const c57 = t.at("p2", 0.02);
  const a41 = t.at("p2", 0.6);
  const a36 = t.at("p2", 0.76);
  const p3 = t.at("p3");
  const p4 = t.at("p4");
  const money = t.at("p4", 0.56);
  const flip = pop(frame, p3, 15, 90);
  const gone = ramp(frame, out, 10);
  const jolt = shake(frame, money + 8, 12);
  const line: React.CSSProperties = { ...big, fontSize: 80 };
  return (
    <Scene frames={t.frames}>
      <AbsoluteFill style={{ padding: "0 130px 170px", justifyContent: "center" }}>
        <Rise at={t.at("p1")} out={out}>
          <Eyebrow>A real problem</Eyebrow>
        </Rise>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 80, marginTop: 30 }}>
          <div>
            <Heading size={66} style={{ maxWidth: 1080 }}>
              <Words text="Students reaching minimum proficiency in mathematics" at={t.at("p1", 0.45)} out={out} />
            </Heading>
            <Rise at={c57 - 4} out={out} style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 22 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(19, 14px)", gap: 5 }}>
                {COUNTRIES.map((i) => {
                  const k = pop(frame, c57 + (i % 19) * 1.2 + Math.floor(i / 19) * 2, 12, 200);
                  return <div key={i} style={{ width: 14, height: 14, borderRadius: 4, background: C.text, opacity: Math.min(1, k) * 0.85, transform: `scale(${k})` }} />;
                })}
              </div>
              <Mono style={{ color: C.muted, fontSize: 26 }}>57 countries, 2012 to 2022</Mono>
            </Rise>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 84, marginTop: 36 }}>
              <Rise at={a41} out={out}>
                <Figure value="41%" year="2012" from={0} at={a41} dim />
              </Rise>
              <Rise at={a36} out={out} dy={-70}>
                <Figure value="36%" year="2022" from={41} at={a36} ghost={41} />
              </Rise>
            </div>
            <Rise at={a36 + 16} out={out}>
              <Mono style={{ display: "block", marginTop: 38, color: C.muted, fontSize: 22 }}>Source: United Nations, Goal 4 progress. sdgs.un.org/goals/goal4</Mono>
            </Rise>
          </div>
          <div style={{ perspective: 1400, opacity: Math.min(1, flip * 1.5) * (1 - gone) }}>
            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                width: 410,
                height: 410,
                padding: "36px 38px 38px",
                boxSizing: "border-box",
                borderRadius: 42,
                background: C.sdg,
                color: "#ffffff",
                transform: `rotateY(${(1 - flip) * -115}deg) rotateX(${Math.sin(frame / 40) * 2.5}deg)`,
                boxShadow: `0 40px 130px rgba(197, 25, 45, ${0.5 * Math.min(1, flip)})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
                <span style={{ fontSize: 150, fontWeight: 700, lineHeight: 0.86 }}>4</span>
                <span style={{ marginTop: 8, fontSize: 35, fontWeight: 700, lineHeight: 1.08, letterSpacing: "0.02em" }}>
                  QUALITY
                  <br />
                  EDUCATION
                </span>
              </div>
              <div style={{ fontSize: 29, fontWeight: 500, lineHeight: 1.25 }}>UN Sustainable Development Goal 4</div>
              <Shine at={p3 + 12} length={28} radius={42} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 170, textAlign: "center", transform: `translate(${jolt.x}px, ${jolt.y}px)` }}>
        <div style={line}>
          <Words text="A good tutor does not hand you the answer." at={p4} chrome />
        </div>
        <div style={{ position: "relative" }}>
          <Slam at={money} from={2} split style={{ ...line, color: C.gold }}>
            A good tutor costs money.
          </Slam>
          <Shock at={money + 8} size={1700} />
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const fadeLeft = "linear-gradient(90deg, transparent 0%, #000000 22%)";

export const Title: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const t2 = t.at("t2");
  const earn = t.at("t2", 0.62);
  const glint = ramp(frame, earn, 24);
  return (
    <Scene frames={t.frames}>
      <Art src="art/hero-ladder.webp" frames={t.frames} style={{ left: 850, top: -40, width: 1130, height: 1130, WebkitMaskImage: fadeLeft, maskImage: fadeLeft }} from={1.18} to={1.02} />
      <Rays at={t2 - 8} style={{ left: 1420, top: 500 }} />
      <AbsoluteFill style={{ padding: "0 130px 150px", justifyContent: "center" }}>
        <Rise at={t.at("t1")}>
          <Eyebrow>Free math tutor, built for UN SDG 4</Eyebrow>
        </Rise>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 30 }}>
          <LogoDraw at={t2 - 4} size={110} />
          <span style={{ fontSize: 120, fontWeight: 700, letterSpacing: "-0.05em", lineHeight: 1 }}>
            <Words text="Kreationale" by="char" at={t2} stagger={2} length={14} />
          </span>
        </div>
        <Heading size={72} style={{ marginTop: 30, maxWidth: 820 }}>
          <Words text="The math tutor that makes you" at={t.at("t2", 0.3)} chrome /> <Words text="earn the answer." at={earn} stagger={4} color={C.gold} style={{ textShadow: glint > 0 ? `0 0 ${46 * (1 - glint) + 14}px ${gold(0.5)}` : undefined }} />
        </Heading>
      </AbsoluteFill>
    </Scene>
  );
};

const RUNGS = [
  { name: "Nudge", blurb: "A question that points at what to look at." },
  { name: "Concept", blurb: "Names the idea the problem needs." },
  { name: "Next step", blurb: "Shows the next move only." },
  { name: "Worked example", blurb: "Same shape, different numbers." },
  { name: "Answer", blurb: "Opens only when you produce it." },
];
const PITCH = 134;

const Say: React.FC<{ tag: string; children: React.ReactNode; locked?: boolean }> = ({ tag, children, locked }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "22px 26px", borderRadius: 26, background: C.surface, border: `1px solid ${locked ? gold(0.55) : C.line}` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      {locked ? <Lock size={24} /> : null}
      <Mono style={{ color: locked ? C.gold : C.muted, fontSize: 20 }}>{tag}</Mono>
    </div>
    <div style={{ fontSize: 31, fontWeight: 500, lineHeight: 1.25, letterSpacing: "-0.02em" }}>{children}</div>
  </div>
);

export const Ladder: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const lit = [t.at("l1", 0.4), t.at("l2", 0.2), t.at("l2", 0.42), t.at("l2", 0.6), t.at("l3", 0.04)];
  const first = lit[0]!;
  const top = lit[4]!;
  const level = lit.slice(1).reduce((sum, at) => sum + ramp(frame, at - 12, 14), 0);
  const climber = ramp(frame, first - 8, 10);
  const y = (4 - level) * PITCH + 59;
  const sway = interpolate(frame, [0, t.frames], [-17, -7], clamp);
  const jolt = shake(frame, top + 4, 9);
  const wiggle = frame >= top && frame < top + 26 ? Math.sin((frame - top) * 1.25) * 18 * (1 - (frame - top) / 26) : 0;
  return (
    <Scene frames={t.frames}>
      <AbsoluteFill style={{ padding: "0 130px 160px", flexDirection: "row", alignItems: "center", gap: 110 }}>
        <div style={{ width: 690 }}>
          <Rise at={6}>
            <Eyebrow>The hint ladder</Eyebrow>
          </Rise>
          <Heading size={76} style={{ marginTop: 22 }}>
            <Words text="Five rungs." at={10} chrome />
            <br />
            <Words text="One sealed answer." at={18} chrome />
          </Heading>
          <Rise at={t.at("l1")} style={{ marginTop: 26, fontSize: 34, lineHeight: 1.3, color: C.muted, letterSpacing: "-0.015em" }}>
            Each rung reveals a little more.
          </Rise>
          <Rise at={t.at("l1", 0.2)} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 30 }}>
            <Mono style={{ color: C.muted, fontSize: 20 }}>The problem</Mono>
            <Mono style={{ padding: "8px 18px", borderRadius: 14, border: `1px solid ${C.line}`, background: C.surface, fontSize: 28 }}>7x + 4 = 3x + 24</Mono>
          </Rise>
          <div style={{ position: "relative", marginTop: 22, height: 170 }}>
            <Rise at={first + 6} out={lit[1]! - 6} style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
              <Say tag="Nudge">x appears on both sides. What would let you deal with it in one place?</Say>
            </Rise>
            <Rise at={t.at("l3", 0.3)} style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
              <Say tag="Answer" locked>
                The answer stays sealed until you produce it.
              </Say>
            </Rise>
          </div>
        </div>
        <div style={{ flex: 1, perspective: 1500, transform: `translate(${jolt.x}px, ${jolt.y}px)` }}>
          <div style={{ position: "relative", display: "flex", flexDirection: "column-reverse", gap: 16, transform: `rotateY(${sway}deg) rotateX(3deg)` }}>
            {RUNGS.map((rung, i) => {
              const on = ramp(frame, lit[i]!, 14);
              const next = lit[i + 1];
              const focus = on * (next === undefined ? 1 : 1 - ramp(frame, next, 14));
              return (
                <Rise key={rung.name} at={10 + i * 4}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 26,
                      height: 118,
                      padding: "0 32px",
                      borderRadius: 28,
                      background: C.surface,
                      border: `1.5px solid ${on > 0 ? gold(0.2 + 0.7 * on) : C.line}`,
                      boxShadow: on > 0 ? `0 0 ${30 + 60 * focus}px ${gold(0.1 + 0.3 * focus)}` : undefined,
                      opacity: lerp(on, 0.4, 1) * lerp(focus, 0.8, 1),
                      transform: `translateX(${focus * -18}px) scale(${1 + focus * 0.045})`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 5 }}>
                      {RUNGS.map((step, level) => (
                        <div key={step.name} style={{ width: 7, height: 12 + level * 6, borderRadius: 4, background: level <= i ? gold(lerp(on, 0.35, 1)) : "rgba(255, 255, 255, 0.14)" }} />
                      ))}
                    </div>
                    <div style={{ width: 330, fontSize: 38, fontWeight: 600, letterSpacing: "-0.03em" }}>{rung.name}</div>
                    <div style={{ flex: 1, fontSize: 30, lineHeight: 1.2, color: C.muted, letterSpacing: "-0.01em" }}>{rung.blurb}</div>
                    {i === RUNGS.length - 1 ? (
                      <div style={{ transform: `rotate(${wiggle}deg)` }}>
                        <Lock size={38} />
                      </div>
                    ) : null}
                  </div>
                </Rise>
              );
            })}
            <div style={{ position: "absolute", left: -46, top: 59, bottom: 59, width: 3, borderRadius: 3, background: "rgba(255, 255, 255, 0.1)" }} />
            <div style={{ position: "absolute", left: -46, top: y, bottom: 59, width: 3, borderRadius: 3, background: C.gold, opacity: climber, boxShadow: `0 0 18px ${gold(0.7)}` }} />
            <div style={{ position: "absolute", left: -55, top: y - 10.5, width: 21, height: 21, borderRadius: 21, background: C.gold, opacity: climber, boxShadow: `0 0 30px ${gold(0.9)}, 0 0 80px ${gold(0.5)}` }} />
            {lit.map((at, i) => (
              <Sparks key={at} at={at} seed={`rung-${i}`} count={i === 4 ? 26 : 12} power={i === 4 ? 240 : 120} style={{ left: -44.5, top: (4 - i) * PITCH + 59 }} />
            ))}
            <Shock at={top + 2} size={520} style={{ left: "calc(100% - 51px)", top: 59 }} />
          </div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};
