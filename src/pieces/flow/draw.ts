// The drawing of a laid out flow diagram (spec flow-diagrams, "Look of a node",
// "Icons of a node", "State of a node", "Look of a link"; ADR 0020, ADR 0017),
// on the light or the dark ground ("Ground of a flow drawing", "Boxes on the
// dark ground", "Links and words on the dark ground"; ADR 0029).
//
// Why: flat white boxes, one ink outline, ink icons and muted secondary links;
// colour only where a node has a state, and its sign is a path, never a letter.
//
// What can go wrong: nothing is checked here; a layout with problems must not
// be drawn.
import { tokens } from "../../../tokens/generated/tokens.ts";
import { el, g, r2, type SvgNode } from "../node.ts";
import { SIGNS } from "../state-sign.ts";
import { SMALL_ROW, type Anchor } from "./check.ts";
import type { Point } from "./geometry.ts";
import { BADGE, FLOW_TEXT, hasBadge, NAME_ROW, WORDS_AFTER_ICON, type FlowLayout, type PlacedLink, type PlacedNode } from "./layout.ts";
import type { Row, TextStyle } from "./measure.ts";
import type { FlowIconName } from "./spec.ts";

const F = tokens.bodyDiagram.flow;
const ink = tokens.color.ink;
const white = tokens.color.white;
const D = tokens.surface.dark;

/** The grounds a flow is drawn on: one layout, two paints. */
export const FLOW_GROUNDS = ["light", "dark"] as const;
export type FlowGround = (typeof FLOW_GROUNDS)[number];

/** The colours of a drawing on one ground (design §3 of page-tokens-and-dark-ground). A state's badge and sign keep theirs. */
type Paint = { ground: string; lane: string; face: string; outline: string; icon: string; name: string; note: string; main: string; other: string };
const PAINTS: Readonly<Record<FlowGround, Paint>> = {
  light: { ground: tokens.color.panel, lane: tokens.color.ring, face: white, outline: ink, icon: ink, name: ink, note: tokens.surface.light.muted, main: ink, other: tokens.surface.light.muted },
  dark: { ground: D.background, lane: D.panel, face: D.grid, outline: D.muted, icon: D.muted, name: D.text, note: D.muted, main: D.text, other: D.muted },
};

/** Each icon as line paths in a 24 x 24 box around 0, 0. */
export const FLOW_ICONS: Readonly<Record<FlowIconName, string>> = {
  application: "M-7 -7h14v14h-14zM-3 -7v-3M3 -7v-3M-3 7v3M3 7v3M-7 -3h-3M-7 3h-3M7 -3h3M7 3h3",
  branch: "M-5 -9V9M-5 3C-5 -3 6 1 6 -5M-7.6 -9a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0M3.4 -7a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0",
  decision: "M0 -10L10 0L0 10L-10 0z",
  done: "M-9 0l6 6l12 -13",
  exchange: "M-10 0H8M-2 0L8 -7M-2 0L8 7M5 -8.5l4 .8l-1.6 3.6M6 -2.6l3 2.6l-3 2.6M5 8.5l4 -.8l-1.6 -3.6",
  person: "M-4 -5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M-8 9c0 -9 16 -9 16 0",
  queue: "M-10 -7h20v14h-20zM-3.5 -7v14M3.5 -7v14",
  server: "M-9 -8h18v7h-18zM-9 1h18v7h-18zM-5 -4.5h.1M-5 4.5h.1",
  store: "M-8 -6a8 3.2 0 1 0 16 0a8 3.2 0 1 0 -16 0M-8 -6V6a8 3.2 0 0 0 16 0V-6",
  tag: "M-9 -8h8l10 10l-8 8l-10 -10zM-4.5 -3.5h.1",
};
const ICON_STROKE = 2;
const ICON_CENTRE = 25;
/** The last cell of the queue's icon: the message that holds the state (ADR 0017). */
const LAST_CELL = "M3.5 -7h6.5v14h-6.5z";

const BOX_RADIUS = 12;
const BEND_RADIUS = 10;
const ARROW = { length: 11, half: 6, overlap: 2, gap: 1 } as const;
const DASH = "7 6";
/** The badge of a queue, over the last cell of its icon. */
const QUEUE_BADGE = { scale: 0.6, right: 32, up: 14 } as const;
/** From the top of a row of words to its base line. */
const NAME_BASE = 15.5;
const NOTE_BASE = 13;

