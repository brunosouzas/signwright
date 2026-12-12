// The Integration Circuit board, published as `@brunosouzas/signwright/motion`
// (ADR 0015, ADR 0016, ADR 0018). The board grammar is docs/circuit-board.md.
export { COLORS, FPS, STROKE } from "./tokens.ts";
export { BOARD, PLACE, type Box } from "./layout.ts";
export { PART } from "./pieces.ts";
export { L1_CAMERA, cameraFor, mixCamera, viewBoxOf, type CameraLevel, type CameraRect } from "./camera.ts";
export { revealedPath, pointOnPath, type Point, type TraceMap } from "./path.ts";
export { Trace, type TraceProps, type TraceRole } from "./Trace.tsx";
export { BoardShell, StatusLine, type BoardShellProps, type Ground, type GroundGroup, type StatusLineProps } from "./chrome.tsx";
export { StateSign, type PartState, type SignKind, type StateSignProps } from "./signs.tsx";
export {
  Application,
  Caller,
  DeadLetterQueue,
  ExternalSystem,
  Memory,
  Message,
  Queue,
  Wait,
  type ApplicationProps,
  type CallerProps,
  type ExternalSystemProps,
  type MemoryProps,
  type MessageProps,
  type PartName,
  type QueueProps,
  type WaitProps,
} from "./parts.tsx";
export { Door, Switch, type DoorProps, type SwitchProps } from "./mechanisms.tsx";
export { Builder, type BuilderFrame } from "./builder.ts";
