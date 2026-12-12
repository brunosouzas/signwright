// The signs of a state (ADR 0017, rule 4) on the board. This folder imports
// nothing from the pieces, so it holds its own copy of the paths of `stateSign`;
// `test/brand/circuit-parts.test.ts` compares the two.
import type { ReactNode } from "react";
import { COLORS } from "./tokens.ts";

export type PartState = "healthy" | "transitional" | "blocked" | "failure";
/** `nack` is a movement, a message sent back: it has a sign and no colour. */
export type SignKind = PartState | "nack";

/** The fill of each state. */
export const STATE_COLOR: Readonly<Record<PartState, string>> = {
  healthy: COLORS.ok,
  transitional: COLORS.warn,
  blocked: COLORS.blocked,
  failure: COLORS.err,
};

const line = (d: string) => <path d={d} fill="none" stroke={COLORS.ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />;

const SIGNS: Readonly<Record<SignKind, ReactNode>> = {
  healthy: line("M-5 0l4 4l7 -8"),
  transitional: (
    <>
      <path d="M0 -5.5A5.5 5.5 0 0 1 0 5.5Z" fill={COLORS.ink} />
      <circle r={5.5} fill="none" stroke={COLORS.ink} strokeWidth={2} />
    </>
  ),
  blocked: line("M-3 -5v10M3 -5v10"),
  failure: line("M-4 -4l8 8M4 -4l-8 8"),
  nack: line("M5 5v-3.4a3.6 3.6 0 0 0 -3.6 -3.6h-6.4m3 -3l-3 3l3 3"),
};

export type StateSignProps = { kind: SignKind; x: number; y: number };

/** A state's sign on its white disc of radius 18, centred on x, y. */
export function StateSign({ kind, x, y }: StateSignProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${18 / 13})`} stroke="none">
      <circle r={13} fill={COLORS.white} stroke={COLORS.ink} strokeWidth={2} />
      {SIGNS[kind]}
    </g>
  );
}
