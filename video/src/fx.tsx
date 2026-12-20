import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame } from "remotion";
import { C, CHROME, FPS, HEIGHT, MONO, WIDTH, gold } from "./theme";
import { clamp, lerp, ramp } from "./ui";

type Kids = { children?: React.ReactNode; style?: React.CSSProperties };

const CHROME_TEXT: React.CSSProperties = { backgroundImage: CHROME, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
const HOT = "#fff3cf";
const HEX = "0123456789abcdef";

export const pop = (frame: number, at: number, damping = 13, stiffness = 170) => (frame < at ? 0 : spring({ frame: frame - at, fps: FPS, config: { damping, stiffness, mass: 0.8 } }));

export const shake = (frame: number, at: number, power = 14, length = 14) => {
  if (frame < at || frame > at + length) return { x: 0, y: 0 };
  const k = power * (1 - (frame - at) / length) ** 2;
  return { x: (random(`shake-x-${frame}`) - 0.5) * 2 * k, y: (random(`shake-y-${frame}`) - 0.5) * 2 * k };
};

export const dash = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - Math.min(1, Math.max(0, p)) });

export const scramble = (text: string, frame: number, seed: string, amount: number) =>
  Array.from(text)
    .map((char, i) => (char === " " || random(`${seed}-keep-${i}`) >= amount ? char : HEX[Math.floor(random(`${seed}-${i}-${Math.floor(frame / 2)}`) * 16)]!))
    .join("");

export const Words: React.FC<{ text: string; at: number; stagger?: number; by?: "word" | "char"; chrome?: boolean; color?: string; length?: number; out?: number; style?: React.CSSProperties }> = ({
  text,
  at,
  stagger = 3,
  by = "word",
  chrome,
  color,
  length = 15,
  out,
  style,
}) => {
  const frame = useCurrentFrame();
  const parts = by === "word" ? text.split(" ") : Array.from(text);
  const q = out === undefined ? 0 : ramp(frame, out, 10);
  const paint: React.CSSProperties = chrome ? { ...CHROME_TEXT, paddingBottom: "0.14em", marginBottom: "-0.14em", paddingRight: "0.08em", marginRight: "-0.08em" } : { color };
  return (
    <span style={{ ...style, opacity: 1 - q }}>
      {parts.map((part, i) => {
        const p = ramp(frame, at + i * stagger, length);
        return (
          <React.Fragment key={i}>
            <span
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                opacity: p,
                transform: `translateY(${(1 - p) * 0.55}em) scale(${1 + (1 - p) * 0.08})`,
                filter: p > 0 && p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
                ...paint,
              }}
            >
              {part}
            </span>
            {by === "word" && i < parts.length - 1 ? " " : null}
          </React.Fragment>
        );
      })}
    </span>
  );
};

export const Slam: React.FC<Kids & { at: number; from?: number; length?: number; split?: boolean }> = ({ at, from = 2.4, length = 8, split, children, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + length], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const t = frame - at - length;
  const ring = t > 0 ? 1 + 0.045 * Math.exp(-t / 5) * Math.sin(t * 1.15) : 1;
  const k = split && t >= 0 && t < 10 ? 1 - t / 10 : 0;
  const fringe = k > 0 ? `${8 * k}px 0 rgba(255, 70, 70, 0.85), ${-8 * k}px 0 rgba(70, 215, 255, 0.85)` : undefined;
  return <div style={{ ...style, opacity: Math.min(1, p * 3), transform: `scale(${lerp(p, from, 1) * ring})`, filter: p > 0 && p < 1 ? `blur(${(1 - p) * 14}px)` : undefined, textShadow: fringe }}>{children}</div>;
};

export const Shock: React.FC<{ at: number; size?: number; color?: string; length?: number; style?: React.CSSProperties }> = ({ at, size = 900, color = C.gold, length = 22, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + length], [0, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  const d = size * Easing.out(Easing.cubic)(p);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: d,
        height: d,
        marginLeft: -d / 2,
        marginTop: -d / 2,
        borderRadius: "50%",
        border: `${lerp(p, 7, 1)}px solid ${color}`,
        opacity: (1 - p) * 0.9,
        boxShadow: `0 0 ${50 * (1 - p)}px ${color}`,
        pointerEvents: "none",
        ...style,
      }}
    />
  );
};

