/**
 * The home loop on the Integration Circuit board. Drawing rules are the scenes' own:
 * idle until the packet arrives, ingress thin and flow thick, lit traces stay lit.
 */
import React from "react";
import { useCurrentFrame } from "remotion";
import { mono, sans } from "../../brand/fonts";
import { BoardShell, Pad, StatusAndLegend, Zone, baseLegend } from "./BoardChrome";
import { ENGINE, HOME_LANES, HOME_LAYERS, HOME_SCENE, type HomeFrame, type HomeLane, type HomeTone } from "./homeLoop";
import { frameOf } from "./sceneMotion";
import { revealedPath } from "./traces";
import { COLORS, STROKE } from "./tokens";

const c = COLORS;

export const HOME_FRAMES = HOME_SCENE.length;

function toneStroke(tone: HomeTone, layer: string): string {
  switch (tone) {
    case "caller":
      return c.caller;
    case "live":
      return layer;
    case "ok":
      return c.ok;
    case "warn":
      return c.warn;
    case "err":
      return c.err;
    default:
      return c.border;
  }
}

function padTone(tone: HomeTone): "idle" | "caller" | "ok" | "warn" | "err" {
  return tone === "live" ? "idle" : tone;
}

function layerColor(lane: HomeLane): string {
  return lane.group === "ingress" ? c.ingress : lane.group === "system" ? c.system : c.messaging;
}

function Card({ lane, state }: { lane: HomeLane; state: HomeFrame["live"][keyof HomeFrame["live"]] & object }) {
  const { card } = lane;
  const tone = state.tone;
  const active = tone !== "idle";
  const stroke = toneStroke(tone, layerColor(lane));
  const msg = lane.group === "messaging";
  const statusColor = tone === "caller" ? c.caller : stroke;
  return (
    <g>
      <rect x={card.x} y={card.y} width={card.w} height={card.h} rx="7" fill={c.cardIdle} stroke={stroke} strokeWidth={active ? 1.6 : 1.2} />
      <text
        x={card.x + (msg ? 14 : card.w / 2)}
        y={card.y + (state.status ? (msg ? card.h / 2 + 4 : 19) : card.h / 2 + 4)}
        textAnchor={msg ? "start" : "middle"}
        fill={active ? c.text : c.muted}
        fontSize={msg ? 11 : 10}
        fontWeight={active ? "700" : undefined}
        style={{ fontFamily: mono }}
      >
        {lane.label}
      </text>
      {state.status ? (
        <text
          x={msg ? card.x + card.w - 12 : card.x + card.w / 2}
          y={msg ? card.y + card.h / 2 + 4 : card.y + 34}
          textAnchor={msg ? "end" : "middle"}
          fill={statusColor}
          fontSize="8"
          fontWeight="700"
          style={{ fontFamily: mono }}
        >
          {state.status}
        </text>
      ) : null}
    </g>
  );
}

export const HomeLoopBoard: React.FC<{ state: HomeFrame }> = ({ state }) => {
  const { beat, live, traces } = state;
  const layers = HOME_LAYERS;
  const captionColor = beat.captionTone === "ok" ? c.ok : beat.captionTone === "err" ? c.err : c.muted;
  return (
    <BoardShell gridId="ic-home-grid" layout="home">
      <Zone box={layers.ingress} title="INGRESS" subtitle="how integration begins" />
      <Zone box={layers.application} title="INTEGRATION ENGINE" subtitle="how integration works" />
      <Zone box={layers.systems} title="SYSTEMS" subtitle="where business happens" />
      <Zone box={layers.messaging!} title="MESSAGING" subtitle="how systems communicate" />

      {/* Idle tracks first, then the lit part of each trace over them. */}
      {HOME_LANES.map((lane) => (
        <path
          key={`idle-${lane.id}`}
          d={lane.path.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ")}
          stroke={c.traceIdle}
          strokeWidth={STROKE.idle}
          strokeLinecap="round"
        />
      ))}
      {HOME_LANES.map((lane) =>
        traces[lane.id] > 0 ? (
          <path
            key={`lit-${lane.id}`}
            d={revealedPath(
              lane.group === "ingress" ? lane.path : [...lane.path].reverse(),
              traces[lane.id],
            )}
            stroke={lane.group === "ingress" ? c.caller : c.ice}
            strokeWidth={lane.group === "ingress" ? STROKE.ingress : STROKE.flow}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null,
      )}

      <rect
        x={ENGINE.x}
        y={ENGINE.y}
        width={ENGINE.w}
        height={ENGINE.h}
        rx="12"
        fill={c.chipBg}
        stroke={live.engine ? c.application : c.border}
        strokeWidth={live.engine ? 1.8 : 1.4}
      />
      <text
        x={ENGINE.x + ENGINE.w / 2}
        y={ENGINE.y + ENGINE.h / 2 - 4}
        textAnchor="middle"
        fill={c.text}
        fontSize="18"
        fontWeight="800"
        style={{ fontFamily: sans }}
      >
        Integration Engine
      </text>
      <text x={ENGINE.x + ENGINE.w / 2} y={ENGINE.y + ENGINE.h / 2 + 18} textAnchor="middle" fill={c.muted} fontSize="11" style={{ fontFamily: mono }}>
        {beat.ops}
      </text>

      {HOME_LANES.map((lane) => (
        <Card key={lane.id} lane={lane} state={live[lane.id]} />
      ))}

      {HOME_LANES.map((lane) => {
        const lit = traces[lane.id] > 0;
        const tone = live[lane.id].tone;
        return (
          <React.Fragment key={`pads-${lane.id}`}>
            <Pad x={lane.cardPad.x} y={lane.cardPad.y} tone={padTone(tone)} />
            <Pad x={lane.enginePad.x} y={lane.enginePad.y} tone={traces[lane.id] >= 1 ? padTone(tone) : lit && lane.group === "ingress" ? "caller" : "idle"} />
          </React.Fragment>
        );
      })}

      {[state.packet, ...state.extras].map((p, i) => (p ? <circle key={i} cx={p.x} cy={p.y} r="5" fill={c.brand} /> : null))}

      <StatusAndLegend
        layers={layers}
        left={beat.title}
        center={beat.caption}
        centerColor={captionColor}
        centerFontSize={14}
        centerX={260}
        legend={[
          ...baseLegend(["pattern"]),
          { kind: "square", color: c.warn, label: "retry" },
          { kind: "square", color: c.err, label: "failure" },
        ]}
      />
    </BoardShell>
  );
};

export const HomeLoop: React.FC = () => {
  const frame = useCurrentFrame();
  return <HomeLoopBoard state={frameOf(HOME_SCENE, frame)} />;
};
