// The board's chrome: the board with its background, the Signature, and the
// status line. Text uses the token font stacks; the scene loads the web fonts
// (ADR 0016), so this module imports no font loader.
import type { ReactNode } from "react";
import { tokens } from "../../../tokens/generated/tokens.ts";
import { viewBoxOf, type CameraRect } from "./camera.ts";
import { BOARD, PLACE } from "./layout.ts";
import { COLORS } from "./tokens.ts";

const c = COLORS;
const { mono, weightBold } = tokens.font;

/** `x`, `y` is the centre of the group's first item. */
export type GroundGroup = { x: number; y: number; count: number };

/** The background of a scene: the copper it keeps (both bundles by default) and its groups of fittings. */
export type Ground = {
  copper?: readonly ("top" | "bottom")[];
  /** A row to the right, 44 apart: 2 to 6. */
  capacitors?: readonly GroundGroup[];
  /** Pairs, one 20 under the other, each pair 48 to the right: 2, 4 or 6. */
  resistors?: readonly GroundGroup[];
};

/** Five etched lines with 45 degree bends: in from the top edge and away to the right. */
const COPPER = [0, 1, 2, 3, 4].map((i) => `M ${60 + i * 14} 0 V ${26 + i * 6} L ${100 + i * 14} ${66 + i * 6} H ${330 - i * 10}`);

function checkGroup(name: string, { count }: GroundGroup, counts: readonly number[]): void {
  if (!counts.includes(count)) throw new RangeError(`BoardShell: a group of ${name} has ${counts.join(", ")} items, found ${String(count)}`);
}

function Capacitor({ x, y }: { x: number; y: number }) {
  return (
    <g data-ground="capacitor" transform={`translate(${x} ${y})`}>
      <circle r="17" fill={c.board} stroke={c.fitting} strokeWidth="4" />
      <path d="M -12 12 A 17 17 0 0 0 12 12 Z" fill={c.fitting} />
    </g>
  );
}

function Resistor({ x, y }: { x: number; y: number }) {
  return (
    <g data-ground="resistor" transform={`translate(${x} ${y})`}>
      <rect x="-16" y="-6" width="32" height="12" rx="2" fill={c.board} stroke={c.fitting} strokeWidth="3" />
      <path d="M -16 -6 h 8 v 12 h -8 Z M 8 -6 h 8 v 12 h -8 Z" fill={c.fitting} />
    </g>
  );
}

function Background({ copper = ["top", "bottom"], capacitors = [], resistors = [] }: Ground) {
  for (const group of capacitors) checkGroup("capacitors", group, [2, 3, 4, 5, 6]);
  for (const group of resistors) checkGroup("resistors", group, [2, 4, 6]);
  const items = (count: number) => Array.from({ length: count }, (_, i) => i);
  return (
    <g data-element="ground">
      {(["top", "bottom"] as const)
        .filter((bundle) => copper.includes(bundle))
        .map((bundle) => (
          <g key={bundle} transform={bundle === "bottom" ? `rotate(180 ${BOARD.w / 2} ${BOARD.h / 2})` : undefined}>
            {COPPER.map((d) => (
              <path key={d} data-ground="copper" d={d} stroke={c.copper} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            ))}
          </g>
        ))}
      {capacitors.flatMap(({ x, y, count }, g) => items(count).map((i) => <Capacitor key={`${g}-${i}`} x={x + i * 44} y={y} />))}
      {resistors.flatMap(({ x, y, count }, g) => items(count).map((i) => <Resistor key={`${g}-${i}`} x={x + Math.floor(i / 2) * 48} y={y + (i % 2) * 20} />))}
      {[28, BOARD.w - 28].flatMap((x) => [28, BOARD.h - 28].map((y) => <circle key={`${x}-${y}`} data-ground="hole" cx={x} cy={y} r="11" stroke={c.fitting} strokeWidth="5" />))}
    </g>
  );
}

/**
 * The Signature of brunosouzas in its 32 x 32 box (ADR 0021). This folder imports nothing from the pieces, so it
 * holds its own copy of the two shapes; `test/brand/circuit.test.ts` compares them with the `symbol` piece.
 */
const SIGNATURE = {
  letter: "M5.5 8.556 V20.8 A9.9 9.9 0 1 0 10.5 12.198 V8.556 A4.85 4.85 0 0 1 5.5 8.556 Z M10.5 20.8 A4.9 4.9 0 1 1 20.3 20.8 A4.9 4.9 0 1 1 10.5 20.8 Z",
  moon: { cx: 8, cy: 4.4, r: 3.35 },
} as const;

export type BoardShellProps = { camera?: CameraRect; ground?: Ground; children?: ReactNode };

/**
 * The board, framed by a camera, in a `div` that fills its parent (position absolute, inset 0).
 * It draws the background and the Signature, then the scene. Keep a group of the background
 * off the parts, the names, the traces and the Signature (x 52 to 80, y 498 to 526).
 */
export function BoardShell({ camera, ground = {}, children }: BoardShellProps) {
  return (
    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: c.board }}>
      <svg
        viewBox={viewBoxOf(camera)}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", fontFamily: mono }}
      >
        <Background {...ground} />
        <g transform="translate(52, 498)">
          <g transform="scale(0.875)">
            <path d={SIGNATURE.letter} fill={c.text} fillRule="evenodd" />
            <circle cx={SIGNATURE.moon.cx} cy={SIGNATURE.moon.cy} r={SIGNATURE.moon.r} fill={c.text} />
          </g>
        </g>
        {children}
      </svg>
    </div>
  );
}

export type StatusLineProps = { text: string; color?: string };

/** One line of text under the parts: what is going on. A state's words take its colour. */
export function StatusLine({ text, color = c.text }: StatusLineProps) {
  if (text === "") return null;
  return (
    <text x={PLACE.statusX} y={PLACE.statusY} textAnchor="middle" fill={color} fontSize="30" fontWeight={weightBold} style={{ fontFamily: mono }}>
      {text}
    </text>
  );
}
