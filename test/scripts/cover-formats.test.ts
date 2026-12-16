// Integration tests of the cover command's diagram and icon formats, text tables,
// --lang and customAt (spec cover-cli; change designer-formats, tasks 3.1-3.4),
// and of the flow format and --layout (spec flow-diagrams; change
// flow-diagram-format, tasks 3.1 and 3.2).
// Each test title is the spec scenario it proves.
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { buildCover, COVER_USAGE, runCover } from "../../scripts/cover";
import { bannerRingCount, coverTree, validateCoverSpec, type CoverSpec } from "../../src/pieces/cover";
import { LINKEDIN_PHOTO_MARGIN, LINKEDIN_PHOTO_ZONES } from "../../src/pieces/index";
import { EIP_ICONS } from "../../src/pieces/eip-icons";
import type { SvgNode } from "../../src/pieces/node";
import { toSvg } from "../../src/pieces/render";
import { symbol } from "../../src/pieces/symbol";
import { tokens } from "../../tokens/generated/tokens";

const FIXTURES = new URL("../fixtures/covers/", import.meta.url).pathname;
const STATES = join(FIXTURES, "circuit-breaker-states.json");

const folders: string[] = [];
afterEach(() => {
  for (const folder of folders.splice(0)) {
    chmodSync(folder, 0o755);
    rmSync(folder, { recursive: true, force: true });
  }
});

const workspace = () => {
  const root = mkdtempSync(join(tmpdir(), "cover-formats-"));
  folders.push(root);
  const out: string[] = [];
  const err: string[] = [];
  const run = (...args: string[]) => {
    out.length = 0;
    err.length = 0;
    return runCover(args, { cwd: root, log: (l) => out.push(l), error: (l) => err.push(l) });
  };
  const write = (name: string, spec: unknown) => writeFileSync(join(root, name), typeof spec === "string" ? spec : JSON.stringify(spec));
  return { root, out, err, run, write };
};

const cover = (extra: Record<string, unknown> = {}) => ({ id: "t", title: "Title", description: "Description", background: "trackAi", rings: { cx: 400, cy: 215 }, pieces: [] as unknown[], ...extra });
const diagram = (extra: Record<string, unknown> = {}) => ({ id: "d", title: "Title", description: "Description", format: "diagram", height: 322, rings: { cx: 280, cy: 161 }, pieces: [] as unknown[], ...extra });
const icon = (piece: Record<string, unknown>, extra: Record<string, unknown> = {}) => ({ id: "i", format: "icon", pieces: [piece], ...extra });
const tables = (en: Record<string, unknown>, pt: Record<string, unknown> = en) => ({ en, pt });

const problems = async (spec: unknown, lang?: string): Promise<string[]> => {
  const result = await buildCover(JSON.stringify(spec), "spec.json", lang);
  return result.ok ? [] : result.lines;
};
const svgOf = async (spec: unknown, lang?: string): Promise<string> => {
  const result = await buildCover(JSON.stringify(spec), "s", lang);
  expect(result.ok ? [] : result.lines).toEqual([]);
  return result.ok ? result.svg : "";
};
const rootOf = (svg: string) => /^<svg [^>]*>/.exec(svg)![0];
const ringRadii = (svg: string, stroke = "#EDE8DE", width = "1.4"): number[] => {
  const group = new RegExp(`<g fill="none" stroke="${stroke}" stroke-width="${width}">([\\s\\S]*?)</g>`).exec(svg)![1];
  return [...group.matchAll(/ r="([\d.]+)"/g)].map((m) => Number(m[1]));
};
/** The children of the first group whose opening tag matches. */
const groupOf = (svg: string, opening: string): string => {
  const start = svg.indexOf(opening);
  expect(start, opening).toBeGreaterThan(-1);
  const indent = svg.lastIndexOf("\n", start);
  const pad = svg.slice(indent + 1, start);
  const end = svg.indexOf(`\n${pad}</g>`, start);
  return svg.slice(start, end);
};

describe("Invocation problems", () => {
  test("Language option problems", async () => {
    const ws = workspace();
    cpSync(STATES, join(ws.root, "spec.json"));
    expect(await ws.run("spec.json", "--out", "d.svg", "--lang")).toBe(1);
    expect(ws.err).toEqual(["--lang needs a value: <code>", COVER_USAGE]);
    expect(await ws.run("spec.json", "--out", "d.svg", "--lang", "pt", "--lang", "en")).toBe(1);
    expect(ws.err).toEqual(["--lang given more than once", COVER_USAGE]);
    expect(await ws.run("spec.json", "--out", "d.svg", "--lang", "PT")).toBe(1);
    expect(ws.err).toEqual(["--lang expects a language code such as pt or en, found PT", COVER_USAGE]);
    expect(COVER_USAGE).toBe("usage: npm run cover -- <spec.json> --out <file.svg> [--lang <code>] [--layout wide|standing] [--surface light|dark]");
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });
});

describe("Every spec problem at once", () => {
  test("Colour literal in a refused key", async () => {
    expect(await problems(diagram({ background: "#fff" }))).toEqual(["background: colour literals are not allowed; use a token path"]);
  });

  test("Table problems stop the check", async () => {
    const spec = diagram({ title: "", text: { en: { open: 5 }, pt: { open: "x" } } });
    expect(await problems(spec, "en")).toEqual(["text.en.open: expected a non-empty string or a non-empty array of non-empty strings"]);
    expect(await problems({ ...spec, text: tables({ open: "x" }) }, "en")).toEqual(["title: expected a non-empty string"]);
  });
});

describe("No current colour in a spec", () => {
  test("Current colour in an icon spec", async () => {
    const ws = workspace();
    ws.write("spec.json", icon({ piece: "uiIcon", name: "sun", colour: "currentColor" }, { title: "Sun", description: "Light theme" }));
    expect(await ws.run("spec.json", "--out", "i.svg")).toBe(1);
    expect(ws.err[0]).toBe("pieces[0].colour: currentColor is for icons inline in a page; a cover uses a token path");
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });
});

describe("Diagram output", () => {
  test("Diagram frame", async () => {
    const svg = await svgOf(diagram({ pieces: [{ piece: "diagramBox", x: 70, y: 56, width: 130, text: ["CLOSED"], fill: "color.state.healthy" }] }));
    expect(rootOf(svg)).toContain('width="800" height="460" viewBox="0 0 560 322"');
    expect(svg).toContain('<rect width="560" height="322" rx="9.8"/>');
    expect(svg).toContain('<rect width="560" height="322" rx="9.8" fill="#F6F3EC"/>');
    expect(svg).toContain('<g fill="none" stroke="#EDE8DE" stroke-width="1.4">');
    const clipped = groupOf(svg, '<g clip-path="url(#d-frame)">\n    <g stroke=');
    expect(clipped).toContain('<rect x="70" y="56" width="130"');
  });

  test("Smallest diagram", async () => {
    const ws = workspace();
    ws.write("spec.json", diagram({ height: 1 }));
    expect(await ws.run("spec.json", "--out", "d.svg")).toBe(0);
    expect(rootOf(readFileSync(join(ws.root, "d.svg"), "utf8"))).toContain('width="800" height="1.43" viewBox="0 0 560 1"');
  });
});

describe("Diagram keys", () => {
  test("Height out of range", async () => {
    const { height: _, ...without } = diagram();
    for (const spec of [without, diagram({ height: 0 }), diagram({ height: 10001 }), diagram({ height: "322" })]) {
      expect(await problems(spec)).toEqual(["height: expected a number from 1 to 10000"]);
    }
    const ws = workspace();
    ws.write("spec.json", diagram({ height: 0 }));
    expect(await ws.run("spec.json", "--out", "d.svg")).toBe(1);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });

  test("Background in a diagram", async () => {
    expect(await problems(diagram({ background: "trackIntegration" }))).toEqual(["background: a diagram is drawn on color.panel; background is for covers and banners"]);
  });

  test("Height on a cover", async () => {
    expect(await problems(cover({ height: 420 }))).toEqual(["height: only a diagram takes a height"]);
  });
});

