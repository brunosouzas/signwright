// Unit tests of the UI and link icons and of the new pieces' own strokes (spec
// illustration-pieces, change stackledger-map-and-link-pieces; tasks 3.1 to
// 3.3; change bend-radius-and-current-colour, task 2.1). Each test title is the
// spec scenario it proves.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { LINK_ICONS, LINK_ICON_NAMES, linkIcon } from "../../src/pieces/link-icons";
import { DIAGRAM_PIECES, altFrame, edgeLabel, stateStart } from "../../src/pieces/diagram";
import { ledgerMark, licenceMark, renewalRing, suggestedHalo, zone } from "../../src/pieces/metro";
import { symbol } from "../../src/pieces/symbol";
import { boxOf } from "./mark-box";
import * as ROOT from "../../src/pieces/index";
import { PIECES } from "../../src/pieces/library";

// Required parameters of the ten body diagram pieces (as catalogue.test.ts REQUIRED_ONLY).
const BODY_DIAGRAM: Record<keyof typeof DIAGRAM_PIECES, object> = {
  diagramBox: { x: 0, y: 0, width: 120, text: ["a"] },
  decisionNode: { x: 0, y: 0, width: 120, height: 60, text: ["a"] },
  storeNode: { x: 0, y: 0, width: 120, height: 60 },
  queueNode: { x: 0, y: 0, width: 120 },
  exchangeNode: { x: 0, y: 0, width: 120, text: ["a"] },
  taggedContainer: { x: 0, y: 0, width: 200, height: 100, tag: "a" },
  lifeline: { x: 0, y1: 0, y2: 100 },
  phaseBand: { x: 0, y: 0, width: 200, text: "a", fill: "color.state.healthy" },
  altFrame: { x: 0, y: 0, width: 200, height: 100, tag: "a" },
  edgeLabel: { x: 0, y: 0, lines: ["a"] },
};
import { SVG_TAGS, el, type Drawn, type SvgNode } from "../../src/pieces/node";
import { toReact } from "../../src/pieces/react";
import { toSvg } from "../../src/pieces/render";
import { renderToStaticMarkup } from "react-dom/server";
import { STATE_SIGN_KINDS, stateSign } from "../../src/pieces/state-sign";
import { UI_ICONS, UI_ICON_NAMES, uiIcon } from "../../src/pieces/ui-icons";

const walk = (nodes: readonly (SvgNode | string)[], visit: (node: SvgNode | string, ancestors: SvgNode[]) => void, ancestors: SvgNode[] = []) => {
  for (const node of nodes) {
    visit(node, ancestors);
    if (typeof node !== "string") walk(node.children, visit, [...ancestors, node]);
  }
};
const surfaces = ["light", "dark"] as const;

