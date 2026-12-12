// Unit tests of the drawing of a flow diagram (spec flow-diagrams, "Look of a
// node" to "Look of a link"; change flow-diagram-format, task 2.4). Each test
// title is the spec scenario it proves.
import { describe, expect, test } from "vitest";
import { coverTree } from "../../src/pieces/cover";
import { drawFlow, FLOW_ICONS } from "../../src/pieces/flow/draw";
import { layoutStanding, layoutWide } from "../../src/pieces/flow/layout";
import { FLOW_ICON_NAMES, FLOW_STATES, type FlowSpec } from "../../src/pieces/flow/spec";
import type { SvgNode } from "../../src/pieces/node";
import { tokens } from "../../tokens/generated/tokens";
import { changed, FLOW_FIXTURES, flowFixture, flowSpec, nodesOf, textOf } from "./flow-fixtures";

const INK = "#121212";
const MUTED = tokens.surface.light.muted;
const F = tokens.bodyDiagram.flow;
const DASH = "stroke-dasharray";

/** The group of each node, by its index in the spec: the groups whose first child is an outlined box. */
const boxesOf = (spec: FlowSpec, layout = layoutWide): SvgNode[] => nodesOf(drawFlow(layout(spec))).filter(({ tag, children: [first] }) => tag === "g" && typeof first === "object" && first.tag === "rect" && first.attrs.stroke !== undefined);
const nodeAt = (spec: FlowSpec, id: string, layout = layoutWide): SvgNode => boxesOf(spec, layout)[layout(spec).nodes.findIndex(({ node }) => node.id === id)];
const outlineOf = (group: SvgNode) => (group.children[0] as SvgNode).attrs;
/** The line and the head of each link, in the order of the links. */
const linksOf = (spec: FlowSpec): Record<string, { line: SvgNode["attrs"]; head: SvgNode["attrs"] }> => {
  const groups = nodesOf(drawFlow(layoutWide(spec))).filter(({ tag, children }) => tag === "g" && children.length === 2 && children.every((child) => typeof child === "object" && child.tag === "path" && child.attrs.fill !== undefined) && (children[1] as SvgNode).attrs.stroke === undefined);
  return Object.fromEntries(spec.links.map(({ from, to }, i) => [`${from}>${to}`, { line: (groups[i].children[0] as SvgNode).attrs, head: (groups[i].children[1] as SvgNode).attrs }]));
};

describe("Look of a node", () => {
  test("Main path and the rest", () => {
    const spec = flowFixture("orders-api-delivery");
    expect(outlineOf(nodeAt(spec, "release"))).toMatchObject({ "stroke-width": 2.6, stroke: INK, fill: "#FFFFFF" });
    expect(outlineOf(nodeAt(spec, "test"))).toMatchObject({ "stroke-width": 1.8, stroke: INK, fill: "#FFFFFF" });
  });

  test("Name, note and code", () => {
    const spec = flowSpec([["a", 0, 0, { name: "`GET` orders", icon: "server", note: "with `id`" }], ["b", 0, 1]], ["a>b"]);
    const [name, note] = nodeAt(spec, "a").children.filter((child): child is SvgNode => typeof child === "object" && child.tag === "text");
    expect(name.attrs).toMatchObject({ "font-size": F.nameSize, "font-weight": 700, fill: INK });
    expect(name.children).toEqual([{ tag: "tspan", attrs: { "font-family": tokens.font.mono }, children: ["GET"] }, " orders"]);
    expect(note.attrs).toMatchObject({ "font-size": F.noteSize, "font-weight": 400, fill: MUTED });
    expect(Number(note.attrs.y)).toBeGreaterThan(Number(name.attrs.y));
    // Without an icon the words are centred in the box.
    const plain = nodeAt(spec, "b");
    const box = outlineOf(plain);
    const word = plain.children.find((child): child is SvgNode => typeof child === "object" && child.tag === "text")!;
    expect(word.attrs["text-anchor"]).toBe("middle");
    expect(word.attrs.x).toBeCloseTo(Number(box.x) + Number(box.width) / 2, 1);
  });
});

describe("Icons of a node", () => {
  test("Each icon", () => {
    const spec = flowSpec(FLOW_ICON_NAMES.map((icon, i) => [icon, i % 4, Math.floor(i / 4), { icon }] as const), ["application>branch"]);
    const drawings = FLOW_ICON_NAMES.map((icon) => nodesOf(nodeAt(spec, icon).children).filter(({ tag }) => tag === "path"));
    expect(drawings.map((paths) => paths.map(({ attrs }) => attrs.d))).toEqual(FLOW_ICON_NAMES.map((icon) => [FLOW_ICONS[icon]]));
    for (const [{ attrs }] of drawings) expect(attrs).toMatchObject({ fill: "none", stroke: INK, "stroke-width": 2 });
    expect(new Set(Object.values(FLOW_ICONS)).size).toBe(10);
  });
});

