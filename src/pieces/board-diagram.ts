// The pieces a board diagram adds to the parts of the circuit board (spec
// board-diagrams; ADR 0026): the body of a state, an arrow and words. The format
// that places them is in board-format.ts.
//
// What can go wrong: an arrow's step off the axes or back over the one before, a
// last step with no room for the head, or a line of words wider than its `room`
// are reported by the cover command and throw from code.
import { tokens } from "../../tokens/generated/tokens.ts";
import { lettersOf, widthOf, type Row } from "./flow/measure.ts";
import { limits, type Point } from "./ink.ts";
import { drawn, el, g, r2, type SvgNode } from "./node.ts";
import { label, num, pos, size, type Problem } from "./params.ts";
import { definePiece } from "./piece.ts";

const { ink, white, panel } = tokens.color;
const OUTLINE = tokens.cover.boardOutline;

export type BoardPanelParams = { x: number; y: number; width: number; height: number };
/** The body of a state. No pin and no dot: it is not an application. */
export const boardPanel = definePiece<BoardPanelParams>("boardPanel", { x: pos(), y: pos(), width: size(true, 120), height: size(true, 120) }, ({ x, y, width, height }) =>
  drawn([el("rect", { x: r2(x), y: r2(y), width: r2(width), height: r2(height), rx: 33, fill: white, stroke: ink, "stroke-width": OUTLINE })]),
);

const HEAD = { length: 40, half: 22 } as const;
const BEND = 33;
const step = ([ax, ay]: Point, [bx, by]: Point): { length: number; ux: number; uy: number } => ({ length: Math.abs(bx - ax) + Math.abs(by - ay), ux: Math.sign(bx - ax), uy: Math.sign(by - ay) });
export type BoardArrowParams = { points: Point[] };
/** A line with round bends and a head at its last point. */
export const boardArrow = definePiece<BoardArrowParams>(
  "boardArrow",
  { points: { kind: "array", required: true, minItems: 2, maxItems: 20, of: { kind: "point", required: true } } },
  ({ points }) => {
    const last = points.length - 1;
    const steps = points.slice(1).map((point, i) => step(points[i], point));
    const end = steps[last - 1];
    // The straight part of a step: the last one without its head, so a bend never reaches into it.
    const room = (i: number): number => steps[i].length - (i === last - 1 ? HEAD.length : 0);
    let d = `M${r2(points[0][0])} ${r2(points[0][1])}`;
    for (let i = 1; i < last; i++) {
      const [x, y] = points[i];
      const [into, out] = [steps[i - 1], steps[i]];
      const radius = Math.min(BEND, room(i - 1) / 2, room(i) / 2);
      d += `L${r2(x - into.ux * radius)} ${r2(y - into.uy * radius)}Q${r2(x)} ${r2(y)} ${r2(x + out.ux * radius)} ${r2(y + out.uy * radius)}`;
    }
    const [x, y] = points[last];
    const [bx, by] = [x - end.ux * HEAD.length, y - end.uy * HEAD.length];
    d += `L${r2(bx)} ${r2(by)}`;
    return drawn([
      el("path", { d, fill: "none", stroke: ink, "stroke-width": OUTLINE, "stroke-linecap": "round", "stroke-linejoin": "round" }),
      el("path", { d: `M${r2(x)} ${r2(y)}L${r2(bx - end.uy * HEAD.half)} ${r2(by - end.ux * HEAD.half)}L${r2(bx + end.uy * HEAD.half)} ${r2(by + end.ux * HEAD.half)}Z`, fill: ink, stroke: "none" }),
    ]);
  },
  ({ points }) =>
    points.flatMap((point, i): Problem[] => {
      if (i === 0) return [];
      const [[ax, ay], [bx, by]] = [points[i - 1], point];
      const at = `points[${i}]`;
      if ((ax !== bx) === (ay !== by)) return [{ path: at, message: "a step runs along one axis" }];
      const [now, before] = [step(points[i - 1], point), i > 1 ? step(points[i - 2], points[i - 1]) : undefined];
      if (before !== undefined && now.ux === -before.ux && now.uy === -before.uy) return [{ path: at, message: "a step turns back on the one before" }];
      return limits(i === points.length - 1 && now.length < HEAD.length && { path: at, message: `no room for the head: at least ${HEAD.length}` });
    }),
);

