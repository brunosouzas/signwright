// Scenario tests of the identity v2 pieces (spec illustration-pieces:
// "Bank objects", "Brand notation icons",
// "Category icon"; spec design-tokens: "Cast colour is not a token"). The
// pieces shipped in 0.6.0 with only smoke entries in the catalogue test; the
// review of the archive (card 268) asked for one test per scenario. Each test
// title is the scenario it proves.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  BANK_OBJECT_NAMES,
  BRAND_NOTATION_ICON_NAMES,
  CATEGORY_ICON_NAMES,
  EIP_ICON_NAMES,
  bankObject,
  brandNotationIcon,
  categoryIcon,
  eipIcon,
  PIECES,
  pill,
  sheet,
} from "../../src/pieces/index.ts";
import { renderToStaticMarkup } from "react-dom/server";
import { g } from "../../src/pieces/node.ts";
import { toReact } from "../../src/pieces/react.ts";
import { toSvg } from "../../src/pieces/render.ts";
import { skin } from "../../src/pieces/skin.ts";
import { normalForm } from "./normal-form.ts";
import type { SvgNode } from "../../src/pieces/node.ts";
import { tokens } from "../../tokens/generated/tokens.ts";

type Tree = { readonly body: readonly SvgNode[]; readonly text: readonly SvgNode[] };
const json = (t: Tree): string => JSON.stringify(t);
const valid = (t: Tree): void => {
  expect(Array.isArray(t.body)).toBe(true);
  expect(Array.isArray(t.text)).toBe(true);
  expect(t.body.length).toBeGreaterThan(0);
};
/** Every fill and stroke colour in a tree (attribute values that look like a hex colour). */
const colours = (nodes: readonly (SvgNode | string)[], out = new Set<string>()): Set<string> => {
  // Text children are strings: they carry no colour.
  for (const n of nodes) {
    if (typeof n === "string") continue;
    for (const [k, v] of Object.entries(n.attrs ?? {})) if ((k === "fill" || k === "stroke") && typeof v === "string" && v.startsWith("#")) out.add(v);
    colours(n.children ?? [], out);
  }
  return out;
};

describe("Bank objects", () => {
  test("Every bank object draws", () => {
    for (const name of BANK_OBJECT_NAMES) for (const surface of ["light", "dark"] as const) valid(bankObject({ name, x: 0, y: 0, surface }));
  });

  // Change identity-v2-type-pieces-cleanup (card 301), task 4.2: the screen shows two idle eyes (I10 amended).
  test("Idle eyes on every screen", () => {
    const nodes = (n: SvgNode | string): SvgNode[] => (typeof n === "string" ? [] : [n, ...n.children.flatMap(nodes)]);
    for (const name of BANK_OBJECT_NAMES) {
      const eyesOf = (surface: "light" | "dark") => {
        const all = nodes(bankObject({ name, x: 0, y: 0, surface }).body[0]);
        const eyes = all.filter((node) => node.attrs.fill === "#FFC98A");
        // Each eye sits inside the screen it is drawn on: the rect right before them in the same group.
        const screen = all.find((node) => node.tag === "g" && node.children.some((child) => typeof child !== "string" && child.attrs.fill === "#FFC98A"))!;
        const panel = screen.children[0] as SvgNode;
        for (const eye of eyes) {
          const [x, y, w, h] = [eye.attrs.x, eye.attrs.y, eye.attrs.width, eye.attrs.height].map(Number);
          expect(x >= Number(panel.attrs.x) && x + w <= Number(panel.attrs.x) + Number(panel.attrs.width), `${name} ${surface}`).toBe(true);
          expect(y >= Number(panel.attrs.y) && y + h <= Number(panel.attrs.y) + Number(panel.attrs.height), `${name} ${surface}`).toBe(true);
        }
        return eyes;
      };
      expect(eyesOf("light"), name).toHaveLength(2);
      expect(eyesOf("dark"), name).toEqual(eyesOf("light"));
    }
  });

  // Change colour-roles, task 2.2 (design D5).
  test("Bank objects in ink", () => {
    const nodes = (n: SvgNode | string): SvgNode[] => (typeof n === "string" ? [] : [n, ...n.children.flatMap(nodes)]);
    const paints = (name: (typeof BANK_OBJECT_NAMES)[number], surface: "light" | "dark") => nodes(bankObject({ name, x: 0, y: 0, surface }).body[0]).flatMap((node) => [node.attrs.fill, node.attrs.stroke]);
    for (const [surface, line] of [["light", "#121212"], ["dark", "#ADA79D"]] as const) {
      for (const name of BANK_OBJECT_NAMES) {
        const found = new Set(paints(name, surface).filter((paint) => paint !== undefined && paint !== "none"));
        for (const orange of ["#E04E17", "#FF7A45"]) expect(found.has(orange), `${name} ${surface}`).toBe(false);
        expect(found.has(line), `${name} ${surface}`).toBe(true);
      }
      const label = nodes(bankObject({ name: "courier", x: 0, y: 0, surface }).body[0]).find((node) => node.attrs.x === -40 && node.attrs.y === -82)!;
      expect(label.attrs.fill).toBe(line);
      // The parts that were orange, by what tells each apart: carga's load, anel's ring, modulo's base and hub's feet.
      const parts = (name: (typeof BANK_OBJECT_NAMES)[number], match: (attrs: SvgNode["attrs"]) => boolean, attr: "fill" | "stroke") =>
        nodes(bankObject({ name, x: 0, y: 0, surface }).body[0]).filter((node) => match(node.attrs)).map((node) => node.attrs[attr]);
      expect(parts("carga", (a) => a.x === -44 && a.y === -152, "fill"), surface).toEqual([line]);
      expect(parts("anel", (a) => a["stroke-width"] === 9, "stroke"), surface).toEqual([line, line]);
      expect(parts("modulo", (a) => a.x === -46 && a.y === -62, "fill"), surface).toEqual([line]);
      expect(parts("hub", (a) => a.width === 16 && a.height === 12, "fill"), surface).toEqual([line, line, line, line]);
      const rays = nodes(bankObject({ name: "lume", x: 0, y: 0, surface }).body[0]).filter((node) => node.attrs["stroke-width"] === 7);
      expect(rays.map((ray) => ray.attrs.stroke)).toEqual([line, line, line]);
    }
  });

  test("Modulo legs", () => {
    expect(JSON.stringify(bankObject({ name: "modulo", x: 0, y: 0 }).body)).not.toContain("M-22 -40 L-32 -2 M22 -40 L32 -2");
  });

  test("Bank object has no face", () => {
    expect(() => bankObject({ name: "carga", x: 0, y: 0, face: "done" } as never)).toThrow(RangeError);
    expect(() => bankObject({ name: "carga", x: 0, y: 0, face: "done" } as never)).toThrow(/face: unknown parameter/);
  });
});

