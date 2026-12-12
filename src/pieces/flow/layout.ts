// The two layouts of a flow diagram (spec flow-diagrams, "Wide drawing",
// "Width of the wide drawing", "Standing drawing", "Name of a lane"; the sizes
// are the table of design D4): places for the boxes, the panels, the links and
// the words, and the problems of the drawing. Nothing here draws.
//
// Why: the author gives lanes, columns and rows only (ADR 0020), and both
// layouts are checked on every run, so this is apart from draw.ts.
//
// What can go wrong: a layout with problems is still complete enough to
// inspect, but must not be drawn (flowProblems in index.ts).
import { tokens } from "../../../tokens/generated/tokens.ts";
import type { Problem } from "../params.ts";
import { moved, placeWords, SMALL_ROW, touched, type PlacedRow, type Scene } from "./check.ts";
import { enters, overlap, stretches, type Box, type Point } from "./geometry.ts";
import { breakRows, lettersOf, MOST_ROWS, NAME_BREAKS, widthOf, WORD_BREAKS, type Row, type TextStyle } from "./measure.ts";
import { goesOverTheTop, railsOf, routeWide, OVER_THE_TOP } from "./route.ts";
import { mainSteps, rowOf, stepOf, wordsOf, type FlowLane, type FlowLink, type FlowNode, type FlowSpec } from "./spec.ts";

export const FLOW_LAYOUTS = ["wide", "standing"] as const;
export type FlowLayoutName = (typeof FLOW_LAYOUTS)[number];

const F = tokens.bodyDiagram.flow;
const NAME: TextStyle = { size: F.nameSize, bold: true };
const NOTE: TextStyle = { size: F.noteSize, bold: false };
const LANE: TextStyle = { size: F.laneSize, bold: true };
export const FLOW_TEXT = { name: NAME, note: NOTE, lane: LANE } as const;

/** The distance between two base lines of a name. */
export const NAME_ROW = 20;
/** Where the words of a box start: after its icon, or from its edge when it has none. */
export const WORDS_AFTER_ICON = 45;
const WORDS_WITHOUT_ICON = 14;
const BOX_PADDING = 14;
/** Room over and under the words of a box, with a note and without one. */
const BOX_AIR_WITH_NOTE = 20;
const BOX_AIR = 36;

/** The state's badge, its centre from the top right corner of the box; a queue has it on its icon instead (ADR 0017). */
export const BADGE = { radius: 13, outline: 2, right: 6, down: 4 } as const;
/** What a badge takes from the first row of a box whose note pushes that row up to it. */
const BADGE_ROOM = 10;
/** What a badge adds to a gap whose words end over it. */
const BADGE_GAP = 8;
export const hasBadge = (node: FlowNode): boolean => node.state !== undefined && node.icon !== "queue";
const badgeBox = (box: Box): Box => {
  const reach = BADGE.radius + BADGE.outline / 2;
  return { x: box.x + box.width - BADGE.right - reach, y: box.y + BADGE.down - reach, width: 2 * reach, height: 2 * reach };
};

/** From the frame to the drawing, and what a lane without a panel adds at the top or the bottom. */
const MARGIN = 4;
const NO_PANEL_MARGIN = 18;
/** The least room beyond a link at the right and at the bottom. */
const LINK_MARGIN = 20;
/** The room a link over the top takes over the panels, and at their right. */
const OVER_THE_TOP_ROOM = 34;

const WIDE = { box: 60, width: 80, widthWithBadge: 108, padding: 22, head: 46, column: 44, beside: 34, row: 52, lane: 60, nameBase: 30, radius: 18 } as const;
const STANDING = { box: 56, side: 14, rail: 16, around: 10, panelOut: 12, head: 42, foot: 16, nameBase: 27, gap: 30, words: 20, underWords: 6, arrow: 25, rails: 6, radius: 16, railOff: 10 } as const;
/** The room of a lane's name: from 13 over its base line. */
const LANE_NAME_ABOVE = 13;
const LANE_NAME_HEIGHT = 17;
/** Where a name starts after a link that passes its place, and how near a link may pass. */
const LANE_NAME_AFTER_LINK = 12;
const LANE_NAME_CLEARANCE = 9;

