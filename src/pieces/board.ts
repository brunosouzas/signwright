// The parts of the circuit board on a cover and in a board diagram (spec
// illustration-pieces, "Board parts on a cover"; ADR 0025, ADR 0026). They are the parts of ADR 0018 in the light
// grammar of ADR 0009, as large as a cover needs: white bodies, ink lines and one
// outline (`cover.boardOutline`) whatever the part's size, so the frame reads as
// one drawing. A position is the part's centre unless its parameter says otherwise.
//
// Colour: a part is neutral. A state's fill goes to the trace, the pad, the cell,
// the card, the port or the switch that holds it, and always with its sign, but for
// a trace, which ends in the pad that draws it (ADR 0017).
//
// What can go wrong: a size outside a part's range, a trace off the 45 degree
// grid, a door whose gaps leave no plate, a letter cell without its letter or a
// text that does not fit its cell are reported by the cover command and throw from code.
import { tokens } from "../../tokens/generated/tokens.ts";
import { BOARD_SYMBOL_NAMES, BOARD_SYMBOL_SIZE, BOARD_SYMBOLS, type BoardSymbolName } from "./board-symbols.ts";
import { limits, words, type Point } from "./ink.ts";
import { drawn, el, g, r2, type SvgNode } from "./node.ts";
import { label, MAX_SIZE, num, pos, size, type ParamSpec, type Problem } from "./params.ts";
import { definePiece } from "./piece.ts";
import { SIGN_DISC, SIGNS, stateSign } from "./state-sign.ts";
import { onGrid, STEP_MESSAGE } from "./trace-steps.ts";

const { ink, white } = tokens.color;
const soft = tokens.brand.light.border;
const { boardOutline: OUTLINE, boardTrace: TRACE } = tokens.cover;

export const BOARD_STATES = ["healthy", "transitional", "blocked", "failure"] as const;
export type BoardState = (typeof BOARD_STATES)[number];
const stateParam: ParamSpec = { kind: "enum", values: BOARD_STATES };
const fillOf = (state: BoardState | undefined): string => (state === undefined ? white : tokens.color.state[state]);

const OUTLINED = { stroke: ink, "stroke-width": OUTLINE, "stroke-linecap": "round", "stroke-linejoin": "round" } as const;
const line = (d: string, width: number = OUTLINE): SvgNode => el("path", { d, fill: "none", ...OUTLINED, "stroke-width": width });
const box = (x: number, y: number, width: number, height: number, rx: number, fill: string = white, width2: number = OUTLINE): SvgNode =>
  el("rect", { x: r2(x), y: r2(y), width: r2(width), height: r2(height), rx: r2(rx), fill, ...OUTLINED, "stroke-width": width2 });

/** A word centred on (x, y), in the sans or the code face. */
const word = (x: number, y: number, value: string, fontSize: number, family: string = tokens.font.sans): SvgNode =>
  words(x, y + fontSize * 0.355, value, { "font-family": family, "font-size": r2(fontSize), "font-weight": 700, fill: ink, stroke: "none", "text-anchor": "middle" });
const mono = tokens.font.mono;
/** The advance of a letter of the code face, in ems. */
const MONO_ADVANCE = 0.6;

/** The sign of a state on its disc; `stateSign` takes a radius up to 200, so a part larger than any frame keeps that one. */
const signDisc = (kind: BoardState, cx: number, cy: number, r: number): readonly SvgNode[] => stateSign({ kind, cx, cy, r: Math.min(200, r) }).body;

// ---------- the chip ----------

export const CHIP_SIDES = ["top", "right", "bottom", "left"] as const;
export type ChipSide = (typeof CHIP_SIDES)[number];
/** How far a pin reaches past the body's edge, to the outside of its round end. */
export const CHIP_PIN = 22;
const PIN_STEP = 52;
const PIN_INSET = 34;
/** Places of the pins along a side of `length`, from its centre. */
export const chipPins = (length: number, pinStep: number = PIN_STEP): number[] => {
  const room = length - 2 * PIN_INSET;
  const gaps = Math.max(1, Math.round(room / pinStep));
  return Array.from({ length: gaps + 1 }, (_, i) => r2(-room / 2 + (i * room) / gaps));
};