describe("Brand notation icons", () => {
  test("Two families, no shared export", () => {
    expect(brandNotationIcon).not.toBe(eipIcon);
    expect(BRAND_NOTATION_ICON_NAMES).not.toBe(EIP_ICON_NAMES);
    // The same word may name a pattern in both lists; each piece draws only its own family.
    const shared = BRAND_NOTATION_ICON_NAMES.filter((n) => (EIP_ICON_NAMES as readonly string[]).includes(n));
    for (const name of shared) expect(json(brandNotationIcon({ name, x: 0, y: 0 }))).not.toBe(json(eipIcon({ name: name as never, x: 0, y: 0 })));
  });

  test("Notation icon count", () => {
    expect(BRAND_NOTATION_ICON_NAMES).toHaveLength(19);
  });

  // Change colour-roles, task 2.2 (ADR 0017): a dead letter is blocked; nothing else has a colour.
  test("Colours of the notation", () => {
    const paints = (n: SvgNode | string): unknown[] => (typeof n === "string" ? [] : [n.attrs.fill, n.attrs.stroke, ...n.children.flatMap(paints)]);
    for (const [surface, blocked] of [["light", "#A34A00"], ["dark", "#FFA366"]] as const) {
      const { text, textMuted, bg } = tokens.brand[surface];
      for (const name of BRAND_NOTATION_ICON_NAMES) {
        const found = new Set(brandNotationIcon({ name, x: 0, y: 0, surface }).body.flatMap(paints).filter((paint) => paint !== undefined && paint !== "none"));
        if (name === "deadLetterChannel") expect([...found], surface).toEqual([blocked]);
        else for (const paint of found) expect([text, textMuted, bg], `${name} ${surface}`).toContain(paint);
      }
    }
  });

  test("Drawing a notation icon", () => {
    valid(brandNotationIcon({ name: "contentBasedRouter", x: 100, y: 100 }));
    expect(() => brandNotationIcon({ name: "content-based-router", x: 0, y: 0 } as never)).toThrow(RangeError);
    expect(() => brandNotationIcon({ name: "content-based-router", x: 0, y: 0 } as never)).toThrow(/name: expected one of/);
  });
});

