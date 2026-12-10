/** Point along a polyline, t from 0 to 1, used by packet travel. */
export function pointOnPath(points: { x: number; y: number }[], t: number): { x: number; y: number } {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0]!;
  const clamped = Math.max(0, Math.min(1, t));
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const len = Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
    lengths.push(len);
    total += len;
  }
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
