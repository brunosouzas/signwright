/**
 * Integration Circuit — Idempotent Receiver Gate 0 board.
 * Layers: Ingress · Application · Systems · Messaging (queue is part of the story).
 */
import React from "react";
import { mono, sans } from "../../brand/fonts";
import { BoardShell, LayerZones, Pad, StatusAndLegend } from "./BoardChrome";
import { IDEM_PATTERN, cameraFor, type CameraLevel, type CameraRect } from "./camera";
import { appFrame, boardLayers, type IdempotentBeat } from "./layout";
import { pointOnPath } from "./path";
import { appRow, edgeCard, messagingCards } from "./pieces";
import { COLORS, STROKE } from "./tokens";
import { revealedPath, type IdemTraceId, type Point, type TraceMap } from "./traces";
import { idemKeyNode, type IdemLive } from "./sceneMotion";

export type IdempotentReceiverBoardProps = {
  beat?: IdempotentBeat;
  layout?: "video" | "home";
  cameraLevel?: CameraLevel;
  camera?: CameraRect;
  /** 0–1 along the active trace. When set, the packet travels instead of sitting on a hop. */
  packetT?: number;
  /** Explicit packet position. Null hides it. When set, overrides packetT. */
  packet?: { x: number; y: number } | null;
  traces?: TraceMap<IdemTraceId>;
  live?: IdemLive;
};

const DEFAULT_BEAT: IdempotentBeat = {
  id: "new",
  title: "NEW MESSAGE",
  messageKey: "42",
  keyCheck: "no",
  keyCheckTone: "ok",
  storeLabel: "—",
  storeFilled: false,
  gatewayActive: false,
  charged: "0",
  rejected: "0",
  transactions: "",
  statusLeft: "IDEMPOTENT RECEIVER",
  statusCenter: "delivery 1: order 42",
  statusTone: "ok",
  packetIn: true,
  packetToGateway: false,
  queueTag: true,
};

function toneColor(tone: IdempotentBeat["statusTone"], c: typeof COLORS): string {
  if (tone === "ok") return c.ok;
  if (tone === "warn") return c.warn;
  if (tone === "blocked") return c.blocked;
  if (tone === "err") return c.err;
  return c.muted;
}