describe("State of a node", () => {
  test("A parked message", () => {
    for (const layout of [layoutWide, layoutStanding]) {
      const group = nodeAt(flowFixture("dead-letter-path"), "dlq", layout);
      expect(outlineOf(group)).toMatchObject({ fill: "#FFFFFF", stroke: INK });
      const inside = nodesOf(group.children);
      expect(inside.filter(({ attrs }) => attrs.fill === "#FF8A3D").map(({ tag }) => tag)).toEqual(["path"]);
      const badges = inside.filter(({ tag }) => tag === "circle");
      expect(badges.map(({ attrs }) => attrs.fill)).toEqual(["#FFFFFF"]);
    }
  });

  test("Each state has its colour and its sign", () => {
    const spec = flowSpec(FLOW_STATES.map((state, i) => [state, i, 0, { state }] as const), ["healthy>transitional"]);
    const signs = FLOW_STATES.map((state) => {
      const badge = nodeAt(spec, state).children.find((child): child is SvgNode => typeof child === "object" && child.tag === "g")!;
      const [disc, ...sign] = badge.children as SvgNode[];
      expect(disc).toMatchObject({ tag: "circle", attrs: { fill: tokens.color.state[state], stroke: INK } });
      for (const { tag, attrs } of nodesOf(sign)) {
        expect(["path", "circle"]).toContain(tag);
        expect([attrs.fill, attrs.stroke].filter((colour) => colour !== undefined && colour !== "none")).toContain(INK);
      }
      return JSON.stringify(sign);
    });
    expect(new Set(signs).size).toBe(4);
    expect(outlineOf(nodeAt(spec, "failure"))).toMatchObject({ fill: "#FFFFFF", stroke: INK });
  });

  test("No other part has a colour", () => {
    // Every colour of the four fixtures is one the requirements name.
    const named = new Set([INK, "#FFFFFF", MUTED, tokens.color.panel, tokens.color.ring, "none"]);
    for (const name of FLOW_FIXTURES) {
      const spec = flowFixture(name);
      const states = spec.nodes.flatMap(({ state }) => (state === undefined ? [] : [tokens.color.state[state]])).sort();
      for (const layout of ["wide", "standing"] as const) {
        const colours = nodesOf([coverTree(spec, { layout })]).flatMap(({ attrs }) => [attrs.fill, attrs.stroke]).filter((colour) => colour !== undefined && !named.has(String(colour)));
        expect(colours.sort(), `${name} ${layout}`).toEqual(states);
      }
    }
  });
});

describe("Look of a link", () => {
  test("Three kinds of link", () => {
    const links = linksOf(flowFixture("orders-api-delivery"));
    expect(links["feature>main"]).toMatchObject({ line: { stroke: INK, "stroke-width": 3 }, head: { fill: INK } });
    expect(links["main>test"]).toMatchObject({ line: { stroke: MUTED, "stroke-width": 2 }, head: { fill: MUTED } });
    expect(links["prod>main"]).toMatchObject({ line: { stroke: MUTED, "stroke-width": 2 }, head: { fill: MUTED } });
    expect(Object.keys(links).filter((link) => links[link].line[DASH] !== undefined)).toEqual(["prod>main"]);
  });

  test("The head touches the box it enters", () => {
    const spec = flowSpec([["a", 0], ["b", 1]], ["a>b"]);
    const { x, y, height } = layoutWide(spec).nodes[1].box;
    const [tipX, tipY] = /^M([\d.]+) ([\d.]+)/.exec(String(linksOf(spec)["a>b"].head.d))!.slice(1).map(Number);
    // The outline is centred on the box's edge: its outer half is at least 0.9 wide.
    expect(tipX).toBeLessThanOrEqual(x);
    expect(tipX).toBeGreaterThan(x - 1.3);
    expect(tipY).toBeCloseTo(y + height / 2, 1);
  });

  test("No words", () => {
    const spec = flowSpec([["a", 0], ["b", 1]], ["a>b"]);
    const words = (value: FlowSpec) => nodesOf(drawFlow(layoutWide(value))).filter(({ tag }) => tag === "text").map(textOf);
    expect(words(spec)).toEqual(["a", "b"]);
    const spoken = changed(spec, (copy) => void (copy.links[0].words = ["first", "second"]));
    expect(words(spoken)).toEqual(["a", "b", "first", "second"]);
    const rows = nodesOf(drawFlow(layoutWide(spoken))).filter((node) => ["first", "second"].includes(textOf(node)) && node.tag === "text");
    expect(rows.map(({ attrs }) => [attrs["font-size"], attrs["font-weight"], attrs.fill])).toEqual([[14, 700, INK], [14, 400, MUTED]]);
  });
});
