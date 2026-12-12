// The room words take in a flow diagram, and the rows they break into (spec
// flow-diagrams, "Letter widths" and "Names in rows"; design D2).
//
// Why a table and not the fonts: this folder is pure and synchronous, so the
// same code validates a spec in the command and in a site build.
//
// What can go wrong: kerning is not counted, so a row is drawn at most a
// little narrower than measured; a character the table lacks counts as one em.
import { ADVANCES, FIRST_CHARACTER } from "./advances.ts";

/** A character and whether it is drawn in the code face. */
export type Letter = { readonly character: string; readonly code: boolean };
export type Row = readonly Letter[];
export type TextStyle = { readonly size: number; readonly bold: boolean };

/** The letters of a text: with an even number of backticks, those between a pair are code and the backticks go ("Code in words"). */
export const lettersOf = (text: string): Row => {
  const parts = text.split("`");
  if (parts.length % 2 === 0) return Array.from(text, (character) => ({ character, code: false }));
  return parts.flatMap((part, i) => Array.from(part, (character) => ({ character, code: i % 2 === 1 })));
};

const advanceOf = ({ character, code }: Letter, bold: boolean): number => {
  const face: readonly number[] = ADVANCES[code ? (bold ? "monoBold" : "mono") : bold ? "sansBold" : "sans"];
  return face[character.codePointAt(0)! - FIRST_CHARACTER] || 1000;
};

/** The width of a row, in the units of `size`. */
export const widthOf = (row: Row, { size, bold }: TextStyle): number => (row.reduce((sum, letter) => sum + advanceOf(letter, bold), 0) * size) / 1000;

/** A text never takes more rows than this. */
export const MOST_ROWS = 3;
/** The fewest characters of a row, so that no row holds a lone sign. */
const LEAST_CHARACTERS = 3;
/** Where a name breaks: after one of these. Notes and the words of a link break after a space only. */
export const NAME_BREAKS = " -/";
export const WORD_BREAKS = " ";

/** Every way to choose `count` of the cuts, in order. */
const choices = (cuts: readonly number[], count: number, from = 0): number[][] => {
  if (count === 0) return [[]];
  const found: number[][] = [];
  for (let i = from; i <= cuts.length - count; i++) for (const rest of choices(cuts, count - 1, i + 1)) found.push([cuts[i], ...rest]);
  return found;
};

/**
 * The rows of a text in a room: the fewest rows; then the fewest breaks that are not after a space; then the
 * narrowest widest row; then the earliest break. `rows` asks for exactly that many. Undefined when no way fits.
 */
export const breakRows = (text: string, room: number, style: TextStyle & { readonly after: string; readonly rows?: number }): Row[] | undefined => {
  const letters = lettersOf(text);
  // The width up to each letter, so that a row is measured by one subtraction however long the text is.
  const upTo = [0];
  for (const letter of letters) upTo.push(upTo[upTo.length - 1] + advanceOf(letter, style.bold));
  // The end of a row without the spaces at its break.
  const trimmed = letters.map(() => 0).concat(0);
  for (let i = 1; i <= letters.length; i++) trimmed[i] = letters[i - 1].character === " " ? trimmed[i - 1] : i;
  const cuts = letters.slice(0, -1).flatMap(({ character }, i) => (style.after.includes(character) ? [i + 1] : []));
  for (let count = style.rows ?? 1; count <= (style.rows ?? MOST_ROWS); count++) {
    let best: { edges: number[]; unspaced: number; widest: number } | undefined;
    for (const chosen of choices(cuts, count - 1)) {
      const edges = [0, ...chosen, letters.length];
      if (count > 1 && edges.slice(1).some((end, i) => trimmed[end] - edges[i] < LEAST_CHARACTERS)) continue;
      const widest = (Math.max(...edges.slice(1).map((end, i) => upTo[trimmed[end]] - upTo[edges[i]])) * style.size) / 1000;
      if (widest > room) continue;
      const unspaced = chosen.filter((cut) => letters[cut - 1].character !== " ").length;
      // Cuts come in order, so an equal later way never replaces an earlier one.
      if (best === undefined || unspaced < best.unspaced || (unspaced === best.unspaced && widest < best.widest)) best = { edges, unspaced, widest };
    }
    if (best !== undefined) {
      const { edges } = best;
      return edges.slice(1).map((end, i) => letters.slice(edges[i], trimmed[end]));
    }
  }
  return undefined;
};
