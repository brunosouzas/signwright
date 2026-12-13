// Scenario tests of the board diagram: its three pieces (spec board-diagrams; change board-diagrams, task 2.3) and the
// checks and the output of its format (task 3.1). Each test title is the scenario it proves. The command and the
// goldens are in test/scripts/cover-board-diagram.test.ts.
import { describe, expect, test } from "vitest";
import * as P from "../../src/pieces/library";
import { coverTree, validateCoverSpec, type CoverOptions, type CoverSpec } from "../../src/pieces/cover";
import { lettersOf, widthOf } from "../../src/pieces/flow/measure";
import type { Drawn, SvgNode } from "../../src/pieces/node";
import { tokens } from "../../tokens/generated/tokens";

const { ink, white, panel } = tokens.color;
const only = (node: SvgNode | string): SvgNode => {
  if (typeof node === "string") throw new Error(`expected a node, found the text ${node}`);
  return node;
};
const childrenOf = (node: SvgNode): SvgNode[] => node.children.map(only);

describe("Board panel", () => {
  test("A state's body", () => {
    const drawn = P.boardPanel({ x: 10, y: 20, width: 700, height: 500 });
    expect(drawn.body).toHaveLength(1);
    expect(drawn.body[0]).toMatchObject({ tag: "rect", attrs: { x: 10, y: 20, width: 700, height: 500, rx: 33, fill: white, stroke: ink, "stroke-width": 10 } });
    expect(drawn.text).toEqual([]);
  });

  test("Too small", () => {
    expect(() => P.boardPanel({ x: 0, y: 0, width: 119, height: 120 })).toThrow(/^boardPanel: width: expected a number at least 120, found 119/);
    expect(() => P.boardPanel({ x: 0, y: 0, width: 120, height: 119 })).toThrow(/^boardPanel: height: /);
  });
});

describe("Board arrow", () => {
  const draw = (...points: [number, number][]): [line: SvgNode, head: SvgNode] => {
    const { body, text } = P.boardArrow({ points });
    expect([body.length, text.length]).toEqual([2, 0]);
    return [body[0], body[1]];
  };
  const d = (node: SvgNode): string => String(node.attrs.d);

  test("A way around", () => {
    const [line, head] = draw([0, 0], [0, 200], [900, 200], [900, 0]);
    expect(d(line)).toBe("M0 0L0 167Q0 200 33 200L867 200Q900 200 900 167L900 40");
    expect(line.attrs).toMatchObject({ fill: "none", stroke: ink, "stroke-width": 10 });
    expect(d(head)).toMatch(/^M900 0L(878|922) 40L(878|922) 40Z$/);
    expect(head.attrs).toMatchObject({ fill: ink, stroke: "none" });
    // To each side, the base of the head is 40 behind its tip and 44 wide.
    expect(d(draw([0, 0], [100, 0])[1])).toMatch(/^M100 0L60 -?22L60 -?22Z$/);
    expect(d(draw([100, 0], [0, 0])[1])).toMatch(/^M0 0L40 -?22L40 -?22Z$/);
    expect(d(draw([0, 0], [0, 100])[1])).toMatch(/^M0 100L-?22 60L-?22 60Z$/);
  });

  test("A short last step after a bend", () => {
    expect(d(draw([0, 0], [200, 0], [200, 50])[0])).toBe("M0 0L195 0Q200 0 200 5L200 10");
    expect(d(draw([0, 0], [200, 0], [200, 40])[0])).toBe("M0 0L200 0Q200 0 200 0L200 0");
    // A short step in the middle is shared by its two bends.
    expect(d(draw([0, 0], [200, 0], [200, 30], [400, 30])[0])).toBe("M0 0L185 0Q200 0 200 15L200 15Q200 30 215 30L360 30");
  });

  test("A step off the axes", () => {
    expect(() => P.boardArrow({ points: [[0, 0], [100, 50]] })).toThrow(/^boardArrow: points\[1\]: /);
    expect(() => P.boardArrow({ points: [[0, 0], [0, 0]] })).toThrow(/^boardArrow: points\[1\]: /);
  });

  test("A step back", () => {
    expect(() => P.boardArrow({ points: [[0, 0], [200, 0], [100, 0]] })).toThrow(/^boardArrow: points\[2\]: a step turns back/);
    expect(() => P.boardArrow({ points: [[0, 0], [0, 200], [0, 100], [100, 100]] })).toThrow(/^boardArrow: points\[2\]: a step turns back/);
    const stairs = (count: number): [number, number][] => Array.from({ length: count }, (_, i) => [Math.ceil(i / 2) * 100, Math.floor(i / 2) * 100]);
    expect(() => P.boardArrow({ points: stairs(20) })).not.toThrow();
    expect(() => P.boardArrow({ points: stairs(21) })).toThrow(/^boardArrow: points: expected at most 20/);
    // Two steps the same way are one longer step.
    expect(() => P.boardArrow({ points: [[0, 0], [100, 0], [200, 0]] })).not.toThrow();
  });

  test("No room for the head", () => {
    expect(() => P.boardArrow({ points: [[0, 0], [39, 0]] })).toThrow(/^boardArrow: points\[1\]: no room for the head: at least 40/);
    expect(() => P.boardArrow({ points: [[0, 0], [39, 0], [39, 40]] })).not.toThrow();
  });
});

