// The board format of the image command (spec board-diagrams; ADR 0026): a state
// diagram or a sequence, placed by hand with the parts of the circuit board, as a
// wide drawing and a standing one for a phone. cover.ts dispatches to it.
//
// Why one spec for both drawings: their words, title and description are one, and
// they are checked together, so a page never gets one without the other.
//
// What can go wrong: boardTree needs a spec boardProblems found nothing in.
import { tokens } from "../../tokens/generated/tokens.ts";
import { BOARD_PIECES, CARD_TEXT, PAD_RADIUS, PAD_TEXT, type BoardCardParams, type BoardChipParams, type BoardPadParams } from "./board.ts";
import { BOARD_DIAGRAM_PIECES, LABEL_SIZE, labelBoxes, type BoardLabelParams } from "./board-diagram.ts";
import { checkEntry, drawEntry } from "./entry.ts";
import { FLOW_LAYOUTS, type FlowLayoutName } from "./flow/index.ts";
import { PIECE_NAMES } from "./library.ts";
import { el, r2, type SvgNode } from "./node.ts";
import type { Problem } from "./params.ts";
import { describe, isPlainObject, SAFE_ID } from "./spec-values.ts";

const DRAWN = { ...BOARD_PIECES, ...BOARD_DIAGRAM_PIECES };
export type BoardDiagramPiece = { piece: keyof typeof DRAWN } & Record<string, unknown>;
/** One of the two drawings, in units of a board part. */
export type BoardDrawing = { height: number; pieces: BoardDiagramPiece[] };
export type BoardSpec = {
  id: string;
  format: "board";
  title: string;
  description: string;
  drawings: Record<FlowLayoutName, BoardDrawing>;
  text?: Record<string, Record<string, string | string[]>>;
};

const TOP_LEVEL = ["id", "title", "description", "format", "drawings", "text"];
const DRAWING_KEYS = ["height", "pieces"];
const MAX_HEIGHT = 20000;
const MAX_PIECES = 200;
const MISSING = "missing required parameter";

const { scale, wideWidth, standingWidth } = tokens.bodyDiagram.board;
const WIDTH: Readonly<Record<FlowLayoutName, number>> = { wide: wideWidth, standing: standingWidth };
/** The smallest a word may show, in pixels. */
const LEAST_SHOWN = 12;
/** The smallest word of each drawing, in units: a page shows the wide one at `bodyDiagram.width`, the standing one at its own size. */
const LEAST_WORD: Readonly<Record<FlowLayoutName, number>> = {
  wide: Math.ceil((LEAST_SHOWN * wideWidth) / tokens.bodyDiagram.width),
  standing: Math.ceil(LEAST_SHOWN / scale),
};

type Found = { problems: Problem[]; blocked: string[] };

/** The first step: the keys, then the parameters of every piece, the room of its words included. */
const checkKeys = (spec: Record<string, unknown>): Found => {
  const problems: Problem[] = [];
  const blocked: string[] = [];
  const wrongShape = (path: string, message: string): void => {
    problems.push({ path, message });
    blocked.push(path);
  };
  const unknownKeys = (value: Record<string, unknown>, known: readonly string[], at: string): void => {
    for (const key of Object.keys(value)) if (!known.includes(key)) problems.push({ path: `${at}${key}`, message: `unknown key (expected ${known.join(", ")})` });
  };
  const checkPiece = (entry: unknown, at: string): void => {
    if (!isPlainObject(entry)) return wrongShape(at, "expected an object with piece and its parameters");
    const { piece, ...params } = entry;
    if (typeof piece === "string" && Object.hasOwn(DRAWN, piece)) return checkEntry(piece as keyof typeof DRAWN, params, at, problems);
    const known = (PIECE_NAMES as readonly unknown[]).includes(piece);
    const message = piece === undefined ? MISSING : known ? "not drawn on a board diagram" : `unknown piece ${describe(piece)} (expected one of ${PIECE_NAMES.join(", ")})`;
    problems.push({ path: `${at}.piece`, message });
    blocked.push(at);
  };

  unknownKeys(spec, TOP_LEVEL, "");
  if (typeof spec.id !== "string" || !SAFE_ID.test(spec.id)) problems.push({ path: "id", message: `expected a safe slug (lowercase letters, digits, single hyphens), found ${describe(spec.id)}` });
  for (const key of ["title", "description"]) {
    const value = spec[key];
    if (typeof value !== "string" || value.trim() === "") problems.push({ path: key, message: "expected a non-empty string" });
  }
  const { drawings } = spec;
  if (!isPlainObject(drawings)) {
    wrongShape("drawings", drawings === undefined ? MISSING : `expected an object with ${FLOW_LAYOUTS.join(", ")}, found ${describe(drawings)}`);
    return { problems, blocked };
  }
  unknownKeys(drawings, FLOW_LAYOUTS, "drawings.");
  for (const layout of FLOW_LAYOUTS) {
    const at = `drawings.${layout}`;
    const drawing = drawings[layout];
    if (!isPlainObject(drawing)) {
      wrongShape(at, drawing === undefined ? MISSING : `expected an object with ${DRAWING_KEYS.join(", ")}, found ${describe(drawing)}`);
      continue;
    }
    unknownKeys(drawing, DRAWING_KEYS, `${at}.`);
    const { height, pieces } = drawing;
    if (typeof height !== "number" || !Number.isFinite(height) || height < 1 || height > MAX_HEIGHT) {
      problems.push({ path: `${at}.height`, message: height === undefined ? MISSING : `expected a number from 1 to ${MAX_HEIGHT}, found ${describe(height)}` });
    }
    if (!Array.isArray(pieces)) wrongShape(`${at}.pieces`, pieces === undefined ? MISSING : `expected an array, found ${describe(pieces)}`);
    else {
      if (pieces.length < 1 || pieces.length > MAX_PIECES) problems.push({ path: `${at}.pieces`, message: `expected 1 to ${MAX_PIECES} pieces, found ${pieces.length}` });
      Array.from(pieces).forEach((entry: unknown, index) => checkPiece(entry, `${at}.pieces[${index}]`));
    }
  }
  return { problems, blocked };
};

