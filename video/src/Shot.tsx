import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C } from "./theme";
import { clamp, lerp, ramp } from "./ui";

export const BASIS = 1216;
export type CamKey = { f: number; x: number; y: number; z: number; h: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Layer = { src: string; at: number; y?: number; clip?: (frame: number) => string | undefined };

function between<T extends { f: number }>(frame: number, keys: T[]): [T, T, number] {
  const first = keys[0]!;
  const last = keys[keys.length - 1]!;
  if (frame <= first.f) return [first, first, 0];
  if (frame >= last.f) return [last, last, 0];
  let i = 0;
  while (i < keys.length - 2 && frame > keys[i + 1]!.f) i++;
  const a = keys[i]!;
  const b = keys[i + 1]!;
  return [a, b, interpolate(frame, [a.f, b.f], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })];
}

export const ShotStage: React.FC<{ width: number; height: number; keys: CamKey[]; layers: Layer[]; edge?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ width, height, keys, layers, edge = 0, children, style }) => {
  const frame = useCurrentFrame();
  const [a, b, p] = between(frame, keys);
  const z = lerp(p, a.z, b.z);
  const w = BASIS * z;
  const h = lerp(p, a.h, b.h) * z;
  const tx = w <= width ? (width - w) / 2 : Math.min(0, Math.max(width - w, width / 2 - lerp(p, a.x, b.x) * z));
  const ty = h <= height ? (height - h) / 2 : Math.min(0, Math.max(height - h, height / 2 - lerp(p, a.y, b.y) * z));
  const crop = edge > 0 && tx < 0 ? Math.min(1, -tx / 120) : 0;
  const mask = crop > 0 ? `linear-gradient(90deg, rgba(0, 0, 0, ${1 - crop}) 0px, #000 ${edge}px)` : undefined;
  return (
    <div style={{ position: "relative", width, height, overflow: "hidden", borderRadius: 34, border: `1px solid ${C.line}`, background: C.bg, WebkitMaskImage: mask, maskImage: mask, ...style }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: BASIS, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
        {layers.map((layer) => {
          const opacity = ramp(frame, layer.at, 6);
          return opacity <= 0 ? null : (
            <Img key={layer.src} src={staticFile(layer.src)} style={{ position: "absolute", left: 0, top: layer.y ?? 0, width: BASIS, opacity, clipPath: layer.clip?.(frame) }} />
          );
        })}
        {children}
      </div>
    </div>
  );
};

export const Ripple: React.FC<{ at: number; x: number; y: number }> = ({ at, x, y }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 11], [0, 1], clamp);
  if (p <= 0 || p >= 1) return null;
  const size = 18 + 64 * Easing.out(Easing.cubic)(p);
  return <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: 999, border: `3px solid ${C.gold}`, opacity: 1 - p }} />;
};

export const Ring: React.FC<{ at: number; box: Box; pad?: number }> = ({ at, box, pad = 7 }) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 14);
  if (p <= 0) return null;
  const grow = (1 - p) * 16 + pad;
  return (
    <div
      style={{
        position: "absolute",
        left: box.x - grow,
        top: box.y - grow,
        width: box.w + grow * 2,
        height: box.h + grow * 2,
        borderRadius: 999,
        border: `2.5px solid ${C.gold}`,
        boxShadow: "0 0 26px rgba(245, 185, 66, 0.55)",
        opacity: p,
      }}
    />
  );
};

export const Cursor: React.FC<{ keys: { f: number; x: number; y: number }[] }> = ({ keys }) => {
  const frame = useCurrentFrame();
  const [a, b, p] = between(frame, keys);
  const opacity = Math.min(ramp(frame, keys[0]!.f, 8), 1 - ramp(frame, keys[keys.length - 1]!.f, 8));
  if (opacity <= 0) return null;
  return (
    <svg viewBox="0 0 24 24" width={30} height={30} style={{ position: "absolute", left: lerp(p, a.x, b.x), top: lerp(p, a.y, b.y), opacity, filter: "drop-shadow(0 3px 6px rgba(0, 0, 0, 0.6))" }}>
      <path d="M4 2.5l15.5 9-7 1.6-3.4 6.6z" fill="#ffffff" stroke="#000000" strokeWidth={1.2} strokeLinejoin="round" />
    </svg>
  );
};
