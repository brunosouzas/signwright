// Draws small random specs, always the same ones, and looks at each drawing that
// has no problem with checks written apart from the code that places things
// (spec flow-diagrams, "Words on a drawing", "Look of a link", "Way of a link in
// the wide drawing"). Why: the review of change flow-diagram-format found faults
// that none of the four fixtures has.
import { expect, test } from "vitest";
import { enters, overlap, stretches } from "../../src/pieces/flow/geometry";
import { layoutStanding, layoutWide, type FlowLayout } from "../../src/pieces/flow/layout";
import type { FlowLink, FlowNode, FlowSpec } from "../../src/pieces/flow/spec";
import { flowSpec } from "./flow-fixtures";

/** A small seeded generator (mulberry32): the same specs on every run. */
const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const specOf = (seed: number): FlowSpec => {
  const next = random(seed);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)];
  const places = [0, 1, 2].flatMap((lane) => [0, 1, 2].flatMap((col) => [0, 1].map((row) => ({ lane: `l${lane}`, col, row }))));
  const count = 3 + Math.floor(next() * 4);
  const nodes = Array.from({ length: count }, (_, i): readonly [string, number, number, Partial<FlowNode>] => {
    const { lane, col, row } = places.splice(Math.floor(next() * places.length), 1)[0];
    return [`n${i}`, col, row, { lane, name: pick(["UI", "DB", "Orders API", "`order-created`"]), icon: pick([undefined, "queue", "server"]), state: pick([undefined, undefined, "healthy", "blocked"]), note: pick([undefined, "fila"]) }];
  });
  const links = new Map<string, FlowLink>([["n0>n1", { from: "n0", to: "n1" }]]);
  for (let i = 0; i < count + 1; i++) {
    const [from, to] = [pick(nodes)[0], pick(nodes)[0]];
    if (from !== to && !links.has(`${from}>${to}`)) links.set(`${from}>${to}`, { from, to, back: next() < 0.3 });
  }
  for (const link of links.values()) link.words = pick([undefined, "PR", ["try again", "up to three times"], "one copy per subscription"]);
  return flowSpec(nodes, ["n0>n1"], { links: [...links.values()], lanes: [{ id: "l0" }, { id: "l1", name: "Anypoint MQ" }, { id: "l2", name: pick(["app", "a lane of another team"]) }] });
};

/** On the straight part of a side, whose corners have a radius of 12; the margin is for the last bits of a sum. */
const within = (value: number, start: number, length: number) => value >= start + 12 - 1e-6 && value <= start + length - 12 + 1e-6;

const faults = (layout: FlowLayout): string[] => {
  const found: string[] = [];
  const badges = layout.nodes.filter(({ node }) => node.state !== undefined && node.icon !== "queue").map(({ node, box }) => ({ id: node.id, box: { x: box.x + box.width - 20, y: box.y - 10, width: 28, height: 28 } }));
  for (const { link, rows } of layout.words) {
    for (const { box } of rows) {
      for (const { link: other, way } of layout.links) if (stretches(way).some((stretch) => enters(stretch, box))) found.push(`words of ${link} over the link ${other.from}-${other.to}`);
      for (const { node, box: other } of layout.nodes) if (overlap(box, other)) found.push(`words of ${link} over ${node.id}`);
      for (const { id, box: badge } of badges) if (overlap(box, badge)) found.push(`words of ${link} over the badge of ${id}`);
      if (box.x + layout.shift < 0 || box.x + box.width + layout.shift > layout.width || box.y < 0 || box.y + box.height > layout.height) found.push(`words of ${link} outside`);
    }
  }
  for (const { link, way } of layout.links) {
    for (const [id, [x, y], other] of [[link.from, way[0], way[1]], [link.to, way[way.length - 1], way[way.length - 2]]] as const) {
      const { box } = layout.nodes.find(({ node }) => node.id === id)!;
      const upright = x === other[0];
      const onSide = upright ? within(x, box.x, box.width) && (y === box.y || y === box.y + box.height) : within(y, box.y, box.height) && (x === box.x || x === box.x + box.width);
      if (!onSide) found.push(`${link.from}-${link.to} off the side of ${id}`);
    }
    for (const { id, box } of badges) if (stretches(way).some((stretch) => enters(stretch, box))) found.push(`${link.from}-${link.to} over the badge of ${id}`);
    for (const { node, box } of layout.nodes) if (node.id !== link.from && node.id !== link.to && stretches(way).some((stretch) => enters(stretch, box))) found.push(`${link.from}-${link.to} over ${node.id}`);
    for (const { id, nameBox } of layout.lanes) if (stretches(way).some((stretch) => enters(stretch, nameBox))) found.push(`${link.from}-${link.to} over the name of ${id}`);
  }
  return found;
};

test.each([["wide", layoutWide], ["standing", layoutStanding]] as const)("No fault in a %s drawing without a problem", (_, layoutOf) => {
  let clean = 0;
  const found: string[] = [];
  for (let seed = 1; seed <= 1500; seed++) {
    const layout = layoutOf(specOf(seed));
    if (layout.problems.length > 0) continue;
    clean++;
    found.push(...faults(layout).map((fault) => `seed ${seed}: ${fault}`));
  }
  expect(found).toEqual([]);
  // Enough of them are drawn for the test to mean something.
  expect(clean).toBeGreaterThan(300);
});
