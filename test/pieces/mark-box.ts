import type { SvgNode } from "../../src/pieces/node";

export type Point = readonly [number, number];
export type Box = [number, number, number, number];

/** The largest angle between two points of an arc: a chord of a 10-unit arc stays within 0.01 of it. */
const ARC_STEP = Math.PI / 36;
/** Points along a Bezier curve, its end included. */
const BEZIER_STEPS = 24;

/** The points of an SVG arc from `from`, its end included and the axis extremes exact. A radius too small for its
 * chord by rounding is scaled up, as SVG does. */
const arcPoints = ([x0, y0]: Point, [rx, , , large, sweep, x1, y1]: readonly number[]): Point[] => {
  const [hx, hy] = [(x0 - x1) / 2, (y0 - y1) / 2];
  const half2 = hx * hx + hy * hy;
  const r2 = Math.max(rx * rx, half2);
  const k = Math.sqrt(Math.max(0, (r2 - half2) / half2)) * (large !== sweep ? 1 : -1);
  const [cx, cy, r] = [k * hy + (x0 + x1) / 2, -k * hx + (y0 + y1) / 2, Math.sqrt(r2)];
  const start = Math.atan2(y0 - cy, x0 - cx);
  let end = Math.atan2(y1 - cy, x1 - cx);
  if (sweep && end < start) end += 2 * Math.PI;
  if (!sweep && end > start) end -= 2 * Math.PI;
  const [low, high] = [Math.min(start, end), Math.max(start, end)];
  const extremes = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => (i * Math.PI) / 2).filter((angle) => angle > low && angle < high);
  const steps = Math.ceil((high - low) / ARC_STEP);
  const angles = [...Array.from({ length: steps }, (_, i) => start + ((end - start) * (i + 1)) / steps), ...extremes].sort((a, b) => (end > start ? a - b : b - a));
  return angles.map((angle): Point => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
};

/** A point of a Bezier curve with these control points, at `t`. */
const bezierAt = (points: readonly Point[], t: number): Point =>
  points.length === 1 ? points[0] : bezierAt(points.slice(1).map(([x, y], i): Point => [points[i][0] + (x - points[i][0]) * t, points[i][1] + (y - points[i][1]) * t]), t);

/** The subpaths of a path of absolute M, L, H, V, Q, C, A (circular) and Z commands, each as its points in order. */
export const subpaths = (d: string): Point[][] => {
  const paths: Point[][] = [];
  let at: Point = [0, 0];
  for (const [, command, args] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const v = (args.match(/-?[\d.]+/g) ?? []).map(Number);
    const path = paths.at(-1)!;
    if (command === "Z") continue;
    if (command === "M") paths.push([(at = [v[0], v[1]])]);
    else if (command === "L") path.push((at = [v[0], v[1]]));
    else if (command === "H") path.push((at = [v[0], at[1]]));
    else if (command === "V") path.push((at = [at[0], v[0]]));
    else if (command === "A") {
      path.push(...arcPoints(at, v));
      at = [v[5], v[6]];
    } else if (command === "Q" || command === "C") {
      const controls: Point[] = [at, ...Array.from({ length: v.length / 2 }, (_, i): Point => [v[2 * i], v[2 * i + 1]])];
      path.push(...Array.from({ length: BEZIER_STEPS }, (_, i) => bezierAt(controls, (i + 1) / BEZIER_STEPS)));
      at = controls.at(-1)!;
    } else throw new Error(`subpaths: command ${command} is not read`);
  }
  return paths;
};

/** A rect's, circle's or path's box, widened by half its stroke width. */
export const boxOf = (node: SvgNode): Box => {
  const a = node.attrs;
  const half = a.stroke === undefined || a.stroke === "none" ? 0 : Number(a["stroke-width"]) / 2;
  if (node.tag === "rect") return [Number(a.x) - half, Number(a.y) - half, Number(a.x) + Number(a.width) + half, Number(a.y) + Number(a.height) + half];
  if (node.tag === "circle") {
    const [cx, cy, r] = [a.cx, a.cy, a.r].map(Number);
    return [cx - r - half, cy - r - half, cx + r + half, cy + r + half];
  }
  const points = subpaths(String(a.d)).flat();
  const xs = points.map(([px]) => px);
  const ys = points.map(([, py]) => py);
  return [Math.min(...xs) - half, Math.min(...ys) - half, Math.max(...xs) + half, Math.max(...ys) + half];
};
