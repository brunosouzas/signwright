// The board's palette, trace weights and frame rate, read from the tokens
// (ADR 0015, docs/circuit-board.md). The board reuses the dark surface and, for
// a state, the state colours of ADR 0017: it adds no colour of its own.
import { tokens } from "../../../tokens/generated/tokens.ts";

const dark = tokens.brand.dark;
const state = tokens.color.state;

/**
 * Colour roles of the board. A component starts on `border` and is `lit` when the packet
 * reaches it; `ok`, `warn`, `blocked` and `err` show a state, and nothing else has a colour:
 * what a component is, its shape and its name tell (ADR 0017).
 */
export const COLORS = {
  board: dark.bg,
  cardIdle: dark.cardBg,
  cardActive: dark.cardBg,
  border: dark.border,
  zoneBorder: dark.border,
  chipBorder: dark.borderStrong,
  chipBg: tokens.illustration.codePanel,
  text: dark.text,
  muted: dark.textMuted,
  traceIdle: tokens.surface.dark.grid,
  lit: tokens.surface.dark.text,
  ok: state.healthy,
  warn: state.transitional,
  blocked: state.blocked,
  err: state.failure,
  screw: dark.border,
  pageBoard: dark.bg,
  ink: tokens.color.ink,
  grid: tokens.surface.dark.grid,
} as const;

/** Frames per second of every circuit scene. */
export const FPS: number = tokens.motion.fps;

/**
 * Trace widths in board units. A width says what a trace is, never its state:
 * `ingress` the caller into the application, `flow` the message's main path,
 * `branch` a side trip back to the main line, `idle` a track not yet lit.
 */
export const STROKE = tokens.circuit.trace;