describe("UI icons as data", () => {
  test("Default sun", () => {
    const { body, text } = uiIcon({ name: "sun", x: 0, y: 0 });
    expect(body).toHaveLength(1);
    expect(body[0].tag).toBe("g");
    expect(body[0].attrs).toEqual({ transform: "translate(0 0) scale(1)", fill: "#121212", stroke: "#121212" });
    expect(body[0].children.map((child) => (child as SvgNode).tag)).toEqual(["circle", "path"]);
    expect(text).toEqual([]);
  });

  test("Every glyph as designed", () => {
    // design §5 of stackledger-map-and-link-pieces, written out independently of the data.
    const path = (d: string) => ({ tag: "path", attrs: { d, fill: "none", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" }, children: [] });
    const fill = (d: string) => ({ tag: "path", attrs: { d, stroke: "none" }, children: [] });
    const expected: Record<string, unknown[]> = {
      sun: [{ tag: "circle", attrs: { cx: 12, cy: 12, r: 4.5, stroke: "none" }, children: [] }, path("M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8")],
      moon: [fill("M20.5 14.6A8.6 8.6 0 0 1 9.4 3.5a8.6 8.6 0 1 0 11.1 11.1Z")],
      zoomIn: [path("M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13ZM15.3 15.3l5.2 5.2M7.5 10.5h6M10.5 7.5v6")],
      zoomOut: [path("M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13ZM15.3 15.3l5.2 5.2M7.5 10.5h6")],
      reset: [path("M4.5 12A7.5 7.5 0 1 0 6.7 6.7M4 3.5v4.5h4.5")],
      calendar: [path("M5.5 5h13a2 2 0 0 1 2 2v11.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3.5 10h17M8 3v4M16 3v4"), { tag: "rect", attrs: { x: 7, y: 13, width: 3, height: 3, rx: 0.5, stroke: "none" }, children: [] }],
      download: [path("M12 3.5v11M7.5 10l4.5 4.5 4.5-4.5M4.5 16.5v3h15v-3")],
    };
    for (const name of UI_ICON_NAMES) expect(uiIcon({ name, x: 0, y: 0 }).body[0].children, name).toEqual(expected[name]);
    expect(UI_ICONS.map((icon) => icon.title)).toEqual(["Sun", "Moon", "Zoom in", "Zoom out", "Reset", "Calendar", "Download"]);
  });

  test("The seven names", () => {
    expect(UI_ICON_NAMES).toEqual(["sun", "moon", "zoomIn", "zoomOut", "reset", "calendar", "download"]);
    for (const icon of UI_ICONS) {
      expect(icon.title.length, icon.name).toBeGreaterThan(0);
      expect(icon.description.length, icon.name).toBeGreaterThan(0);
      walk(icon.nodes, (node) => {
        if (typeof node === "string") return;
        for (const attr of ["fill", "stroke"]) {
          const value = node.attrs[attr];
          expect(value === undefined || value === "none", `${icon.name}: ${attr}=${value}`).toBe(true);
        }
      });
    }
  });

  test("Unknown icon or a hex colour", () => {
    expect(() => uiIcon({ name: "menu", x: 0, y: 0 })).toThrow(/^uiIcon: name: expected one of sun, moon/);
    expect(() => uiIcon({ name: "sun", x: 0, y: 0, colour: "#FFFFFF" })).toThrow(/^uiIcon: colour: colour literals are not allowed/);
    for (const colour of ["currentcolor", "inherit", " currentColor"]) {
      expect(() => uiIcon({ name: "sun", x: 0, y: 0, colour }), colour).toThrow(/^uiIcon: colour: /);
    }
  });
});

describe("Current colour on UI icons", () => {
  test("Current colour", () => {
    const current = uiIcon({ name: "zoomIn", x: 4, y: 8, size: 16, colour: "currentColor" });
    const inked = uiIcon({ name: "zoomIn", x: 4, y: 8, size: 16 });
    expect(current.body).toHaveLength(1);
    expect(current.body[0].tag).toBe("g");
    expect(current.body[0].attrs).toEqual({ transform: "translate(4 8) scale(0.6666666666666666)", fill: "currentColor", stroke: "currentColor" });
    expect(current.body[0].children).toEqual(inked.body[0].children);
  });

  test("Current colour on every icon", () => {
    for (const name of UI_ICON_NAMES) {
      const tree = uiIcon({ name, x: 0, y: 0, colour: "currentColor" });
      walk([...tree.body, ...tree.text], (node) => {
        if (typeof node === "string") return void expect(node).not.toMatch(/url\(|:\/\//);
        expect(SVG_TAGS).toContain(node.tag);
        for (const [attr, value] of Object.entries(node.attrs)) {
          expect(attr).not.toMatch(/^(href|xlink:href|style|on.*)$/i);
          expect(String(value), `${name}: ${attr}`).not.toMatch(/#[0-9A-Fa-f]{3,8}|url\(|:\/\//);
          if (attr === "fill" || attr === "stroke") expect(["currentColor", "none"], `${name}: ${attr}=${value}`).toContain(value);
        }
      });
      const root = el("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24" }, ...tree.body);
      for (const markup of [toSvg(root), renderToStaticMarkup(toReact(root))]) {
        expect(markup, name).toContain('fill="currentColor" stroke="currentColor"');
        expect(markup, name).not.toMatch(/#[0-9A-Fa-f]{3,8}|style=|href=/);
      }
    }
  });
});

describe("Link icons as data", () => {
  test("GitHub on light", () => {
    const group = linkIcon({ icon: "github", x: 0, y: 0 }).body[0];
    expect(group.attrs).toEqual({ transform: "translate(0 0) scale(1)", stroke: "none" });
    // The face first, with its outline and no frame behind it (ADR 0009).
    const [face, mark] = group.children as SvgNode[];
    expect(group.children).toHaveLength(2);
    expect(face.attrs).toEqual({ x: 2, y: 2, width: 38, height: 38, rx: 9, fill: "#FFFFFF", stroke: "#121212", "stroke-width": 2.5 });
    expect(mark.attrs.transform).toBe("translate(9.5 9) scale(0.0455)");
    const site = readFileSync(new URL("../fixtures/link-icons/social-github.svg", import.meta.url), "utf8");
    const path = /<path d="([^"]+)"/.exec(site)![1];
    expect((mark.children[0] as SvgNode).attrs.d).toBe(path);
    expect(LINK_ICONS.find((icon) => icon.name === "github")!.description).toMatch(/Font Awesome.*CC BY 4\.0/);
  });

  // Change colour-roles, task 2.3 (design D6): every face is white, and the data no longer names another.
  test("Faces", () => {
    for (const icon of LINK_ICONS) {
      expect(Object.hasOwn(icon, "face"), icon.name).toBe(false);
      expect((linkIcon({ icon: icon.name, x: 0, y: 0 }).body[0].children[0] as SvgNode).attrs.fill, icon.name).toBe("#FFFFFF");
    }
  });

  test("Glyphs as designed", () => {
    // Glyphs of brunosouzas.com e29b3dd, and the website globe.
    expect(LINK_ICONS.map((icon) => [icon.name, icon.title])).toEqual([
      ["github", "GitHub"],
      ["linkedin", "LinkedIn"],
      ["email", "Email"],
      ["website", "Website"],
      ["stackledger", "stackledger"],
      ["brunosouzas", "brunosouzas.com"],
      ["tenavu", "tenavu"],
    ]);
    const glyph = (icon: string) => (linkIcon({ icon, x: 0, y: 0 }).body[0].children as SvgNode[]).slice(1);
    const faceFill = (icon: string) => ((linkIcon({ icon, x: 0, y: 0 }).body[0].children as SvgNode[])[0]).attrs.fill;
    expect(["github", "linkedin", "email", "website", "stackledger", "brunosouzas", "tenavu"].map(faceFill)).toEqual(["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"]);
    const ink = "#121212";
    expect(glyph("linkedin")).toEqual([
      { tag: "rect", attrs: { x: 12, y: 18.5, width: 4, height: 11.5, rx: 1, fill: ink, stroke: "none" }, children: [] },
      { tag: "circle", attrs: { cx: 14, cy: 13.8, r: 2.4, fill: ink, stroke: "none" }, children: [] },
      { tag: "path", attrs: { d: "M19.5,30 V18.5 H23.5 V20.3 C24.5,19 26.2,18.1 28,18.1 C31.2,18.1 32.5,20.2 32.5,23.6 V30 H28.5 V24.3 C28.5,22.7 27.8,21.9 26.6,21.9 C25.2,21.9 23.5,22.8 23.5,24.7 V30 Z", fill: ink, stroke: "none" }, children: [] },
    ]);
    expect(glyph("email")).toEqual([
      { tag: "rect", attrs: { x: 9, y: 13, width: 24, height: 17, rx: 3, fill: "#FFFFFF", stroke: ink, "stroke-width": 2.5 }, children: [] },
      { tag: "path", attrs: { d: "M10,15 L21,23 L32,15", fill: "none", stroke: ink, "stroke-width": 2.5, "stroke-linejoin": "round" }, children: [] },
    ]);
    expect(glyph("website")).toEqual([
      { tag: "circle", attrs: { cx: 21, cy: 21, r: 10.5, fill: "#FFFFFF", stroke: ink, "stroke-width": 2.5 }, children: [] },
      { tag: "ellipse", attrs: { cx: 21, cy: 21, rx: 4.6, ry: 10.5, fill: "none", stroke: ink, "stroke-width": 2 }, children: [] },
      { tag: "path", attrs: { d: "M10.5 21H31.5M12.5 15.5H29.5M12.5 26.5H29.5", fill: "none", stroke: ink, "stroke-width": 2, "stroke-linecap": "round" }, children: [] },
    ]);
    expect(glyph("github")).toHaveLength(1);
  });

  test("Dark frame", () => {
    // No frame rect before the face: the group starts with it, white, outlined in surface.dark.muted.
    const [face] = linkIcon({ icon: "email", x: 0, y: 0, surface: "dark" }).body[0].children as SvgNode[];
    expect(face.attrs).toEqual({ x: 2, y: 2, width: 38, height: 38, rx: 9, fill: "#FFFFFF", stroke: "#ADA79D", "stroke-width": 2.5 });
  });

  // Spec illustration-pieces "Ink on the dark surface" (task 3.5).
  test("Link icon on dark", () => {
    const [face, mark] = linkIcon({ icon: "github", x: 0, y: 0, surface: "dark" }).body[0].children as SvgNode[];
    expect(face.attrs).toMatchObject({ fill: "#FFFFFF", stroke: "#ADA79D" });
    expect((mark.children[0] as SvgNode).attrs.fill).toBe("#121212");
  });

  test("Unknown icon", () => {
    expect(() => linkIcon({ icon: "x", x: 0, y: 0 })).toThrow(/^linkIcon: icon: expected one of github, linkedin, email, website, stackledger, brunosouzas, tenavu, found "x"$/);
    expect(() => linkIcon({ x: 0, y: 0 } as never)).toThrow(/^linkIcon: icon: missing required parameter/);
  });

  // Change presence-formats (AB#325), task 2.1: illustration-pieces "The stackledger link icon", "Link icons as data".
  const stackledger = (surface?: "light" | "dark") => linkIcon({ icon: "stackledger", x: 0, y: 0, ...(surface ? { surface } : {}) }).body[0];

  const productGlyph = (icon: string, surface?: "light" | "dark") => (linkIcon({ icon, x: 0, y: 0, ...(surface ? { surface } : {}) }).body[0].children as SvgNode[])[1];
  const markShapes = (brand: "stackledger" | "tenavu") => (symbol({ x: 0, y: 0, brand }).body[0].children as SvgNode[]);
  /** The box of the glyph's shapes through its group's transform, widened by half each stroke width. */
  const glyphBox = (icon: string) => {
    const glyph = productGlyph(icon);
    const [, tx, ty, k] = /^translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)$/.exec(String(glyph.attrs.transform))!.map(Number);
    const boxes = (glyph.children as SvgNode[]).map((node) => boxOf(node)).map(([x0, y0, x1, y1]) => [tx + k * x0, ty + k * y0, tx + k * x1, ty + k * y1]);
    return [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))];
  };

  for (const [name, transform] of [["stackledger", "translate(5.16 5.12) scale(0.875)"], ["tenavu", "translate(5.47 6.52) scale(0.875)"]] as const) {
    test(name === "tenavu" ? "tenavu on both surfaces" : "stackledger on light", () => {
      const light = linkIcon({ icon: name, x: 0, y: 0 }).body[0];
      expect(light.attrs).toEqual({ transform: "translate(0 0) scale(1)", stroke: "none" });
      expect(light.children).toHaveLength(2);
      expect((light.children as SvgNode[])[0].attrs).toMatchObject({ x: 2, y: 2, width: 38, height: 38, rx: 9, fill: "#FFFFFF", stroke: "#121212", "stroke-width": 2.5 });
      expect(productGlyph(name).attrs).toEqual({ transform });
      expect(productGlyph(name).children).toEqual(markShapes(name));
      const dark = linkIcon({ icon: name, x: 0, y: 0, surface: "dark" }).body[0].children as SvgNode[];
      expect(dark[0].attrs).toEqual({ ...(light.children as SvgNode[])[0].attrs, stroke: "#ADA79D" });
      expect(dark[1]).toEqual(productGlyph(name));
      const mine = LINK_ICONS.find((icon) => icon.name === name)!;
      expect([mine.title, mine.description]).toEqual([name, name === "tenavu" ? "tenavu icon: the product's mark, a t with the family's moon." : "stackledger icon: the product's mark, an s with the family's moon."]);
    });

    test(name === "tenavu" ? "tenavu inside the face" : "Glyph inside the face", () => {
      const [x0, y0, x1, y1] = glyphBox(name);
      expect(x0 >= 2 && y0 >= 2 && x1 <= 40 && y1 <= 40).toBe(true);
      expect(Math.abs((x0 + x1) / 2 - 21)).toBeLessThanOrEqual(0.01);
      expect(Math.abs((y0 + y1) / 2 - 21)).toBeLessThanOrEqual(0.01);
    });
  }

  test("stackledger on dark", () => {
    const dark = productGlyph("stackledger", "dark").children as SvgNode[];
    expect([dark[0].attrs.stroke, dark[1].attrs.fill]).toEqual(["#3B5BDB", "#E04E17"]);
    const data = LINK_ICONS.find((icon) => icon.name === "stackledger")!;
    expect([data.title, data.description]).toEqual(["stackledger", "stackledger icon: the product's mark, an s with the family's moon."]);
  });

  test("Same size as the other link icons", () => {
    const transform = (icon: string) => linkIcon({ icon, x: 10, y: 20, size: 28 }).body[0].attrs.transform;
    expect(transform("stackledger")).toBe(transform("github"));
    expect(transform("stackledger")).toBe(`translate(10 20) scale(${28 / 46})`);
  });

  test("Link icon list", () => {
    expect(LINK_ICON_NAMES).toEqual(["github", "linkedin", "email", "website", "stackledger", "brunosouzas", "tenavu"]);
    for (const icon of LINK_ICONS) {
      expect(icon.title.trim()).not.toBe("");
      expect(icon.description.trim()).not.toBe("");
    }
  });

  // Change brand-link-icon (AB#326), task 1.2: illustration-pieces "The brunosouzas link icon", "Link icons as data".
  const brand = (surface?: "light" | "dark") => linkIcon({ icon: "brunosouzas", x: 0, y: 0, ...(surface ? { surface } : {}) }).body[0];

  test("brunosouzas on light", () => {
    const group = brand();
    expect(group.attrs).toEqual({ transform: "translate(0 0) scale(1)", stroke: "none" });
    expect(group.children).toEqual([
      { tag: "rect", attrs: { x: 2, y: 2, width: 38, height: 38, rx: 9, fill: "#FFFFFF", stroke: "#121212", "stroke-width": 2.5 }, children: [] },
      { tag: "g", attrs: { transform: "translate(5.56 6.52) scale(0.875)" }, children: [
        { tag: "rect", attrs: { x: 5, y: 3, width: 5.5, height: 26, rx: 2.75, fill: "#121212" }, children: [] },
        { tag: "circle", attrs: { cx: 17.5, cy: 20.5, r: 7.3, fill: "none", stroke: "#121212", "stroke-width": 4.6 }, children: [] },
        { tag: "circle", attrs: { cx: 27.5, cy: 9, r: 2.8, fill: "#E04E17" }, children: [] },
      ] },
    ]);
    const data = LINK_ICONS.find((icon) => icon.name === "brunosouzas")!;
    expect([data.title, data.description]).toEqual(["brunosouzas.com", "brunosouzas.com icon: the brand symbol, a b with a moon."]);
  });

  test("brunosouzas on dark", () => {
    const light = brand().children as SvgNode[];
    const dark = brand("dark").children as SvgNode[];
    expect(dark[0].attrs).toEqual({ ...light[0].attrs, stroke: "#ADA79D" });
    expect(dark.slice(1)).toEqual(light.slice(1));
    const [haste, ring, moon] = dark[1].children as SvgNode[];
    expect([haste.attrs.fill, ring.attrs.stroke, moon.attrs.fill]).toEqual(["#121212", "#121212", "#E04E17"]);
  });

  test("Same drawing as the symbol", () => {
    const glyph = (brand().children as SvgNode[])[1];
    const drawn = symbol({ x: 0, y: 0 }).body[0];
    expect(glyph.children).toEqual(drawn.children);
    expect(glyph.children).toHaveLength(3);
  });

  // Change brand-link-icon, task 1.5: illustration-pieces "Each link icon stands alone".
  test("No combined link icons in the package", () => {
    const names = Object.keys(ROOT).filter((name) => /link.?icon|icon.?row|links/i.test(name)).sort();
    expect(names).toEqual(["LINK_ICONS", "LINK_ICON_NAMES", "LINK_ICON_SIZE", "linkIcon"]);
    expect(names.filter((name) => name in PIECES)).toEqual(["linkIcon"]);
  });

  test("Glyph inside the face, brunosouzas", () => {
    const glyph = (brand().children as SvgNode[])[1];
    const [, tx, ty, k] = /^translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)$/.exec(String(glyph.attrs.transform))!.map(Number);
    const boxes = (glyph.children as SvgNode[]).map((node) => {
      const half = node.attrs["stroke-width"] === undefined ? 0 : Number(node.attrs["stroke-width"]) / 2;
      const [x0, y0, x1, y1] = node.tag === "circle"
        ? [Number(node.attrs.cx) - Number(node.attrs.r), Number(node.attrs.cy) - Number(node.attrs.r), Number(node.attrs.cx) + Number(node.attrs.r), Number(node.attrs.cy) + Number(node.attrs.r)]
        : [Number(node.attrs.x), Number(node.attrs.y), Number(node.attrs.x) + Number(node.attrs.width), Number(node.attrs.y) + Number(node.attrs.height)];
      return [x0 - half, y0 - half, x1 + half, y1 + half].map((n, i) => (i % 2 === 0 ? tx : ty) + n * k);
    });
    for (const box of boxes) for (const edge of box) expect(edge >= 2 && edge <= 40).toBe(true);
    const span = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))];
    expect(span.map((n) => Math.round(n * 10) / 10)).toEqual([9.9, 9.1, 32.1, 32.9]);
    expect(Math.abs((span[0] + span[2]) / 2 - 21)).toBeLessThan(0.01);
    expect(Math.abs((span[1] + span[3]) / 2 - 21)).toBeLessThan(0.01);
  });
});

