import React from "react";
import { Composition } from "remotion";
import { Sample } from "./Sample";
import { V1 } from "./V1";
import { MT } from "./MT";
import { Intro3D } from "./Intro3D";
import { TB } from "./TB";
import tbTiming from "../public/tb/timing.json";
import mtTiming from "../public/mt/timing.json";
import sampleTiming from "../public/sample/timing.json";
import v1Timing from "../public/v1/timing.json";

export const FPS = 30;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Sample" component={Sample} width={1920} height={1080} fps={FPS}
      durationInFrames={Math.ceil(sampleTiming.duration * FPS) + 20} />
    <Composition id="V1" component={V1} width={1920} height={1080} fps={FPS}
      durationInFrames={Math.ceil(v1Timing.duration * FPS) + 45} />
    <Composition id="MT" component={MT} width={1920} height={1080} fps={FPS}
      durationInFrames={Math.ceil(mtTiming.duration * FPS) + 60} />
    <Composition id="Intro3D" component={Intro3D} width={1920} height={1080} fps={FPS} durationInFrames={150} />
    <Composition id="TB" component={TB} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(tbTiming.duration * 30)} />
  </>
);
