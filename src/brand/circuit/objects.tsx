// The objects of a story on the board (ADR 0027): what people write, read and
// approve. They are not components of a system, so they are drawn as paper,
// screens and stamps, with an outline of 5. An object with a size is placed by its
// top left corner, the others by their centre. Only a stamp has a state's colour,
// and its word is its sign.
import type { ReactNode } from "react";
import { tokens } from "../../../tokens/generated/tokens.ts";
import type { Box } from "./layout.ts";
import { checkRange, PART } from "./pieces.ts";
import { COLORS } from "./tokens.ts";

const c = COLORS;
const { mono, sans, weightBold } = tokens.font;
/** Text nobody reads: a bar on paper. */
const BAR = tokens.illustration.textBar;
const OUTLINE = { stroke: c.line, strokeWidth: 5, strokeLinejoin: "round" } as const;

type At = { x: number; y: number };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** How much of item `i` a running count shows: 0 before its turn, 1 after it. */
const turn = (count: number, i: number) => Math.max(0, Math.min(1, count - i));

type WordsProps = At & { size?: number; face?: "sans" | "mono"; bold?: boolean; anchor?: "start" | "middle" | "end"; color?: string; children: string };

/** One line of words; `y` is its baseline. */
const Words = ({ x, y, size = 24, face = "sans", bold = true, anchor = "start", color = c.ink, children }: WordsProps) => (
  <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontWeight={bold ? weightBold : 400} style={{ fontFamily: face === "mono" ? mono : sans }}>
    {children}
  </text>
);

export type RequestBubbleProps = {
  /** The bubble while it is read, and once it has been. */
  read: Box;
  asked: Box;
  /** 0 the first, 1 the second. */
  small: number;
  lines: readonly string[];
  /** Who asks: on one line under the large bubble, on `whoLines` under the small one. */
  who: string;
  whoLines: readonly string[];
};

/** What someone asks for: its words while the bubble is large, one bar once it is small. */
export function RequestBubble({ read, asked, small, lines, who, whoLines }: RequestBubbleProps) {
  checkRange("RequestBubble", "small", small, 0, 1);
  const [x, y, w, h] = (["x", "y", "w", "h"] as const).map((side) => mix(read[side], asked[side], small)) as [number, number, number, number];
  const r = mix(18, 12, small);
  const tip = { x: mix(36, 24, small), y: mix(30, 20, small), end: mix(70, 44, small) };
  // The words go in the first quarter and the bar comes in the last, so the bubble is empty while it shrinks.
  const words = Math.max(0, 1 - 4 * small);
  const bar = Math.max(0, 4 * small - 3);
  return (
    <g data-part="request">
      <path
        data-role="body"
        d={`M ${x + r} ${y} H ${x + w - r} a ${r} ${r} 0 0 1 ${r} ${r} V ${y + h - r} a ${r} ${r} 0 0 1 ${-r} ${r} H ${x + tip.end} L ${x + tip.x} ${y + h + tip.y} V ${y + h} H ${x + r} a ${r} ${r} 0 0 1 ${-r} ${-r} V ${y + r} a ${r} ${r} 0 0 1 ${r} ${-r} Z`}
        fill={c.white}
        {...OUTLINE}
      />
      {words > 0 ? (
        <g data-role="words" opacity={words}>
          {lines.map((line, i) => (
            <Words key={i} x={x + 28} y={y + 52 + i * 46} size={34}>{line}</Words>
          ))}
          <Words x={x + 78} y={y + h + 40} size={26} color={c.text}>{who}</Words>
        </g>
      ) : null}
      {bar > 0 ? (
        <g data-role="bar" opacity={bar}>
          <rect x={x + 18} y={y + h / 2 - 6} width={w - 36} height="12" rx="6" fill={BAR} />
          {whoLines.map((line, i) => (
            <Words key={i} x={x + w / 2} y={y + h + 56 + i * 29} size={26} anchor="middle" color={c.text}>{line}</Words>
          ))}
        </g>
      ) : null}
    </g>
  );
}

/** A question nobody has answered: a mark in a white disc. */
export function QuestionMark({ x, y }: At) {
  return (
    <g data-part="question">
      <circle cx={x} cy={y} r="15" fill={c.white} stroke={c.ink} strokeWidth="3" />
      <Words x={x} y={y + 8} size={22} anchor="middle">?</Words>
    </g>
  );
}

export type QuestionSheetProps = Box & {
  /** The name of the file. */
  name: string;
  /** Each row: its question, what stays of it once it is answered, and the answer. */
  rows: readonly { question: string; settled: string; answer: string }[];
  /** How many questions are written, and how many answered, from the top. A fraction fades in the next one. */
  written: number;
  answered: number;
  /** The text of each row before its question is written: the width of its bar. */
  bars?: readonly number[];
};

