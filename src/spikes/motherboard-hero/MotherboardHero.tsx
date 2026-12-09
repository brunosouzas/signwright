/**
 * Remotion MotherboardHero — Ingress · Integration Engine · Messaging · Systems.
 * Five-scene loop. Colours from tokens; type Source Sans 3 / Source Code Pro (ADR 0008).
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { evolvePath } from "@remotion/paths";
import { mono, sans } from "../../brand/fonts";
import { COLORS, ENGINE_BOX, INGRESS, MESSAGING, STROKE, SYSTEMS, type Lane, type SceneId } from "./routes";
import { padStroke, sceneAt, sceneAtId, type PadTone } from "./motion";

/** Composition framing — board art stays 960×500; the frame aspect changes. */
export type MotherboardLayout = "video" | "home";

export type MotherboardHeroProps = {
  theme?: "board" | "paper";
  /** When set, loops only that pattern; omit for the full five-scene reel. */
  sceneId?: SceneId;
  /**
   * `video` — 16:9 (1920×1080), more vertical margin around the board.
   * `home` — wider strip (1920×900), board fills more of the frame for the site loop.
   */
  layout?: MotherboardLayout;
};

function borderOf(tone: PadTone): string {
  return tone === "idle" ? COLORS.border : padStroke(tone);
}

function Trace({ lane, progress, tone }: { lane: Lane; progress: number; tone: "idle" | "caller" | "ice" }) {
  if (progress <= 0 || tone === "idle") return null;
  // Ingress = caller; system + messaging = ice (same colour both ways).
  // No SVG filter here: objectBoundingBox filters vanish on pure vertical/horizontal paths (zero bbox axis).
  const isIngress = lane.group === "ingress";
  const isMsg = lane.group === "messaging";
  const stroke = isIngress ? COLORS.caller : COLORS.ice;
  const width = isIngress ? STROKE.ingress : isMsg ? STROKE.messaging : STROKE.system;
  const dash = evolvePath(Math.min(1, Math.max(0, progress)), lane.path);
  return (
    <path
      d={lane.path}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash.strokeDasharray}
      strokeDashoffset={dash.strokeDashoffset}
    />
  );
}

function Pad({ x, y, tone }: { x: number; y: number; tone: PadTone }) {
  return (
    <rect
      x={x - 5}
      y={y - 5}
      width="10"
      height="10"
      rx="2"
      fill={COLORS.board}
      stroke={padStroke(tone)}
      strokeWidth="2"
    />
  );
}

function Card({
  lane,
  border,
  status,
  padCard,
  statusColor,
}: {
  lane: Lane;
  border: PadTone;
  status: string | null;
  padCard: PadTone;
  statusColor: string;
}) {
  const c = COLORS;
  const active = border !== "idle";
  const midY = lane.y + lane.h / 2;
  const isMsg = lane.group === "messaging";

  return (
    <g>
      <rect
        x={lane.x}
        y={lane.y}
        width={lane.w}
        height={lane.h}
        rx="7"
        fill={active ? c.cardActive : c.cardIdle}
        stroke={borderOf(border)}
        strokeWidth={active ? 1.75 : 1.2}
      />
      <text
        x={lane.x + 16}
        y={status ? midY - 6 : midY + 4}
        fill={active ? c.text : c.muted}
        fontSize={isMsg ? "12" : "13"}
        fontWeight={active ? "700" : "500"}
      >
        {lane.label}
      </text>
      {status && (
        <text
          x={isMsg ? lane.x + 16 : lane.x + lane.w - 12}
          y={midY + 12}
          textAnchor={isMsg ? "start" : "end"}
          fill={statusColor}
          fontSize="10"
          fontWeight="600"
        >
          {status}
        </text>
      )}
      {/* Card-side pad only — engine pads are drawn on top of the chip. */}
      <Pad x={lane.pinCard.x} y={lane.pinCard.y} tone={padCard} />
    </g>
  );
}

