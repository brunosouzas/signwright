// The objects of a story on the circuit board (spec circuit-motion; change
// shared-board-objects, task 1.2; ADR 0027). Each is rendered to static markup,
// without Remotion or fonts, and read back as shapes.
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { CodeScreen, COLORS, Folder, GoStamp, Lens, QuestionMark, QuestionSheet, RequestBubble, type CodeScreenProps, type QuestionSheetProps, type RequestBubbleProps } from "../../src/brand/circuit/index.ts";
import { tokens } from "../../tokens/generated/tokens.ts";

const html = <P extends object>(type: FunctionComponent<P>, props: P) => renderToStaticMarkup(createElement(type, props));
const BAR = tokens.illustration.textBar;

type Shape = { tag: string; attrs: Record<string, string> };
const shapes = (markup: string): Shape[] =>
  [...markup.matchAll(/<(rect|circle|path|text|g)\b([^>]*)>/g)].map((m) => ({ tag: m[1]!, attrs: Object.fromEntries([...m[2]!.matchAll(/([a-z-]+)="([^"]*)"/gi)].map((a) => [a[1]!, a[2]!])) }));
const role = (markup: string, name: string) => shapes(markup).filter((shape) => shape.attrs["data-role"] === name).map((shape) => shape.attrs);
const words = (markup: string) => [...markup.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!);
const word = (markup: string, text: string) => shapes(markup.slice(0, markup.indexOf(`>${text}<`) + 1)).at(-1)!.attrs;
const box = (attrs: Record<string, string>) => [attrs.x, attrs.y, attrs.width, attrs.height].map(Number);

const bubble = (props: Partial<RequestBubbleProps> = {}) =>
  html(RequestBubble, { read: { x: 210, y: 110, w: 540, h: 196 }, asked: { x: 32, y: 216, w: 118, h: 80 }, small: 0, lines: ["We need an API that", "returns the status."], who: "Logistics team", whoLines: ["Logistics", "team"], ...props });
const rows = ["Order number", "Response", "Access"].map((subject, i) => ({ question: `${subject}?`, settled: subject, answer: `answer ${i + 1}` }));
const sheet = (props: Partial<QuestionSheetProps> = {}) => html(QuestionSheet, { x: 196, y: 101, w: 446, h: 180, name: "proposal.md", rows, written: 3, answered: 0, ...props });
/** The rows drawn, each as its kind, its opacity and its markup. */
const drawn = (markup: string) => markup.split(/(?=<g data-row=)/).slice(1).map((row) => ({ ...(/data-row="(\w+)" opacity="([\d.]+)"/.exec(row)!.slice(1) as unknown as [string, string]), markup: row }));
const screen = (props: Partial<CodeScreenProps> = {}) => html(CodeScreen, { x: 768, y: 138, w: 164, h: 236, name: "code", ...props });
const stamp = (size: number, word = "GO") => html(GoStamp, { x: 704, y: 96, size, word });

const given: Record<string, string> = {
  "request, read": bubble(),
  "request, half way": bubble({ small: 0.5 }),
  "request, asked": bubble({ small: 1 }),
  "question mark": html(QuestionMark, { x: 0, y: 0 }),
  "sheet, open": sheet(),
  "sheet, half answered": sheet({ answered: 1.5 }),
  "sheet, answered": sheet({ answered: 3 }),
  "sheet, before the questions": sheet({ written: 0.5, bars: [300, 240, 330] }),
  "code, empty": screen(),
  "code, written": screen({ lines: 6 }),
  folder: html(Folder, { x: 32, y: 213, name: "change" }),
  lens: html(Lens, { x: 91, y: 92 }),
  stamp: stamp(1),
};

describe("Objects of a story", () => {
  test("Objects at rest", () => {
    const states = Object.values(tokens.color.state);
    for (const [name, markup] of Object.entries(given)) {
      expect(markup, name).not.toMatch(/filter|[gG]radient/);
      if (name !== "stamp") for (const state of states) expect(markup, name).not.toContain(state);
    }
  });

  test("The same outside the board", () => {
    // With no fill of its own a shape would take black from a plain `svg`.
    for (const [name, markup] of Object.entries(given)) for (const { tag, attrs } of shapes(markup)) if (tag !== "g") expect(attrs.fill, `${name}: ${tag}`).toBeDefined();
  });

  // A change here is a change the owner approves from renders (AGENTS.md); then `vitest -u`.
  test.each(Object.entries(given))("The approved drawing: %s", (_, markup) => {
    expect(markup.replace(/></g, ">\n<")).toMatchSnapshot();
  });
});

describe("Request bubble", () => {
  const start = (markup: string) => /d="M ([\d.]+) ([\d.]+) H ([\d.]+)/.exec(markup)!.slice(1).map(Number);

  test("Read, then asked", () => {
    const read = bubble();
    expect(words(read)).toEqual(["We need an API that", "returns the status.", "Logistics team"]);
    expect(role(read, "bar")).toEqual([]);
    expect([word(read, "returns the status.")["font-size"], word(read, "Logistics team")["font-size"], word(read, "Logistics team").fill]).toEqual(["34", "26", COLORS.text]);
    // The corners are 18 round, then 12.
    expect(start(read)).toEqual([210 + 18, 110, 750 - 18]);
    const asked = bubble({ small: 1 });
    expect(words(asked)).toEqual(["Logistics", "team"]);
    expect(role(asked, "bar")).toHaveLength(1);
    expect(asked).toContain(`fill="${BAR}"`);
    expect(start(asked)).toEqual([32 + 12, 216, 150 - 12]);
    expect([word(asked, "Logistics"), word(asked, "team")].map((w) => [w.x, w.y, w["text-anchor"]])).toEqual([["91", "352", "middle"], ["91", "381", "middle"]]);
  });

  test("Half way", () => {
    const half = bubble({ small: 0.5 });
    expect(start(half)).toEqual([121 + 15, 163, 121 + 329 - 15]);
    expect([words(half), role(half, "bar"), role(half, "words")]).toEqual([[], [], []]);
    // The words are gone at a quarter and the bar starts at three.
    expect(role(bubble({ small: 0.125 }), "words")[0]!.opacity).toBe("0.5");
    expect(words(bubble({ small: 0.25 }))).toEqual([]);
    expect(words(bubble({ small: 0.75 }))).toEqual([]);
    expect(role(bubble({ small: 0.875 }), "bar")[0]!.opacity).toBe("0.5");
  });

  test("Someone with no words", () => {
    const owner = bubble({ small: 1, lines: [], who: "", whoLines: [] });
    expect(words(owner)).toEqual([]);
    expect(role(owner, "bar")).toHaveLength(1);
  });
});

describe("Question sheet", () => {
  test("A question and its answer", () => {
    const markup = sheet({ written: 2, answered: 1 });
    const [first, second, ...rest] = drawn(markup);
    expect(rest).toEqual([]);
    expect([first![0], words(first!.markup)]).toEqual(["answered", ["Order number", "answer 1"]]);
    expect(role(first!.markup, "check")).toHaveLength(1);
    expect([second![0], words(second!.markup)]).toEqual(["open", ["?", "Response?"]]);
    expect(role(second!.markup, "check")).toEqual([]);
    // The middles of the rows: 40 below the top, then 46 apart; a baseline is 8 under.
    expect([word(markup, "Order number").y, word(markup, "Response?").y]).toEqual(["149", "195"]);
    expect(word(markup, "answer 1")).toMatchObject({ x: "620", "text-anchor": "end", fill: COLORS.ink });
    expect(word(markup, "proposal.md")).toMatchObject({ y: "87", "font-size": "26", fill: COLORS.text });
  });

  test("Nothing written", () => {
    const markup = sheet({ written: 0 });
    expect([words(markup), drawn(markup), role(markup, "bar")]).toEqual([["proposal.md"], [], []]);
    expect(box(role(markup, "body")[0]!)).toEqual([196, 101, 446, 180]);
  });

  test("Half answered", () => {
    const [first] = drawn(sheet({ written: 2, answered: 0.5 }));
    expect(words(first!.markup)).toEqual(["?", "Order number", "answer 1"]);
    expect(first!.markup).toMatch(/<g opacity="0.5"><g data-part="question">/);
    expect(first!.markup).toMatch(/<g opacity="0.5"><text[^>]*>answer 1<\/text><path data-role="check"/);
    expect(first!.markup).toMatch(/<\/g><\/g><text[^>]*>Order number</);
    expect(first![1]).toBe("1");
  });

  test("Answered before it is written", () => {
    expect(drawn(sheet({ written: 1, answered: 2 })).map((row) => words(row.markup))).toEqual([["Order number", "answer 1"]]);
  });

  test("Before the questions", () => {
    const markup = sheet({ written: 1.5, bars: [300, 240, 330] });
    expect(role(markup, "bar").map((bar) => [bar.width, bar.opacity, bar.fill])).toEqual([["240", "0.5", BAR], ["330", "1", BAR]]);
    expect(drawn(markup).map((row) => row[1])).toEqual(["1", "0.5"]);
  });

  test("A bar too many", () => {
    for (const bars of [[1, 2, 3, 4], [1, 2]]) {
      expect(() => sheet({ bars })).toThrow(RangeError);
      expect(() => sheet({ bars })).toThrow(new RegExp(`bars .*found ${bars.length}$`));
    }
  });
});

describe("Code screen", () => {
  test("Lines of code", () => {
    const widths = (lines: number) => role(screen({ lines }), "line").map((line) => Number(line.width));
    const all = widths(6);
    expect(all).toHaveLength(6);
    expect(widths(2.5)).toEqual([all[0], all[1], all[2]! / 2]);
    // It grows from its left end.
    expect(role(screen({ lines: 2.5 }), "line")[2]!.x).toBe(role(screen({ lines: 6 }), "line")[2]!.x);
    expect(role(screen({ lines: 6 }), "line").every((line) => line.fill === COLORS.line)).toBe(true);
  });

  test("An empty screen", () => {
    const markup = screen({ children: createElement("text", { fill: COLORS.text }, "picks a format") });
    expect([role(markup, "line"), words(markup)]).toEqual([[], ["code", "picks a format"]]);
    expect(role(markup, "body")[0]!.fill).toBe(COLORS.body);
    // Over the lines, when it has them.
    const both = screen({ lines: 6, children: createElement("text", null, "picks a format") });
    expect(both.indexOf("picks a format")).toBeGreaterThan(both.lastIndexOf('data-role="line"'));
  });
});

describe("Folder and lens", () => {
  test("A folder and its name", () => {
    const named = html(Folder, { x: 32, y: 213, name: "change" });
    expect(word(named, "change")).toMatchObject({ x: "91", y: "333", "text-anchor": "middle", "font-size": "26" });
    const d = role(named, "body")[0]!.d!;
    // From the left edge under its corner: the tab, the step, the top, the right side and back.
    expect(d).toBe("M 32 221 a 8 8 0 0 1 8 -8 h 32 l 12 13 h 58 a 8 8 0 0 1 8 8 v 57 a 8 8 0 0 1 -8 8 h -102 a 8 8 0 0 1 -8 -8 Z");
    expect([32 + 8 + 32 + 12 + 58 + 8, 221 - 8 + 13 + 8 + 57 + 8]).toEqual([150, 299]);
    expect(words(html(Folder, { x: 32, y: 213 }))).toEqual([]);
  });

  test("A lens over a sheet", () => {
    const [ink, inkGlass, light, lightGlass] = shapes(html(Lens, { x: 91, y: 92 })).slice(1).map(({ attrs }) => attrs);
    for (const [under, over] of [[ink!, light!], [inkGlass!, lightGlass!]]) {
      expect([under!.stroke, over!.stroke, under!.fill, over!.fill]).toEqual([COLORS.ink, COLORS.text, "none", "none"]);
      expect([under!.d, under!.r]).toEqual([over!.d, over!.r]);
      expect(Number(under!["stroke-width"])).toBeGreaterThan(Number(over!["stroke-width"]));
    }
  });
});

describe("GO stamp", () => {
  test("The approval", () => {
    const markup = stamp(1);
    expect(markup).toContain('transform="translate(704 96) rotate(-9) scale(1)"');
    expect(role(markup, "body")[0]).toMatchObject({ r: "41", fill: COLORS.ok, stroke: COLORS.ink });
    expect([words(markup), word(markup, "GO").fill]).toEqual([["GO"], COLORS.ink]);
    expect(shapes(markup).map((shape) => shape.tag)).toEqual(["g", "circle", "text"]);
  });

  test("Before it lands", () => {
    expect(stamp(0.5)).toBe(stamp(1).replace("scale(1)", "scale(0.5)"));
  });

  test("A stamp with no word", () => {
    expect(() => stamp(1, "")).toThrow(RangeError);
    expect(() => stamp(1, "")).toThrow(/word/);
  });
});

describe("Values an object refuses", () => {
  const props: [string, (value: number) => string, number[], number[]][] = [
    ["small", (small) => bubble({ small }), [-0.1, 1.1], [0, 1]],
    ["written", (written) => sheet({ written }), [-0.1, 3.1], [0, 3]],
    ["answered", (answered) => sheet({ answered }), [-0.1, 3.1], [0, 3]],
    ["lines", (lines) => screen({ lines }), [-0.1, 6.1], [0, 6]],
    ["size", (size) => stamp(size), [-0.1], [0]],
  ];

  test("Out of range", () => {
    for (const [prop, draw, refused] of props) {
      for (const value of [...refused, Number.NaN, Number.POSITIVE_INFINITY]) {
        expect(() => draw(value), `${prop} ${value}`).toThrow(RangeError);
        expect(() => draw(value)).toThrow(new RegExp(`${prop} must be .*found ${value}`));
      }
    }
  });

  test("At the limits", () => {
    for (const [prop, draw, , allowed] of props) for (const value of allowed) expect(draw(value), `${prop} ${value}`).toContain("data-part");
  });
});