describe("Diagram outline and labels", () => {
  test("Pill in a diagram", async () => {
    const svg = await svgOf(diagram({ pieces: [{ piece: "pill", x: 100, y: 100, text: "OPEN" }] }));
    const outlined = groupOf(svg, '<g stroke="#121212" stroke-width="3" stroke-linejoin="round">');
    expect(outlined).toContain("<rect ");
    const labels = groupOf(svg, '<g font-size="13" font-weight="700" fill="#121212" text-anchor="middle">');
    expect(labels).toContain(">OPEN</text>");
  });

  test("Piece with its own stroke", async () => {
    const params = { piece: "diagramBox", x: 70, y: 56, width: 130, text: ["CLOSED"], fill: "color.state.healthy" };
    const own = await svgOf(diagram({ pieces: [params] }));
    expect(own).toContain('stroke="#121212" stroke-width="3" stroke-linejoin="round"/>');
    // The same piece in a cover's outlined group (width 4) keeps its own width 3.
    expect(await svgOf(cover({ pieces: [params] }))).toContain('fill="#3DDC84" stroke="#121212" stroke-width="3" stroke-linejoin="round"/>');
  });
});

describe("Diagram rings at the shown scale", () => {
  test("Published rings", async () => {
    const radii = ringRadii(await svgOf(diagram()));
    expect(radii).toHaveLength(15);
    expect(radii).toEqual(Array.from({ length: 15 }, (_, i) => Math.round((49 + 19.6 * i) * 100) / 100));
    expect([radii[0], radii[14]]).toEqual([49, 323.4]);
    // At 800 / 560 they show at step 28 and width 2.
    expect(Math.round((radii[1] - radii[0]) * (800 / 560) * 100) / 100).toBe(28);
    expect(Math.round(1.4 * (800 / 560) * 100) / 100).toBe(2);
  });

  test("First ring beyond every corner", async () => {
    expect(ringRadii(await svgOf(diagram({ rings: { cx: 280, cy: 161, radius: 400 } })))).toEqual([400]);
  });

  test("Centre far outside the diagram", async () => {
    const radii = ringRadii(await svgOf(diagram({ height: 10000, rings: { cx: -10000, cy: -10000 } })));
    expect(radii).toHaveLength(1153);
    expect([radii[0], radii[1152]]).toEqual([49, 22628.2]);
  });

  test("Most rings", async () => {
    const radii = ringRadii(await svgOf(diagram({ height: 10000, rings: { cx: -10000, cy: -10000, radius: 0.01 } })));
    expect(radii).toHaveLength(1155);
    expect([radii[0], radii[1154]]).toEqual([0.01, 22618.41]);
  });
});

describe("Icon output", () => {
  test("EIP icon", async () => {
    const svg = await svgOf(JSON.parse(readFileSync(join(FIXTURES, "eip-splitter.json"), "utf8")));
    const splitter = EIP_ICONS.find((i) => i.name === "splitter")!;
    expect(rootOf(svg)).toContain('width="64" height="40" viewBox="0 0 64 40"');
    expect(svg).toContain('<title id="eip-splitter-title">Splitter</title>');
    expect(svg).toContain(`<desc id="eip-splitter-desc">${splitter.description}</desc>`);
    expect(splitter.description).toContain("CC BY 4.0");
    expect(svg).toContain('<g transform="translate(0 0) scale(1)" stroke="none">');
  });

  test("UI icon box", async () => {
    const svg = await svgOf(icon({ piece: "uiIcon", name: "sun", size: 48, colour: "color.state.blocked" }, { title: "Sun", description: "Light theme" }));
    expect(rootOf(svg)).toContain('width="48" height="48" viewBox="0 0 48 48"');
  });

  // Change site-palette-and-category-badges, task 3.1.
  test("Category badge box", async () => {
    const svg = await svgOf(icon({ piece: "categoryIcon", category: "integration", scale: 4 }, { title: "Integration", description: "Integration category." }));
    expect(rootOf(svg)).toContain('width="168" height="168" viewBox="0 0 168 168"');
    expect(svg).toContain('<g data-piece="category-icon-integration" transform="translate(0 0) scale(4)">');
    expect(svg).toContain('<circle cx="21" cy="21" r="19.5" fill="#F7C6A1" stroke="#E3AB84" stroke-width="1"/>');
    expect(svg).toContain('<g data-piece="brand-icon-pointToPointChannel" transform="translate(9 9) scale(0.5)" stroke="none">');
    expect(svg).not.toContain("<style");
  });

  test("Not one icon piece", async () => {
    const message = "pieces: an icon spec holds exactly one piece: eipIcon, uiIcon, linkIcon or categoryIcon";
    expect(await problems({ id: "i", title: "T", description: "D", format: "icon", pieces: [{ piece: "eipIcon", name: "splitter" }, { piece: "eipIcon", name: "aggregator" }] })).toEqual([message]);
    expect(await problems(icon({ piece: "pill", x: 0, y: 0, text: "a" }, { title: "T", description: "D" }))).toEqual([message]);
  });

  test("Icon off the origin", async () => {
    expect(await problems(icon({ piece: "eipIcon", name: "splitter", x: 4 }))).toEqual(["pieces[0].x: an icon is drawn at 0, 0"]);
  });

  // Change presence-formats (AB#325), task 2.3: illustration-pieces "The stackledger link icon".
  test("stackledger in an icon spec", async () => {
    const text = { title: "stackledger", description: "stackledger icon: the product's mark, an s with the family's moon." };
    const svg = await svgOf(icon({ piece: "linkIcon", icon: "stackledger" }, text));
    expect(rootOf(svg)).toContain('width="46" height="46" viewBox="0 0 46 46"');
    expect(svg).toContain('<g transform="translate(7.01 3.26) scale(0.875)">');
    // The palette check on the drawn tree, on both surfaces: the v2 palette (ADR 0009), no state colour.
    const palette = new Set<string>([
      ...Object.values(tokens.brand).flatMap((theme) => Object.entries(theme).flatMap(([role, value]) => (role === "stackledgerAccent" || role === "tenavuAccent" ? [] : [value]))),
      ...Object.values(tokens.surface).flatMap((theme) => Object.values(theme).map(String)),
      tokens.color.white, tokens.color.ink, tokens.color.ring, tokens.color.panel,
      ...Object.values(tokens.illustration),
      // The product accent, admitted for this icon only.
      tokens.brand.light.stackledgerAccent,
      "none",
    ]);
    const paints = (node: SvgNode | string): string[] =>
      typeof node === "string" ? [] : [...["fill", "stroke"].flatMap((attr) => (node.attrs[attr] === undefined ? [] : [String(node.attrs[attr])])), ...node.children.flatMap(paints)];
    for (const surface of ["light", "dark"] as const) {
      const spec = icon({ piece: "linkIcon", icon: "stackledger", surface }, text);
      expect(validateCoverSpec(spec)).toEqual([]);
      const found = paints(coverTree(spec as CoverSpec));
      expect(found.filter((value) => !palette.has(value))).toEqual([]);
      expect(found).toContain(tokens.brand.light.stackledgerAccent);
    }
  });

  // Change brand-link-icon (AB#326), task 1.5: illustration-pieces "Each link icon stands alone".
  test("Two link icons in one icon spec", async () => {
    const ws = workspace();
    ws.write("spec.json", { id: "i", title: "T", description: "D", format: "icon", pieces: [{ piece: "linkIcon", icon: "brunosouzas" }, { piece: "linkIcon", icon: "website" }] });
    expect(await ws.run("spec.json", "--out", "i.svg")).toBe(1);
    expect(ws.err[0]).toBe("pieces: an icon spec holds exactly one piece: eipIcon, uiIcon, linkIcon or categoryIcon");
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });

  // Change brand-link-icon (AB#326), task 1.4: illustration-pieces "The brunosouzas link icon".
  test("brunosouzas in an icon spec", async () => {
    const text = { title: "brunosouzas.com", description: "brunosouzas.com icon: the brand symbol, a b with a moon." };
    for (const surface of ["light", "dark"] as const) {
      const svg = await svgOf(icon({ piece: "linkIcon", icon: "brunosouzas", surface }, text));
      expect(rootOf(svg)).toContain('width="46" height="46" viewBox="0 0 46 46"');
      expect(svg).toContain('<g transform="translate(7.9 7.11) scale(0.875)">');
      expect(svg).toContain(surface === "dark" ? 'stroke="#ADA79D"' : 'stroke="#121212"');
    }
    // The palette check on the drawn tree, on both surfaces: the v2 palette (ADR 0009), no state colour.
    const palette = new Set<string>([
      ...Object.values(tokens.brand).flatMap((theme) => Object.entries(theme).flatMap(([role, value]) => (role === "stackledgerAccent" || role === "tenavuAccent" ? [] : [value]))),
      ...Object.values(tokens.surface).flatMap((theme) => Object.values(theme).map(String)),
      tokens.color.white, tokens.color.ink, tokens.color.ring, tokens.color.panel,
      ...Object.values(tokens.illustration),
      "none",
    ]);
    const paints = (node: SvgNode | string): string[] =>
      typeof node === "string" ? [] : [...["fill", "stroke"].flatMap((attr) => (node.attrs[attr] === undefined ? [] : [String(node.attrs[attr])])), ...node.children.flatMap(paints)];
    for (const surface of ["light", "dark"] as const) {
      const spec = icon({ piece: "linkIcon", icon: "brunosouzas", surface }, text);
      expect(validateCoverSpec(spec)).toEqual([]);
      const found = paints(coverTree(spec as CoverSpec));
      expect(found.filter((value) => !palette.has(value))).toEqual([]);
      expect(found).toContain(tokens.color.ink);
    }
  });
});

