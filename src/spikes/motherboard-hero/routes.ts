/**
 * MotherboardHero — four pillars: Ingress · Integration Engine · Messaging · Systems.
 * Five-scene loop (sync / error / async / retry-DLQ / events).
 * Colours come from design-system tokens (ADR 0006 / 0009); type from ADR 0008.
 */

import { tokens } from "../../../tokens/generated/tokens";

export const FPS = 30;

const dark = tokens.brand.dark;
const state = tokens.color.state;

/** Board palette — every hex is a token (no freehand colours). */
export const COLORS = {
  board: dark.bg,
  cardIdle: dark.cardBg,
  cardActive: dark.cardBg,
  border: dark.border,
  zoneBorder: dark.border,
  chipBorder: dark.borderStrong,
  chipBg: tokens.illustration.codePanel,
  text: dark.text,
  muted: dark.textMuted,
  /** Idle traces on dark (ADR 0009 grid / border family). */
  traceIdle: tokens.surface.dark.grid,
  /** Ingress = caller (color.state.caller). */
  caller: state.caller,
  /** System / messaging active flow. */
  ice: dark.text,
  /** Packet + brand mark (canonical brand orange). */
  brand: tokens.illustration.accent,
  ok: state.healthy,
  warn: state.transitional,
  err: state.failure,
  screw: dark.warning,
  pageBoard: dark.bg,
  pagePaper: tokens.brand.light.bg,
  ink: tokens.color.ink,
  grid: tokens.surface.dark.grid,
} as const;

export const STROKE = { ingress: 2.5, system: 4.5, messaging: 4.5, idle: 1.75 } as const;

export type NodeId =
  | "order"
  | "payment"
  | "scheduler"
  | "erp"
  | "database"
  | "notification"
  | "workQueue"
  | "eventTopic"
  | "dlq";

/** Chip box in MotherboardHero — pads sit on these edges. */
export const ENGINE_BOX = { x: 378, y: 108, w: 204, h: 154 } as const;
export const ENGINE_LEFT = ENGINE_BOX.x;
export const ENGINE_RIGHT = ENGINE_BOX.x + ENGINE_BOX.w; // 582
export const ENGINE_BOTTOM = ENGINE_BOX.y + ENGINE_BOX.h; // 262

export type Lane = {
  id: NodeId;
  label: string;
  /** Card top-left for left/right columns; center x for messaging strip cards. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Path card ↔ engine; endpoints must match pin centers. */
  path: string;
  /** Pad centers (path endpoints). */
  pinCard: { x: number; y: number };
  pinEngine: { x: number; y: number };
  group: "ingress" | "system" | "messaging";
};

/** Ingress (left): sync APIs + scheduler trigger. Paths end on ENGINE_LEFT. */
export const INGRESS: readonly Lane[] = [
  {
    id: "order",
    label: "Order API",
    x: 54,
    y: 108,
    w: 212,
    h: 42,
    pinCard: { x: 266, y: 129 },
    pinEngine: { x: ENGINE_LEFT, y: 150 },
    path: `M 266 129 L 306 129 L 324 150 L ${ENGINE_LEFT} 150`,
    group: "ingress",
  },
  {
    id: "payment",
    label: "Payment API",
    x: 54,
    y: 168,
    w: 212,
    h: 42,
    pinCard: { x: 266, y: 189 },
    pinEngine: { x: ENGINE_LEFT, y: 170 },
    path: `M 266 189 L 306 189 L 312 170 L ${ENGINE_LEFT} 170`,
    group: "ingress",
  },
  {
    id: "scheduler",
    label: "Scheduler",
    x: 54,
    y: 228,
    w: 212,
    h: 42,
    pinCard: { x: 266, y: 249 },
    pinEngine: { x: ENGINE_LEFT, y: 210 },
    path: `M 266 249 L 306 249 L 324 210 L ${ENGINE_LEFT} 210`,
    group: "ingress",
  },
];