/** A file with one question on each row. The answer takes the mark away and puts a check in its place. */
export function QuestionSheet({ x, y, w, h, name, rows, written, answered, bars }: QuestionSheetProps) {
  checkRange("QuestionSheet", "written", written, 0, rows.length);
  checkRange("QuestionSheet", "answered", answered, 0, rows.length);
  if (bars && bars.length !== rows.length) throw new RangeError(`QuestionSheet: bars must have one width per row, ${rows.length}, found ${bars.length}`);
  const { top, step } = PART.questionSheet;
  const middle = (i: number) => y + top + i * step;
  return (
    <g data-part="sheet">
      <rect data-role="body" x={x} y={y} width={w} height={h} rx="14" fill={c.white} {...OUTLINE} />
      <Words x={x + 4} y={y - 14} size={26} face="mono" color={c.text}>{name}</Words>
      {bars?.map((bar, i) => {
        const left = 1 - turn(written, i);
        return left === 0 ? null : <rect key={i} data-role="bar" x={x + 26} y={middle(i) - 6} width={bar} height="12" rx="6" fill={BAR} opacity={left} />;
      })}
      {rows.map(({ question, settled, answer }, i) => {
        const cy = middle(i);
        const shown = turn(written, i);
        const done = turn(answered, i);
        return shown === 0 ? null : (
          <g key={i} data-row={done > 0 ? "answered" : "open"} opacity={shown}>
            {done < 1 ? <g opacity={1 - done}><QuestionMark x={x + 30} y={cy} /></g> : null}
            <Words x={x + 56} y={cy + 8}>{done > 0 ? settled : question}</Words>
            {done > 0 ? (
              <g opacity={done}>
                <Words x={x + w - 22} y={cy + 8} face="mono" bold={false} anchor="end">{answer}</Words>
                <path data-role="check" d={`M ${x + 20} ${cy} l 7 8 l 13 -16`} fill="none" stroke={c.ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

/** Each line of code: its indent, and its width as a part of the screen's. */
const CODE = [[0, 0.75], [0, 0.5], [18, 0.9], [18, 0.65], [0, 0.8], [18, 0.5]] as const;

export type CodeScreenProps = Box & {
  name: string;
  /** How many of its six lines it has. A fraction grows the next one. */
  lines?: number;
  /** What is written on the screen, over its lines. */
  children?: ReactNode;
};

/** The code: a dark screen, empty until something is written on it. */
export function CodeScreen({ x, y, w, h, name, lines = 0, children }: CodeScreenProps) {
  checkRange("CodeScreen", "lines", lines, 0, PART.codeScreen.lines);
  return (
    <g data-part="code">
      <rect data-role="body" x={x} y={y} width={w} height={h} rx="14" fill={c.body} {...OUTLINE} />
      <Words x={x + 4} y={y - 14} size={26} color={c.text}>{name}</Words>
      {CODE.map(([indent, part], i) => {
        const grown = turn(lines, i);
        return grown === 0 ? null : <rect key={i} data-role="line" x={x + 20 + indent} y={y + 32 + i * 34} width={(w - 64) * part * grown} height="13" rx="6.5" fill={c.line} />;
      })}
      {children}
    </g>
  );
}

export type FolderProps = At & { name?: string };

/** A change: the folder that holds its files, with the edge of a sheet inside. */
export function Folder({ x, y, name }: FolderProps) {
  const { w, h } = PART.folder;
  return (
    <g data-part="folder">
      <path data-role="body" d={`M ${x} ${y + 8} a 8 8 0 0 1 8 -8 h 32 l 12 13 h ${w - 60} a 8 8 0 0 1 8 8 v ${h - 29} a 8 8 0 0 1 -8 8 h ${16 - w} a 8 8 0 0 1 -8 -8 Z`} fill={c.body} {...OUTLINE} />
      <rect x={x + 17} y={y + 27} width="84" height="26" fill={c.white} {...OUTLINE} />
      <path data-role="front" d={`M ${x} ${y + 38} h ${w} v ${h - 46} a 8 8 0 0 1 -8 8 h ${16 - w} a 8 8 0 0 1 -8 -8 Z`} fill={c.body} {...OUTLINE} />
      {name ? <Words x={x + w / 2} y={y + h + 34} size={26} anchor="middle" color={c.text}>{name}</Words> : null}
    </g>
  );
}

/** A review: a lens, edged in ink so it is seen over a white sheet too. `x`, `y` is the centre of its glass. */
export function Lens({ x, y }: At) {
  return (
    <g data-part="lens" transform={`translate(${x} ${y})`}>
      <path d="M 17 17 l 20 20" fill="none" stroke={c.ink} strokeWidth="19" strokeLinecap="round" />
      <circle r="22" fill="none" stroke={c.ink} strokeWidth="15" />
      <path d="M 17 17 l 20 20" fill="none" stroke={c.text} strokeWidth="10" strokeLinecap="round" />
      <circle r="22" fill="none" stroke={c.text} strokeWidth="6" />
    </g>
  );
}

export type GoStampProps = At & {
  /** Its scale: 1 once it is down. */
  size: number;
  word: string;
};

/** The approval: a round stamp, green because it is the approval. Its word is its sign. */
export function GoStamp({ x, y, size, word }: GoStampProps) {
  checkRange("GoStamp", "size", size, 0);
  if (word === "") throw new RangeError("GoStamp: word must not be empty: it is the sign of its state");
  return (
    <g data-part="stamp" transform={`translate(${x} ${y}) rotate(-9) scale(${size})`}>
      <circle data-role="body" r="41" fill={c.ok} stroke={c.ink} strokeWidth="5" />
      <Words x={0} y={12} size={34} anchor="middle">{word}</Words>
    </g>
  );
}
