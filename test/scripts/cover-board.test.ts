// Scenario tests of the covers drawn with the board's parts (change board-covers, task 3.2; ADR 0025): cover-cli
// "Covers on the board". Each test title is the scenario it proves.
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { buildCover, runCover } from "../../scripts/cover.ts";
import { CHIP_PIN, chipPins } from "../../src/pieces/board.ts";

const FIXTURES = join(import.meta.dirname, "../fixtures/covers");
const read = (file: string) => readFileSync(join(FIXTURES, file), "utf8");
type Point = [number, number];

describe("Covers on the board", () => {
  test("Board goldens", async () => {
    for (const name of ["board-circuit-breaker", "board-solid", "board-orders-api"]) {
      const result = await buildCover(read(`${name}.json`), `${name}.json`);
      expect(result.ok, name).toBe(true);
      if (result.ok) expect(result.svg === read(`${name}.svg`), `${name} differs from its golden`).toBe(true);
    }
  });

  test("Copper at every pin", () => {
    const spec = JSON.parse(read("board-orders-api.json")) as { traces: { points: Point[] }[]; pieces: { cx: number; cy: number; width: number; height: number }[] };
    const [{ cx, cy, width, height }] = spec.pieces;
    const out = { x: width / 2 + CHIP_PIN, y: height / 2 + CHIP_PIN };
    const pins: Point[] = [
      ...chipPins(width).flatMap((at): Point[] => [[cx + at, cy - out.y], [cx + at, cy + out.y]]),
      ...chipPins(height).flatMap((at): Point[] => [[cx - out.x, cy + at], [cx + out.x, cy + at]]),
    ];
    expect(pins).toHaveLength(18);
    expect(spec.traces).toHaveLength(18);
    for (const [x, y] of pins) expect(spec.traces.filter(({ points: [[sx, sy]] }) => Math.abs(sx - x) <= 0.01 && Math.abs(sy - y) <= 0.01), `${x}, ${y}`).toHaveLength(1);
  });

  test("A board part with a wrong parameter", async () => {
    const root = mkdtempSync(join(tmpdir(), "cover-board-"));
    try {
      const spec = {
        id: "t",
        title: "Title",
        description: "Description",
        background: "trackAi",
        traces: [],
        pieces: [
          { piece: "boardChip", cx: 400, cy: 210, width: 250, height: 234, word: "AI", symbol: "flask" },
          { piece: "boardTrace", points: [[0, 0], [100, 0], [150, 20]] },
        ],
      };
      writeFileSync(join(root, "spec.json"), JSON.stringify(spec));
      const err: string[] = [];
      expect(await runCover(["spec.json", "--out", "cover.svg"], { cwd: root, log: () => {}, error: (line) => err.push(line) })).toBe(1);
      expect(err).toEqual([
        "pieces[0].symbol: a chip takes a word or a symbol, not both",
        "pieces[1].points[2]: a trace runs straight or at 45 degrees from the point before",
        "cover: 2 problem(s) in spec.json; no file written",
      ]);
      expect(readdirSync(root)).toEqual(["spec.json"]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