/** Systems (right): paths start on ENGINE_RIGHT. */
export const SYSTEMS: readonly Lane[] = [
  {
    id: "erp",
    label: "ERP",
    x: 694,
    y: 108,
    w: 212,
    h: 42,
    pinCard: { x: 694, y: 129 },
    pinEngine: { x: ENGINE_RIGHT, y: 150 },
    path: `M ${ENGINE_RIGHT} 150 L 630 150 L 648 129 L 694 129`,
    group: "system",
  },
  {
    id: "database",
    label: "Database",
    x: 694,
    y: 168,
    w: 212,
    h: 42,
    pinCard: { x: 694, y: 189 },
    pinEngine: { x: ENGINE_RIGHT, y: 170 },
    path: `M ${ENGINE_RIGHT} 170 L 630 170 L 636 189 L 694 189`,
    group: "system",
  },
  {
    id: "notification",
    label: "Notification",
    x: 694,
    y: 228,
    w: 212,
    h: 42,
    pinCard: { x: 694, y: 249 },
    pinEngine: { x: ENGINE_RIGHT, y: 210 },
    path: `M ${ENGINE_RIGHT} 210 L 630 210 L 636 249 L 694 249`,
    group: "system",
  },
];

/**
 * Messaging strip: paths leave ENGINE_BOTTOM.
 * Horizontal elbows sit at y=358 — below the zone title band (≈310–348) so they
 * do not cross "MESSAGING / how systems communicate".
 */
export const MESSAGING: readonly Lane[] = [
  {
    id: "workQueue",
    label: "Work Queue",
    x: 80,
    y: 368,
    w: 220,
    h: 40,
    pinCard: { x: 190, y: 368 },
    pinEngine: { x: 430, y: ENGINE_BOTTOM },
    path: `M 430 ${ENGINE_BOTTOM} L 430 358 L 190 358 L 190 368`,
    group: "messaging",
  },
  {
    id: "eventTopic",
    label: "Event Topic",
    x: 370,
    y: 368,
    w: 220,
    h: 40,
    pinCard: { x: 480, y: 368 },
    pinEngine: { x: 480, y: ENGINE_BOTTOM },
    path: `M 480 ${ENGINE_BOTTOM} L 480 368`,
    group: "messaging",
  },
  {
    id: "dlq",
    label: "Dead Letter Queue",
    x: 660,
    y: 368,
    w: 220,
    h: 40,
    pinCard: { x: 770, y: 368 },
    pinEngine: { x: 530, y: ENGINE_BOTTOM },
    path: `M 530 ${ENGINE_BOTTOM} L 530 358 L 770 358 L 770 368`,
    group: "messaging",
  },
];
export const ALL_LANES = [...INGRESS, ...SYSTEMS, ...MESSAGING] as const;

export const laneById = (id: NodeId): Lane => {
  const lane = ALL_LANES.find((l) => l.id === id);
  if (!lane) throw new Error(`unknown lane ${id}`);
  return lane;
};

export type Outcome = "ok" | "err" | "retry" | "ack" | "published" | "consumed";

export type SceneId = "sync" | "error" | "async" | "retry-dlq" | "events";

export type Scene = {
  id: SceneId;
  duration: number;
  title: string;
  engineOps: string;
  /** Sync HTTP caller that gets a final reply (null = async). */
  httpCaller: NodeId | null;
  httpOkStatus: string;
  httpErrStatus: string;
};

export const SCENES: readonly Scene[] = [
  {
    id: "sync",
    duration: 300,
    title: "Synchronous Integration",
    engineOps: "route · transform · aggregate",
    httpCaller: "order",
    httpOkStatus: "✓ 200 OK",
    httpErrStatus: "✕ 502",
  },
  {
    id: "error",
    duration: 280,
    title: "Error Handling",
    engineOps: "route · handle · notify",
    httpCaller: "payment",
    httpOkStatus: "✓ 200 OK",
    httpErrStatus: "✕ 502 Bad Gateway",
  },
  {
    id: "async",
    duration: 300,
    title: "Asynchronous Processing",
    engineOps: "publish · consume · process",
    httpCaller: null,
    httpOkStatus: "",
    httpErrStatus: "",
  },
  {
    id: "retry-dlq",
    duration: 340,
    title: "Retry & Dead Letter",
    engineOps: "consume · retry · recover",
    httpCaller: null,
    httpOkStatus: "",
    httpErrStatus: "",
  },
  {
    id: "events",
    duration: 300,
    title: "Event-Driven Integration",
    engineOps: "publish · subscribe · dispatch",
    httpCaller: "order",
    httpOkStatus: "✓ 202 Accepted",
    httpErrStatus: "✕ 500",
  },
];

/** Nominal durations — actual loop length is computed in motion.ts from path travel. */
export const TOTAL_FRAMES_NOMINAL = SCENES.reduce((n, s) => n + s.duration, 0);