describe("Icon keys", () => {
  test("Rings in an icon", async () => {
    const ws = workspace();
    ws.write("spec.json", icon({ piece: "eipIcon", name: "splitter" }, { rings: { cx: 0, cy: 0 } }));
    expect(await ws.run("spec.json", "--out", "i.svg")).toBe(1);
    expect(ws.err[0]).toBe("rings: not used by the icon format");
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
    for (const key of ["background", "custom", "customAt", "height"]) {
      const value = key === "custom" ? { tag: "rect" } : key === "background" ? "trackIntegration" : 1;
      expect(await problems(icon({ piece: "eipIcon", name: "splitter" }, { [key]: value }))).toEqual([`${key}: not used by the icon format`]);
    }
  });

  // Change identity-v2-type-pieces-cleanup, task 5.4.
  test("Signature in an icon", async () => {
    for (const signature of [true, false]) {
      const ws = workspace();
      ws.write("spec.json", icon({ piece: "eipIcon", name: "splitter" }, { signature }));
      expect(await ws.run("spec.json", "--out", "i.svg")).toBe(1);
      expect(ws.err[0]).toBe("signature: not used by the icon format");
      expect(readdirSync(ws.root)).toEqual(["spec.json"]);
    }
  });

  test("Title on an EIP icon", async () => {
    expect(await problems(icon({ piece: "eipIcon", name: "splitter" }, { title: "Splitter" }))).toEqual(["title: comes from the EIP icon, with its CC BY 4.0 credit"]);
  });

  test("UI icon without a title", async () => {
    expect(await problems(icon({ piece: "uiIcon", name: "sun" }, { description: "Light theme" }))).toEqual(["title: expected a non-empty string"]);
  });

  // Change site-palette-and-category-badges, task 3.1.
  test("Category badge without a description", async () => {
    const ws = workspace();
    ws.write("spec.json", icon({ piece: "categoryIcon", category: "delivery" }, { title: "Delivery" }));
    expect(await ws.run("spec.json", "--out", "i.svg")).toBe(1);
    expect(ws.err).toEqual(["description: expected a non-empty string", "cover: 1 problem(s) in spec.json; no file written"]);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });
});

describe("Text tables", () => {
  test("Missing translation", async () => {
    const spec = diagram({ text: { en: { open: "a", close: "b" }, pt: { close: "c" } } });
    for (const lang of ["en", "pt", undefined]) expect(await problems(spec, lang)).toEqual(["text.pt.open: missing: another language defines it"]);
  });

  test("Bad table", async () => {
    expect(await problems(diagram({ text: { en: { a: "x" }, PT: { a: "y" } } }), "en")).toEqual(["text.PT: expected a language code such as pt or en"]);
    expect(await problems(diagram({ text: tables({ open: 5 }) }), "en")).toEqual([
      "text.en.open: expected a non-empty string or a non-empty array of non-empty strings",
      "text.pt.open: expected a non-empty string or a non-empty array of non-empty strings",
    ]);
    expect((await problems(diagram({ text: tables({ close: [] }) }), "en"))[0]).toBe("text.en.close: expected a non-empty string or a non-empty array of non-empty strings");
    const ws = workspace();
    ws.write("spec.json", diagram({ text: tables({ close: [] }) }));
    expect(await ws.run("spec.json", "--out", "d.svg", "--lang", "en")).toBe(1);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });
});

describe("Text references", () => {
  test("One spec, two languages", async () => {
    const ws = workspace();
    cpSync(STATES, join(ws.root, "spec.json"));
    for (const [lang, title, line] of [["pt", "Estados do circuit breaker", "taxa de falha na janela"], ["en", "Circuit breaker states", "failure rate in the window"]]) {
      expect(await ws.run("spec.json", "--lang", lang, "--out", `${lang}.svg`)).toBe(0);
      const svg = readFileSync(join(ws.root, `${lang}.svg`), "utf8");
      expect(svg).toBe(readFileSync(join(FIXTURES, `circuit-breaker-states-${lang}.svg`), "utf8"));
      expect(svg).toContain(`>${title}</title>`);
      expect(svg).toContain(`>${line}</text>`);
    }
  });

  test("Unknown key", async () => {
    const spec = diagram({
      title: "",
      text: tables({ open: ["a"] }),
      pieces: [
        { piece: "stateStart", cx: 10, cy: 10 },
        { piece: "stateStart", cx: 20, cy: 10 },
        { piece: "stateStart", cx: 30, cy: 10 },
        { piece: "edgeLabel", x: 0, y: 0, lines: "@opne" },
      ],
    });
    expect(await problems(spec, "en")).toEqual(["pieces[3].lines: unknown text key opne", "title: expected a non-empty string"]);
  });

  test("Value of the wrong type", async () => {
    const spec = cover({ text: tables({ open: ["a", "b"] }), pieces: [{ piece: "pill", x: 100, y: 100, text: "@open" }] });
    const lines = await problems(spec, "en");
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^pieces\[0\]\.text: /);
    // The same message the pill gives for a non-string label written in place.
    expect(lines).toEqual(await problems(cover({ pieces: [{ piece: "pill", x: 100, y: 100, text: ["a", "b"] }] })));
  });

  test("At sign without tables", async () => {
    expect(await svgOf(cover({ pieces: [{ piece: "pill", x: 100, y: 100, text: "@home" }] }))).toContain(">@home</text>");
  });
});

