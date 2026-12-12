// Scenario tests of the traces behind a mark (change marks-in-two-forms, task 3.4): cover-cli "Traces behind a mark",
// "Rings or traces", "Trace keys", "The mark's images stand on traces". Each test title is the scenario it proves.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { buildCover } from "../../scripts/cover.ts";

const FIXTURES = join(import.meta.dirname, "../fixtures/covers");
const TRACES = [{ points: [[0, 100], [100, 100], [150, 150]], pad: true }, { points: [[300, 0], [300, 80]] }];
const spec = (extra: Record<string, unknown> = {}) => ({ id: "t", title: "Title", description: "Description", background: "trackIntegration", traces: TRACES as unknown, pieces: [] as unknown[], ...extra });
const problems = async (value: unknown): Promise<string[]> => {
  const result = await buildCover(JSON.stringify(value), "spec.json");
  return result.ok ? [] : result.lines;
};
const svgOf = async (value: unknown): Promise<string> => {
  const result = await buildCover(JSON.stringify(value), "spec.json");
  if (!result.ok) throw new Error(result.lines.join("\n"));
  return result.svg;
};

describe("Traces behind a mark", () => {
  test("Traces drawn", async () => {
    for (const format of ["cover", "banner", "linkedin-card", "og", "linkedin-banner", "social"]) {
      const svg = await svgOf(spec({ format }));
      const ground = svg.slice(svg.indexOf('<g clip-path="url(#t-frame)">'), svg.indexOf('stroke="#121212"'));
      expect(ground).toMatch(/<g fill="none" stroke="#E3AB84" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">/);
      expect([...ground.matchAll(/<(path|circle) ([^>]*?)\s*\/>/g)].map((m) => `${m[1]} ${m[2]}`)).toEqual([
        'path d="M0 100 L100 100 L150 150"',
        'path d="M300 0 L300 80"',
        'circle cx="150" cy="150" r="8" fill="#F7C6A1"',
      ]);
      expect(svg.match(/<circle/g)).toHaveLength(1);
    }
  });

  test("Traces under the pieces", async () => {
    const svg = await svgOf(spec({ format: "banner", pieces: [{ piece: "pill", x: 600, y: 200, text: "API", width: 80 }] }));
    const trace = svg.indexOf('d="M0 100 L100 100 L150 150"');
    expect(trace).toBeGreaterThan(0);
    expect(trace).toBeLessThan(svg.indexOf('stroke="#121212"'));
  });
});

describe("Rings or traces", () => {
  test("Both grounds", async () => {
    expect(await problems(spec({ rings: { cx: 400, cy: 215 } }))).toEqual(["traces: rings or traces, not both"]);
  });

  test("Neither ground", async () => {
    expect(await problems(spec({ traces: undefined }))).toEqual(["rings: missing or not an object (expected cx, cy and an optional radius)"]);
  });

  test("Traces refused by the other formats", async () => {
    const common = { id: "t", title: "Title", description: "Description", traces: TRACES };
    const specs = {
      diagram: { height: 100, rings: { cx: 0, cy: 0 }, pieces: [] },
      icon: { pieces: [{ piece: "categoryIcon", category: "delivery", x: 0, y: 0 }] },
      favicon: {},
      avatar: {},
    };
    for (const [format, keys] of Object.entries(specs)) {
      expect(await problems({ ...common, format, ...keys })).toEqual([`traces: not used by the ${format} format`]);
      expect(await problems({ ...common, format, ...keys, traces: undefined })).toEqual([]);
    }
  });
});

describe("Trace keys", () => {
  // Change board-covers, task 3.1: a board cover has no copper and no rings.
  test("Plain ground", async () => {
    const svg = await svgOf(spec({ traces: [] }));
    expect(svg).toContain('<rect width="800" height="420" fill="#F7C6A1"');
    expect(svg).not.toMatch(/<(path|circle|line) /);
  });

  test("Traces that are not traces", async () => {
    expect(await problems(spec({ traces: {} }))).toEqual(["traces: expected 0 to 60 traces"]);
    expect(await problems(spec({ traces: [1, { points: [[0, 0]] }, { points: [[0, 0], [1, "a"]], pad: 1, color: "color.ink", width: 3 }] }))).toEqual([
      "traces[0]: expected an object with points and an optional pad",
      "traces[1].points: expected 2 to 40 points",
      "traces[2].color: unknown parameter: the trace colour comes from the background",
      "traces[2].pad: expected true or false",
      "traces[2].points[1]: expected [x, y], two numbers from -10000 to 10000",
      "traces[2].width: unknown parameter (expected points, pad)",
    ]);
    const line = { points: [[0, 0], [10, 0]] };
    expect(await problems(spec({ traces: Array(60).fill(line) }))).toEqual([]);
    expect(await problems(spec({ traces: Array(61).fill(line) }))).toEqual(["traces: expected 0 to 60 traces"]);
    expect(await problems(spec({ traces: [{ points: [[0, 0], [10001, 0]] }] }))).toEqual(["traces[0].points[1]: expected [x, y], two numbers from -10000 to 10000"]);
    const steps = (count: number) => [{ points: Array.from({ length: count }, (_, i) => [i, 0]) }];
    expect(await problems(spec({ traces: steps(40) }))).toEqual([]);
    expect(await problems(spec({ traces: steps(41) }))).toEqual(["traces[0].points: expected 2 to 40 points"]);
  });

  test("A pin rounded to two decimals", async () => {
    expect(await problems(spec({ traces: [{ points: [[100, 0], [100.01, 100]] }] }))).toEqual([]);
    expect(await problems(spec({ traces: [{ points: [[100, 0], [100.02, 100]] }] }))).toEqual(["traces[0].points[1]: a trace runs straight or at 45 degrees from the point before"]);
  });

  test("A bend off the grid", async () => {
    const message = "a trace runs straight or at 45 degrees from the point before";
    expect(await problems(spec({ traces: [{ points: [[0, 0], [100, 0], [150, 20], [150, 20]] }] }))).toEqual([`traces[0].points[2]: ${message}`, `traces[0].points[3]: ${message}`]);
  });
});

describe("The mark's images stand on traces", () => {
  test("A trace at every pin", () => {
    for (const name of ["og-headline", "linkedin-banner"]) {
      const read = JSON.parse(readFileSync(join(FIXTURES, `${name}.json`), "utf8")) as { rings?: unknown; traces: { points: [number, number][] }[]; pieces: { piece: string; form?: string; x: number; y: number; scale: number }[] };
      expect(read.rings).toBeUndefined();
      const mark = read.pieces.find((piece) => piece.piece === "symbol")!;
      expect(mark.form).toBe("part");
      // The chip's pins in its 32-unit box (design, Geometry): three on each side, from 1 to 31.
      const pins = [10.1, 16, 21.9].flatMap((at) => [[at, 1], [31, at], [at, 31], [1, at]]).map(([x, y]) => [mark.x + mark.scale * x, mark.y + mark.scale * y]);
      const starts = read.traces.slice(0, 12).map((trace) => trace.points[0]);
      expect(starts).toHaveLength(12);
      for (const [x, y] of pins) expect(starts.filter(([sx, sy]) => Math.abs(sx - x) <= 0.01 && Math.abs(sy - y) <= 0.01), `${name}: pin ${x}, ${y}`).toHaveLength(1);
    }
  });
});
