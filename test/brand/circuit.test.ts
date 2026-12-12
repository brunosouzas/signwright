// The circuit board module (spec circuit-motion; change circuit-motion, tasks
// 2.1, 2.2 and 2.4). Pure geometry is checked by value; the components are
// rendered to static markup with react-dom/server, without Remotion or fonts.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import {
  BOARD,
  BoardShell,
  COLORS,
  FPS,
  PIECE,
  Pad,
  STROKE,
  StatusAndLegend,
  Trace,
  appFrame,
  appRow,
  baseLegend,
  boardLayers,
  cameraFor,
  edgeCard,
  messagingCards,
  mixCamera,
  pointOnPath,
  revealedPath,
  viewBoxOf,
  type Box,
  type CameraRect,
} from "../../src/brand/circuit/index.ts";
import type { SvgNode } from "../../src/pieces/node.ts";
import { BRANDS, symbol } from "../../src/pieces/symbol.ts";
import { tokens } from "../../tokens/generated/tokens.ts";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const circuitDir = join(repoRoot, "src/brand/circuit");
const L = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 10 },
];
const html = <P extends object>(type: FunctionComponent<P>, props: P) => renderToStaticMarkup(createElement(type, props));
/** Every `<path ...>` of some markup, as attribute maps. */
const paths = (markup: string) =>
  [...markup.matchAll(/<path ([^>]*?)\/?>/g)].map((m) => Object.fromEntries([...m[1]!.matchAll(/([a-z-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]])));
const inside = (r: CameraRect) => r.x >= -1e-9 && r.y >= -1e-9 && r.x + r.w <= BOARD.w + 1e-9 && r.y + r.h <= BOARD.h + 1e-9;

describe("Board palette and frame rate", () => {
  test("Colours come from the tokens", () => {
    const dark = tokens.brand.dark;
    const state = tokens.color.state;
    expect(Object.keys(COLORS).sort()).toEqual(
      ["board", "cardIdle", "cardActive", "border", "zoneBorder", "chipBorder", "chipBg", "text", "muted", "traceIdle", "lit", "ok", "warn", "blocked", "err", "screw", "pageBoard", "ink", "grid"].sort(),
    );
    expect(COLORS).toMatchObject({
      traceIdle: tokens.surface.dark.grid,
      lit: tokens.surface.dark.text,
      screw: dark.border,
      ok: state.healthy,
      warn: state.transitional,
      blocked: state.blocked,
      err: state.failure,
    });
    const literal = /#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_])|\b(?:rgba?|hsla?)\(/;
    for (const name of readdirSync(circuitDir)) expect(readFileSync(join(circuitDir, name), "utf8"), name).not.toMatch(literal);
  });

  // Change colour-roles, task 3.1 (ADR 0017): what a part is, its shape and its name tell.
  test("Colour only for a state", () => {
    const { light, dark } = tokens.brand;
    const states = new Set<string>(Object.values(tokens.color.state));
    expect(Object.entries(COLORS).filter(([, value]) => states.has(value)).map(([key]) => key).sort()).toEqual(["blocked", "err", "ok", "warn"]);
    const refused = [light, dark].flatMap((theme) => [theme.stackledgerAccent, theme.tenavuAccent, theme.success, theme.warning, theme.blocked, theme.failure]);
    for (const [key, value] of Object.entries(COLORS)) expect(refused, key).not.toContain(value);
  });

  test("Frame rate", () => {
    expect(FPS).toBe(30);
    expect(FPS).toBe(tokens.motion.fps);
  });
});

describe("Trace weights", () => {
  test("Weights from the tokens", () => {
    expect(STROKE).toEqual(tokens.circuit.trace);
    expect(STROKE).toEqual({ idle: 1.75, ingress: 2.5, flow: 4.5, branch: 2.5 });
  });

  test("No hand-written trace width", () => {
    const source = readFileSync(join(circuitDir, "Trace.tsx"), "utf8");
    const widths = [...source.matchAll(/strokeWidth=\{?([^\s}>]+)/g)].map((m) => m[1]);
    expect(widths.length).toBeGreaterThan(0);
    for (const width of widths) expect(width).toMatch(/^STROKE[.[]/);
  });
});

describe("Revealed path", () => {
  test("A quarter of an L-shaped path", () => {
    expect(revealedPath(L, 0.25)).toBe("M 0 0 L 5 0");
  });

  test("Nothing to draw", () => {
    expect(revealedPath(L, 0)).toBe("");
    expect(revealedPath(L, Number.NaN)).toBe("");
    expect(revealedPath([{ x: 1, y: 1 }], 1)).toBe("");
  });

  test("Progress past the end", () => {
    expect(revealedPath(L, 1.5)).toBe(revealedPath(L, 1));
    expect(revealedPath(L, 1)).toMatch(/L 10 10$/);
  });
});

describe("Point on a path", () => {
  test("Middle by length", () => {
    expect(pointOnPath(L, 0.75)).toEqual({ x: 10, y: 5 });
  });

  test("Clamped and degenerate input", () => {
    expect(pointOnPath(L, -1)).toEqual({ x: 0, y: 0 });
    expect(pointOnPath(L, Number.NaN)).toEqual({ x: 0, y: 0 });
    expect(pointOnPath(L, 2)).toEqual({ x: 10, y: 10 });
    expect(pointOnPath([{ x: 3, y: 4 }], 0.5)).toEqual({ x: 3, y: 4 });
  });
});

describe("Trace by role", () => {
  const line = [
    { x: 0, y: 0 },
    { x: 100, y: 0 },
  ];

  test("A flow trace half lit", () => {
    const [idle, lit] = paths(html(Trace, { points: line, role: "flow", progress: 0.5 }));
    expect(idle).toMatchObject({ d: "M 0 0 L 100 0", stroke: COLORS.traceIdle, "stroke-width": "1.75", fill: "none" });
    expect(lit).toMatchObject({ d: "M 0 0 L 50 0", stroke: COLORS.lit, "stroke-width": "4.5", fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" });
  });

  test("Not lit yet", () => {
    const drawn = paths(html(Trace, { points: line, role: "ingress", progress: 0 }));
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toMatchObject({ "stroke-width": "1.75", stroke: COLORS.traceIdle });
  });

  test("Colour and track overridden", () => {
    const drawn = paths(html(Trace, { points: line, role: "flow", progress: 1, color: COLORS.err, idle: false }));
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toMatchObject({ stroke: COLORS.err, "stroke-width": "4.5" });
  });

  test("Ingress is lit in ink", () => {
    const [, lit] = paths(html(Trace, { points: line, role: "ingress", progress: 1 }));
    expect(lit).toMatchObject({ stroke: COLORS.lit, "stroke-width": "2.5" });
  });
});

describe("Board layers", () => {
  test("Without messaging", () => {
    const layers = boardLayers(false);
    for (const layer of [layers.ingress, layers.application, layers.systems]) expect(layer.h).toBe(358);
    expect(layers.messaging).toBeNull();
    expect(layers.statusY).toBe(418);
    expect(BOARD).toEqual({ w: 960, h: 500 });
  });

  test("With messaging", () => {
    const layers = boardLayers(true);
    for (const layer of [layers.ingress, layers.application, layers.systems]) expect(layer.h).toBe(250);
    expect(layers.messaging).toEqual({ x: 36, y: layers.application.y + 250 + 14, w: 888, h: 96 });
  });
});

describe("Application frame and messaging cards", () => {
  test("One application", () => {
    expect(appFrame(boardLayers(false).application)).toEqual({ x: 180, y: 72, w: 600, h: 320 });
  });

  test("Messaging cards", () => {
    const msg = boardLayers(true).messaging!;
    const cards = messagingCards(msg, 3);
    for (const card of cards) expect([card.w, card.h]).toEqual([200, 36]);
    const left = msg.x + 16;
    const right = msg.x + msg.w - 16;
    const gaps = [cards[0]!.x - left, cards[1]!.x - (cards[0]!.x + 200), cards[2]!.x - (cards[1]!.x + 200), right - (cards[2]!.x + 200)];
    for (const gap of gaps) expect(gap).toBeCloseTo(64, 9);
  });

  test("Out of range", () => {
    const msg = boardLayers(true).messaging!;
    expect(() => messagingCards(msg, 0)).toThrow(RangeError);
    expect(() => messagingCards(msg, 0)).toThrow(/count/);
    expect(() => messagingCards(msg, 5)).toThrow(RangeError);
    expect(() => messagingCards(msg, 5)).toThrow(/count 5/);
  });
});

describe("Application row and piece sizes", () => {
  const app = appFrame(boardLayers(false).application);

  test("Equal gaps", () => {
    const row = appRow(app, 1, 1);
    const [before] = row.beforeCards;
    const [after] = row.afterCards;
    const gaps = [before!.x - app.x, row.pattern.x - (before!.x + before!.w), after!.x - (row.pattern.x + row.pattern.w), app.x + app.w - (after!.x + after!.w)];
    for (const gap of gaps) expect(gap).toBeCloseTo(gaps[0]!, 9);
    for (const card of [before!, after!]) expect(card.y + card.h / 2).toBe(row.flowY);
  });

  test("Too many cards", () => {
    expect(appRow(app, 4, 3).pattern.w).toBe(120);
  });

  test("Pattern sizes", () => {
    expect([appRow(app, 1, 1, "standard"), appRow(app, 1, 1, "tall"), appRow(app, 1, 1, "compact")].map((row) => row.pattern.h)).toEqual([160, 220, 64]);
    expect(appRow(app, 1, 1, true).pattern.h).toBe(PIECE.patternHCompact);
  });

  test("Edge card", () => {
    const column = boardLayers(false).ingress;
    const card = edgeCard(column, 200);
    expect([card.w, card.h]).toEqual([96, 44]);
    expect(card.x + card.w / 2).toBe(column.x + column.w / 2);
    expect(card.y + card.h / 2).toBe(200);
  });
});

describe("Camera framing", () => {
  const app: Box = appFrame(boardLayers(false).application);
  const { pattern } = appRow(app, 1, 1);
  const a: CameraRect = { x: 0, y: 0, w: 10, h: 10 };
  const b: CameraRect = { x: 10, y: 10, w: 20, h: 20 };

  test("Levels keep aspect and stay on the board", () => {
    expect(viewBoxOf(cameraFor("l1", app, pattern))).toBe("0 0 960 500");
    for (const level of ["l1", "l2", "l3"] as const) {
      const rect = cameraFor(level, app, pattern);
      expect(rect.w / rect.h).toBeCloseTo(1.92, 3);
      expect(inside(rect)).toBe(true);
    }
    expect(cameraFor("l2", app, pattern)).toMatchObject({ x: 150, w: 660 });
    expect(cameraFor("l3", app, pattern)).toMatchObject({ x: 156, w: 640 });
  });

  test("Mixing", () => {
    expect(mixCamera(a, b, 0)).toEqual(a);
    expect(mixCamera(a, b, 0.5)).toEqual({ x: 5, y: 5, w: 15, h: 15 });
    expect(mixCamera(a, b, 1)).toEqual(b);
  });

  test("Mixing out of range", () => {
    expect(mixCamera(a, b, -1)).toEqual(a);
    expect(mixCamera(a, b, Number.NaN)).toEqual(a);
    expect(mixCamera(a, b, 2)).toEqual(b);
    expect(viewBoxOf()).toBe("0 0 960 500");
  });
});

/** `StatusAndLegend` in an `svg`, and its last group: the corner that signs the board. */
const boardMarkup = (centerColor: string) =>
  renderToStaticMarkup(createElement("svg", null, createElement(StatusAndLegend, { layers: boardLayers(false), left: "L", center: "C", centerColor })));
const cornerOf = (markup: string) => markup.slice(markup.lastIndexOf('<g transform="translate('));

// Change marks-in-two-forms (SW-416), task 3.2.
describe("Signature on the board", () => {
  test("The corner holds the Signature", () => {
    const corner = cornerOf(boardMarkup(COLORS.ok));
    const [mark] = symbol({ x: 0, y: 0, surface: "dark", scale: 0.875 }).body;
    const shapes = mark.children.map((node) => {
      const { tag, attrs } = node as SvgNode;
      return `<${tag} ${Object.entries(attrs).map(([key, value]) => `${key}="${value}"`).join(" ")}></${tag}>`;
    });
    expect(mark.attrs.transform).toBe("translate(0 0) scale(0.875)");
    // The same two shapes, in `text`, and nothing else: no square and no text node.
    expect(corner).toBe(`<g transform="translate(892, 458)"><g transform="scale(0.875)">${shapes.join("")}</g></g></g></svg>`);
    expect([...corner.matchAll(/fill="([^"]+)"/g)].map((m) => m[1])).toEqual([COLORS.text, COLORS.text]);
  });

  test("No other mark on the board", () => {
    const others = BRANDS.flatMap((brand) => {
      const part = symbol({ x: 0, y: 0, brand, form: "part" }).body[0].children;
      return [...part, ...(brand === "brunosouzas" ? [] : symbol({ x: 0, y: 0, brand }).body[0].children.slice(0, 1))];
    }).map((node) => String((node as SvgNode).attrs.d));
    expect(others).toHaveLength(5);
    for (const name of readdirSync(circuitDir)) {
      const text = readFileSync(join(circuitDir, name), "utf8");
      expect(text, name).not.toMatch(/pieces\//);
      for (const d of others) expect(text.includes(d), name).toBe(false);
    }
  });
});

describe("Board chrome and legend", () => {
  test("Legend starts with the trace weights", () => {
    const legend = baseLegend();
    expect(legend.slice(0, 2).map((item) => [item.kind, item.label])).toEqual([
      ["line", "ingress"],
      ["bar", "flow"],
    ]);
    const markup = renderToStaticMarkup(
      createElement("svg", null, createElement(StatusAndLegend, { layers: boardLayers(false), left: "L", center: "C", centerColor: COLORS.ok })),
    );
    const lines = [...markup.matchAll(/<line [^>]*stroke-width="([^"]+)"/g)].map((m) => Number(m[1]));
    expect(lines.slice(0, 2)).toEqual([STROKE.ingress, STROKE.flow]);
  });

  test("Colours of the legend and the mark", () => {
    expect(baseLegend().map(({ kind, label, color }) => [kind, label, color])).toEqual([
      ["line", "ingress", COLORS.lit],
      ["bar", "flow", COLORS.lit],
      ["dot", "message", COLORS.lit],
      ["square", "success", COLORS.ok],
    ]);
    expect([...cornerOf(boardMarkup(COLORS.text)).matchAll(/fill="([^"]+)"/g)].map((m) => m[1])).toEqual([COLORS.text, COLORS.text]);
  });

  test("A lit pad", () => {
    expect(html(Pad, { x: 10, y: 10, tone: "lit" })).toContain(`stroke="${COLORS.lit}"`);
  });

  test("Omitted items", () => {
    expect(baseLegend(["message"]).map((item) => item.label)).toEqual(["ingress", "flow", "success"]);
  });

  test("Shell framed by a camera", () => {
    const app = appFrame(boardLayers(false).application);
    const camera = cameraFor("l3", app, appRow(app, 1, 1).pattern);
    const markup = html(BoardShell, { gridId: "g", camera });
    expect(markup).toContain(`viewBox="${viewBoxOf(camera)}"`);
    expect(markup).toMatch(/<div style="[^"]*padding:3.5%/);
  });
});

/** Files of a folder whose imports or text break "A scene-free, Remotion-free module". */
function moduleViolations(files: Array<{ name: string; text: string }>): string[] {
  const allowed = /^(?:react|react\/jsx-runtime|\.\.\/\.\.\/\.\.\/tokens\/generated\/tokens\.ts|\.\/[A-Za-z]+\.tsx?)$/;
  const sceneName = /circuit ?breaker|idempotent|home ?loop|motherboard/i;
  const bad: string[] = [];
  for (const { name, text } of files) {
    const specifiers = [...text.matchAll(/(?:\bfrom\s+|\bimport\s*\(?\s*|\brequire\(\s*)["']([^"']+)["']/g)].map((m) => m[1]!);
    if (specifiers.some((s) => !allowed.test(s)) || sceneName.test(text)) bad.push(name);
  }
  return bad;
}

describe("A scene-free, Remotion-free module", () => {
  test("Imports and names in the module", () => {
    const files = readdirSync(circuitDir).map((name) => ({ name, text: readFileSync(join(circuitDir, name), "utf8") }));
    expect(files.length).toBeGreaterThan(5);
    expect(moduleViolations(files)).toEqual([]);
  });

  test("A forbidden import", () => {
    expect(
      moduleViolations([
        { name: "remotion.ts", text: 'import { AbsoluteFill } from "remotion";' },
        { name: "named.ts", text: "// the Circuit Breaker lever\nexport const x = 1;" },
        { name: "ok.ts", text: 'import { STROKE } from "./tokens.ts";' },
      ]),
    ).toEqual(["remotion.ts", "named.ts"]);
  });
});
