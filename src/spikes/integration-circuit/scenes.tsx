/**
 * Test scenes for Integration Circuit.
 * The packet travels only on traces, goes out and returns, and the camera zooms in for the pattern then back to the full board.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { CircuitBreakerBoard } from "./CircuitBreakerBoard";
import { IdempotentReceiverBoard } from "./IdempotentReceiverBoard";
import { CB_SCENE, IDEM_SCENE, frameOf } from "./sceneMotion";

export const CB_SCENE_FRAMES = CB_SCENE.length;
export const IDEM_SCENE_FRAMES = IDEM_SCENE.length;

export const CircuitBreakerScene: React.FC<{ layout?: "video" | "home" }> = ({ layout = "video" }) => {
  const frame = useCurrentFrame();
  const state = frameOf(CB_SCENE, frame);
  return (
    <CircuitBreakerBoard
      beat={state.beat}
      layout={layout}
      camera={state.camera}
      packet={state.packet}
      traces={state.traces}
      leverLift={state.leverLift}
      cooldown={state.cooldown}
      live={state.live}
    />
  );
};

export const IdempotentScene: React.FC<{ layout?: "video" | "home" }> = ({ layout = "video" }) => {
  const frame = useCurrentFrame();
  const state = frameOf(IDEM_SCENE, frame);
  return (
    <IdempotentReceiverBoard
      beat={state.beat}
      layout={layout}
      camera={state.camera}
      packet={state.packet}
      traces={state.traces}
      live={state.live}
    />
  );
};
