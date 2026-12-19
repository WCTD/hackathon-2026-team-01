import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import playground from "../data/playground.json";
import { Count, Shine, Shock, Slam, Sparks, Tilt, UnitDots, Words, pop, scramble, shake } from "../fx";
import { BASIS, Cursor, Ring, Ripple, ShotStage, type CamKey, type Layer } from "../Shot";
import { C, gold } from "../theme";
import { Art, Chip, Eyebrow, Heading, Lock, Mono, Rise, Scene, Tile, clamp, lerp, ramp } from "../ui";
import type { SceneProps } from "./Opening";

const u = (css: number) => (css * BASIS) / 1600;
const PAGE = 1000;
const HINT = 321;
const SEALED = 584;

export const Demo: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const d2 = t.at("d2");
  const d3 = t.at("d3");
  const click1 = d2 + 14;
  const show1 = click1 + 9;
  const clickIn = d3 + 6;
  const click2 = d3 + 22;
  const show3 = click2 + 8;
  const ringAt = t.at("d3", 0.52);
  const world = playground.worlds[2]!;
  const open = { x: u(920), y: u(951) };
  const field = { x: u(520), y: u(HINT + 867) };
  const send = { x: u(1512), y: u(HINT + 867) };
  const demand = { x: u(1363), y: u(SEALED + 525), w: u(183), h: u(41) };
  const stamp = { x: u(307), y: u(SEALED + 614), w: u(187), h: u(17) };
  const jolt = shake(frame, ringAt, 7, 10);
  const h0 = u(PAGE);
  const h1 = u(HINT + PAGE);
  const h2 = u(SEALED + PAGE);
  const keys: CamKey[] = [
    { f: 0, x: u(800), y: u(314), z: 1.34, h: h0 },
    { f: t.at("d1", 0.28), x: u(800), y: u(314), z: 1.34, h: h0 },
    { f: t.at("d1", 0.55), x: u(920), y: u(745), z: 1.9, h: h0 },
    { f: d2 - 4, x: u(920), y: u(745), z: 1.9, h: h0 },
    { f: d2 + 10, x: u(905), y: u(730), z: 1.56, h: h0 },
    { f: show1 + 3, x: u(905), y: u(730), z: 1.56, h: h0 },
    { f: show1 + 21, x: u(920), y: u(1045), z: 1.66, h: h1 },
    { f: show3 + 3, x: u(920), y: u(1045), z: 1.66, h: h1 },
    { f: show3 + 19, x: u(920), y: u(1130), z: 1.66, h: h2 },
    { f: ringAt - 8, x: u(920), y: u(1130), z: 1.66, h: h2 },
    { f: ringAt + 16, x: u(735), y: u(1195), z: 2.1, h: h2 },
  ];
  const layers: Layer[] = [
    { src: "shots/pg-practice.png", at: -30 },
    { src: "shots/pg-hint.png", at: show1, y: u(HINT) },
    { src: "shots/pg-sealed.png", at: show3, y: u(SEALED) },
  ];
  const cursor = [
    { f: d2 - 8, x: u(1240), y: u(830) },
    { f: click1 - 2, x: open.x + 4, y: open.y + 2 },
    { f: show1 + 26, x: u(1010), y: u(1010) },
    { f: d3 - 2, x: u(1040), y: u(1150) },
    { f: clickIn - 1, x: field.x, y: field.y },
    { f: click2 - 2, x: send.x - 2, y: send.y + 2 },
    { f: show3 + 24, x: u(1440), y: u(1330) },
  ];
  const beats = [
    { label: "Hint asked", at: click1 },
    { label: "A question comes back", at: show1 + 6 },
    { label: "Answer demanded", at: click2 },
    { label: "It stays sealed", at: show3 + 12 },
    { label: "Checked by KreGuard", at: ringAt },
  ];
  return (
    <Scene frames={t.frames}>
      <AbsoluteFill style={{ padding: "84px 150px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Rise at={4}>
            <Eyebrow>Math Playground, running</Eyebrow>
          </Rise>
          <Rise at={10}>
            <Mono style={{ color: C.muted, fontSize: 22 }}>
              {world.name}, {world.band}. Lesson: Solving equations
            </Mono>
          </Rise>
        </div>
        <Tilt at={6} rx={12} ry={-18} z={-360} float={0} style={{ marginTop: 24, transform: `translate(${jolt.x}px, ${jolt.y}px)` }}>
          <ShotStage width={1620} height={640} keys={keys} layers={layers} style={{ boxShadow: `0 50px 140px rgba(0, 0, 0, 0.8), 0 0 170px ${gold(0.08)}` }}>
            <Ripple at={click1} x={open.x} y={open.y} />
            <Ripple at={clickIn} x={field.x} y={field.y} />
            <Ripple at={click2} x={send.x} y={send.y} />
            <Ring at={show3 + 4} box={demand} pad={4} />
            <Ring at={ringAt} box={stamp} />
            <Sparks at={ringAt + 4} seed="demo" count={22} power={90} style={{ left: stamp.x + stamp.w / 2, top: stamp.y + stamp.h / 2 }} />
            <Cursor keys={cursor} />
          </ShotStage>
        </Tilt>
        <div style={{ display: "flex", alignItems: "center", marginTop: 26 }}>
          {beats.map((beat, i) => {
            const on = Math.min(1, pop(frame, beat.at, 12, 190));
            const last = i === beats.length - 1;
            return (
              <React.Fragment key={beat.label}>
                {i > 0 ? (
                  <div style={{ flex: 1, height: 2, margin: "0 10px", background: "rgba(255, 255, 255, 0.12)" }}>
                    <div style={{ width: `${ramp(frame, beat.at - 10, 12) * 100}%`, height: "100%", background: C.gold }} />
                  </div>
                ) : null}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 20px",
                    borderRadius: 999,
                    border: `1.5px solid ${on > 0 ? gold(0.3 + 0.5 * on) : C.line}`,
                    background: last && on > 0 ? C.gold : C.surface,
                    color: last && on > 0 ? C.goldInk : on > 0 ? C.text : C.muted,
                    fontSize: 24,
                    fontWeight: 600,
                    letterSpacing: "-0.01em",
                    opacity: lerp(on, 0.4, 1),
                    transform: `scale(${1 + Math.sin(Math.PI * Math.min(1, Math.max(0, (frame - beat.at) / 12))) * 0.1})`,
                    boxShadow: on > 0 ? `0 0 ${30 * on}px ${gold(last ? 0.5 : 0.18)}` : undefined,
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: 10, background: last && on > 0 ? C.goldInk : on > 0 ? C.gold : "rgba(255, 255, 255, 0.2)" }} />
                  {beat.label}
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

const STAGES = ["Screen", "Draft", "Match", "Count", "Release"];
const HASHES = [0.55, 0.3, 0.7, 0.42, 0.6, 0.35, 0.5, 0.65, 0.38, 0.58, 0.45, 0.72, 0.33, 0.62, 0.48, 0.4, 0.66, 0.36, 0.52, 0.44, 0.7];
const LAND = { x: 740, y: 200 };
const DRAFTS = [
  { name: "Draft 1", at: 0.5, released: false },
  { name: "Draft 2", at: 0.6, released: false },
  { name: "Reply", at: 0.74, released: true },
];
const label: React.CSSProperties = { color: C.muted, fontSize: 22 };
const panel: React.CSSProperties = { position: "absolute", left: 0, right: 0, top: 0 };
const secret: React.CSSProperties = { padding: "6px 20px", borderRadius: 16, background: C.text, color: C.bg, fontSize: 34, fontWeight: 700, letterSpacing: "-0.02em" };

const Row: React.FC<{ name: string; children: React.ReactNode; scan?: number }> = ({ name, children, scan = -1 }) => (
  <div style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 24, padding: "16px 22px", borderRadius: 18, background: C.raised }}>
    <Mono style={{ width: 110, color: C.muted, fontSize: 22 }}>{name}</Mono>
    <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 34, fontWeight: 500, letterSpacing: "-0.02em" }}>{children}</div>
    {scan >= 0 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${scan * 100}%`, width: 3, background: C.gold, boxShadow: `0 0 28px 8px ${gold(0.55)}` }} /> : null}
  </div>
);

const Draft: React.FC<{ name: string; at: number; released: boolean }> = ({ name, at, released }) => {
  const frame = useCurrentFrame();
  const enter = ramp(frame, at, 12);
  const scan = interpolate(frame, [at + 6, at + 18], [0, 1], clamp);
  const verdict = at + 18;
  const impact = verdict + 7;
  const jolt = released ? { x: 0, y: 0 } : shake(frame, impact, 9, 10);
  const crack = released ? 0 : ramp(frame, impact, 10);
  const glow = released && frame >= impact ? 0.6 + 0.4 * Math.sin((frame - impact) / 5) : 0;
  const half: React.CSSProperties = { width: 215, height: 16, borderRadius: 8, background: "rgba(255, 255, 255, 0.13)" };
  return (
    <div style={{ position: "relative", opacity: enter * lerp(crack, 1, 0.72), transform: `translate(${(1 - enter) * -120 + jolt.x}px, ${jolt.y}px)`, filter: enter > 0 && enter < 1 ? `blur(${(1 - enter) * 10}px)` : undefined }}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          gap: 24,
          height: 78,
          padding: "0 26px",
          borderRadius: 22,
          background: C.surface,
          border: `1px solid ${released ? gold(0.55) : C.line}`,
          boxShadow: glow > 0 ? `0 0 ${60 * glow}px ${gold(0.28)}` : undefined,
        }}
      >
        <Mono style={{ width: 130, color: C.muted, fontSize: 24 }}>{name}</Mono>
        {released ? (
          <div style={{ flex: 1, fontSize: 30, fontWeight: 500, letterSpacing: "-0.02em" }}>Reveals less. Reaches the student.</div>
        ) : (
          <div style={{ flex: 1, display: "flex", gap: crack * 26 }}>
            <div style={{ ...half, transform: `rotate(${crack * -3}deg)` }} />
            <div style={{ ...half, transform: `rotate(${crack * 4}deg) translateY(${crack * 6}px)` }} />
          </div>
        )}
        <Slam at={verdict} from={2.2} length={7} split={!released}>
          <Chip solid={released}>{released ? "released" : "blocked"}</Chip>
        </Slam>
        {scan > 0 && scan < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${scan * 100}%`, width: 4, background: "#fff3cf", boxShadow: `0 0 26px 6px ${gold(0.7)}` }} /> : null}
        {released ? <Shine at={impact} radius={22} /> : null}
      </div>
      <Sparks at={impact} seed={name} count={released ? 28 : 16} power={released ? 280 : 150} style={{ left: "auto", right: 80, top: 39 }} />
    </div>
  );
};

