/**
 * Sizing still: all four layers together, two applications in the Application layer.
 * Uses the same piece sizes as the Gate 0 boards, in the compact slot height.
 */
import React from "react";
import { mono } from "../../brand/fonts";
import { BoardShell, LayerZones, Pad, StatusAndLegend } from "./BoardChrome";
import { appFrame, boardLayers } from "./layout";
import { appRow, edgeCard, messagingCards } from "./pieces";
import { COLORS, STROKE } from "./tokens";

export const SizingBoard: React.FC<{ layout?: "video" | "home" }> = ({ layout = "video" }) => {
  const c = COLORS;
  const layers = boardLayers(true);
  const apps = [appFrame(layers.application, 0, 2), appFrame(layers.application, 1, 2)];
  const msg = layers.messaging!;
  const queues = messagingCards(msg);
  const titles = ["ORDER SERVICE", "PAYMENT SERVICE"] as const;
  const entries = ["Order API", "MQ Consumer"] as const;
  const patterns = ["Circuit Breaker", "Idempotent Receiver"] as const;
  const exits = ["HTTP", "Processor"] as const;
  const ingress = ["Client", "Producer"] as const;
  const systems = ["ERP", "Gateway"] as const;

  return (
    <BoardShell gridId="ic-size-grid" layout={layout}>
      <LayerZones layers={layers} />

      {apps.map((app, i) => {
        const row = appRow(app, 1, 1, true);
        const flowY = row.flowY;
        const entry = row.beforeCards[0]!;
        const pattern = row.pattern;
        const exit = row.afterCards[0]!;
        const inCard = edgeCard(layers.ingress, flowY);
        const sysCard = edgeCard(layers.systems, flowY);
        return (
          <g key={titles[i]}>
            <rect x={inCard.x} y={inCard.y} width={inCard.w} height={inCard.h} rx="6" fill={c.cardIdle} stroke={c.caller} strokeWidth="1.5" />
            <text x={inCard.x + inCard.w / 2} y={flowY + 4} textAnchor="middle" fill={c.text} fontSize="10" fontWeight="600">
              {ingress[i]}
            </text>

            <rect x={app.x} y={app.y} width={app.w} height={app.h} rx="10" fill={c.cardIdle} stroke={c.brand} strokeWidth="1.6" />
            <text x={app.x + 10} y={app.y + 14} fill={c.text} fontSize="10" fontWeight="700" style={{ fontFamily: mono }}>
              {titles[i]}
            </text>

            <rect x={entry.x} y={entry.y} width={entry.w} height={entry.h} rx="5" fill={c.board} stroke={c.caller} strokeWidth="1.3" />
            <text x={entry.x + entry.w / 2} y={flowY + 4} textAnchor="middle" fill={c.text} fontSize="9">
              {entries[i]}
            </text>

            <rect x={pattern.x} y={pattern.y} width={pattern.w} height={pattern.h} rx="7" fill={c.chipBg} stroke={c.brand} strokeWidth="1.5" />
            <text x={pattern.x + pattern.w / 2} y={pattern.y + 16} textAnchor="middle" fill={c.text} fontSize="10" fontWeight="700">
              {patterns[i]}
            </text>
            <rect x={pattern.x + 12} y={pattern.y + pattern.h - 22} width="70" height="16" rx="3" fill={c.cardIdle} stroke={c.border} strokeWidth="1" />
            <rect x={pattern.x + 96} y={pattern.y + pattern.h - 22} width="90" height="16" rx="3" fill={c.cardIdle} stroke={c.border} strokeWidth="1" />
            <rect x={pattern.x + 200} y={pattern.y + pattern.h - 22} width="86" height="16" rx="3" fill={c.cardIdle} stroke={c.border} strokeWidth="1" />

            <rect x={exit.x} y={exit.y} width={exit.w} height={exit.h} rx="5" fill={c.board} stroke={c.chipBorder} strokeWidth="1.3" />
            <text x={exit.x + exit.w / 2} y={flowY + 4} textAnchor="middle" fill={c.text} fontSize="9">
              {exits[i]}
            </text>

            <rect x={sysCard.x} y={sysCard.y} width={sysCard.w} height={sysCard.h} rx="6" fill={c.cardIdle} stroke={c.ok} strokeWidth="1.5" />
            <text x={sysCard.x + sysCard.w / 2} y={flowY + 4} textAnchor="middle" fill={c.text} fontSize="10" fontWeight="600">
              {systems[i]}
            </text>

            <path d={`M ${inCard.x + inCard.w} ${flowY} H ${entry.x}`} stroke={c.caller} strokeWidth={STROKE.ingress} />
            <path d={`M ${entry.x + entry.w} ${flowY} H ${pattern.x}`} stroke={c.ice} strokeWidth="2" />
            <path d={`M ${pattern.x + pattern.w} ${flowY} H ${exit.x}`} stroke={c.ice} strokeWidth="2" />
            <path d={`M ${exit.x + exit.w} ${flowY} H ${sysCard.x}`} stroke={c.ice} strokeWidth="2" />
            <Pad x={inCard.x + inCard.w} y={flowY} tone="caller" />
            <Pad x={entry.x} y={flowY} tone="caller" />
            <Pad x={entry.x + entry.w} y={flowY} tone="idle" />
            <Pad x={pattern.x} y={flowY} tone="idle" />
            <Pad x={pattern.x + pattern.w} y={flowY} tone="idle" />
            <Pad x={exit.x} y={flowY} tone="idle" />
            <Pad x={exit.x + exit.w} y={flowY} tone="idle" />
            <Pad x={sysCard.x} y={flowY} tone="ok" />
          </g>
        );
      })}

      {queues.map((card, i) => (
        <g key={card.x}>
          <rect
            x={card.x}
            y={card.y}
            width={card.w}
            height={card.h}
            rx="5"
            fill={c.cardIdle}
            stroke={i === 0 ? c.chipBorder : c.border}
            strokeWidth="1.3"
          />
          <text x={card.x + card.w / 2} y={card.y + 22} textAnchor="middle" fill={i === 0 ? c.text : c.muted} fontSize="12">
            {i === 0 ? "Work Queue" : i === 1 ? "Event Topic" : "Dead Letter Queue"}
          </text>
        </g>
      ))}
      <path
        d={`M ${appRow(apps[1]!, 1, 1, true).beforeCards[0]!.x + 40} ${appRow(apps[1]!, 1, 1, true).flowY + 16} V ${queues[0]!.y} `}
        fill="none"
        stroke={c.caller}
        strokeWidth={STROKE.ingress}
      />
      <Pad x={queues[0]!.x + queues[0]!.w / 2} y={queues[0]!.y} tone="caller" />

      <StatusAndLegend layers={layers} left="SIZING" center="ALL LAYERS · TWO APPLICATIONS" centerColor={c.muted} />
    </BoardShell>
  );
};
