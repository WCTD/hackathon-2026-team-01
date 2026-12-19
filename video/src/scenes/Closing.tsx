import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import commits from "../data/commits.json";
import { Check, Count, DotField, LogoDraw, Rays, Shine, Shock, Slam, Sparks, Tilt, Words, pop, shake } from "../fx";
import { C, gold } from "../theme";
import { Art, Bar, Chip, Eyebrow, Heading, Lock, Mono, Rise, Scene, Tile, lerp, ramp } from "../ui";
import type { SceneProps } from "./Opening";

const label: React.CSSProperties = { fontSize: 28, fontWeight: 500, lineHeight: 1.25, letterSpacing: "-0.02em", color: C.muted };
const figure: React.CSSProperties = { fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.05em" };
const of: React.CSSProperties = { fontSize: 40, fontWeight: 500, letterSpacing: "-0.02em", color: C.muted };
const panel: React.CSSProperties = { position: "absolute", left: 0, right: 0, top: 0 };

const MISSES = `
Known misses today: acrostic, base64, binary, CJK numerals, digit by digit, Italian, letter count, letter shift, Roman numerals, tally
`.trim();
const MISS_LIST = MISSES.slice(MISSES.indexOf(":") + 2).split(", ");

export const Measured: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const e3 = t.at("e3");
  const dim = ramp(frame, e3 - 8, 14);
  const hit = t.at("e1", 0.34);
  const miss = t.at("e2", 0.12);
  const named = t.at("e2", 0.5);
  return (
    <Scene frames={t.frames}>
      <AbsoluteFill style={{ padding: "0 130px 170px", justifyContent: "center", perspective: 1600 }}>
        <div style={{ opacity: lerp(dim, 1, 0.12), transform: `scale(${lerp(dim, 1, 0.9)}) rotateX(${dim * 10}deg)`, filter: dim > 0 ? `blur(${dim * 10}px)` : undefined }}>
          <Rise at={4}>
            <Eyebrow>Measured, misses included</Eyebrow>
          </Rise>
          <div style={{ display: "flex", gap: 26, marginTop: 30 }}>
            <Tilt at={hit} ry={-18} style={{ flex: 1 }}>
              <Tile style={{ height: 660, gap: 18 }}>
                <div style={label}>Leaking drafts blocked, in the encodings the guard targets</div>
                <div style={figure}>
                  <Count value="19,182" at={hit + 8} length={46} chrome /> <span style={of}>of 19,183</span>
                </div>
                <DotField id="covered" total={19183} cols={220} pitch={3.4} at={hit + 2} length={46} fill={19182} miss={19182} missLabel="1 missed" />
                <div style={{ flex: 1 }} />
                <Mono style={{ color: C.muted, fontSize: 22 }}>pnpm guard:eval, 523 problems. One dot per leaking draft.</Mono>
                <Shine at={hit + 54} />
              </Tile>
            </Tilt>
            <Tilt at={miss} ry={18} seed={3} style={{ flex: 1 }}>
              <Tile style={{ height: 660, gap: 18, borderColor: gold(0.5) }}>
                <div style={label}>Leaking drafts blocked, in encodings it does not target yet</div>
                <div style={{ ...figure, color: C.gold }}>
                  <Count value="4" at={miss + 8} length={18} /> <span style={of}>of 5,946</span>
                </div>
                <DotField id="novel" total={5946} cols={220} pitch={3.4} at={miss + 2} marks={[733, 2210, 3987, 5101]} />
                <Bar value={4 / 5946} at={miss + 8} color={C.gold} height={10} />
                <Mono style={{ marginTop: 6, color: C.muted, fontSize: 22 }}>{MISSES.slice(0, MISSES.indexOf(":"))}</Mono>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {MISS_LIST.map((name, i) => {
                    const k = pop(frame, named + i * 4, 12, 200);
                    return (
                      <Mono key={name} style={{ padding: "7px 16px", borderRadius: 999, border: `1px solid ${gold(0.45)}`, fontSize: 22, color: C.text, opacity: Math.min(1, k), transform: `scale(${k})` }}>
                        {name}
                      </Mono>
                    );
                  })}
                </div>
              </Tile>
            </Tilt>
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 230px 170px", textAlign: "center" }}>
        <Heading size={78}>
          <Words text="A guard that claims to stop everything is not a guard anyone should trust." at={e3} stagger={4} chrome />
        </Heading>
      </AbsoluteFill>
    </Scene>
  );
};

