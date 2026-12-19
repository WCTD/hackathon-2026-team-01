import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, CHROME, MONO, gold } from "./theme";

export const ease = Easing.bezier(0.2, 0.7, 0.2, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ramp = (frame: number, at: number, length = 16) => interpolate(frame, [at, at + length], [0, 1], { ...clamp, easing: ease });
export const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

type Kids = { children?: React.ReactNode; style?: React.CSSProperties };

export const Scene: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const frame = useCurrentFrame();
  const enter = ramp(frame, 0, 13);
  const exit = interpolate(frame, [frames - 10, frames], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const scale = interpolate(frame, [0, frames], [1, 1.03], clamp) * lerp(enter, 1.1, 1) * lerp(exit, 1, 1.08);
  const blur = (1 - enter) * 18 + exit * 14;
  return <AbsoluteFill style={{ opacity: Math.min(enter, 1 - exit), transform: `scale(${scale})`, filter: blur > 0.05 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const Rise: React.FC<Kids & { at: number; length?: number; dy?: number; blur?: number; out?: number }> = ({ at, length = 18, dy = 26, blur = 12, out, style, children }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, length);
  const q = out === undefined ? 0 : ramp(frame, out, 10);
  return (
    <div
      style={{
        ...style,
        opacity: p * (1 - q),
        transform: `translateY(${(1 - p) * dy - q * 16}px)`,
        filter: p > 0 && p < 1 ? `blur(${(1 - p) * blur}px)` : undefined,
      }}
    >
      {children}
    </div>
  );
};

export const Chrome: React.FC<Kids> = ({ children, style }) => (
  <span style={{ backgroundImage: CHROME, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingBottom: "0.14em", ...style }}>{children}</span>
);

export const Eyebrow: React.FC<Kids> = ({ children, style }) => (
  <div style={{ color: C.gold, fontSize: 30, fontWeight: 600, letterSpacing: "-0.01em", ...style }}>{children}</div>
);

export const Mono: React.FC<Kids> = ({ children, style }) => <span style={{ fontFamily: MONO, ...style }}>{children}</span>;

export const Tile: React.FC<Kids> = ({ children, style }) => (
  <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 14, padding: 34, border: `1px solid ${C.line}`, borderRadius: 30, background: C.surface, ...style }}>{children}</div>
);

export const Heading: React.FC<Kids & { size?: number }> = ({ children, size = 66, style }) => (
  <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.04, letterSpacing: "-0.045em", ...style }}>{children}</div>
);

export const Logo: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <path d="M7 3v18M17 3v18M7 8h10M7 16h10" fill="none" stroke={C.text} strokeWidth={1.8} strokeLinecap="round" />
    <path d="M7 12h10" fill="none" stroke={C.gold} strokeWidth={1.8} strokeLinecap="round" />
  </svg>
);

export const Lock: React.FC<{ size?: number; color?: string }> = ({ size = 34, color = C.gold }) => (
  <svg viewBox="0 0 24 24" width={size} height={size}>
    <rect x="5" y="11" width="14" height="10" rx="2.6" fill="none" stroke={color} strokeWidth={1.8} />
    <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </svg>
);

export const Bar: React.FC<{ value: number; at: number; color?: string; height?: number }> = ({ value, at, color = C.text, height = 12 }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 28);
  return (
    <div style={{ height, borderRadius: 999, background: "rgba(255, 255, 255, 0.09)", overflow: "hidden" }}>
      <div style={{ width: `${Math.max(1.2, value * 100) * p}%`, height: "100%", borderRadius: 999, background: color }} />
    </div>
  );
};

export const Chip: React.FC<Kids & { solid?: boolean }> = ({ children, solid, style }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      padding: "8px 18px",
      borderRadius: 999,
      fontSize: 24,
      fontWeight: 600,
      border: `1.5px solid ${gold(0.6)}`,
      color: solid ? C.goldInk : C.gold,
      background: solid ? C.gold : "transparent",
      ...style,
    }}
  >
    {children}
  </span>
);

export const Art: React.FC<{ src: string; frames: number; style: React.CSSProperties; from?: number; to?: number }> = ({ src, frames, style, from = 1.02, to = 1.1 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, frames], [from, to], clamp);
  return (
    <div style={{ position: "absolute", overflow: "hidden", ...style }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})` }} />
    </div>
  );
};
