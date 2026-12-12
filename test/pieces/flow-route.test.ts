// Unit tests of the ways of a flow diagram's links (spec flow-diagrams, "Way of
// a link in the wide drawing" and "Way of a link in the standing drawing";
// change flow-diagram-format, task 2.3). Each test title is the spec scenario it proves.
import { describe, expect, test } from "vitest";
import { validateCoverSpec } from "../../src/pieces/cover";
import { enters, grown, stretches, type Point } from "../../src/pieces/flow/geometry";
import { layoutStanding, layoutWide, type FlowLayout } from "../../src/pieces/flow/layout";
import { routeWide } from "../../src/pieces/flow/route";
import { boxOf, FLOW_FIXTURES, flowFixture, flowSpec, linkOf } from "./flow-fixtures";

/** Links that enter a box they do not join, by more than `by`. */
const crossed = (layout: FlowLayout, by = 0): string[] =>
  layout.links.flatMap(({ link, way }) =>
    layout.nodes.filter(({ node, box }) => node.id !== link.from && node.id !== link.to && stretches(way).some((stretch) => enters(stretch, grown(box, by)))).map(({ node }) => `${link.from}>${link.to} over ${node.id}`),
  );
const last = (way: readonly Point[]): Point => way[way.length - 1];

describe("Way of a link in the wide drawing", () => {
  test("Around a box", () => {
    const spec = flowSpec([["a", 0], ["b", 1], ["c", 2]], ["a>b", "b>c", "a>c"]);
    const layout = layoutWide(spec);
    const { way } = linkOf(layout, "a", "c");
    const b = boxOf(layout, "b");
    expect(crossed(layout)).toEqual([]);
    expect(Math.max(...way.map(([, y]) => y))).toBeGreaterThan(b.y + b.height);
    for (const [x, y] of way) {
      expect(x + layout.shift).toBeGreaterThan(0);
      expect(x + layout.shift).toBeLessThan(layout.width);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(layout.height);
    }
    expect(validateCoverSpec(spec)).toEqual([]);
  });

  test("Around a box of its own column, inside the frame", () => {
    const spec = flowSpec([["a", 0, 0], ["b", 0, 1], ["c", 0, 2]], ["a>b", "b>c", "a>c"]);
    // As wide as the drawing may be, so the frame has no spare room at the sides.
    spec.nodes[1].name = "m".repeat(54);
    const layout = layoutWide(spec);
    const { way } = linkOf(layout, "a", "c");
    const b = boxOf(layout, "b");
    expect(layout.width).toBeGreaterThan(800);
    expect(crossed(layout, 8)).toEqual([]);
    const right = Math.max(...way.map(([x]) => x));
    expect(right).toBeGreaterThan(b.x + b.width);
    expect(layout.width).toBeGreaterThanOrEqual(right + 20);
  });

  test("At least 8 from a box it does not join", () => {
    const box = (x: number, y: number) => ({ x, y, width: 100, height: 60 });
    const spec = flowSpec([["a", 0], ["b", 1, 1], ["near", 1]], ["a>b"]);
    // Out by the side and in by the top, the first way, goes down at 250 or 24 from it: `near` starts 6 right of 226.
    const wayPast = (x: number) => routeWide(spec, new Map([["a", box(0, 0)], ["b", box(200, 200)], ["near", { ...box(x, 60), width: 18 }]]), 400).get(0)!;
    expect(wayPast(232)[1][0]).toBe(274);
    expect(wayPast(234)[1][0]).toBe(226);
  });

  test("At least 12 from a parallel stretch", () => {
    // a>b runs down at 50; c and d, small, are beside it, so c>d runs down near it.
    const wide = (y: number) => ({ x: 0, y, width: 100, height: 60 });
    const small = (middle: number, y: number) => ({ x: middle - 3, y, width: 6, height: 20 });
    const spec = flowSpec([["a", 0], ["b", 0, 3], ["c", 1, 1], ["d", 1, 2]], ["a>b", "c>d"]);
    const second = (middle: number) => routeWide(spec, new Map([["a", wide(0)], ["b", wide(300)], ["c", small(middle, 100)], ["d", small(middle, 200)]]), 600).get(1)![0][0];
    expect(second(61)).not.toBe(61);
    expect(second(62)).toBe(62);
  });

  test("At least 6 from a badge", () => {
    const box = (x: number, y: number) => ({ x, y, width: 100, height: 60 });
    // a>b goes down at 250; a badge of another box, its box apart, is beside it.
    const spec = flowSpec([["a", 0], ["b", 1, 1]], ["a>b"]);
    const past = (x: number) => routeWide(spec, new Map([["a", box(0, 0)], ["b", box(200, 200)]]), 400, new Map([["c", { x, y: 100, width: 28, height: 28 }]])).get(0)![1][0];
    expect(past(255)).not.toBe(250);
    expect(past(256)).toBe(250);
  });

  test("On a side of a narrow box", () => {
    const spec = flowSpec([["ui", 0], ["db", 0, 1], ["x", 2], ["ok", 3], ["end", 3, 1, { state: "healthy" }]], ["ui>db", "db>ui", "x>db", "ok>end", "end>ok"]);
    spec.links[1].back = true;
    const layout = layoutWide(spec);
    expect(layout.problems).toEqual([]);
    for (const { link, way } of layout.links) {
      for (const [id, [x, y]] of [[link.from, way[0]], [link.to, last(way)]] as const) {
        const { x: left, y: top, width, height } = boxOf(layout, id);
        // On the straight part of a side: the corners have a radius of 12.
        const onSide = (x === left || x === left + width) && y >= top + 12 && y <= top + height - 12;
        const onEnd = (y === top || y === top + height) && x >= left + 12 && x <= left + width - 12;
        expect(onSide || onEnd, `${link.from}>${link.to} at ${id}`).toBe(true);
      }
    }
    // Both links between `ok` and `end` have room on their facing sides.
    for (const ends of [["ok", "end"], ["end", "ok"], ["ui", "db"], ["db", "ui"]]) expect(linkOf(layout, ends[0], ends[1]).way).toHaveLength(2);
    // The head into `end` is clear of its badge, which starts 20 left of the right edge.
    const end = boxOf(layout, "end");
    expect(last(linkOf(layout, "ok", "end").way)[0] + 6).toBeLessThanOrEqual(end.x + end.width - 20);
  });

  test("Three links into one box", () => {
    const layout = layoutWide(flowFixture("invalid-message-channel"));
    const box = boxOf(layout, "inv");
    const sideOf = ([x, y]: Point): string => (y === box.y ? "top" : y === box.y + box.height ? "bottom" : x === box.x ? "left" : "other");
    expect(["ct", "js", "fi"].map((from) => sideOf(last(linkOf(layout, from, "inv").way)))).toEqual(["top", "left", "bottom"]);
  });

  test("A link that goes back", () => {
    const layout = layoutWide(flowFixture("orders-api-delivery"));
    const { way } = linkOf(layout, "prod", "main");
    const [prod, main] = [boxOf(layout, "prod"), boxOf(layout, "main")];
    const right = Math.max(...layout.lanes.map(({ panel }) => panel.x + panel.width));
    expect(way[0]).toEqual([prod.x + prod.width, prod.y + prod.height / 2]);
    expect(way[1][0]).toBeGreaterThan(right);
    expect(way[2][0]).toBe(way[1][0]);
    expect(way[2][1]).toBeLessThan(layout.lanes[0].panel.y);
    expect(last(way)[1]).toBe(main.y);
    expect(last(way)[0]).toBeGreaterThan(main.x);
    expect(last(way)[0]).toBeLessThan(main.x + main.width);
  });

  test("No way left", () => {
    const ids = Array.from({ length: 8 }, (_, i) => `n${i}`);
    const spec = flowSpec(ids.map((id, i) => [id, 0, i] as const), ids.flatMap((from, i) => ids.slice(i + 1).map((to) => `${from}>${to}`)));
    const layout = layoutWide(spec);
    const lost = layout.problems.filter(({ path }) => /^links\[\d+\]$/.test(path));
    expect(lost.length).toBeGreaterThan(0);
    for (const { path, message } of lost) {
      const { from, to } = spec.links[Number(/\d+/.exec(path)![0])];
      expect(message).toBe(`no free way from ${from} to ${to} in the wide drawing: move a node to another column or row`);
    }
    // What has a way is still clear of every other box.
    expect(crossed(layout)).toEqual([]);
  });

  test.each(FLOW_FIXTURES)("Clear of boxes and of other links (%s)", (name) => {
    const layout = layoutWide(flowFixture(name));
    expect(crossed(layout, 8)).toEqual([]);
    const close = layout.links.flatMap((one, i) =>
      layout.links.slice(i + 1).flatMap((other) =>
        stretches(one.way).flatMap((a) =>
          stretches(other.way)
            .filter((b) => {
              // The same direction, nearer than 12 and side by side for more than a touch.
              for (const [across, along] of [[0, 1], [1, 0]] as const) {
                if (a[0][across] !== a[1][across] || b[0][across] !== b[1][across]) continue;
                const shared = Math.min(Math.max(a[0][along], a[1][along]), Math.max(b[0][along], b[1][along])) - Math.max(Math.min(a[0][along], a[1][along]), Math.min(b[0][along], b[1][along]));
                if (Math.abs(a[0][across] - b[0][across]) < 12 && shared > 2) return true;
              }
              return false;
            })
            .map(() => `${one.link.from}>${one.link.to} beside ${other.link.from}>${other.link.to}`),
        ),
      ),
    );
    expect(close).toEqual([]);
  });
});