export type BoardChipParams = { cx: number; cy: number; width: number; height: number; pins?: ChipSide[]; pinStep?: number; word?: string; wordSize?: number; symbol?: BoardSymbolName; symbolSize?: number };
/** An application: a chip with its pins, and a word or a symbol on it. */
export const boardChip = definePiece<BoardChipParams>(
  "boardChip",
  {
    cx: pos(),
    cy: pos(),
    width: size(true, 120),
    height: size(true, 120),
    pins: { kind: "array", of: { kind: "enum", values: CHIP_SIDES }, maxItems: CHIP_SIDES.length },
    pinStep: num({ min: 40, max: 400 }),
    word: label(false),
    wordSize: num({ min: 16, max: 200 }),
    symbol: { kind: "enum", values: BOARD_SYMBOL_NAMES },
    symbolSize: size(false, 60),
  },
  ({ cx, cy, width: w, height: h, pins = [...CHIP_SIDES], pinStep, word: value, wordSize = 60, symbol, symbolSize = BOARD_SYMBOL_SIZE }) => {
    const reach = CHIP_PIN - OUTLINE / 2;
    const side: Record<ChipSide, () => string[]> = {
      top: () => chipPins(w, pinStep).map((at) => `M${r2(cx + at)} ${r2(cy - h / 2)}v${-reach}`),
      right: () => chipPins(h, pinStep).map((at) => `M${r2(cx + w / 2)} ${r2(cy + at)}h${reach}`),
      bottom: () => chipPins(w, pinStep).map((at) => `M${r2(cx + at)} ${r2(cy + h / 2)}v${reach}`),
      left: () => chipPins(h, pinStep).map((at) => `M${r2(cx - w / 2)} ${r2(cy + at)}h${-reach}`),
    };
    const legs = CHIP_SIDES.filter((name) => pins.includes(name)).flatMap((name) => side[name]());
    const scale = symbolSize / BOARD_SYMBOL_SIZE;
    return drawn(
      [
        ...(legs.length > 0 ? [line(legs.join(""))] : []),
        box(cx - w / 2, cy - h / 2, w, h, 20),
        el("circle", { cx: r2(cx - w / 2 + 26), cy: r2(cy - h / 2 + 26), r: 8, fill: ink, stroke: "none" }),
        ...(symbol === undefined ? [] : [g({ transform: `translate(${r2(cx)} ${r2(cy)}) scale(${r2(scale)})`, ...OUTLINED, "stroke-width": r2(OUTLINE / scale) }, ...BOARD_SYMBOLS[symbol](OUTLINE / scale))]),
      ],
      value === undefined ? [] : [word(cx, cy, value, wordSize)],
    );
  },
  ({ word: value, wordSize, symbol, symbolSize }) =>
    limits(
      value !== undefined && symbol !== undefined && { path: "symbol", message: "a chip takes a word or a symbol, not both" },
      value === undefined && wordSize !== undefined && { path: "wordSize", message: "needs word" },
      symbol === undefined && symbolSize !== undefined && { path: "symbolSize", message: "needs symbol" },
    ),
);

// ---------- what happens on the trace ----------

