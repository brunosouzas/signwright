// One trace of the board, drawn by role so no board writes a width
// (docs/circuit-board.md, "Trace weights").
import { revealedPath, type Point } from "./path.ts";
import { COLORS, STROKE } from "./tokens.ts";

export type TraceRole = "ingress" | "flow" | "branch";

export type TraceProps = {
  points: Point[];
  role: TraceRole;
  /** How much of the trace is lit, from its first point: 0 to 1. */
  progress: number;
  /** Lit colour; defaults to `caller` for `ingress` and `ice` for `flow` and `branch`. */
  color?: string;
  /** Draw the idle track under the lit part (default true). */
  idle?: boolean;
};

/** The idle track at `STROKE.idle`, then the lit prefix at the role's width. */
export function Trace({ points, role, progress, color, idle = true }: TraceProps) {
  const lit = revealedPath(points, progress);
  const track = idle ? revealedPath(points, 1) : "";
  const litColor = color ?? (role === "ingress" ? COLORS.caller : COLORS.ice);
  return (
    <g>
      {track ? (
        <path d={track} fill="none" stroke={COLORS.traceIdle} strokeWidth={STROKE.idle} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      {lit ? (
        <path d={lit} fill="none" stroke={litColor} strokeWidth={STROKE[role]} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
    </g>
  );
}