describe("Way of a link in the standing drawing", () => {
  test("Straight links and a shared rail", () => {
    const layout = layoutStanding(flowFixture("invalid-message-channel"));
    const first = linkOf(layout, "req", "ct").way;
    expect(first).toHaveLength(2);
    expect(first[0][0]).toBe(first[1][0]);
    const right = boxOf(layout, "inv").x + boxOf(layout, "inv").width;
    const rails = ["ct", "js", "fi"].map((from) => linkOf(layout, from, "inv").way[1][0]);
    expect(new Set(rails).size).toBe(1);
    expect(rails[0]).toBeGreaterThan(right);
  });

  test("Into a named lane", () => {
    const layout = layoutStanding(flowFixture("publish-subscribe"));
    const { way } = linkOf(layout, "api", "ex");
    expect(way).toHaveLength(4);
    expect(way[1][0]).toBeLessThan(boxOf(layout, "api").x);
    const { nameBox } = layout.lanes[0];
    expect(nameBox.y).toBeGreaterThan(boxOf(layout, "api").y + boxOf(layout, "api").height);
    expect(nameBox.y + nameBox.height).toBeLessThan(boxOf(layout, "ex").y);
  });

  test("Rails from the shortest link out, parted at a side they share", () => {
    const spec = flowSpec(["a", "b", "c", "d", "e"].map((id, i) => [id, i] as const), ["a>b", "a>e", "b>d", "d>b"]);
    const layout = layoutStanding(spec);
    const right = boxOf(layout, "a").x + boxOf(layout, "a").width;
    expect(linkOf(layout, "b", "d").way[1][0]).toBeLessThan(linkOf(layout, "a", "e").way[1][0]);
    expect(linkOf(layout, "b", "d").way[1][0]).toBeGreaterThan(right);
    const middle = boxOf(layout, "b").y + boxOf(layout, "b").height / 2;
    expect([linkOf(layout, "b", "d").way[0][1], last(linkOf(layout, "d", "b").way)[1]]).toEqual([middle + 10, middle - 10]);
  });

  test("Too many rails", () => {
    const ids = Array.from({ length: 14 }, (_, i) => `n${i}`);
    const spec = flowSpec(ids.map((id, i) => [id, i % 2, Math.floor(i / 2)] as const), ids.slice(0, 7).map((id, i) => `${id}>${ids[i + 7]}`));
    expect(layoutStanding(spec).problems).toEqual([{ path: "links", message: "the standing drawing needs 7 rails, at most 6" }]);
    expect(validateCoverSpec(spec)).toContainEqual({ path: "links", message: "the standing drawing needs 7 rails, at most 6" });
  });

  test("Links with a box in common and no shared end take two rails", () => {
    // a>c and b>d cross between b and c; a>c and d>f have no box in common.
    const spec = flowSpec(["a", "b", "c", "d", "e", "f"].map((id, i) => [id, i] as const), ["a>b", "a>c", "b>d", "d>f"]);
    const railOf = (from: string, to: string) => linkOf(layoutStanding(spec), from, to).way[1][0];
    expect(railOf("a", "c")).not.toBe(railOf("b", "d"));
    expect(railOf("a", "c")).toBe(railOf("d", "f"));
  });
});
