import React from "react";
import { Composition } from "remotion";
import { CodeReview } from "./CodeReview";
import { FPS, HEIGHT, WIDTH } from "./theme";
import { reviewFrames, totalFrames } from "./timeline";
import { Video } from "./Video";

export const Root: React.FC = () => (
  <>
    <Composition id="Judges" component={Video} durationInFrames={totalFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="CodeReview" component={CodeReview} durationInFrames={reviewFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