/** A link's words beside its line: over or under a horizontal one, at the side of a vertical one. */
const WORDS = { over: 10, under: 22, underBoth: 20, after: 14, beside: 12, baseToCentre: 3, overLongest: 10, underLongest: 19, arrowHead: 4, air: 20, rooms: [Infinity, 220, 150] } as const;

export type PlacedNode = { readonly node: FlowNode; readonly box: Box; readonly names: readonly Row[]; readonly notes: readonly Row[]; readonly main: boolean };
export type PlacedLane = { readonly id: string; readonly panel: Box; readonly radius: number; readonly name: Row; readonly x: number; readonly y: number; readonly nameBox: Box };
export type PlacedLink = { readonly link: FlowLink; readonly way: readonly Point[]; readonly main: boolean };
export type FlowLayout = {
  readonly width: number;
  readonly height: number;
  /** How far right the drawing sits in its frame, to be centred. */
  readonly shift: number;
  readonly lanes: readonly PlacedLane[];
  readonly nodes: readonly PlacedNode[];
  readonly links: readonly PlacedLink[];
  readonly words: readonly { readonly link: string; readonly rows: readonly PlacedRow[] }[];
  readonly problems: readonly Problem[];
};

/** The part of a box's width its words cannot use. */
const taken = (node: FlowNode): number => (node.icon ? WORDS_AFTER_ICON : WORDS_WITHOUT_ICON) + BOX_PADDING + (hasBadge(node) && node.note !== undefined ? BADGE_ROOM : 0);
const boxHeight = (least: number, names: number, notes: number): number => Math.max(least, names * NAME_ROW + notes * SMALL_ROW + (notes > 0 ? BOX_AIR_WITH_NOTE : BOX_AIR));
const laneNameBox = (x: number, base: number, width: number): Box => ({ x: x - 2, y: base - LANE_NAME_ABOVE, width: width + 4, height: LANE_NAME_HEIGHT });
const linkName = ({ from, to }: FlowLink): string => `${from}-${to}`;
const byId = (spec: FlowSpec): Map<string, FlowNode> => new Map(spec.nodes.map((node) => [node.id, node]));

/** The frame, the boxes and the lanes' names the words of every link must leave free. */
type Ground = Pick<Scene, "frame" | "boxes" | "badges" | "names">;
const badgesOf = (spec: FlowSpec, boxes: ReadonlyMap<string, Box>): Map<string, Box> => new Map(spec.nodes.filter(hasBadge).map(({ id }) => [id, badgeBox(boxes.get(id)!)]));

/**
 * Places the words of every link, in writing order: the first place where they touch nothing, or the first one
 * with a problem. `placesOf` gives a link's places; an empty list means the words do not fit.
 */
const settleWords = (
  spec: FlowSpec,
  layout: FlowLayoutName,
  ways: ReadonlyMap<number, readonly Point[]>,
  ground: Ground,
  placesOf: (index: number) => readonly (readonly PlacedRow[])[],
): { words: FlowLayout["words"]; problems: Problem[] } => {
  const words: { link: string; rows: readonly PlacedRow[] }[] = [];
  const problems: Problem[] = [];
  spec.links.forEach((link, index) => {
    if (link.words === undefined || !ways.has(index)) return;
    const path = `links[${index}].words`;
    const places = placesOf(index);
    if (places.length === 0) return void problems.push({ path, message: `does not fit the ${layout} drawing` });
    const scene: Scene = { ...ground, words, own: ways.get(index), ways: [...ways].filter(([other]) => other !== index).map(([, way]) => way) };
    const clear = places.find((rows) => touched(rows, scene) === undefined);
    if (clear === undefined) problems.push({ path, message: `touch ${touched(places[0], scene)} in the ${layout} drawing` });
    words.push({ link: linkName(link), rows: clear ?? places[0] });
  });
  return { words, problems };
};

