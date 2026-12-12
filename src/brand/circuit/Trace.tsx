// One trace of the board, drawn by role so no board writes a width
// (docs/circuit-board.md, "Trace weights").
import { revealedPath, type Point } from "./path.ts";
import { COLORS, STROKE } from "./tokens.ts";

/** `flow` is the message's path, `branch` a side trip back to it. */
export type TraceRole = "flow" | "branch";

export type TraceProps = {
  points: Point[];
  role: TraceRole;
  /** How much of the trace is lit, from its first point: 0 to 1. */
  progress: number;
  /** Lit colour; `lit` by default, a state's colour when the trace holds that state. */
  color?: string;
  /** Draw the idle track under the lit part (default true). */
  idle?: boolean;
};

/** The idle track at `STROKE.idle`, then the lit prefix at the role's width. */
export function Trace({ points, role, progress, color = COLORS.lit, idle = true }: TraceProps) {
  const lit = revealedPath(points, progress);
  const track = idle ? revealedPath(points, 1) : "";
  return (
    <g>
      {track ? (
        <path d={track} fill="none" stroke={COLORS.traceIdle} strokeWidth={STROKE.idle} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      {lit ? (
        <path d={lit} fill="none" stroke={color} strokeWidth={STROKE[role]} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
    </g>
  );
}
