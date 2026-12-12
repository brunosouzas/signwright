// The way of each link of a flow diagram (spec flow-diagrams, "Way of a link in
// the wide drawing" and "Way of a link in the standing drawing"; design D5).
//
// Why a fixed list of ways and not a path search: a small change to a spec
// then moves only the links it touches, and the same spec always gives the
// same drawing.
//
// What can go wrong: in a crowded wide drawing no way of the list is free; the
// link then has no way and the layout reports it by name.
import { enters, grown, isHorizontal, stretches, type Box, type Point, type Stretch } from "./geometry.ts";
import { rowOf, stepOf, type FlowLink, type FlowNode, type FlowSpec } from "./spec.ts";

/** Least distance from a link to a box it does not join. */
const BOX_CLEARANCE = 8;
/** Least distance from a link to a state's badge: half an arrow head. */
const BADGE_CLEARANCE = 6;
/** Least distance between parallel stretches of two links. */
const LINK_CLEARANCE = 12;
/** Parallel stretches that share no more than this run one after the other. */
const SHARED = 2;
/** How far a link that enters a box may leave its edge inside it: none of its stretches runs through it. */
const OWN_EDGE = 2;
/** The bend before the box a link enters by its side, in the order tried. */
const SIDE_BENDS = [30, 42, 18];
/** The bend before the box a link enters by its top or bottom. */
const TOP_BEND = 26;
/** How far under a row of boxes a link goes around one of them. */
const UNDER = [34, 44];
/** How far outside the panels a link goes around the drawing. */
const OUTSIDE = [18, 32];
/** Where a link that goes back runs over the drawing. */
export const OVER_THE_TOP = 12;
/** Off the centre of a side, in the order tried. */
const OFF_CENTRE = [0, -24, 24];
const OFF_CENTRE_STRAIGHT = [0, -28, 28];
/** Of two nodes linked both ways, each link this far from the centre. */
const BOTH_WAYS = 26;

const side = (box: Box) => ({ middle: box.x + box.width / 2, centre: box.y + box.height / 2, right: box.x + box.width, bottom: box.y + box.height });

/** Whether the link leaves its column and its row to go back, so it may run over the top of the drawing. */
export const goesOverTheTop = (link: FlowLink, nodes: ReadonlyMap<string, FlowNode>): boolean => {
  const from = nodes.get(link.from)!;
  const to = nodes.get(link.to)!;
  return link.back === true && from.col !== to.col && (from.lane !== to.lane || rowOf(from) !== rowOf(to));
};

/** The ways of one link, in the order of design D5. `edge` is the right edge of the panels. */
const waysOf = (link: FlowLink, from: Box, to: Box, edge: number, bothWays: boolean): Point[][] => {
  const a = side(from);
  const b = side(to);
  const right = to.x > from.x ? 1 : -1;
  const down = to.y > from.y ? 1 : -1;
  const out = right > 0 ? a.right : from.x;
  const into = right > 0 ? to.x : b.right;
  const leave = down > 0 ? a.bottom : from.y;
  const enter = down > 0 ? to.y : b.bottom;
  const sameRow = a.centre === b.centre;
  const sameColumn = from.x === to.x;
  const ways: Point[][] = [];
  if (sameRow) ways.push([[out, a.centre], [into, b.centre]]);
  if (sameColumn) {
    for (const off of bothWays ? [-BOTH_WAYS * down, BOTH_WAYS * down] : OFF_CENTRE_STRAIGHT) ways.push([[a.middle + off, leave], [a.middle + off, enter]]);
  }
  if (!sameRow && !sameColumn) {
    if (link.back) {
      const outside = edge + OUTSIDE[0];
      for (const off of OFF_CENTRE) ways.push([[a.right, a.centre], [outside, a.centre], [outside, OVER_THE_TOP], [b.middle + off, OVER_THE_TOP], [b.middle + off, to.y]]);
    }
    for (const off of OFF_CENTRE) ways.push([[out, a.centre], [b.middle + off, a.centre], [b.middle + off, enter]]);
    for (const bend of SIDE_BENDS) ways.push([[out, a.centre], [into - right * bend, a.centre], [into - right * bend, b.centre], [into, b.centre]]);
    for (const off of OFF_CENTRE) ways.push([[a.middle + off, leave], [a.middle + off, b.centre], [into, b.centre]]);
    const along = enter - down * TOP_BEND;
    for (const offFrom of OFF_CENTRE) {
      for (const offTo of OFF_CENTRE) ways.push([[a.middle + offFrom, leave], [a.middle + offFrom, along], [b.middle + offTo, along], [b.middle + offTo, enter]]);
    }
  }
  if (sameRow) {
    for (const under of UNDER) {
      for (const offFrom of OFF_CENTRE) {
        for (const offTo of OFF_CENTRE) ways.push([[a.middle + offFrom, a.bottom], [a.middle + offFrom, a.bottom + under], [b.middle + offTo, a.bottom + under], [b.middle + offTo, b.bottom]]);
      }
    }
  }
  for (const outside of OUTSIDE) ways.push([[a.right, a.centre], [edge + outside, a.centre], [edge + outside, b.centre], [b.right, b.centre]]);
  return ways;
};

