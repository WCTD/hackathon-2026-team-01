import React from "react";
import { Composition } from "remotion";
import { FPS, HEIGHT, WIDTH } from "./theme";
import { totalFrames } from "./timeline";
import { Video } from "./Video";

export const Root: React.FC = () => <Composition id="Judges" component={Video} durationInFrames={totalFrames} fps={FPS} width={WIDTH} height={HEIGHT} />;
