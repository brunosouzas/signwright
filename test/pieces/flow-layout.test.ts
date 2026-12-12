// Unit tests of the two layouts of a flow diagram (spec flow-diagrams, "Wide
// drawing", "Width of the wide drawing", "Standing drawing"; change
// flow-diagram-format, task 2.2). Each test title is the spec scenario it proves.
import { describe, expect, test } from "vitest";
import { coverTree, validateCoverSpec } from "../../src/pieces/cover";
import { layoutStanding, layoutWide, type FlowLayout } from "../../src/pieces/flow/layout";
import { toSvg } from "../../src/pieces/render";
import { tokens } from "../../tokens/generated/tokens";
import { boxOf, changed, flowFixture, flowSpec, text } from "./flow-fixtures";

const names = (layout: FlowLayout): Record<string, string[]> => Object.fromEntries(layout.nodes.map(({ node, names: rows }) => [node.id, rows.map(text)]));
const bottom = (box: { y: number; height: number }) => box.y + box.height;

describe("Flow spec limits", () => {
  test("An empty column", () => {
    const at = (col: number) => flowSpec([["a", 0], ["b", col], ["c", 0, 1], ["d", col, 1]], ["a>b", "a>c", "c>d"]);
    for (const layout of ["wide", "standing"] as const) expect(toSvg(coverTree(at(2), { layout }))).toBe(toSvg(coverTree(at(1), { layout })));
    // A row and a lane nobody uses take no room either.
    const rows = flowSpec([["a", 0], ["b", 0, 7]], ["a>b"], { lanes: [{ id: "empty", name: "nobody" }, { id: "l" }] });
    expect(toSvg(coverTree(rows))).toBe(toSvg(coverTree(flowSpec([["a", 0], ["b", 0, 1]], ["a>b"]))));
  });
});

describe("Wide drawing", () => {
  test("Columns line up", () => {
    const layout = layoutWide(flowFixture("orders-api-delivery"));
    expect(layout.lanes.map(({ id }) => id)).toEqual(["main", "rel", "tag"]);
    expect(new Set(layout.lanes.map(({ panel }) => `${panel.x} ${panel.width}`)).size).toBe(1);
    const column = ["main", "release", "tag"].map((id) => boxOf(layout, id));
    expect(new Set(column.map(({ x, width }) => `${x} ${width}`)).size).toBe(1);
  });

  test("Rows of a lane and a lane without a name", () => {
    const layout = layoutWide(flowFixture("publish-subscribe"));
    const queues = ["q0", "q1", "q2"].map((id) => boxOf(layout, id));
    expect(new Set(queues.map(({ y }) => y)).size).toBe(1);
    expect(bottom(boxOf(layout, "ex"))).toBeLessThan(queues[0].y);
    expect(layout.lanes.map(({ id, name }) => [id, text(name)])).toEqual([["mq", "Anypoint MQ"]]);
    const [{ panel }] = layout.lanes;
    for (const box of [boxOf(layout, "ex"), ...queues]) {
      expect(box.x).toBeGreaterThan(panel.x);
      expect(box.x + box.width).toBeLessThan(panel.x + panel.width);
      expect(box.y).toBeGreaterThan(panel.y);
      expect(bottom(box)).toBeLessThan(bottom(panel));
    }
    expect(bottom(boxOf(layout, "api"))).toBeLessThan(panel.y);
    expect(boxOf(layout, "c0").y).toBeGreaterThan(bottom(panel));
  });

  test("A small drawing", () => {
    const layout = layoutWide(flowSpec([["a", 0], ["b", 0, 1]], ["a>b"]));
    expect(layout.width).toBe(tokens.bodyDiagram.width);
    const { x, width } = boxOf(layout, "a");
    expect(boxOf(layout, "b")).toMatchObject({ x, width });
    expect(layout.shift + x).toBeCloseTo(layout.width - (layout.shift + x + width), 9);
  });

  test("A row is as tall as its tallest box", () => {
    const layout = layoutWide(flowFixture("publish-subscribe"));
    expect(names(layout).q0).toHaveLength(1);
    expect(boxOf(layout, "q0").height).toBe(boxOf(layout, "q1").height);
    expect(boxOf(layout, "q1").height).toBeGreaterThan(boxOf(layout, "ex").height);
  });
});

