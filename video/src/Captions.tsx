import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { C } from "./theme";
import { scenes, type Cue } from "./timeline";
import { ramp } from "./ui";

const MAX = 84;

function splitLong(sentence: string): string[] {
  if (sentence.length <= MAX) return [sentence];
  const middle = sentence.length / 2;
  let best = -1;
  let distance = Infinity;
  for (const match of sentence.matchAll(/[,:;] /g)) {
    const index = match.index + 1;
    if (Math.abs(index - middle) < distance) {
      distance = Math.abs(index - middle);
      best = index;
    }
  }
  if (best < 0 || distance > sentence.length * 0.34) best = sentence.lastIndexOf(" ", Math.round(middle));
  if (best <= 0) return [sentence];
  return [...splitLong(sentence.slice(0, best).trim()), ...splitLong(sentence.slice(best).trim())];
}

export function captionChunks(text: string): string[] {
  const merged: string[] = [];
  for (const part of text.split(/(?<=[.?!])\s+/).flatMap(splitLong)) {
    const last = merged[merged.length - 1];
    if (last !== undefined && last.length + 1 + part.length <= MAX) merged[merged.length - 1] = `${last} ${part}`;
    else merged.push(part);
  }
  return merged;
}

const Chunk: React.FC<{ text: string; frames: number }> = ({ text, frames }) => {
  const frame = useCurrentFrame();
  const opacity = Math.min(ramp(frame, 0, 5), 1 - ramp(frame, frames - 4, 4));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 56 }}>
      <div
        style={{
          maxWidth: 1560,
          padding: "13px 30px 15px",
          borderRadius: 20,
          background: "rgba(13, 13, 15, 0.84)",
          border: `1px solid ${C.line}`,
          color: C.text,
          fontSize: 35,
          fontWeight: 500,
          lineHeight: 1.3,
          letterSpacing: "-0.01em",
          textAlign: "center",
          opacity,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

function timed(cue: Cue) {
  const parts = captionChunks(cue.text);
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  let seen = 0;
  return parts.map((text, i) => {
    const from = Math.round((cue.frames * seen) / total);
    seen += text.length;
    const to = i === parts.length - 1 ? cue.frames + 8 : Math.round((cue.frames * seen) / total);
    return { text, from, frames: to - from };
  });
}

export const Captions: React.FC<{ list?: typeof scenes }> = ({ list = scenes }) => (
  <>
    {list.flatMap((scene) =>
      scene.lines.flatMap((cue) =>
        timed(cue).map((chunk, i) => (
          <Sequence key={`${cue.id}-${i}`} from={scene.from + cue.from + chunk.from} durationInFrames={chunk.frames} name={`caption ${cue.id}`} layout="none">
            <Chunk text={chunk.text} frames={chunk.frames} />
          </Sequence>
        )),
      ),
    )}
  </>
);
