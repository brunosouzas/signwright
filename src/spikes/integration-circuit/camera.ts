/**
 * Camera on the same 960×500 board: L1 full board → L2 Application → L3 Pattern.
 * Crops keep the board aspect so the SVG does not stretch.
 */
import { appFrame, boardLayers, type Box } from "./layout";
import { appRow } from "./pieces";

export type CameraLevel = "l1" | "l2" | "l3";
export type CameraRect = { x: number; y: number; w: number; h: number };

export const BOARD = { w: 960, h: 500 } as const;
const ASPECT = BOARD.w / BOARD.h;

export const L1_CAMERA: CameraRect = { x: 0, y: 0, w: BOARD.w, h: BOARD.h };

export const CB_PATTERN: Box = appRow(appFrame(boardLayers(false).application, 0, 1), 1, 1).pattern;
export const IDEM_PATTERN: Box = appRow(appFrame(boardLayers(true).application, 0, 1), 1, 1).pattern;

/** Expand a focus box to the board aspect, with padding, and keep it on the board. */
export function fitAspect(box: Box, pad: number): CameraRect {
  let x = box.x - pad;
  let y = box.y - pad;
  let w = box.w + pad * 2;
  let h = box.h + pad * 2;

  if (w / h > ASPECT) {
    const nh = w / ASPECT;
    y -= (nh - h) / 2;
    h = nh;
  } else {
    const nw = h * ASPECT;
    x -= (nw - w) / 2;
    w = nw;
  }

  if (w > BOARD.w) {
    w = BOARD.w;
    h = w / ASPECT;
  }
  if (h > BOARD.h) {
    h = BOARD.h;
    w = h * ASPECT;
  }

  x = Math.max(0, Math.min(x, BOARD.w - w));
  y = Math.max(0, Math.min(y, BOARD.h - h));
  return { x, y, w, h };
}

function frameAround(box: Box, x: number, w: number): CameraRect {
  const h = w / ASPECT;
  const cy = box.y + box.h / 2;
  let y = cy - h / 2;
  y = Math.max(0, Math.min(y, BOARD.h - h));
  return { x, y, w, h };
}

export function cameraFor(level: CameraLevel, app: Box, pattern: Box): CameraRect {
  // L2 keeps Ingress/Systems cards outside the frame so they are not sliced.
  if (level === "l2") return frameAround(app, 150, 660);
  // L3 keeps the pattern and the cards that sit beside it fully in frame.
  if (level === "l3") return frameAround(pattern, 156, 640);
  return L1_CAMERA;
}

export function mixCamera(a: CameraRect, b: CameraRect, t: number): CameraRect {
  const e = t * t * (3 - 2 * t);
  return {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e,
    w: a.w + (b.w - a.w) * e,
    h: a.h + (b.h - a.h) * e,
  };
}

export const CAMERA_FRAMES = 285;

/** Hold L1, zoom to L2, hold, zoom to L3, hold, return to L1. */
export function cameraAt(frame: number, l2: CameraRect, l3: CameraRect): CameraRect {
  const span = (from: number, to: number) => Math.min(1, Math.max(0, (frame - from) / (to - from)));
  if (frame < 30) return L1_CAMERA;
  if (frame < 75) return mixCamera(L1_CAMERA, l2, span(30, 75));
  if (frame < 120) return l2;
  if (frame < 165) return mixCamera(l2, l3, span(120, 165));
  if (frame < 210) return l3;
  if (frame < 255) return mixCamera(l3, L1_CAMERA, span(210, 255));
  return L1_CAMERA;
}

export function viewBoxOf(camera?: CameraRect): string {
  const c = camera ?? L1_CAMERA;
  return `${c.x} ${c.y} ${c.w} ${c.h}`;
}