describe("Board label", () => {
  const label = (extra: Partial<P.BoardLabelParams> = {}): Drawn => P.boardLabel({ x: 100, y: 200, lines: ["a"], room: 1000, ...extra });
  const group = (drawn: Drawn): SvgNode => {
    expect(drawn.text).toHaveLength(1);
    return drawn.text[0];
  };

  test("Code in words", () => {
    const [line] = childrenOf(group(label({ lines: ["(`resetTimeout`)"] })));
    expect(line.children).toMatchObject(["(", { tag: "tspan", attrs: { "font-family": tokens.font.mono }, children: ["resetTimeout"] }, ")"]);
    expect(group(label()).attrs).toMatchObject({ "font-family": tokens.font.sans, "font-size": 47, "font-weight": 400, "text-anchor": "start", fill: ink, stroke: "none" });
    // Lines go down, 1.28 of the size apart.
    const two = group(label({ lines: ["a", "b"], size: 100, bold: true, anchor: "end" }));
    expect(two.attrs).toMatchObject({ "font-size": 100, "font-weight": 700, "text-anchor": "end" });
    expect(childrenOf(two).map(({ attrs }) => [attrs.x, attrs.y])).toEqual([[100, 200], [100, 328]]);
  });

  test("A tone that is a fill", () => {
    const { fill } = group(label({ tone: "blocked" })).attrs;
    expect(fill).toBe(tokens.brand.light.blocked);
    expect(fill).not.toBe(tokens.color.state.blocked);
  });

  test("Turned label", () => {
    expect(group(label({ turn: "up" })).attrs.transform).toBe("rotate(-90 100 200)");
    expect(label({ turn: "up", backdrop: true }).body[0].attrs.transform).toBe("rotate(-90 100 200)");
    expect(group(label()).attrs).not.toHaveProperty("transform");
  });

  test("Wrong lines", () => {
    expect(() => label({ lines: [] })).toThrow(/^boardLabel: lines: /);
    expect(() => label({ lines: ["1", "2", "3", "4", "5", "6", "7"] })).toThrow(/^boardLabel: lines: /);
    expect(() => label({ lines: [""] })).toThrow(/^boardLabel: lines\[0\]: /);
    expect(() => label({ size: 15 })).toThrow(/^boardLabel: size: expected a number at least 16/);
    expect(() => label({ size: 201 })).toThrow(/^boardLabel: size: expected a number at most 200/);
  });

  test("Words on an arrow", () => {
    const width = widthOf(lettersOf("any failure"), { size: 47, bold: false });
    for (const [anchor, left] of [["start", 100], ["middle", 100 - width / 2], ["end", 100 - width]] as const) {
      const { body } = label({ lines: ["a", "any failure"], anchor, backdrop: true });
      expect(body).toHaveLength(2);
      const { attrs } = body[1];
      expect(attrs).toMatchObject({ fill: panel, stroke: "none" });
      expect(Number(attrs.x), anchor).toBeCloseTo(left - 48, 1);
      expect(Number(attrs.width), anchor).toBeCloseTo(width + 96, 1);
      // From 0.8 of the size over the base line to 0.25 under it.
      expect(Number(attrs.y), anchor).toBeCloseTo(200 + 1.28 * 47 - 0.8 * 47, 1);
      expect(Number(attrs.height), anchor).toBeCloseTo(1.05 * 47, 1);
    }
    expect(label().body).toEqual([]);
  });

  test("A hair too wide", () => {
    // The widest size whose line is 400.7 wide.
    const size = (400.7 / widthOf(lettersOf("any failure"), { size: 1000, bold: false })) * 1000;
    expect(() => label({ lines: ["any failure"], size, room: 400.2 })).toThrow(new RangeError("boardLabel: lines[0]: needs 401, has 400"));
    expect(() => label({ lines: ["any failure"], size, room: 400.8 })).not.toThrow();
    // Up for what it needs, down for what it has, however near the next unit.
    const near = (400.3 / 400.7) * size;
    expect(() => label({ lines: ["any failure"], size: near, room: 399.8 })).toThrow(new RangeError("boardLabel: lines[0]: needs 401, has 399"));
    // A bold line is wider.
    expect(() => label({ lines: ["any failure"], size, room: 400.8, bold: true })).toThrow(/^boardLabel: lines\[0\]: needs /);
  });

  test("Room forgotten", () => {
    expect(() => P.boardLabel({ x: 0, y: 0, lines: ["a"] } as never)).toThrow(/^boardLabel: room: missing required parameter/);
  });
});

