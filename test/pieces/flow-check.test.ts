// Unit tests of the words of a flow diagram and of its problems (spec
// flow-diagrams, "Name of a lane", "Words on a drawing", "Both drawings
// checked"; change flow-diagram-format, task 2.5). Each test title is the spec
// scenario it proves.
import { describe, expect, test } from "vitest";
import { validateCoverSpec } from "../../src/pieces/cover";
import { placeWords, touched, type Scene } from "../../src/pieces/flow/check";
import { enters, overlap, stretches } from "../../src/pieces/flow/geometry";
import { layoutStanding, layoutWide } from "../../src/pieces/flow/layout";
import { widthOf } from "../../src/pieces/flow/measure";
import { boxOf, changed, FLOW_FIXTURES, flowFixture, flowSpec, linkOf, rawFixture } from "./flow-fixtures";

const problems = (spec: unknown): string[] => validateCoverSpec(spec).map(({ path, message }) => `${path}: ${message}`);

describe("Name of a lane", () => {
  const entering = (name: string) =>
    flowSpec([["a", 0], ["b", 0, 0, { lane: "m" }]], ["a>b"], { lanes: [{ id: "l" }, { id: "m", name }] });

  test("A link over the name", () => {
    const spec = entering("branch de release");
    const layout = layoutWide(spec);
    const { way } = linkOf(layout, "a", "b");
    expect(way).toHaveLength(2);
    expect(way[0][0]).toBe(way[1][0]);
    const [{ nameBox, panel }] = layout.lanes;
    expect(nameBox.x).toBeGreaterThan(way[0][0]);
    expect(nameBox.x + nameBox.width).toBeLessThanOrEqual(panel.x + panel.width);
    expect(nameBox.y).toBeGreaterThan(panel.y);
    expect(problems(spec)).toEqual([]);
  });

  test("A name wider than a phone", () => {
    expect(problems(entering("m".repeat(49)))).toEqual(["lanes[1].name: does not fit the standing drawing"]);
  });
});