const Fact: React.FC<{ tag: string; title: string; at: number; until?: number; index: number; children: React.ReactNode }> = ({ tag, title, at, until, index, children }) => {
  const frame = useCurrentFrame();
  const on = ramp(frame, at, 14);
  const focus = on * (until === undefined ? 1 : 1 - ramp(frame, until, 14));
  return (
    <Tilt at={8 + index * 5} ry={-20 + index * 20} seed={index} style={{ flex: 1, display: "flex" }}>
      <Tile
        style={{
          height: 540,
          gap: 18,
          opacity: lerp(on, 0.4, 1) * lerp(focus, 0.75, 1),
          borderColor: on > 0 ? gold(0.15 + 0.6 * focus) : C.line,
          transform: `translateY(${focus * -16}px) scale(${1 + focus * 0.035})`,
          boxShadow: focus > 0 ? `0 30px ${90 * focus}px ${gold(0.14 * focus)}` : undefined,
        }}
      >
        <Mono style={{ color: C.gold, fontSize: 22 }}>{tag}</Mono>
        <div style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.035em" }}>{title}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 30, lineHeight: 1.3, color: C.muted, letterSpacing: "-0.01em" }}>{children}</div>
        <Shine at={at} />
      </Tile>
    </Tilt>
  );
};

const Line: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => (
  <Rise at={at} dy={14} blur={6} style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
    <div style={{ marginTop: 5 }}>
      <Check at={at + 4} />
    </div>
    <div>{children}</div>
  </Rise>
);

const TIERS = ["Capable hardware: higher precision, Q5_K_M.", "Less memory: smaller download, Q4_K_M.", "No model at all: hint cards."];
const SOLVE = ["7x + 4 = 3x + 24", "4x + 4 = 24", "4x = 20", "x = 5"];

export const Impact: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const i2 = t.at("i2", 0.05);
  const i3 = t.at("i3", 0.05);
  const tiers = [t.at("i2", 0.12), t.at("i2", 0.44), t.at("i2", 0.7)];
  const solved = t.at("i3", 0.3) + 3 * 14;
  const jolt = shake(frame, solved + 8, 8, 10);
  return (
    <Scene frames={t.frames}>
      <AbsoluteFill style={{ padding: "0 130px 170px", justifyContent: "center", transform: `translate(${jolt.x}px, ${jolt.y}px)` }}>
        <Rise at={4}>
          <Eyebrow>Impact</Eyebrow>
        </Rise>
        <Heading size={78} style={{ marginTop: 18 }}>
          <Words text="A tutor that costs nothing to ask." at={8} chrome />
        </Heading>
        <div style={{ display: "flex", gap: 22, marginTop: 50 }}>
          <Fact tag="Who benefits" title="Any student with a browser" at={t.at("i1", 0.1)} until={i2} index={0}>
            <Line at={t.at("i1", 0.5)}>No account.</Line>
            <Line at={t.at("i1", 0.72)}>No subscription.</Line>
            <Line at={t.at("i1", 0.92)}>On the device, messages are not sent anywhere.</Line>
          </Fact>
          <Fact tag="Reach" title="It adapts to the device" at={i2} until={i3} index={1}>
            {TIERS.map((tier, i) => {
              const on = ramp(frame, tiers[i]!, 12);
              const next = tiers[i + 1];
              const active = on * (next === undefined ? 1 : 1 - ramp(frame, next, 12));
              return (
                <div key={tier} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 16px", borderRadius: 16, fontSize: 26, border: `1.5px solid ${gold(0.15 + 0.7 * active)}`, background: gold(0.1 * active), color: on > 0 ? C.text : C.muted, opacity: lerp(on, 0.45, 1), transform: `translateX(${active * 10}px)` }}>
                  <div style={{ flexShrink: 0, width: 10, height: 10, borderRadius: 10, background: active > 0.5 ? C.gold : "rgba(255, 255, 255, 0.2)", boxShadow: active > 0.5 ? `0 0 16px ${gold(0.9)}` : undefined }} />
                  {tier}
                </div>
              );
            })}
          </Fact>
          <Fact tag="Success, measured in code" title="The student produces the answer" at={i3} index={2}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {SOLVE.map((step, i) => {
                const at = t.at("i3", 0.3) + i * 14;
                const final = i === SOLVE.length - 1;
                return (
                  <Rise key={step} at={at} dy={12} blur={6} style={{ position: "relative", display: "flex", alignItems: "center", gap: 14 }}>
                    <Mono style={{ fontSize: final ? 34 : 26, fontWeight: 500, color: final ? C.gold : C.text }}>{step}</Mono>
                    {i > 0 ? <Check at={at + 5} size={final ? 32 : 24} /> : null}
                    {final ? <Sparks at={solved + 8} seed="solved" count={28} power={230} style={{ left: 60, top: 20 }} /> : null}
                  </Rise>
                );
              })}
            </div>
            <Rise at={solved + 16} dy={12} blur={6}>
              Each step is checked. Each reply is screened.
            </Rise>
            <Rise at={solved + 16}>
              <Mono style={{ fontSize: 22 }}>pnpm guard:eval</Mono>
            </Rise>
          </Fact>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const TEAM = ["Jayden X.", "Charles W.", "Ruiqian Z.", "Chen-Li C."];

const Trailer: React.FC<{ at: number; text: string }> = ({ at, text }) => {
  const frame = useCurrentFrame();
  const on = ramp(frame, at, 12);
  const glow = frame >= at ? 0.5 + 0.5 * Math.sin((frame - at) / 7) : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6, opacity: on, transform: `translateX(${(1 - on) * -16}px)` }}>
      <div style={{ width: 8, height: 8, borderRadius: 8, background: C.gold, boxShadow: `0 0 ${10 + 14 * glow}px ${gold(0.9)}` }} />
      <Mono style={{ padding: "2px 12px", borderRadius: 10, border: `1px solid ${gold(0.25 + 0.4 * glow)}`, background: gold(0.08 + 0.06 * glow), color: C.gold, fontSize: 20 }}>{text}</Mono>
    </div>
  );
};
const FLOW = ["Written brief", "Kreflux Agent", "Commit to inspect"];

