/**
 * Integration Circuit — Circuit Breaker Gate 0 board.
 * Layers: Ingress · Application · Systems. Messaging stays off (sync path).
 */
import React from "react";
import { mono } from "../../brand/fonts";
import { BoardShell, LayerZones, Pad, StatusAndLegend } from "./BoardChrome";
import { appFrame, boardLayers, type CircuitBreakerBeat } from "./layout";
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

function toneColor(tone: CircuitBreakerBeat["statusTone"] | "ok" | "err" | "idle", c: typeof COLORS): string {
  if (tone === "ok") return c.ok;
  if (tone === "warn") return c.warn;
  if (tone === "err") return c.err;
  return c.muted;
}

export const CircuitBreakerBoard: React.FC<CircuitBreakerBoardProps> = ({
  beat = DEFAULT_BEAT,
  layout = "video",
}) => {
  const c = COLORS;
  const layers = boardLayers(false);
  const app = appFrame(layers.application, 0, 1);
  const patternStroke = beat.state === "OPEN" ? c.err : beat.state === "HALF_OPEN" ? c.warn : c.ok;
  const erpStroke = beat.erpTone === "ok" ? c.ok : beat.erpTone === "err" ? c.err : c.border;
  const filled = beat.failures.includes("2/3") ? 2 : beat.state === "OPEN" || beat.state === "HALF_OPEN" ? 3 : 0;
  const flowY = 220;
  const pattern = { x: 296, y: 112, w: 300, h: 256 };
  const client = { x: 46, y: 198, w: 96, h: 44 };
  const order = { x: 192, y: 198, w: 76, h: 44 };
  const http = { x: 636, y: 198, w: 76, h: 44 };
  const erp = { x: 818, y: 198, w: 94, h: 44 };

  return (
    <BoardShell gridId="ic-cb-grid" layout={layout}>
      <LayerZones layers={layers} />

      <rect x={client.x} y={client.y} width={client.w} height={client.h} rx="7" fill={c.cardIdle} stroke={c.caller} strokeWidth="1.6" />
      <text x={client.x + client.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="12" fontWeight="600">
        Client
      </text>
      <text x={client.x + client.w / 2} y={flowY + 12} textAnchor="middle" fill={c.caller} fontSize="9">
        REQUEST
      </text>

      <rect x={app.x} y={app.y} width={app.w} height={app.h} rx="12" fill={c.cardIdle} stroke={c.brand} strokeWidth="1.8" />
      <text x={app.x + 14} y={app.y + 20} fill={c.text} fontSize="13" fontWeight="700" style={{ fontFamily: mono }}>
        ORDER SERVICE
      </text>
      <text x={app.x + 14} y={app.y + 36} fill={c.muted} fontSize="10" style={{ fontFamily: mono }}>
        application
      </text>

      <rect x={order.x} y={order.y} width={order.w} height={order.h} rx="7" fill={c.board} stroke={c.caller} strokeWidth="1.5" />
      <text x={order.x + order.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="11">
        Order
      </text>
      <text x={order.x + order.w / 2} y={flowY + 12} textAnchor="middle" fill={c.text} fontSize="11">
        API
      </text>

      <rect
        x={pattern.x - 6}
        y={pattern.y - 6}
        width={pattern.w + 12}
        height={pattern.h + 12}
        rx="14"
        fill="none"
        stroke={c.muted}
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0.55"
      />
      <rect x={pattern.x} y={pattern.y} width={pattern.w} height={pattern.h} rx="12" fill={c.chipBg} stroke={patternStroke} strokeWidth="2" />
      <text x={pattern.x + pattern.w / 2} y={pattern.y + 24} textAnchor="middle" fill={c.text} fontSize="13" fontWeight="700">
        Circuit Breaker
      </text>
      <text
        x={pattern.x + pattern.w / 2}
        y={pattern.y + 42}
        textAnchor="middle"
        fill={patternStroke}
        fontSize="12"
        fontWeight="700"
        style={{ fontFamily: mono }}
      >
        {beat.state}
      </text>

      <path d={`M ${pattern.x + 18} ${flowY} H ${pattern.x + 58}`} stroke={c.ice} strokeWidth="3" strokeLinecap="round" />
      <path
        d={
          beat.switchOpen
            ? `M ${pattern.x + 58} ${flowY} L ${pattern.x + 148} ${flowY - 24}`
            : `M ${pattern.x + 58} ${flowY} H ${pattern.x + 222}`
        }
        stroke={patternStroke}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d={`M ${pattern.x + 222} ${flowY} H ${pattern.x + pattern.w - 18}`}
        stroke={c.ice}
        strokeWidth="3"
        strokeLinecap="round"
        opacity={beat.switchOpen ? 0.35 : 1}
      />
      <circle cx={pattern.x + 58} cy={flowY} r="6" fill={c.board} stroke={patternStroke} strokeWidth="2" />
      <circle
        cx={pattern.x + 222}
        cy={flowY}
        r="6"
        fill={c.board}
        stroke={beat.switchOpen ? c.border : patternStroke}
        strokeWidth="2"
      />

      <path
        d={`M ${pattern.x + 140} ${flowY + 12} V ${flowY + 40} H ${pattern.x + 78} V ${flowY + 56} M ${pattern.x + 140} ${flowY + 40} H ${pattern.x + 210} V ${flowY + 56}`}
        stroke={c.muted}
        fill="none"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
      <rect x={pattern.x + 22} y={flowY + 56} width="128" height="76" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={pattern.x + 86} y={flowY + 74} textAnchor="middle" fill={c.muted} fontSize="9">
        STATE STORE
      </text>
      <text x={pattern.x + 86} y={flowY + 92} textAnchor="middle" fill={c.text} fontSize="11">
        {beat.failures}
      </text>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={pattern.x + 40 + i * 32}
          y={flowY + 104}
          width="24"
          height="10"
          rx="1"
          fill={i < filled ? (beat.state === "OPEN" ? c.err : c.warn) : c.border}
        />
      ))}
      <rect x={pattern.x + 164} y={flowY + 56} width="114" height="76" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={pattern.x + 221} y={flowY + 74} textAnchor="middle" fill={c.muted} fontSize="9">
        COOLDOWN
      </text>
      <circle cx={pattern.x + 221} cy={flowY + 104} r="12" fill="none" stroke={c.muted} strokeWidth="1.5" />
      <path
        d={`M ${pattern.x + 221} ${flowY + 96} V ${flowY + 104} L ${pattern.x + 228} ${flowY + 108}`}
        stroke={c.muted}
        fill="none"
        strokeWidth="1.5"
      />

      <rect x={http.x} y={http.y} width={http.w} height={http.h} rx="7" fill={c.board} stroke={c.chipBorder} strokeWidth="1.4" />
      <text x={http.x + http.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="10">
        HTTP
      </text>
      <text x={http.x + http.w / 2} y={flowY + 12} textAnchor="middle" fill={c.text} fontSize="10">
        Request
      </text>

      <rect x={erp.x} y={erp.y} width={erp.w} height={erp.h} rx="7" fill={c.cardIdle} stroke={erpStroke} strokeWidth="1.6" />
      <text x={erp.x + erp.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="13" fontWeight="700">
        ERP
      </text>
      <text x={erp.x + erp.w / 2} y={flowY + 12} textAnchor="middle" fill={c.muted} fontSize="8">
        {beat.erpLabel}
      </text>

      <path d={`M ${client.x + client.w} ${flowY} H ${order.x}`} stroke={c.caller} strokeWidth={STROKE.ingress} strokeLinecap="round" />
      <path d={`M ${order.x + order.w} ${flowY} H ${pattern.x}`} stroke={c.ice} strokeWidth={STROKE.system} strokeLinecap="round" />
      <path
        d={`M ${pattern.x + pattern.w} ${flowY} H ${http.x}`}
        stroke={c.ice}
        strokeWidth={STROKE.system}
        strokeLinecap="round"
        opacity={beat.switchOpen ? 0.25 : 1}
      />
      <path
        d={`M ${http.x + http.w} ${flowY} H ${erp.x}`}
        stroke={c.ice}
        strokeWidth={STROKE.system}
        strokeLinecap="round"
        opacity={beat.packetToErp ? 1 : 0.2}
      />
      <Pad x={client.x + client.w} y={flowY} tone="caller" />
      <Pad x={order.x} y={flowY} tone="caller" />
      <Pad x={order.x + order.w} y={flowY} tone="idle" />
      <Pad x={pattern.x} y={flowY} tone="idle" />
      <Pad x={pattern.x + pattern.w} y={flowY} tone="idle" />
      <Pad x={http.x} y={flowY} tone="idle" />
      <Pad x={http.x + http.w} y={flowY} tone="idle" />
      <Pad x={erp.x} y={flowY} tone={beat.erpTone === "ok" ? "ok" : "idle"} />
      {beat.packetToErp && <circle cx={(http.x + http.w + erp.x) / 2} cy={flowY} r="5" fill={c.brand} />}

      <StatusAndLegend
        layers={layers}
        left={beat.statusLeft}
        center={beat.statusCenter}
        centerColor={toneColor(beat.statusTone, c)}
        extraLegend={
          <>
            <rect x="214" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.warn} strokeWidth="1.5" />
            <text x="226" y="4" fill={c.muted} fontSize="9">
              retry
            </text>
            <rect x="268" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.err} strokeWidth="1.5" />
            <text x="280" y="4" fill={c.muted} fontSize="9">
              failure
            </text>
          </>
        }
      />
    </BoardShell>
  );
};