// ---------- wide ----------

/** The places of a link's words in a wide drawing, in the order of design D6. `gap` is the stretch between two panels, when there is one. */
const widePlaces = (words: readonly string[], way: readonly Point[], gap: readonly [number, number]): PlacedRow[][] => {
  const places: (PlacedRow[] | undefined)[] = [];
  const [[x1, y1], [x2, y2]] = way;
  if (y1 === y2) {
    const right = x2 > x1 ? 1 : -1;
    const straight = way.length === 2;
    const x = straight ? (x1 + x2) / 2 - WORDS.arrowHead * right : x1 + WORDS.after * right;
    const anchor = straight ? "middle" : right > 0 ? "start" : "end";
    const over = placeWords(words.slice(0, 1), x, y1 - WORDS.over, anchor);
    const under = placeWords(words, x, y1 + WORDS.under, anchor, straight ? Math.abs(x2 - x1) - WORDS.air : Infinity, 1);
    places.push(over && under && [...over, ...under], placeWords(words, x, y1 + WORDS.underBoth, anchor), placeWords(words, x, y1 - WORDS.over - SMALL_ROW * (words.length - 1), anchor));
  } else {
    const centre = (gap[0] + gap[1]) / 2;
    for (const room of WORDS.rooms) {
      for (const [x, anchor] of [[x1 + WORDS.beside, "start"], [x1 - WORDS.beside, "end"]] as const) {
        const rows = placeWords(words, x, 0, anchor, room);
        places.push(rows && moved(rows, centre - ((rows.length - 1) * SMALL_ROW) / 2 + WORDS.baseToCentre));
      }
    }
  }
  if (way.length > 2) {
    const length = ([[a], [b]]: readonly [Point, Point]) => Math.abs(b - a);
    const longest = stretches(way).reduce((best, stretch) => (length(stretch) > length(best) ? stretch : best));
    const middle = (longest[0][0] + longest[1][0]) / 2;
    const y = longest[0][1];
    places.push(placeWords(words, middle, y - WORDS.overLongest - SMALL_ROW * (words.length - 1), "middle"), placeWords(words, middle, y + WORDS.underLongest, "middle"));
  }
  return places.filter((rows): rows is PlacedRow[] => rows !== undefined);
};

/**
 * The least width of each box a link may meet at its top or bottom: wide enough for one that enters 28 off the centre
 * to touch the straight part, with its head clear of a badge. A link to the next box of a row uses the sides only.
 */
const leastWidths = (spec: FlowSpec): Map<string, number> => {
  const nodes = byId(spec);
  const columns = [...new Set(spec.nodes.map(({ col }) => col))].sort((a, b) => a - b);
  const steps = new Set(spec.links.map(stepOf));
  const least = new Map<string, number>();
  for (const link of spec.links) {
    const [a, b] = [nodes.get(link.from)!, nodes.get(link.to)!];
    const sideBySide = a.lane === b.lane && rowOf(a) === rowOf(b) && Math.abs(columns.indexOf(a.col) - columns.indexOf(b.col)) === 1;
    if (sideBySide && !steps.has(`${link.to}>${link.from}`)) continue;
    for (const node of [a, b]) least.set(node.id, hasBadge(node) ? WIDE.widthWithBadge : WIDE.width);
  }
  return least;
};

/** The width a box needs for its name in these rows and its note in one. */
const widthOfBox = (node: FlowNode, names: readonly Row[], least: ReadonlyMap<string, number>): number => {
  const words = [...names.map((row) => widthOf(row, NAME)), node.note === undefined ? 0 : widthOf(lettersOf(node.note), NOTE)];
  return Math.max(least.get(node.id) ?? 0, taken(node) + Math.max(...words));
};