// ---------- the format ----------

type Entry = Record<string, unknown>;
const words = (extra: Entry = {}): Entry => ({ piece: "boardLabel", x: 100, y: 100, lines: ["a"], room: 900, ...extra });
const drawing = (...pieces: unknown[]): Entry => ({ height: 1000, pieces });
const spec = (drawings: unknown, extra: Entry = {}): Entry => ({ id: "t", format: "board", title: "Title", description: "Description", drawings, ...extra });
const problems = (value: Entry, options?: CoverOptions): string[] => validateCoverSpec(value, options).map(({ path, message }) => `${path}: ${message}`);
const paths = (value: Entry): string[] => validateCoverSpec(value).map(({ path }) => path);
const valid = (): Entry => spec({ wide: drawing(words()), standing: drawing(words()) });
/** A line of label size 47 wider than 20 units. */
const tight = words({ lines: ["wide"], room: 20 });

describe("Board spec keys", () => {
  test("A drawing missing", () => {
    expect(problems(valid())).toEqual([]);
    expect(problems(spec({ wide: drawing(words()) }))).toEqual(["drawings.standing: missing required parameter"]);
    expect(problems(spec(undefined))).toEqual(["drawings: missing required parameter"]);
    expect(problems(spec([]))).toEqual(["drawings: expected an object with wide, standing, found []"]);
  });

  test("A piece of another family", () => {
    expect(problems(spec({ wide: drawing({ piece: "pill", x: 0 }), standing: drawing(words(), { piece: "rings" }) }))).toEqual([
      "drawings.standing.pieces[1].piece: not drawn on a board diagram",
      "drawings.wide.pieces[0].piece: not drawn on a board diagram",
    ]);
  });

  test("No piece at all", () => {
    const found = problems(spec({ wide: drawing({ piece: "boardRocket", fill: "#fff" }, {}, 3), standing: [] }));
    expect(found).toHaveLength(4);
    expect(found[0]).toBe("drawings.standing: expected an object with height, pieces, found []");
    expect(found[1]).toBe(`drawings.wide.pieces[0].piece: unknown piece "boardRocket" (expected one of ${P.PIECE_NAMES.join(", ")})`);
    expect(found[2]).toBe("drawings.wide.pieces[1].piece: missing required parameter");
    expect(found[3]).toBe("drawings.wide.pieces[2]: expected an object with piece and its parameters");
  });

  test("Cover keys", () => {
    const drawings = { wide: { ...drawing(words()), custom: {} }, standing: drawing(words()), tall: {} };
    expect(paths(spec(drawings, { rings: { cx: 0, cy: 0 }, background: "integrationClay", custom: { tag: "g" } }))).toEqual(["background", "custom", "drawings.tall", "drawings.wide.custom", "rings"]);
    expect(problems(spec(drawings, { rings: {} })).at(-1)).toBe("rings: unknown key (expected id, title, description, format, drawings, text)");
    expect(paths({ ...valid(), id: "T", title: " ", description: 3 })).toEqual(["description", "id", "title"]);
  });

  test("Empty drawing", () => {
    expect(problems(spec({ wide: drawing(words()), standing: { height: 0, pieces: [] } }))).toEqual([
      "drawings.standing.height: expected a number from 1 to 20000, found 0",
      "drawings.standing.pieces: expected 1 to 200 pieces, found 0",
    ]);
    expect(paths(spec({ wide: { height: 20001, pieces: Array.from({ length: 201 }, () => words()) }, standing: {} }))).toEqual(["drawings.standing.height", "drawings.standing.pieces", "drawings.wide.height", "drawings.wide.pieces"]);
    expect(problems(spec({ wide: { height: 20000, pieces: Array.from({ length: 200 }, () => words()) }, standing: drawing(words()) }))).toEqual([]);
  });
});

