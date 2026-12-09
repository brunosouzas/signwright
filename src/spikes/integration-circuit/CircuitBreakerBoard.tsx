/**
 * Integration Circuit — Circuit Breaker Gate 0 board.
 * Copy of motherboard-hero chrome; Application-centric layout (Bruno 2026-12-09).
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { mono, sans } from "../../brand/fonts";
import { APP, APP_ZONE, INGRESS_ZONE, MESSAGING_ZONE, PATTERN, SYSTEMS_ZONE, type CircuitBreakerBeat } from "./layout";
import { COLORS, STROKE } from "./tokens";

export type CircuitBreakerBoardProps = {
  beat?: CircuitBreakerBeat;
  layout?: "video" | "home";
};

const DEFAULT_BEAT: CircuitBreakerBeat = {
  id: "closed",
  title: "CLOSED",
  state: "CLOSED",
  failures: "Failures: 0/3",
  erpLabel: "AVAILABLE",
  erpTone: "ok",
  statusLeft: "RESILIENCE",
  statusCenter: "RECOVERED",
  statusTone: "ok",
  packetToErp: true,
  switchOpen: false,
};

function stateColor(tone: CircuitBreakerBeat["statusTone"] | "ok" | "err" | "idle", c: typeof COLORS): string {
  if (tone === "ok") return c.ok;
  if (tone === "warn") return c.warn;
  if (tone === "err") return c.err;
  return c.muted;
}

function Pad({ x, y, tone }: { x: number; y: number; tone: "idle" | "ok" | "caller" | "brand" }) {
  const c = COLORS;
  const stroke = tone === "ok" ? c.ok : tone === "caller" ? c.caller : tone === "brand" ? c.brand : c.chipBorder;
  return <rect x={x - 3} y={y - 3} width="6" height="6" rx="1" fill={c.board} stroke={stroke} strokeWidth="1.5" />;
}

export const CircuitBreakerBoard: React.FC<CircuitBreakerBoardProps> = ({
  beat = DEFAULT_BEAT,
  layout = "video",
}) => {
  const c = COLORS;
  const pad = layout === "video" ? "3.5%" : "1.5%";
  const patternStroke = beat.state === "OPEN" ? c.err : beat.state === "HALF_OPEN" ? c.warn : c.ok;
  const erpStroke = beat.erpTone === "ok" ? c.ok : beat.erpTone === "err" ? c.err : c.border;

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
        viewBox="0 0 960 500"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", fontFamily: mono }}
      >
        <defs>
          <pattern id="ic-pcb-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke={c.grid} strokeOpacity="0.45" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Board chrome — same family as motherboard-hero */}
        <rect x="8" y="8" width="944" height="484" rx="16" fill={c.board} stroke={c.border} strokeWidth="2" />
        <rect x="8" y="8" width="944" height="484" rx="16" fill="url(#ic-pcb-grid)" />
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

        {/* Zones — Ingress / Application / Systems shrunk around the app */}
        <rect
          x={INGRESS_ZONE.x}
          y={INGRESS_ZONE.y}
          width={INGRESS_ZONE.w}
          height={INGRESS_ZONE.h}
          rx="10"
          stroke={c.zoneBorder}
          strokeWidth="1.2"
        />
        <text x={INGRESS_ZONE.x + 12} y={INGRESS_ZONE.y + 22} fill={c.text} fontSize="11" fontWeight="700" letterSpacing="1">
          INGRESS
        </text>

        <rect
          x={APP_ZONE.x}
          y={APP_ZONE.y}
          width={APP_ZONE.w}
          height={APP_ZONE.h}
          rx="10"
          stroke={c.zoneBorder}
          strokeWidth="1.2"
        />

        <rect
          x={SYSTEMS_ZONE.x}
          y={SYSTEMS_ZONE.y}
          width={SYSTEMS_ZONE.w}
          height={SYSTEMS_ZONE.h}
          rx="10"
          stroke={c.zoneBorder}
          strokeWidth="1.2"
        />
        <text x={SYSTEMS_ZONE.x + 12} y={SYSTEMS_ZONE.y + 22} fill={c.text} fontSize="11" fontWeight="700" letterSpacing="1">
          SYSTEMS
        </text>

        <rect
          x={MESSAGING_ZONE.x}
          y={MESSAGING_ZONE.y}
          width={MESSAGING_ZONE.w}
          height={MESSAGING_ZONE.h}
          rx="10"
          stroke={c.zoneBorder}
          strokeWidth="1.2"
        />
        <text x={MESSAGING_ZONE.x + 14} y={MESSAGING_ZONE.y + 22} fill={c.text} fontSize="11" fontWeight="700" letterSpacing="1">
          MESSAGING
        </text>
        <text x={MESSAGING_ZONE.x + 14} y={MESSAGING_ZONE.y + 38} fill={c.muted} fontSize="10">
          context only on this board — EIP story lives in the Application
        </text>

        {/* Ingress card (thin) */}
        <rect x="48" y="140" width="94" height="52" rx="6" fill={c.cardIdle} stroke={c.caller} strokeWidth="1.6" />
        <text x="95" y="162" textAnchor="middle" fill={c.text} fontSize="12" fontWeight="600">
          Client
        </text>
        <text x="95" y="178" textAnchor="middle" fill={c.caller} fontSize="9">
          REQUEST
        </text>

        {/* Application shell — the highlight */}
        <rect
          x={APP.x}
          y={APP.y}
          width={APP.w}
          height={APP.h}
          rx="12"
          fill={c.cardIdle}
          stroke={c.brand}
          strokeWidth="1.8"
        />
        <text x={APP.x + 16} y={APP.y + 22} fill={c.text} fontSize="13" fontWeight="700" style={{ fontFamily: mono }}>
          ORDER SERVICE
        </text>
        <text x={APP.x + 16} y={APP.y + 38} fill={c.muted} fontSize="10" style={{ fontFamily: mono }}>
          application
        </text>

        {/* Order API inside app */}
        <rect x="204" y="148" width="72" height="48" rx="6" fill={c.board} stroke={c.caller} strokeWidth="1.5" />
        <text x="240" y="168" textAnchor="middle" fill={c.text} fontSize="11">
          Order
        </text>
        <text x="240" y="182" textAnchor="middle" fill={c.text} fontSize="11">
          API
        </text>

        {/* Pattern module — Circuit Breaker */}
        <rect
          x={PATTERN.x}
          y={PATTERN.y}
          width={PATTERN.w}
          height={PATTERN.h}
          rx="10"
          fill={c.board}
          stroke={patternStroke}
          strokeWidth="2"
        />
        <rect
          x={PATTERN.x - 5}
          y={PATTERN.y - 5}
          width={PATTERN.w + 10}
          height={PATTERN.h + 10}
          rx="12"
          fill="none"
          stroke={c.muted}
          strokeWidth="1"
          strokeDasharray="3 4"
          opacity="0.55"
        />
        <text x={PATTERN.x + PATTERN.w / 2} y={PATTERN.y + 22} textAnchor="middle" fill={c.text} fontSize="13" fontWeight="700">
          Circuit Breaker
        </text>
        <text
          x={PATTERN.x + PATTERN.w / 2}
          y={PATTERN.y + 40}
          textAnchor="middle"
          fill={patternStroke}
          fontSize="12"
          fontWeight="700"
          style={{ fontFamily: mono }}
        >
          {beat.state}
        </text>

        {/* Switch metaphor */}
        <path
          d={`M ${PATTERN.x + 24} 168 H ${PATTERN.x + 70}`}
          stroke={c.ice}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={
            beat.switchOpen
              ? `M ${PATTERN.x + 70} 168 L ${PATTERN.x + 150} 148`
              : `M ${PATTERN.x + 70} 168 H ${PATTERN.x + 230}`
          }
          stroke={patternStroke}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d={`M ${PATTERN.x + 230} 168 H ${PATTERN.x + PATTERN.w - 24}`}
          stroke={c.ice}
          strokeWidth="3"
          strokeLinecap="round"
          opacity={beat.switchOpen ? 0.35 : 1}
        />
        <circle cx={PATTERN.x + 70} cy="168" r="5" fill={c.board} stroke={patternStroke} strokeWidth="2" />
        <circle
          cx={PATTERN.x + 230}
          cy="168"
          r="5"
          fill={c.board}
          stroke={beat.switchOpen ? c.border : patternStroke}
          strokeWidth="2"
        />

        {/* State Store + Cooldown */}
        <rect x={PATTERN.x + 24} y="198" width="120" height="44" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
        <text x={PATTERN.x + 84} y="216" textAnchor="middle" fill={c.muted} fontSize="9">
          STATE STORE
        </text>
        <text x={PATTERN.x + 84} y="232" textAnchor="middle" fill={c.text} fontSize="11">
          {beat.failures}
        </text>
        <rect x={PATTERN.x + 156} y="198" width="120" height="44" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
        <text x={PATTERN.x + 216} y="216" textAnchor="middle" fill={c.muted} fontSize="9">
          COOLDOWN
        </text>
        <circle cx={PATTERN.x + 216} cy="232" r="9" fill="none" stroke={c.muted} strokeWidth="1.5" />
        <path d={`M ${PATTERN.x + 216} 226 V 232 L ${PATTERN.x + 221} 235`} stroke={c.muted} fill="none" strokeWidth="1.5" />

        {/* HTTP Request inside app */}
        <rect x="648" y="148" width="72" height="48" rx="6" fill={c.board} stroke={c.chipBorder} strokeWidth="1.4" />
        <text x="684" y="168" textAnchor="middle" fill={c.text} fontSize="10">
          HTTP
        </text>
        <text x="684" y="182" textAnchor="middle" fill={c.text} fontSize="10">
          Request
        </text>

        {/* ERP (thin Systems) */}
        <rect x="818" y="140" width="94" height="52" rx="6" fill={c.cardIdle} stroke={erpStroke} strokeWidth="1.6" />
        <text x="865" y="162" textAnchor="middle" fill={c.text} fontSize="13" fontWeight="700">
          ERP
        </text>
        <text x="865" y="178" textAnchor="middle" fill={c.muted} fontSize="8">
          {beat.erpLabel}
        </text>

        {/* Traces + pads */}
        <path d="M142 166 H204" stroke={c.caller} strokeWidth={STROKE.ingress} strokeLinecap="round" />
        <path d="M276 172 H320" stroke={c.ice} strokeWidth={STROKE.system} strokeLinecap="round" />
        <path
          d="M620 168 H648"
          stroke={c.ice}
          strokeWidth={STROKE.system}
          strokeLinecap="round"
          opacity={beat.switchOpen ? 0.25 : 1}
        />
        <path
          d="M720 172 H818"
          stroke={c.ice}
          strokeWidth={STROKE.system}
          strokeLinecap="round"
          opacity={beat.packetToErp ? 1 : 0.2}
        />
        <Pad x={142} y={166} tone="caller" />
        <Pad x={204} y={166} tone="caller" />
        <Pad x={276} y={172} tone="idle" />
        <Pad x={320} y={172} tone="idle" />
        <Pad x={620} y={168} tone="idle" />
        <Pad x={648} y={168} tone="idle" />
        <Pad x={720} y={172} tone="idle" />
        <Pad x={818} y={172} tone={beat.erpTone === "ok" ? "ok" : "idle"} />
        {beat.packetToErp && <circle cx="770" cy="172" r="5" fill={c.brand} />}

        {/* Status strip */}
        <rect x="36" y="418" width="888" height="36" rx="6" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
        <text x="52" y="440" fill={c.muted} fontSize="11" style={{ fontFamily: mono }}>
          {beat.statusLeft}
        </text>
        <text
          x="200"
          y="440"
          fill={stateColor(beat.statusTone, c)}
          fontSize="11"
          fontWeight="700"
          style={{ fontFamily: mono }}
        >
          {beat.statusCenter}
        </text>

        {/* Legend + brand */}
        <g transform="translate(52, 468)" style={{ fontFamily: mono }}>
          <line x1="0" y1="0" x2="14" y2="0" stroke={c.caller} strokeWidth="2.5" />
          <text x="18" y="4" fill={c.muted} fontSize="9">
            ingress
          </text>
          <circle cx="78" cy="0" r="3.5" fill={c.brand} />
          <text x="86" y="4" fill={c.muted} fontSize="9">
            message
          </text>
          <rect x="148" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.ok} strokeWidth="1.5" />
          <text x="160" y="4" fill={c.muted} fontSize="9">
            success
          </text>
          <rect x="214" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.warn} strokeWidth="1.5" />
          <text x="226" y="4" fill={c.muted} fontSize="9">
            retry
          </text>
          <rect x="268" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.err} strokeWidth="1.5" />
          <text x="280" y="4" fill={c.muted} fontSize="9">
            failure
          </text>
        </g>
        <g transform="translate(892, 432)">
          <rect x="0" y="0" width="28" height="28" rx="6" fill={c.brand} />
          <text
            x="14"
            y="20"
            textAnchor="middle"
            fill={c.ink}
            fontSize="18"
            fontWeight="900"
            style={{ fontFamily: sans }}
          >
            b
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
