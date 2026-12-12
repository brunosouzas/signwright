// Boxes, stretches and how they meet, for the layout of a flow diagram (spec
// flow-diagrams; design D4 to D6 of the change flow-diagram-format).
//
// Why: the routes, the places of the words and the checks ask the same two
// questions (does a stretch enter a box, do two boxes overlap). Touching edges
// do not count, so boxes side by side are apart.
export type Point = readonly [x: number, y: number];
export type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
export type Stretch = readonly [Point, Point];

/** The straight stretches of a polyline. */
export const stretches = (points: readonly Point[]): Stretch[] => points.slice(1).map((point, i) => [points[i], point]);

export const isHorizontal = ([a, b]: Stretch): boolean => a[1] === b[1];

/** The box grown by `by` on every side (shrunk when negative). */
export const grown = (box: Box, by: number): Box => ({ x: box.x - by, y: box.y - by, width: box.width + 2 * by, height: box.height + 2 * by });

/** Whether a horizontal or vertical stretch passes inside a box. */
export const enters = ([[x1, y1], [x2, y2]]: Stretch, box: Box): boolean =>
  Math.max(x1, x2) > box.x && Math.min(x1, x2) < box.x + box.width && Math.max(y1, y2) > box.y && Math.min(y1, y2) < box.y + box.height;

export const overlap = (a: Box, b: Box): boolean => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
