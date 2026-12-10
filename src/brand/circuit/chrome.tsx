// The board's chrome: the board with its grid and screws, the layer zones, pads,
// and the status band with its legend. Text uses the token font stacks; the scene
// loads the web fonts (ADR 0016), so this module imports no font loader.
import type { ReactNode } from "react";
import { tokens } from "../../../tokens/generated/tokens.ts";
import { viewBoxOf, type CameraRect } from "./camera.ts";
import type { BoardLayers, Box } from "./layout.ts";
import { COLORS, STROKE } from "./tokens.ts";

const sans = tokens.font.sans;
const mono = tokens.font.mono;

export type PadTone = "idle" | "ok" | "caller" | "brand" | "warn" | "err";

/** A 10 x 10 pad where a trace meets a component. */
export function Pad({ x, y, tone = "idle" }: { x: number; y: number; tone?: PadTone }) {
  const c = COLORS;
  const stroke = { idle: c.chipBorder, ok: c.ok, caller: c.caller, brand: c.brand, warn: c.warn, err: c.err }[tone];
  return <rect x={x - 5} y={y - 5} width="10" height="10" rx="2" fill={c.board} stroke={stroke} strokeWidth="2" />;
}

/** A layer of the board: its outline, title and optional subtitle. */
export function Zone({ box, title, subtitle }: { box: Box; title: string; subtitle?: string }) {
  const c = COLORS;
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="10" fill="none" stroke={c.zoneBorder} strokeWidth="1.2" />
      {title ? (
        <text x={box.x + 12} y={box.y + 20} fill={c.text} fontSize="11" fontWeight="700" letterSpacing="1">
          {title}
        </text>
      ) : null}
      {subtitle ? (
        <text x={box.x + 12} y={box.y + 33} fill={c.muted} fontSize="7">
          {subtitle}
        </text>
      ) : null}
    </g>
  );
}

/**
 * The board, framed by a camera, in a `div` that fills its parent (position absolute,
 * inset 0). `gridId` names the grid pattern; it must be unique on the page.
 */
export function BoardShell({
  gridId,
  camera,
  padding = "3.5%",
  children,
}: {
  gridId: string;
  camera?: CameraRect;
  /** Space around the board inside the frame. */
  padding?: string;
  children?: ReactNode;
}) {
  const c = COLORS;
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: c.pageBoard,
        justifyContent: "center",
        alignItems: "center",
        padding,
        boxSizing: "border-box",
      }}
    >
      <svg
        viewBox={viewBoxOf(camera)}
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", fontFamily: mono }}
      >
        <defs>
          <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke={c.grid} strokeOpacity="0.45" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="8" y="8" width="944" height="484" rx="16" fill={c.board} stroke={c.border} strokeWidth="2" />
        <rect x="8" y="8" width="944" height="484" rx="16" fill={`url(#${gridId})`} />
        {(
          [
            [28, 28],
            [932, 28],
            [28, 472],
            [932, 472],
          ] as const
        ).map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="7" fill={c.board} stroke={c.screw} strokeWidth="2.5" />
            <circle cx={cx} cy={cy} r="2" fill={c.screw} />
          </g>
        ))}
        {children}
      </svg>
    </div>
  );
}

export type LegendItem = { kind: "line" | "bar" | "square" | "dot"; color: string; label: string };

/**
 * The legend every board starts from: the trace weights (`ingress` line, `flow` bar),
 * the layers, the message and success, without the labels in `omit`.
 */
export function baseLegend(omit: string[] = []): LegendItem[] {
  const c = COLORS;
  const items: LegendItem[] = [
    { kind: "line", color: c.caller, label: "ingress" },
    { kind: "bar", color: c.ice, label: "flow" },
    { kind: "square", color: c.application, label: "application" },
    { kind: "square", color: c.pattern, label: "pattern" },
    { kind: "square", color: c.system, label: "system" },
    { kind: "square", color: c.messaging, label: "messaging" },
    { kind: "dot", color: c.brand, label: "message" },
    { kind: "square", color: c.ok, label: "success" },
  ];
  return items.filter((item) => !omit.includes(item.label));
}

/** Mono 9 advance, used to place legend items one after another. */
const LEGEND_CHAR = 5.4;

function LegendMark({ item }: { item: LegendItem }) {
  switch (item.kind) {
    case "line":
      return <line x1="0" y1="0" x2="14" y2="0" stroke={item.color} strokeWidth={STROKE.ingress} strokeLinecap="round" />;
    case "bar":
      return <line x1="0" y1="0" x2="14" y2="0" stroke={item.color} strokeWidth={STROKE.flow} strokeLinecap="round" />;
    case "dot":
      return <circle cx="3.5" cy="0" r="3.5" fill={item.color} />;
    default:
      return <rect x="0" y="-4" width="7" height="7" rx="1" fill="none" stroke={item.color} strokeWidth="1.5" />;
  }
}

/** The status band (a label and a status) and the legend under it, with the brand mark. */
export function StatusAndLegend({
  layers,
  left,
  center,
  centerColor,
  centerFontSize = 11,
  centerX = 200,
  legend,
}: {
  layers: BoardLayers;
  left: string;
  center: string;
  centerColor: string;
  centerFontSize?: number;
  centerX?: number;
  /** Legend items in order; defaults to `baseLegend()`. */
  legend?: LegendItem[];
}) {
  const c = COLORS;
  const items = legend ?? baseLegend();
  let x = 0;
  const placed = items.map((item) => {
    const at = x;
    const markW = item.kind === "line" || item.kind === "bar" ? 14 : 7;
    x += markW + 5 + item.label.length * LEGEND_CHAR + 12;
    return { item, at, markW };
  });
  return (
    <g>
      <rect x="36" y={layers.statusY} width="888" height="36" rx="6" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x="52" y={layers.statusY + 22} fill={c.muted} fontSize="11" style={{ fontFamily: mono }}>
        {left}
      </text>
      <text x={centerX} y={layers.statusY + 18 + Math.round(centerFontSize / 3)} fill={centerColor} fontSize={centerFontSize} fontWeight="700" style={{ fontFamily: mono }}>
        {center}
      </text>
      <g transform="translate(52, 472)" style={{ fontFamily: mono }}>
        {placed.map(({ item, at, markW }) => (
          <g key={item.label} transform={`translate(${at}, 0)`}>
            <LegendMark item={item} />
            <text x={markW + 5} y="4" fill={c.muted} fontSize="9">
              {item.label}
            </text>
          </g>
        ))}
      </g>
      <g transform="translate(892, 458)">
        <rect x="0" y="0" width="28" height="28" rx="6" fill={c.brand} />
        <text x="14" y="20" textAnchor="middle" fill={c.ink} fontSize="18" fontWeight="900" style={{ fontFamily: sans }}>
          b
        </text>
      </g>
    </g>
  );
}

/** The layer zones of a board: Ingress, Application, Systems and, when shown, Messaging. */
export function LayerZones({ layers }: { layers: BoardLayers }) {
  return (
    <g>
      <Zone box={layers.ingress} title="INGRESS" />
      <Zone box={layers.application} title="APPLICATION" />
      <Zone box={layers.systems} title="SYSTEMS" />
      {layers.messaging && <Zone box={layers.messaging} title="MESSAGING" />}
    </g>
  );
}
