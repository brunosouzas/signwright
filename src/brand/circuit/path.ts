// Polylines on the board: the lit part of a trace and the packet's position.

export type Point = { x: number; y: number };

/** How far each trace is lit, 0 to 1, by trace id. */
export type TraceMap<K extends string> = Record<K, number>;

function segmentLengths(points: Point[]): { lengths: number[]; total: number } {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const len = Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
    lengths.push(len);
    total += len;
  }
  return { lengths, total };
}

/**
 * SVG path of the polyline's prefix, from its first point through `progress` of its length
 * (above 1 counts as 1). Empty when progress is 0 or less or not a number, or there are fewer
 * than two points.
 */
export function revealedPath(points: Point[], progress: number): string {
  if (points.length < 2 || !(progress > 0)) return "";
  const { lengths, total } = segmentLengths(points);
  let left = total * Math.min(1, progress);
  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i]!;
    const a = points[i]!;
    const b = points[i + 1]!;
    if (left >= len) {
      d += ` L ${b.x} ${b.y}`;
      left -= len;
      continue;
    }
    const t = len === 0 ? 0 : left / len;
    d += ` L ${a.x + (b.x - a.x) * t} ${a.y + (b.y - a.y) * t}`;
    break;
  }
  return d;
}

/**
 * The point at `t` (clamped to 0..1; not a number counts as 0) of the polyline's length. No points give (0,0);
 * one point, or a polyline of zero length, gives its first point.
 */
export function pointOnPath(points: Point[], t: number): Point {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0]!;
  const clamped = Number.isNaN(t) ? 0 : Math.max(0, Math.min(1, t));
  const { lengths, total } = segmentLengths(points);
  if (total === 0) return points[0]!;
  let dist = clamped * total;
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i]!;
    if (dist <= len || i === lengths.length - 1) {
      const u = len === 0 ? 0 : dist / len;
      return {
        x: points[i]!.x + (points[i + 1]!.x - points[i]!.x) * u,
        y: points[i]!.y + (points[i + 1]!.y - points[i]!.y) * u,
      };
    }
    dist -= len;
  }
  return points[points.length - 1]!;
}
