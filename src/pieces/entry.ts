// One entry of a spec's `pieces`: its problems and its drawing (spec cover-cli,
// "Piece parameters checked"). The formats of cover.ts and the board diagram
// (board-format.ts) share it, so a piece is checked the same way in both.
//
// What can go wrong: drawEntry needs an entry checkEntry found nothing in.
import type { SvgNode } from "./node.ts";
import { PIECES, type PieceName } from "./library.ts";
import { checkParams, CURRENT_COLOUR, type Problem, type Schema } from "./params.ts";
import { isPlainObject } from "./spec-values.ts";

export type CoverPiece = { piece: PieceName } & Record<string, unknown>;

/** Problems of one `pieces` entry against its piece's parameters (spec cover-cli, "Piece parameters checked"). */
export const checkEntry = (piece: PieceName, params: Record<string, unknown>, at: string, out: Problem[]): void => {
  const definition = PIECES[piece] as { schema: Schema; relations?: (p: Record<string, unknown>) => Problem[] };
  const own = checkParams(definition.schema, params, at);
  // Every output is a standalone image: currentColor (accepted by uiIcon for inline page icons) is refused.
  for (const [name, spec] of Object.entries(definition.schema)) {
    if (spec.kind === "color" && spec.currentColor && params[name] === CURRENT_COLOUR) {
      own.push({ path: `${at}.${name}`, message: "currentColor is for icons inline in a page; a cover uses a token path" });
    }
  }
  out.push(...own);
  // Limits between parameters are reported with the schema's problems, except on a parameter
  // already reported; a relation that cannot read a broken parameter reports nothing.
  let related: Problem[] = [];
  if (definition.relations) {
    try {
      // A relation that reads a broken parameter may return anything: keep only real problems.
      const found: unknown = definition.relations(params);
      related = Array.isArray(found) ? found.filter((p): p is Problem => isPlainObject(p) && typeof p.path === "string" && typeof p.message === "string") : [];
    } catch {
      related = [];
    }
    const reported = new Set(own.map((problem) => problem.path));
    out.push(...related.map((problem) => ({ path: `${at}.${problem.path}`, message: problem.message })).filter((problem) => !reported.has(problem.path)));
  }
  // A valid entry is drawn once: an overflow is a spec problem at the entry, not a crash.
  if (own.length === 0 && related.length === 0) {
    try {
      (PIECES[piece] as (p: object) => unknown)(params);
    } catch (error) {
      if (error instanceof RangeError && error.message.endsWith(": the drawing overflows")) out.push({ path: at, message: "the drawing overflows" });
    }
  }
};

export type Drawing = { body: readonly SvgNode[]; text: readonly SvgNode[] };
export const drawEntry = (entry: CoverPiece): Drawing => {
  const { piece, ...params } = entry;
  return (PIECES[piece] as (p: object) => Drawing)(params);
};