/** The wide drawing with `rowsOf` rows in each name. */
const wideWith = (spec: FlowSpec, rowsOf: ReadonlyMap<string, number>, least: ReadonlyMap<string, number>) => {
  const nodes = byId(spec);
  const steps = mainSteps(spec);
  const onMain = new Set(spec.main);
  const names = new Map(spec.nodes.map((node) => [node.id, breakRows(node.name, Infinity, { ...NAME, after: NAME_BREAKS, rows: rowsOf.get(node.id) ?? 1 })!]));
  const need = (node: FlowNode): number => widthOfBox(node, names.get(node.id)!, least);

  // Columns: only those a node uses, as wide as their widest node; a link's words widen the space between two boxes side by side.
  const columns = [...new Set(spec.nodes.map(({ col }) => col))].sort((a, b) => a - b);
  const columnOf = (node: FlowNode): number => columns.indexOf(node.col);
  const widths = columns.map((_, c) => Math.max(...spec.nodes.filter((node) => columnOf(node) === c).map(need)));
  const spaces = columns.slice(1).map(() => WIDE.column as number);
  for (const link of spec.links) {
    const [a, b] = [nodes.get(link.from)!, nodes.get(link.to)!];
    if (link.words === undefined || Math.abs(columnOf(a) - columnOf(b)) !== 1 || a.lane !== b.lane || rowOf(a) !== rowOf(b)) continue;
    const c = Math.min(columnOf(a), columnOf(b));
    spaces[c] = Math.max(spaces[c], WIDE.beside + Math.max(...placeWords(wordsOf(link), 0, 0, "start")!.map(({ row, style }) => widthOf(row, style))));
  }
  const left = MARGIN + WIDE.padding;
  const lefts = widths.map((_, c) => left + widths.slice(0, c).reduce((sum, width) => sum + width, 0) + spaces.slice(0, c).reduce((sum, space) => sum + space, 0));

  // Rows: only those a node uses, as tall as their tallest node.
  const used = spec.lanes.filter(({ id }) => spec.nodes.some(({ lane }) => lane === id));
  const overTheTop = spec.links.some((link) => goesOverTheTop(link, nodes));
  let y = MARGIN + (overTheTop ? OVER_THE_TOP_ROOM : used[0].name === undefined ? NO_PANEL_MARGIN : 0);
  const boxes = new Map<string, Box>();
  const panels = new Map<string, { top: number; bottom: number }>();
  const named: { lane: FlowLane & { name: string }; top: number }[] = [];
  for (const lane of used) {
    const top = y;
    if (lane.name !== undefined) {
      named.push({ lane: { ...lane, name: lane.name }, top });
      y += WIDE.head;
    }
    const own = spec.nodes.filter((node) => node.lane === lane.id);
    const rows = [...new Set(own.map(rowOf))].sort((a, b) => a - b);
    rows.forEach((row, i) => {
      if (i > 0) y += WIDE.row;
      const here = own.filter((node) => rowOf(node) === row);
      const height = Math.max(...here.map((node) => boxHeight(WIDE.box, names.get(node.id)!.length, node.note === undefined ? 0 : 1)));
      for (const node of here) boxes.set(node.id, { x: lefts[columnOf(node)], y, width: widths[columnOf(node)], height });
      y += height;
    });
    if (lane.name !== undefined) {
      y += WIDE.padding;
      panels.set(lane.id, { top, bottom: y });
    }
    y += WIDE.lane;
  }
  const bottom = y - WIDE.lane + MARGIN + (used[used.length - 1].name === undefined ? NO_PANEL_MARGIN : 0);

  // A name that starts after a link may need a wider panel, and the links outside the panels move with it: route again.
  const wordsRight = (name: string, x: number): number => x + widthOf(lettersOf(name), LANE) + WIDE.padding;
  let edge = Math.max(lefts[lefts.length - 1] + widths[widths.length - 1] + WIDE.padding, ...named.map(({ lane }) => wordsRight(lane.name, left)));
  let ways: Map<number, Point[]>;
  let starts: number[];
  for (;;) {
    ways = routeWide(spec, boxes, edge, badgesOf(spec, boxes));
    const lines = [...ways.values()].flatMap(stretches).filter(([a, b]) => Math.max(a[0], b[0]) < edge);
    starts = named.map(({ lane, top }) => {
      const width = widthOf(lettersOf(lane.name), LANE);
      for (let x: number = left; ; ) {
        const room = laneNameBox(x, top + WIDE.nameBase, width);
        const kept = { ...room, x: room.x - LANE_NAME_CLEARANCE, width: room.width + 2 * LANE_NAME_CLEARANCE };
        const over = lines.filter((line) => enters(line, kept));
        if (over.length === 0) return x;
        x = Math.max(...over.map(([a, b]) => Math.max(a[0], b[0]))) + LANE_NAME_AFTER_LINK;
      }
    });
    const wanted = Math.max(edge, ...named.map(({ lane }, i) => wordsRight(lane.name, starts[i])));
    if (wanted <= edge) break;
    edge = wanted;
  }
  const corners = [...ways.values()].flat();
  const width = Math.max(edge + MARGIN + (overTheTop ? OVER_THE_TOP_ROOM : 0), ...corners.map(([x]) => x + LINK_MARGIN));
  const height = Math.max(bottom, ...corners.map(([, cornerY]) => cornerY + LINK_MARGIN));
  const lanes: PlacedLane[] = named.map(({ lane, top }, i) => ({
    id: lane.id,
    panel: { x: MARGIN, y: top, width: edge - MARGIN, height: panels.get(lane.id)!.bottom - top },
    radius: WIDE.radius,
    name: lettersOf(lane.name),
    x: starts[i],
    y: top + WIDE.nameBase,
    nameBox: laneNameBox(starts[i], top + WIDE.nameBase, widthOf(lettersOf(lane.name), LANE)),
  }));

  /** The part of a link's first stretch between the panels of two lanes, or the whole stretch. */
  const gapOf = (link: FlowLink, way: readonly Point[]): [number, number] => {
    let [low, high] = [Math.min(way[0][1], way[1][1]), Math.max(way[0][1], way[1][1])];
    const [a, b] = [nodes.get(link.from)!.lane, nodes.get(link.to)!.lane];
    if (way.length > 2 || a === b) return [low, high];
    for (const panel of [panels.get(a), panels.get(b)]) {
      if (panel === undefined) continue;
      if (panel.top <= low && low <= panel.bottom) low = panel.bottom;
      if (panel.top <= high && high <= panel.bottom) high = panel.top;
    }
    return [low, high];
  };
  const finish = (): FlowLayout => {
    // The frame around a small drawing is wider than the drawing, and its words may use that room.
    const shown = Math.max(tokens.bodyDiagram.width, Math.ceil(width));
    const shift = (shown - width) / 2;
    const frame = { x: MARGIN - shift, y: 0, width: shown - 2 * MARGIN, height };
    const { words, problems } = settleWords(spec, "wide", ways, { frame, boxes, badges: badgesOf(spec, boxes), names: new Map(lanes.map(({ id, nameBox }) => [id, nameBox])) }, (index) =>
      widePlaces(wordsOf(spec.links[index]), ways.get(index)!, gapOf(spec.links[index], ways.get(index)!)),
    );
    const lost = spec.links.flatMap((link, i) =>
      ways.has(i) ? [] : [{ path: `links[${i}]`, message: `no free way from ${link.from} to ${link.to} in the wide drawing: move a node to another column or row` }],
    );
    return {
      width: shown,
      height,
      shift,
      lanes,
      nodes: spec.nodes.map((node) => ({ node, box: boxes.get(node.id)!, names: names.get(node.id)!, notes: node.note === undefined ? [] : [lettersOf(node.note)], main: onMain.has(node.id) })),
      links: spec.links.flatMap((link, i) => (ways.has(i) ? [{ link, way: ways.get(i)!, main: steps.has(stepOf(link)) }] : [])),
      words,
      problems: [...lost, ...problems],
    };
  };
  return { width, widths, columnOf, need, finish };
};

