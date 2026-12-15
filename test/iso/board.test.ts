// @vitest-environment jsdom
// Change add-product-page-pieces: product-page-pieces "Board", "Traces and etching".
import { describe, expect, test } from "vitest";
import { tokens } from "../../tokens/generated/tokens.ts";
import { board, bundle, pad, screw, trace } from "../../src/iso/index.ts";
import { parse } from "./svg.ts";

const teal = tokens.iso.boardTeal;

describe("Board", () => {
  test("The default board, a screw and a pad", () => {
    const out = board({ width: 320, depth: 250 });
    for (const face of [teal.top, teal.left, teal.right]) expect(out).toContain(`fill="${face}"`);
    expect(out).toContain(`stroke="${tokens.color.ink}"`);
    const s = parse(screw({ x: 22, y: 22 })).querySelectorAll("ellipse");
    expect(s[0]!.getAttribute("fill")).toBe(tokens.iso.part.screw);
    expect(s.length).toBe(2);
    const p = parse(pad({ x: 40, y: 40 })).querySelectorAll("ellipse");
    expect(p[0]!.getAttribute("fill")).toBe(teal.copper);
    expect(p[1]!.getAttribute("fill")).toBe(teal.hole);
  });

  test("Wrong board", () => {
    expect(() => board({ width: 44, depth: 250 })).toThrow(/width/);
    expect(() => board({ width: 320, depth: 40 })).toThrow(/depth/);
    // @ts-expect-error: a tone the boards do not have
    expect(() => board({ width: 320, depth: 250, tone: "red" })).toThrow(/tone/);
  });
});

describe("Traces and etching", () => {
  test("A lit trace", () => {
    const paths = [...parse(trace([[0, 0], [60, 0], [60, 80]], { lit: true, index: 2 })).querySelectorAll("path")];
    expect(paths.map((p) => p.getAttribute("stroke"))).toEqual([tokens.color.ink, teal.copper, tokens.color.white]);
    const pulse = paths.filter((p) => p.getAttribute("class") === "iso-pulse");
    expect(pulse.length).toBe(1);
    expect(pulse[0]!.getAttribute("style")).toBe("--i:2");
    expect(pulse[0]!.getAttribute("pathLength")).toBe("100");
    // Hidden until the page's CSS runs it.
    expect(pulse[0]!.getAttribute("opacity")).toBe("0");
  });

  test("A flat bundle", () => {
    const root = parse(bundle([[0, 0], [100, 0]], 5, 10, { flat: true }));
    const paths = [...root.querySelectorAll("path")];
    expect(paths.length).toBe(5);
    expect(root.querySelectorAll("circle").length).toBe(5);
    expect(paths[2]!.getAttribute("d")).toBe("M0 0 L100 0");
  });

  test("Too few points", () => {
    expect(() => trace([[0, 0]])).toThrow(/points/);
    expect(() => bundle([[0, 0]], 3, 10)).toThrow(/points/);
    expect(() => bundle([[0, 0], [10, 0]], 0, 10)).toThrow(/count/);
  });
});