export const Sparks: React.FC<{ at: number; seed: string; count?: number; power?: number; color?: string; length?: number; gravity?: number; style?: React.CSSProperties }> = ({
  at,
  seed,
  count = 26,
  power = 260,
  color = C.gold,
  length = 30,
  gravity = 900,
  style,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > length) return null;
  const drag = 4.2;
  return (
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, pointerEvents: "none", ...style }}>
      {Array.from({ length: count }, (_, i) => {
        const life = length * (0.5 + random(`${seed}-l-${i}`) * 0.5);
        if (t > life) return null;
        const s = t / FPS;
        const p = t / life;
        const angle = random(`${seed}-a-${i}`) * Math.PI * 2;
        const speed = power * drag * (0.35 + random(`${seed}-s-${i}`) * 0.65);
        const decay = Math.exp(-drag * s);
        const reach = (speed / drag) * (1 - decay);
        const x = Math.cos(angle) * reach;
        const y = Math.sin(angle) * reach + 0.5 * gravity * s * s;
        const vx = Math.cos(angle) * speed * decay;
        const vy = Math.sin(angle) * speed * decay + gravity * s;
        const streak = Math.min(34, 4 + Math.hypot(vx, vy) / 40);
        const flicker = 0.75 + 0.25 * Math.sin(frame * 1.7 + i * 2.3);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - streak,
              top: y - 1.5,
              width: streak,
              height: 3,
              borderRadius: 3,
              transformOrigin: "100% 50%",
              background: `linear-gradient(90deg, transparent, ${i % 3 === 0 ? HOT : color})`,
              opacity: (1 - p) ** 1.4 * flicker,
              transform: `rotate(${Math.atan2(vy, vx)}rad)`,
              boxShadow: `0 0 10px ${color}`,
            }}
          />
        );
      })}
    </div>
  );
};

export const Count: React.FC<{ value: string; at: number; from?: number; length?: number; chrome?: boolean; style?: React.CSSProperties }> = ({ value, at, from = 0, length = 34, chrome, style }) => {
  const frame = useCurrentFrame();
  const match = /^(\D*)([\d,]+(?:\.\d+)?)(.*)$/.exec(value);
  if (!match) throw new Error(`Count cannot read ${value}`);
  const [, prefix = "", digits = "0", suffix = ""] = match;
  const target = Number(digits.replaceAll(",", ""));
  const decimals = digits.includes(".") ? digits.length - digits.indexOf(".") - 1 : 0;
  const p = interpolate(frame, [at, at + length], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shown = p >= 1 ? value : `${prefix}${lerp(p, from, target).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`;
  return (
    <span style={{ position: "relative", display: "inline-block", ...style }}>
      <span style={{ visibility: "hidden" }}>{value}</span>
      <span style={{ position: "absolute", left: 0, top: 0, whiteSpace: "nowrap", ...(chrome ? { ...CHROME_TEXT, paddingBottom: "0.14em", paddingRight: "0.1em" } : null) }}>{shown}</span>
    </span>
  );
};

export const Shine: React.FC<{ at: number; length?: number; radius?: number }> = ({ at, length = 26, radius = 30 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + length], [0, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: radius, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "-50%", bottom: "-50%", width: "36%", left: `${lerp(p, -45, 115)}%`, transform: "skewX(-20deg)", background: "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.24), transparent)" }} />
    </div>
  );
};

