import React from "react";
import { Composition } from "remotion";
import { CB_BEATS } from "./beats";
import { CircuitBreakerBoard } from "./CircuitBreakerBoard";
import { IDEM_BEATS } from "./idempotentBeats";
import { IdempotentReceiverBoard } from "./IdempotentReceiverBoard";
import { SizingBoard } from "./SizingBoard";
import { FPS } from "./tokens";

const VIDEO = { width: 1920, height: 1080 } as const;

const CbStill: React.FC<{ beatId?: string; layout?: "video" | "home" }> = ({
  beatId = "closed",
  layout = "video",
}) => {
  const beat = CB_BEATS.find((b) => b.id === beatId) ?? CB_BEATS[0]!;
  return <CircuitBreakerBoard beat={beat} layout={layout} />;
};

const IdemStill: React.FC<{ beatId?: string; layout?: "video" | "home" }> = ({
  beatId = "new",
  layout = "video",
}) => {
  const beat = IDEM_BEATS.find((b) => b.id === beatId) ?? IDEM_BEATS[0]!;
  return <IdempotentReceiverBoard beat={beat} layout={layout} />;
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
        defaultProps={{ beatId: b.id, layout: "video" as const }}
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
        defaultProps={{ beatId: b.id, layout: "video" as const }}
      />
    ))}
  </>
);