export const Team: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const a1 = t.at("a1");
  const a2 = t.at("a2");
  const a3 = t.at("a3");
  const guard = t.at("a2", 0.34);
  const jolt = shake(frame, guard + 8, 14);
  const pulse = ((frame - a1) % 48) / 48;
  return (
    <Scene frames={t.frames}>
      <Tilt at={6} ry={20} rx={8} style={{ position: "absolute", left: 130, top: 170, width: 870 }}>
        <Tile style={{ gap: 16, padding: "30px 32px", boxShadow: `0 40px 120px rgba(0, 0, 0, 0.7), 0 0 120px ${gold(0.06)}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 13, height: 13, borderRadius: 13, background: "rgba(255, 255, 255, 0.16)" }} />
            ))}
            <Mono style={{ marginLeft: 12, color: C.muted, fontSize: 22 }}>git log, WCTD/hackathon-2026-team-01</Mono>
          </div>
          {commits.map((commit, i) => {
            const start = a1 + 6 + i * 9;
            const typed = Math.max(0, Math.round((frame - start) * 5));
            const typing = typed > 0 && typed < commit.subject.length;
            return (
              <div key={commit.hash} style={{ display: "flex", gap: 18, fontSize: 23, lineHeight: 1.35, opacity: frame >= start ? 1 : 0 }}>
                <Mono style={{ color: C.gold, textShadow: typing ? `0 0 18px ${gold(0.9)}` : undefined }}>{commit.hash}</Mono>
                <div style={{ position: "relative", flex: 1 }}>
                  <Mono style={{ visibility: "hidden" }}>{commit.subject}</Mono>
                  <Mono style={{ position: "absolute", left: 0, top: 0, right: 0, color: C.text }}>
                    {commit.subject.slice(0, typed)}
                    {typing ? <span style={{ color: C.gold }}>|</span> : null}
                  </Mono>
                  {"coauthor" in commit ? <Trailer at={t.at("a1", 0.36)} text={`Co-Authored-By: ${commit.coauthor}`} /> : null}
                </div>
              </div>
            );
          })}
        </Tile>
      </Tilt>
      <div style={{ position: "absolute", left: 1060, top: 170, width: 730, transform: `translate(${jolt.x}px, ${jolt.y}px)` }}>
        <Rise at={4}>
          <Eyebrow>AI as a teammate</Eyebrow>
        </Rise>
        <div style={{ position: "relative", marginTop: 26, height: 560 }}>
          <Rise at={a1} out={a2 - 8} style={{ ...panel, display: "flex", flexDirection: "column", gap: 14 }}>
            {FLOW.map((step, i) => (
              <Tilt key={step} at={t.at("a1", 0.3 + i * 0.22)} ry={-24} seed={i}>
                <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 24, height: 104, padding: "0 30px", borderRadius: 26, background: C.surface, border: `1px solid ${i === 2 ? gold(0.55) : C.line}` }}>
                  <Mono style={{ width: 90, color: C.muted, fontSize: 22 }}>{["brief", "agent", "commit"][i]}</Mono>
                  <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em", color: i === 1 ? C.gold : undefined }}>{step}</div>
                  {i === 1 ? <LogoMark at={t.at("a1", 0.3 + i * 0.22) + 6} /> : null}
                  <Shine at={t.at("a1", 0.3 + i * 0.22) + 8} radius={26} />
                </div>
              </Tilt>
            ))}
            <div style={{ position: "absolute", left: -26, top: 52, height: 236, width: 2, background: "rgba(255, 255, 255, 0.12)" }} />
            <div style={{ position: "absolute", left: -32, top: 52 + pulse * 236 - 7, width: 14, height: 14, borderRadius: 14, background: C.gold, opacity: frame > t.at("a1", 0.3) ? Math.sin(Math.PI * pulse) : 0, boxShadow: `0 0 22px ${gold(0.9)}` }} />
          </Rise>
          <Rise at={a2} out={a3 - 8} style={panel}>
            <Mono style={{ color: C.muted, fontSize: 22 }}>What it taught the team</Mono>
            <Heading size={96} style={{ marginTop: 16 }}>
              <Words text="A prompt is" at={a2 + 2} chrome />
            </Heading>
            <div style={{ position: "relative" }}>
              <Slam at={guard} from={2.2} split style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.04, letterSpacing: "-0.045em", color: C.gold, transformOrigin: "20% 50%" }}>
                not a guard.
              </Slam>
              <Shock at={guard + 8} size={1200} style={{ left: 260 }} />
              <Sparks at={guard + 8} seed="guard" count={30} power={340} style={{ left: 260 }} />
            </div>
            <div style={{ marginTop: 26, fontSize: 34, lineHeight: 1.3, color: C.muted, letterSpacing: "-0.015em" }}>
              <Words text="So the answer was moved out of the model's reach." at={t.at("a2", 0.56)} stagger={2} />
            </div>
          </Rise>
          <div style={{ ...panel, display: "flex", flexDirection: "column", gap: 18 }}>
            <Tilt at={a3} ry={-20}>
              <Tile style={{ gap: 10 }}>
                <Mono style={{ color: C.muted, fontSize: 22 }}>This video</Mono>
                <div style={{ fontSize: 38, fontWeight: 600, letterSpacing: "-0.03em" }}>Built in code. Synthetic voice.</div>
                <Shine at={a3 + 8} />
              </Tile>
            </Tilt>
            <Tilt at={a3 + 8} ry={20} seed={2}>
              <Tile style={{ gap: 14 }}>
                <Mono style={{ color: C.muted, fontSize: 22 }}>WCTD 2026 Hackathon, Team 01</Mono>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  {TEAM.map((name, i) => {
                    const k = pop(frame, a3 + 18 + i * 5, 11, 200);
                    return (
                      <div key={name} style={{ opacity: Math.min(1, k), transform: `scale(${k})` }}>
                        <Chip style={{ fontSize: 28, color: C.text, borderColor: gold(0.45) }}>{name}</Chip>
                      </div>
                    );
                  })}
                </div>
                <Shine at={a3 + 36} />
              </Tile>
            </Tilt>
          </div>
        </div>
      </div>
    </Scene>
  );
};

const LogoMark: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const k = pop(frame, at, 12, 180);
  return (
    <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10, opacity: Math.min(1, k), transform: `scale(${k})` }}>
      <Chip solid style={{ fontSize: 20 }}>
        credited in git log
      </Chip>
    </div>
  );
};

const fadeLeft = "linear-gradient(90deg, transparent 0%, #000000 22%)";

export const Close: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const c1 = t.at("c1");
  const next = t.at("c1", 0.55);
  const glint = ramp(frame, next, 30);
  return (
    <Scene frames={t.frames}>
      <Art src="art/hero-ladder.webp" frames={t.frames} style={{ left: 850, top: -40, width: 1130, height: 1130, WebkitMaskImage: fadeLeft, maskImage: fadeLeft }} from={1.2} to={1.04} />
      <Rays at={c1 - 6} style={{ left: 1420, top: 500 }} />
      <AbsoluteFill style={{ padding: "0 130px 150px", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <LogoDraw at={c1 - 6} size={64} />
          <span style={{ fontSize: 60, fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 1 }}>
            <Words text="Kreationale" by="char" at={c1} stagger={2} length={14} />
          </span>
        </div>
        <Heading size={132} style={{ marginTop: 26 }}>
          <Words text="Find the" at={t.at("c1", 0.4)} chrome />
          <br />
          <Words text="next step." at={next} stagger={5} color={C.gold} style={{ textShadow: glint > 0 ? `0 0 ${70 * (1 - glint) + 18}px ${gold(0.5)}` : undefined }} />
        </Heading>
        <Rise at={t.at("c1", 1) + 6} style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 40 }}>
          <Mono style={{ fontSize: 26, color: C.text }}>yellow-water-02ee2300f.4.azurestaticapps.net</Mono>
          <Mono style={{ fontSize: 26, color: C.muted }}>github.com/WCTD/hackathon-2026-team-01</Mono>
        </Rise>
        <Rise at={t.at("c1", 1) + 18} style={{ marginTop: 30, maxWidth: 640, fontSize: 28, lineHeight: 1.35, color: C.muted, letterSpacing: "-0.01em" }}>
          WCTD 2026 Hackathon Team 01. Built for UN SDG 4, quality education.
        </Rise>
      </AbsoluteFill>
    </Scene>
  );
};
