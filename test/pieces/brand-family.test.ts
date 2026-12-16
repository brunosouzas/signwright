// The Signature of each brand and the tenavu product signs (spec
// illustration-pieces, change marks-in-two-forms). Each test title is the spec
// scenario it proves. The outlines are compared with their geometry in
// mark-parts.test.ts; here they are written out, so a change shows.
import { describe, expect, test } from "vitest";
import type { SvgNode } from "../../src/pieces/node";
import { SIGNS, symbol } from "../../src/pieces/symbol";
import { subpaths } from "./mark-box";
import { bodyOf, disagreements, GRID, insides, letterInPart, minus, sides, signInPart, SIGN_NAMES } from "./mark-geometry";

const group = (params: Record<string, unknown>) => symbol({ x: 0, y: 0, ...params } as never).body[0];
const letter = (d: string, fill: string) => ({ tag: "path", attrs: { d, fill, "fill-rule": "evenodd" }, children: [] });
const moon = (cx: number, cy: number, fill: string) => ({ tag: "circle", attrs: { cx, cy, r: 3.35, fill }, children: [] });
const mark = (children: unknown[]) => ({ tag: "g", attrs: { transform: "translate(0 0) scale(1)", stroke: "none" }, children });
const B = "M5.5 8.556 V20.8 A9.9 9.9 0 1 0 10.5 12.198 V8.556 A4.85 4.85 0 0 1 5.5 8.556 Z M10.5 20.8 A4.9 4.9 0 1 1 20.3 20.8 A4.9 4.9 0 1 1 10.5 20.8 Z";
const T =
  "M8.7 5.6 A2.5 2.5 0 0 1 13.7 5.6 V11 H18.785 A4.85 4.85 0 0 0 18.785 15.8 H13.7 V22.2 A3.5 3.5 0 0 0 17.2 25.7 H19.2 A2.5 2.5 0 0 1 19.2 30.7 H17.2 A8.5 8.5 0 0 1 8.7 22.2 V15.8 H6.6 A2.4 2.4 0 0 1 6.6 11 H8.7 Z";
const S =
  "M17.53 11 H12.6 A5.7 5.7 0 0 0 10.744 22.089 L15.886 23.86 A1.1 1.1 0 0 1 15.528 26 H14.6 A6.2 6.2 0 0 1 10.615 24.549 A2.3 2.3 0 0 0 7.658 28.073 A10.8 10.8 0 0 0 14.6 30.6 H15.528 A5.7 5.7 0 0 0 17.384 19.511 L12.242 17.74 A1.1 1.1 0 0 1 12.6 15.6 H17.53 A4.85 4.85 0 0 1 17.53 11 Z";

describe("Signature of each brand", () => {
  test("The parent Signature in ink", () => {
    for (const [surface, text] of [["light", "#121212"], ["dark", "#F1EEE8"]] as const) {
      for (const named of [{}, { brand: "brunosouzas" }, { form: "signature" }, { brand: "brunosouzas", form: "signature" }]) {
        expect(group({ surface, ...named })).toEqual(mark([letter(B, text), moon(8, 4.4, text)]));
      }
    }
    expect(group({})).toEqual(group({ surface: "light" }));
  });

  test("The tenavu mark", () => {
    expect(group({ brand: "tenavu" })).toEqual(mark([letter(T, "#121212"), moon(23, 13.4, "#0B6E75")]));
  });

  test("The stackledger mark on dark", () => {
    expect(group({ brand: "stackledger", surface: "dark" })).toEqual(mark([letter(S, "#F1EEE8"), moon(21.8, 13.3, "#5B7BFF")]));
  });

  test("Unknown brand", () => {
    expect(() => group({ brand: "acme" })).toThrow(RangeError);
    expect(() => group({ brand: "acme" })).toThrow(/^symbol: brand: expected one of brunosouzas, tenavu, stackledger/);
  });

  // "The Part starts at 24 units": the Signature has no such limit.
  test("A small Signature", () => {
    expect(group({ scale: 0.5 })).toEqual({ ...group({}), attrs: { transform: "translate(0 0) scale(0.5)", stroke: "none" } });
  });
});

describe("Signs of the tenavu products", () => {
  test("A sign inside the plug", () => {
    // The geometry table names every sign the piece takes.
    expect(SIGN_NAMES).toEqual(SIGNS);
    const replaced = letterInPart("tenavu");
    for (const sign of SIGN_NAMES) {
      const drawn = group({ brand: "tenavu", sign });
      expect(group({ brand: "tenavu", sign, form: "part" })).toEqual(drawn);
      expect(drawn.children).toHaveLength(1);
      const path = drawn.children[0] as SvgNode;
      expect(path.attrs.fill).toBe("#0B6E75");
      const paths = subpaths(String(path.attrs.d));
      expect(disagreements(paths, minus(bodyOf("tenavu"), signInPart(sign))), sign).toEqual([]);
      // The sign is cut out, and nothing is left of the letter and the moon it replaces.
      const own = signInPart(sign);
      const seen = { cut: 0, filled: 0 };
      for (const y of GRID) {
        const [ownRow, replacedRow, drawnRow] = [sides(own, y), sides(replaced, y), insides(paths, y)];
        GRID.forEach((x, i) => {
          if (ownRow[i] < 0) {
            seen.cut++;
            if (drawnRow[i]) expect.fail(`${sign}: painted at ${x}, ${y}`);
          } else if (ownRow[i] > 0 && replacedRow[i] < 0) {
            seen.filled++;
            if (!drawnRow[i]) expect.fail(`${sign}: the letter is cut at ${x}, ${y}`);
          }
        });
      }
      expect(seen.cut > 1000 && seen.filled > 1000, `${sign}: ${JSON.stringify(seen)}`).toBe(true);
    }
  });

  test("A sign without tenavu", () => {
    for (const params of [{ sign: "log" }, { sign: "log", brand: "stackledger" }]) {
      expect(() => group(params)).toThrow(new RangeError("symbol: sign: only the tenavu mark takes a sign"));
    }
  });

  test("A sign on the Signature", () => {
    expect(() => group({ brand: "tenavu", sign: "log", form: "signature" })).toThrow(new RangeError("symbol: sign: a sign needs the part"));
  });

  test("Several reasons, one refusal", () => {
    const both = { scale: 0.5, sign: "log", form: "signature" };
    expect(() => group({ ...both, brand: "stackledger" })).toThrow(new RangeError("symbol: sign: only the tenavu mark takes a sign"));
    expect(() => group({ ...both, brand: "tenavu" })).toThrow(new RangeError("symbol: sign: a sign needs the part"));
  });
});
