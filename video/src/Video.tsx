import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Captions } from "./Captions";
import { Backdrop, CutSweep, ProgressLine, Vignette } from "./fx";
import { Close, Impact, Measured, Team } from "./scenes/Closing";
import { Hook, Ladder, Problem, Title, type SceneProps } from "./scenes/Opening";
import { Playground } from "./scenes/Playground";
import { boardScenes, chapterOf } from "./scenes/Rubric";
import { Demo, Model, Sealed } from "./scenes/Product";
import { C, SANS } from "./theme";
import { musicVolume } from "./music";
import { scenes, totalFrames } from "./timeline";

const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: Hook,
  problem: Problem,
  title: Title,
  ladder: Ladder,
  playground: Playground,
  demo: Demo,
  sealed: Sealed,
  model: Model,
  measured: Measured,
  impact: Impact,
  team: Team,
  close: Close,
  ...boardScenes,
};

const Chapter: React.FC<{ label: string }> = ({ label }) => (
  <AbsoluteFill style={{ alignItems: "flex-end", padding: "54px 70px", pointerEvents: "none" }}>
    <div style={{ padding: "9px 20px", borderRadius: 999, border: `1px solid ${C.line}`, background: "rgba(13, 13, 15, 0.8)", color: C.muted, fontSize: 22, fontWeight: 600, letterSpacing: "-0.01em" }}>{label}</div>
  </AbsoluteFill>
);

export const Video: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, color: C.text, fontFamily: SANS }}>
    <Backdrop />
    {scenes.map((scene) => {
      const Component = SCENES[scene.id];
      if (!Component) throw new Error(`No scene component for ${scene.id}`);
      return (
        <Sequence key={scene.id} from={scene.from} durationInFrames={scene.frames} name={scene.id}>
          <Component t={scene} />
          {chapterOf(scene.id) ? <Chapter label={chapterOf(scene.id)} /> : null}
        </Sequence>
      );
    })}
    <Vignette />
    <CutSweep cuts={scenes.slice(1).map((scene) => scene.from)} />
    {scenes.flatMap((scene) =>
      scene.lines.map((cue) => (
        <Sequence key={cue.id} from={scene.from + cue.from} durationInFrames={cue.frames + 4} name={`voice ${cue.id}`} layout="none">
          <Audio src={staticFile(`audio/${cue.id}.wav`)} />
        </Sequence>
      )),
    )}
    <Audio src={staticFile("audio/score.m4a")} volume={musicVolume} loop />
    <Captions />
    <ProgressLine total={totalFrames} />
  </AbsoluteFill>
);