describe("Board diagram output", () => {
  const tree = (value: Entry, options?: CoverOptions): SvgNode => coverTree(value as unknown as CoverSpec, options);

  test("Lowest frame", () => {
    const low = spec({ wide: { height: 1, pieces: [{ piece: "boardPanel", x: 0, y: 0, width: 120, height: 120 }] }, standing: drawing(words()) });
    expect(problems(low)).toEqual([]);
    expect(tree(low).attrs).toMatchObject({ width: 930, height: 0.3, viewBox: "0 0 3100 1" });
  });

  test("Shapes in order, then words in order", () => {
    const chip = { piece: "boardChip", cx: 600, cy: 600, width: 400, height: 300, word: "A" };
    const pad = { piece: "boardPad", cx: 900, cy: 600, r: 60, text: "B" };
    const root = tree(spec({ wide: drawing(chip, pad, words({ lines: ["C"], backdrop: true })), standing: drawing(words()) }));
    const [title, desc, frame, ...drawn] = childrenOf(root);
    expect([title.tag, desc.tag]).toEqual(["title", "desc"]);
    expect(frame).toMatchObject({ tag: "rect", attrs: { width: 3100, height: 1000, rx: 46.67, fill: panel } });
    expect(drawn.slice(-3).map((node) => node.tag)).toEqual(["text", "text", "g"]);
    expect(drawn.at(-4)).toMatchObject({ tag: "rect", attrs: { fill: panel } });
    expect(JSON.stringify(root)).not.toContain(tokens.color.ring);
  });
});

describe("Board checks in order", () => {
  test("Both drawings have a problem", () => {
    const value = spec({ wide: drawing(tight), standing: drawing(words(), words(), words(), words(), tight) });
    expect(problems(value)).toEqual([expect.stringMatching(/^drawings\.standing\.pieces\[4\]\.lines\[0\]: needs \d+, has 20$/), expect.stringMatching(/^drawings\.wide\.pieces\[0\]\.lines\[0\]: needs \d+, has 20$/)]);
  });

  test("Room before size", () => {
    const at = (first: Entry) => spec({ wide: drawing(words()), standing: drawing(first, words({ size: 39 })) });
    expect(paths(at(tight))).toEqual(["drawings.standing.pieces[0].lines[0]"]);
    expect(problems(at(words()))).toEqual(["drawings.standing.pieces[1].size: shows under 12 px: at least 40"]);
    // A colour literal or an unknown text key is a problem of the first step.
    expect(paths({ ...at(words()), title: "#fff" })).toEqual(["title"]);
    expect(problems({ ...at(words()), title: "@gone", text: { pt: { a: "b" } } }, { lang: "pt" })).toEqual(["title: unknown text key gone"]);
    expect(problems({ ...at(words({ lines: "@gone" })), text: { pt: { a: "b" } } }, { lang: "pt" })).toEqual(["drawings.standing.pieces[0].lines: unknown text key gone"]);
  });

  test("A refused parameter is one problem", () => {
    const entries = [{ piece: "boardSwitch", x: 0, y: 0, position: "close", state: "healthy" }, words({ lines: ["any failure"], room: 400, size: 470 }), words({ lines: ["any failure"], room: 400, size: "470" })];
    expect(paths(spec({ wide: drawing(words()), standing: drawing(...entries) }))).toEqual(["drawings.standing.pieces[0].position", "drawings.standing.pieces[1].size", "drawings.standing.pieces[2].size"]);
  });

  test("The phone drawing fails", () => {
    for (const layout of ["wide", "standing"] as const) {
      expect(problems(spec({ wide: drawing(words()), standing: drawing(words(), tight) }), { layout })).toEqual([expect.stringMatching(/^drawings\.standing\.pieces\[1\]\.lines\[0\]: needs /)]);
    }
  });

  test("One language does not fit", () => {
    const text = { pt: { wait: "tempo de espera" }, en: { wait: "tempo de espera expirado" } };
    const value = { ...spec({ wide: drawing(words()), standing: drawing(words({ lines: ["@wait"], room: 400 })) }), text };
    const needs = Math.ceil(widthOf(lettersOf(text.en.wait), { size: 47, bold: false }));
    expect(widthOf(lettersOf(text.pt.wait), { size: 47, bold: false })).toBeLessThan(400);
    expect(problems(value, { lang: "pt" })).toEqual([]);
    expect(problems(value, { lang: "en" })).toEqual([`drawings.standing.pieces[0].lines[0]: needs ${needs}, has 400`]);
  });
});

