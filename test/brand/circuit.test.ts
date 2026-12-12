// The circuit board module (spec circuit-motion; changes circuit-motion and
// motherboard-parts); its parts are in circuit-parts.test.ts. Pure geometry is checked by value; the components are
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
  Caller,
  COLORS,
  ExternalSystem,
  FPS,
  PART,
  PLACE,
  STROKE,
  StatusLine,
  Trace,
  cameraFor,
  mixCamera,
  pointOnPath,
  revealedPath,
  viewBoxOf,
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
    const { background, panel, muted, grid, text } = tokens.surface.dark;
    const { healthy, transitional, blocked, failure } = tokens.color.state;
    // Exactly these keys: `toEqual` refuses one more and one less.
    expect(COLORS).toEqual({
      board: background,
      body: panel,
      line: muted,
      soft: grid,
      text,
      muted,
      traceIdle: grid,
      lit: text,
      copper: tokens.circuit.board.copper,
      fitting: tokens.circuit.board.fitting,
      white: tokens.color.white,
      ink: tokens.color.ink,
      ok: healthy,
      warn: transitional,
      blocked,
      err: failure,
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
    expect(STROKE).toEqual({ idle: 4, flow: 7, branch: 4 });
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
    expect(idle).toMatchObject({ d: "M 0 0 L 100 0", stroke: COLORS.traceIdle, "stroke-width": "4", fill: "none" });
    expect(lit).toMatchObject({ d: "M 0 0 L 50 0", stroke: COLORS.lit, "stroke-width": "7", fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" });
  });

  test("Not lit yet", () => {
    const drawn = paths(html(Trace, { points: line, role: "branch", progress: 0 }));
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toMatchObject({ "stroke-width": "4", stroke: COLORS.traceIdle });
  });

  test("Colour and track overridden", () => {
    const drawn = paths(html(Trace, { points: line, role: "flow", progress: 1, color: COLORS.err, idle: false }));
    expect(drawn).toHaveLength(1);
    expect(drawn[0]).toMatchObject({ stroke: COLORS.err, "stroke-width": "7" });
  });

  test("A side trip", () => {
    const [, lit] = paths(html(Trace, { points: line, role: "branch", progress: 1 }));
    expect(lit).toMatchObject({ stroke: COLORS.lit, "stroke-width": String(STROKE.branch) });
    expect(STROKE.branch).toBeLessThan(STROKE.flow);
  });
});

describe("Camera framing", () => {
  const a: CameraRect = { x: 0, y: 0, w: 10, h: 10 };
  const b: CameraRect = { x: 10, y: 10, w: 20, h: 20 };
  const pattern = { x: 292, y: 122, w: 340, h: 260 };

  test("Levels keep aspect and stay on the board", () => {
    expect(viewBoxOf(cameraFor("l1", pattern))).toBe("0 0 960 540");
    for (const level of ["l1", "l3"] as const) {
      const rect = cameraFor(level, pattern);
      expect(rect.w / rect.h).toBeCloseTo(16 / 9, 3);
      expect(inside(rect)).toBe(true);
    }
    const l3 = cameraFor("l3", pattern);
    expect(l3).toEqual({ x: 164, y: 81, w: 608, h: 342 });
    expect([pattern.x >= l3.x, pattern.y >= l3.y, pattern.x + pattern.w <= l3.x + l3.w, pattern.y + pattern.h <= l3.y + l3.h]).toEqual([true, true, true, true]);
    // Clamped: a pattern near an edge of the board keeps the frame on it.
    expect(cameraFor("l3", { ...pattern, y: 4, h: 100 }).y).toBe(0);
    expect(cameraFor("l3", { ...pattern, y: 436, h: 100 }).y).toBe(198);
  });

  test("No edge part is cut", () => {
    const l3 = cameraFor("l3", pattern);
    const outline = 2;
    expect(PLACE.callerX + PART.caller.w / 2 + outline).toBeLessThan(l3.x);
    expect(PLACE.externalX - PART.external.w / 2 - outline).toBeGreaterThan(l3.x + l3.w);
  });

  test("A pattern that does not fit", () => {
    for (const bad of [{ ...pattern, h: 343 }, { ...pattern, x: 163 }, { ...pattern, h: Number.NaN }, { ...pattern, x: 433 }, { ...pattern, w: Infinity }, { ...pattern, w: -1 }]) {
      expect(() => cameraFor("l3", bad), JSON.stringify(bad)).toThrow(RangeError);
      expect(() => cameraFor("l3", bad)).toThrow(/pattern/);
    }
    expect(() => cameraFor("l3")).toThrow(RangeError);
    expect(() => cameraFor("l3")).toThrow(/pattern/);
    expect(cameraFor("l3", { x: 164, y: 81, w: 608, h: 342 })).toEqual({ x: 164, y: 81, w: 608, h: 342 });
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
    expect(viewBoxOf()).toBe("0 0 960 540");
  });
});

