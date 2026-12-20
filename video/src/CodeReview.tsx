import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import review from "./data/review.json";
import snippets from "./data/snippets.json";
import { Backdrop, CutSweep, ProgressLine, Vignette } from "./fx";
import { C, MONO, SANS, gold } from "./theme";
import { reviewFrames, reviewScenes, type SceneTiming } from "./timeline";
import { Eyebrow, Heading, Mono, Rise, Scene, clamp, ease } from "./ui";

type Snippet = { file: string; start: number; kind: string; lines: string[]; extra?: string[] };
const SNIPPETS = snippets as Record<string, Snippet>;
const META = Object.fromEntries((review.scenes as { id: string; snippet: string | null; eyebrow: string; title: string; by: string }[]).map((s) => [s.id, s]));

const ROW = 30;
const VISIBLE = 24;
const KEYWORDS = /\b(export|function|async|await|const|let|return|if|else|for|of|new|type|interface|import|from|true|false|null|break|continue|while)\b/g;

const Highlighted: React.FC<{ line: string; kind: string }> = ({ line, kind }) => {
  if (kind !== "code") return <>{line || " "}</>;
  const comment = line.indexOf("//");
  const body = comment >= 0 ? line.slice(0, comment) : line;
  const parts: React.ReactNode[] = [];
  let last = 0;
  const tokens = [...body.matchAll(/("[^"]*"|'[^']*'|`[^`]*`)|\b(export|function|async|await|const|let|return|if|else|for|of|new|type|interface|import|from|true|false|null|break|while)\b/g)];
  tokens.forEach((m, i) => {
    parts.push(body.slice(last, m.index));
    parts.push(
      <span key={i} style={{ color: m[1] ? "#9fd08a" : C.blue }}>
        {m[0]}
      </span>,
    );
    last = (m.index ?? 0) + m[0].length;
  });
  parts.push(body.slice(last));
  if (comment >= 0) parts.push(<span key="c" style={{ color: C.muted }}>{line.slice(comment)}</span>);
  return <>{parts}</>;
};
void KEYWORDS;

function marked(snippet: Snippet, patterns: string[] | undefined): Set<number> {
  const out = new Set<number>();
  for (const pattern of patterns ?? []) {
    const index = snippet.lines.findIndex((line) => line.includes(pattern));
    if (index >= 0) out.add(index);
  }
  return out;
}

const CodePanel: React.FC<{ t: SceneTiming; snippet: Snippet }> = ({ t, snippet }) => {
  const frame = useCurrentFrame();
  const lines = snippet.extra ? [...snippet.lines, "", "kreationale/src/core/extract.ts (24a8689)", ...snippet.extra] : snippet.lines;
  const full: Snippet = { ...snippet, lines };
  let focus = 0;
  let hot = new Set<number>();
  const stops: { at: number; focus: number }[] = [{ at: 0, focus: 0 }];
  for (const cue of t.lines) {
    const marks = marked(full, cue.hl);
    if (marks.size === 0) continue;
    const first = Math.min(...marks);
    stops.push({ at: cue.from - 8, focus: first });
    if (frame >= cue.from - 8) {
      focus = first;
      hot = marks;
    }
  }
  const prev = [...stops].reverse().find((s) => frame >= s.at) ?? stops[0]!;
  const before = stops[stops.indexOf(prev) - 1] ?? prev;
  const target = (f: number) => Math.max(0, Math.min(Math.max(0, lines.length - VISIBLE), f - 6));
  const scroll = interpolate(frame, [prev.at, prev.at + 18], [target(before.focus), target(prev.focus)], { ...clamp, easing: ease });
  void focus;
  const wrap = snippet.kind !== "code";
  return (
    <div style={{ position: "relative", width: 1140, height: 820, borderRadius: 26, background: "#0b0b0d", border: `1px solid ${C.line}`, overflow: "hidden", boxShadow: "0 50px 140px rgba(0,0,0,0.7)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, height: 58, padding: "0 24px", borderBottom: `1px solid ${C.line}`, background: C.surface }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 13, height: 13, borderRadius: 13, background: "rgba(255,255,255,0.16)" }} />
        ))}
        <Mono style={{ marginLeft: 12, color: C.muted, fontSize: 21 }}>{snippet.file}</Mono>
      </div>
      <div style={{ position: "absolute", top: 59, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 12, left: 0, right: 0, transform: `translateY(${-scroll * ROW}px)` }}>
        {lines.map((line, i) => {
          const on = hot.has(i);
          const diff = snippet.kind === "diff" ? line[0] : "";
          const color = diff === "+" ? "#9fd08a" : diff === "-" ? "#ff8a80" : C.text;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                minHeight: ROW,
                fontFamily: MONO,
                fontSize: wrap ? 19 : 20,
                lineHeight: `${ROW}px`,
                background: on ? gold(0.14) : diff === "+" ? "rgba(159,208,138,0.07)" : diff === "-" ? "rgba(255,138,128,0.07)" : undefined,
                borderLeft: `4px solid ${on ? C.gold : "transparent"}`,
              }}
            >
              <span style={{ width: 70, flexShrink: 0, textAlign: "right", paddingRight: 18, color: on ? C.gold : "rgba(255,255,255,0.28)" }}>{snippet.start ? snippet.start + i : ""}</span>
              <span style={{ flex: 1, paddingRight: 24, whiteSpace: wrap ? "pre-wrap" : "pre", wordBreak: wrap ? "break-all" : undefined, color, overflow: "hidden" }}>
                <Highlighted line={line} kind={snippet.kind} />
              </span>
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
};

const ReviewScene: React.FC<{ t: SceneTiming }> = ({ t }) => {
  const frame = useCurrentFrame();
  const meta = META[t.id]!;
  const snippet = meta.snippet ? SNIPPETS[meta.snippet] : undefined;
  const current = [...t.lines].reverse().find((cue) => frame >= cue.from - 6);
  if (!snippet) {
    return (
      <Scene frames={t.frames}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 28, paddingBottom: 160 }}>
          <Rise at={4}>
            <Eyebrow>{meta.eyebrow}</Eyebrow>
          </Rise>
          <Rise at={10}>
            <Heading size={110}>{meta.title}</Heading>
          </Rise>
          <Rise at={18}>
            <Mono style={{ color: C.muted, fontSize: 30 }}>{meta.by}</Mono>
          </Rise>
          <Rise at={26}>
            <Mono style={{ color: C.muted, fontSize: 26 }}>yellow-water-02ee2300f.4.azurestaticapps.net</Mono>
          </Rise>
        </AbsoluteFill>
      </Scene>
    );
  }
  return (
    <Scene frames={t.frames}>
      <AbsoluteFill style={{ flexDirection: "row", gap: 50, padding: "70px 80px 170px" }}>
        <Rise at={4}>
          <CodePanel t={t} snippet={snippet} />
        </Rise>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22, paddingTop: 10 }}>
          <Rise at={2}>
            <Eyebrow style={{ fontSize: 26 }}>{meta.eyebrow}</Eyebrow>
          </Rise>
          <Rise at={6}>
            <Heading size={50}>{meta.title}</Heading>
          </Rise>
          <Rise at={10}>
            <Mono style={{ display: "inline-block", padding: "8px 16px", borderRadius: 999, border: `1.5px solid ${gold(0.55)}`, color: C.gold, fontSize: 20 }}>{meta.by}</Mono>
          </Rise>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 10 }}>
            {t.lines.map((cue) => {
              const shown = frame >= cue.from - 6;
              const on = current?.id === cue.id;
              return (
                <div key={cue.id} style={{ opacity: shown ? (on ? 1 : 0.4) : 0, transform: `translateY(${shown ? 0 : 14}px)`, fontSize: 22, lineHeight: 1.4, color: on ? C.text : C.muted, borderLeft: `3px solid ${on ? C.gold : C.line}`, paddingLeft: 16 }}>
                  {cue.text.length > 150 ? `${cue.text.slice(0, cue.text.lastIndexOf(" ", 150))} ...` : cue.text}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

export const CodeReview: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, color: C.text, fontFamily: SANS }}>
    <Backdrop />
    {reviewScenes.map((scene) => (
      <Sequence key={scene.id} from={scene.from} durationInFrames={scene.frames} name={scene.id}>
        <ReviewScene t={scene} />
      </Sequence>
    ))}
    <Vignette />
    <CutSweep cuts={reviewScenes.slice(1).map((scene) => scene.from)} />
    {reviewScenes.flatMap((scene) =>
      scene.lines.map((cue) => (
        <Sequence key={cue.id} from={scene.from + cue.from} durationInFrames={cue.frames + 4} name={`voice ${cue.id}`} layout="none">
          <Audio src={staticFile(`audio/${cue.id}.wav`)} />
        </Sequence>
      )),
    )}
    <Audio src={staticFile("audio/score.m4a")} volume={(f) => 0.07 * Math.min(1, f / 24, (reviewFrames - f) / 50)} loop />
    <Captions list={reviewScenes} />
    <ProgressLine total={reviewFrames} />
  </AbsoluteFill>
);
