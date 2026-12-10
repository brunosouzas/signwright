/**
 * Sizing still: all four layers together, two applications in the Application layer.
 * Used to judge piece sizes when Ingress, Application, Systems and Messaging share the board.
 */
import React from "react";
import { mono } from "../../brand/fonts";
import { BoardShell, LayerZones, Pad, StatusAndLegend } from "./BoardChrome";
import { appFrame, boardLayers } from "./layout";
import { COLORS, STROKE } from "./tokens";

export const SizingBoard: React.FC<{ layout?: "video" | "home" }> = ({ layout = "video" }) => {
  const c = COLORS;
  const layers = boardLayers(true);
  const apps = [appFrame(layers.application, 0, 2), appFrame(layers.application, 1, 2)];
  const msg = layers.messaging!;
  const titles = ["ORDER SERVICE", "PAYMENT SERVICE"] as const;
  const entries = ["Order API", "MQ Consumer"] as const;
  const patterns = ["Circuit Breaker", "Idempotent Receiver"] as const;
  const exits = ["HTTP", "Processor"] as const;
  const ingress = [
    { label: "Client", sub: "REQUEST" },
    { label: "Producer", sub: "PAYMENT" },
  ];
  const systems = [
    { label: "ERP", sub: "AVAILABLE" },
    { label: "Gateway", sub: "PAYMENT" },
  ];

  return (
    <BoardShell gridId="ic-size-grid" layout={layout}>
      <LayerZones layers={layers} />

      {apps.map((app, i) => {
        const flowY = app.y + app.h / 2 + 6;
        const entry = { x: app.x + 10, y: flowY - 16, w: 78, h: 32 };
        const pattern = { x: app.x + 118, y: app.y + 34, w: 300, h: app.h - 42 };
        const exit = { x: app.x + 446, y: flowY - 16, w: 78, h: 32 };
        const inCard = { x: 46, y: flowY - 16, w: 96, h: 32 };
        const sysCard = { x: 818, y: flowY - 16, w: 94, h: 32 };
        return (
          <g key={titles[i]}>
            <rect x={inCard.x} y={inCard.y} width={inCard.w} height={inCard.h} rx="6" fill={c.cardIdle} stroke={c.caller} strokeWidth="1.5" />
            <text x={inCard.x + inCard.w / 2} y={flowY + 4} textAnchor="middle" fill={c.text} fontSize="10" fontWeight="600">
              {ingress[i]!.label}
            </text>

            <rect x={app.x} y={app.y} width={app.w} height={app.h} rx="10" fill={c.cardIdle} stroke={c.brand} strokeWidth="1.6" />
            <text x={app.x + 10} y={app.y + 14} fill={c.text} fontSize="10" fontWeight="700" style={{ fontFamily: mono }}>
              {titles[i]}
            </text>
            <text x={app.x + 108} y={app.y + 14} fill={c.muted} fontSize="9" style={{ fontFamily: mono }}>
              application
            </text>

            <rect x={entry.x} y={entry.y} width={entry.w} height={entry.h} rx="5" fill={c.board} stroke={c.caller} strokeWidth="1.3" />
            <text x={entry.x + entry.w / 2} y={flowY + 4} textAnchor="middle" fill={c.text} fontSize="9">
              {entries[i]}
            </text>

            <rect x={pattern.x} y={pattern.y} width={pattern.w} height={pattern.h} rx="7" fill={c.chipBg} stroke={c.brand} strokeWidth="1.5" />
            <text x={pattern.x + pattern.w / 2} y={pattern.y + 13} textAnchor="middle" fill={c.text} fontSize="10" fontWeight="700">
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
              {systems[i]!.label}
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

      <rect x="120" y={msg.y + 42} width="200" height="36" rx="5" fill={c.cardIdle} stroke={c.chipBorder} strokeWidth="1.3" />
      <text x="220" y={msg.y + 64} textAnchor="middle" fill={c.text} fontSize="12">
        Work Queue
      </text>
      <rect x="360" y={msg.y + 42} width="200" height="36" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x="460" y={msg.y + 64} textAnchor="middle" fill={c.muted} fontSize="12">
        Event Topic
      </text>
      <rect x="600" y={msg.y + 42} width="200" height="36" rx="5" fill={c.cardIdle} stroke={c.border} strokeWidth="1.2" />
      <text x="700" y={msg.y + 64} textAnchor="middle" fill={c.muted} fontSize="12">
        Dead Letter Queue
      </text>
      <path d="M 229 200 V 368 H 220" fill="none" stroke={c.caller} strokeWidth={STROKE.ingress} strokeLinejoin="round" />
      <Pad x={220} y={msg.y + 42} tone="caller" />

      <StatusAndLegend
        layers={layers}
        left="SIZING"
        center="ALL LAYERS · TWO APPLICATIONS"
        centerColor={c.muted}
      />
    </BoardShell>
  );
};