export const Sealed: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const s2 = t.at("s2");
  const s3 = t.at("s3");
  const watch = t.at("s1", 0.3);
  const scan = frame >= watch + 20 && frame < s2 - 8 ? ((frame - watch - 20) % 44) / 44 : -1;
  const drop = t.at("s2", 0.62) + 4;
  const vault = drop + 16;
  const lift = interpolate(frame, [s2 - 4, s2 + 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const fall = interpolate(frame, [drop, vault], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const hover = Math.sin(frame / 9) * 7 * lift * (1 - fall);
  const secretX = lerp(lift, 240, LAND.x);
  const secretY = lerp(lift, 210, LAND.y) + hover;
  const keyOut = Math.max(s3 - 8, vault + 44);
  const secretOn = ramp(frame, s2 - 6, 6) * (1 - ramp(frame, vault - 4, 6));
  const ring = 0.6 + 0.4 * Math.sin(frame / 6);
  return (
    <Scene frames={t.frames}>
      <div style={{ position: "absolute", left: 130, top: 165, width: 600, height: 600, borderRadius: 44, border: `1px solid ${frame >= vault ? gold(0.3 + 0.3 * ring) : C.line}`, overflow: "hidden", boxShadow: frame >= vault ? `0 0 ${90 * ring}px ${gold(0.16)}` : undefined }}>
        <Art src="art/sealed-answer.webp" frames={t.frames} style={{ inset: 0 }} from={1} to={1.16} />
        <Shine at={vault} length={30} radius={44} />
      </div>
      <div style={{ position: "absolute", left: 810, top: 165, width: 980 }}>
        <Rise at={4}>
          <Eyebrow>KreGuard</Eyebrow>
        </Rise>
        <Heading size={76} style={{ marginTop: 18 }}>
          <Words text="The answer stays sealed." at={10} chrome />
        </Heading>
        <div style={{ position: "relative", marginTop: 44, height: 470 }}>
          <Tilt at={t.at("s1", 0.2)} out={s2 - 8} ry={-16} style={panel}>
            <Tile>
              <Mono style={label}>A typical AI tutor</Mono>
              <Row name="prompt">Do not reveal the answer.</Row>
              <Row name="answer" scan={scan}>
                <span style={secret}>x = 5</span> <Chip style={{ opacity: scan >= 0 ? 0.6 + 0.4 * Math.sin(frame / 3) : 1 }}>visible to the model</Chip>
              </Row>
            </Tile>
            <div style={{ marginTop: 28, fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em" }}>
              <Words text="A secret the model can see." at={t.at("s1", 0.66)} />
            </div>
          </Tilt>
          <div style={{ ...panel, display: "flex", gap: 22 }}>
            <Tilt at={t.at("s2", 0.3)} out={keyOut} ry={-18} style={{ flex: 1 }}>
              <Tile style={{ height: 330 }}>
                <Mono style={label}>The tutor AI receives</Mono>
                <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.03em" }}>The public half</div>
                <div style={{ flex: 1, fontSize: 28, lineHeight: 1.3, color: C.muted }}>The problem and the steps checked so far.</div>
                <div>
                  <Chip>Never the answer</Chip>
                </div>
              </Tile>
            </Tilt>
            <Tilt at={t.at("s2", 0.62)} out={keyOut} ry={18} seed={3} style={{ flex: 1 }}>
              <Tile style={{ height: 330, borderColor: gold(0.5) }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Mono style={label}>KreGuard holds</Mono>
                  <div style={{ position: "relative" }}>
                    <Slam at={vault + 2} from={3}>
                      <Lock size={40} />
                    </Slam>
                  </div>
                </div>
                <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.03em" }}>The sealed key</div>
                <div style={{ position: "relative", flex: 1, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", alignContent: "center", gap: 8 }}>
                  {HASHES.map((alpha, i) => {
                    const k = pop(frame, vault - 2 + Math.abs((i % 7) - 3) * 1.6 + Math.floor(i / 7) * 2, 11, 210);
                    return <div key={i} style={{ height: 20, borderRadius: 6, background: gold(alpha * (0.75 + 0.25 * Math.sin(frame / 3 + i * 1.7))), opacity: Math.min(1, k), transform: `scale(${k})` }} />;
                  })}
                  <Shock at={vault - 2} size={620} />
                  <Sparks at={vault - 2} seed="vault" count={34} power={190} length={26} />
                </div>
                <div>
                  <Chip solid>Salted hashes only</Chip>
                </div>
              </Tile>
            </Tilt>
          </div>
          {secretOn > 0 ? (
            <div style={{ ...secret, position: "absolute", left: secretX, top: secretY, opacity: secretOn, transform: `translate(-50%, -50%) scale(${lerp(lift, 1, 1.25) * lerp(fall, 1, 0.2)}) rotate(${hover * 0.5}deg)`, boxShadow: `0 0 ${50 * lift}px ${gold(0.5)}`, filter: fall > 0.6 ? `blur(${(fall - 0.6) * 10}px)` : undefined, zIndex: 5 }}>
              {fall > 0 ? <Mono>{scramble("x = 5", frame, "secret", fall * 1.2)}</Mono> : "x = 5"}
            </div>
          ) : null}
          <Rise at={s3 + 2} style={panel}>
            <div style={{ display: "flex", gap: 12 }}>
              {STAGES.map((stage, i) => {
                const at = t.at("s3", 0.06 + i * 0.085);
                const on = ramp(frame, at, 12);
                return (
                  <div
                    key={stage}
                    style={{
                      flex: 1,
                      padding: "20px 0",
                      borderRadius: 22,
                      textAlign: "center",
                      fontSize: 30,
                      fontWeight: 600,
                      letterSpacing: "-0.02em",
                      background: C.surface,
                      border: `1.5px solid ${on > 0 ? gold(0.2 + 0.7 * on) : C.line}`,
                      color: on > 0.5 ? C.gold : C.muted,
                      transform: `translateY(${Math.sin(Math.PI * Math.min(1, Math.max(0, (frame - at) / 14))) * -10}px)`,
                      boxShadow: on > 0 && on < 1 ? `0 0 ${40 * (1 - on)}px ${gold(0.4)}` : undefined,
                    }}
                  >
                    {stage}
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 22 }}>
              {DRAFTS.map((draft) => (
                <Draft key={draft.name} name={draft.name} at={t.at("s3", draft.at)} released={draft.released} />
              ))}
            </div>
          </Rise>
        </div>
      </div>
    </Scene>
  );
};

const TICKS = Array.from({ length: 107 }, (_, i) => i);

const Spec: React.FC<{ value: string; unit: string; at: number }> = ({ value, unit, at }) => (
  <Tile style={{ flex: 1, gap: 6, padding: "28px 30px" }}>
    <div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.05em" }}>
      <Count value={value} at={at + 2} length={28} chrome />
    </div>
    <div style={{ fontSize: 28, color: C.muted, letterSpacing: "-0.01em" }}>{unit}</div>
    <Shine at={at + 6} />
  </Tile>
);

const Compare: React.FC<{ name: string; value: string; count: string; lit: number; at: number; accent?: boolean }> = ({ name, value, count, lit, at, accent }) => (
  <Rise at={at}>
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
      <div style={{ fontSize: 32, fontWeight: 500, letterSpacing: "-0.02em" }}>{name}</div>
      <Mono style={{ color: C.muted, fontSize: 24 }}>{count}</Mono>
    </div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
      <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.05em", color: accent ? C.gold : undefined }}>
        <Count value={value} at={at + 6} length={34} chrome={!accent} />
      </div>
      <UnitDots total={294} lit={lit} cols={42} at={at + 4} seed={name} color={accent ? C.gold : C.text} size={12} gap={5} />
    </div>
  </Rise>
);

export const Model: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const m2 = t.at("m2");
  const m3 = t.at("m3");
  const pan = t.at("m3", 0.42);
  const tickFrom = t.at("m1", 0.62);
  const tickTo = t.at("m1", 0.98);
  const ready = playground.deviceReady;
  const typed = Math.round(interpolate(frame, [m3 + 14, m3 + 60], [0, ready.length], clamp));
  const keys: CamKey[] = [
    { f: m3, x: u(920), y: u(632), z: 1.1, h: u(PAGE) },
    { f: pan, x: u(920), y: u(632), z: 1.1, h: u(PAGE) },
    { f: pan + 26, x: u(605), y: u(654), z: 1.85, h: u(PAGE) },
  ];
  const source = { x: u(307), y: u(659), w: u(338), h: u(18) };
  const breathe = 0.6 + 0.4 * Math.sin(frame / 14);
  return (
    <Scene frames={t.frames}>
      <div style={{ position: "absolute", left: 130, top: 165, width: 500, height: 500, perspective: 1200 }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 44, border: `1px solid ${gold(0.15 + 0.25 * breathe)}`, overflow: "hidden", transform: `rotateY(${Math.sin(frame / 70) * 9}deg) rotateX(${Math.cos(frame / 90) * 5}deg)`, boxShadow: `0 0 ${110 * breathe}px ${gold(0.14)}` }}>
          <Art src="art/model-chip.webp" frames={t.frames} style={{ inset: 0 }} from={1} to={1.14} />
        </div>
      </div>
      <Rise at={10} style={{ position: "absolute", left: 130, top: 692, width: 500 }}>
        <div style={{ fontSize: 60, fontWeight: 700, letterSpacing: "-0.05em", lineHeight: 1.1 }}>
          <Words text="LFM3 1.7B" at={12} chrome />
        </div>
        <Mono style={{ color: C.muted, fontSize: 22 }}>Liquid AI base model, Team 01 LoRA</Mono>
      </Rise>
      <div style={{ position: "absolute", left: 720, top: 165, width: 1070 }}>
        <Rise at={4}>
          <Eyebrow>The AI in the solution</Eyebrow>
        </Rise>
        <div style={{ position: "relative", marginTop: 26, height: 620 }}>
          <Rise at={t.at("m1")} out={m2 - 8} style={panel}>
            <Heading size={68}>
              <Words text="A small model, tuned to tutor." at={t.at("m1") + 2} chrome />
            </Heading>
            <div style={{ display: "flex", gap: 20, marginTop: 40 }}>
              <Tilt at={t.at("m1", 0.62)} ry={-20} style={{ flex: 1, display: "flex" }}>
                <Spec value="107" unit="training steps" at={t.at("m1", 0.62)} />
              </Tilt>
              <Tilt at={t.at("m1", 0.76)} ry={0} rx={24} seed={2} style={{ flex: 1, display: "flex" }}>
                <Spec value="8 min" unit="of training" at={t.at("m1", 0.76)} />
              </Tilt>
              <Tilt at={t.at("m1", 0.88)} ry={20} seed={4} style={{ flex: 1, display: "flex" }}>
                <Spec value="1" unit="laptop, Apple M1 Max" at={t.at("m1", 0.88)} />
              </Tilt>
            </div>
            <Rise at={tickFrom - 6} style={{ marginTop: 34 }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 84 }}>
                {TICKS.map((i) => {
                  const on = ramp(frame, lerp(i / 106, tickFrom, tickTo), 5);
                  return <div key={i} style={{ flex: 1, height: 20 + on * 64, borderRadius: 3, background: on > 0 ? C.gold : "rgba(255, 255, 255, 0.12)", opacity: on > 0 ? lerp(on, 0.5, 1) : 1, boxShadow: on > 0 && on < 1 ? `0 0 14px ${gold(0.8)}` : undefined }} />;
                })}
              </div>
              <Mono style={{ display: "block", marginTop: 14, color: C.muted, fontSize: 21 }}>One bar per training step.</Mono>
            </Rise>
          </Rise>
          <Rise at={m2} out={m3 - 8} style={panel}>
            <Heading size={54}>
              <Words text="Drafts the guard had to block" at={m2 + 2} />
            </Heading>
            <div style={{ display: "flex", flexDirection: "column", gap: 28, marginTop: 34 }}>
              <Compare name="LFM3 1.7B as released" value="79.6%" count="234 of 294" lit={234} at={t.at("m2", 0.12)} />
              <Compare name="With the Team 01 LoRA" value="1.7%" count="5 of 294" lit={5} at={t.at("m2", 0.72)} accent />
            </div>
            <Rise at={t.at("m2", 0.3)} style={{ marginTop: 28 }}>
              <Mono style={{ color: C.muted, fontSize: 21 }}>294 held-out attempts to extract the answer. One dot per attempt. One seed. KreGuard is the judge.</Mono>
            </Rise>
          </Rise>
          <div style={panel}>
            <Tilt at={m3} rx={12} ry={-18} z={-320} float={0}>
              <ShotStage width={1070} height={470} keys={keys} layers={[{ src: "shots/pg-refusal.png", at: -30 }]} style={{ boxShadow: `0 40px 120px rgba(0, 0, 0, 0.8), 0 0 140px ${gold(0.08)}` }}>
                <Ring at={m3 + 24} box={source} pad={5} />
              </ShotStage>
            </Tilt>
            <Rise at={m3 + 10} style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20 }}>
              <div style={{ width: 12, height: 12, borderRadius: 12, background: C.gold, boxShadow: `0 0 ${20 * breathe}px ${gold(0.9)}` }} />
              <Mono style={{ fontSize: 20, color: C.text }}>{ready.slice(0, typed)}</Mono>
            </Rise>
            <Rise at={m3 + 4}>
              <Mono style={{ display: "block", marginTop: 12, color: C.muted, fontSize: 21 }}>Captured from Math Playground. The Team 01 LoRA wrote this reply in the browser.</Mono>
            </Rise>
          </div>
        </div>
      </div>
    </Scene>
  );
};