/** The size of a piece's words, the parameter that sets it, and the size of the words per unit of that parameter. */
const wordOf = ({ piece, ...params }: BoardDiagramPiece): { name: string; value: number; per: number } | undefined => {
  if (piece === "boardLabel") return { name: "size", value: (params as BoardLabelParams).size ?? LABEL_SIZE, per: 1 };
  if (piece === "boardChip") {
    const { wordSize } = params as BoardChipParams;
    // A chip's own size, 60, is never too small.
    return wordSize === undefined ? undefined : { name: "wordSize", value: wordSize, per: 1 };
  }
  if (piece === "boardPad") {
    const { text, textSize, r = PAD_RADIUS } = params as BoardPadParams;
    if (text === undefined) return undefined;
    return textSize === undefined ? { name: "r", value: r, per: PAD_TEXT } : { name: "textSize", value: textSize, per: 1 };
  }
  if (piece === "boardCard") {
    const { text, height } = params as BoardCardParams;
    // Nor is a card's own height, 100.
    return text === undefined || height === undefined ? undefined : { name: "height", value: height, per: CARD_TEXT };
  }
  // The words of a stick and of a memory have one size, 62 and 84.
  return undefined;
};

/** The second step ("Words of a board diagram"): every word large enough, and every line of a label in the frame. */
const checkWords = ({ height, pieces }: BoardDrawing, layout: FlowLayoutName): Problem[] => {
  const [width, least] = [WIDTH[layout], LEAST_WORD[layout]];
  return pieces.flatMap((entry, index): Problem[] => {
    const at = `drawings.${layout}.pieces[${index}]`;
    const word = wordOf(entry);
    const small = word !== undefined && word.value * word.per < least ? [{ path: `${at}.${word.name}`, message: `shows under ${LEAST_SHOWN} px: at least ${Math.ceil(least / word.per)}` }] : [];
    if (entry.piece !== "boardLabel") return small;
    const params = entry as unknown as BoardLabelParams;
    const outside = labelBoxes(params).flatMap((line, i): Problem[] => {
      // Turned by -90 degrees around (x, y), what runs right runs up and what goes down goes right.
      const { left, right, top, bottom } =
        params.turn === undefined ? line : { left: params.x + line.top - params.y, right: params.x + line.bottom - params.y, top: params.y - (line.right - params.x), bottom: params.y - (line.left - params.x) };
      return left < 0 || top < 0 || right > width || bottom > height ? [{ path: `${at}.lines[${i}]`, message: "leaves the frame" }] : [];
    });
    return [...small, ...outside];
  });
};

/** Every problem of the first step that finds one, in both drawings. `keysOnly` stops after the first, for a spec whose words could not be read. */
export const boardProblems = (spec: Record<string, unknown>, keysOnly = false): Found => {
  const keys = checkKeys(spec);
  if (keysOnly || keys.problems.length > 0) return keys;
  const { drawings } = spec as unknown as BoardSpec;
  return { problems: FLOW_LAYOUTS.flatMap((layout) => checkWords(drawings[layout], layout)), blocked: [] };
};

/** The frame and the drawing of a valid spec: the panel, the shapes of every piece in order, then their words. */
export const boardTree = ({ drawings }: BoardSpec, layout: FlowLayoutName): { width: number; height: number; viewBox: string; children: SvgNode[] } => {
  const { height, pieces } = drawings[layout];
  const width = WIDTH[layout];
  const drawn = pieces.map(drawEntry);
  return {
    width: r2(width * scale),
    height: r2(height * scale),
    viewBox: `0 0 ${width} ${r2(height)}`,
    children: [
      el("rect", { width, height: r2(height), rx: r2(tokens.bodyDiagram.radius / scale), fill: tokens.color.panel }),
      ...drawn.flatMap(({ body }) => body),
      ...drawn.flatMap(({ text }) => text),
    ],
  };
};
