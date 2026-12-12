// Unit tests of `stateSign` (spec illustration-pieces, "State sign"; change colour-roles, task 2.1). Each test title is
// the spec scenario it proves; "Flow badges unchanged" is the flow goldens of test/scripts/cover-formats.test.ts.
import { describe, expect, test } from "vitest";
import type { SvgNode } from "../../src/pieces/node";
import { STATE_SIGN_KINDS, stateSign, type StateSignParams } from "../../src/pieces/state-sign";

const call = (params: Record<string, unknown>) => stateSign(params as StateSignParams);

describe("State sign", () => {
  test("Five signs", () => {
    expect(STATE_SIGN_KINDS).toEqual(["healthy", "transitional", "blocked", "failure", "nack"]);
    const drawings = STATE_SIGN_KINDS.map((kind) => {
      const { body, text } = stateSign({ kind, cx: 100, cy: 100 });
      expect(text, kind).toEqual([]);
      expect(body, kind).toHaveLength(1);
      expect(body[0].attrs, kind).toEqual({ transform: `translate(100 100) scale(${18 / 13})`, stroke: "none" });
      const [disc, ...sign] = body[0].children as SvgNode[];
      expect(disc, kind).toEqual({ tag: "circle", attrs: { r: 13, fill: "#FFFFFF", stroke: "#121212", "stroke-width": 2 }, children: [] });
      return sign.map(({ tag, attrs }) => [tag, attrs.d ?? attrs.r, attrs.fill ?? "none", attrs.stroke ?? "none"]);
    });
    // Every point lies within 8.6 of the centre, half a line's width included, and the disc's inner edge is at 12.
    expect(drawings).toEqual([
      [["path", "M-5 0l4 4l7 -8", "none", "#121212"]],
      [["path", "M0 -5.5A5.5 5.5 0 0 1 0 5.5Z", "#121212", "none"], ["circle", 5.5, "none", "#121212"]],
      [["path", "M-3 -5v10M3 -5v10", "none", "#121212"]],
      [["path", "M-4 -4l8 8M4 -4l-8 8", "none", "#121212"]],
      [["path", "M5 5v-3.4a3.6 3.6 0 0 0 -3.6 -3.6h-6.4m3 -3l-3 3l3 3", "none", "#121212"]],
    ]);
  });

  test("Scaled with its radius", () => {
    const [small, large] = [18, 36].map((r) => stateSign({ kind: "blocked", cx: 0, cy: 0, r }).body[0]);
    expect(large.children).toEqual(small.children);
    expect([small, large].map((group) => Number(/scale\(([\d.]+)\)/.exec(String(group.attrs.transform))![1]))).toEqual([18 / 13, 36 / 13]);
  });

  test("Unknown kind or a colour", () => {
    expect(() => call({ kind: "caller", cx: 0, cy: 0 })).toThrow(/^stateSign: kind: expected one of healthy, transitional, blocked, failure, nack/);
    for (const r of [4, 201]) expect(() => call({ kind: "healthy", cx: 0, cy: 0, r }), String(r)).toThrow(/^stateSign: r:/);
    expect(() => call({ kind: "blocked", cx: 0, cy: 0, fill: "color.state.blocked" })).toThrow(/^stateSign: fill: unknown parameter/);
    expect(() => call({ kind: "blocked", cx: 0, cy: 0, surface: "dark" })).toThrow(/^stateSign: surface: unknown parameter/);
  });
});
