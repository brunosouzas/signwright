import React from "react";
import { Composition, useCurrentFrame } from "remotion";
import { CB_BEATS } from "./beats";
import { CAMERA_FRAMES, cameraAt, cameraFor, CB_PATTERN, IDEM_PATTERN, type CameraLevel } from "./camera";
import { CircuitBreakerBoard } from "./CircuitBreakerBoard";
import { IDEM_BEATS } from "./idempotentBeats";
import { HomeLoop, HOME_FRAMES } from "./HomeLoopBoard";
import { IdempotentReceiverBoard } from "./IdempotentReceiverBoard";
import { appFrame, boardLayers } from "./layout";
import { CircuitBreakerScene, CB_SCENE_FRAMES, IdempotentScene, IDEM_SCENE_FRAMES } from "./scenes";
import { SizingBoard } from "./SizingBoard";
import { FPS } from "./tokens";

const VIDEO = { width: 1920, height: 1080 } as const;
const CAMERA_LEVELS: CameraLevel[] = ["l1", "l2", "l3"];

const CbStill: React.FC<{
  beatId?: string;
  layout?: "video" | "home";
  cameraLevel?: CameraLevel;
  patternSize?: "standard" | "tall" | "compact";
}> = ({ beatId = "closed", layout = "video", cameraLevel = "l1", patternSize = "standard" }) => {
  const beat = CB_BEATS.find((b) => b.id === beatId) ?? CB_BEATS[0]!;
  return <CircuitBreakerBoard beat={beat} layout={layout} cameraLevel={cameraLevel} patternSize={patternSize} />;
};

const CbMotion: React.FC<{ layout?: "video" | "home" }> = ({ layout = "video" }) => {
  const frame = useCurrentFrame();
  const beat = CB_BEATS[Math.min(CB_BEATS.length - 1, Math.floor(frame / 45))]!;
  return <CircuitBreakerBoard beat={beat} layout={layout} />;
};

const IdemMotion: React.FC<{ layout?: "video" | "home" }> = ({ layout = "video" }) => {
  const frame = useCurrentFrame();
  const beat = IDEM_BEATS[Math.min(IDEM_BEATS.length - 1, Math.floor(frame / 45))]!;
  return <IdempotentReceiverBoard beat={beat} layout={layout} />;
};

const IdemStill: React.FC<{ beatId?: string; layout?: "video" | "home"; cameraLevel?: CameraLevel }> = ({
  beatId = "new",
  layout = "video",
  cameraLevel = "l1",
}) => {
  const beat = IDEM_BEATS.find((b) => b.id === beatId) ?? IDEM_BEATS[0]!;
  return <IdempotentReceiverBoard beat={beat} layout={layout} cameraLevel={cameraLevel} />;
};

const CbCamera: React.FC<{ layout?: "video" | "home" }> = ({ layout = "video" }) => {
  const frame = useCurrentFrame();
  const app = appFrame(boardLayers(false).application, 0, 1);
  const camera = cameraAt(frame, cameraFor("l2", app, CB_PATTERN), cameraFor("l3", app, CB_PATTERN));
  return <CircuitBreakerBoard beat={CB_BEATS[0]} layout={layout} camera={camera} />;
};

const IdemCamera: React.FC<{ layout?: "video" | "home" }> = ({ layout = "video" }) => {
  const frame = useCurrentFrame();
  const app = appFrame(boardLayers(true).application, 0, 1);
  const camera = cameraAt(frame, cameraFor("l2", app, IDEM_PATTERN), cameraFor("l3", app, IDEM_PATTERN));
  return <IdempotentReceiverBoard beat={IDEM_BEATS[0]} layout={layout} camera={camera} />;
};

export const IntegrationCircuitRoot: React.FC = () => (
  <>
    <Composition
      id="ic-sizing-all-layers"
      component={SizingBoard}
      durationInFrames={1}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ layout: "video" as const }}
    />
    {CB_BEATS.map((b) => (
      <Composition
        key={`cb-${b.id}`}
        id={`ic-cb-${b.id}`}
        component={CbStill}
        durationInFrames={1}
        fps={FPS}
        {...VIDEO}
        defaultProps={{ beatId: b.id, layout: "video" as const, cameraLevel: "l1" as const }}
      />
    ))}
    {IDEM_BEATS.map((b) => (
      <Composition
        key={`idem-${b.id}`}
        id={`ic-idem-${b.id}`}
        component={IdemStill}
        durationInFrames={1}
        fps={FPS}
        {...VIDEO}
        defaultProps={{ beatId: b.id, layout: "video" as const, cameraLevel: "l1" as const }}
      />
    ))}
    {CAMERA_LEVELS.map((level) => (
      <Composition
        key={`cb-cam-${level}`}
        id={`ic-cb-cam-${level}`}
        component={CbStill}
        durationInFrames={1}
        fps={FPS}
        {...VIDEO}
        defaultProps={{ beatId: "closed", layout: "video" as const, cameraLevel: level }}
      />
    ))}
    {CAMERA_LEVELS.map((level) => (
      <Composition
        key={`idem-cam-${level}`}
        id={`ic-idem-cam-${level}`}
        component={IdemStill}
        durationInFrames={1}
        fps={FPS}
        {...VIDEO}
        defaultProps={{ beatId: "new", layout: "video" as const, cameraLevel: level }}
      />
    ))}
    <Composition
      id="ic-cb-camera"
      component={CbCamera}
      durationInFrames={CAMERA_FRAMES}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ layout: "video" as const }}
    />
    <Composition
      id="ic-idem-camera"
      component={IdemCamera}
      durationInFrames={CAMERA_FRAMES}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ layout: "video" as const }}
    />
    <Composition
      id="ic-cb-tall"
      component={CbStill}
      durationInFrames={1}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ beatId: "closed", layout: "video" as const, cameraLevel: "l1" as const, patternSize: "tall" as const }}
    />
    <Composition
      id="ic-cb-motion"
      component={CbMotion}
      durationInFrames={180}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ layout: "video" as const }}
    />
    <Composition
      id="ic-idem-motion"
      component={IdemMotion}
      durationInFrames={135}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ layout: "video" as const }}
    />
    <Composition
      id="ic-cb-scene"
      component={CircuitBreakerScene}
      durationInFrames={CB_SCENE_FRAMES}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ layout: "video" as const }}
    />
    <Composition
      id="ic-idem-scene"
      component={IdempotentScene}
      durationInFrames={IDEM_SCENE_FRAMES}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ layout: "video" as const }}
    />
    <Composition id="ic-home-loop" component={HomeLoop} durationInFrames={HOME_FRAMES} fps={FPS} {...VIDEO} />
  </>
);
