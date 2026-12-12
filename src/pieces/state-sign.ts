// The signs of a state (spec illustration-pieces, "State sign"; change
// colour-roles, design D4; ADR 0017, rule 4): a white disc with an ink sign, so
// a state is never told by colour alone. `stateSign` draws one on its own, next
// to the part that takes the state's fill; the flow format draws the same paths
// on its badges (flow/draw.ts imports SIGNS), so a reader learns each sign once.
//
// Why the piece's group sets `stroke: none`: the half disc of `transitional` has
// a fill alone, and a cover wraps every body in an ink-stroked group, whose
// 4-unit outline it would inherit.
//
// What can go wrong: the schema rejects an unknown kind, a radius outside 8 to
// 200 and any other parameter (no colour: the part holds the state's fill).
import { tokens } from "../../tokens/generated/tokens.ts";
import { drawn, el, g, r2, type SvgNode } from "./node.ts";
import { num, pos, type Schema } from "./params.ts";
import { definePiece } from "./piece.ts";

/** The four states of `color.state`, and `nack`: a message sent back, a movement that has a sign and no colour. */
export const STATE_SIGN_KINDS = ["healthy", "transitional", "blocked", "failure", "nack"] as const;
export type StateSignKind = (typeof STATE_SIGN_KINDS)[number];
export type StateSignParams = { kind: StateSignKind; cx: number; cy: number; r?: number };

/** The disc every sign is drawn for: its radius and its outline. */
export const SIGN_DISC = { radius: 13, outline: 2 } as const;
const SIGN_STROKE = 2.6;

const ink = tokens.color.ink;
const line = (d: string): SvgNode => el("path", { d, fill: "none", stroke: ink, "stroke-width": SIGN_STROKE, "stroke-linecap": "round", "stroke-linejoin": "round" });

/** Each sign as shapes around 0, 0, inside `SIGN_DISC`: ✓ ◐ ❚❚ ✕ ↩, paths and never letters. */
export const SIGNS: Readonly<Record<StateSignKind, readonly SvgNode[]>> = {
  healthy: [line("M-5 0l4 4l7 -8")],
  transitional: [el("path", { d: "M0 -5.5A5.5 5.5 0 0 1 0 5.5Z", fill: ink }), el("circle", { r: 5.5, fill: "none", stroke: ink, "stroke-width": SIGN_DISC.outline })],
  blocked: [line("M-3 -5v10M3 -5v10")],
  failure: [line("M-4 -4l8 8M4 -4l-8 8")],
  nack: [line("M5 5v-3.4a3.6 3.6 0 0 0 -3.6 -3.6h-6.4m3 -3l-3 3l3 3")],
};

/** A state's sign on its white disc, centred on (cx, cy); everything scales with `r`. */
export const stateSign = definePiece<StateSignParams>(
  "stateSign",
  { kind: { kind: "enum", required: true, values: STATE_SIGN_KINDS }, cx: pos(), cy: pos(), r: num({ min: 8, max: 200 }) } satisfies Schema,
  ({ kind, cx, cy, r = 18 }) =>
    drawn([
      g(
        { transform: `translate(${r2(cx)} ${r2(cy)}) scale(${r / SIGN_DISC.radius})`, stroke: "none" },
        el("circle", { r: SIGN_DISC.radius, fill: tokens.color.white, stroke: ink, "stroke-width": SIGN_DISC.outline }),
        ...SIGNS[kind],
      ),
    ]),
);