export type BoardTraceParams = { points: Point[]; state?: BoardState; idle?: boolean };
/** The path of a message, each step straight or at 45 degrees. A state's trace ends in the pad that shows its sign. */
export const boardTrace = definePiece<BoardTraceParams>(
  "boardTrace",
  { points: { kind: "array", required: true, minItems: 2, maxItems: 40, of: { kind: "point", required: true } }, state: stateParam, idle: { kind: "boolean" } },
  ({ points, state, idle = false }) =>
    drawn([
      el("path", {
        d: points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${r2(x)} ${r2(y)}`).join(""),
        fill: "none",
        ...OUTLINED,
        stroke: idle ? soft : state === undefined ? ink : fillOf(state),
        "stroke-width": TRACE,
      }),
    ]),
  ({ points, state, idle }) => [
    ...limits(idle === true && state !== undefined && { path: "idle", message: "a way nothing takes has no state" }),
    ...points.flatMap((point, i): Problem[] => (i > 0 && !onGrid(points[i - 1], point) ? [{ path: `points[${i}]`, message: STEP_MESSAGE }] : [])),
  ],
);

export const PAD_RADIUS = 36;
/** The size of a pad's text when `textSize` is not given, per unit of its radius. */
export const PAD_TEXT = 1.05;
export type BoardPadParams = { cx: number; cy: number; r?: number; text?: string; textSize?: number; state?: BoardState };
/** A stop on a trace: empty, or with a short text. In a state it takes the fill, with the sign inside, or on a disc when a text is there. */
export const boardPad = definePiece<BoardPadParams>(
  "boardPad",
  { cx: pos(), cy: pos(), r: size(false, 20), text: label(false), textSize: num({ min: 16, max: 200 }), state: stateParam },
  ({ cx, cy, r = PAD_RADIUS, text, textSize = r * PAD_TEXT, state }) =>
    drawn(
      [
        el("circle", { cx: r2(cx), cy: r2(cy), r: r2(r), fill: fillOf(state), ...OUTLINED }),
        ...(state === undefined
          ? []
          : text === undefined
            ? [g({ transform: `translate(${r2(cx)} ${r2(cy)}) scale(${r2(r / SIGN_DISC.radius)})`, stroke: "none" }, ...SIGNS[state])]
            : signDisc(state, cx + r * 0.85, cy - r * 0.85, Math.max(16, r * 0.45))),
      ],
      text === undefined ? [] : [word(cx, cy, text, textSize)],
    ),
  ({ text, textSize }) => limits(text === undefined && textSize !== undefined && { path: "textSize", message: "needs text" }),
);

/** The width of a door's plates, round ends included. */
export const DOOR_WIDTH = 38;
export type BoardDoorParams = { x: number; top: number; bottom: number; gaps?: number[]; gap?: number };
/** Plates across the trace: one when closed, and one more for each gap, centred on a y, that lets a trace through. */
export const boardDoor = definePiece<BoardDoorParams>(
  "boardDoor",
  { x: pos(), top: pos(), bottom: pos(), gaps: { kind: "array", of: { kind: "number", required: true }, maxItems: 10 }, gap: size(false, TRACE) },
  ({ x, top, bottom, gaps = [], gap = 92 }) => {
    const edges = [top, ...gaps.flatMap((y) => [y - gap / 2, y + gap / 2]), bottom];
    const plates = Array.from({ length: edges.length / 2 }, (_, i) => `M${r2(x)} ${r2(edges[2 * i] + DOOR_WIDTH / 2)}V${r2(edges[2 * i + 1] - DOOR_WIDTH / 2)}`);
    return drawn([line(plates.join(""), DOOR_WIDTH)]);
  },
  ({ top, bottom, gaps = [], gap = 92 }) => {
    const edges = [top, ...gaps.flatMap((y) => [y - gap / 2, y + gap / 2]), bottom];
    const short = (i: number): boolean => edges[2 * i + 1] - edges[2 * i] < DOOR_WIDTH;
    if (gaps.length === 0) return limits(short(0) && { path: "bottom", message: `a plate is at least ${DOOR_WIDTH} long` });
    return gaps.flatMap((_, i) => (short(i) || (i === gaps.length - 1 && short(i + 1)) ? [{ path: `gaps[${i}]`, message: `leaves a plate shorter than ${DOOR_WIDTH}` }] : []));
  },
);

export const SWITCH_POSITIONS = ["open", "closed", "test"] as const;
export type BoardSwitchParams = { x: number; y: number; position?: (typeof SWITCH_POSITIONS)[number]; length?: number; state?: "healthy" };
/** The contacts of a circuit breaker are this far apart, unless `length` says otherwise. */
export const SWITCH_LENGTH = 360;
/** The free space between a bar that is down and the sign over it. */
const SIGN_GAP = 14;
/** A circuit breaker on a trace: `x`, `y` is the contact the bar turns on, the other is `length` to the right. Open is blocked, under test is transitional, closed is neutral or healthy. */
export const boardSwitch = definePiece<BoardSwitchParams>(
  "boardSwitch",
  { x: pos(), y: pos(), position: { kind: "enum", values: SWITCH_POSITIONS }, length: num({ min: 120, max: SWITCH_LENGTH }), state: { kind: "enum", values: ["healthy"] } },
  ({ x, y, position = "open", length = SWITCH_LENGTH, state: given }) => {
    const k = length / SWITCH_LENGTH;
    const [thick, contact, sign] = [50 * k, 55 * k, Math.max(38, 40 * k)];
    const state: BoardState | undefined = position === "open" ? "blocked" : position === "test" ? "transitional" : given;
    const open = position === "open";
    const [ex, ey] = open ? [x + 321 * k, y - 164 * k] : [x + length, y];
    const bar = `M${r2(x)} ${r2(y)}L${r2(ex)} ${r2(ey)}`;
    return drawn([
      line(bar, r2(thick + 2 * OUTLINE)),
      ...(state === undefined ? [] : [el("path", { d: bar, fill: "none", stroke: fillOf(state), "stroke-width": r2(thick), "stroke-linecap": "round" })]),
      el("circle", { cx: r2(x), cy: r2(y), r: r2(contact), fill: open ? fillOf("blocked") : white, ...OUTLINED }),
      el("circle", { cx: r2(x + length), cy: r2(y), r: r2(contact), fill: white, ...OUTLINED }),
      ...(state === undefined ? [] : open ? signDisc(state, ex, ey, sign) : signDisc(state, x + length / 2, y - thick / 2 - OUTLINE - SIGN_GAP - sign, sign)),
    ]);
  },
  ({ position = "open", state }) => limits(state !== undefined && (position === "open" || position === "test") && { path: "state", message: "only a closed switch takes a state" }),
);

/** The size of a card's text, per unit of its height. */
export const CARD_TEXT = 0.62;
export type BoardCardParams = { cx: number; cy: number; height?: number; text?: string; state?: BoardState; returning?: boolean };
/** A message: a card with two lines, or with a number or a short word. */
export const boardCard = definePiece<BoardCardParams>(
  "boardCard",
  { cx: pos(), cy: pos(), height: size(false, 60), text: label(false), state: stateParam, returning: { kind: "boolean" } },
  ({ cx, cy, height: h = 100, text, state, returning = false }) => {
    const fontSize = h * CARD_TEXT;
    const w = text === undefined ? h * 1.28 : Math.max(h * 1.2, text.length * fontSize * MONO_ADVANCE + h * 0.4);
    return drawn(
      [
        box(cx - w / 2, cy - h / 2, w, h, h * 0.18, fillOf(state)),
        ...(text === undefined ? [line(`M${r2(cx - w * 0.28)} ${r2(cy - h * 0.18)}h${r2(w * 0.56)}M${r2(cx - w * 0.28)} ${r2(cy + h * 0.18)}h${r2(w * 0.32)}`)] : []),
        ...(state === undefined ? [] : signDisc(state, cx + w / 2, cy - h / 2, Math.max(18, h * 0.22))),
        ...(returning ? stateSign({ kind: "nack", cx: cx + w / 2, cy: cy - h / 2, r: Math.min(200, h * 0.4) }).body : []),
      ],
      text === undefined ? [] : [word(cx, cy, text, fontSize, mono)],
    );
  },
  ({ state, returning }) => limits(returning === true && state !== undefined && { path: "returning", message: "a message on its way back has no state" }),
);

// ---------- connectors ----------

const PLUG_TURN = { right: 0, down: 90, left: 180, up: 270 } as const;
export const PLUG_DIRECTIONS = ["right", "down", "left", "up"] as const;
export type BoardPlugParams = { cx: number; cy: number; to?: (typeof PLUG_DIRECTIONS)[number]; height?: number };
/** Who calls: a plug that points `to` a side, its cable leaving the frame behind it. */
export const boardPlug = definePiece<BoardPlugParams>(
  "boardPlug",
  { cx: pos(), cy: pos(), to: { kind: "enum", values: PLUG_DIRECTIONS }, height: size(false, 100) },
  ({ cx, cy, to = "right", height = 170 }) => {
    // The caller of the board is 90 x 68, its body 56 and its tip 34 long.
    const s = height / 68;
    const at = (value: number) => r2(value * s);
    const hole = (y: number) => el("rect", { x: at(20), y: at(y), width: at(10), height: at(8), fill: ink, stroke: "none" });
    return drawn([
      g(
        { transform: `translate(${r2(cx)} ${r2(cy)}) rotate(${PLUG_TURN[to]})` },
        el("path", { d: `M${-MAX_SIZE} 0H${at(-45)}`, fill: "none", stroke: ink, "stroke-width": 36 }),
        el("path", { d: `M${-MAX_SIZE} 0H${at(-45)}`, fill: "none", stroke: white, "stroke-width": 36 - 2 * OUTLINE }),
        box(at(-45), at(-34), at(56), at(68), at(10)),
        box(at(11), at(-22), at(34), at(44), at(3)),
        hole(-13),
        hole(5),
      ),
    ]);
  },
);

export type BoardPortParams = { cx: number; cy: number; height?: number; state?: BoardState };
/** A system outside: a network port, its cable leaving the frame to the right. */
export const boardPort = definePiece<BoardPortParams>("boardPort", { cx: pos(), cy: pos(), height: size(false, 160), state: stateParam }, ({ cx, cy, height = 240, state }) => {
  const s = height / 96;
  const x = (value: number) => r2(cx + value * s);
  const y = (value: number) => r2(cy + value * s);
  return drawn([
    el("path", { d: `M${x(54)} ${r2(cy)}H${r2(cx + MAX_SIZE)}`, fill: "none", stroke: ink, "stroke-width": 36 }),
    el("path", { d: `M${x(54)} ${r2(cy)}H${r2(cx + MAX_SIZE)}`, fill: "none", stroke: white, "stroke-width": 36 - 2 * OUTLINE }),
    box(cx - 54 * s, cy - height / 2, 108 * s, height, 10 * s, fillOf(state)),
    el("path", { d: `M${x(-34)} ${y(-28)}H${x(34)}V${y(16)}H${x(18)}V${y(30)}H${x(-18)}V${y(16)}H${x(-34)}Z`, fill: state === undefined ? soft : white, ...OUTLINED }),
    line([-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => `M${x(i * 8.4)} ${y(-20)}V${y(-9)}`).join(""), r2(OUTLINE * 0.7)),
    ...(state === undefined ? [] : signDisc(state, cx + 54 * s, cy - height / 2, height / 6)),
  ]);
});

export type BoardSocketParams = { cx: number; cy: number; width: number; height: number };
/** An opening a plug fits, on the edge of another part. */
export const boardSocket = definePiece<BoardSocketParams>(
  "boardSocket",
  { cx: pos(), cy: pos(), width: size(true, 30), height: size(true, 30) },
  ({ cx, cy, width, height }) => drawn([box(cx - width / 2, cy - height / 2, width, height, 8, soft)]),
);

// ---------- memories ----------

export const STICK_WIDTH = 680;
export const STICK_HEIGHT = 206;
export const STICK_CELLS = 5;
export const STICK_CELL_KINDS = ["message", "letter", "empty", "gap"] as const;
export type StickCell = { kind: (typeof STICK_CELL_KINDS)[number]; text?: string; state?: BoardState };
export type BoardStickParams = { cx: number; cy: number; cells: StickCell[] };
const CELL = { width: 88, height: 94, step: 114, y: -71 } as const;
/** A memory stick with five cells: a message, a letter, an empty cell, or a gap, the piece that is missing. */
export const boardStick = definePiece<BoardStickParams>(
  "boardStick",
  {
    cx: pos(),
    cy: pos(),
    cells: {
      kind: "array",
      required: true,
      minItems: STICK_CELLS,
      maxItems: STICK_CELLS,
      of: { kind: "object", fields: { kind: { kind: "enum", required: true, values: STICK_CELL_KINDS }, text: label(false), state: stateParam } },
    },
  },
  ({ cx, cy, cells }) => {
    const [w, h] = [STICK_WIDTH, STICK_HEIGHT];
    const [left, top] = [r2(cx - w / 2), r2(cy - h / 2)];
    // The two round notches of the sides and the key in the contact edge, as on the board's stick.
    const outline = `M${left} ${top + 20}a20 20 0 0 1 20 -20h${w - 40}a20 20 0 0 1 20 20V${r2(cy - 16)}a19 19 0 0 0 0 38V${r2(cy + h / 2)}H${r2(cx + 60)}v-28h-34v28H${left}V${r2(cy + 22)}a19 19 0 0 0 0 -38Z`;
    const contacts = Array.from({ length: 17 }, (_, i) => r2(-w / 2 + 34 + i * 38)).filter((at) => at < 8 || at > 78);
    const cellAt = (i: number) => r2(cx + (i - 2) * CELL.step);
    const y = r2(cy + CELL.y);
    const middle = r2(y + CELL.height / 2);
    return drawn(
      [
        el("path", { d: outline, fill: white, ...OUTLINED }),
        line(contacts.map((at) => `M${r2(cx + at)} ${r2(cy + h / 2 - 28)}v12`).join("")),
        ...cells.flatMap(({ kind, state }, i) => {
          const x = r2(cellAt(i) - CELL.width / 2);
          const shape = { x, y, width: CELL.width, height: CELL.height, rx: 11, "stroke-width": r2(OUTLINE * 0.8) };
          if (kind === "empty") return [el("rect", { ...shape, fill: "none", stroke: soft })];
          if (kind === "gap") return [el("rect", { ...shape, fill: "none", stroke: ink, "stroke-dasharray": "15 12" })];
          return [
            el("rect", { ...shape, fill: fillOf(state), stroke: ink }),
            ...(kind === "message" ? [line(`M${x + 22} ${y + 32}h44M${x + 22} ${y + 60}h26`, r2(OUTLINE * 0.8))] : []),
            ...(state === undefined ? [] : signDisc(state, x + CELL.width, y, 24)),
          ];
        }),
      ],
      cells.flatMap(({ text }, i) => (text === undefined ? [] : [word(cellAt(i), middle, text, 62)])),
    );
  },
  ({ cells }) =>
    cells.flatMap(({ kind, text, state }, i) =>
      limits(
        kind === "letter" && text === undefined && { path: `cells[${i}].text`, message: "missing required parameter" },
        (kind === "message" || kind === "empty") && text !== undefined && { path: `cells[${i}].text`, message: "only a letter or a gap takes a text" },
        (kind === "letter" || kind === "gap") && text !== undefined && [...text].length > 1 && { path: `cells[${i}].text`, message: "does not fit its cell: one character" },
        (kind === "empty" || kind === "gap") && state !== undefined && { path: `cells[${i}].state`, message: "a cell that holds nothing has no state" },
      ),
    ),
);

export type BoardMemoryParams = { cx: number; cy: number; cells: string[] };
export const MEMORY_WIDTH = 640;
export const MEMORY_HEIGHT = 180;
/** A small memory that keeps two or three short texts, such as the numbers of a version. */
export const boardMemory = definePiece<BoardMemoryParams>(
  "boardMemory",
  { cx: pos(), cy: pos(), cells: { kind: "array", required: true, minItems: 2, maxItems: 3, of: label() } },
  ({ cx, cy, cells }) => {
    const [w, h] = [MEMORY_WIDTH, MEMORY_HEIGHT];
    const room = w - 96;
    const step = room / cells.length;
    const legs = Array.from({ length: 8 }, (_, i) => r2(cx - w / 2 + 48 + (i * (w - 96)) / 7));
    const reach = CHIP_PIN - OUTLINE / 2 + 8;
    const at = (i: number) => cx - w / 2 + 60 + step * (i + 0.5);
    return drawn(
      [
        line(legs.map((x) => `M${x} ${r2(cy - h / 2)}v${-reach}M${x} ${r2(cy + h / 2)}v${reach}`).join("")),
        box(cx - w / 2, cy - h / 2, w, h, 22),
        line(`M${r2(cx - w / 2)} ${r2(cy - 24)}a24 24 0 0 1 0 48`),
        ...cells.map((_, i) => box(at(i) - step / 2 + 9, cy - 53, step - 18, 106, 11, white, r2(OUTLINE * 0.8))),
      ],
      cells.map((text, i) => word(at(i), cy, text, 84, mono)),
    );
  },
  ({ cells }) => cells.flatMap((text, i) => limits(text.length * 84 * MONO_ADVANCE > (MEMORY_WIDTH - 96) / cells.length - 40 && { path: `cells[${i}]`, message: `does not fit its cell: at most ${Math.floor(((MEMORY_WIDTH - 96) / cells.length - 40) / (84 * MONO_ADVANCE))} characters` })),
);

export const BOARD_PIECES = { boardChip, boardTrace, boardPad, boardDoor, boardSwitch, boardCard, boardPlug, boardPort, boardSocket, boardStick, boardMemory } as const;
