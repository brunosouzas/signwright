// The Part of each brand and the geometry of every mark (spec
// illustration-pieces, "Mark parts", "Mark geometry", "The Part starts at 24
// units"; change marks-in-two-forms, task 2.2). Each title is its scenario.
import { describe, expect, test } from "vitest";
import * as root from "../../src/pieces/index";
import type { SvgNode } from "../../src/pieces/node";
import { symbol } from "../../src/pieces/symbol";
import { subpaths, type Point } from "./mark-box";
import { bodyOf, disagreements, letterInPart, letterOf, minus, signInPart, SIGN_NAMES, STICK_BODY, STICK_CONTACTS } from "./mark-geometry";

const BRANDS = ["brunosouzas", "tenavu", "stackledger"] as const;
const group = (params: Record<string, unknown>) => symbol({ x: 0, y: 0, ...params } as never).body[0];
const pathOf = (params: Record<string, unknown>) => String((group(params).children[0] as SvgNode).attrs.d);

describe("Mark parts", () => {
  test("One colour per part", () => {
    const fills = { light: ["#121212", "#0B6E75", "#0019A8"], dark: ["#F1EEE8", "#55C2C9", "#5B7BFF"] } as const;
    for (const surface of ["light", "dark"] as const) {
      BRANDS.forEach((brand, i) => {
        const { body, text } = symbol({ x: 0, y: 0, brand, form: "part", surface });
        expect(text).toEqual([]);
        expect(body).toHaveLength(1);
        expect(body[0].attrs).toEqual({ transform: "translate(0 0) scale(1)", stroke: "none" });
        // Exactly these attributes: no stroke, no id, no mask and no clip-path.
        expect(body[0].children).toEqual([{ tag: "path", attrs: { d: expect.any(String), fill: fills[surface][i], "fill-rule": "evenodd" }, children: [] }]);
      });
    }
  });

  test("Unknown form", () => {
    expect(root.MARK_FORMS).toEqual(["signature", "part"]);
    expect(() => group({ form: "chip" })).toThrow(RangeError);
    expect(() => group({ form: "chip" })).toThrow(new RegExp(`^symbol: form: expected one of ${root.MARK_FORMS.join(", ")}`));
  });
});

describe("Mark geometry", () => {
  const marks = [
    ...BRANDS.map((brand) => ({ name: `${brand} signature`, path: pathOf({ brand }), shape: letterOf(brand) })),
    ...BRANDS.map((brand) => ({ name: `${brand} part`, path: pathOf({ brand, form: "part" }), shape: minus(bodyOf(brand), letterInPart(brand)) })),
    ...SIGN_NAMES.map((sign) => ({ name: `tenavu ${sign}`, path: pathOf({ brand: "tenavu", sign }), shape: minus(bodyOf("tenavu"), signInPart(sign)) })),
  ];

  test("The path is the mark", () => {
    expect(marks).toHaveLength(11);
    for (const { name, path, shape } of marks) {
      const paths = subpaths(path);
      expect(disagreements(paths, shape), name).toEqual([]);
      for (const [x, y] of paths.flat()) expect(x >= 0 && x <= 32 && y >= 0 && y <= 32, `${name} at ${x}, ${y}`).toBe(true);
    }
  });

  test("A moved letter is caught", () => {
    const [body, ...holes] = subpaths(pathOf({ form: "part" }));
    const moved = [body, ...holes.map((hole) => hole.map(([x, y]): Point => [x + 0.5, y]))];
    expect(disagreements(moved, minus(bodyOf("brunosouzas"), letterInPart("brunosouzas"))).length).toBeGreaterThan(0);
  });

  test("A notch outside the body is caught", () => {
    const [, ...letter] = subpaths(pathOf({ brand: "stackledger", form: "part" }));
    const holes = STICK_CONTACTS.map((x): Point[] => [[x - 0.575, 23.2], [x + 0.575, 23.2], [x + 0.575, 26.2], [x - 0.575, 26.2]]);
    const wrong = disagreements([...subpaths(STICK_BODY), ...holes, ...letter], minus(bodyOf("stackledger"), letterInPart("stackledger")));
    expect(wrong.length).toBeGreaterThan(0);
    // Only the strip under the stick, where each hole leaves the body.
    expect(wrong.filter(([, y]) => !(y >= 26 && y < 26.2))).toEqual([]);
  });
});

describe("The Part starts at 24 units", () => {
  const words = "a part needs 24 units: use the signature below scale 0.75";

  test("Smallest Part", () => {
    expect(group({ form: "part", scale: 0.75 }).attrs.transform).toBe("translate(0 0) scale(0.75)");
    expect(() => group({ form: "part", scale: 0.74 })).toThrow(new RangeError(`symbol: scale: ${words}`));
  });

  test("Smallest sign", () => {
    expect(() => group({ brand: "tenavu", sign: "log", scale: 0.5 })).toThrow(new RangeError(`symbol: sign: ${words}`));
  });
});