export const LABEL_TONES = ["ink", "muted", "blocked", "failure"] as const;
const TONE: Record<(typeof LABEL_TONES)[number], string> = { ink, muted: tokens.surface.light.muted, blocked: tokens.brand.light.blocked, failure: tokens.brand.light.failure };
const ANCHORS = ["start", "middle", "end"] as const;
/** From one line to the next, and how far a line reaches over and under its base line, in ems. */
const LEADING = 1.28;
const RISE = 0.8;
const FALL = 0.25;
const BACKDROP = 48;
const SIZES = { min: 16, max: 200 } as const;
/** The size of a label's words when `size` is not given. */
export const LABEL_SIZE = 47;
export type BoardLabelParams = { x: number; y: number; lines: string[]; room: number; size?: number; bold?: boolean; anchor?: (typeof ANCHORS)[number]; tone?: (typeof LABEL_TONES)[number]; turn?: "up"; backdrop?: boolean };
/** The room each line of a label takes, before its turn: the width of its letters, and the height of its backdrop. */
export const labelBoxes = ({ x, y, lines, size: fontSize = LABEL_SIZE, bold = false, anchor = "start" }: BoardLabelParams): { left: number; right: number; top: number; bottom: number }[] =>
  lines.map((text, i) => {
    const width = widthOf(lettersOf(text), { size: fontSize, bold });
    const left = x - (anchor === "start" ? 0 : anchor === "middle" ? width / 2 : width);
    const base = y + i * fontSize * LEADING;
    return { left, right: left + width, top: base - fontSize * RISE, bottom: base + fontSize * FALL };
  });
/** The words of a line, those between backticks in the code face. */
const runs = (row: Row): (SvgNode | string)[] => {
  const out: { code: boolean; text: string }[] = [];
  for (const { character, code } of row) {
    const before = out[out.length - 1];
    if (before?.code === code) before.text += character;
    else out.push({ code, text: character });
  }
  return out.map(({ code, text }) => (code ? el("tspan", { "font-family": tokens.font.mono }, text) : text));
};
/** Words of a diagram, with code between backticks. `room` is the width its lines may take. */
export const boardLabel = definePiece<BoardLabelParams>(
  "boardLabel",
  {
    x: pos(), y: pos(),
    lines: { kind: "array", required: true, minItems: 1, maxItems: 6, of: label() },
    room: size(true), size: num(SIZES), bold: { kind: "boolean" },
    anchor: { kind: "enum", values: ANCHORS }, tone: { kind: "enum", values: LABEL_TONES }, turn: { kind: "enum", values: ["up"] }, backdrop: { kind: "boolean" },
  },
  (params) => {
    const { x, y, lines, size: fontSize = LABEL_SIZE, bold = false, anchor = "start", tone = "ink", turn, backdrop = false } = params;
    const turned: Record<string, string> = turn === undefined ? {} : { transform: `rotate(-90 ${r2(x)} ${r2(y)})` };
    const boxes = labelBoxes(params).map(({ left, right, top, bottom }) =>
      el("rect", { x: r2(left - BACKDROP), y: r2(top), width: r2(right - left + 2 * BACKDROP), height: r2(bottom - top), fill: panel, stroke: "none" }),
    );
    return drawn(
      !backdrop ? [] : turn === undefined ? boxes : [g(turned, ...boxes)],
      [
        g(
          { ...turned, "font-family": tokens.font.sans, "font-size": r2(fontSize), "font-weight": bold ? tokens.font.weightBold : 400, fill: TONE[tone], stroke: "none", "text-anchor": anchor },
          ...lines.map((text, i) => el("text", { x: r2(x), y: r2(y + i * fontSize * LEADING) }, ...runs(lettersOf(text)))),
        ),
      ],
    );
  },
  ({ lines, room, size: fontSize = LABEL_SIZE, bold = false }) => {
    // A refused size is one problem: the width it would give says nothing about the line.
    if (typeof fontSize !== "number" || fontSize < SIZES.min || fontSize > SIZES.max) return [];
    return lines.flatMap((text, i): Problem[] => {
      const width = widthOf(lettersOf(text), { size: fontSize, bold });
      return width > room ? [{ path: `lines[${i}]`, message: `needs ${Math.ceil(width)}, has ${Math.floor(room)}` }] : [];
    });
  },
);

export const BOARD_DIAGRAM_PIECES = { boardPanel, boardArrow, boardLabel } as const;
