import React from "react";
import { Composition } from "remotion";
import { MotherboardHero } from "./MotherboardHero";
import { FPS, SCENES } from "./routes";
import { sceneDuration, TOTAL_FRAMES } from "./motion";

/** 16:9 — EIP videos and Studio default. */
const VIDEO = { width: 1920, height: 1080 } as const;
/** Wider strip — site home loop (less letterbox above/below the board). */
const HOME = { width: 1920, height: 900 } as const;

export const MotherboardRoot: React.FC = () => (
  <>
    <Composition
      id="motherboard-loop"
      component={MotherboardHero}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ theme: "board" as const, layout: "video" as const }}
    />
    <Composition
      id="motherboard-loop-home"
      component={MotherboardHero}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      {...HOME}
      defaultProps={{ theme: "board" as const, layout: "home" as const }}
    />
    <Composition
      id="motherboard-loop-paper"
      component={MotherboardHero}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      {...VIDEO}
      defaultProps={{ theme: "paper" as const, layout: "video" as const }}
    />
    {SCENES.map((s) => (
      <Composition
        key={s.id}
        id={`mb-${s.id}`}
        component={MotherboardHero}
        durationInFrames={sceneDuration(s.id)}
        fps={FPS}
        {...VIDEO}
        defaultProps={{ theme: "board" as const, layout: "video" as const, sceneId: s.id }}
      />
    ))}
  </>
);
