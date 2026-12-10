/**
 * Integration Circuit — Circuit Breaker Gate 0 board.
 * Layers: Ingress · Application · Systems. Messaging stays off (sync path).
 */
import React from "react";
import { mono } from "../../brand/fonts";
import { BoardShell, LayerZones, Pad, StatusAndLegend } from "./BoardChrome";
import { CB_PATTERN, cameraFor, type CameraLevel, type CameraRect } from "./camera";
import { appFrame, boardLayers, type CircuitBreakerBeat } from "./layout";
import { pointOnPath } from "./path";
import { appRow, edgeCard, type PatternSize } from "./pieces";
import { COLORS, STROKE } from "./tokens";
import { revealedPath, type CbTraceId, type Point, type TraceMap } from "./traces";
import type { CbLive } from "./sceneMotion";

export type CircuitBreakerBoardProps = {
  beat?: CircuitBreakerBeat;
  layout?: "video" | "home";
  cameraLevel?: CameraLevel;
  camera?: CameraRect;
  patternSize?: PatternSize;
  /** 0–1 along the active trace. When set, the packet travels instead of sitting on the ERP hop. */
  packetT?: number;
  /** Explicit packet position. Null hides it. When set, overrides packetT. */
  packet?: { x: number; y: number } | null;
  /** When set, traces stay idle gray until the packet has crossed them. */
  traces?: TraceMap<CbTraceId>;
  /** 0 closed, 1 fully lifted. */
  leverLift?: number;
  /** 0–1 fill of the cooldown timer. */
  cooldown?: number;
  live?: CbLive;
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
  cameraLevel = "l1",
  camera,
  patternSize = "standard",
  packetT,
  packet,
  traces,
  leverLift,
  cooldown = 0,
  live,
}) => {
  const c = COLORS;
  const layers = boardLayers(false);
  const app = appFrame(layers.application, 0, 1);
  const row = appRow(app, 1, 1, patternSize);
  const view = camera ?? cameraFor(cameraLevel, app, CB_PATTERN);
  const stateStroke = beat.state === "OPEN" ? c.err : beat.state === "HALF_OPEN" ? c.warn : c.ok;
  const patternStroke = live ? (live.pattern ? c.pattern : c.border) : stateStroke;
  const erpStroke = live
    ? live.erpStatus === "ok"
      ? c.ok
      : live.erpStatus === "err"
        ? c.err
        : live.erp
          ? c.system
          : c.border
    : beat.erpTone === "ok"
      ? c.ok
      : beat.erpTone === "err"
        ? c.err
        : c.border;
  const clientStroke = live ? (live.client ? c.ingress : c.border) : c.caller;
  const clientOutcome = live?.clientOutcome;
  const clientResultColor = clientOutcome === "OK" ? c.ok : c.err;
  const appStroke = live ? (live.app ? c.application : c.border) : c.application;
  const orderStroke = live ? (live.order ? c.application : c.border) : c.caller;
  const httpStroke = live ? (live.http ? c.application : c.border) : c.chipBorder;
  const flowY = row.flowY;
  const pattern = row.pattern;
  const client = edgeCard(layers.ingress, flowY);
  const order = row.beforeCards[0]!;
  const http = row.afterCards[0]!;
  const erp = edgeCard(layers.systems, flowY);
  const storeW = Math.min(128, pattern.w * 0.38);
  const coolW = Math.min(114, pattern.w * 0.34);
  const storeX = pattern.x + 18;
  const coolX = pattern.x + pattern.w - 18 - coolW;
  const leftContact = pattern.x + 42;
  const leverLen = Math.min(156, pattern.w - 96);
  const rightContact = leftContact + leverLen;
  const openAngle = (-16 * Math.PI) / 180;
  const lift = leverLift ?? (beat.switchOpen ? 1 : 0);
  const leverEndX = leftContact + Math.cos(openAngle * lift) * leverLen;
  const leverEndY = flowY + Math.sin(openAngle * lift) * leverLen;
  const reveal = traces !== undefined;
  const lit = (id: CbTraceId) => traces?.[id] ?? 0;
  const idle = c.traceIdle;
  const hLine = (x1: number, x2: number, progress: number, color: string, width: number) => {
    const x = x1 + (x2 - x1) * Math.min(1, Math.max(0, progress));
    return progress > 0 ? (
      <path d={`M ${x1} ${flowY} H ${x}`} stroke={color} strokeWidth={width} strokeLinecap="round" />
    ) : null;
  };
  const storePath: Point[] = [
    { x: rightContact, y: flowY },
    { x: rightContact, y: flowY + 22 },
    { x: storeX + storeW / 2, y: flowY + 22 },
    { x: storeX + storeW / 2, y: pattern.y + 96 },
  ];
  const counter = /^(Failures:?|SUCCESS) (\d+)\/(\d+)$/i.exec(beat.failures);
  const slots = counter ? Number(counter[3]) : live ? 0 : 3;
  const filled = counter ? Number(counter[2]) : Number(beat.state !== "CLOSED") * slots;
  const testFailed = live?.storeEvent === "test-failed";
  const storeColor = live?.storeEvent === "success" ? c.ok : live?.storeEvent ? c.err : c.border;
  const counterColor = counter?.[1] === "SUCCESS" ? c.ok : live || beat.state === "OPEN" ? c.err : c.warn;
  const slotW = 20;
  const slotGap = 6;
  const slotsW = slots * slotW + (slots - 1) * slotGap;
  const timerActive = cooldown > 0;
  const showFailFast = live && beat.statusCenter === "FAIL FAST";
  const largeStatus = live && (beat.state === "OPEN" || beat.id === "half" || beat.statusCenter === "RECOVERED");
  const clockRadius = live ? 13 : 10;

  return (
    <BoardShell gridId="ic-cb-grid" layout={layout} camera={view}>
      <LayerZones layers={layers} />

      <rect x={client.x} y={client.y} width={client.w} height={client.h} rx="7" fill={c.cardIdle} stroke={clientStroke} strokeWidth="1.6" />
      <text x={client.x + client.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="12" fontWeight="600">
        Client
      </text>
      <text
        x={client.x + client.w / 2}
        y={flowY + 12}
        textAnchor="middle"
        fill={clientOutcome ? clientResultColor : live?.client ? c.ingress : c.muted}
        fontSize={live ? 12 : 9}
        fontWeight={clientOutcome ? "700" : undefined}
      >
        {clientOutcome ?? "REQUEST"}
      </text>

      <rect x={app.x} y={app.y} width={app.w} height={app.h} rx="12" fill={c.cardIdle} stroke={appStroke} strokeWidth="1.8" />
      <text x={app.x + 14} y={app.y + 20} fill={c.text} fontSize="13" fontWeight="700" style={{ fontFamily: mono }}>
        ORDER SERVICE
      </text>

      <rect x={order.x} y={order.y} width={order.w} height={order.h} rx="7" fill={c.board} stroke={orderStroke} strokeWidth="1.5" />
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
      <text x={pattern.x + 14} y={pattern.y + 18} textAnchor="start" fill={c.text} fontSize="13" fontWeight="700">
        Circuit Breaker
      </text>
      <text
        x={pattern.x + 14}
        y={pattern.y + 34}
        textAnchor="start"
        fill={live && (live.pattern || beat.state !== "CLOSED") ? stateStroke : c.muted}
        fontSize={live ? 18 : 12}
        fontWeight="700"
        style={{ fontFamily: mono }}
      >
        {beat.state}
      </text>
      {showFailFast && (
        <text
          x={pattern.x + pattern.w - 14}
          y={pattern.y + 34}
          textAnchor="end"
          fill={c.err}
          fontSize="22"
          fontWeight="700"
        >
          FAIL FAST
        </text>
      )}

      <path d={`M ${pattern.x} ${flowY} H ${leftContact}`} stroke={reveal ? idle : c.ice} strokeWidth={reveal ? STROKE.idle : STROKE.flow} strokeLinecap="round" />
      {reveal && hLine(pattern.x, leftContact, lit("patternIn"), c.ice, STROKE.flow)}
      <path
        d={`M ${leftContact} ${flowY} L ${leverEndX} ${leverEndY}`}
        stroke={reveal ? (lift > 0 ? stateStroke : idle) : patternStroke}
        strokeWidth={STROKE.flow}
        strokeLinecap="round"
      />
      {reveal && lift === 0 && hLine(leftContact, rightContact, lit("lever"), stateStroke, STROKE.flow)}
      <path
        d={`M ${rightContact} ${flowY} H ${pattern.x + pattern.w}`}
        stroke={reveal ? idle : c.ice}
        strokeWidth={reveal ? STROKE.idle : STROKE.flow}
        strokeLinecap="round"
      />
      {reveal && hLine(rightContact, pattern.x + pattern.w, lit("patternOut"), c.ice, STROKE.flow)}
      <path
        d={`M ${rightContact} ${flowY + 6} V ${flowY + 22} H ${storeX + storeW / 2} V ${pattern.y + 96} M ${rightContact} ${flowY + 22} H ${coolX + coolW / 2} V ${pattern.y + 96}`}
        stroke={reveal ? idle : c.muted}
        fill="none"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />
      {reveal && lit("store") > 0 ? (
        <path d={revealedPath(storePath, lit("store"))} stroke={c.ice} fill="none" strokeWidth={STROKE.branch} strokeLinecap="round" />
      ) : null}
      <circle cx={leftContact} cy={flowY} r="6" fill={c.board} stroke={live?.pattern ? stateStroke : c.border} strokeWidth="2" />
      <circle
        cx={rightContact}
        cy={flowY}
        r="6"
        fill={c.board}
        stroke={beat.switchOpen || !live?.pattern ? c.border : stateStroke}
        strokeWidth="2"
      />
      <rect x={storeX} y={pattern.y + 96} width={storeW} height="52" rx="5" fill={c.cardIdle} stroke={storeColor} strokeWidth="1.2" />
      <text x={storeX + storeW / 2} y={pattern.y + 110} textAnchor="middle" fill={c.muted} fontSize="9">
        STATE STORE
      </text>
      <text x={storeX + storeW / 2} y={pattern.y + (slots > 0 ? 124 : 132)} textAnchor="middle" fill={testFailed ? c.err : c.text} fontSize={live ? 14 : 11} fontWeight={live?.storeEvent ? "700" : undefined}>
        {testFailed ? "TEST FAILED" : beat.failures}
      </text>
      {Array.from({ length: slots }, (_, i) => (
        <rect
          key={i}
          x={storeX + storeW / 2 - slotsW / 2 + i * (slotW + slotGap)}
          y={pattern.y + 132}
          width={slotW}
          height="8"
          rx="1"
          fill={i < filled ? counterColor : c.border}
        />
      ))}
      <rect x={coolX} y={pattern.y + 96} width={coolW} height="52" rx="5" fill={c.cardIdle} stroke={timerActive ? c.warn : c.border} strokeWidth="1.2" />
      <text x={coolX + coolW / 2} y={pattern.y + 110} textAnchor="middle" fill={timerActive ? c.warn : c.muted} fontSize="9">
        COOLDOWN
      </text>
      <circle cx={coolX + coolW / 2} cy={pattern.y + 130} r={clockRadius} fill="none" stroke={c.muted} strokeWidth="1.5" />
      {reveal && timerActive ? (
        <circle
          cx={coolX + coolW / 2}
          cy={pattern.y + 130}
          r={clockRadius}
          fill="none"
          stroke={c.warn}
          strokeWidth="2.5"
          strokeDasharray={`${2 * Math.PI * clockRadius * cooldown} ${2 * Math.PI * clockRadius}`}
          transform={`rotate(-90 ${coolX + coolW / 2} ${pattern.y + 130})`}
        />
      ) : null}
      <path
        d={`M ${coolX + coolW / 2} ${pattern.y + 124} V ${pattern.y + 130} L ${coolX + coolW / 2 + 6} ${pattern.y + 133}`}
        stroke={timerActive ? c.warn : c.muted}
        fill="none"
        strokeWidth="1.5"
        transform={reveal ? `rotate(${cooldown * 360} ${coolX + coolW / 2} ${pattern.y + 130})` : undefined}
      />

      <rect x={http.x} y={http.y} width={http.w} height={http.h} rx="7" fill={c.board} stroke={httpStroke} strokeWidth="1.4" />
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
      <text
        x={erp.x + erp.w / 2}
        y={flowY + 12}
        textAnchor="middle"
        fill={live?.erp ? erpStroke : c.muted}
        fontSize={live ? 12 : 8}
        fontWeight={live?.erp ? "700" : undefined}
      >
        {beat.erpLabel}
      </text>

      <path
        d={`M ${client.x + client.w} ${flowY} H ${order.x}`}
        stroke={reveal ? idle : c.caller}
        strokeWidth={reveal ? STROKE.idle : STROKE.ingress}
        strokeLinecap="round"
      />
      {reveal && hLine(client.x + client.w, order.x, lit("clientOrder"), c.caller, STROKE.ingress)}
      <path
        d={`M ${order.x + order.w} ${flowY} H ${pattern.x}`}
        stroke={reveal ? idle : c.ice}
        strokeWidth={reveal ? STROKE.idle : STROKE.flow}
        strokeLinecap="round"
      />
      {reveal && hLine(order.x + order.w, pattern.x, lit("orderPattern"), c.ice, STROKE.flow)}
      <path
        d={`M ${pattern.x + pattern.w} ${flowY} H ${http.x}`}
        stroke={reveal ? idle : c.ice}
        strokeWidth={reveal ? STROKE.idle : STROKE.flow}
        strokeLinecap="round"
        opacity={reveal ? 1 : beat.switchOpen ? 0.25 : 1}
      />
      {reveal && hLine(pattern.x + pattern.w, http.x, lit("patternHttp"), c.ice, STROKE.flow)}
      <path
        d={`M ${http.x + http.w} ${flowY} H ${erp.x}`}
        stroke={reveal ? idle : c.ice}
        strokeWidth={reveal ? STROKE.idle : STROKE.flow}
        strokeLinecap="round"
        opacity={reveal ? 1 : beat.packetToErp ? 1 : 0.2}
      />
      {reveal && hLine(http.x + http.w, erp.x, lit("httpErp"), c.ice, STROKE.flow)}
      <Pad x={client.x + client.w} y={flowY} tone={live?.client ? "caller" : "idle"} />
      <Pad x={order.x} y={flowY} tone={live?.order ? "caller" : "idle"} />
      <Pad x={order.x + order.w} y={flowY} tone="idle" />
      <Pad x={pattern.x} y={flowY} tone={live?.pattern ? "brand" : "idle"} />
      <Pad x={pattern.x + pattern.w} y={flowY} tone="idle" />
      <Pad x={http.x} y={flowY} tone="idle" />
      <Pad x={http.x + http.w} y={flowY} tone="idle" />
      <Pad x={erp.x} y={flowY} tone={live?.erpStatus === "ok" ? "ok" : live?.erpStatus === "err" ? "err" : "idle"} />
      {packet !== undefined
        ? packet && <circle cx={packet.x} cy={packet.y} r="5" fill={c.brand} />
        : packetT === undefined
        ? beat.packetToErp && <circle cx={(http.x + http.w + erp.x) / 2} cy={flowY} r="5" fill={c.brand} />
        : (() => {
            const through = [
              { x: client.x + client.w, y: flowY },
              { x: order.x, y: flowY },
              { x: order.x + order.w, y: flowY },
              { x: pattern.x, y: flowY },
              { x: leftContact, y: flowY },
              { x: rightContact, y: flowY },
              { x: pattern.x + pattern.w, y: flowY },
              { x: http.x, y: flowY },
              { x: http.x + http.w, y: flowY },
              { x: erp.x, y: flowY },
            ];
            const blocked = through.slice(0, 5);
            const at = pointOnPath(beat.switchOpen ? blocked : through, packetT);
            return <circle cx={at.x} cy={at.y} r="5" fill={c.brand} />;
          })()}

      <StatusAndLegend
        layers={layers}
        left={beat.statusLeft}
        center={beat.statusCenter}
        centerColor={toneColor(beat.statusTone, c)}
        centerFontSize={largeStatus ? 30 : live ? 14 : undefined}
        extraLegend={
          <>
            <rect x="456" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.warn} strokeWidth="1.5" />
            <text x="468" y="4" fill={c.muted} fontSize="9">
              {live ? "transition" : "retry"}
            </text>
            <rect x={live ? 536 : 504} y="-4" width="7" height="7" rx="1" fill="none" stroke={c.err} strokeWidth="1.5" />
            <text x={live ? 548 : 516} y="4" fill={c.muted} fontSize="9">
              failure
            </text>
          </>
        }
      />
    </BoardShell>
  );
};
