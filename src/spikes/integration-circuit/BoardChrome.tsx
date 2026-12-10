import React from "react";
import { AbsoluteFill } from "remotion";
import { mono, sans } from "../../brand/fonts";
import { viewBoxOf, type CameraRect } from "./camera";
import { type BoardLayers, type Box } from "./layout";
import { COLORS, STROKE } from "./tokens";

export function Pad({
  x,
  y,
  tone = "idle",
}: {
  x: number;
  y: number;
  tone?: "idle" | "ok" | "caller" | "brand" | "warn" | "err";
}) {
  const c = COLORS;
  const stroke =
    tone === "ok"
      ? c.ok
      : tone === "caller"
        ? c.caller
        : tone === "brand"
          ? c.brand
          : tone === "warn"
            ? c.warn
            : tone === "err"
              ? c.err
              : c.chipBorder;
  return <rect x={x - 5} y={y - 5} width="10" height="10" rx="2" fill={c.board} stroke={stroke} strokeWidth="2" />;
}

export function Zone({ box, title }: { box: Box; title: string }) {
  const c = COLORS;
  return (
    <g>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="10" fill="none" stroke={c.zoneBorder} strokeWidth="1.2" />
      {title ? (
        <text x={box.x + 12} y={box.y + 20} fill={c.text} fontSize="11" fontWeight="700" letterSpacing="1">
          {title}
        </text>
      ) : null}
    </g>
  );
}

export function BoardShell({
  gridId,
  layout = "video",
  camera,
  children,
}: {
  gridId: string;
  layout?: "video" | "home";
  camera?: CameraRect;
  children: React.ReactNode;
}) {
  const c = COLORS;
  const pad = layout === "video" ? "3.5%" : "1.5%";
  return (
    <AbsoluteFill
      style={{
        backgroundColor: c.pageBoard,
        justifyContent: "center",
        alignItems: "center",
        padding: pad,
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
    </AbsoluteFill>
  );
}

export function StatusAndLegend({
  layers,
  left,
  center,
  centerColor,
  centerFontSize = 11,
  extraLegend,
}: {
  layers: BoardLayers;
  left: string;
  center: string;
  centerColor: string;
  centerFontSize?: number;
  extraLegend?: React.ReactNode;
}) {
  const c = COLORS;
  return (
    <g>
      <rect x="36" y={layers.statusY} width="888" height="36" rx="6" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x="52" y={layers.statusY + 22} fill={c.muted} fontSize="11" style={{ fontFamily: mono }}>
        {left}
      </text>
      <text x="200" y={layers.statusY + 18 + Math.round(centerFontSize / 3)} fill={centerColor} fontSize={centerFontSize} fontWeight="700" style={{ fontFamily: mono }}>
        {center}
      </text>
      <g transform="translate(52, 472)" style={{ fontFamily: mono }}>
        {/* Trace weights by role, as the home loop names them: ingress thin, flow thick. */}
        <line x1="0" y1="0" x2="14" y2="0" stroke={c.caller} strokeWidth={STROKE.ingress} strokeLinecap="round" />
        <text x="18" y="4" fill={c.muted} fontSize="9">
          ingress
        </text>
        <line x1="66" y1="0" x2="80" y2="0" stroke={c.ice} strokeWidth={STROKE.flow} strokeLinecap="round" />
        <text x="84" y="4" fill={c.muted} fontSize="9">
          flow
        </text>
        <g transform="translate(58, 0)">
        <rect x="62" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.application} strokeWidth="1.5" />
        <text x="74" y="4" fill={c.muted} fontSize="9">
          application
        </text>
        <rect x="140" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.pattern} strokeWidth="1.5" />
        <text x="152" y="4" fill={c.muted} fontSize="9">
          pattern
        </text>
        <rect x="198" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.system} strokeWidth="1.5" />
        <text x="210" y="4" fill={c.muted} fontSize="9">
          system
        </text>
        <rect x="256" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.messaging} strokeWidth="1.5" />
        <text x="268" y="4" fill={c.muted} fontSize="9">
          messaging
        </text>
        <circle cx="332" cy="0" r="3.5" fill={c.brand} />
        <text x="340" y="4" fill={c.muted} fontSize="9">
          message
        </text>
        <rect x="392" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.ok} strokeWidth="1.5" />
        <text x="404" y="4" fill={c.muted} fontSize="9">
          success
        </text>
        {extraLegend}
        </g>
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
