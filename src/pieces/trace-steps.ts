// How a trace of a board runs: each step straight or at 45 degrees (spec
// cover-cli, "Trace keys"; spec illustration-pieces, "Board trace"). Shared by the
// copper behind a drawing (cover.ts) and the trace between two parts (board.ts).
import type { Point } from "./ink.ts";

/** How far a step may be from straight or 45 degrees, a pin's place having two decimals; the rest is the rounding of a subtraction. */
const STEP_SLACK = 0.01 + 1e-9;
export const STEP_MESSAGE = "a trace runs straight or at 45 degrees from the point before";

export const onGrid = ([x0, y0]: Point, [x1, y1]: Point): boolean => {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  return Math.max(dx, dy) > STEP_SLACK && (dx <= STEP_SLACK || dy <= STEP_SLACK || Math.abs(dx - dy) <= STEP_SLACK);
};
