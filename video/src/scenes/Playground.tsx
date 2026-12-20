import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import playground from "../data/playground.json";
import { Shine, Tilt, Words, pop } from "../fx";
import { BASIS, ShotStage, type CamKey } from "../Shot";
import { C, gold } from "../theme";
import { Eyebrow, Heading, Mono, Rise, Scene, lerp } from "../ui";
import type { SceneProps } from "./Opening";

const u = (css: number) => (css * BASIS) / 1600;
const PAGE = u(1000);
const WORLDS = playground.worlds;
const LESSONS = WORLDS.reduce((sum, world) => sum + world.lessons.length, 0);

const TOYS = [
  { name: "Times-table chart", note: "Every fact to 12 \u00d7 12", src: "shots/pg-chart.png", x: 760, y: 560, z: 0.9, cue: 0.38 },
  { name: "Times circle", note: "Join n to n \u00d7 k. Slide k.", src: "shots/pg-circle.png", x: 1186, y: 372, z: 0.72, cue: 0.54 },
  { name: "Fraction pizza", note: "Slice, then compare.", src: "shots/pg-pizza.png", x: 1100, y: 358, z: 0.72, cue: 0.69 },
  { name: "Prime hunt", note: "Multiples out. Primes stay.", src: "shots/pg-primes.png", x: 1187, y: 368, z: 0.7, cue: 0.84 },
];

export const Playground: React.FC<SceneProps> = ({ t }) => {
  const frame = useCurrentFrame();
  const g1 = t.at("g1");
  const g2 = t.at("g2");
  const swap = t.at("g1", 0.42);
  const keys: CamKey[] = [
    { f: 0, x: u(858), y: u(500), z: 0.9, h: PAGE },
    { f: g1 + 6, x: u(858), y: u(500), z: 0.9, h: PAGE },
    { f: swap - 4, x: u(880), y: u(620), z: 1.2, h: PAGE },
    { f: swap + 18, x: u(935), y: u(500), z: 0.92, h: PAGE },
    { f: g2 - 4, x: u(935), y: u(560), z: 1, h: PAGE },
  ];
  return (
    <Scene frames={t.frames}>
      <AbsoluteFill style={{ padding: "84px 150px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Rise at={4}>
            <Eyebrow>The platform</Eyebrow>
          </Rise>
          <Rise at={10}>
            <Mono style={{ color: C.muted, fontSize: 22 }}>
              Math Playground: {WORLDS.length} worlds, {LESSONS} lessons. Captured from the site.
            </Mono>
          </Rise>
        </div>
        <div style={{ position: "relative", marginTop: 26 }}>
          <Rise at={2} out={g2 - 12} style={{ position: "absolute", left: 0, right: 0, top: 0, display: "flex", gap: 40 }}>
            <div style={{ width: 700 }}>
              <Heading size={64}>
                <Words text="Six worlds." at={g1} chrome />
                <br />
                <Words text="Counting to calculus." at={g1 + 10} chrome />
              </Heading>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 30 }}>
                {WORLDS.map((world, i) => {
                  const on = Math.min(1, pop(frame, t.at("g1", 0.3 + i * 0.1), 14, 180));
                  return (
                    <div
                      key={world.name}
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 18,
                        padding: "12px 22px",
                        borderRadius: 18,
                        border: `1px solid ${on > 0 ? gold(0.14 + 0.22 * on) : C.line}`,
                        background: C.surface,
                        opacity: lerp(on, 0.22, 1),
                        transform: `translateX(${(1 - on) * 26}px)`,
                      }}
                    >
                      <Mono style={{ width: 112, textAlign: "right", color: C.gold, fontSize: 22 }}>{world.depth}</Mono>
                      <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.02em" }}>{world.name}</div>
                      <div style={{ marginLeft: "auto", fontSize: 23, color: C.muted }}>{world.band}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <Tilt at={4} rx={10} ry={-16} z={-320} float={0.6} style={{ flex: 1 }}>
              <ShotStage
                width={880}
                height={640}
                keys={keys}
                layers={[
                  { src: "shots/pg-home.png", at: -30 },
                  { src: "shots/pg-courses.png", at: swap },
                ]}
                style={{ boxShadow: `0 50px 140px rgba(0, 0, 0, 0.8), 0 0 170px ${gold(0.08)}` }}
              />
            </Tilt>
          </Rise>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
            <Heading size={64}>
              <Words text="Every idea comes with something to move." at={g2} chrome />
            </Heading>
            <div style={{ display: "flex", gap: 24, marginTop: 38 }}>
              {TOYS.map((toy, i) => {
                const at = t.at("g2", toy.cue) - 6;
                return (
                  <Tilt key={toy.name} at={at} rx={14} ry={i % 2 ? 22 : -22} seed={i + 1} style={{ flex: 1 }}>
                    <div style={{ position: "relative", overflow: "hidden", borderRadius: 30, border: `1px solid ${gold(0.22)}`, background: C.surface, boxShadow: `0 40px 110px rgba(0, 0, 0, 0.75), 0 0 90px ${gold(0.07)}` }}>
                      <ShotStage
                        width={385}
                        height={330}
                        keys={[
                          { f: at, x: u(toy.x), y: u(toy.y), z: toy.z, h: PAGE },
                          { f: t.frames, x: u(toy.x), y: u(toy.y), z: toy.z * 1.1, h: PAGE },
                        ]}
                        layers={[{ src: toy.src, at: -30 }]}
                        style={{ borderRadius: 0, border: "none" }}
                      />
                      <div style={{ padding: "20px 24px 24px" }}>
                        <div style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.02em" }}>{toy.name}</div>
                        <Mono style={{ display: "block", marginTop: 8, color: C.muted, fontSize: 19 }}>{toy.note}</Mono>
                      </div>
                      <Shine at={at + 8} />
                    </div>
                  </Tilt>
                );
              })}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};
