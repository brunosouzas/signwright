// The Integration Circuit board, published as `@brunosouzas/signwright/motion`
// (ADR 0015, ADR 0016, ADR 0018, ADR 0027). The board grammar is docs/circuit-board.md.
export { COLORS, FPS, STROKE } from "./tokens.ts";
export { BOARD, LANES, PLACE, type Box } from "./layout.ts";
export { PART } from "./pieces.ts";
export { L1_CAMERA, cameraFor, mixCamera, viewBoxOf, type CameraLevel, type CameraRect } from "./camera.ts";
export { revealedPath, pointOnPath, type Point, type TraceMap } from "./path.ts";
export { Trace, type TraceProps, type TraceRole } from "./Trace.tsx";
export { BoardShell, StatusLine, type BoardShellProps, type Ground, type GroundGroup, type StatusLineProps } from "./chrome.tsx";
export { StateSign, type PartState, type SignKind, type StateSignProps } from "./signs.tsx";
export {
  Application,
  Caller,
  CompactChip,
  DeadLetterQueue,
  ExpansionSlot,
  ExternalSystem,
  Memory,
  Message,
  Queue,
  Wait,
  type ApplicationProps,
  type CallerProps,
  type CompactChipProps,
  type ExpansionSlotProps,
  type ExternalSystemProps,
  type MemoryProps,
  type MessageProps,
  type PartName,
  type QueueProps,
  type WaitProps,
} from "./parts.tsx";
export { Door, Switch, type DoorProps, type SwitchProps } from "./mechanisms.tsx";
export {
  CodeScreen,
  Folder,
  GoStamp,
  Lens,
  QuestionMark,
  QuestionSheet,
  RequestBubble,
  type CodeScreenProps,
  type FolderProps,
  type GoStampProps,
  type QuestionSheetProps,
  type RequestBubbleProps,
} from "./objects.tsx";
export { Builder, type BuilderFrame } from "./builder.ts";
