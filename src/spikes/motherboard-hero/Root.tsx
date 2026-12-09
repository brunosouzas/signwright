import React from "react";
import { Composition } from "remotion";
import { MotherboardHero } from "./MotherboardHero";
import { FPS, SCENES } from "./routes";
import { sceneDuration, TOTAL_FRAMES } from "./motion";

const SIZE = { width: 1920, height: 1080 } as const;

export const MotherboardRoot: React.FC = () => (
  <>
    <Composition
      id="motherboard-loop"
      component={MotherboardHero}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      {...SIZE}
      defaultProps={{ theme: "board" as const }}
    />
    <Composition
      id="motherboard-loop-paper"
      component={MotherboardHero}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      {...SIZE}
      defaultProps={{ theme: "paper" as const }}
    />
    {SCENES.map((s) => (
      <Composition
        key={s.id}
        id={`mb-${s.id}`}
        component={MotherboardHero}
        durationInFrames={sceneDuration(s.id)}
        fps={FPS}
        {...SIZE}
        defaultProps={{ theme: "board" as const, sceneId: s.id }}
      />
    ))}
  </>
);
