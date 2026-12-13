// The parts of the board (ADR 0018): what exists is a part, told by its shape.
// Each is drawn from the piece sheet of the board's studio, or as in the videos that
// proved it (the compact chip and the expansion slot, SW-438): flat, one rounded
// outline, neutral until it holds a state (ADR 0017). x, y is the centre of the
// body; the slot takes x alone and stands on the path. A value outside the sheet's range throws a RangeError that names it.
import type { ReactNode } from "react";
import { tokens } from "../../../tokens/generated/tokens.ts";
import { BOARD, LANES, PLACE } from "./layout.ts";
import { checkCount, checkRange, PART } from "./pieces.ts";
import { STATE_COLOR, StateSign, type PartState } from "./signs.tsx";
import { COLORS } from "./tokens.ts";

const c = COLORS;
const { mono, sans, weightBold } = tokens.font;

type At = { x: number; y: number };
/** One line, or a list of lines. */
export type PartName = string | readonly string[];

const OUTLINE = 4;
const NAME = { size: 26, line: 28 } as const;

/** The stroke of a detail: round ends, no fill unless given. */
const stroke = (color: string, width: number) => ({ stroke: color, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

const linesOf = (name: PartName | undefined): readonly string[] => (name === undefined ? [] : typeof name === "string" ? [name] : name);

/** The lines of a name, the first with its baseline at `y`. */
function Name({ name, x, y, color = c.text, anchor = "middle" }: At & { name?: PartName; color?: string; anchor?: "start" | "middle" | "end" }) {
  return linesOf(name).map((text, i) => (
    <text key={i} x={x} y={y + i * NAME.line} textAnchor={anchor} fill={color} fontSize={NAME.size} fontWeight={weightBold} style={{ fontFamily: sans }}>
      {text}
    </text>
  ));
}

/** First baseline of a name whose lines are centred on `y`. */
const centred = (name: PartName | undefined, y: number) => y + 9 - ((linesOf(name).length - 1) * NAME.line) / 2;

/** Text in a message or a cell: ink, mono. */
function Written({ x, size, children }: { x: number; size: number; children: string }) {
  return (
    <text x={x} y="8" textAnchor="middle" fill={c.ink} fontSize={size} fontWeight={weightBold} style={{ fontFamily: mono }}>
      {children}
    </text>
  );
}

/** A cable that leaves the board: an outline with the body's colour inside. */
function Cable({ from, to, y }: { from: number; to: number; y: number }) {
  const d = `M ${from} ${y} H ${to}`;
  return (
    <>
      <path d={d} stroke={c.line} strokeWidth="12" />
      <path d={d} stroke={c.body} strokeWidth="5" />
    </>
  );
}

const Part = ({ kind, x, y, children }: At & { kind: string; children: ReactNode }) => (
  <g data-part={kind} transform={`translate(${x} ${y})`} fill="none">
    {children}
  </g>
);

export type MessageProps = At & {
  /** One to three characters. */
  number?: string;
  /** `blocked` for as long as it is held back; `returning` is a movement and has no colour. */
  state?: "blocked" | "returning";
};

/** What travels on the traces: a white card, or a wider one with its number. */
export function Message({ x, y, number, state }: MessageProps) {
  if (number !== undefined && (number.length < 1 || number.length > 3)) {
    throw new RangeError(`Message: number must have 1 to 3 characters, found ${JSON.stringify(number)}`);
  }
  const { w, h } = number === undefined ? PART.message : PART.numbered;
  return (
    <Part kind="message" x={x} y={y}>
      <rect data-role="body" x={-w / 2} y={-h / 2} width={w} height={h} rx="7" fill={state === "blocked" ? c.blocked : c.white} stroke={c.ink} strokeWidth="3.5" />
      {number === undefined ? <path d="M -11 -6 h 22 M -11 6 h 13" {...stroke(c.ink, 3)} /> : <Written x={0} size={24}>{number}</Written>}
      {/* Off the corner, so the disc covers neither the lines nor the number. */}
      {state ? <StateSign kind={state === "blocked" ? "blocked" : "nack"} x={w / 2 + 6} y={-h / 2 - 7} /> : null}
    </Part>
  );
}

export type CallerProps = At & { name?: PartName };

/** Who calls: a plug whose cable comes from the board's left edge. It never takes a state. */
export function Caller({ x, y, name }: CallerProps) {
  const { w, h } = PART.caller;
  return (
    <>
      <Cable from={0} to={x - w / 2} y={y} />
      <Part kind="caller" x={x} y={y}>
        <rect data-role="body" x={-w / 2} y={-h / 2} width="56" height={h} rx="10" fill={c.body} {...stroke(c.line, OUTLINE)} />
        <rect data-role="body" x={w / 2 - 34} y="-22" width="34" height="44" rx="4" fill={c.body} {...stroke(c.line, OUTLINE)} />
        <path d="M 21 -13 h 10 v 8 h -10 Z M 21 5 h 10 v 8 h -10 Z" fill={c.line} />
      </Part>
      <Name name={name} x={x} y={y + 80} />
    </>
  );
}

/** The colours of a part: its own, or a state's while the state is the current event. */
function paint(state: PartState | undefined, event: boolean) {
  const fill = state !== undefined && event ? STATE_COLOR[state] : undefined;
  return { body: fill ?? c.body, detail: fill ? c.ink : c.line, inner: fill ? c.white : c.soft, text: fill ? c.ink : c.text };
}

export type ApplicationProps = At & {
  w?: number;
  h?: number;
  name?: PartName;
} & (
    | { namePlace?: "middle"; state?: "healthy" | "failure"; /** The state is the current event: the body takes its colour. */ event?: boolean }
    /** The name at the top leaves the surface to a pattern, and a chip with a pattern on it stays neutral. */
    | { namePlace: "top"; state?: undefined; event?: undefined }
  );

/** An application: a chip with pins on its four sides. A pattern it runs is drawn on its surface. */
export function Application({ x, y, w = PART.application.minW, h = PART.application.minH, name, namePlace = "middle", state, event = false }: ApplicationProps) {
  const { minW, minH, pin } = PART.application;
  checkRange("Application", "w", w, minW);
  checkRange("Application", "h", h, minH);
  const top = namePlace === "top";
  const shown = top ? undefined : state;
  const p = paint(shown, event);
  /** Evenly spaced pins, the first and the last 20 from a corner. */
  const along = (length: number) => {
    const gaps = Math.floor((length - 40) / 34);
    return Array.from({ length: gaps + 1 }, (_, i) => 20 - length / 2 + (i * (length - 40)) / gaps);
  };
  const pins = [
    ...along(w).map((at) => `M ${at} ${-h / 2} v ${-pin} M ${at} ${h / 2} v ${pin}`),
    ...along(h).map((at) => `M ${-w / 2} ${at} h ${-pin} M ${w / 2} ${at} h ${pin}`),
  ].join(" ");
  return (
    <>
      <Part kind="application" x={x} y={y}>
        <path data-role="pins" d={pins} {...stroke(c.line, 5)} />
        <rect data-role="body" x={-w / 2} y={-h / 2} width={w} height={h} rx="14" fill={p.body} stroke={c.line} strokeWidth={OUTLINE} />
        <circle cx={22 - w / 2} cy={22 - h / 2} r="6" fill={p.detail} />
        {shown ? <StateSign kind={shown} x={w / 2} y={-h / 2} /> : null}
      </Part>
      <Name name={name} x={x} y={top ? y - h / 2 + 38 : centred(name, y)} color={p.text} />
    </>
  );
}

export type ExternalSystemProps = At & {
  name?: PartName;
  state?: PartState;
  /** The state is the current event: the body takes its colour. Afterwards only the sign stays. */
  event?: boolean;
};

/** A system outside the application: a network port whose cable runs to the board's right edge. */
export function ExternalSystem({ x, y, name, state, event = false }: ExternalSystemProps) {
  const { w, h } = PART.external;
  const p = paint(state, event);
  return (
    <>
      <Cable from={x + w / 2} to={BOARD.w} y={y} />
      <Part kind="external" x={x} y={y}>
        <rect data-role="body" x={-w / 2} y={-h / 2} width={w} height={h} rx="10" fill={p.body} stroke={c.line} strokeWidth={OUTLINE} />
        <path data-role="socket" d="M -34 -28 H 34 V 16 H 18 V 30 H -18 V 16 H -34 Z" fill={p.inner} {...stroke(p.detail, 4)} />
        <path d={[0, 1, 2, 3, 4, 5].map((i) => `M ${i * 8.4 - 21} -22 v 13`).join(" ")} {...stroke(p.detail, 3)} />
        {state ? <StateSign kind={state} x={w / 2} y={-h / 2} /> : null}
      </Part>
      <Name name={name} x={x} y={y + 80} />
    </>
  );
}

const CELLS = [0, 1, 2, 3, 4] as const;

/** The memory stick of a queue: five cells, filled from the exit on its right. */
function Stick({ w, messages, full }: { w: number; messages: number; full: string }) {
  const { h } = PART.queue;
  const step = (w - 40) / CELLS.length;
  const contacts = Array.from({ length: Math.floor((w - 20) / 14) }, (_, i) => 10 - w / 2 + i * 14).filter((at) => at <= 4 || at >= 26);
  return (
    <>
      <path
        data-role="body"
        d={`M ${-w / 2} ${8 - h / 2} a 8 8 0 0 1 8 -8 H ${w / 2 - 8} a 8 8 0 0 1 8 8 V -6 a 7 7 0 0 0 0 14 V ${h / 2} H 22 v -10 h -12 v 10 H ${-w / 2} V 8 a 7 7 0 0 0 0 -14 Z`}
        fill={c.body}
        {...stroke(c.line, OUTLINE)}
      />
      {CELLS.map((i) => {
        const holds = i >= CELLS.length - messages;
        const x = 25 - w / 2 + step * i;
        return (
          <g key={i} data-cell={holds ? "full" : "empty"}>
            <rect x={x} y={12 - h / 2} width={step - 10} height="34" rx="4" fill={holds ? full : "none"} stroke={holds ? c.ink : c.line} strokeWidth="3" strokeOpacity={holds ? undefined : 0.45} />
            {holds ? <path d={`M ${x + 8} -14 h ${step - 26} M ${x + 8} -4 h ${(step - 26) * 0.6}`} {...stroke(c.ink, 3)} /> : null}
          </g>
        );
      })}
      <path d={contacts.map((at) => `M ${at + 3} ${h / 2 - 11} v 7`).join(" ")} {...stroke(c.line, 4)} strokeOpacity={0.6} />
    </>
  );
}

export type QueueProps = At & {
  w?: number;
  name?: PartName;
  /** Messages waiting; past five the stick stays full. */
  messages?: number;
};

function checkQueue(part: string, w: number, messages: number) {
  checkRange(part, "w", w, PART.queue.minW, PART.queue.maxW);
  checkCount(part, "messages", messages);
}

/** A queue: a memory stick with one cell per message. Its exit is on the right. */
export function Queue({ x, y, w = PART.queue.maxW, name, messages = 0 }: QueueProps) {
  checkQueue("Queue", w, messages);
  return (
    <>
      <Part kind="queue" x={x} y={y}>
        <Stick w={w} messages={messages} full={c.white} />
      </Part>
      <Name name={name} x={x} y={y - 58 - Math.max(0, linesOf(name).length - 1) * NAME.line} />
    </>
  );
}

/** A dead letter queue: the same stick, latched. Each message it holds is blocked for as long as it is there. */
export function DeadLetterQueue({ x, y, w = PART.queue.maxW, name, messages = 0 }: QueueProps) {
  checkQueue("DeadLetterQueue", w, messages);
  const { latch, queue } = PART;
  const latches = [-w / 2 - 2 - latch.w, w / 2 + 2];
  return (
    <>
      <Part kind="dead-letter-queue" x={x} y={y}>
        {latches.map((at) => (
          <rect key={at} data-role="latch" x={at} y={6 - queue.h / 2} width={latch.w} height={latch.h} rx="5" fill={c.soft} stroke={c.line} strokeWidth="3.5" />
        ))}
        <Stick w={w} messages={messages} full={c.blocked} />
        {messages > 0 ? <StateSign kind="blocked" x={w / 2} y={-queue.h / 2} /> : null}
      </Part>
      <Name name={name} x={x + w / 2 + 2 + latch.w + 23} y={centred(name, y)} anchor="start" />
    </>
  );
}

export type MemoryProps = At & {
  w?: number;
  name?: PartName;
  /** Two or three cells: `false` empty, `true` counted, a text that is kept. */
  cells: readonly (boolean | string)[];
};

/** Width of a character of a kept text: IBM Plex Mono at 22. */
const KEPT_CHAR = 13.2;

/** A store or a counter: a small chip whose cells fill up. */
export function Memory({ x, y, cells, w = cells.length === 3 ? PART.memory.maxW : PART.memory.minW, name }: MemoryProps) {
  const { minW, maxW, h } = PART.memory;
  if (cells.length !== 2 && cells.length !== 3) throw new RangeError(`Memory: cells must be 2 or 3, found ${cells.length}`);
  checkRange("Memory", "w", w, minW, maxW);
  const step = (w - 36) / cells.length;
  const cellW = step - 8;
  for (const text of cells) {
    if (typeof text === "string" && (text === "" || text.length * KEPT_CHAR + 3 > cellW)) {
      throw new RangeError(`Memory: a text of cells must have 1 to ${Math.floor((cellW - 3) / KEPT_CHAR)} characters at w ${w}, found ${JSON.stringify(text)}`);
    }
  }
  const pins = Math.floor(w / 30);
  return (
    <>
      <Part kind="memory" x={x} y={y}>
        <path
          data-role="pins"
          d={Array.from({ length: pins }, (_, i) => 18 - w / 2 + (i * (w - 36)) / (pins - 1))
            .map((at) => `M ${at} ${-h / 2} v -11 M ${at} ${h / 2} v 11`)
            .join(" ")}
          {...stroke(c.line, 5)}
        />
        <rect data-role="body" x={-w / 2} y={-h / 2} width={w} height={h} rx="8" fill={c.body} stroke={c.line} strokeWidth={OUTLINE} />
        <path d={`M ${-w / 2} -9 a 9 9 0 0 1 0 18`} stroke={c.line} strokeWidth="3.5" />
        {cells.map((cell, i) => {
          const at = 22 - w / 2 + i * step;
          const kept = typeof cell === "string";
          return (
            <g key={i} data-cell={kept ? "kept" : cell ? "full" : "empty"}>
              <rect x={at} y="-19" width={cellW} height="38" rx="4" fill={kept ? c.white : cell ? c.line : "none"} stroke={kept ? c.ink : c.line} strokeWidth="3" />
              {kept ? <Written x={at + cellW / 2} size={22}>{cell}</Written> : null}
            </g>
          );
        })}
      </Part>
      <Name name={name} x={x} y={y + 70} />
    </>
  );
}

export type WaitProps = At & { turn?: number };

/** A wait: the board's clock battery. Its minute hand has turned `turn` whole turns. */
export function Wait({ x, y, turn = 0 }: WaitProps) {
  checkRange("Wait", "turn", turn, 0);
  return (
    <Part kind="wait" x={x} y={y}>
      <path data-role="body" d="M -44 -14 h -12 v 28 h 12 M 44 -14 h 12 v 28 h -12" fill={c.soft} {...stroke(c.line, OUTLINE)} />
      <circle data-role="body" r="42" fill={c.body} stroke={c.line} strokeWidth={OUTLINE} />
      <circle r="32" stroke={c.line} strokeWidth="2.5" />
      <path d="M 0 0 L 13 9" {...stroke(c.line, 5)} />
      <path data-role="minute" d="M 0 0 V -20" transform={`rotate(${turn * 360})`} {...stroke(c.line, 5)} />
    </Part>
  );
}

export type CompactChipProps = At & {
  /** One line. */
  name?: string;
} & (
    | { kept?: undefined; state?: "healthy" | "failure"; /** The state is the current event: the body takes its colour. Afterwards only the sign stays. */ event?: boolean }
    /** A chip with cells stays neutral. */
    | { /** One to three cells: the number of a message it keeps, one or two characters, or `null` while the cell is empty. */ kept: readonly (string | null)[]; state?: undefined; event?: undefined }
  );

/** The cells of a compact chip: their size, the step between two, and their centre under the chip's. */
const KEPT = { w: 40, h: 34, step: 50, y: 22 } as const;

/** An application low enough for three of them to stand one above the other, on `LANES`. */
export function CompactChip({ x, y, name, kept, state, event = false }: CompactChipProps) {
  if (kept && (kept.length < 1 || kept.length > 3)) throw new RangeError(`CompactChip: kept must have 1 to 3 cells, found ${kept.length}`);
  for (const number of kept ?? []) {
    if (number !== null && (number.length < 1 || number.length > 2)) {
      throw new RangeError(`CompactChip: a number of kept must have 1 or 2 characters, found ${JSON.stringify(number)}`);
    }
  }
  const { h, pin, narrow } = PART.compactChip;
  const w = kept ? PART.compactChip.w : narrow;
  const reach = kept ? 34 : 26;
  const shown = kept ? undefined : state;
  const p = paint(shown, event);
  return (
    <Part kind="compact-chip" x={x} y={y}>
      <path data-role="pins" d={[-2, -1, 0, 1, 2].map((i) => `M ${i * reach} ${-h / 2} v ${-pin} M ${i * reach} ${h / 2} v ${pin}`).join(" ")} {...stroke(c.line, 5)} />
      <rect data-role="body" x={-w / 2} y={-h / 2} width={w} height={h} rx="12" fill={p.body} stroke={c.line} strokeWidth={OUTLINE} />
      <Name name={name} x={0} y={kept ? -14 : 9} color={p.text} />
      {kept?.map((number, i) => (
        <g key={i} data-cell={number === null ? "empty" : "kept"} transform={`translate(${(i - (kept.length - 1) / 2) * KEPT.step} ${KEPT.y})`}>
          <rect x={-KEPT.w / 2} y={-KEPT.h / 2} width={KEPT.w} height={KEPT.h} rx="4" fill={number === null ? "none" : c.white} stroke={number === null ? c.line : c.ink} strokeWidth="3" strokeOpacity={number === null ? 0.45 : undefined} />
          {number === null ? null : <Written x={0} size={24}>{number}</Written>}
        </g>
      ))}
      {shown ? <StateSign kind={shown} x={w / 2} y={-h / 2} /> : null}
    </Part>
  );
}

export type ExpansionSlotProps = { x: number; name?: PartName };

/** A channel that copies each message to every output: one contact in on the path, one out on each of `LANES`. */
export function ExpansionSlot({ x, name }: ExpansionSlotProps) {
  const { w, h } = PART.slot;
  const y = PLACE.flowY;
  const teeth = Array.from({ length: Math.floor((h - 40) / 16) + 1 }, (_, i) => 20 - h / 2 + i * 16);
  const contact = { r: 8, fill: c.body, stroke: c.line, strokeWidth: 3 };
  return (
    <>
      <Part kind="expansion-slot" x={x} y={y}>
        <rect data-role="body" x={-w / 2} y={-h / 2} width={w} height={h} rx="9" fill={c.body} stroke={c.line} strokeWidth={OUTLINE} />
        <rect x="-7" y={14 - h / 2} width="14" height={h - 28} rx="5" fill={c.soft} stroke={c.line} strokeWidth="2.5" />
        <path d={teeth.map((at) => `M -15 ${at} h 4 M 11 ${at} h 4`).join(" ")} {...stroke(c.line, 3)} strokeOpacity={0.6} />
        <circle data-role="input" cx={-w / 2} cy="0" {...contact} />
        {LANES.map((lane) => (
          <circle key={lane} data-role="output" cx={w / 2} cy={lane - y} {...contact} />
        ))}
      </Part>
      <Name name={name} x={x - w / 2 - 15} y={y + 136} anchor="end" />
    </>
  );
}