export const IdempotentReceiverBoard: React.FC<IdempotentReceiverBoardProps> = ({
  beat = DEFAULT_BEAT,
  layout = "video",
  cameraLevel = "l1",
  camera,
  packetT,
  packet,
  traces,
  live,
}) => {
  const c = COLORS;
  const layers = boardLayers(true);
  const app = appFrame(layers.application, 0, 1);
  const row = appRow(app, 1, 1);
  const view = camera ?? cameraFor(cameraLevel, app, IDEM_PATTERN);
  const msg = layers.messaging!;
  const [queue, topic, dlq] = messagingCards(msg);
  const patternStroke = live ? (live.pattern ? c.pattern : c.border) : beat.keyCheckTone === "blocked" ? c.blocked : c.brand;
  const gatewayStroke = live
    ? live.gatewayStatus === "ok"
      ? c.ok
      : live.gateway
        ? c.system
        : c.border
    : beat.gatewayActive
      ? c.ok
      : c.border;
  const producerStroke = live ? (live.producer ? c.ingress : c.border) : c.caller;
  const appStroke = live ? (live.app ? c.application : c.border) : c.application;
  const consumerStroke = live ? (live.consumer ? c.application : c.border) : c.caller;
  const processorStroke = live ? (live.processor ? c.application : c.border) : c.chipBorder;
  const queueStroke = live ? (live.queue ? c.messaging : c.border) : c.chipBorder;
  const flowY = row.flowY;
  const pattern = row.pattern;
  const producer = edgeCard(layers.ingress, flowY);
  const consumer = row.beforeCards[0]!;
  const processor = row.afterCards[0]!;
  const gateway = edgeCard(layers.systems, flowY - 28);
  const queueMidY = queue!.y + queue!.h / 2;
  const queueInX = producer.x + producer.w + 14;
  const queueOutX = consumer.x + consumer.w / 2;
  const reveal = traces !== undefined;
  const lit = (id: IdemTraceId) => traces?.[id] ?? 0;
  const idle = c.traceIdle;
  const producerPath: Point[] = [
    { x: producer.x + producer.w, y: flowY },
    { x: queueInX, y: flowY },
    { x: queueInX, y: queue!.y },
  ];
  const gatewayPath: Point[] = [
    { x: processor.x + processor.w, y: flowY },
    { x: gateway.x - 20, y: flowY },
    { x: gateway.x - 20, y: gateway.y + gateway.h / 2 },
    { x: gateway.x, y: gateway.y + gateway.h / 2 },
  ];
  const { node: keyNode, storePad, keyW, keyGap, keysX } = idemKeyNode(pattern, flowY);
  const chipY = pattern.y + 20;
  const storeEvent = live?.storeEvent ?? null;
  const storeStroke = storeEvent === "write" ? c.ok : storeEvent === "hit" ? c.blocked : c.chipBorder;
  const nodeStroke = !live?.pattern ? c.border : storeEvent === "hit" ? c.blocked : c.pattern;
  const patternPad = live?.pattern ? "brand" : "idle";

  return (
    <BoardShell gridId="ic-idem-grid" layout={layout} camera={view}>
      <LayerZones layers={layers} />

      <rect x={producer.x} y={producer.y} width={producer.w} height={producer.h} rx="7" fill={c.cardIdle} stroke={producerStroke} strokeWidth="1.6" />
      <text x={producer.x + producer.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
        Orders
      </text>
      <text x={producer.x + producer.w / 2} y={flowY + 12} textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
        API
      </text>

      <rect x={app.x} y={app.y} width={app.w} height={app.h} rx="12" fill={c.cardIdle} stroke={appStroke} strokeWidth="1.8" />
      <text x={app.x + 14} y={app.y + 18} fill={c.text} fontSize="13" fontWeight="700" style={{ fontFamily: mono }}>
        PAYMENT CONSUMER
      </text>

      <rect x={consumer.x} y={consumer.y} width={consumer.w} height={consumer.h} rx="7" fill={c.board} stroke={consumerStroke} strokeWidth="1.5" />
      <text x={consumer.x + consumer.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="10">
        MQ
      </text>
      <text x={consumer.x + consumer.w / 2} y={flowY + 12} textAnchor="middle" fill={c.text} fontSize="10">
        Subscriber
      </text>

      <rect
        x={pattern.x - 5}
        y={pattern.y - 5}
        width={pattern.w + 10}
        height={pattern.h + 10}
        rx="12"
        fill="none"
        stroke={c.muted}
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0.55"
      />
      <rect x={pattern.x} y={pattern.y} width={pattern.w} height={pattern.h} rx="10" fill={c.chipBg} stroke={patternStroke} strokeWidth="2" />
      <text x={pattern.x + pattern.w / 2} y={pattern.y + 16} textAnchor="middle" fill={c.text} fontSize="12" fontWeight="700">
        Idempotent Receiver
      </text>

      <rect x={keysX} y={chipY} width={keyW} height="30" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={keysX + keyW / 2} y={chipY + 11} textAnchor="middle" fill={c.muted} fontSize="9">
        orderId
      </text>
      <text x={keysX + keyW / 2} y={chipY + 25} textAnchor="middle" fill={c.brand} fontSize="12" fontWeight="700">
        {beat.messageKey}
      </text>

      <rect x={keysX + keyW + keyGap} y={chipY} width={keyW} height="30" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={keysX + keyW + keyGap + keyW / 2} y={chipY + 11} textAnchor="middle" fill={c.muted} fontSize="9">
        already processed?
      </text>
      <text
        x={keysX + keyW + keyGap + keyW / 2}
        y={chipY + 25}
        textAnchor="middle"
        fill={toneColor(beat.keyCheckTone, c)}
        fontSize="12"
        fontWeight="700"
      >
        {beat.keyCheck}
      </text>
      <path d={`M ${keysX + keyW} ${chipY + 15} H ${keysX + keyW + keyGap}`} stroke={c.ice} strokeWidth="2" />
      <path d={`M ${keyNode.x} ${chipY + 30} V ${flowY - 6}`} stroke={c.muted} strokeWidth="1.5" strokeDasharray="3 3" />

      {/* Pattern line and the lookup branch to the Object Store. */}
      <path d={`M ${pattern.x} ${flowY} H ${pattern.x + pattern.w}`} stroke={idle} strokeWidth={STROKE.idle} strokeLinecap="round" />
      <path d={`M ${keyNode.x} ${flowY} V ${storePad.y}`} stroke={idle} strokeWidth={STROKE.idle} strokeLinecap="round" />
      {reveal && lit("patternKey") > 0 ? (
        <path d={revealedPath([{ x: pattern.x, y: flowY }, keyNode], lit("patternKey"))} stroke={c.ice} strokeWidth={STROKE.system} strokeLinecap="round" />
      ) : null}
      {reveal && lit("keyOut") > 0 ? (
        <path d={revealedPath([keyNode, { x: pattern.x + pattern.w, y: flowY }], lit("keyOut"))} stroke={c.ice} strokeWidth={STROKE.system} strokeLinecap="round" />
      ) : null}
      {reveal && lit("keyStore") > 0 ? (
        <path d={revealedPath([keyNode, storePad], lit("keyStore"))} stroke={c.ice} strokeWidth="2" strokeLinecap="round" />
      ) : null}

      <rect x={pattern.x + 28} y={pattern.y + 80} width={pattern.w - 56} height="66" rx="4" fill={c.cardIdle} stroke={storeStroke} strokeWidth="1.4" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const px = pattern.x + 48 + i * ((pattern.w - 96) / 7);
        return (
          <React.Fragment key={i}>
            <rect x={px - 2} y={pattern.y + 74} width="4" height="6" rx="1" fill={c.traceIdle} />
            <rect x={px - 2} y={pattern.y + 146} width="4" height="6" rx="1" fill={c.traceIdle} />
          </React.Fragment>
        );
      })}
      <text x={pattern.x + pattern.w / 2} y={pattern.y + 102} textAnchor="middle" fill={c.muted} fontSize="9" style={{ fontFamily: mono }}>
        Processed IDs
      </text>
      <text
        x={pattern.x + pattern.w / 2}
        y={pattern.y + 124}
        textAnchor="middle"
        fill={beat.storeFilled ? c.ok : c.muted}
        fontSize="13"
        fontWeight="700"
      >
        {beat.storeLabel}
      </text>

      <circle cx={keyNode.x} cy={flowY} r="6" fill={c.board} stroke={nodeStroke} strokeWidth="2" />

      <rect
        x={processor.x}
        y={processor.y}
        width={processor.w}
        height={processor.h}
        rx="7"
        fill={c.board}
        stroke={processorStroke}
        strokeWidth="1.4"
      />
      <text x={processor.x + processor.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="10">
        Simulated
      </text>
      <text x={processor.x + processor.w / 2} y={flowY + 12} textAnchor="middle" fill={c.text} fontSize="10">
        charge
      </text>

      <rect x={gateway.x} y={gateway.y} width={gateway.w} height={gateway.h} rx="7" fill={c.cardIdle} stroke={gatewayStroke} strokeWidth="1.6" />
      <text x={gateway.x + gateway.w / 2} y={gateway.y + 18} textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
        Payment
      </text>
      <text x={gateway.x + gateway.w / 2} y={gateway.y + 34} textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
        provider
      </text>
      <text x={gateway.x + gateway.w / 2} y={gateway.y + gateway.h + 16} textAnchor="middle" fill={c.muted} fontSize="8">
        Charges
      </text>
      <text
        x={gateway.x + gateway.w / 2}
        y={gateway.y + gateway.h + 38}
        textAnchor="middle"
        fill={beat.charged === "0" ? c.muted : c.ok}
        fontSize="20"
        fontWeight="800"
        style={{ fontFamily: sans }}
      >
        {beat.charged}
      </text>
      {beat.rejected !== undefined ? (
        <>
          <text x={gateway.x + gateway.w / 2} y={gateway.y + gateway.h + 62} textAnchor="middle" fill={c.muted} fontSize="8">
            Duplicates rejected
          </text>
          <text
            x={gateway.x + gateway.w / 2}
            y={gateway.y + gateway.h + 84}
            textAnchor="middle"
            fill={beat.rejected === "0" ? c.muted : c.blocked}
            fontSize="20"
            fontWeight="800"
            style={{ fontFamily: sans }}
          >
            {beat.rejected}
          </text>
        </>
      ) : null}

      <rect
        x={queue!.x}
        y={queue!.y}
        width={queue!.w}
        height={queue!.h}
        rx="5"
        fill={c.cardIdle}
        stroke={queueStroke}
        strokeWidth="1.3"
      />
      <text x={queue!.x + 14} y={queueMidY + 4} fill={c.text} fontSize="12">
        payment queue
      </text>
      {beat.queueTag && (
        <g>
          <rect x={queue!.x + 128} y={queue!.y + 9} width="56" height="18" rx="3" fill={c.board} stroke={c.brand} strokeWidth="1" />
          <text x={queue!.x + 156} y={queue!.y + 22} textAnchor="middle" fill={c.brand} fontSize="9" fontWeight="700">
            {DEFAULT_BEAT.messageKey}
          </text>
        </g>
      )}
      <rect x={topic!.x} y={topic!.y} width={topic!.w} height={topic!.h} rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={topic!.x + topic!.w / 2} y={queueMidY + 4} textAnchor="middle" fill={c.muted} fontSize="12">
        inventory queue
      </text>
      <rect x={dlq!.x} y={dlq!.y} width={dlq!.w} height={dlq!.h} rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={dlq!.x + dlq!.w / 2} y={queueMidY + 4} textAnchor="middle" fill={c.muted} fontSize="12">
        invoice queue
      </text>

      <path
        d={`M ${producer.x + producer.w} ${flowY} H ${queueInX} V ${queue!.y}`}
        fill="none"
        stroke={reveal ? idle : c.caller}
        strokeWidth={reveal ? STROKE.idle : STROKE.ingress}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {reveal && lit("producerQueue") > 0 ? (
        <path d={revealedPath(producerPath, lit("producerQueue"))} fill="none" stroke={c.caller} strokeWidth={STROKE.ingress} strokeLinecap="round" />
      ) : null}
      <path
        d={`M ${queueOutX} ${queue!.y} V ${consumer.y + consumer.h}`}
        fill="none"
        stroke={reveal ? idle : c.ice}
        strokeWidth={reveal ? STROKE.idle : STROKE.system}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {reveal && lit("queueConsumer") > 0 ? (
        <path
          d={`M ${queueOutX} ${queue!.y} V ${queue!.y + (consumer.y + consumer.h - queue!.y) * lit("queueConsumer")}`}
          stroke={c.ice}
          strokeWidth={STROKE.system}
          strokeLinecap="round"
        />
      ) : null}
      <path
        d={`M ${consumer.x + consumer.w} ${flowY} H ${pattern.x}`}
        stroke={reveal ? idle : c.ice}
        strokeWidth={reveal ? STROKE.idle : STROKE.system}
        strokeLinecap="round"
      />
      {reveal && lit("consumerPattern") > 0 ? (
        <path
          d={`M ${consumer.x + consumer.w} ${flowY} H ${consumer.x + consumer.w + (pattern.x - consumer.x - consumer.w) * lit("consumerPattern")}`}
          stroke={c.ice}
          strokeWidth={STROKE.system}
          strokeLinecap="round"
        />
      ) : null}
      <path
        d={`M ${pattern.x + pattern.w} ${flowY} H ${processor.x}`}
        stroke={reveal ? idle : c.ice}
        strokeWidth={reveal ? STROKE.idle : STROKE.system}
        strokeLinecap="round"
        opacity={reveal ? 1 : beat.packetToGateway || beat.gatewayActive ? 1 : 0.25}
      />
      {reveal && lit("patternProcessor") > 0 ? (
        <path
          d={`M ${pattern.x + pattern.w} ${flowY} H ${pattern.x + pattern.w + (processor.x - pattern.x - pattern.w) * lit("patternProcessor")}`}
          stroke={c.ice}
          strokeWidth={STROKE.system}
          strokeLinecap="round"
        />
      ) : null}
      <path
        d={`M ${processor.x + processor.w} ${flowY} H ${gateway.x - 20} V ${gateway.y + gateway.h / 2} H ${gateway.x}`}
        fill="none"
        stroke={reveal ? idle : c.ice}
        strokeWidth={reveal ? STROKE.idle : STROKE.system}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={reveal ? 1 : beat.packetToGateway || beat.gatewayActive ? 1 : 0.2}
      />
      {reveal && lit("processorGateway") > 0 ? (
        <path
          d={revealedPath(gatewayPath, lit("processorGateway"))}
          fill="none"
          stroke={c.ice}
          strokeWidth={STROKE.system}
          strokeLinecap="round"
        />
      ) : null}
      <Pad x={producer.x + producer.w} y={flowY} tone="caller" />
      <Pad x={queueInX} y={queue!.y} tone="caller" />
      <Pad x={queueOutX} y={queue!.y} tone="idle" />
      <Pad x={consumer.x + consumer.w / 2} y={consumer.y + consumer.h} tone="idle" />
      <Pad x={consumer.x + consumer.w} y={flowY} tone="idle" />
      <Pad x={pattern.x} y={flowY} tone={patternPad} />
      <Pad x={pattern.x + pattern.w} y={flowY} tone={patternPad} />
      <Pad x={processor.x} y={flowY} tone="idle" />
      <Pad x={processor.x + processor.w} y={flowY} tone="idle" />
      <Pad x={gateway.x} y={gateway.y + gateway.h / 2} tone={(live ? live.gatewayStatus === "ok" : beat.gatewayActive) ? "ok" : "idle"} />
      {packet !== undefined ? (
        packet && <circle cx={packet.x} cy={packet.y} r="5" fill={c.brand} />
      ) : packetT === undefined ? (
        <>
          {beat.packetIn && <circle cx={(consumer.x + consumer.w + pattern.x) / 2} cy={flowY} r="5" fill={c.brand} />}
          {beat.packetToGateway && <circle cx={(processor.x + processor.w + gateway.x) / 2} cy={flowY} r="5" fill={c.brand} />}
        </>
      ) : (
        (() => {
          const inbound = [
            { x: producer.x + producer.w, y: flowY },
            { x: queueInX, y: flowY },
            { x: queueInX, y: queue!.y },
            { x: queueOutX, y: queue!.y },
            { x: queueOutX, y: consumer.y + consumer.h },
            { x: consumer.x + consumer.w, y: flowY },
            { x: pattern.x, y: flowY },
          ];
          const outbound = [
            { x: pattern.x + pattern.w, y: flowY },
            { x: processor.x, y: flowY },
            { x: processor.x + processor.w, y: flowY },
            { x: gateway.x - 20, y: flowY },
            { x: gateway.x - 20, y: gateway.y + gateway.h / 2 },
            { x: gateway.x, y: gateway.y + gateway.h / 2 },
          ];
          const at = pointOnPath(beat.packetToGateway ? outbound : inbound, packetT);
          return <circle cx={at.x} cy={at.y} r="5" fill={c.brand} />;
        })()
      )}

      <StatusAndLegend
        layers={layers}
        left={beat.statusLeft}
        center={beat.statusCenter}
        centerColor={toneColor(beat.statusTone, c)}
        centerFontSize={live ? (beat.statusLarge ? 30 : 14) : undefined}
        extraLegend={
          <>
            <rect x="456" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.blocked} strokeWidth="1.5" />
            <text x="468" y="4" fill={c.muted} fontSize="9">
              duplicate
            </text>
          </>
        }
      />
    </BoardShell>
  );
};