export const MotherboardHero: React.FC<MotherboardHeroProps> = ({
  theme = "board",
  sceneId,
  layout = "video",
}) => {
  const frame = useCurrentFrame();
  const m = sceneId ? sceneAtId(sceneId, frame) : sceneAt(frame);
  const c = COLORS;
  // Composition size sets the frame; padding gives video more air around the board.
  const pad = layout === "video" ? "3.5%" : "1.5%";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme === "board" ? c.pageBoard : c.pagePaper,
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
          <pattern id="pcb-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke={c.grid} strokeOpacity="0.45" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x="8" y="8" width="944" height="484" rx="16" fill={c.board} stroke={c.border} strokeWidth="2" />
        <rect x="8" y="8" width="944" height="484" rx="16" fill="url(#pcb-grid)" />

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

        {/* Zones */}
        <rect x="36" y="44" width="248" height="250" rx="10" stroke={c.zoneBorder} strokeWidth="1.2" />
        <text x="54" y="68" fill={c.text} fontSize="12" fontWeight="700" letterSpacing="1">
          INGRESS
        </text>
        <text x="54" y="84" fill={c.muted} fontSize="10.5">
          how integration begins
        </text>

        <rect x="306" y="44" width="348" height="250" rx="10" stroke={c.zoneBorder} strokeWidth="1.2" />
        <text x="480" y="68" textAnchor="middle" fill={c.text} fontSize="12" fontWeight="700" letterSpacing="1">
          INTEGRATION ENGINE
        </text>
        <text x="480" y="84" textAnchor="middle" fill={c.muted} fontSize="10.5">
          how integration works
        </text>

        <rect x="676" y="44" width="248" height="250" rx="10" stroke={c.zoneBorder} strokeWidth="1.2" />
        <text x="694" y="68" fill={c.text} fontSize="12" fontWeight="700" letterSpacing="1">
          SYSTEMS
        </text>
        <text x="694" y="84" fill={c.muted} fontSize="10.5">
          where business happens
        </text>

        <rect x="36" y="310" width="888" height="112" rx="10" stroke={c.zoneBorder} strokeWidth="1.2" />

        {/* Idle traces (under everything) */}
        {[...INGRESS, ...SYSTEMS, ...MESSAGING].map((lane) => (
          <path key={`idle-${lane.id}`} d={lane.path} stroke={c.traceIdle} strokeWidth={STROKE.idle} strokeLinecap="round" />
        ))}

        {/* Messaging title in the header band (above path elbows at y=358) */}
        <text x="54" y="332" fill={c.text} fontSize="12" fontWeight="700" letterSpacing="1">
          MESSAGING
        </text>
        <text x="54" y="348" fill={c.muted} fontSize="10.5">
          how systems communicate
        </text>

        {/* Cards (card-side pads only) */}
        {[...INGRESS, ...SYSTEMS, ...MESSAGING].map((lane) => {
          const st = m.nodes[lane.id]!;
          const statusColor = st.border === "err" ? c.err : st.border === "warn" ? c.warn : c.ok;
          return (
            <Card
              key={lane.id}
              lane={lane}
              border={st.border}
              status={st.status}
              padCard={st.padCard}
              statusColor={statusColor}
            />
          );
        })}

        {/* Engine chip */}
        <rect x="370" y="100" width="220" height="170" rx="16" stroke={c.zoneBorder} strokeDasharray="4 4" strokeWidth="1.2" />
        {[404, 430, 456, 482, 508, 534].map((px) => (
          <React.Fragment key={px}>
            <rect x={px - 3} y="98" width="6" height="8" rx="1" fill={c.traceIdle} />
            <rect x={px - 3} y={ENGINE_BOX.y + ENGINE_BOX.h + 2} width="6" height="8" rx="1" fill={c.traceIdle} />
          </React.Fragment>
        ))}
        <rect
          x={ENGINE_BOX.x}
          y={ENGINE_BOX.y}
          width={ENGINE_BOX.w}
          height={ENGINE_BOX.h}
          rx="12"
          fill={c.chipBg}
          stroke={m.chipBusy ? c.brand : c.chipBorder}
          strokeWidth={m.chipBusy ? 2.5 : 2}
        />
        <rect x="390" y="120" width="180" height="130" rx="8" stroke="#262C29" strokeWidth="1" />
        <circle cx="480" cy="148" r="6" fill={m.chipBusy ? c.brand : c.traceIdle} />
        <text
          x="480"
          y="180"
          textAnchor="middle"
          fill={c.text}
          fontSize="16"
          fontWeight="800"
          style={{ fontFamily: sans }}
        >
          Integration Engine
        </text>
        <text x="480" y="202" textAnchor="middle" fill={c.muted} fontSize="10.5" style={{ fontFamily: mono }}>
          {m.chipCaption}
        </text>
        <text
          x="480"
          y="228"
          textAnchor="middle"
          fill={m.chipBusy ? c.brand : c.muted}
          fontSize="10"
          fontWeight="600"
          style={{ fontFamily: sans }}
        >
          {m.scene.title}
        </text>

        {/* Engine-edge pads (on top of chip so they seat on the path ends) */}
        {[...INGRESS, ...SYSTEMS, ...MESSAGING].map((lane) => (
          <Pad key={`eng-${lane.id}`} x={lane.pinEngine.x} y={lane.pinEngine.y} tone={m.nodes[lane.id]!.padEngine} />
        ))}

        {/* Active traces on top of idle so caller/ice always read */}
        {[...INGRESS, ...SYSTEMS, ...MESSAGING].map((lane) => {
          const st = m.nodes[lane.id]!;
          return <Trace key={`t-${lane.id}`} lane={lane} progress={st.traceProgress} tone={st.trace} />;
        })}

        {/* Packets */}
        {m.balls.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="6" fill={c.brand} />
        ))}

        {/* Footer legend. Brand mark on the right. */}
        <g transform="translate(480, 444)" style={{ fontFamily: mono }}>
          <g transform="translate(-250, 0)">
            <line x1="0" y1="0" x2="16" y2="0" stroke={c.caller} strokeWidth="2.5" />
            <text x="22" y="4" fill={c.muted} fontSize="10">
              ingress
            </text>
            <line x1="72" y1="0" x2="92" y2="0" stroke={c.ice} strokeWidth="4" />
            <text x="98" y="4" fill={c.muted} fontSize="10">
              flow
            </text>
            <circle cx="148" cy="0" r="4" fill={c.brand} />
            <text x="158" y="4" fill={c.muted} fontSize="10">
              message
            </text>
            <rect x="220" y="-4" width="8" height="8" rx="1" fill="none" stroke={c.ok} strokeWidth="2" />
            <text x="234" y="4" fill={c.muted} fontSize="10">
              success
            </text>
            <rect x="290" y="-4" width="8" height="8" rx="1" fill="none" stroke={c.warn} strokeWidth="2" />
            <text x="304" y="4" fill={c.muted} fontSize="10">
              retry
            </text>
            <rect x="350" y="-4" width="8" height="8" rx="1" fill="none" stroke={c.err} strokeWidth="2" />
            <text x="364" y="4" fill={c.muted} fontSize="10">
              failure
            </text>
          </g>
        </g>
        {/* Brand mark: orange square + ink b */}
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