describe("Language choice", () => {
  test("No language chosen", async () => {
    const ws = workspace();
    cpSync(STATES, join(ws.root, "spec.json"));
    expect(await ws.run("spec.json", "--out", "d.svg")).toBe(1);
    expect(ws.err).toEqual(["text: choose a language with --lang (en, pt)", "cover: 1 problem(s) in spec.json; no file written"]);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });

  test("Unknown language", async () => {
    const ws = workspace();
    cpSync(STATES, join(ws.root, "spec.json"));
    expect(await ws.run("spec.json", "--out", "d.svg", "--lang", "fr")).toBe(1);
    expect(ws.err[0]).toBe("text: no table for fr (en, pt)");
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });

  test("Language without tables", async () => {
    const ws = workspace();
    cpSync(join(FIXTURES, "spec-driven-development.json"), join(ws.root, "spec.json"));
    expect(await ws.run("spec.json", "--out", "c.svg", "--lang", "en")).toBe(1);
    expect(ws.err[0]).toBe("text: --lang needs text tables");
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });

  test("Ids per language", async () => {
    const svg = await svgOf(JSON.parse(readFileSync(STATES, "utf8")), "pt");
    expect(rootOf(svg)).toContain('aria-labelledby="circuit-breaker-states-pt-title circuit-breaker-states-pt-desc"');
    expect(svg).toContain('<clipPath id="circuit-breaker-states-pt-frame">');
  });
});

describe("Free-form object's place", () => {
  const custom = { tag: "rect", attrs: { x: 0, y: 0, width: 10, height: 10, fill: "color.state.blocked" } };
  const pills = [
    { piece: "pill", x: 100, y: 100, text: "A", fill: "color.white" },
    { piece: "pill", x: 300, y: 100, text: "B", fill: "color.state.healthy" },
  ];

  test("Custom under a pill", async () => {
    const svg = await svgOf(cover({ pieces: pills, custom, customAt: 1 }));
    const outlined = groupOf(svg, '<g stroke="#121212" stroke-width="4" stroke-linejoin="round">');
    const a = outlined.indexOf('fill="#FFFFFF"');
    const c = outlined.indexOf('<rect x="0" y="0" width="10" height="10" fill="#FF8A3D"/>');
    const b = outlined.indexOf('fill="#3DDC84"');
    expect(a).toBeGreaterThan(-1);
    expect(a < c && c < b).toBe(true);
    expect(svg.indexOf(">A</text>")).toBeGreaterThan(svg.indexOf("</g>", b));
    expect(svg.indexOf(">B</text>")).toBeGreaterThan(svg.indexOf("</g>", b));
  });

  test("Default place", async () => {
    const without = await svgOf(cover({ pieces: pills, custom }));
    expect(await svgOf(cover({ pieces: pills, custom, customAt: 2 }))).toBe(without);
    expect(without.indexOf('width="10" height="10"')).toBeGreaterThan(without.indexOf('fill="#3DDC84"'));
  });

  test("Bad customAt", async () => {
    expect(await problems(cover({ customAt: 0 }))).toEqual(["customAt: needs custom"]);
    expect(await problems(cover({ pieces: pills, customAt: 9 }))).toEqual(["customAt: needs custom"]);
    const eight = Array.from({ length: 8 }, (_, i) => ({ piece: "pill", x: 50 * i, y: 100, text: "a" }));
    expect(await problems(cover({ pieces: eight, custom, customAt: 9 }))).toEqual(["customAt: expected an integer from 0 to 8"]);
    expect(await problems(cover({ pieces: eight, custom, customAt: 1.5 }))).toEqual(["customAt: expected an integer from 0 to 8"]);
  });
});

// Code review round 1 (AB#173): references in the id, references inside a wrong container, typed specs per format.
describe("Code review round 1", () => {
  test("A reference in the id gets the language on its resolved value", async () => {
    const svg = await svgOf(diagram({ id: "@slug", text: tables({ slug: "states" }) }), "en");
    expect(rootOf(svg)).toContain('aria-labelledby="states-en-title states-en-desc"');
  });

  test("Unknown references inside a wrong container are not reported", async () => {
    expect(await problems(diagram({ pieces: { label: "@missing" }, text: tables({ a: "x" }) }), "en")).toEqual(["pieces: missing or not an array"]);
    expect(await problems(diagram({ pieces: [{ piece: "rocket", text: "@missing" }], text: tables({ a: "x" }) }), "en")).toEqual([
      expect.stringMatching(/^pieces\[0\]\.piece: unknown piece "rocket"/),
    ]);
  });

  test("Diagram and icon specs type-check without casts", async () => {
    const states: CoverSpec = { id: "d", title: "T", description: "D", format: "diagram", height: 100, rings: { cx: 0, cy: 0 }, pieces: [] };
    const splitter: CoverSpec = { id: "i", format: "icon", pieces: [{ piece: "eipIcon", name: "splitter" }] };
    expect(validateCoverSpec(states)).toEqual([]);
    expect(validateCoverSpec(splitter)).toEqual([]);
    expect(coverTree(splitter).attrs.width).toBe(64);
  });
});

// Code review round 2 (AB#173): relation results of broken parameters, customAt without a pieces array, a reference as an icon's piece.
describe("Code review round 2", () => {
  test("Broken parameters are problems, not crashes", async () => {
    expect((await problems(cover({ pieces: [{ piece: "messageArrow", from: [0, 0], to: [10, 0], head: null }] }))).length).toBeGreaterThan(0);
    const sections = [, { y: 50, tag: "b" }] as unknown[];
    const spec = { ...cover(), pieces: [{ piece: "altFrame", x: 0, y: 0, width: 200, height: 100, tag: "a", sections }] };
    expect(() => validateCoverSpec(spec)).not.toThrow();
    expect(validateCoverSpec(spec).map((p) => p.path)).toContain("pieces[0].sections[0]");
  });

  test("customAt is checked without a pieces array", async () => {
    expect(await problems(cover({ pieces: null, custom: { tag: "rect" }, customAt: "bad" }))).toEqual([
      "customAt: expected an integer from 0 to the number of pieces",
      "pieces: missing or not an array",
    ]);
  });

  test("An unknown reference as an icon's piece is reported", async () => {
    expect(await problems(icon({ piece: "@missing" }, { title: "T", description: "D", text: tables({ a: "x" }) }), "en")).toEqual([
      "pieces: an icon spec holds exactly one piece: eipIcon, uiIcon, linkIcon or categoryIcon",
      "pieces[0].piece: unknown text key missing",
    ]);
  });
});