export const Tilt: React.FC<Kids & { at: number; rx?: number; ry?: number; z?: number; out?: number; float?: number; seed?: number }> = ({ at, rx = 16, ry = -22, z = -280, out, float = 1, seed = 0, children, style }) => {
  const frame = useCurrentFrame();
  const p = pop(frame, at, 16, 110);
  const q = out === undefined ? 0 : ramp(frame, out, 12);
  const fx = Math.sin((frame + seed * 37) / 46) * 1.2 * float;
  const fy = Math.cos((frame + seed * 53) / 58) * 1.6 * float;
  return (
    <div style={{ perspective: 1600, ...style }}>
      <div
        style={{
          width: "100%",
          transform: `translateZ(${(1 - p) * z - q * 240}px) rotateX(${(1 - p) * rx + fx}deg) rotateY(${(1 - p) * ry + fy}deg)`,
          opacity: Math.min(1, p * 1.5) * (1 - q),
          filter: p > 0 && p < 0.6 ? `blur(${(0.6 - p) * 16}px)` : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const Rays: React.FC<{ at: number; size?: number; style?: React.CSSProperties }> = ({ at, size = 1500, style }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 30);
  if (p <= 0) return null;
  const mask = "radial-gradient(circle, #000 0%, rgba(0, 0, 0, 0.5) 30%, transparent 62%)";
  return (
    <div
      style={{
        position: "absolute",
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        opacity: p * 0.55,
        transform: `rotate(${frame * 0.14}deg) scale(${lerp(p, 0.7, 1)})`,
        background: `repeating-conic-gradient(from 0deg, ${gold(0.28)} 0deg, transparent 5deg, transparent 15deg)`,
        WebkitMaskImage: mask,
        maskImage: mask,
        mixBlendMode: "screen",
        pointerEvents: "none",
        ...style,
      }}
    />
  );
};

export const Check: React.FC<{ at: number; size?: number; color?: string }> = ({ at, size = 30, color = C.gold }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 10);
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={{ flexShrink: 0, opacity: p > 0 ? 1 : 0 }}>
      <circle cx="12" cy="12" r="10" fill="none" stroke={color} strokeWidth={1.6} opacity={0.35} />
      <path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" {...dash(p)} />
    </svg>
  );
};

export const LogoDraw: React.FC<{ at: number; size: number }> = ({ at, size }) => {
  const frame = useCurrentFrame();
  const rails = ramp(frame, at, 22);
  const rung = ramp(frame, at + 16, 12);
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={{ flexShrink: 0, filter: rung > 0 ? `drop-shadow(0 0 ${22 * rung}px ${gold(0.7)})` : undefined }}>
      {rails > 0 ? <path d="M7 3v18M17 3v18M7 8h10M7 16h10" fill="none" stroke={C.text} strokeWidth={1.8} strokeLinecap="round" {...dash(rails)} /> : null}
      {rung > 0 ? <path d="M7 12h10" fill="none" stroke={C.gold} strokeWidth={1.8} strokeLinecap="round" {...dash(rung)} /> : null}
    </svg>
  );
};

