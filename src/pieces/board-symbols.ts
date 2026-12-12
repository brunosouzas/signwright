// The symbols engraved on a chip of a cover (spec illustration-pieces, "Board
// symbols"; ADR 0025): one closed set, drawn around 0, 0 for a size of 160 (the
// widest reaches 92 from the centre), as lines with round ends. `boardChip` sets the line's width, so a symbol keeps
// the cover's one outline at any size.
//
// Colour: only `breaker`, `calls` and `pipeline` hold a state, and each shows its
// sign beside the colour (ADR 0017).
import { tokens } from "../../tokens/generated/tokens.ts";
import { el, type SvgNode } from "./node.ts";

const { ink, white, state } = tokens.color;

/** The nominal size a symbol is drawn for; the widest is 184 across. */
export const BOARD_SYMBOL_SIZE = 160;

/** What draws a symbol: `line` is the width that shows as the cover's outline at the symbol's scale. */
type Draw = (line: number) => readonly SvgNode[];

const path = (d: string): Draw => () => [el("path", { d, fill: "none" })];
const dot = (cx: number, cy: number, r: number): SvgNode => el("circle", { cx, cy, r, fill: ink, stroke: "none" });
const ring = (cx: number, cy: number, r: number, fill: string = white): SvgNode => el("circle", { cx, cy, r, fill });
const line = (d: string): SvgNode => el("path", { d, fill: "none" });
/** A sign inside a small cell: thinner than the outline, so it stays open. */
const thin = (d: string, width: number): SvgNode => el("path", { d, fill: "none", "stroke-width": width });

const CALLS = [
  [-60, -30],
  [0, -30],
  [60, -30],
  [-60, 30],
  [0, 30],
  [60, 30],
] as const;

export const BOARD_SYMBOLS = {
  arrow: path("M-64 0H58M16 -46L62 0L16 46"),
  book: path("M0 -44C-20 -62 -50 -64 -74 -60V54C-50 50 -20 52 0 70C20 52 50 50 74 54V-60C50 -64 20 -62 0 -44V70"),
  box: path("M0 -74L68 -40V40L0 74L-68 40V-40ZM-68 -40L0 -6L68 -40M0 -6V74"),
  braces: path("M-40 -70C-68 -70 -60 -42 -60 -26C-60 -8 -68 0 -80 0C-68 0 -60 8 -60 26C-60 42 -68 70 -40 70M40 -70C68 -70 60 -42 60 -26C60 -8 68 0 80 0C68 0 60 8 60 26C60 42 68 70 40 70M-26 2L-8 21L26 -21"),
  /** An open circuit breaker: the bar up and orange, its sign on the end (ADR 0017). */
  breaker: (width) => [
    line("M-80 20H-58M58 20H80"),
    el("path", { d: "M-52 20L42 -42", fill: "none", "stroke-width": 16 + 2 * width }),
    el("path", { d: "M-52 20L42 -42", fill: "none", stroke: state.blocked, "stroke-width": 16 }),
    ring(-52, 20, 17, state.blocked),
    ring(58, 20, 17),
    el("circle", { cx: 42, cy: -42, r: 21, fill: white, "stroke-width": width * 0.6 }),
    thin("M36 -50V-34M48 -50V-34", width * 0.7),
  ],
  calendar: path("M-66 -58H66V72H-66ZM-66 -24H66M-32 -74V-46M32 -74V-46M-28 26L-10 44L28 0"),
  /** Six calls: five failed and the sixth was refused without a call. */
  calls: (width) =>
    CALLS.flatMap(([x, y], i) => {
      const refused = i === CALLS.length - 1;
      return [
        el("rect", { x: x - 23, y: y - 23, width: 46, height: 46, rx: 8, fill: refused ? state.blocked : state.failure, "stroke-width": width * 0.7 }),
        thin(refused ? `M${x - 6} ${y - 9}v18M${x + 6} ${y - 9}v18` : `M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, width * 0.7),
      ];
    }),
  catalog: path("M-66 -66H-10V-10H-66ZM10 -66H66V-10H10ZM-66 10H-10V66H-66ZM12 40L30 58L66 16"),
  checklist: path("M-70 -50L-60 -39L-41 -62M-70 2L-60 13L-41 -10M-70 54L-60 65L-41 42M-12 -50H70M-12 2H70M-12 54H70"),
  clock: () => [el("circle", { cx: 0, cy: 0, r: 72, fill: "none" }), line("M0 0V-50M0 0L-21 36")],
  diagram: path("M-76 -68H-12V-22H-76ZM12 22H76V68H12ZM-44 -22V45H4M-10 31L6 45L-10 59"),
  document: path("M-56 -76H20L56 -40V76H-56ZM20 -76V-40H56M-28 -4H32M-28 22H32M-28 48H8"),
  fan: () => [line("M-76 0H-34L12 -50H58M-34 0H58M-34 0L12 50H58"), ring(-34, 0, 16), dot(64, -50, 13), dot(64, 0, 13), dot(64, 50, 13)],
  feed: () => [dot(-48, 54, 14), line("M-60 -2A68 68 0 0 1 8 66M-60 -54A118 118 0 0 1 58 66")],
  flask: path("M-22 -74H22M-14 -74V-20L-58 58A12 12 0 0 0 -48 76H48A12 12 0 0 0 58 58L14 -20V-74M-38 36H38"),
  layers: path("M0 -72L78 -36L0 0L-78 -36ZM-78 2L0 38L78 2M-78 38L0 74L78 38"),
  list: path("M-62 -48H62M-62 0H62M-62 48H24"),
  merge: () => [line("M-68 -66C-10 -66 0 0 60 0M-68 0H60M-68 66C-10 66 0 0 60 0"), ring(-68, -66, 15), ring(-68, 0, 15), ring(-68, 66, 15), ring(56, 0, 25)],
  metro: () => [line("M-78 0H78M-70 -66H-44L44 66H70M-70 66H-44L44 -66H70"), ring(0, 0, 22)],
  padlock: path("M-32 -12V-40A32 32 0 0 1 32 -40V-12M-56 -12H56V72H-56ZM0 22V40"),
  /** A pipeline whose last stage is done. */
  pipeline: () => [line("M-72 0H64"), ring(-72, 0, 19), ring(-8, 0, 19), ring(64, 0, 28, state.healthy), line("M52 1L61 10L77 -9")],
  router: () => [line("M-78 0H-34L12 -48H62M-34 0L12 48H62"), ring(-34, 0, 17), dot(70, -48, 13), dot(70, 48, 13)],
  server: path("M-64 -54H64V-8H-64ZM-64 8H64V54H-64ZM38 -31H39M38 31H39"),
  shapes: () => [line("M-70 -66H-14V-10H-70ZM44 -68L78 -10H10ZM-70 66L-14 12"), el("circle", { cx: 44, cy: 40, r: 29, fill: "none" })],
  shield: path("M0 -74L62 -54V-2C62 38 32 60 0 74C-32 60 -62 38 -62 -2V-54ZM-27 -2L-7 18L29 -22"),
  speaker: path("M-66 -20H-40L-4 -52V52L-40 20H-66ZM20 -28A40 40 0 0 1 20 28M42 -52A74 74 0 0 1 42 52"),
} as const satisfies Record<string, Draw>;

export type BoardSymbolName = keyof typeof BOARD_SYMBOLS;
export const BOARD_SYMBOL_NAMES = Object.keys(BOARD_SYMBOLS) as BoardSymbolName[];