describe("Words on a drawing", () => {
  test("The fixtures are clean", () => {
    for (const name of FLOW_FIXTURES) {
      for (const lang of ["pt", "en"] as const) {
        for (const layout of [layoutWide, layoutStanding]) expect(layout(flowFixture(name, lang)).problems, `${name} ${lang}`).toEqual([]);
        expect(validateCoverSpec(rawFixture(name), { lang })).toEqual([]);
      }
    }
  });

  test.each(FLOW_FIXTURES)("No word of a link touches anything (%s)", (name) => {
    // Computed from the layout, apart from the check that placed the words.
    for (const layout of [layoutWide(flowFixture(name)), layoutStanding(flowFixture(name))]) {
      for (const { link, rows } of layout.words) {
        for (const { box } of rows) {
          expect(layout.nodes.filter((node) => overlap(box, node.box)).map(({ node }) => node.id), link).toEqual([]);
          expect(layout.lanes.filter(({ nameBox }) => overlap(box, nameBox)), link).toEqual([]);
          expect(layout.words.filter((other) => other.link !== link && other.rows.some((row) => overlap(box, row.box))), link).toEqual([]);
          expect(layout.links.filter((other) => stretches(other.way).some((stretch) => enters(stretch, box))), link).toEqual([]);
        }
      }
    }
  });

  test("Words move to the other side", () => {
    for (const lang of ["pt", "en"] as const) {
      const layout = layoutWide(flowFixture("dead-letter-path", lang));
      const wordsOf = (link: string) => layout.words.find((words) => words.link === link)!.rows;
      const delivery = linkOf(layout, "q", "c").way[0][0];
      const nack = linkOf(layout, "c", "q").way[0][0];
      for (const { box } of wordsOf("q-c")) expect(box.x + box.width).toBeLessThan(delivery);
      for (const { box } of wordsOf("c-q")) expect(box.x).toBeGreaterThan(nack);
    }
  });

  const empty: Scene = { frame: { x: 0, y: 0, width: 400, height: 200 }, boxes: new Map(), badges: new Map(), names: new Map(), words: [], ways: [] };
  const first = placeWords(["first words"], 40, 60, "start")!;

  test("Words over words", () => {
    const later = placeWords(["later"], 60, 64, "start")!;
    expect(touched(later, empty)).toBeUndefined();
    expect(touched(later, { ...empty, words: [{ link: "a-b", rows: first }] })).toBe("the words of a-b");
    // In a drawing: one problem, at the later link, naming the other. The words of the outer links take the outer sides;
    // those of the link between them have no side left.
    const spec = flowSpec([["a", 0], ["b", 0, 1], ["c", 1], ["d", 1, 1], ["e", 2], ["f", 2, 1]], ["a>b", "e>f", "c>d"]);
    const worded = changed(spec, (copy) => copy.links.forEach((link) => void (link.words = ["m".repeat(14)])));
    expect(layoutWide(worded).problems).toEqual([{ path: "links[2].words", message: "touch the words of e-f in the wide drawing" }]);
  });

  test("What the words touch, in order", () => {
    const here = { x: 50, y: 50, width: 20, height: 20 };
    const all: Scene = { frame: { x: 60, y: 0, width: 300, height: 200 }, boxes: new Map([["b", here]]), badges: new Map([["s", here]]), names: new Map([["m", here]]), words: [{ link: "a-b", rows: first }], ways: [[[0, 55], [300, 55]]] };
    const without = (...keys: (keyof Scene)[]): Scene => ({ ...all, ...Object.fromEntries(keys.map((key) => [key, empty[key]])) });
    expect(touched(first, all)).toBe("the frame");
    expect(touched(first, without("frame"))).toBe("the box b");
    expect(touched(first, without("frame", "boxes"))).toBe("the box s");
    expect(touched(first, without("frame", "boxes", "badges"))).toBe("the lane m");
    expect(touched(first, without("frame", "boxes", "badges", "names"))).toBe("the words of a-b");
    expect(touched(first, without("frame", "boxes", "badges", "names", "words"))).toBe("a link");
    const own = [[0, 55], [300, 55]] as const;
    expect(touched(first, { ...empty, own })).toBe("their own link");
    expect(touched(first, { ...empty, own, ways: all.ways })).toBe("a link");
    expect(touched(first, empty)).toBeUndefined();
  });

  test("Words off their own link", () => {
    // The place after the box would put them over the bend of their own way.
    const back = flowSpec([["api", 0], ["v", 1], ["db", 1, 0, { lane: "m" }]], ["api>v", "v>db", "db>api"], { lanes: [{ id: "l" }, { id: "m" }] });
    Object.assign(back.links[2], { back: true, words: "try again" });
    const copies = flowSpec([["api", 0, 1], ["mq", 1, 0]], ["api>mq"]);
    copies.links[0].words = ["one copy per subscription", "publish"];
    // Two strings on a link that turns down: both over it.
    const down = flowSpec([["order-created", 1, 0], ["api", 0, 1]], ["order-created>api"]);
    down.links[0].words = ["no", "one copy per subscription"];
    for (const spec of [back, copies, down]) {
      const layout = layoutWide(spec);
      expect(layout.problems).toEqual([]);
      const [{ link, rows }] = layout.words;
      const { way } = layout.links.find((placed) => `${placed.link.from}-${placed.link.to}` === link)!;
      expect(stretches(way).filter((stretch) => rows.some(({ box }) => enters(stretch, box)))).toEqual([]);
    }
  });

  test("Words in rows of 220, then of 150", () => {
    const rowsIn = (words: string) => {
      const spec = flowSpec([["a", 0], ["b", 0, 1], ["c", 1], ["d", 1, 1]], ["c>d", "a>b"]);
      spec.links[1].words = words;
      const layout = layoutWide(spec);
      expect(layout.problems).toEqual([]);
      return layout.words[0].rows.map(({ row }) => widthOf(row, { size: 14, bold: true }));
    };
    const long = rowsIn(Array(12).fill("pedido").join(" "));
    expect(long.length).toBeGreaterThan(1);
    expect(Math.max(...long)).toBeLessThanOrEqual(220);
    expect(rowsIn("pedido")).toHaveLength(1);
    // A link between two others, some 170 from each: a row of 195 fits on neither side, two rows under 150 do.
    const name = "m".repeat(8);
    const spec = flowSpec(["a", "b", "c", "d", "e", "f"].map((id, i) => [id, Math.floor(i / 2), i % 2, { name }] as const), ["a>b", "e>f", "c>d"]);
    spec.links[2].words = "pedido pedido pedido pedido";
    const between = layoutWide(spec);
    expect(between.problems).toEqual([]);
    expect(between.words[0].rows).toHaveLength(2);
  });

  test("Words of a straight link over a badge", () => {
    const spec = flowSpec([["API", 0, 0, { name: "API" }], ["o", 0, 1, { name: "Orders", state: "healthy" }]].map((node) => [String(node[0]).toLowerCase(), ...node.slice(1)]) as never, ["api>o"]);
    spec.links[0].words = "one message for each order of the day";
    expect(problems(spec)).toEqual([]);
    // Over a named panel the words are far from the badge: the gap does not grow.
    const gap = (state?: "healthy") => {
      const named = flowSpec([["api", 0], ["o", 0, 0, { lane: "m", state }], ["z", 1, 0, { lane: "m" }]], ["api>o", "api>z"], { lanes: [{ id: "l" }, { id: "m", name: "Pedidos" }] });
      named.links[1].words = "entrega";
      return layoutStanding(named).lanes[0].panel.y;
    };
    expect(gap("healthy")).toBe(gap());
  });

  test("Words at the right beside a straight link", () => {
    const spec = flowSpec([["a", 0], ["b", 0, 1], ["c", 1, 1]], ["a>b", "a>c"]);
    for (const words of ["no, send it to the invalid message channel", "no, send it to the invalid message channel and stop there"]) {
      spec.links[1].words = words;
      for (const first of [undefined, "yes"]) {
        spec.links[0].words = first;
        expect(layoutStanding(spec).problems, `${words} / ${first}`).toEqual([]);
      }
    }
  });

  test("Words off the badges", () => {
    const layout = layoutStanding(flowFixture("invalid-message-channel"));
    const ok = boxOf(layout, "ok");
    const no = layout.words.find(({ link }) => link === "fi-inv")!.rows[0];
    // The badge of `ok` stands 10 over its box, at its right corner.
    expect(no.box.x + no.box.width).toBeGreaterThan(ok.x + ok.width - 20);
    expect(no.box.y + no.box.height).toBeLessThanOrEqual(ok.y - 10);
  });
});

