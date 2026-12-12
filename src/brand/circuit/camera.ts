// Camera on the 960 x 540 board: L1 the whole board, L3 the space between the
// caller and the external system. Every frame keeps the board's aspect, so the
// SVG never stretches.
import { BOARD, type Box } from "./layout.ts";

export type CameraLevel = "l1" | "l3";
export type CameraRect = { x: number; y: number; w: number; h: number };

export const L1_CAMERA: CameraRect = { x: 0, y: 0, w: BOARD.w, h: BOARD.h };

/** The L3 frame: it ends 7 units clear of the caller and 8 of the system at their standard places. */
const L3 = { x: 164, w: 608, h: 342 } as const;

/**
 * The frame of a level. L3 centres on the pattern's height, clamped to the board, and
 * throws a RangeError without a pattern, or with one that does not fit in it whole.
 */
export function cameraFor(level: CameraLevel, pattern?: Box): CameraRect {
  if (level === "l1") return { ...L1_CAMERA };
  if (!pattern) throw new RangeError("cameraFor: the l3 frame needs the pattern's box, found none");
  const y = Math.max(0, Math.min(pattern.y + pattern.h / 2 - L3.h / 2, BOARD.h - L3.h));
  const held = pattern.x >= L3.x && pattern.x + pattern.w <= L3.x + L3.w && pattern.y >= y && pattern.y + pattern.h <= y + L3.h;
  // `held` is false for a NaN too, since every comparison with it is.
  if (!held || !(pattern.w >= 0) || !(pattern.h >= 0)) {
    throw new RangeError(`cameraFor: the pattern ${JSON.stringify(pattern)} does not fit in the l3 frame, x ${L3.x} to ${L3.x + L3.w} and ${L3.h} high`);
  }
  return { x: L3.x, y, w: L3.w, h: L3.h };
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