/** Whether two stretches run side by side, or one on the other, too close to tell apart. */
const sideBySide = (one: Stretch, other: Stretch): boolean => {
  if (isHorizontal(one) !== isHorizontal(other)) return false;
  const [across, along] = isHorizontal(one) ? ([1, 0] as const) : ([0, 1] as const);
  if (Math.abs(one[0][across] - other[0][across]) >= LINK_CLEARANCE) return false;
  const ends = (stretch: Stretch) => [Math.min(stretch[0][along], stretch[1][along]), Math.max(stretch[0][along], stretch[1][along])];
  const [a, b] = ends(one);
  const [c, d] = ends(other);
  return Math.min(b, d) - Math.max(a, c) > SHARED;
};

/** The way of every link of a wide drawing, by its index; a link with no free way is missing. */
export const routeWide = (spec: FlowSpec, boxes: ReadonlyMap<string, Box>, edge: number, badges: ReadonlyMap<string, Box> = new Map()): Map<number, Point[]> => {
  const steps = new Set(spec.links.map(stepOf));
  const aligned = ({ from, to }: FlowLink): boolean => boxes.get(from)!.x === boxes.get(to)!.x || boxes.get(from)!.y === boxes.get(to)!.y;
  const order = [...spec.links.keys()].sort((a, b) => Number(!aligned(spec.links[a])) - Number(!aligned(spec.links[b])) || a - b);
  const placed: Stretch[] = [];
  const found = new Map<number, Point[]>();
  for (const index of order) {
    const link = spec.links[index];
    const free = (way: Point[]): boolean =>
      stretches(way).every(
        (stretch) =>
          [...boxes].every(([id, box]) => !enters(stretch, grown(box, id === link.from || id === link.to ? -OWN_EDGE : BOX_CLEARANCE))) && [...badges.values()].every((badge) => !enters(stretch, grown(badge, BADGE_CLEARANCE))) && placed.every((other) => !sideBySide(stretch, other)),
      );
    const way = waysOf(link, boxes.get(link.from)!, boxes.get(link.to)!, edge, steps.has(`${link.to}>${link.from}`)).find(free);
    if (way === undefined) continue;
    found.set(index, way);
    placed.push(...stretches(way));
  }
  return found;
};

/** A rail of the standing drawing: its side and its place from the boxes out. */
export type Rail = { readonly side: "left" | "right"; readonly place: number };

/**
 * The rail of every link of a standing drawing, by its index; undefined for a link that runs straight to the next
 * node. `order` is the nodes from top to bottom. Shorter links take the inner rails, so fewer lines cross.
 */
export const railsOf = (spec: FlowSpec, order: readonly FlowNode[], main: ReadonlySet<string>): (Rail | undefined)[] => {
  const rank = new Map(order.map(({ id }, i) => [id, i]));
  const laneOf = new Map(order.map(({ id, lane }) => [id, lane]));
  const named = new Set(spec.lanes.filter(({ name }) => name !== undefined).map(({ id }) => id));
  const found: (Rail | undefined)[] = spec.links.map(() => undefined);
  const rails: Record<Rail["side"], { first: number; last: number; from: string; to: string }[][]> = { left: [], right: [] };
  const length = ({ from, to }: FlowLink): number => Math.abs(rank.get(to)! - rank.get(from)!);
  for (const index of [...spec.links.keys()].sort((a, b) => length(spec.links[a]) - length(spec.links[b]) || a - b)) {
    const link = spec.links[index];
    const [from, to] = [rank.get(link.from)!, rank.get(link.to)!];
    const [fromLane, toLane] = [laneOf.get(link.from)!, laneOf.get(link.to)!];
    if (to === from + 1 && (fromLane === toLane || (!named.has(fromLane) && !named.has(toLane)))) continue;
    const onSide: Rail["side"] = main.has(stepOf(link)) ? "left" : "right";
    const [first, last] = [Math.min(from, to), Math.max(from, to)];
    const shares = (rail: (typeof rails)["left"][number]) => rail.every((other) => last < other.first || first > other.last || link.from === other.from || link.to === other.to);
    let place = rails[onSide].findIndex(shares);
    if (place < 0) place = rails[onSide].push([]) - 1;
    rails[onSide][place].push({ first, last, from: link.from, to: link.to });
    found[index] = { side: onSide, place };
  }
  return found;
};