describe("State of a node", () => {
  test("A name off the badge of its own box", () => {
    // With a note the name is high enough to meet the badge, which starts 20 left of the box's right edge.
    const spec = flowSpec([["a", 0, 0, { name: "invalid channel", icon: "store", note: "202", state: "blocked" }], ["b", 0, 1]], ["a>b"]);
    const layout = layoutWide(spec);
    const { box, names } = layout.nodes[0];
    expect(box.x + 45 + widthOf(names[0], { size: 16, bold: true })).toBeLessThan(box.x + box.width - 20);
  });
});

describe("Both drawings checked", () => {
  test("The phone drawing fails", () => {
    const spec = flowSpec([["a", 0, 0, { name: "m".repeat(40) }], ["b", 0, 1]], ["a>b"]);
    expect(layoutWide(spec).problems).toEqual([]);
    expect(problems(spec)).toEqual(["nodes[0].name: does not fit the standing drawing"]);
  });

  test("A note and a link's words that do not fit a phone", () => {
    const spec = flowSpec([["a", 0, 0, { note: "m".repeat(40) }], ["b", 0, 1]], ["a>b"]);
    spec.links[0].words = ["m".repeat(30)];
    expect(problems(spec)).toEqual(["links[0].words: does not fit the standing drawing", "nodes[0].note: does not fit the standing drawing"]);
  });
});
