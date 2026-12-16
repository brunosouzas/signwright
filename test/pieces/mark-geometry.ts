// The geometry of the marks, written from the tables of change
// marks-in-two-forms (design.md, "Geometry") and not from symbol.ts: centre
// lines with widths, bodies, pins, contacts and signs. A test compares the
// paths the piece draws with these shapes, point by point.
//
// Each shape is a signed distance: negative inside, zero on its edge.
import { subpaths, type Point } from "./mark-box";

export type Distance = (x: number, y: number) => number;

/** The distance to a line of points. Plain arithmetic: the tests ask for it millions of times. */
const toLine = (points: readonly Point[], x: number, y: number): number => {
  let nearest2 = Infinity;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const dx = points[i][0] - x0;
    const dy = points[i][1] - y0;
    const length2 = dx * dx + dy * dy;
    const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / length2));
    const ex = x - x0 - t * dx;
    const ey = y - y0 - t * dy;
    nearest2 = Math.min(nearest2, ex * ex + ey * ey);
  }
  return Math.sqrt(nearest2);
};

export const union = (...shapes: Distance[]): Distance => (x, y) => Math.min(...shapes.map((shape) => shape(x, y)));
export const minus = (shape: Distance, ...cuts: Distance[]): Distance => (x, y) => Math.max(shape(x, y), ...cuts.map((cut) => -cut(x, y)));
const placed = (shape: Distance, k: number, dx: number, dy: number): Distance => (x, y) => shape((x - dx) / k, (y - dy) / k) * k;
/** A stroke: every point within half its width of its line. `Z` closes the line. */
const stroke = (d: string, width: number): Distance => {
  const lines = subpaths(d).map((points) => (d.trim().endsWith("Z") ? [...points, points[0]] : points));
  return (x, y) => Math.min(...lines.map((line) => toLine(line, x, y))) - width / 2;
};
const disc = (cx: number, cy: number, r: number): Distance => (x, y) => Math.hypot(x - cx, y - cy) - r;
const box = (x0: number, y0: number, width: number, height: number, r = 0): Distance => (x, y) => {
  const [qx, qy] = [Math.abs(x - x0 - width / 2) - width / 2 + r, Math.abs(y - y0 - height / 2) - height / 2 + r];
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
};

/** Where the subpaths cross the horizontal line at y. */
const crossings = (paths: readonly (readonly Point[])[], y: number): number[] => {
  const found: number[] = [];
  for (const points of paths) {
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const yi = points[i][1];
      const yj = points[j][1];
      if (yi > y === yj > y) continue;
      const xi = points[i][0];
      const xj = points[j][0];
      found.push(((xj - xi) * (y - yi)) / (yj - yi) + xi);
    }
  }
  return found;
};
const odd = (found: readonly number[], x: number): boolean => found.reduce((inside, at) => (x < at ? !inside : inside), false);
/** Whether a point is inside the subpaths, by the even-odd rule. */
const isInside = (paths: readonly (readonly Point[])[], x: number, y: number): boolean => odd(crossings(paths, y), x);
/** A closed outline of one subpath. */
const outline = (d: string): Distance => {
  const [points] = subpaths(d);
  const closed = [...points, points[0]];
  return (x, y) => toLine(closed, x, y) * (isInside([points], x, y) ? -1 : 1);
};

type Brand = "brunosouzas" | "tenavu" | "stackledger";
const LINES: Record<Brand, { lines: Distance; moon: Point }> = {
  brunosouzas: { lines: union(stroke("M8 4.4 V20.8", 5), (x, y) => Math.abs(Math.hypot(x - 15.4, y - 20.8) - 7.4) - 2.5), moon: [8, 4.4] },
  tenavu: { lines: union(stroke("M11.2 5.6 V22.2 A6 6 0 0 0 17.2 28.2 H19.2", 5), stroke("M6.6 13.4 H23", 4.8)), moon: [23, 13.4] },
  stackledger: {
    lines: stroke("M21.8 13.3 H12.6 A3.4 3.4 0 0 0 11.493 19.915 L16.635 21.685 A3.4 3.4 0 0 1 15.528 28.3 H14.6 A8.5 8.5 0 0 1 9.136 26.311", 4.6),
    moon: [21.8, 13.3],
  },
};
/** Each letter: its lines, cut 4.85 from the moon's centre. */
export const letterOf = (brand: Brand): Distance => minus(LINES[brand].lines, disc(LINES[brand].moon[0], LINES[brand].moon[1], 4.85));
export const moonOf = (brand: Brand): Distance => disc(LINES[brand].moon[0], LINES[brand].moon[1], 3.35);