describe("Category icon", () => {
  // Change site-palette-and-category-badges, task 2.1.
  const root = (category: (typeof CATEGORY_ICON_NAMES)[number], extra: { x?: number; y?: number; scale?: number } = {}) => {
    const icon = categoryIcon({ category, x: extra.x ?? 0, y: extra.y ?? 0, ...(extra.scale === undefined ? {} : { scale: extra.scale }) });
    valid(icon);
    expect(icon.body).toHaveLength(1);
    return icon.body[0] as SvgNode;
  };
  const child = (node: SvgNode, i: number) => node.children[i] as SvgNode;

  test("Integration badge", () => {
    const group = root("integration");
    expect(group.attrs.transform).toBe("translate(0 0) scale(1)");
    expect(child(group, 0)).toMatchObject({ tag: "circle", attrs: { cx: 21, cy: 21, r: 19.5, fill: "#F7C6A1", stroke: "#E3AB84", "stroke-width": 1 } });
    expect(child(group, 1)).toEqual(brandNotationIcon({ name: "pointToPointChannel", x: 9, y: 9, scale: 0.5, surface: "light" }).body[0]);
    expect(group.children).toHaveLength(2);
  });

  test("Personal tools category icon", () => {
    const group = root("personalTools");
    expect(child(group, 0).attrs).toMatchObject({ fill: "#F4DD8E", stroke: "#DDC46C" });
    const glyph = child(group, 1);
    expect(glyph.attrs.transform).toBe("translate(9 9) scale(0.5)");
    expect(child(glyph, 0).attrs).toMatchObject({ d: "M12 36 L28 20 M24 12 L36 24", stroke: tokens.brand.light.text });
    expect(child(glyph, 1).attrs).toMatchObject({ stroke: tokens.brand.light.text });
  });

  test("One track tone per category", () => {
    expect([...CATEGORY_ICON_NAMES]).toEqual(["integration", "delivery", "aiEngineering", "personalTools", "mulesoft", "contributions"]);
    expect(CATEGORY_ICON_NAMES.map((name) => child(root(name), 0).attrs.fill)).toEqual(["#F7C6A1", "#B9DEC3", "#C5CDF2", "#F4DD8E", "#F7C6A1", "#B9DEC3"]);
    expect(CATEGORY_ICON_NAMES.map((name) => child(root(name), 0).attrs.stroke)).toEqual(["#E3AB84", "#98C6A5", "#A5AEDA", "#DDC46C", "#E3AB84", "#98C6A5"]);
    expect(child(root("delivery"), 1)).toEqual(brandNotationIcon({ name: "gateToProduction", x: 9, y: 9, scale: 0.5, surface: "light" }).body[0]);
    expect(child(root("aiEngineering"), 1)).toEqual(brandNotationIcon({ name: "contextWindow", x: 9, y: 9, scale: 0.5, surface: "light" }).body[0]);
  });

  const shapes = (name: "mulesoft" | "contributions") => {
    const group = root(name);
    expect(group.attrs["data-piece"]).toBe(`category-icon-${name}`);
    const glyph = child(group, 1);
    expect(glyph.attrs).toMatchObject({ transform: "translate(9 9) scale(0.5)", stroke: "none" });
    return glyph.children.map((node) => (node as SvgNode).attrs);
  };
  const ink = tokens.brand.light.text;
  const line = (d: string, width: number) => ({ d, stroke: ink, "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
  const ring = (cx: number, cy: number) => ({ cx, cy, r: 5, fill: tokens.brand.light.bg, stroke: ink, "stroke-width": 3.5 });

  test("MuleSoft category icon", () => {
    expect(shapes("mulesoft")).toEqual([
      line("M8 12 L24 24 L8 36 M24 24 H40", 4),
      { cx: 8, cy: 12, r: 5, fill: ink },
      { cx: 8, cy: 36, r: 5, fill: ink },
      { cx: 24, cy: 24, r: 7, fill: tokens.brand.light.text },
      ring(41, 24),
    ]);
  });

  test("Contributions category icon", () => {
    expect(shapes("contributions")).toEqual([
      line("M14 14 V34", 4),
      line("M34 18 C34 30 14 24 14 34", 3.5),
      ring(14, 10),
      ring(14, 38),
      { cx: 34, cy: 13, r: 6, fill: tokens.brand.light.text },
    ]);
  });

  test("Placed and scaled", () => {
    const placed = root("delivery", { x: 10, y: 20, scale: 4 });
    expect(placed.attrs.transform).toBe("translate(10 20) scale(4)");
    expect(placed.children).toEqual(root("delivery").children);
  });

  test("Unknown category rejected", () => {
    expect(() => categoryIcon({ category: "news", x: 0, y: 0 } as never)).toThrow(RangeError);
    expect(() => categoryIcon({ category: "news", x: 0, y: 0 } as never)).toThrow(/category: expected one of/);
  });

  test("Surface no longer a parameter", () => {
    expect(() => categoryIcon({ category: "delivery", x: 0, y: 0, surface: "dark" } as never)).toThrow(RangeError);
    expect(() => categoryIcon({ category: "delivery", x: 0, y: 0, surface: "dark" } as never)).toThrow(/surface: unknown parameter/);
  });
});

describe("Cast skin (spec design-tokens)", () => {
  test("Cast colour is not a token", () => {
    expect(skin("light")).toMatchObject({ body: tokens.color.white, outline: tokens.brand.light.text, visor: tokens.brand.light.text });
    expect(skin("dark")).toMatchObject({ body: tokens.color.white, outline: tokens.brand.dark.textMuted, visor: tokens.brand.dark.bg });
    expect(Object.keys(tokens.cast)).not.toContain("mira");
  });
});