/** The wide drawing: columns left to right, lanes top to bottom, names broken only as far as the width asks. */
export const layoutWide = (spec: FlowSpec): FlowLayout => {
  const rowsOf = new Map(spec.nodes.map(({ id }) => [id, 1]));
  const least = leastWidths(spec);
  for (;;) {
    const drawing = wideWith(spec, rowsOf, least);
    if (drawing.width <= F.wideMax) return drawing.finish();
    // The widest column that gets narrower when the names that set its width take one more row.
    const narrower = [...drawing.widths.keys()]
      .sort((a, b) => drawing.widths[b] - drawing.widths[a] || a - b)
      .map((c) => {
        const own = spec.nodes.filter((node) => drawing.columnOf(node) === c);
        const setting = own.filter((node) => drawing.need(node) === drawing.widths[c]);
        const next = new Map(rowsOf);
        for (const { id, name } of setting) {
          const rows = rowsOf.get(id)! + 1;
          if (rows > MOST_ROWS || breakRows(name, Infinity, { ...NAME, after: NAME_BREAKS, rows }) === undefined) return undefined;
          next.set(id, rows);
        }
        const width = (node: FlowNode): number => widthOfBox(node, breakRows(node.name, Infinity, { ...NAME, after: NAME_BREAKS, rows: next.get(node.id)! })!, least);
        return setting.every((node) => width(node) < drawing.widths[c]) ? next : undefined;
      })
      .find((next) => next !== undefined);
    if (narrower === undefined) {
      const found = drawing.finish();
      const message = `the wide drawing is ${Math.ceil(drawing.width)} wide, at most ${F.wideMax}: use fewer columns or shorter words`;
      return { ...found, problems: [{ path: "nodes", message }, ...found.problems] };
    }
    for (const [id, rows] of narrower) rowsOf.set(id, rows);
  }
};