// Change headline-piece (spec cover-cli, "Headline in a written image").
describe("Headline in a written image", () => {
  const HEADLINE = '<g data-piece="headline"';
  /** True when no element enclosing the headline group carries a `stroke` attribute. */
  const headlineUnstroked = (svg: string): boolean => {
    const at = svg.indexOf(HEADLINE);
    expect(at, "headline group").toBeGreaterThan(-1);
    const open: string[] = [];
    for (const m of svg.slice(0, at).matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
      if (m[1]) open.pop();
      else if (!m[4]) open.push(m[3]);
    }
    return open.every((attrs) => !/\sstroke="/.test(attrs));
  };
  const faces = (svg: string) => [...svg.matchAll(/@font-face\{font-family:'([^']+)';font-weight:([\d ]+);font-style:(\w+)/g)].map((m) => `${m[1]} ${m[2]} ${m[3]}`);

  test("Title on the og image", async () => {
    const spec = JSON.parse(readFileSync(join(FIXTURES, "og-headline.json"), "utf8"));
    const svg = await svgOf(spec);
    expect(rootOf(svg)).toContain('width="1200" height="630" viewBox="0 0 1200 630"');
    expect(faces(svg)).toEqual(["IBM Plex Serif 100 900 normal"]);
    expect(headlineUnstroked(svg)).toBe(true);
    expect(svg).toBe(readFileSync(join(FIXTURES, "og-headline.svg"), "utf8"));
  });

  test("Title on a diagram", async () => {
    const ws = workspace();
    ws.write("spec.json", diagram({ pieces: [{ piece: "headline", x: 40, y: 80, lines: ["States"] }] }));
    expect(await ws.run("spec.json", "--out", "d.svg")).toBe(0);
    expect(ws.out).toEqual(["wrote d.svg"]);
    const svg = readFileSync(join(ws.root, "d.svg"), "utf8");
    expect(headlineUnstroked(svg)).toBe(true);
    expect(faces(svg)).toContain("IBM Plex Serif 100 900 normal");
  });

  test("Headline from text tables", async () => {
    const spec = {
      id: "og",
      title: "Title",
      description: "Description",
      format: "og",
      background: "neutral",
      rings: { cx: 1010, cy: 150 },
      text: tables({ slogan: ["Code that runs", "for the problem", "you have."] }, { slogan: ["Código que roda", "para o problema", "que você tem."] }),
      pieces: [{ piece: "headline", x: 140, y: 190, size: 96, lines: "@slogan" }],
    };
    const svg = await svgOf(spec, "pt");
    expect([...groupOf(svg, HEADLINE).matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map((m) => m[1])).toEqual(["Código que roda", "para o problema", "que você tem."]);
    expect(svg).toContain('id="og-pt-title"');
  });

  test("Headline out of range in a spec", async () => {
    const ws = workspace();
    ws.write("spec.json", { id: "og", title: "Title", description: "Description", format: "og", background: "neutral", rings: { cx: 600, cy: 315 }, pieces: [{ piece: "headline", x: 0, y: 0, size: 200, lines: [] }] });
    expect(await ws.run("spec.json", "--out", "og.svg")).toBe(1);
    expect(ws.err).toEqual(["pieces[0].lines: expected at least 1 item(s)", "pieces[0].size: expected a number at most 160, found 200", "cover: 2 problem(s) in spec.json; no file written"]);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });
});

// Change presence-formats (AB#325), tasks 3.1 and 3.2: cover-cli "LinkedIn banner output", "LinkedIn banner keys",
// "LinkedIn banner rings reach the corners", "Ring count takes a frame size", "Signature lockup",
// "LinkedIn profile photo zones", "Photo zones are not checked by the command".
const linkedin = (extra: Record<string, unknown> = {}) => ({
  id: "li",
  title: "Title",
  description: "Description",
  format: "linkedin-banner",
  background: "trackIntegration",
  rings: { cx: 1188, cy: 198, radius: 60 },
  pieces: [] as unknown[],
  ...extra,
});
const BACKGROUNDS = Object.keys(tokens.coverBackground).join(", ");
const linkedinRadii = (svg: string) => ringRadii(svg, tokens.coverBackground.trackIntegration.ring, String(tokens.cover.ringWidth));
/** Exits 1, prints the problem and writes nothing. */
const refused = async (spec: unknown, lines: string[], ...lang: string[]) => {
  const ws = workspace();
  ws.write("li.json", spec);
  expect(await ws.run("li.json", "--out", "li.svg", ...lang)).toBe(1);
  expect(ws.err.slice(0, -1)).toEqual(lines);
  expect(readdirSync(ws.root)).toEqual(["li.json"]);
};

describe("LinkedIn banner output", () => {
  test("LinkedIn banner frame", async () => {
    const svg = await svgOf(linkedin({ background: "trackDelivery", pieces: [{ piece: "headline", lines: ["Integration"], size: 64, x: 900, y: 120 }] }));
    expect(rootOf(svg)).toContain('width="1584" height="396" viewBox="0 0 1584 396"');
    expect(svg).toContain('<clipPath id="li-frame">\n      <rect width="1584" height="396"/>');
    expect(svg).toContain('<rect width="1584" height="396" fill="#B9DEC3"/>');
    expect(svg).not.toMatch(/<rect width="1584" height="396"[^>]* rx=/);
    // Pieces and labels unclipped, as on a cover: one clipped group, the rings.
    expect(svg.match(/<g clip-path=/g)).toHaveLength(1);
    const labels = groupOf(svg, `<g font-size="${tokens.cover.labelSize}"`);
    expect(labels).toContain('data-piece="headline"');
    expect(labels).toContain(">Integration</text>");
  });

  test("Same command, same bytes", async () => {
    const ws = workspace();
    mkdirSync(join(ws.root, "out"));
    ws.write("linkedin.json", linkedin({ pieces: [{ piece: "cloud", cx: 1470, cy: 205, scale: 0.9 }] }));
    expect(await ws.run("linkedin.json", "--out", "out/linkedin.svg")).toBe(0);
    expect(ws.out).toEqual(["wrote out/linkedin.svg"]);
    const first = readFileSync(join(ws.root, "out/linkedin.svg"));
    expect(await ws.run("linkedin.json", "--out", "out/linkedin.svg")).toBe(0);
    expect(ws.out).toEqual(["wrote out/linkedin.svg"]);
    expect(readFileSync(join(ws.root, "out/linkedin.svg")).equals(first)).toBe(true);
  });
});

describe("LinkedIn banner keys", () => {
  test("Missing background", async () => {
    const { background: _, ...spec } = linkedin();
    await refused(spec, [`background: expected one of ${BACKGROUNDS}, found nothing`]);
  });

  test("Height on a LinkedIn banner", async () => {
    await refused(linkedin({ height: 396 }), ["height: only a diagram takes a height"]);
  });

  test("English table", async () => {
    const svg = await svgOf(linkedin({ text: { en: { claim: "Integration" } }, pieces: [{ piece: "headline", x: 900, y: 120, lines: ["@claim"], size: 64 }] }), "en");
    expect(svg).toContain(">Integration</text>");
    expect(svg).toContain('<title id="li-en-title">');
    expect(svg).toContain('<clipPath id="li-en-frame">');
  });

  test("Another language on a LinkedIn banner", async () => {
    const spec = linkedin({ text: tables({ claim: "Integration" }, { claim: "Integração" }), pieces: [{ piece: "headline", x: 900, y: 120, lines: ["@claim"], size: 64 }] });
    for (const lang of [[], ["--lang", "en"], ["--lang", "pt"]]) await refused(spec, ["text.pt: a LinkedIn banner's words are English"], ...lang);
  });

  test("Signature refused by a LinkedIn banner", async () => {
    for (const signature of [true, false]) await refused(linkedin({ signature }), ["signature: not used by the linkedin-banner format"]);
  });
});

describe("LinkedIn banner rings reach the corners", () => {
  test("Rings of the fixture", async () => {
    expect(linkedinRadii(await svgOf(linkedin()))).toEqual(Array.from({ length: 42 }, (_, i) => 60 + 28 * i));
  });

  test("First ring beyond every corner on a LinkedIn banner", async () => {
    expect(linkedinRadii(await svgOf(linkedin({ rings: { cx: 1100, cy: 150, radius: 2000 } })))).toEqual([2000]);
  });

  test("Centre far outside a LinkedIn banner", async () => {
    const radii = linkedinRadii(await svgOf(linkedin({ rings: { cx: -10000, cy: -10000 } })));
    expect(radii).toHaveLength(554);
    expect([radii[0], radii[553]]).toEqual([90, 15574]);
  });

  test("Banner ring count unchanged", () => {
    expect(bannerRingCount(600, 225, 60)).toBe(22);
    expect(bannerRingCount(1188, 198, 60, 1584, 396)).toBe(42);
  });
});

describe("LinkedIn profile photo zones", () => {
  test("Zone values", () => {
    expect(LINKEDIN_PHOTO_MARGIN).toBe(16);
    expect(LINKEDIN_PHOTO_ZONES).toEqual([
      { name: "desktop", cx: 207, cy: 362, r: 160, safeRadius: 176 },
      { name: "ios", cx: 244, cy: 409, r: 187, safeRadius: 203 },
    ]);
    expect(Object.isFrozen(LINKEDIN_PHOTO_ZONES)).toBe(true);
    for (const zone of LINKEDIN_PHOTO_ZONES) expect(Object.isFrozen(zone)).toBe(true);
    // Test modules run in strict mode: writing to a frozen object throws.
    expect(() => {
      (LINKEDIN_PHOTO_ZONES[0] as { cx: number }).cx = 1;
    }).toThrow(TypeError);
    expect(() => (LINKEDIN_PHOTO_ZONES as unknown as unknown[]).push({})).toThrow(TypeError);
  });

  test("A piece in a zone is not refused", async () => {
    const ws = workspace();
    ws.write("li.json", linkedin({ pieces: [{ piece: "stationMarker", cx: 207, cy: 362 }] }));
    expect(await ws.run("li.json", "--out", "li.svg")).toBe(0);
    expect(ws.out).toEqual(["wrote li.svg"]);
    expect(ws.err).toEqual([]);
  });
});

// Change brand-family-marks (SW-282): brand and sign on favicon and avatar, the social format, the dark ground.
describe("Brand family marks in a spec", () => {
  const favicon = (extra: Record<string, unknown> = {}) => ({ id: "fav", title: "Symbol", description: "The b-with-moon symbol, favicon-sized.", format: "favicon", ...extra });
  const avatar = (extra: Record<string, unknown> = {}) => ({ id: "av", title: "Symbol", description: "The b-with-moon symbol, filling the frame.", format: "avatar", ...extra });
  const framed = (format: string, extra: Record<string, unknown> = {}) => ({ ...cover({ background: "neutral", ...extra }), format });
  const mark = { piece: "symbol", x: 100, y: 100, scale: 4 };
  const headline = { piece: "headline", x: 100, y: 400, lines: ["tenavu"], size: 96 };
  /** The letter and the moon of each Signature, and the body of each Part, as the first words of their paths. */
  const LETTER = { tenavu: "M8.7 5.6 A2.5", stackledger: "M17.53 11 H12.6" } as const;
  const ACCENT = { tenavu: "#0B6E75", stackledger: "#0019A8" } as const;
  /** What `symbol` draws for these parameters, written as the command writes it. */
  const drawn = (params: Parameters<typeof symbol>[0]): string => symbol(params).body.map((node) => toSvg(node)).join("");
  const unspaced = (svg: string) => svg.replace(/>\s+</g, "><");

  test("Product favicon", async () => {
    for (const brand of ["tenavu", "stackledger"] as const) {
      const svg = await svgOf(favicon({ brand }));
      expect(rootOf(svg)).toContain('width="32" height="32" viewBox="0 0 38 38"');
      expect(svg).toContain('<rect width="38" height="38" rx="7" fill="#F6F3EC"/>');
      expect(unspaced(svg)).toContain(unspaced(drawn({ x: 3, y: 3, brand })));
      expect(svg).toContain(`<path d="${LETTER[brand]}`);
      expect(svg).toMatch(/<path d="[^"]+" fill="#121212"/);
      expect(svg).toMatch(new RegExp(`<circle [^>]*fill="${ACCENT[brand]}"`));
      expect(svg).not.toContain("<style>");
    }
  });

  test("Product avatar", async () => {
    for (const brand of ["tenavu", "stackledger"] as const) {
      const svg = await svgOf(avatar({ brand }));
      expect(rootOf(svg)).toContain('width="500" height="500" viewBox="0 0 500 500"');
      expect(svg).toContain('<rect width="500" height="500" fill="#F6F3EC"/>');
      expect(unspaced(svg)).toContain(unspaced(`<g transform="scale(10)">${drawn({ x: 9, y: 9, brand, form: "part" })}</g>`));
      expect(svg).toContain(`fill="${ACCENT[brand]}" fill-rule="evenodd"`);
    }
  });

  test("Default avatar", async () => {
    const svg = await svgOf(avatar());
    expect(rootOf(svg)).toContain('width="500" height="500" viewBox="0 0 500 500"');
    expect(svg).toContain('<rect width="500" height="500" fill="#F6F3EC"/>');
    expect(unspaced(svg)).toContain(unspaced(`<g transform="scale(10)">${drawn({ x: 9, y: 9, form: "part" })}</g>`));
  });

  test("Avatar on a cover ground", async () => {
    const svg = await svgOf(avatar({ background: "trackAi" }));
    expect(rootOf(svg)).toContain('width="500" height="500" viewBox="0 0 500 500"');
    expect(svg).toContain('<rect width="500" height="500" fill="#C5CDF2"/>');
    expect(svg.replace("#C5CDF2", "#F6F3EC")).toBe(await svgOf(avatar()));
  });

  test("Round crop", async () => {
    // Every mark of an avatar stays in its 32-unit box (mark-parts.test.ts), and the box's corners are inside the circle.
    for (const extra of [{}, { brand: "tenavu" }, { brand: "tenavu", sign: "log" }, { brand: "stackledger" }]) {
      const placed = /<g transform="scale\(10\)">\s*<g transform="translate\((\d+) (\d+)\) scale\(1\)"/.exec(await svgOf(avatar(extra)))!;
      const [x, y] = [Number(placed[1]), Number(placed[2])];
      const corners = [x, x + 32].flatMap((cx) => [y, y + 32].map((cy) => Math.hypot(cx - 25, cy - 25)));
      expect(Math.max(...corners)).toBeLessThan(25);
    }
  });

  test("Parent output unchanged", async () => {
    expect(await svgOf(avatar({ brand: "brunosouzas" }))).toBe(await svgOf(avatar()));
    const svg = await svgOf(favicon());
    expect(await svgOf(favicon({ brand: "brunosouzas" }))).toBe(svg);
    const groups = [...unspaced(svg).matchAll(/<g class="ds-favicon-(light|dark)">(.*?<\/g>)<\/g>/g)].map((m) => [m[1], m[2]]);
    expect(groups).toEqual((["light", "dark"] as const).map((surface) => [surface, unspaced(drawn({ x: 0, y: 0, surface }))]));
    expect(groups.map(([, mark]) => [...new Set([...mark.matchAll(/fill="([^"]+)"/g)].map((m) => m[1]))])).toEqual([["#121212"], ["#F1EEE8"]]);
  });

  test("Brand refused", async () => {
    expect(await problems(framed("og", { brand: "tenavu" }))).toEqual(["brand: not used by the og format"]);
    expect(await problems(avatar({ brand: "acme" }))).toEqual(['brand: expected one of brunosouzas, tenavu, stackledger, found "acme"']);
    for (const background of ["neutral", "pink", "neutralDark"]) {
      expect(await problems(avatar({ brand: "tenavu", background }))).toEqual(["background: a product's tile is always cream"]);
    }
    expect(await problems(favicon({ brand: "tenavu", background: "neutral" }))).toEqual(["background: not used by the favicon format"]);
  });

  test("Connector icon", async () => {
    const svg = await svgOf(avatar({ brand: "tenavu", sign: "log" }));
    expect(unspaced(svg)).toContain(unspaced(`<g transform="scale(10)">${drawn({ x: 9, y: 9, brand: "tenavu", sign: "log" })}</g>`));
    // One path, the plug with its sign: no `t`, no moon.
    expect(svg.match(/<path /g)).toHaveLength(1);
    expect(svg).not.toContain("<circle");
    expect(svg).not.toContain(LETTER.tenavu);
  });

  test("Breaker icon", async () => {
    const svg = await svgOf(avatar({ brand: "tenavu", sign: "breaker" }));
    expect(unspaced(svg)).toContain(unspaced(`<g transform="scale(10)">${drawn({ x: 9, y: 9, brand: "tenavu", sign: "breaker" })}</g>`));
    expect(svg.match(/<path /g)).toHaveLength(1);
    expect(svg).not.toContain("<circle");
    expect(svg).not.toContain(LETTER.tenavu);
  });

  test("Sign refused", async () => {
    expect(await problems(favicon({ brand: "tenavu", sign: "log" }))).toEqual(["sign: not used by the favicon format"]);
    expect(await problems(avatar({ sign: "log" }))).toEqual(["sign: only the tenavu mark takes a sign"]);
    expect(await problems(avatar({ brand: "tenavu", sign: "x" }))).toEqual(['sign: expected one of log, errors, audit, contract, breaker, found "x"']);
  });

  test("Format refusal wins", async () => {
    expect(await problems(framed("og", { brand: "acme", sign: "log" }))).toEqual(["brand: not used by the og format", "sign: not used by the og format"]);
    expect(await problems(framed("cover", { pieces: [{ ...mark, brand: "stackledger", sign: "log" }] }))).toEqual(["pieces[0].sign: only the tenavu mark takes a sign"]);
  });

  test("Social size", async () => {
    const spec = framed("social", { pieces: [{ ...mark, brand: "tenavu" }, headline] });
    const svg = await svgOf(spec);
    expect(rootOf(svg)).toContain('width="1280" height="640" viewBox="0 0 1280 640"');
    expect(svg).toContain('<g transform="translate(100 100) scale(4)" stroke="none">');
    // The headline's words have no ancestor carrying a stroke.
    const strokedAbove = (node: SvgNode, stroked = false): boolean[] =>
      node.children.flatMap((child) => (typeof child === "string" ? (child === "tenavu" ? [stroked] : []) : strokedAbove(child, stroked || child.attrs.stroke !== undefined)));
    // The title names tenavu too: both it and the headline's line stay unstroked.
    const found = strokedAbove(coverTree(spec as CoverSpec));
    expect(found.length).toBeGreaterThan(0);
    expect(found).not.toContain(true);
  });

  test("Social without a background", async () => {
    const { background: _, ...spec } = framed("social", { height: 100 });
    const lines = await problems(spec);
    expect(lines).toHaveLength(2);
    expect(lines.map((line) => line.split(":")[0])).toEqual(["background", "height"]);
  });

  test("Dark banner", async () => {
    const svg = await svgOf(framed("banner", { background: "neutralDark", pieces: [{ ...mark, brand: "tenavu", surface: "dark" }, { ...headline, surface: "dark" }] }));
    expect(svg).toMatch(/<rect width="1200" height="420" rx="[\d.]+" fill="#121110"\/>/);
    expect(svg).toMatch(/<g fill="none" stroke="#1D1C1A"/);
    expect(svg).toMatch(new RegExp(`<path d="${LETTER.tenavu}[^"]*" fill="#F1EEE8"`));
    expect(svg).toMatch(/<circle [^>]*fill="#55C2C9"/);
    expect(svg).toMatch(/fill="#F1EEE8"[^>]*>\s*(<[^>]*>\s*)*tenavu<\/text>/);
  });

  test("Dark ground refused", async () => {
    expect(await problems(framed("og", { background: "neutralDark" }))).toEqual(["background: neutralDark is only for a banner"]);
    expect(await problems(avatar({ background: "neutralDark" }))).toEqual(["background: neutralDark is only for a banner"]);
    expect(await problems(framed("banner", { background: "neutralDark", signature: true }))).toEqual(["signature: not drawn on neutralDark"]);
  });
});

// ---------- flow (change flow-diagram-format, SW-413) ----------

const FLOWS = ["orders-api-delivery", "dead-letter-path", "invalid-message-channel", "publish-subscribe"];
const LAYOUTS = ["wide", "standing"] as const;
type Link = [from: string, to: string];
/** A flow spec of one unnamed lane: nodes as [id, col, row, name], the first link as the main path. */
const flow = (nodes: [id: string, col: number, row: number, name?: string][], links: Link[], extra: Record<string, unknown> = {}) => ({
  id: "f",
  format: "flow",
  title: "Title",
  description: "Description",
  lanes: [{ id: "l" }],
  nodes: nodes.map(([id, col, row, name = id]) => ({ id, lane: "l", col, row, name })),
  links: links.map(([from, to]) => ({ from, to })),
  main: links[0],
  ...extra,
});
const ids = (count: number): string[] => Array.from({ length: count }, (_, i) => `n${i}`);

describe("Layout choice", () => {
  test("The two drawings", async () => {
    const ws = workspace();
    cpSync(join(FIXTURES, "orders-api-delivery.json"), join(ws.root, "spec.json"));
    expect(await ws.run("spec.json", "--out", "a.svg", "--lang", "pt")).toBe(0);
    expect(await ws.run("spec.json", "--out", "b.svg", "--lang", "pt", "--layout", "wide")).toBe(0);
    expect(await ws.run("spec.json", "--out", "c.svg", "--lang", "pt", "--layout", "standing")).toBe(0);
    const [a, b, c] = ["a", "b", "c"].map((name) => readFileSync(join(ws.root, `${name}.svg`), "utf8"));
    const golden = (layout: string) => readFileSync(join(FIXTURES, `orders-api-delivery-pt-${layout}.svg`), "utf8");
    expect(a === b && a === golden("wide")).toBe(true);
    expect(c === golden("standing")).toBe(true);
    expect(a).not.toBe(c);
  });

  test("Layout option problems", async () => {
    const ws = workspace();
    cpSync(join(FIXTURES, "orders-api-delivery.json"), join(ws.root, "spec.json"));
    const run = async (...args: string[]) => {
      expect(await ws.run("spec.json", "--out", "d.svg", ...args)).toBe(1);
      return ws.err;
    };
    expect(await run("--layout")).toEqual(["--layout needs a value: wide or standing", COVER_USAGE]);
    expect(await run("--layout", "wide", "--layout", "standing")).toEqual(["--layout given more than once", COVER_USAGE]);
    expect(await run("--layout", "tall")).toEqual(["--layout expects wide or standing, found tall", COVER_USAGE]);
    // After the problems of --lang, before those of the spec path.
    expect(await run("--layout", "tall", "--lang", "PT")).toEqual(["--lang expects a language code such as pt or en, found PT", COVER_USAGE]);
    expect(await run("another.json", "--layout", "tall")).toEqual(["--layout expects wide or standing, found tall", COVER_USAGE]);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });

  test("Layout on a cover", async () => {
    const ws = workspace();
    ws.write("spec.json", cover());
    expect(await ws.run("spec.json", "--out", "c.svg", "--layout", "standing")).toBe(1);
    expect(ws.err).toEqual(["format: --layout is for the flow and board formats", "cover: 1 problem(s) in spec.json; no file written"]);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });

  test("Layout on an unknown format", async () => {
    const ws = workspace();
    ws.write("spec.json", cover({ format: "poster" }));
    expect(await ws.run("spec.json", "--out", "c.svg", "--layout", "standing")).toBe(1);
    expect(ws.err.filter((line) => line.startsWith("format:"))).toEqual([expect.stringMatching(/^format: expected one of cover, /)]);
  });
});

// Requirements "Option values" and "Surface choice" (cover-cli), "Ground of a flow drawing" (flow-diagrams);
// change page-tokens-and-dark-ground, tasks 3.1 and 3.2.
describe("Option values", () => {
  test("Order of option problems", async () => {
    const ws = workspace();
    cpSync(join(FIXTURES, "dead-letter-path.json"), join(ws.root, "spec.json"));
    expect(await ws.run("spec.json", "--out", "d.svg", "--lang", "PT", "--layout", "tall", "--surface", "sepia")).toBe(1);
    expect(ws.err).toEqual(["--lang expects a language code such as pt or en, found PT", COVER_USAGE]);
    expect(await ws.run("spec.json", "--out", "d.svg", "--layout", "tall", "--surface", "sepia")).toBe(1);
    expect(ws.err).toEqual(["--layout expects wide or standing, found tall", COVER_USAGE]);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });
});

describe("Surface choice", () => {
  test("Dark is deterministic", async () => {
    const ws = workspace();
    cpSync(join(FIXTURES, "dead-letter-path.json"), join(ws.root, "spec.json"));
    const build = async () => {
      expect(await ws.run("spec.json", "--out", "f.svg", "--lang", "en", "--surface", "dark")).toBe(0);
      expect(ws.out).toContain("wrote f.svg");
      return readFileSync(join(ws.root, "f.svg"), "utf8");
    };
    const [first, second] = [await build(), await build()];
    expect(first).toBe(second);
    expect(/<\/desc>\s*(?:<defs>[\s\S]*?<\/defs>\s*|<style>[\s\S]*?<\/style>\s*)*<(\w+) ([^>]*)>/.exec(first)!.slice(1)).toEqual(["rect", expect.stringMatching(/fill="#121110"/)]);
  });

  test("Surface option problems", async () => {
    const ws = workspace();
    cpSync(join(FIXTURES, "dead-letter-path.json"), join(ws.root, "spec.json"));
    const run = async (...args: string[]) => {
      expect(await ws.run("spec.json", "--out", "d.svg", ...args)).toBe(1);
      return ws.err;
    };
    expect(await run("--surface")).toEqual(["--surface needs a value: light or dark", COVER_USAGE]);
    expect(await run("--surface", "dark", "--surface", "light")).toEqual(["--surface given more than once", COVER_USAGE]);
    expect(await run("--surface", "sepia")).toEqual(["--surface expects light or dark, found sepia", COVER_USAGE]);
    // Before the problems of the spec path.
    expect(await run("another.json", "--surface", "sepia")).toEqual(["--surface expects light or dark, found sepia", COVER_USAGE]);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });

  test("Surface on another format", async () => {
    const ws = workspace();
    cpSync(join(FIXTURES, "board-circuit-breaker-states.json"), join(ws.root, "board.json"));
    expect(await ws.run("board.json", "--out", "b.svg", "--lang", "pt", "--surface", "dark")).toBe(1);
    expect(ws.err).toEqual(["format: --surface is for the flow format", "cover: 1 problem(s) in board.json; no file written"]);
    ws.write("spec.json", cover());
    expect(await ws.run("spec.json", "--out", "c.svg", "--surface", "light")).toBe(1);
    expect(ws.err).toEqual(["format: --surface is for the flow format", "cover: 1 problem(s) in spec.json; no file written"]);
    expect(readdirSync(ws.root).sort()).toEqual(["board.json", "spec.json"]);
  });

  test("Surface on an unknown format", async () => {
    const ws = workspace();
    ws.write("spec.json", cover({ format: "poster" }));
    expect(await ws.run("spec.json", "--out", "c.svg", "--surface", "dark")).toBe(1);
    expect(ws.err.filter((line) => line.startsWith("format:"))).toEqual([expect.stringMatching(/^format: expected one of cover, /)]);
  });
});

describe("Ground of a flow drawing", () => {
  test("Light by default", async () => {
    const ws = workspace();
    cpSync(join(FIXTURES, "orders-api-delivery.json"), join(ws.root, "spec.json"));
    expect(await ws.run("spec.json", "--out", "a.svg", "--lang", "pt")).toBe(0);
    expect(await ws.run("spec.json", "--out", "b.svg", "--lang", "pt", "--surface", "light")).toBe(0);
    const [a, b] = ["a", "b"].map((name) => readFileSync(join(ws.root, `${name}.svg`), "utf8"));
    expect(a === b && a === readFileSync(join(FIXTURES, "orders-api-delivery-pt-wide.svg"), "utf8")).toBe(true);
  });
});

describe("Flow problems stop the command", () => {
  const name = (value: string) => flow([["a", 0, 0, value], ["b", 0, 1]], [["a", "b"]]);
  test.each([
    ["A word that cannot break", name("m".repeat(40)), /^nodes\[0\]\.name: does not fit the standing drawing$/],
    ["Too many columns", flow(ids(8).map((id, i) => [id, i, 0, "abcdefghijklm"]), ids(7).map((id, i) => [id, `n${i + 1}`])), /^nodes: the wide drawing is \d+ wide, at most 933: use fewer columns or shorter words$/],
    ["No way left", flow(ids(8).map((id, i) => [id, 0, i]), ids(8).flatMap((id, i) => ids(8).slice(i + 1).map((to): Link => [id, to]))), /^links\[\d+\]: no free way from n\d to n\d in the wide drawing: move a node to another column or row$/],
    ["Too many rails", flow(ids(14).map((id, i) => [id, i % 2, Math.floor(i / 2)]), ids(7).map((id, i) => [id, `n${i + 7}`])), /^links: the standing drawing needs 7 rails, at most 6$/],
    ["A name wider than a phone", { ...name("a"), lanes: [{ id: "l", name: "m".repeat(49) }] }, /^lanes\[0\]\.name: does not fit the standing drawing$/],
    ["The phone drawing fails", name("order ".repeat(3) + "m".repeat(30)), /^nodes\[0\]\.name: does not fit the standing drawing$/],
  ])("%s", async (_, spec, line) => {
    const ws = workspace();
    ws.write("spec.json", spec);
    expect(await ws.run("spec.json", "--out", "f.svg", "--layout", "wide")).toBe(1);
    expect(ws.err.some((found) => line.test(found)), ws.err.join("\n")).toBe(true);
    expect(readdirSync(ws.root)).toEqual(["spec.json"]);
  });
});

describe("Both drawings checked", () => {
  test("Running twice", async () => {
    const ws = workspace();
    cpSync(join(FIXTURES, "publish-subscribe.json"), join(ws.root, "spec.json"));
    const build = async () => {
      expect(await ws.run("spec.json", "--out", "f.svg", "--lang", "en", "--layout", "standing")).toBe(0);
      return readFileSync(join(ws.root, "f.svg"));
    };
    expect((await build()).equals(await build())).toBe(true);
  });
});

describe("Flow output", () => {
  test("Frame and ids", async () => {
    const result = await buildCover(readFileSync(join(FIXTURES, "dead-letter-path.json"), "utf8"), "s", "pt", "standing");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const root = rootOf(result.svg);
    const [, width, height] = / width="(\d+)" height="([\d.]+)"/.exec(root)!;
    expect(width).toBe("343");
    expect(root).toContain(`viewBox="0 0 343 ${height}"`);
    expect(root).toContain('aria-labelledby="dead-letter-path-pt-standing-title dead-letter-path-pt-standing-desc"');
    expect(/<\/desc>\s*(?:<defs>[\s\S]*?<\/defs>\s*|<style>[\s\S]*?<\/style>\s*)*<(\w+) ([^>]*)>/.exec(result.svg)!.slice(1)).toEqual(["rect", expect.stringMatching(/^width="343" .*rx="14" fill="#F6F3EC"/)]);
    expect(result.svg).not.toMatch(/<circle[^>]*#EDE8DE/);
    expect(result.svg.endsWith("</svg>\n")).toBe(true);
    expect(result.svg).not.toContain("\r");
  });

  test("Dark ids", async () => {
    const text = readFileSync(join(FIXTURES, "dead-letter-path.json"), "utf8");
    const standing = await buildCover(text, "s", "pt", "standing", "dark");
    const wide = await buildCover(text, "s", "pt", undefined, "dark");
    expect(standing.ok && rootOf(standing.svg)).toContain('aria-labelledby="dead-letter-path-pt-standing-dark-title dead-letter-path-pt-standing-dark-desc"');
    expect(wide.ok && rootOf(wide.svg)).toContain('aria-labelledby="dead-letter-path-pt-dark-title dead-letter-path-pt-dark-desc"');
  });

  test("Wide ids without a language", async () => {
    const svg = await svgOf(flow([["a", 0, 0], ["b", 1, 0]], [["a", "b"]], { id: "two-steps" }));
    expect(rootOf(svg)).toContain('aria-labelledby="two-steps-title two-steps-desc"');
    expect(rootOf(svg)).toContain('width="800"');
  });

  test.each(FLOWS.flatMap((name) => ["pt", "en"].flatMap((lang) => LAYOUTS.map((layout) => [name, lang, layout] as const))))("Golden output (%s, %s, %s)", async (name, lang, layout) => {
    const result = await buildCover(readFileSync(join(FIXTURES, `${name}.json`), "utf8"), name, lang, layout);
    // Compared as a boolean: a diff of two embedded fonts is unreadable.
    expect(result.ok && result.svg === readFileSync(join(FIXTURES, `${name}-${lang}-${layout}.svg`), "utf8"), `${name}-${lang}-${layout}.svg differs from the command's output`).toBe(true);
  });
});
