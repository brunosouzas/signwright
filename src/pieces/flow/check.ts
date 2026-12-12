// The words of the links and whether they can be read where they are (spec
// flow-diagrams, "Words on a drawing"; design D6).
//
// Why: a drawing with a word on a line or on another word is refused, not
// published (ADR 0020, rule 6).
//
// What can go wrong: the box of a row is measured, not drawn (measure.ts), so
// it has a margin of TEXT_MARGIN at each side.
import { enters, overlap, stretches, type Box, type Point } from "./geometry.ts";
import { tokens } from "../../../tokens/generated/tokens.ts";
import { breakRows, widthOf, WORD_BREAKS, type Row, type TextStyle } from "./measure.ts";

export type Anchor = "start" | "middle" | "end";
/** A row of text at its base line, with the room it takes. */
export type PlacedRow = { readonly row: Row; readonly style: TextStyle; readonly x: number; readonly y: number; readonly anchor: Anchor; readonly box: Box };

/** The distance between two base lines of small text. */
export const SMALL_ROW = 18;
const TEXT_MARGIN = 2;
/** A row of small text over and under its base line. */
const SMALL_ABOVE = 11;
const SMALL_HEIGHT = 15;

/** The style of the first string of a link's words, then of the second. */
const wordStyle = (index: number): TextStyle => ({ size: tokens.bodyDiagram.flow.noteSize, bold: index === 0 });

export const moved = (rows: readonly PlacedRow[], down: number): PlacedRow[] => rows.map((placed) => ({ ...placed, y: placed.y + down, box: { ...placed.box, y: placed.box.y + down } }));

/** A link's words from a first base line down, each string broken to the room; undefined when one does not fit. `first` skips strings. */
export const placeWords = (words: readonly string[], x: number, y: number, anchor: Anchor, room = Infinity, first = 0): PlacedRow[] | undefined => {
  const placed: PlacedRow[] = [];
  for (let index = first; index < words.length; index++) {
    const style = wordStyle(index);
    const rows = breakRows(words[index], room, { ...style, after: WORD_BREAKS });
    if (rows === undefined) return undefined;
    for (const row of rows) {
      const width = widthOf(row, style);
      const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;
      const base = y + SMALL_ROW * placed.length;
      placed.push({ row, style, x, y: base, anchor, box: { x: left - TEXT_MARGIN, y: base - SMALL_ABOVE, width: width + 2 * TEXT_MARGIN, height: SMALL_HEIGHT } });
    }
  }
  return placed;
};

/** What is on a drawing when words are placed. */
export type Scene = {
  readonly frame: Box;
  readonly boxes: ReadonlyMap<string, Box>;
  /** The states' badges, which stand out of their boxes. */
  readonly badges: ReadonlyMap<string, Box>;
  /** The room of the lanes' names, by lane. */
  readonly names: ReadonlyMap<string, Box>;
  /** The words placed before, with the link they belong to. */
  readonly words: readonly { readonly link: string; readonly rows: readonly PlacedRow[] }[];
  /** The way of the words' own link, when it can run through them: a bent one can. */
  readonly own?: readonly Point[];
  /** The ways of the other links. */
  readonly ways: readonly (readonly Point[])[];
};

const inside = (box: Box, frame: Box): boolean => box.x >= frame.x && box.y >= frame.y && box.x + box.width <= frame.x + frame.width && box.y + box.height <= frame.y + frame.height;

/** The first thing the rows touch, in the order of the requirement; undefined when they are clear. */
export const touched = (rows: readonly PlacedRow[], scene: Scene): string | undefined => {
  const any = (test: (box: Box) => boolean) => rows.some(({ box }) => test(box));
  if (any((box) => !inside(box, scene.frame))) return "the frame";
  for (const [id, box] of [...scene.boxes, ...scene.badges]) if (any((own) => overlap(own, box))) return `the box ${id}`;
  for (const [id, box] of scene.names) if (any((own) => overlap(own, box))) return `the lane ${id}`;
  for (const { link, rows: others } of scene.words) if (others.some((other) => any((own) => overlap(own, other.box)))) return `the words of ${link}`;
  const crossed = (way: readonly Point[]) => stretches(way).some((stretch) => any((box) => enters(stretch, box)));
  if (scene.ways.some(crossed)) return "a link";
  if (scene.own !== undefined && crossed(scene.own)) return "their own link";
  return undefined;
};
