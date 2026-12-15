// @vitest-environment jsdom
// Change add-product-page-pieces: product-page-pieces "Small parts", "Processor".
import { describe, expect, test } from "vitest";
import { tokens } from "../../tokens/generated/tokens.ts";
import { LETTERS } from "../../src/pieces/symbol.ts";
import { capacitor, ic, processor, resistor, socket } from "../../src/iso/index.ts";
import { parse } from "./svg.ts";

describe("Small parts", () => {
  test("A socket and an IC", () => {
    const slots = parse(socket({ x: 0, y: 0, width: 100 })).querySelectorAll("polygon.slot");
    expect(slots.length).toBe(1);
    expect(slots[0]!.getAttribute("fill")).toBe(tokens.color.ink);
    expect(parse(ic({ x: 0, y: 0, width: 60, depth: 40, pins: 5 })).querySelectorAll("polygon.pin").length).toBe(5);
  });

  test("A part with no size", () => {
    expect(() => socket({ x: 0, y: 0, width: 0 })).toThrow(/width/);
    expect(() => ic({ x: 0, y: 0, width: 60, depth: -1 })).toThrow(/depth/);
    expect(() => resistor({ x: 0, y: 0, width: 0 })).toThrow(/width/);
    expect(() => capacitor({ x: 0, y: 0, radius: 0 })).toThrow(/radius/);
    expect(() => socket({ x: 0, y: 0, width: 100, height: -5 })).toThrow(/height/);
    expect(() => processor({ x: 0, y: 0, width: 320, depth: 220, height: 0 })).toThrow(/height/);
    expect(() => processor({ x: 0, y: 0, width: 320, depth: 220, height: Number.NaN })).toThrow(/height: .*got NaN/);
  });
});

describe("Processor", () => {
  test("With and without the mark", () => {
    const marked = parse(processor({ x: 0, y: 0, width: 320, depth: 220, mark: true })).querySelector("g.mark")!;
    const letter = marked.querySelector("path")!;
    expect(letter.getAttribute("d")).toBe(LETTERS.tenavu.outline);
    expect(letter.getAttribute("fill")).toBe(tokens.color.ink);
    const moons = marked.querySelectorAll("circle");
    expect(moons.length).toBe(1);
    expect(moons[0]!.getAttribute("fill")).toBe(tokens.iso.boardTeal.top);
    const plain = processor({ x: 0, y: 0, width: 320, depth: 220 });
    expect(plain).not.toContain(LETTERS.tenavu.outline);
    expect(parse(plain).querySelector("g.mark")).toBeNull();
  });

  test("A processor too small for its lid", () => {
    expect(() => processor({ x: 0, y: 0, width: 119, depth: 220 })).toThrow(/width/);
    expect(() => processor({ x: 0, y: 0, width: 320, depth: 100 })).toThrow(/depth/);
  });
});