// ---------- standing ----------

/** The standing drawing: one column in writing order, with the links that do not go to the next node on rails at the sides. */
export const layoutStanding = (spec: FlowSpec): FlowLayout => {
  const nodes = byId(spec);
  const steps = mainSteps(spec);
  const onMain = new Set(spec.main);
  const laneIndex = new Map(spec.lanes.map(({ id }, i) => [id, i]));
  const laneName = new Map(spec.lanes.map(({ id, name }) => [id, name]));
  const order = spec.lanes.flatMap(({ id }) => spec.nodes.filter(({ lane }) => lane === id));
  const rank = new Map(order.map(({ id }, i) => [id, i]));
  const problems: Problem[] = [];

  const rails = railsOf(spec, order, steps);
  const count = (side: "left" | "right"): number => Math.max(0, ...rails.map((rail) => (rail?.side === side ? rail.place + 1 : 0)));
  const total = count("left") + count("right");
  // With more rails than fit, the boxes have no room: the one problem says so.
  if (total > STANDING.rails) problems.push({ path: "links", message: `the standing drawing needs ${total} rails, at most ${STANDING.rails}` });
  const sideRoom = { left: STANDING.side + STANDING.rail * count("left"), right: STANDING.side + STANDING.rail * count("right") };
  const width = F.standingWidth;
  const x = sideRoom.left + STANDING.around;
  const boxWidth = width - sideRoom.left - sideRoom.right - 2 * STANDING.around;
  if (total > STANDING.rails) return { width, height: 0, shift: 0, lanes: [], nodes: [], links: [], words: [], problems };

  // The gap that holds the words of each link: over a node, or under it.
  const firstOf = new Map<string, string>();
  for (const { id, lane } of order) if (!firstOf.has(lane)) firstOf.set(lane, id);
  const labelled = spec.links.flatMap((link, index) => (link.words === undefined ? [] : [{ link, index }]));
  const atRight = (index: number): boolean => rails[index]?.side === "right";
  const leavingRight = (id: string): number => labelled.filter(({ link, index }) => link.from === id && atRight(index)).length;
  const over = new Map<string, number[]>(order.map(({ id }) => [id, []]));
  const under = new Map<string, number[]>(order.map(({ id }) => [id, []]));
  for (const { link, index } of labelled) {
    const lane = nodes.get(link.to)!.lane;
    const first = firstOf.get(lane)!;
    // Into a named lane from before it, the words go over the panel, where the link comes in.
    const entered = lane !== nodes.get(link.from)!.lane && laneName.get(lane) !== undefined && rank.get(link.from)! < rank.get(first)! ? first : link.to;
    if (atRight(index) && leavingRight(link.from) <= 1) under.get(link.from)!.push(index);
    else over.get(entered)!.push(index);
  }

  const boxes = new Map<string, Box>();
  const rowsAt = new Map<number, PlacedRow[]>();
  const placed: PlacedNode[] = [];
  const lanes: PlacedLane[] = [];
  let y: number = laneName.get(order[0].lane) === undefined ? MARGIN + NO_PANEL_MARGIN : MARGIN;
  let open: { lane: string; top: number } | undefined;
  const closePanel = () => {
    if (open === undefined) return;
    y += STANDING.foot;
    const base = open.top + STANDING.nameBase;
    const name = lettersOf(laneName.get(open.lane)!);
    const nameWidth = widthOf(name, LANE);
    if (nameWidth > boxWidth) problems.push({ path: `lanes[${laneIndex.get(open.lane)}].name`, message: "does not fit the standing drawing" });
    const panel = { x: x - STANDING.panelOut, y: open.top, width: boxWidth + 2 * STANDING.panelOut, height: y - open.top };
    lanes.push({ id: open.lane, panel, radius: STANDING.radius, name, x, y: base, nameBox: laneNameBox(x, base, nameWidth) });
    open = undefined;
  };
  const end = (rows: readonly PlacedRow[]): number => rows[rows.length - 1].y + SMALL_ROW;
  const place = (index: number, rows: PlacedRow[] | undefined, next: number): number => {
    if (rows === undefined) {
      problems.push({ path: `links[${index}].words`, message: "does not fit the standing drawing" });
      return next;
    }
    rowsAt.set(index, rows);
    return end(rows);
  };
  /** Places the words of one gap from `y` down and returns where the next box may start. */
  const fillGap = (left: readonly number[], right: readonly number[], next?: FlowNode, straight = false): number => {
    // Beside a straight link the words at the right keep off it, as those at the left do.
    const rightRoom = boxWidth - (straight ? WORDS_AFTER_ICON : 0);
    const top = y + STANDING.words;
    let leftY = top;
    const leftRows: PlacedRow[] = [];
    for (const index of left) {
      const start = rails[index] === undefined ? x + WORDS_AFTER_ICON : x;
      leftY = place(index, placeWords(wordsOf(spec.links[index]), start, leftY, "start", boxWidth - WORDS_AFTER_ICON), leftY);
      leftRows.push(...(rowsAt.get(index) ?? []));
    }
    let rightY = top;
    for (const index of right) {
      const words = wordsOf(spec.links[index]);
      let rows = placeWords(words, x + boxWidth, rightY, "end", rightRoom);
      // Beside the words at the left when both fit, else under them.
      const meets = (candidate: readonly PlacedRow[]) => candidate.some(({ box }) => leftRows.some((other) => overlap(box, other.box)));
      if (rows !== undefined && meets(rows)) rows = placeWords(words, x + boxWidth, Math.max(leftY, rightY), "end", rightRoom);
      rightY = place(index, rows, rightY);
    }
    const bottom = Math.max(y + STANDING.gap, left.length > 0 ? leftY - STANDING.underWords : 0, right.length > 0 ? rightY - STANDING.underWords : 0);
    if (next === undefined || !hasBadge(next)) return bottom;
    const badge = badgeBox({ x, y: bottom, width: boxWidth, height: STANDING.box });
    const overBadge = [...left, ...right].some((index) => rowsAt.get(index)?.some(({ box }) => overlap(box, badge)));
    return bottom + (overBadge ? BADGE_GAP : 0);
  };

  order.forEach((node, i) => {
    const newLane = i === 0 || order[i - 1].lane !== node.lane;
    if (newLane) closePanel();
    if (i > 0) {
      const here = over.get(node.id)!;
      y = fillGap(
        here.filter((index) => !atRight(index)),
        [...under.get(order[i - 1].id)!, ...here.filter(atRight)],
        newLane && laneName.get(node.lane) !== undefined ? undefined : node,
        spec.links.some((link, index) => rails[index] === undefined && link.from === order[i - 1].id && link.to === node.id),
      );
    }
    if (newLane && laneName.get(node.lane) !== undefined) {
      open = { lane: node.lane, top: y };
      y += STANDING.head;
    }
    const room = boxWidth - taken(node);
    const index = spec.nodes.indexOf(node);
    const names = breakRows(node.name, room, { ...NAME, after: NAME_BREAKS });
    const notes = node.note === undefined ? [] : breakRows(node.note, room, { ...NOTE, after: WORD_BREAKS });
    if (names === undefined) problems.push({ path: `nodes[${index}].name`, message: "does not fit the standing drawing" });
    if (notes === undefined) problems.push({ path: `nodes[${index}].note`, message: "does not fit the standing drawing" });
    const height = boxHeight(STANDING.box, names?.length ?? 1, notes?.length ?? 1);
    const box = { x, y, width: boxWidth, height };
    boxes.set(node.id, box);
    placed.push({ node, box, names: names ?? [], notes: notes ?? [], main: onMain.has(node.id) });
    y += height;
  });
  const lastLaneNamed = open !== undefined;
  closePanel();
  const last = under.get(order[order.length - 1].id)!;
  if (last.length > 0) y = fillGap([], last);
  const height = y + (lastLaneNamed || last.length > 0 ? MARGIN : MARGIN + NO_PANEL_MARGIN);

  const ways = new Map<number, Point[]>();
  spec.links.forEach((link, index) => {
    const [a, b] = [boxes.get(link.from)!, boxes.get(link.to)!];
    const rail = rails[index];
    if (rail === undefined) return void ways.set(index, [[a.x + STANDING.arrow, a.y + a.height], [a.x + STANDING.arrow, b.y]]);
    const atLeft = rail.side === "left";
    const railX = atLeft ? sideRoom.left - STANDING.panelOut - STANDING.rail * rail.place : width - sideRoom.right + STANDING.panelOut + STANDING.rail * rail.place;
    const edge = (box: Box): number => (atLeft ? box.x : box.x + box.width);
    // Where one rail leaves and another enters the same side of a box, they part.
    const meets = (id: string, which: "from" | "to"): boolean => spec.links.some((other, i) => rails[i]?.side === rail.side && other[which] === id);
    const leave = a.y + a.height / 2 + (meets(link.from, "to") ? STANDING.railOff : 0);
    const enter = b.y + b.height / 2 - (meets(link.to, "from") ? STANDING.railOff : 0);
    ways.set(index, [[edge(a), leave], [railX, leave], [railX, enter], [edge(b), enter]]);
  });

  // The words of a link that did not fit are reported above; the others have one place each.
  const fitting = new Map([...ways].filter(([index]) => spec.links[index].words === undefined || rowsAt.has(index)));
  const ground = { frame: { x: 0, y: 0, width, height }, boxes, badges: badgesOf(spec, boxes), names: new Map(lanes.map(({ id, nameBox }) => [id, nameBox])) };
  const settled = settleWords(spec, "standing", fitting, ground, (index) => [rowsAt.get(index)!]);
  return {
    width,
    height,
    shift: 0,
    lanes,
    nodes: placed,
    links: spec.links.map((link, index) => ({ link, way: ways.get(index)!, main: steps.has(stepOf(link)) })),
    words: settled.words,
    problems: [...problems, ...settled.problems],
  };
};
