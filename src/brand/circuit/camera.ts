// Camera on the 960 x 500 board: L1 the whole board, L2 the application,
// L3 the pattern. Every frame keeps the board's aspect, so the SVG never stretches.
import { BOARD, type Box } from "./layout.ts";

export type CameraLevel = "l1" | "l2" | "l3";
export type CameraRect = { x: number; y: number; w: number; h: number };

const ASPECT = BOARD.w / BOARD.h;

export const L1_CAMERA: CameraRect = { x: 0, y: 0, w: BOARD.w, h: BOARD.h };

function frameAround(box: Box, x: number, w: number): CameraRect {
  const h = w / ASPECT;
  const cy = box.y + box.h / 2;
  const y = Math.max(0, Math.min(cy - h / 2, BOARD.h - h));
  return { x, y, w, h };
}

/**
 * The frame of a level. L2 keeps the Ingress and Systems cards out of frame so they are not
 * sliced (x 150, width 660); L3 keeps the pattern and the cards beside it whole (x 156,
 * width 640). y centres on the application (L2) or the pattern (L3), clamped to the board.
 */
export function cameraFor(level: CameraLevel, app: Box, pattern: Box): CameraRect {
  if (level === "l2") return frameAround(app, 150, 660);
  if (level === "l3") return frameAround(pattern, 156, 640);
  return { ...L1_CAMERA };
}

/** Ease from `a` to `b` (smoothstep); `t` is clamped to 0..1, and not a number counts as 0. */
export function mixCamera(a: CameraRect, b: CameraRect, t: number): CameraRect {
  const c = Number.isNaN(t) ? 0 : Math.max(0, Math.min(1, t));
  const e = c * c * (3 - 2 * c);
  return {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e,
    w: a.w + (b.w - a.w) * e,
    h: a.h + (b.h - a.h) * e,
  };
}

/** A camera rectangle, or the whole board, as an SVG `viewBox`. */
export function viewBoxOf(camera?: CameraRect): string {
  const c = camera ?? L1_CAMERA;
  return `${c.x} ${c.y} ${c.w} ${c.h}`;
}
