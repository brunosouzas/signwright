// Scenario tests of the board parts on a cover (change board-covers, task 2.2; ADR 0025). Each test title is the
// scenario of openspec/specs/illustration-pieces it proves.
import { describe, expect, test } from "vitest";
import * as P from "../../src/pieces/library";
import { BOARD_SYMBOL_NAMES, BOARD_SYMBOL_SIZE } from "../../src/pieces/board-symbols";
import type { Drawn, SvgNode } from "../../src/pieces/node";
import { SIGNS } from "../../src/pieces/state-sign";
import { tokens } from "../../tokens/generated/tokens";

const { ink, white, state: STATE } = tokens.color;
const STATES = P.BOARD_STATES;

const nodesOf = (nodes: readonly (SvgNode | string)[]): SvgNode[] => nodes.flatMap((node) => (typeof node === "string" ? [] : [node, ...nodesOf(node.children)]));
const all = (drawn: Drawn): SvgNode[] => nodesOf([...drawn.body, ...drawn.text]);
const texts = (drawn: Drawn): string[] => drawn.text.map((node) => node.children.join(""));
/** The bodies of a drawing: what is filled white and outlined in ink, the widest first. */
const bodies = (drawn: Drawn): SvgNode[] => all(drawn).filter((node) => node.attrs.fill === white && node.attrs.stroke === ink && ["rect", "circle"].includes(node.tag));
/** The paths of a state's sign, as text, so a drawing can be searched for them. */
const signOf = (kind: keyof typeof SIGNS): string[] => SIGNS[kind].map((node) => JSON.stringify(node));
const holdsSign = (drawn: Drawn, kind: keyof typeof SIGNS): boolean => signOf(kind).every((sign) => all(drawn).some((node) => JSON.stringify(node) === sign));
const stateColours = new Set<unknown>(Object.values(STATE));
const usesState = (drawn: Drawn): boolean => all(drawn).some((node) => stateColours.has(node.attrs.fill) || stateColours.has(node.attrs.stroke));
const numbers = (d: unknown): number[] => (String(d).match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe("Board parts on a cover", () => {
  test("One outline at every size", () => {
    const parts: Record<string, (scale: number) => Drawn> = {
      boardChip: (k) => P.boardChip({ cx: 0, cy: 0, width: 120 * k, height: 120 * k }),
      boardPad: (k) => P.boardPad({ cx: 0, cy: 0, r: 20 * k }),
      boardCard: (k) => P.boardCard({ cx: 0, cy: 0, height: 60 * k }),
      boardPlug: (k) => P.boardPlug({ cx: 0, cy: 0, height: 100 * k }),
      boardPort: (k) => P.boardPort({ cx: 0, cy: 0, height: 160 * k }),
    };
    expect(tokens.cover.boardOutline).toBe(10);
    for (const [name, draw] of Object.entries(parts)) {
      for (const scale of [1, 3]) {
        const found = bodies(draw(scale));
        expect(found.length, name).toBeGreaterThan(0);
        for (const body of found) expect(body.attrs["stroke-width"], `${name} x${scale}`).toBe(10);
      }
    }
  });

  test("Strokes of its own", () => {
    const message = { kind: "message" } as const;
    const drawings: [string, Drawn][] = [
      ...BOARD_SYMBOL_NAMES.map((symbol): [string, Drawn] => [symbol, P.boardChip({ cx: 0, cy: 0, width: 250, height: 234, symbol })]),
      ["word", P.boardChip({ cx: 0, cy: 0, width: 250, height: 234, word: "AI" })],
      ["door", P.boardDoor({ x: 0, top: 0, bottom: 400, gaps: [200] })],
      ["switch", P.boardSwitch({ x: 0, y: 0 })],
      ["plug", P.boardPlug({ cx: 0, cy: 0 })],
      ["port", P.boardPort({ cx: 0, cy: 0 })],
      ["socket", P.boardSocket({ cx: 0, cy: 0, width: 100, height: 50 })],
      ["memory", P.boardMemory({ cx: 0, cy: 0, cells: ["1", "0"] })],
      ["message", P.boardCard({ cx: 0, cy: 0 })],
      ...[undefined, ...STATES].flatMap((state): [string, Drawn][] => [
        ["trace", P.boardTrace({ points: [[0, 0], [9, 0]], state })],
        ["pad", P.boardPad({ cx: 0, cy: 0, state })],
        ["numbered pad", P.boardPad({ cx: 0, cy: 0, text: "1", state })],
        ["card", P.boardCard({ cx: 0, cy: 0, text: "400", state })],
        ["stick", P.boardStick({ cx: 0, cy: 0, cells: [{ kind: "letter", text: "O", state }, { kind: "empty" }, { kind: "gap", text: "?" }, { ...message, state }, message] })],
      ]),
    ];
    // A shape takes a stroke from itself or from a group of the part; none waits for the cover's.
    const bare = (nodes: readonly (SvgNode | string)[], inherited: { stroke: boolean; width: boolean }): string[] =>
      nodes.flatMap((node) => {
        if (typeof node === "string") return [];
        const own = { stroke: inherited.stroke || node.attrs.stroke !== undefined, width: inherited.width || node.attrs["stroke-width"] !== undefined || node.attrs.stroke === "none" };
        return node.tag === "g" ? bare(node.children, own) : own.stroke && own.width ? [] : [JSON.stringify(node)];
      });
    for (const [name, drawn] of drawings) {
      expect(bare(drawn.body, { stroke: false, width: false }), name).toEqual([]);
      for (const word of drawn.text) expect(word.attrs.stroke, name).toBe("none");
    }
  });

  test("A part too small for its outline", () => {
    expect(() => P.boardCard({ cx: 0, cy: 0, height: 59 })).toThrow(/^boardCard: height: expected a number at least 60, found 59/);
    // A state on a part larger than any frame keeps the largest sign, and is drawn.
    expect(holdsSign(P.boardCard({ cx: 0, cy: 0, height: 10000, state: "blocked" }), "blocked")).toBe(true);
  });
});

describe("Board chip", () => {
  const chip = (extra: Partial<P.BoardChipParams> = {}) => P.boardChip({ cx: 400, cy: 210, width: 250, height: 234, ...extra });

  test("Chip cut by the frame", () => {
    const pins = (drawn: Drawn) => (drawn.body[0].tag === "path" ? String(drawn.body[0].attrs.d) : "");
    expect(pins(chip())).toMatch(/v-17.*h17.*v17.*h-17/);
    expect(pins(chip()).match(/M/g)).toHaveLength(18);
    expect(pins(chip({ pins: ["top", "bottom"] }))).not.toContain("h");
    expect(pins(chip({ pins: ["top", "bottom"] })).match(/M/g)).toHaveLength(10);
    expect(pins(chip({ pins: [] }))).toBe("");
  });

  test("Pins of a wide chip", () => {
    const top = (drawn: Drawn) => [...String(drawn.body[0].attrs.d).matchAll(/M(-?[\d.]+) -?[\d.]+v-/g)].map((match) => Number(match[1]));
    const wide = (extra: Partial<P.BoardChipParams> = {}) => top(P.boardChip({ cx: 0, cy: 0, width: 1867, height: 467, ...extra }));
    for (const [pins, count] of [[wide(), 36], [wide({ pinStep: 108 }), 18]] as const) {
      expect(pins).toHaveLength(count);
      expect([pins[0], pins.at(-1)]).toEqual([-899.5, 899.5]);
    }
    expect(() => chip({ pinStep: 39 })).toThrow(/^boardChip: pinStep: expected a number at least 40/);
    expect(() => chip({ pinStep: 401 })).toThrow(/^boardChip: pinStep: expected a number at most 400/);
  });

  test("Word and symbol together", () => {
    expect(() => chip({ word: "AI", symbol: "flask" })).toThrow(new RangeError("boardChip: symbol: a chip takes a word or a symbol, not both"));
    expect(texts(chip({ word: "AI" }))).toEqual(["AI"]);
  });

  test("Size of nothing", () => {
    expect(() => chip({ wordSize: 60 })).toThrow(new RangeError("boardChip: wordSize: needs word"));
    expect(() => chip({ symbolSize: 100 })).toThrow(new RangeError("boardChip: symbolSize: needs symbol"));
  });
});

describe("Board symbols", () => {
  const symbol = (name: P.BoardChipParams["symbol"], symbolSize?: number): SvgNode =>
    P.boardChip({ cx: 0, cy: 0, width: 300, height: 300, symbol: name, ...(symbolSize === undefined ? {} : { symbolSize }) }).body.at(-1)!;

  test("Every symbol", () => {
    expect(BOARD_SYMBOL_NAMES).toHaveLength(26);
    for (const name of BOARD_SYMBOL_NAMES) {
      expect(symbol(name).children.length, name).toBeGreaterThan(0);
      for (const side of [80, 160, 240]) {
        const { transform, "stroke-width": width } = symbol(name, side).attrs;
        const scale = Number(/scale\(([\d.]+)\)/.exec(String(transform))![1]);
        expect(scale).toBe(side / BOARD_SYMBOL_SIZE);
        expect(Number(width) * scale, `${name} at ${side}`).toBeCloseTo(10, 1);
      }
    }
  });

  test("Unknown symbol", () => {
    expect(() => symbol("rocket" as never)).toThrow(/^boardChip: symbol: expected one of arrow, book, .*speaker, found "rocket"/);
  });

  test("Symbols without a state", () => {
    const withState = BOARD_SYMBOL_NAMES.filter((name) => usesState({ body: [symbol(name)], text: [] }));
    expect(withState).toEqual(["breaker", "calls", "pipeline"]);
  });
});

describe("Board trace and pad", () => {
  test("A bend off the 45 degree grid", () => {
    expect(() => P.boardTrace({ points: [[0, 0], [100, 0], [150, 20]] })).toThrow(new RangeError("boardTrace: points[2]: a trace runs straight or at 45 degrees from the point before"));
    const [line] = P.boardTrace({ points: [[0, 0], [100, 0], [150, 50]] }).body;
    expect(line.attrs).toMatchObject({ d: "M0 0L100 0L150 50", fill: "none", stroke: ink, "stroke-width": tokens.cover.boardTrace });
    expect(P.boardTrace({ points: [[0, 0], [100, 0]], state: "blocked" }).body[0].attrs.stroke).toBe(STATE.blocked);
  });

  test("A way nothing takes", () => {
    expect(P.boardTrace({ points: [[0, 0], [100, 0]], idle: true }).body[0].attrs.stroke).toBe(tokens.brand.light.border);
    expect(P.boardTrace({ points: [[0, 0], [100, 0]], idle: false, state: "blocked" }).body[0].attrs.stroke).toBe(STATE.blocked);
    expect(() => P.boardTrace({ points: [[0, 0], [100, 0]], idle: true, state: "blocked" })).toThrow(/^boardTrace: idle: /);
  });

  test("Pad with a number", () => {
    const pad = P.boardPad({ cx: 108, cy: 325, text: "1" });
    expect(texts(pad)).toEqual(["1"]);
    expect(pad.text[0].attrs).toMatchObject({ x: 108, "text-anchor": "middle" });
    expect(pad.body[0].attrs.r).toBe(36);
    expect(() => P.boardPad({ cx: 0, cy: 0, textSize: 30 })).toThrow(new RangeError("boardPad: textSize: needs text"));
  });
});

describe("Board door and switch", () => {
  const plates = (drawn: Drawn) => String(drawn.body[0].attrs.d).split("M").slice(1);

  test("Open and closed", () => {
    const open = P.boardDoor({ x: 100, top: 0, bottom: 400, gaps: [200] });
    expect(open.body[0].attrs["stroke-width"]).toBe(P.DOOR_WIDTH);
    // The round ends reach 19 past each end of the line: 0 to 154, then 246 to 400.
    expect(plates(open)).toEqual(["100 19V135", "100 265V381"]);
    expect(plates(P.boardDoor({ x: 100, top: 0, bottom: 400 }))).toEqual(["100 19V381"]);
  });

  test("No room for a plate", () => {
    expect(() => P.boardDoor({ x: 0, top: 0, bottom: 400, gaps: [60] })).toThrow(new RangeError("boardDoor: gaps[0]: leaves a plate shorter than 38"));
    expect(() => P.boardDoor({ x: 0, top: 0, bottom: 400, gaps: [200, 370] })).toThrow(/^boardDoor: gaps\[1\]/);
    expect(() => P.boardDoor({ x: 0, top: 0, bottom: 30 })).toThrow(new RangeError("boardDoor: bottom: a plate is at least 38 long"));
  });

  test("Open breaker", () => {
    const drawn = P.boardSwitch({ x: 208, y: 285 });
    expect(all(drawn).filter((node) => node.attrs.stroke === STATE.blocked)).toHaveLength(1);
    const [left, right] = all(drawn).filter((node) => node.tag === "circle" && node.attrs.r === 55);
    expect(left.attrs).toMatchObject({ cx: 208, cy: 285, fill: STATE.blocked });
    expect(right.attrs).toMatchObject({ cx: 208 + P.SWITCH_LENGTH, cy: 285, fill: white });
    expect(holdsSign(drawn, "blocked")).toBe(true);
  });
});

describe("Board switch", () => {
  const circles = (drawn: Drawn) => drawn.body.filter((node) => node.tag === "circle");
  /** The bar: its ink outline, then its colour when it has one. */
  const bar = (drawn: Drawn) => drawn.body.filter((node) => node.tag === "path").map(({ attrs }) => [attrs.d, attrs.stroke, attrs["stroke-width"]]);

  test("The default switch", () => {
    const drawn = P.boardSwitch({ x: 0, y: 0 });
    // The nodes of 0.25.0, written out.
    expect(bar(drawn)).toEqual([["M0 0L321 -164", ink, 70], ["M0 0L321 -164", STATE.blocked, 50]]);
    expect(circles(drawn).slice(0, 2).map(({ attrs }) => [attrs.cx, attrs.cy, attrs.r, attrs.fill, attrs["stroke-width"]])).toEqual([[0, 0, 55, STATE.blocked, 10], [360, 0, 55, white, 10]]);
    expect(drawn.body.slice(4)).toEqual(P.stateSign({ kind: "blocked", cx: 321, cy: -164, r: 40 }).body);
    expect(drawn).toEqual(P.boardSwitch({ x: 0, y: 0, position: "open", length: 360 }));
  });

  test("Closed and neutral", () => {
    const drawn = P.boardSwitch({ x: 0, y: 0, position: "closed" });
    expect(bar(drawn)).toEqual([["M0 0L360 0", ink, 70]]);
    expect(drawn.body).toHaveLength(3);
    expect(circles(drawn).map(({ attrs }) => attrs.fill)).toEqual([white, white]);
    expect(usesState(drawn)).toBe(false);
  });

  test("Closed and healthy", () => {
    const drawn = P.boardSwitch({ x: 0, y: 0, position: "closed", state: "healthy", length: 360 });
    expect(bar(drawn)[1]).toEqual(["M0 0L360 0", STATE.healthy, 50]);
    expect(circles(drawn).slice(0, 2).map(({ attrs }) => attrs.fill)).toEqual([white, white]);
    expect(drawn.body.slice(4)).toEqual(P.stateSign({ kind: "healthy", cx: 180, cy: -89, r: 40 }).body);
  });

  test("Under test", () => {
    const drawn = P.boardSwitch({ x: 100, y: 200, position: "test" });
    expect(bar(drawn)[1]).toEqual(["M100 200L460 200", STATE.transitional, 50]);
    expect(circles(drawn).slice(0, 2).map(({ attrs }) => attrs.fill)).toEqual([white, white]);
    expect(drawn.body.slice(4)).toEqual(P.stateSign({ kind: "transitional", cx: 280, cy: 111, r: 40 }).body);
  });

  test("A shorter switch", () => {
    const k = 120 / 360;
    const signs = { open: ["blocked", 321 * k, -164 * k], test: ["transitional", 60, -(25 * k + 10 + 14 + 38)], closed: ["healthy", 60, -(25 * k + 10 + 14 + 38)] } as const;
    for (const position of P.SWITCH_POSITIONS) {
      const drawn = P.boardSwitch({ x: 0, y: 0, length: 120, position, ...(position === "closed" ? { state: "healthy" } : {}) });
      const [left, right] = circles(drawn);
      expect([left.attrs["stroke-width"], right.attrs["stroke-width"], right.attrs.cx], position).toEqual([10, 10, 120]);
      // The bar's outline stands 10 past its colour on each side.
      const [outline, colour] = bar(drawn);
      expect(Number(outline[2]) - Number(colour[2]), position).toBeCloseTo(20, 1);
      const [kind, cx, cy] = signs[position];
      expect(drawn.body.slice(4), position).toEqual(P.stateSign({ kind, cx, cy, r: 38 }).body);
    }
    expect(() => P.boardSwitch({ x: 0, y: 0, length: 119 })).toThrow(/^boardSwitch: length: expected a number at least 120/);
    expect(() => P.boardSwitch({ x: 0, y: 0, length: 361 })).toThrow(/^boardSwitch: length: expected a number at most 360/);
  });

  test("A state the switch cannot hold", () => {
    expect(() => P.boardSwitch({ x: 0, y: 0, position: "open", state: "healthy" })).toThrow(/^boardSwitch: state: /);
    expect(() => P.boardSwitch({ x: 0, y: 0, state: "healthy" })).toThrow(/^boardSwitch: state: /);
    expect(() => P.boardSwitch({ x: 0, y: 0, position: "test", state: "healthy" })).toThrow(/^boardSwitch: state: /);
    expect(() => P.boardSwitch({ x: 0, y: 0, position: "closed", state: "failure" as never })).toThrow(/^boardSwitch: state: /);
  });
});

describe("Board card", () => {
  test("Message with a number", () => {
    const lines = (drawn: Drawn) => drawn.body.filter((node) => node.tag === "path").flatMap((node) => String(node.attrs.d).match(/M/g) ?? []);
    const numbered = P.boardCard({ cx: 0, cy: 0, text: "400" });
    expect(texts(numbered)).toEqual(["400"]);
    expect(lines(numbered)).toHaveLength(0);
    expect(Number(numbered.body[0].attrs.width)).toBeGreaterThan(3 * 0.6 * Number(numbered.text[0].attrs["font-size"]));
    const plain = P.boardCard({ cx: 0, cy: 0 });
    expect(texts(plain)).toEqual([]);
    expect(lines(plain)).toHaveLength(2);
  });

  test("On its way back", () => {
    const plain = P.boardCard({ cx: 0, cy: 0, height: 80 });
    const drawn = P.boardCard({ cx: 0, cy: 0, height: 80, returning: true });
    expect(drawn.body[0].attrs.fill).toBe(white);
    expect(usesState(drawn)).toBe(false);
    expect(drawn.body).toEqual([...plain.body, ...P.stateSign({ kind: "nack", cx: Number(plain.body[0].attrs.width) / 2, cy: -40, r: 32 }).body]);
    expect(() => P.boardCard({ cx: 0, cy: 0, returning: true, state: "failure" })).toThrow(/^boardCard: returning: /);
  });

  test("Empty text", () => {
    expect(() => P.boardCard({ cx: 0, cy: 0, text: " " })).toThrow(/^boardCard: text: expected a non-empty string/);
  });
});

describe("Board connectors", () => {
  test("Plug to each side", () => {
    const groups = P.PLUG_DIRECTIONS.map((to) => P.boardPlug({ cx: 0, cy: 0, to }).body[0]);
    expect(P.PLUG_DIRECTIONS).toEqual(["right", "down", "left", "up"]);
    expect(groups.map((group) => group.attrs.transform)).toEqual([0, 90, 180, 270].map((turn) => `translate(0 0) rotate(${turn})`));
    for (const group of groups) expect(group.children).toEqual(groups[0].children);
    expect(P.boardPlug({ cx: 0, cy: 0 }).body).toEqual([groups[0]]);
    // The cable of a plug and of a port leaves any frame.
    expect(numbers(groups[0].children.map((node) => (typeof node === "string" ? "" : node.attrs.d)).join(" "))).toContain(-10000);
    expect(numbers(P.boardPort({ cx: 0, cy: 0 }).body[0].attrs.d)).toContain(10000);
  });

  test("Plug to nowhere", () => {
    expect(() => P.boardPlug({ cx: 0, cy: 0, to: "back" as never })).toThrow(/^boardPlug: to: expected one of right, down, left, up, found "back"/);
  });
});

describe("Board stick", () => {
  test("Five letters", () => {
    const drawn = P.boardStick({ cx: 400, cy: 210, cells: [..."SOLID"].map((text) => ({ kind: "letter", text })) });
    expect(texts(drawn)).toEqual(["S", "O", "L", "I", "D"]);
    expect(drawn.text.map((node) => node.attrs.x)).toEqual([172, 286, 400, 514, 628]);
    expect(drawn.body.filter((node) => node.tag === "rect")).toHaveLength(5);
  });

  test("Wrong cells", () => {
    const message = { kind: "message" } as const;
    expect(() => P.boardStick({ cx: 0, cy: 0, cells: [message, message, message, message] })).toThrow(/^boardStick: cells: expected at least 5/);
    const cells: P.StickCell[] = [{ kind: "letter" }, { kind: "message", text: "a" }, { kind: "gap", state: "blocked" }, { kind: "letter", text: "AB" }, message];
    expect(P.boardStick.relations!({ cx: 0, cy: 0, cells }).map((problem) => problem.path)).toEqual(["cells[0].text", "cells[1].text", "cells[2].state", "cells[3].text"]);
    const empty: P.StickCell[] = [{ kind: "empty", text: "a", state: "healthy" }, { kind: "gap", text: "??" }, { kind: "gap", text: "?" }, message, message];
    expect(P.boardStick.relations!({ cx: 0, cy: 0, cells: empty }).map((problem) => problem.path)).toEqual(["cells[0].text", "cells[0].state", "cells[1].text"]);
  });
});

describe("Board memory", () => {
  test("A version", () => {
    const drawn = P.boardMemory({ cx: 400, cy: 210, cells: ["1", "0", "0"] });
    expect(texts(drawn)).toEqual(["1", "0", "0"]);
    const at = drawn.text.map((node) => Number(node.attrs.x));
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });

  test("Text wider than its cell", () => {
    expect(() => P.boardMemory({ cx: 0, cy: 0, cells: ["100", "0", "0"] })).toThrow(new RangeError("boardMemory: cells[0]: does not fit its cell: at most 2 characters"));
    expect(() => P.boardMemory({ cx: 0, cy: 0, cells: ["10", "0", "0"] })).not.toThrow();
    expect(() => P.boardMemory({ cx: 0, cy: 0, cells: ["1000", "0"] })).not.toThrow();
    expect(() => P.boardMemory({ cx: 0, cy: 0, cells: ["1", "10000"] })).toThrow(/^boardMemory: cells\[1\]: does not fit its cell: at most 4 characters/);
  });
});

describe("State of a board part", () => {
  const message = { kind: "message" } as const;
  const parts: Record<string, (state?: P.BoardState) => Drawn> = {
    "empty pad": (state) => P.boardPad({ cx: 0, cy: 0, state }),
    "pad with a text": (state) => P.boardPad({ cx: 0, cy: 0, text: "O", state }),
    card: (state) => P.boardCard({ cx: 0, cy: 0, text: "400", state }),
    port: (state) => P.boardPort({ cx: 0, cy: 0, state }),
    cell: (state) => P.boardStick({ cx: 0, cy: 0, cells: [{ kind: "letter", text: "O", state }, message, message, message, message] }),
  };

  test("Colour with its sign", () => {
    for (const [name, draw] of Object.entries(parts)) {
      expect(usesState(draw()), name).toBe(false);
      for (const state of STATES) {
        const drawn = draw(state);
        expect(all(drawn).filter((node) => node.attrs.fill === STATE[state]), `${name} ${state}`).toHaveLength(1);
        expect(holdsSign(drawn, state), `${name} ${state}`).toBe(true);
      }
    }
  });

  test("A port in a state", () => {
    const opening = (drawn: Drawn) => drawn.body.find((node) => node.tag === "path" && String(node.attrs.d).endsWith("Z"))!.attrs.fill;
    const bodyOf = (drawn: Drawn) => drawn.body.find((node) => node.tag === "rect")!.attrs.fill;
    const failed = P.boardPort({ cx: 0, cy: 0, height: 240, state: "failure" });
    expect([bodyOf(failed), opening(failed)]).toEqual(["#E04848", white]);
    expect(failed.body.slice(5)).toEqual(P.stateSign({ kind: "failure", cx: 135, cy: -120, r: 40 }).body);
    const plain = P.boardPort({ cx: 0, cy: 0, height: 240 });
    expect([bodyOf(plain), opening(plain)]).toEqual([white, tokens.brand.light.border]);
    expect(plain.body).toHaveLength(5);
  });

  test("A state that is only a movement", () => {
    expect(() => P.boardCard({ cx: 0, cy: 0, state: "nack" as never })).toThrow(/^boardCard: state: expected one of healthy, transitional, blocked, failure, found "nack"/);
  });
});