describe("Icons hold no link, style or script", () => {
  test("Every icon as a standalone file", () => {
    const trees: Drawn[] = [];
    for (const surface of surfaces) {
      for (const name of UI_ICON_NAMES) trees.push(uiIcon({ name, x: 0, y: 0, colour: surface === "light" ? "color.ink" : "surface.dark.text" }));
      for (const icon of LINK_ICON_NAMES) trees.push(linkIcon({ icon, x: 0, y: 0, surface }));
    }
    expect(trees).toHaveLength(28);
    for (const tree of trees) {
      walk([...tree.body, ...tree.text], (node) => {
        if (typeof node === "string") {
          expect(node).not.toMatch(/url\(|:\/\//);
          return;
        }
        expect(SVG_TAGS).toContain(node.tag);
        for (const [name, value] of Object.entries(node.attrs)) {
          expect(name).not.toMatch(/^(href|xlink:href|style|on.*)$/i);
          expect(String(value)).not.toMatch(/url\(|:\/\//);
        }
      });
      const file = toSvg(el("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 46 46" }, ...tree.body));
      expect(file.split("://")).toHaveLength(2);
      expect(file).toContain('xmlns="http://www.w3.org/2000/svg"');
    }
  });
});

describe("New pieces carry their own stroke", () => {
  test("Inside the outlined group", () => {
    const drawings: [string, Drawn][] = [];
    for (const surface of surfaces) {
      drawings.push(
        ["renewalRing", renewalRing({ cx: 0, cy: 0, r: 18, surface })],
        ["suggestedHalo", suggestedHalo({ cx: 0, cy: 0, r: 21, surface })],
        ["licenceMark", licenceMark({ cx: 0, cy: 0, surface })],
        ["zone 1", zone({ points: [[0, 0]], fill: "color.state.healthy", surface })],
        ["zone 2", zone({ points: [[0, 0], [10, 0]], fill: "color.state.healthy", surface })],
        ["zone 3", zone({ points: [[0, 0], [10, 0], [5, 8]], fill: "color.state.healthy", surface })],
        ...UI_ICON_NAMES.map((name) => [`uiIcon ${name}`, uiIcon({ name, x: 0, y: 0 })] as [string, Drawn]),
        ...LINK_ICON_NAMES.map((icon) => [`linkIcon ${icon}`, linkIcon({ icon, x: 0, y: 0, surface })] as [string, Drawn]),
      );
    }
    // The ledgerMark page carries its own stroke on both surfaces (change stackledger-product-layer, task 2.3).
    for (const surface of surfaces) drawings.push([`ledgerMark ${surface}`, ledgerMark({ x: 0, y: 0, surface })]);
    // The ten body diagram pieces (change body-diagram-pieces, task 3.3).
    for (const surface of surfaces) {
      for (const [name, params] of Object.entries(BODY_DIAGRAM)) drawings.push([`${name} ${surface}`, (DIAGRAM_PIECES[name as keyof typeof DIAGRAM_PIECES] as unknown as (p: object) => Drawn)({ ...params, surface })]);
      drawings.push(
        ["altFrame sections", altFrame({ x: 0, y: 0, width: 200, height: 100, tag: "alt", condition: "[x]", sections: [{ y: 50, tag: "else", condition: "[y]" }], surface })],
        ["edgeLabel backdrop", edgeLabel({ x: 0, y: 0, lines: ["a"], backdrop: true, surface })],
        // Change designer-formats (AB#173): the start dot.
        [`stateStart ${surface}`, stateStart({ cx: 0, cy: 0, surface })],
      );
    }
    // Change colour-roles, task 2.1: the half disc of ◐ has a fill alone, so the piece's group sets the stroke.
    for (const kind of STATE_SIGN_KINDS) drawings.push([`stateSign ${kind}`, stateSign({ kind, cx: 0, cy: 0 })]);
    const shapes = new Set(["circle", "ellipse", "rect", "line", "polyline", "polygon", "path"]);
    for (const [label, drawn] of drawings) {
      walk(drawn.body, (node, ancestors) => {
        if (typeof node === "string" || !shapes.has(node.tag)) return;
        const stroked = node.attrs.stroke !== undefined || ancestors.some((a) => a.tag === "g" && a.attrs.stroke !== undefined);
        expect(stroked, `${label}: ${node.tag}`).toBe(true);
      });
    }
  });
});
