// The Integration Circuit board, published as `@brunosouzas/signwright/motion`
// (ADR 0015, ADR 0016). The board grammar is docs/circuit-board.md.
export { COLORS, FPS, STROKE } from "./tokens.ts";
export { BOARD, boardLayers, appFrame, type Box, type BoardLayers } from "./layout.ts";
export { PIECE, appRow, edgeCard, messagingCards, type AppRow, type PatternSize } from "./pieces.ts";
export { L1_CAMERA, cameraFor, mixCamera, viewBoxOf, type CameraLevel, type CameraRect } from "./camera.ts";
export { revealedPath, pointOnPath, type Point, type TraceMap } from "./path.ts";
export { Trace, type TraceProps, type TraceRole } from "./Trace.tsx";
export { BoardShell, Zone, LayerZones, Pad, StatusAndLegend, baseLegend, type LegendItem, type PadTone } from "./chrome.tsx";
export { Builder, type BuilderFrame } from "./builder.ts";