export const DotField: React.FC<{ id: string; total: number; cols: number; pitch: number; at: number; length?: number; fill?: number; marks?: number[]; miss?: number; missLabel?: string }> = ({
  id,
  total,
  cols,
  pitch,
  at,
  length = 44,
  fill = 0,
  marks = [],
  miss,
  missLabel,
}) => {
  const frame = useCurrentFrame();
  const dot = pitch * 0.66;
  const full = Math.floor(total / cols);
  const rest = total - full * cols;
  const width = cols * pitch;
  const height = Math.ceil(total / cols) * pitch;
  const p = interpolate(frame, [at + 6, at + 6 + length], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const litFull = Math.floor(fill / cols);
  const litRest = fill - litFull * cols;
  const front = p * height;
  const cell = (index: number) => ({ x: (index % cols) * pitch + dot / 2, y: Math.floor(index / cols) * pitch + dot / 2 });
  const pulse = 0.5 + 0.5 * Math.sin(frame / 4);
  const missAt = miss === undefined ? null : cell(miss);
  const missOn = Math.min(1, pop(frame, at + 6 + length));
  return (
    <svg width={width} height={height} style={{ display: "block", flexShrink: 0, opacity: ramp(frame, at, 14), overflow: "visible" }}>
      <defs>
        <pattern id={`${id}-dim`} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
          <rect width={dot} height={dot} rx={dot / 2} fill="rgba(255, 255, 255, 0.22)" />
        </pattern>
        <pattern id={`${id}-lit`} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
          <rect width={dot} height={dot} rx={dot / 2} fill={C.gold} />
        </pattern>
        <clipPath id={`${id}-clip`}>
          <rect x={0} y={0} width={width} height={front} />
        </clipPath>
      </defs>
      <rect x={0} y={0} width={width} height={full * pitch} fill={`url(#${id}-dim)`} />
      {rest > 0 ? <rect x={0} y={full * pitch} width={rest * pitch} height={pitch} fill={`url(#${id}-dim)`} /> : null}
      {fill > 0 ? (
        <g clipPath={`url(#${id}-clip)`}>
          <rect x={0} y={0} width={width} height={litFull * pitch} fill={`url(#${id}-lit)`} />
          {litRest > 0 ? <rect x={0} y={litFull * pitch} width={litRest * pitch} height={pitch} fill={`url(#${id}-lit)`} /> : null}
        </g>
      ) : null}
      {fill > 0 && p > 0 && p < 1 ? <rect x={0} y={front - 2} width={width} height={3} fill={HOT} opacity={0.95} /> : null}
      {marks.map((index, i) => {
        const on = Math.min(1, pop(frame, at + 16 + i * 7));
        const c = cell(index);
        return on <= 0 ? null : (
          <g key={index} opacity={on}>
            <circle cx={c.x} cy={c.y} r={dot * 1.7} fill={C.gold} />
            <circle cx={c.x} cy={c.y} r={7 + 13 * pulse} fill="none" stroke={C.gold} strokeWidth={1.6} opacity={1 - pulse * 0.8} />
          </g>
        );
      })}
      {missAt && missOn > 0 ? (
        <g opacity={missOn}>
          <circle cx={missAt.x} cy={missAt.y} r={dot * 1.7} fill={C.text} />
          <circle cx={missAt.x} cy={missAt.y} r={7 + 13 * pulse} fill="none" stroke={C.text} strokeWidth={1.6} opacity={1 - pulse * 0.8} />
          <path d={`M${missAt.x} ${missAt.y + 7}v14`} stroke={C.text} strokeWidth={1.6} />
          {missLabel ? (
            <text x={missAt.x + 12} y={missAt.y + 30} fill={C.text} fontFamily={MONO} fontSize={21}>
              {missLabel}
            </text>
          ) : null}
        </g>
      ) : null}
    </svg>
  );
};

export const UnitDots: React.FC<{ total: number; lit: number; cols: number; at: number; seed: string; color?: string; size?: number; gap?: number }> = ({ total, lit, cols, at, seed, color = C.text, size = 10, gap = 4 }) => {
  const frame = useCurrentFrame();
  const rank = React.useMemo(() => {
    const order = Array.from({ length: total }, (_, i) => i).sort((a, b) => random(`${seed}-${a}`) - random(`${seed}-${b}`));
    const ranks = new Array<number>(total).fill(0);
    order.forEach((index, position) => {
      ranks[index] = position;
    });
    return ranks;
  }, [total, seed]);
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${size}px)`, gap, flexShrink: 0 }}>
      {rank.map((position, i) => {
        const appear = ramp(frame, at + (i % cols) * 0.5, 8);
        const on = position < lit ? ramp(frame, at + 12 + (position / Math.max(1, lit)) * 28, 6) : 0;
        return (
          <div
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: size,
              background: on > 0 ? color : "rgba(255, 255, 255, 0.14)",
              opacity: appear * (on > 0 ? lerp(on, 0.4, 1) : 1),
              transform: on > 0 && on < 1 ? `scale(${1 + (1 - on) * 0.9})` : undefined,
              boxShadow: on > 0.5 && lit < 20 ? `0 0 16px ${color}` : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

const GLYPHS = ["x", "7", "+", "=", "4", "3x", "24", "÷", "x²", "5", "y", "×", "%", "(", ")", "20", "4x", "<", ">", "x"];

export const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const cell = 64;
  const block = cell * 5;
  const drift = (frame * 0.4) % block;
  const minor = "rgba(255, 255, 255, 0.04)";
  const major = gold(0.085);
  const fade = "radial-gradient(ellipse at 50% 42%, #000 0%, rgba(0, 0, 0, 0.6) 45%, transparent 80%)";
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ WebkitMaskImage: fade, maskImage: fade }}>
        <div
          style={{
            position: "absolute",
            inset: -block,
            transform: `translate(${-drift}px, ${-drift * 0.6}px)`,
            backgroundImage: `linear-gradient(${major} 2px, transparent 2px), linear-gradient(90deg, ${major} 2px, transparent 2px), linear-gradient(${minor} 1px, transparent 1px), linear-gradient(90deg, ${minor} 1px, transparent 1px)`,
            backgroundSize: `${block}px ${block}px, ${block}px ${block}px, ${cell}px ${cell}px, ${cell}px ${cell}px`,
          }}
        />
      </AbsoluteFill>
      <div style={{ position: "absolute", width: 1500, height: 1500, left: 860 + Math.sin(frame / 170) * 240, top: -780 + Math.cos(frame / 210) * 130, background: `radial-gradient(circle, ${gold(0.15)} 0%, transparent 60%)` }} />
      <div style={{ position: "absolute", width: 1300, height: 1300, left: -520 + Math.cos(frame / 190) * 180, top: 420 + Math.sin(frame / 230) * 120, background: "radial-gradient(circle, rgba(255, 255, 255, 0.055) 0%, transparent 60%)" }} />
      {GLYPHS.map((glyph, i) => {
        const depth = 0.35 + random(`glyph-depth-${i}`) * 0.65;
        const span = HEIGHT + 400;
        const y = HEIGHT + 200 - ((random(`glyph-y-${i}`) * span + frame * (0.25 + depth * 0.75)) % span);
        const x = random(`glyph-x-${i}`) * WIDTH + Math.sin(frame / (50 + i * 3) + i) * 26 * depth;
        const rotate = (random(`glyph-r-${i}`) - 0.5) * 50 + Math.sin(frame / 90 + i) * 8;
        return (
          <span
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              fontFamily: MONO,
              fontSize: 36 + depth * 110,
              fontWeight: 500,
              color: i % 5 === 0 ? C.gold : C.text,
              opacity: 0.04 + depth * 0.065,
              transform: `rotate(${rotate}deg)`,
              filter: `blur(${depth > 0.8 ? 5 : depth < 0.5 ? 2.5 : 0.6}px)`,
            }}
          >
            {glyph}
          </span>
        );
      })}
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0, 0, 0, 0.62) 100%)", pointerEvents: "none" }} />;

export const CutSweep: React.FC<{ cuts: number[] }> = ({ cuts }) => {
  const frame = useCurrentFrame();
  const cut = cuts.find((at) => frame >= at - 8 && frame <= at + 12);
  if (cut === undefined) return null;
  const p = interpolate(frame, [cut - 8, cut + 12], [0, 1], clamp);
  const x = lerp(Easing.inOut(Easing.cubic)(p), -70, 130);
  const glow = Math.sin(Math.PI * p);
  return (
    <AbsoluteFill style={{ overflow: "hidden", mixBlendMode: "screen", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: "-30%",
          bottom: "-30%",
          left: `${x}%`,
          width: "42%",
          transform: "skewX(-16deg)",
          opacity: glow,
          background: `linear-gradient(90deg, transparent 0%, ${gold(0.12)} 30%, rgba(255, 240, 205, 0.5) 50%, ${gold(0.12)} 70%, transparent 100%)`,
        }}
      />
      <div style={{ position: "absolute", top: "-30%", bottom: "-30%", left: `${x + 21}%`, width: 6, transform: "skewX(-16deg)", opacity: glow * 0.9, background: HOT, filter: "blur(2px)", boxShadow: `0 0 40px 10px ${gold(0.6)}` }} />
    </AbsoluteFill>
  );
};

export const ProgressLine: React.FC<{ total: number }> = ({ total }) => {
  const frame = useCurrentFrame();
  return <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${(frame / total) * 100}%`, background: C.gold, boxShadow: `0 0 18px ${gold(0.8)}` }} />;
};
