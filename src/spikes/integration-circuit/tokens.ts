/**
 * Shared board palette — same tokens as motherboard-hero (ADR 0006 / 0009).
 * Integration Circuit is a layout fork, not a new colour language.
 */
import { tokens } from "../../../tokens/generated/tokens";

const dark = tokens.brand.dark;
const state = tokens.color.state;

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
  caller: state.caller,
  ice: dark.text,
  brand: tokens.illustration.accent,
  /** Layer colours. Idle components stay on `border` until the packet activates them. */
  ingress: state.caller,
  application: tokens.brand.dark.tenavuAccent,
  pattern: tokens.illustration.accent,
  system: tokens.brand.dark.stackledgerAccent,
  messaging: dark.warning,
  ok: state.healthy,
  warn: state.transitional,
  /** The book diagram paints "Ignore the duplicate" in the blocked colour. */
  blocked: state.blocked,
  err: state.failure,
  screw: dark.warning,
  pageBoard: dark.bg,
  ink: tokens.color.ink,
  grid: tokens.surface.dark.grid,
} as const;

export const FPS = 30;
/**
 * Trace weight says what a trace is (reuse report, section 2); state stays in colour.
 * ingress: caller into the application or its first queue. flow: the message's main path.
 * branch: a side trip that returns to the main line (store lookup, state read).
 */
export const STROKE = { idle: 1.75, ingress: 2.5, flow: 4.5, branch: 2.5 } as const;
