import React from "react";
import { Composition } from "remotion";
import { CB_BEATS } from "./beats";
import { CircuitBreakerBoard } from "./CircuitBreakerBoard";
import { FPS } from "./tokens";

const VIDEO = { width: 1920, height: 1080 } as const;

/** Remotion needs a component that reads beatId from defaultProps. */
const Still: React.FC<{ beatId?: string; layout?: "video" | "home" }> = ({ beatId = "closed", layout = "video" }) => {
  const beat = CB_BEATS.find((b) => b.id === beatId) ?? CB_BEATS[0]!;
  return <CircuitBreakerBoard beat={beat} layout={layout} />;
};

export const IntegrationCircuitRoot: React.FC = () => (
  <>
    {CB_BEATS.map((b) => (
      <Composition
        key={b.id}
        id={`ic-cb-${b.id}`}
        component={Still}
        durationInFrames={1}
        fps={FPS}
        {...VIDEO}
        defaultProps={{ beatId: b.id, layout: "video" as const }}
      />
    ))}
  </>
);