// Change marks-in-two-forms (SW-416), task 3.2.
describe("Signature on the board", () => {
  test("The corner holds the Signature", () => {
    const board = html(BoardShell, {});
    const [mark] = symbol({ x: 0, y: 0, surface: "dark", scale: 0.875 }).body;
    const shapes = mark.children.map((node) => {
      const { tag, attrs } = node as SvgNode;
      return `<${tag} ${Object.entries(attrs).map(([key, value]) => `${key}="${value}"`).join(" ")}></${tag}>`;
    });
    expect(mark.attrs.transform).toBe("translate(0 0) scale(0.875)");
    // The same two shapes, in `text`, and nothing else: no square and no text node.
    expect(board).toContain(`<g transform="translate(52, 498)"><g transform="scale(0.875)">${shapes.join("")}</g></g>`);
    expect(board.match(/<text/g)).toBeNull();
    expect(shapes.map((shape) => /fill="([^"]+)"/.exec(shape)![1])).toEqual([COLORS.text, COLORS.text]);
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

describe("Board and standard places", () => {
  test("Board and places", () => {
    expect(BOARD).toEqual({ w: 960, h: 540 });
    expect(PLACE).toEqual({ flowY: 236, callerX: 110, externalX: 836, statusX: 480, statusY: 504 });
    expect(PLACE.callerX - PART.caller.w / 2).toBeGreaterThan(0);
    expect(PLACE.externalX + PART.external.w / 2).toBeLessThan(BOARD.w);
    for (const part of [Caller, ExternalSystem]) expect(html(part, { x: PLACE.callerX, y: PLACE.flowY })).toContain(`translate(110 236)`);
  });

  test("Shell framed by a camera", () => {
    const camera = cameraFor("l3", { x: 292, y: 122, w: 340, h: 260 });
    const framed = html(BoardShell, { camera });
    expect(framed).toContain(`viewBox="${viewBoxOf(camera)}"`);
    expect(html(BoardShell, {})).toContain('viewBox="0 0 960 540"');
    expect(framed).not.toMatch(/padding|border|<pattern/);
  });
});

const ground = (markup: string, kind: string) => [...markup.matchAll(new RegExp(`data-ground="${kind}"`, "g"))].length;
const placed = (markup: string, kind: string) => [...markup.matchAll(new RegExp(`data-ground="${kind}" transform="translate\\(([\\d.]+) ([\\d.]+)\\)"`, "g"))].map((m) => [Number(m[1]), Number(m[2])]);

describe("Board background", () => {
  test("Background by default", () => {
    const markup = html(BoardShell, { children: createElement("g", { id: "scene" }) });
    expect(["copper", "hole", "capacitor", "resistor"].map((kind) => ground(markup, kind))).toEqual([10, 4, 0, 0]);
    const behind = markup.slice(markup.indexOf('data-element="ground"'), markup.indexOf('translate(52, 498)'));
    expect(new Set([...behind.matchAll(/(?:stroke|fill)="(#[^"]+)"/g)].map((m) => m[1]))).toEqual(new Set([COLORS.copper, COLORS.fitting]));
    expect(markup.lastIndexOf("data-ground")).toBeLessThan(markup.indexOf('id="scene"'));
  });

  test("One bundle turned off", () => {
    const top = html(BoardShell, { ground: { copper: ["top"] } });
    expect(ground(top, "copper")).toBe(5);
    expect(top).not.toContain("rotate(180");
    const none = html(BoardShell, { ground: { copper: [] } });
    expect([ground(none, "copper"), ground(none, "hole")]).toEqual([0, 4]);
  });
});

describe("Groups of the background", () => {
  test("A scene's groups", () => {
    const markup = html(BoardShell, { ground: { capacitors: [{ x: 700, y: 60, count: 4 }], resistors: [{ x: 700, y: 420, count: 4 }] } });
    expect(placed(markup, "capacitor")).toEqual([[700, 60], [744, 60], [788, 60], [832, 60]]);
    expect(placed(markup, "resistor")).toEqual([[700, 420], [700, 440], [748, 420], [748, 440]]);
  });

  test("Every count a group takes", () => {
    for (const count of [2, 3, 4, 5, 6]) expect(ground(html(BoardShell, { ground: { capacitors: [{ x: 0, y: 0, count }] } }), "capacitor")).toBe(count);
    for (const count of [2, 4, 6]) expect(ground(html(BoardShell, { ground: { resistors: [{ x: 0, y: 0, count }] } }), "resistor")).toBe(count);
  });

  test("A group out of range", () => {
    for (const count of [1, 7, 2.5]) {
      const draw = () => html(BoardShell, { ground: { capacitors: [{ x: 0, y: 0, count }] } });
      expect(draw).toThrow(RangeError);
      expect(draw).toThrow(new RegExp(`capacitors.*found ${count}`));
    }
    expect(() => html(BoardShell, { ground: { resistors: [{ x: 0, y: 0, count: 3 }] } })).toThrow(/resistors.*found 3/);
  });
});

describe("Status line", () => {
  test("A status", () => {
    const markup = html(StatusLine, { text: "FAIL FAST", color: COLORS.blocked });
    expect(markup).toMatch(/^<text x="480" y="504" text-anchor="middle"[^>]*font-size="30" font-weight="700"[^>]*>FAIL FAST<\/text>$/);
    expect(markup).toContain(`fill="${COLORS.blocked}"`);
    expect(html(StatusLine, { text: "READY" })).toContain(`fill="${COLORS.text}"`);
    expect(html(StatusLine, { text: "" })).toBe("");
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