const line = (d: string, width: number, stroke: string): SvgNode => el("path", { d, fill: "none", stroke, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round" });
const at = (x: number, y: number, scale = 1): string => `translate(${r2(x)} ${r2(y)})${scale === 1 ? "" : ` scale(${scale})`}`;

/** A row's children: its plain runs as strings, its code runs as tspans in the code face ("Code in words"). */
const runsOf = (row: Row): (SvgNode | string)[] => {
  const runs: { code: boolean; text: string }[] = [];
  for (const { character, code } of row) {
    const last = runs[runs.length - 1];
    if (last?.code === code) last.text += character;
    else runs.push({ code, text: character });
  }
  return runs.map(({ code, text }) => (code ? el("tspan", { "font-family": tokens.font.mono }, text) : text));
};

const drawRow = (row: Row, style: TextStyle, x: number, y: number, fill: string, anchor: Anchor = "start"): SvgNode =>
  el("text", { x: r2(x), y: r2(y), "font-size": style.size, "font-weight": style.bold ? 700 : 400, fill, ...(anchor === "start" ? {} : { "text-anchor": anchor }) }, ...runsOf(row));

const drawNode = (paint: Paint, dark: boolean) => ({ node, box, names, notes, main }: PlacedNode): SvgNode => {
  const centre = box.y + box.height / 2;
  const held = node.state !== undefined && !hasBadge(node);
  const iconAt = at(box.x + ICON_CENTRE, centre);
  const top = centre - (names.length * NAME_ROW + notes.length * SMALL_ROW) / 2;
  const x = node.icon === undefined ? box.x + box.width / 2 : box.x + WORDS_AFTER_ICON;
  const anchor = node.icon === undefined ? "middle" : "start";
  const badge =
    node.state === undefined
      ? null
      : g(
          { transform: held ? at(box.x + QUEUE_BADGE.right, centre - QUEUE_BADGE.up, QUEUE_BADGE.scale) : at(box.x + box.width - BADGE.right, box.y + BADGE.down) },
          el("circle", { r: BADGE.radius, fill: held ? white : tokens.color.state[node.state], stroke: ink, "stroke-width": BADGE.outline }),
          ...SIGNS[node.state],
        );
  return g(
    {},
    el("rect", { x: r2(box.x), y: r2(box.y), width: r2(box.width), height: r2(box.height), rx: BOX_RADIUS, fill: paint.face, stroke: paint.outline, "stroke-width": main ? F.outlineMain : F.outline }),
    held && !dark ? el("path", { transform: iconAt, d: LAST_CELL, fill: tokens.color.state[node.state!] }) : null,
    node.icon === undefined ? null : g({ transform: iconAt }, line(FLOW_ICONS[node.icon], ICON_STROKE, paint.icon)),
    // On dark the held cell goes over the muted icon, outlined in ink: a mark over a state fill stays ink (ADR 0009).
    held && dark ? el("path", { transform: iconAt, d: LAST_CELL, fill: tokens.color.state[node.state!], stroke: ink, "stroke-width": ICON_STROKE, "stroke-linejoin": "round" }) : null,
    ...names.map((row, i) => drawRow(row, FLOW_TEXT.name, x, top + NAME_BASE + i * NAME_ROW, paint.name, anchor)),
    ...notes.map((row, i) => drawRow(row, FLOW_TEXT.note, x, top + names.length * NAME_ROW + NOTE_BASE + i * SMALL_ROW, paint.note, anchor)),
    badge,
  );
};

/** The direction from one corner of a way to the next, as units. */
const direction = ([x1, y1]: Point, [x2, y2]: Point): Point => [Math.sign(x2 - x1), Math.sign(y2 - y1)];
const distance = ([x1, y1]: Point, [x2, y2]: Point): number => Math.abs(x2 - x1) + Math.abs(y2 - y1);
const point = (x: number, y: number): string => `${r2(x)} ${r2(y)}`;

const drawLink = (paint: Paint) => ({ link, way, main }: PlacedLink): SvgNode => {
  let d = `M${point(...way[0])}`;
  for (let i = 1; i < way.length - 1; i++) {
    const [before, corner, after] = [way[i - 1], way[i], way[i + 1]];
    const radius = Math.min(BEND_RADIUS, distance(before, corner) / 2, distance(corner, after) / 2);
    const into = direction(before, corner);
    const out = direction(corner, after);
    d += `L${point(corner[0] - into[0] * radius, corner[1] - into[1] * radius)}Q${point(...corner)} ${point(corner[0] + out[0] * radius, corner[1] + out[1] * radius)}`;
  }
  const [x, y] = way[way.length - 1];
  const [dx, dy] = direction(way[way.length - 2], way[way.length - 1]);
  const neck = ARROW.length - ARROW.overlap;
  d += `L${point(x - dx * neck, y - dy * neck)}`;
  const [baseX, baseY] = [x - dx * ARROW.length, y - dy * ARROW.length];
  // The tip stops at the outline of the box, not inside it.
  const head = `M${point(x - dx * ARROW.gap, y - dy * ARROW.gap)}L${point(baseX - dy * ARROW.half, baseY - dx * ARROW.half)}L${point(baseX + dy * ARROW.half, baseY + dx * ARROW.half)}Z`;
  const colour = main ? paint.main : paint.other;
  return g(
    {},
    el("path", { d, fill: "none", stroke: colour, "stroke-width": main ? F.linkMain : F.link, ...(link.back ? { "stroke-dasharray": DASH } : {}) }),
    el("path", { d: head, fill: colour }),
  );
};

/** The drawing on its ground: the panels of the lanes, the links, the nodes, then the words over everything. */
export const drawFlow = (layout: FlowLayout, ground: FlowGround = "light"): SvgNode[] => {
  const paint = PAINTS[ground];
  return [
    el("rect", { width: layout.width, height: r2(layout.height), rx: tokens.bodyDiagram.radius, fill: paint.ground }),
    g(
      layout.shift === 0 ? {} : { transform: at(layout.shift, 0) },
      ...layout.lanes.map(({ panel, radius }) => el("rect", { x: r2(panel.x), y: r2(panel.y), width: r2(panel.width), height: r2(panel.height), rx: radius, fill: paint.lane })),
      ...layout.links.map(drawLink(paint)),
      ...layout.nodes.map(drawNode(paint, ground === "dark")),
      ...layout.lanes.map(({ name, x, y }) => drawRow(name, FLOW_TEXT.lane, x, y, paint.other)),
      ...layout.words.flatMap(({ rows }) => rows.map(({ row, style, x, y, anchor }) => drawRow(row, style, x, y, style.bold ? paint.main : paint.other, anchor))),
    ),
  ];
};
