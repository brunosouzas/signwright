// What happens on the board (ADR 0018): a mechanism on the trace, with no box and
// no name. The message passes through it. It is drawn on the chip of the
// application that runs it, or on the board when the broker does.
import { checkRange, PART } from "./pieces.ts";
import { StateSign } from "./signs.tsx";
import { COLORS } from "./tokens.ts";

const c = COLORS;

export type SwitchProps = {
  /** The contact the bar turns on; the other is 128 to the right. */
  x: number;
  y: number;
  state: "closed" | "open" | "test";
  /** How far the bar is up, 0 to 1; by default 1 when open, else 0. */
  lift?: number;
};

/** A stretch of the trace that lifts. Closed it is the trace itself; open or in test it holds the state. */
export function Switch({ x, y, state, lift = state === "open" ? 1 : 0 }: SwitchProps) {
  checkRange("Switch", "lift", lift, 0, 1);
  const { length, bar, contact, angle } = PART.switch;
  const turned = -angle * lift;
  const at = (turned * Math.PI) / 180;
  const color = { closed: c.lit, open: c.blocked, test: c.warn }[state];
  const contacts = { r: contact, stroke: c.line, strokeWidth: 5 };
  return (
    <g data-part="switch" transform={`translate(${x} ${y})`} fill="none">
      <g data-role="bar" transform={`rotate(${turned})`}>
        {state === "closed" ? null : <path d={`M 0 0 H ${length}`} stroke={c.lit} strokeWidth="24" strokeLinecap="round" />}
        <path d={`M 0 0 H ${length}`} stroke={color} strokeWidth={bar} strokeLinecap="round" />
      </g>
      <circle data-role="contact" cx="0" cy="0" fill={state === "open" ? c.blocked : c.body} {...contacts} />
      <circle data-role="contact" cx={length} cy="0" fill={c.body} {...contacts} />
      {state === "open" ? <StateSign kind="blocked" x={length * Math.cos(at)} y={length * Math.sin(at)} /> : null}
      {state === "test" ? <StateSign kind="transitional" x={length / 2} y={-36} /> : null}
    </g>
  );
}

export type DoorProps = {
  /** Where the plates meet, on the trace. */
  x: number;
  y: number;
  /** 0 closed, 1 open. */
  open: number;
  /** Direction of the trace it stands on. */
  trace?: "horizontal" | "vertical";
  /** Opens more, for a numbered message on a vertical trace. */
  wide?: boolean;
};

/** Two plates across the trace that slide apart. Always neutral: the colour is on the message it stops. */
export function Door({ x, y, open, trace = "horizontal", wide = false }: DoorProps) {
  checkRange("Door", "open", open, 0, 1);
  const { length, plate, slide, wideSlide } = PART.door;
  const moved = open * (wide ? wideSlide : slide);
  // The round ends reach half a plate past the line, so closed plates overlap a little on the trace.
  const far = (length - plate) / 2;
  const turned = trace === "vertical" ? " rotate(90)" : "";
  return (
    <g data-part="door" transform={`translate(${x} ${y})${turned}`} fill="none">
      {[-1, 1].map((side) => (
        <path key={side} data-role="plate" d={`M 0 ${side * (7 + moved)} V ${side * (far + moved)}`} stroke={c.line} strokeWidth={plate} strokeLinecap="round" />
      ))}
    </g>
  );
}
