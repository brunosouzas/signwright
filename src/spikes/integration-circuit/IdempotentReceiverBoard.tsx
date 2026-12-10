/**
 * Integration Circuit — Idempotent Receiver Gate 0 board.
 * Same PCB chrome / Application-centric layout as CircuitBreakerBoard.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { mono, sans } from "../../brand/fonts";
import {
  APP,
  APP_ZONE,
  IDEM_PATTERN,
  INGRESS_ZONE,
  MESSAGING_ZONE,
  SYSTEMS_ZONE,
  type IdempotentBeat,
} from "./layout";
import { COLORS, STROKE } from "./tokens";

export type IdempotentReceiverBoardProps = {
  beat?: IdempotentBeat;
  layout?: "video" | "home";
};

const DEFAULT_BEAT: IdempotentBeat = {
  id: "new",
  title: "NEW MESSAGE",
  messageKey: "PAY-001",
  keyCheck: "MISS",
  keyCheckTone: "ok",
  storeLabel: "EMPTY",
  storeFilled: false,
  gatewayActive: false,
  charged: "£0",
  transactions: "0 TRANSACTIONS",
  statusLeft: "IDEMPOTENCY",
  statusCenter: "KEY NOT FOUND",
  statusTone: "ok",
  packetIn: true,
  packetToGateway: false,
  queueTag: true,
};

function toneColor(tone: IdempotentBeat["statusTone"], c: typeof COLORS): string {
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

export const IdempotentReceiverBoard: React.FC<IdempotentReceiverBoardProps> = ({
  beat = DEFAULT_BEAT,
  layout = "video",
}) => {
  const c = COLORS;
  const pad = layout === "video" ? "3.5%" : "1.5%";
  const patternStroke = beat.keyCheckTone === "warn" ? c.warn : c.brand;
  const gatewayStroke = beat.gatewayActive ? c.ok : c.border;
  const P = IDEM_PATTERN;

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
          <pattern id="ic-idem-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke={c.grid} strokeOpacity="0.45" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x="8" y="8" width="944" height="484" rx="16" fill={c.board} stroke={c.border} strokeWidth="2" />
        <rect x="8" y="8" width="944" height="484" rx="16" fill="url(#ic-idem-grid)" />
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
        <text x={MESSAGING_ZONE.x + 14} y={MESSAGING_ZONE.y + 20} fill={c.text} fontSize="11" fontWeight="700" letterSpacing="1">
          MESSAGING
        </text>

        {/* Producer (ingress) */}
        <rect x="48" y="130" width="94" height="56" rx="6" fill={c.cardIdle} stroke={c.caller} strokeWidth="1.6" />
        <text x="95" y="152" textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
          Payment
        </text>
        <text x="95" y="168" textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
          Producer
        </text>

        {/* Application */}
        <rect x={APP.x} y={APP.y} width={APP.w} height={APP.h} rx="12" fill={c.cardIdle} stroke={c.brand} strokeWidth="1.8" />
        <text x={APP.x + 16} y={APP.y + 20} fill={c.text} fontSize="13" fontWeight="700" style={{ fontFamily: mono }}>
          PAYMENT SERVICE
        </text>
        <text x={APP.x + 16} y={APP.y + 36} fill={c.muted} fontSize="10" style={{ fontFamily: mono }}>
          application
        </text>

        {/* MQ Consumer */}
        <rect x="200" y="148" width="72" height="48" rx="6" fill={c.board} stroke={c.caller} strokeWidth="1.5" />
        <text x="236" y="168" textAnchor="middle" fill={c.text} fontSize="10">
          MQ
        </text>
        <text x="236" y="182" textAnchor="middle" fill={c.text} fontSize="10">
          Consumer
        </text>

        {/* Pattern — Idempotent Receiver */}
        <rect x={P.x} y={P.y} width={P.w} height={P.h} rx="10" fill={c.board} stroke={patternStroke} strokeWidth="2" />
        <rect
          x={P.x - 5}
          y={P.y - 5}
          width={P.w + 10}
          height={P.h + 10}
          rx="12"
          fill="none"
          stroke={c.muted}
          strokeWidth="1"
          strokeDasharray="3 4"
          opacity="0.55"
        />
        <text x={P.x + P.w / 2} y={P.y + 20} textAnchor="middle" fill={c.text} fontSize="12" fontWeight="700">
          Idempotent Receiver
        </text>

        <rect x={P.x + 16} y={P.y + 36} width="130" height="40" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
        <text x={P.x + 81} y={P.y + 52} textAnchor="middle" fill={c.muted} fontSize="9">
          MESSAGE KEY
        </text>
        <text x={P.x + 81} y={P.y + 68} textAnchor="middle" fill={c.brand} fontSize="12" fontWeight="700">
          {beat.messageKey}
        </text>

        <rect x={P.x + 160} y={P.y + 36} width="140" height="40" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
        <text x={P.x + 230} y={P.y + 52} textAnchor="middle" fill={c.muted} fontSize="9">
          KEY CHECK
        </text>
        <text
          x={P.x + 230}
          y={P.y + 68}
          textAnchor="middle"
          fill={toneColor(beat.keyCheckTone, c)}
          fontSize="12"
          fontWeight="700"
        >
          {beat.keyCheck}
        </text>

        {/* Object Store chip */}
        <rect x={P.x + 40} y={P.y + 96} width="240" height="56" rx="4" fill={c.cardIdle} stroke={c.chipBorder} strokeWidth="1.4" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const px = P.x + 56 + i * 26;
          return (
            <React.Fragment key={i}>
              <path d={`M ${px} ${P.y + 90} V ${P.y + 96}`} stroke={c.muted} strokeWidth="2" />
              <path d={`M ${px} ${P.y + 152} V ${P.y + 158}`} stroke={c.muted} strokeWidth="2" />
            </React.Fragment>
          );
        })}
        <text x={P.x + 160} y={P.y + 116} textAnchor="middle" fill={c.muted} fontSize="9" style={{ fontFamily: mono }}>
          OBJECT STORE
        </text>
        <text
          x={P.x + 160}
          y={P.y + 138}
          textAnchor="middle"
          fill={beat.storeFilled ? c.ok : c.muted}
          fontSize="13"
          fontWeight="700"
        >
          {beat.storeLabel}
        </text>

        {/* Payment Processor */}
        <rect x="648" y="148" width="72" height="48" rx="6" fill={c.board} stroke={beat.gatewayActive ? c.chipBorder : c.border} strokeWidth="1.4" />
        <text x="684" y="168" textAnchor="middle" fill={c.text} fontSize="10">
          Payment
        </text>
        <text x="684" y="182" textAnchor="middle" fill={c.text} fontSize="10">
          Processor
        </text>

        {/* Gateway + totals */}
        <rect x="818" y="120" width="94" height="48" rx="6" fill={c.cardIdle} stroke={gatewayStroke} strokeWidth="1.6" />
        <text x="865" y="140" textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
          Payment
        </text>
        <text x="865" y="156" textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
          Gateway
        </text>
        <text x="865" y="188" textAnchor="middle" fill={c.muted} fontSize="8">
          TOTAL CHARGED
        </text>
        <text x="865" y="212" textAnchor="middle" fill={c.ok} fontSize="20" fontWeight="800" style={{ fontFamily: sans }}>
          {beat.charged}
        </text>
        <text x="865" y="228" textAnchor="middle" fill={c.muted} fontSize="8">
          {beat.transactions}
        </text>

        {/* Messaging cards */}
        <rect
          x="120"
          y="348"
          width="200"
          height="36"
          rx="5"
          fill={c.cardIdle}
          stroke={beat.queueTag ? c.chipBorder : c.border}
          strokeWidth="1.3"
        />
        <text x="136" y="370" fill={c.text} fontSize="12">
          Work Queue
        </text>
        {beat.queueTag && (
          <g>
            <rect x="248" y="356" width="56" height="18" rx="3" fill={c.board} stroke={c.brand} strokeWidth="1" />
            <text x="276" y="369" textAnchor="middle" fill={c.brand} fontSize="9" fontWeight="700">
              {beat.messageKey}
            </text>
          </g>
        )}
        <rect x="360" y="348" width="200" height="36" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
        <text x="460" y="370" textAnchor="middle" fill={c.muted} fontSize="12">
          Event Topic
        </text>
        <rect x="600" y="348" width="200" height="36" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
        <text x="700" y="370" textAnchor="middle" fill={c.muted} fontSize="12">
          Dead Letter Queue
        </text>

        {/* Traces: producer → queue → consumer → pattern → processor → gateway */}
        <path d="M95 186 V334 H120" fill="none" stroke={c.caller} strokeWidth={STROKE.ingress} strokeLinecap="round" />
        <path d="M220 348 V220 H236" fill="none" stroke={c.caller} strokeWidth={STROKE.ingress} strokeLinecap="round" />
        <path d="M272 172 H300" stroke={c.ice} strokeWidth={STROKE.system} strokeLinecap="round" />
        <path
          d="M620 172 H648"
          stroke={c.ice}
          strokeWidth={STROKE.system}
          strokeLinecap="round"
          opacity={beat.packetToGateway || beat.gatewayActive ? 1 : 0.25}
        />
        <path
          d="M720 172 H818"
          stroke={c.ice}
          strokeWidth={STROKE.system}
          strokeLinecap="round"
          opacity={beat.packetToGateway || beat.gatewayActive ? 1 : 0.2}
        />
        <Pad x={95} y={186} tone="caller" />
        <Pad x={236} y={172} tone="caller" />
        <Pad x={272} y={172} tone="idle" />
        <Pad x={300} y={172} tone="idle" />
        <Pad x={620} y={172} tone="idle" />
        <Pad x={648} y={172} tone="idle" />
        <Pad x={720} y={172} tone="idle" />
        <Pad x={818} y={172} tone={beat.gatewayActive ? "ok" : "idle"} />
        {beat.packetIn && <circle cx="286" cy="172" r="5" fill={c.brand} />}
        {beat.packetToGateway && <circle cx="770" cy="172" r="5" fill={c.brand} />}

        {/* Status */}
        <rect x="36" y="418" width="888" height="36" rx="6" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
        <text x="52" y="440" fill={c.muted} fontSize="11" style={{ fontFamily: mono }}>
          {beat.statusLeft}
        </text>
        <text
          x="200"
          y="440"
          fill={toneColor(beat.statusTone, c)}
          fontSize="11"
          fontWeight="700"
          style={{ fontFamily: mono }}
        >
          {beat.statusCenter}
        </text>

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
            duplicate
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
