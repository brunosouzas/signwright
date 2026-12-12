// The board's palette, trace weights and frame rate, read from the tokens
// (ADR 0015, ADR 0018, docs/circuit-board.md). The board reuses the dark surface
// and, for a state, the state colours of ADR 0017; its own colours are the two
// tones of the background.
import { tokens } from "../../../tokens/generated/tokens.ts";

const dark = tokens.surface.dark;
const state = tokens.color.state;

/**
 * Colour roles of the board. `ok`, `warn`, `blocked` and `err` show a state, and
 * nothing else has a colour: what a part is, its shape and its name tell (ADR 0017).
 */
export const COLORS = {
  board: dark.background,
  /** A part: its fill, its outline and details, and its inner fill. */
  body: dark.panel,
  line: dark.muted,
  soft: dark.grid,
  text: dark.text,
  muted: dark.muted,
  traceIdle: dark.grid,
  lit: dark.text,
  /** The background: the etched copper, then the capacitors, resistors and holes. */
  copper: tokens.circuit.board.copper,
  fitting: tokens.circuit.board.fitting,
  /** A message, a sign and a cell that holds a message: white with ink lines. */
  white: tokens.color.white,
  ink: tokens.color.ink,
  ok: state.healthy,
  warn: state.transitional,
  blocked: state.blocked,
  err: state.failure,
} as const;

/** Frames per second of every circuit scene. */
export const FPS: number = tokens.motion.fps;

/**
 * Trace widths in board units. A width says what a trace is, never its state: `flow` the
 * message's path, `branch` a side trip back to it, `idle` a track not yet lit.
 */
export const STROKE = tokens.circuit.trace;
