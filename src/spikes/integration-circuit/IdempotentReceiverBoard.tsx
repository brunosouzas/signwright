/**
 * Integration Circuit — Idempotent Receiver Gate 0 board.
 * Layers: Ingress · Application · Systems · Messaging (queue is part of the story).
 */
import React from "react";
import { mono, sans } from "../../brand/fonts";
import { BoardShell, LayerZones, Pad, StatusAndLegend } from "./BoardChrome";
import { appFrame, boardLayers, type IdempotentBeat } from "./layout";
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

export const IdempotentReceiverBoard: React.FC<IdempotentReceiverBoardProps> = ({
  beat = DEFAULT_BEAT,
  layout = "video",
}) => {
  const c = COLORS;
  const layers = boardLayers(true);
  const app = appFrame(layers.application, 0, 1);
  const msg = layers.messaging!;
  const patternStroke = beat.keyCheckTone === "warn" ? c.warn : c.brand;
  const gatewayStroke = beat.gatewayActive ? c.ok : c.border;
  const flowY = 158;
  const pattern = { x: 292, y: 88, w: 308, h: 180 };
  const producer = { x: 46, y: 134, w: 96, h: 48 };
  const consumer = { x: 192, y: 136, w: 74, h: 44 };
  const processor = { x: 628, y: 136, w: 80, h: 44 };
  const gateway = { x: 818, y: 96, w: 94, h: 52 };
  const queue = { x: 120, y: 350, w: 200, h: 38 };
  const topic = { x: 360, y: 350, w: 200, h: 38 };
  const dlq = { x: 600, y: 350, w: 200, h: 38 };
  const queueMidY = queue.y + queue.h / 2;

  return (
    <BoardShell gridId="ic-idem-grid" layout={layout}>
      <LayerZones layers={layers} />

      <rect x={producer.x} y={producer.y} width={producer.w} height={producer.h} rx="7" fill={c.cardIdle} stroke={c.caller} strokeWidth="1.6" />
      <text x={producer.x + producer.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
        Payment
      </text>
      <text x={producer.x + producer.w / 2} y={flowY + 12} textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
        Producer
      </text>

      <rect x={app.x} y={app.y} width={app.w} height={app.h} rx="12" fill={c.cardIdle} stroke={c.brand} strokeWidth="1.8" />
      <text x={app.x + 14} y={app.y + 18} fill={c.text} fontSize="13" fontWeight="700" style={{ fontFamily: mono }}>
        PAYMENT SERVICE
      </text>
      <text x={app.x + 14} y={app.y + 32} fill={c.muted} fontSize="10" style={{ fontFamily: mono }}>
        application
      </text>

      <rect x={consumer.x} y={consumer.y} width={consumer.w} height={consumer.h} rx="7" fill={c.board} stroke={c.caller} strokeWidth="1.5" />
      <text x={consumer.x + consumer.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="10">
        MQ
      </text>
      <text x={consumer.x + consumer.w / 2} y={flowY + 12} textAnchor="middle" fill={c.text} fontSize="10">
        Consumer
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
      <text x={pattern.x + pattern.w / 2} y={pattern.y + 18} textAnchor="middle" fill={c.text} fontSize="12" fontWeight="700">
        Idempotent Receiver
      </text>

      <rect x={pattern.x + 16} y={pattern.y + 28} width="128" height="40" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={pattern.x + 80} y={pattern.y + 44} textAnchor="middle" fill={c.muted} fontSize="9">
        MESSAGE KEY
      </text>
      <text x={pattern.x + 80} y={pattern.y + 60} textAnchor="middle" fill={c.brand} fontSize="12" fontWeight="700">
        {beat.messageKey}
      </text>

      <rect x={pattern.x + 160} y={pattern.y + 28} width="132" height="40" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={pattern.x + 226} y={pattern.y + 44} textAnchor="middle" fill={c.muted} fontSize="9">
        KEY CHECK
      </text>
      <text
        x={pattern.x + 226}
        y={pattern.y + 60}
        textAnchor="middle"
        fill={toneColor(beat.keyCheckTone, c)}
        fontSize="12"
        fontWeight="700"
      >
        {beat.keyCheck}
      </text>
      <path d={`M ${pattern.x + 144} ${pattern.y + 48} H ${pattern.x + 160}`} stroke={c.ice} strokeWidth="2" />

      <path
        d={`M ${pattern.x + 226} ${pattern.y + 68} V ${pattern.y + 82} H ${pattern.x + 154} V ${pattern.y + 94}`}
        stroke={c.muted}
        fill="none"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      <rect x={pattern.x + 36} y={pattern.y + 94} width="236" height="68" rx="4" fill={c.cardIdle} stroke={c.chipBorder} strokeWidth="1.4" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const px = pattern.x + 54 + i * 26;
        return (
          <React.Fragment key={i}>
            <rect x={px - 2} y={pattern.y + 88} width="4" height="6" rx="1" fill={c.traceIdle} />
            <rect x={px - 2} y={pattern.y + 162} width="4" height="6" rx="1" fill={c.traceIdle} />
          </React.Fragment>
        );
      })}
      <text x={pattern.x + 154} y={pattern.y + 118} textAnchor="middle" fill={c.muted} fontSize="9" style={{ fontFamily: mono }}>
        OBJECT STORE
      </text>
      <text
        x={pattern.x + 154}
        y={pattern.y + 142}
        textAnchor="middle"
        fill={beat.storeFilled ? c.ok : c.muted}
        fontSize="13"
        fontWeight="700"
      >
        {beat.storeLabel}
      </text>

      <rect
        x={processor.x}
        y={processor.y}
        width={processor.w}
        height={processor.h}
        rx="7"
        fill={c.board}
        stroke={beat.gatewayActive ? c.chipBorder : c.border}
        strokeWidth="1.4"
      />
      <text x={processor.x + processor.w / 2} y={flowY - 4} textAnchor="middle" fill={c.text} fontSize="10">
        Payment
      </text>
      <text x={processor.x + processor.w / 2} y={flowY + 12} textAnchor="middle" fill={c.text} fontSize="10">
        Processor
      </text>

      <rect x={gateway.x} y={gateway.y} width={gateway.w} height={gateway.h} rx="7" fill={c.cardIdle} stroke={gatewayStroke} strokeWidth="1.6" />
      <text x={gateway.x + gateway.w / 2} y={gateway.y + 22} textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
        Payment
      </text>
      <text x={gateway.x + gateway.w / 2} y={gateway.y + 38} textAnchor="middle" fill={c.text} fontSize="11" fontWeight="600">
        Gateway
      </text>
      <text x={gateway.x + gateway.w / 2} y="176" textAnchor="middle" fill={c.muted} fontSize="8">
        TOTAL CHARGED
      </text>
      <text x={gateway.x + gateway.w / 2} y="200" textAnchor="middle" fill={c.ok} fontSize="20" fontWeight="800" style={{ fontFamily: sans }}>
        {beat.charged}
      </text>
      <text x={gateway.x + gateway.w / 2} y="216" textAnchor="middle" fill={c.muted} fontSize="8">
        {beat.transactions}
      </text>

      <rect
        x={queue.x}
        y={queue.y}
        width={queue.w}
        height={queue.h}
        rx="5"
        fill={c.cardIdle}
        stroke={beat.queueTag ? c.chipBorder : c.border}
        strokeWidth="1.3"
      />
      <text x={queue.x + 14} y={queueMidY + 4} fill={c.text} fontSize="12">
        Work Queue
      </text>
      {beat.queueTag && (
        <g>
          <rect x={queue.x + 128} y={queue.y + 10} width="56" height="18" rx="3" fill={c.board} stroke={c.brand} strokeWidth="1" />
          <text x={queue.x + 156} y={queue.y + 23} textAnchor="middle" fill={c.brand} fontSize="9" fontWeight="700">
            {beat.messageKey}
          </text>
        </g>
      )}
      <rect x={topic.x} y={topic.y} width={topic.w} height={topic.h} rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={topic.x + topic.w / 2} y={queueMidY + 4} textAnchor="middle" fill={c.muted} fontSize="12">
        Event Topic
      </text>
      <rect x={dlq.x} y={dlq.y} width={dlq.w} height={dlq.h} rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x={dlq.x + dlq.w / 2} y={queueMidY + 4} textAnchor="middle" fill={c.muted} fontSize="12">
        Dead Letter Queue
      </text>

      <path
        d={`M ${producer.x + producer.w / 2} ${producer.y + producer.h} V ${queueMidY} H ${queue.x}`}
        fill="none"
        stroke={c.caller}
        strokeWidth={STROKE.ingress}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={`M ${queue.x + 100} ${queue.y} V 196 L ${consumer.x + consumer.w / 2} ${consumer.y + consumer.h}`}
        fill="none"
        stroke={c.caller}
        strokeWidth={STROKE.ingress}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d={`M ${consumer.x + consumer.w} ${flowY} H ${pattern.x}`} stroke={c.ice} strokeWidth={STROKE.system} strokeLinecap="round" />
      <path
        d={`M ${pattern.x + pattern.w} ${flowY} H ${processor.x}`}
        stroke={c.ice}
        strokeWidth={STROKE.system}
        strokeLinecap="round"
        opacity={beat.packetToGateway || beat.gatewayActive ? 1 : 0.25}
      />
      <path
        d={`M ${processor.x + processor.w} ${flowY} H ${gateway.x} L ${gateway.x + 8} ${gateway.y + gateway.h / 2}`}
        fill="none"
        stroke={c.ice}
        strokeWidth={STROKE.system}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={beat.packetToGateway || beat.gatewayActive ? 1 : 0.2}
      />
      <Pad x={producer.x + producer.w / 2} y={producer.y + producer.h} tone="caller" />
      <Pad x={queue.x} y={queueMidY} tone="caller" />
      <Pad x={queue.x + 100} y={queue.y} tone="caller" />
      <Pad x={consumer.x + consumer.w / 2} y={consumer.y + consumer.h} tone="caller" />
      <Pad x={consumer.x + consumer.w} y={flowY} tone="idle" />
      <Pad x={pattern.x} y={flowY} tone="idle" />
      <Pad x={pattern.x + pattern.w} y={flowY} tone="idle" />
      <Pad x={processor.x} y={flowY} tone="idle" />
      <Pad x={processor.x + processor.w} y={flowY} tone="idle" />
      <Pad x={gateway.x} y={gateway.y + gateway.h / 2} tone={beat.gatewayActive ? "ok" : "idle"} />
      {beat.packetIn && <circle cx={(consumer.x + consumer.w + pattern.x) / 2} cy={flowY} r="5" fill={c.brand} />}
      {beat.packetToGateway && <circle cx={(processor.x + processor.w + gateway.x) / 2} cy={flowY} r="5" fill={c.brand} />}

      <StatusAndLegend
        layers={layers}
        left={beat.statusLeft}
        center={beat.statusCenter}
        centerColor={toneColor(beat.statusTone, c)}
        extraLegend={
          <>
            <rect x="214" y="-4" width="7" height="7" rx="1" fill="none" stroke={c.warn} strokeWidth="1.5" />
            <text x="226" y="4" fill={c.muted} fontSize="9">
              duplicate
            </text>
          </>
        }
      />
    </BoardShell>
  );
};