describe("Width of the wide drawing", () => {
  test("Only the name that sets a width breaks", () => {
    const layout = layoutWide(flowFixture("publish-subscribe"));
    expect(names(layout)).toMatchObject({ q0: ["order-created-payment"], q1: ["order-created-", "inventory"], q2: ["order-created-invoice"] });
    expect(layout.width).toBeLessThanOrEqual(tokens.bodyDiagram.flow.wideMax);
    expect(layout.problems).toEqual([]);
  });

  test("A column its note makes wide stays as it is", () => {
    const long = "abcdefghij abcdefghij abcdefghij";
    const spec = flowSpec([["a", 0, 0, { name: "tres dois", note: `${long} abcdefghij abcdefghij` }], ["b", 1, 0, { name: long }], ["c", 2, 0, { name: "abcdefghij-abcdefghij" }]], ["a>b", "b>c"]);
    const layout = layoutWide(spec);
    expect(names(layout)).toEqual({ a: ["tres dois"], b: ["abcdefghij", "abcdefghij abcdefghij"], c: ["abcdefghij-abcdefghij"] });
    expect(layout.width).toBeLessThanOrEqual(933);
  });

  test("A drawing that already fits", () => {
    const layout = layoutWide(flowFixture("orders-api-delivery", "en"));
    expect(Object.values(names(layout)).filter((rows) => rows.length > 1)).toEqual([]);
    expect(layout.width).toBeLessThanOrEqual(tokens.bodyDiagram.flow.wideMax);
  });

  // The same drawing in pt, whose words are wider: one row for every name would pass the limit by 5 (change one-type-family, design D4).
  test("One name over the limit", () => {
    const layout = layoutWide(flowFixture("orders-api-delivery", "pt"));
    expect(Object.values(names(layout)).filter((rows) => rows.length > 1)).toEqual([["release/", "X.Y.Z"]]);
    expect(layout.width).toBeLessThanOrEqual(tokens.bodyDiagram.flow.wideMax);
  });

  test("Short names in one row", () => {
    const names8 = ["DEV", "CI", "QA", "TEST", "UAT", "OK", "PRE", "PROD"];
    const spec = flowSpec(names8.map((name, i) => [name.toLowerCase(), i, 0, { name }] as const), names8.slice(1).map((name, i) => `${names8[i].toLowerCase()}>${name.toLowerCase()}`));
    const layout = layoutWide(spec);
    expect(layout.problems).toEqual([]);
    expect(boxOf(layout, "ci").width).toBeLessThan(80);
    // Linked to the row under it, the same box has room for a link off its centre.
    const below = changed(spec, (copy) => {
      copy.nodes.push({ id: "log", lane: "l", col: 1, row: 1, name: "log" });
      copy.links.push({ from: "ci", to: "log" });
    });
    expect(boxOf(layoutWide(below), "ci").width).toBe(80);
    // So has one linked both ways to its neighbour, or to a box further along its row: those links go under the boxes.
    for (const extra of [{ from: "ci", to: "dev" }, { from: "ci", to: "test" }]) expect(boxOf(layoutWide(changed(spec, (copy) => void copy.links.push(extra))), "ci").width, extra.to).toBe(80);
  });

  test("Too many columns", () => {
    const ids = Array.from({ length: 8 }, (_, i) => `n${i}`);
    const spec = flowSpec(ids.map((id, i) => [id, i, 0, { name: "abcdefghijklm" }] as const), ids.slice(1).map((id, i) => `${ids[i]}>${id}`));
    const { width, problems } = layoutWide(spec);
    expect(width).toBeGreaterThan(933);
    expect(problems).toEqual([{ path: "nodes", message: `the wide drawing is ${width} wide, at most 933: use fewer columns or shorter words` }]);
    expect(validateCoverSpec(spec)).toEqual(problems);
  });
});

describe("Standing drawing", () => {
  test("Order of reading", () => {
    const layout = layoutStanding(flowFixture("publish-subscribe"));
    expect(layout.width).toBe(tokens.bodyDiagram.flow.standingWidth);
    const down = [...layout.nodes].sort((a, b) => a.box.y - b.box.y);
    expect(down.map(({ node }) => node.id)).toEqual(["api", "ex", "q0", "q1", "q2", "c0", "c1", "c2"]);
    for (let i = 1; i < down.length; i++) expect(down[i].box.y).toBeGreaterThan(bottom(down[i - 1].box));
    expect(new Set(down.map(({ box }) => `${box.x} ${box.width}`)).size).toBe(1);
    expect(layout.lanes).toHaveLength(1);
    const { panel } = layout.lanes[0];
    const onPanel = down.filter(({ box }) => box.y > panel.y && bottom(box) < bottom(panel)).map(({ node }) => node.id);
    expect(onPanel).toEqual(["ex", "q0", "q1", "q2"]);
    // `col` and `row` do not count.
    const elsewhere = changed(flowFixture("publish-subscribe"), (copy) => copy.nodes.forEach((node, i) => Object.assign(node, { col: 11 - i, row: i })));
    expect(layoutStanding(elsewhere).nodes.map(({ box }) => box)).toEqual(layout.nodes.map(({ box }) => box));
  });
});