describe("Words of a board diagram", () => {
  const both = (...pieces: Entry[]): Entry => spec({ wide: drawing(...pieces), standing: drawing(...pieces) });
  const standing = (...pieces: Entry[]): Entry => spec({ wide: drawing(words()), standing: drawing(...pieces) });

  test("Small words in the wide drawing", () => {
    expect(problems(both(words({ size: 46 })))).toEqual(["drawings.wide.pieces[0].size: shows under 12 px: at least 47"]);
    expect(problems(both(words({ size: 47 }), words()))).toEqual([]);
  });

  test("Small words on a part", () => {
    const chip = (extra: Entry = {}): Entry => ({ piece: "boardChip", cx: 500, cy: 500, width: 300, height: 300, word: "A", ...extra });
    const card = (extra: Entry = {}): Entry => ({ piece: "boardCard", cx: 500, cy: 500, ...extra });
    const pad = (extra: Entry = {}): Entry => ({ piece: "boardPad", cx: 500, cy: 500, ...extra });
    expect(problems(standing(chip({ wordSize: 39 }), card({ text: "400", height: 60 }), pad({ text: "1" }), pad({ text: "1", textSize: 39 })))).toEqual([
      "drawings.standing.pieces[0].wordSize: shows under 12 px: at least 40",
      "drawings.standing.pieces[1].height: shows under 12 px: at least 65",
      "drawings.standing.pieces[2].r: shows under 12 px: at least 39",
      "drawings.standing.pieces[3].textSize: shows under 12 px: at least 40",
    ]);
    // What a message names is large enough, and a part without words is any size.
    expect(problems(standing(chip({ wordSize: 40 }), card({ text: "400", height: 65 }), pad({ text: "1", r: 39 }), pad({ text: "1", textSize: 40 }), card({ height: 60 }), pad({ r: 20 })))).toEqual([]);
    expect(paths(both(card({ text: "4", height: 75 }), pad({ text: "1", r: 44 })))).toEqual(["drawings.wide.pieces[0].height", "drawings.wide.pieces[1].r"]);
    expect(problems(both(chip(), card({ text: "4" }), card({ text: "4", height: 76 }), pad({ text: "1", r: 45 })))).toEqual([]);
  });

  test("Out of the frame", () => {
    const wide = "a long line of words";
    const width = widthOf(lettersOf(wide), { size: 47, bold: false });
    const out = (entry: Entry): string[] => problems(standing(entry));
    const leaves = ["drawings.standing.pieces[0].lines[0]: leaves the frame"];
    expect(out(words({ lines: [wide], x: 1000 }))).toEqual(leaves);
    expect(out(words({ y: 10 }))).toEqual(leaves);
    expect(out(words({ y: 990 }))).toEqual(leaves);
    expect(out(words({ lines: ["a", "b", "c"], y: 890 }))).toEqual(["drawings.standing.pieces[0].lines[2]: leaves the frame"]);
    // Both problems of one label are printed.
    expect(out(words({ y: 10, size: 39 }))).toEqual([...leaves, "drawings.standing.pieces[0].size: shows under 12 px: at least 40"]);
    // The anchor moves the line.
    expect(out(words({ lines: [wide], x: 1140 - width - 1 }))).toEqual([]);
    expect(out(words({ lines: [wide], x: width - 1, anchor: "end" }))).toEqual(leaves);
    expect(out(words({ lines: [wide], x: width + 1, anchor: "end" }))).toEqual([]);
    expect(out(words({ lines: [wide], x: width / 2 - 1, anchor: "middle" }))).toEqual(leaves);
    // Turned, a line runs up from its place, and its height is across.
    const turned = (extra: Entry) => words({ lines: [wide], turn: "up", ...extra });
    expect(out(turned({ y: width - 1 }))).toEqual(leaves);
    expect(out(turned({ y: width + 1 }))).toEqual([]);
    expect(out(turned({ y: 999, x: 30 }))).toEqual(leaves);
    expect(out(turned({ y: 999, x: 1135 }))).toEqual(leaves);
    expect(problems(spec({ wide: drawing(words()), standing: { height: 300, pieces: [turned({ y: 150, x: 500, anchor: "middle" })] } }))).toEqual(leaves);
  });
});