const row = (centres: readonly number[], width: number, y: number, height: number): Distance => union(...centres.map((centre) => box(centre - width / 2, y, width, height)));
const PINS = [10.1, 16, 21.9];
export const STICK_BODY = "M2.5 6 H29.5 Q31.5 6 31.5 8 V12.4 A2 2 0 0 0 31.5 16.4 V26 H20.5 V23.6 H17.4 V26 H0.5 V16.4 A2 2 0 0 0 0.5 12.4 V8 Q0.5 6 2.5 6 Z";
export const STICK_CONTACTS = [3.6, 6.6, 9.6, 12.6, 23.4, 26.4, 29];
const BODIES: Record<Brand, { body: Distance; at: readonly [number, number, number] }> = {
  brunosouzas: {
    body: union(box(4, 4, 24, 24, 4), ...PINS.flatMap((centre) => [box(centre - 1.1, 1, 2.2, 30, 1), box(1, centre - 1.1, 30, 2.2, 1)])),
    at: [0.66, 6.12, 5.52],
  },
  tenavu: {
    body: minus(
      outline("M5.5 2 H26.5 Q29.5 2 29.5 5 V21.5 Q29.5 24 27 24 H23.5 V27 Q23.5 30 20.5 30 H11.5 Q8.5 30 8.5 27 V24 H5 Q2.5 24 2.5 21.5 V5 Q2.5 2 5.5 2 Z"),
      row([8, 11.2, 14.4, 17.6, 20.8, 24], 1.15, 2, 3.6),
    ),
    at: [0.68, 5.61, 5.11],
  },
  stackledger: { body: minus(outline(STICK_BODY), row(STICK_CONTACTS, 1.15, 23.2, 3)), at: [0.7, 4.8, 0.41] },
};
export const bodyOf = (brand: Brand): Distance => BODIES[brand].body;
/** The letter and its moon where they sit in the brand's Part. */
export const letterInPart = (brand: Brand): Distance => placed(union(letterOf(brand), moonOf(brand)), ...BODIES[brand].at);

const SIGN_LINES = {
  log: ["M24.6 21.9 H30.4 M24.6 25.3 H30.4 M24.6 28.7 H27.6", 1.7],
  errors: ["M27.5 21.8 L30.4 28.8 H24.6 Z", 1.58],
  audit: ["M24.9 25.6 L27 27.7 L30.1 23", 1.87],
  contract: ["M24.9 21.4 H28 L30.1 23.5 V28.9 H24.9 Z", 1.44],
  breaker: ["M24.6 28 H25.6 L29.6 22.4 M29.2 28 H30.4", 1.7],
} as const;
export const SIGN_NAMES = ["log", "errors", "audit", "contract", "breaker"] as const;
export const signInPart = (sign: keyof typeof SIGN_LINES): Distance => placed(stroke(SIGN_LINES[sign][0], SIGN_LINES[sign][1]), 2, -39, -35);

/** The points of a grid 0.1 apart over the 32 x 32 box. */
export const GRID: readonly number[] = Array.from({ length: 321 }, (_, i) => i / 10);

/**
 * The side of each grid point of a row: -1 inside the shape, 1 outside, 0 within 0.05 of an edge. A signed distance
 * changes by at most the step taken, so a point at distance d settles every point nearer than |d| - 0.05 without
 * asking for theirs: the answer is the same as asking at each point, with far fewer questions.
 */
export const sides = (shape: Distance, y: number): number[] => {
  const row: number[] = [];
  while (row.length < GRID.length) {
    const distance = shape(GRID[row.length], y);
    const side = Math.abs(distance) > 0.05 ? Math.sign(distance) : 0;
    // One point less than the distance allows, for the rounding of the grid.
    const settled = Math.max(1, Math.floor((Math.abs(distance) - 0.05) / 0.1));
    for (let i = 0; i < settled && row.length < GRID.length; i++) row.push(side);
  }
  return row;
};

/** Whether each grid point of a row is inside the subpaths, by the even-odd rule. */
export const insides = (paths: readonly (readonly Point[])[], y: number): boolean[] => {
  const found = crossings(paths, y);
  return GRID.map((x) => odd(found, x));
};

/** The grid points, farther than 0.05 from an edge of the shape, where the path and the shape disagree. */
export const disagreements = (paths: readonly (readonly Point[])[], shape: Distance): Point[] =>
  GRID.flatMap((y) => {
    const row = sides(shape, y);
    const drawn = insides(paths, y);
    return GRID.flatMap((x, i): Point[] => (row[i] !== 0 && row[i] < 0 !== drawn[i] ? [[x, y]] : []));
  });
