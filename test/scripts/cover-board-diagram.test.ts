// Scenario tests of the board format through the command (spec board-diagrams; cover-cli "Layout choice", "Every spec
// problem at once"; change board-diagrams, tasks 3.2 and 3.3). Each test title is the scenario it proves.
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, test } from "vitest";
import { buildCover, runCover } from "../../scripts/cover.ts";
import type { BoardSpec } from "../../src/pieces/board-format.ts";
import { drawEntry, type CoverPiece } from "../../src/pieces/entry.ts";
import { FLOW_LAYOUTS } from "../../src/pieces/flow/index.ts";
import type { SvgNode } from "../../src/pieces/node.ts";
import { SIGNS } from "../../src/pieces/state-sign.ts";
import { tokens } from "../../tokens/generated/tokens.ts";

const FIXTURES = join(import.meta.dirname, "../fixtures/covers");
const read = (file: string): string => readFileSync(join(FIXTURES, file), "utf8");
const EXAMPLES = ["board-circuit-breaker-states", "board-circuit-breaker-sequence"];
const LANGUAGES = ["pt", "en"];
const specOf = (name: string): BoardSpec => JSON.parse(read(`${name}.json`)) as BoardSpec;

const root = mkdtempSync(join(tmpdir(), "cover-board-diagram-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const run = async (...args: string[]): Promise<{ code: number; err: string[] }> => {
  const err: string[] = [];
  return { code: await runCover(args, { cwd: root, log: () => {}, error: (line) => err.push(line) }), err };
};
const written = (file: string): string => readFileSync(join(root, file), "utf8");

describe("Board diagram examples", () => {
  test("Goldens", async () => {
    for (const name of EXAMPLES) {
      for (const lang of LANGUAGES) {
        for (const layout of FLOW_LAYOUTS) {
          const result = await buildCover(read(`${name}.json`), `${name}.json`, lang, layout);
          const golden = `${name}-${lang}-${layout}.svg`;
          expect(result.ok, golden).toBe(true);
          if (result.ok) expect(result.svg === read(golden), `${golden} differs from its golden`).toBe(true);
        }
      }
    }
  });

  test("Every word on a phone", () => {
    for (const name of EXAMPLES) {
      const { drawings, text } = specOf(name);
      for (const lang of LANGUAGES) {
        const resolve = (value: string): string[] => [value.startsWith("@") ? text![lang][value.slice(1)] : value].flat();
        const wordsOf = (layout: (typeof FLOW_LAYOUTS)[number]): string[] =>
          drawings[layout].pieces
            .filter(({ piece }) => piece === "boardLabel")
            .flatMap(({ lines }) => [lines as string | string[]].flat().flatMap(resolve))
            // The colon that joins a title and its words on one line.
            .flatMap((line) => line.replace(/`: /g, "` ").replace(/(\p{L}): /gu, "$1 ").split(/\s+/));
        const standing = new Set(wordsOf("standing"));
        expect(wordsOf("wide").filter((word) => !standing.has(word)), `${name} ${lang}`).toEqual([]);
        expect(standing.size, `${name} ${lang}`).toBeGreaterThan(10);
      }
    }
  });

  test("Colour only with its sign", () => {
    const states = Object.entries(tokens.color.state) as [keyof typeof SIGNS, string][];
    const nodesOf = (nodes: readonly (SvgNode | string)[]): SvgNode[] => nodes.flatMap((node) => (typeof node === "string" ? [] : [node, ...nodesOf(node.children)]));
    const uses = (nodes: readonly SvgNode[], value: string): number => nodesOf(nodes).flatMap(({ attrs }) => [attrs.fill, attrs.stroke]).filter((found) => found === value).length;
    for (const name of EXAMPLES) {
      for (const layout of FLOW_LAYOUTS) {
        const goldens = LANGUAGES.map((lang) => read(`${name}-${lang}-${layout}.svg`));
        // Labels hold text references here, and draw no state's fill ("Words that name a state").
        const parts = specOf(name).drawings[layout].pieces.filter(({ piece }) => piece !== "boardLabel").map((entry) => ({ piece: entry.piece, body: drawEntry(entry as CoverPiece).body }));
        for (const [state, value] of states) {
          const coloured = parts.filter(({ body }) => uses(body, value) > 0);
          for (const { piece, body } of coloured) {
            expect(["boardSwitch", "boardPort"], `${name} ${layout} ${state}`).toContain(piece);
            const drawn = JSON.stringify(body);
            for (const sign of SIGNS[state]) expect(drawn, `${name} ${layout} ${state}`).toContain(JSON.stringify(sign));
          }
          // Nothing else in the file has the colour.
          const total = coloured.reduce((sum, { body }) => sum + uses(body, value), 0);
          for (const golden of goldens) expect([...golden.matchAll(new RegExp(`(?:fill|stroke)="${value}"`, "g"))], `${name} ${layout} ${state}`).toHaveLength(total);
        }
        const seen = states.filter(([, value]) => goldens[0].includes(value)).map(([state]) => state);
        expect(seen.sort(), name).toEqual(name.endsWith("states") ? ["blocked", "healthy", "transitional"] : ["blocked", "failure", "healthy"]);
      }
    }
  });
});

describe("The command on a board spec", () => {
  const FIXTURE = join(FIXTURES, "board-circuit-breaker-states.json");
  const broken = (change: (spec: BoardSpec) => void): void => {
    const spec = specOf("board-circuit-breaker-states");
    change(spec);
    writeFileSync(join(root, "broken.json"), JSON.stringify(spec));
  };
  const label = (extra: object) => ({ piece: "boardLabel" as const, x: 100, y: 100, lines: ["wide words"], room: 900, ...extra });

  test("The two frames", async () => {
    for (const [layout, width, units, id] of [["wide", 930, 3100, "board-circuit-breaker-states-en"], ["standing", 342, 1140, "board-circuit-breaker-states-en-standing"]] as const) {
      const svg = read(`board-circuit-breaker-states-en-${layout}.svg`);
      expect(svg).toMatch(new RegExp(`^<svg [^>]*width="${width}" height="[\\d.]+" viewBox="0 0 ${units} \\d+" role="img" aria-labelledby="${id}-title ${id}-desc"`));
      for (const [, found] of svg.matchAll(/ id="([^"]+)"/g)) expect(found).toMatch(new RegExp(`^${id}-`));
      expect(svg.endsWith("</svg>\n")).toBe(true);
    }
  });

  test("Layout of a board diagram", async () => {
    expect((await run(FIXTURE, "--out", "default.svg", "--lang", "pt")).code).toBe(0);
    expect((await run(FIXTURE, "--out", "wide.svg", "--lang", "pt", "--layout", "wide")).code).toBe(0);
    expect((await run(FIXTURE, "--out", "standing.svg", "--lang", "pt", "--layout", "standing")).code).toBe(0);
    expect(written("default.svg")).toBe(read("board-circuit-breaker-states-pt-wide.svg"));
    expect(written("wide.svg")).toBe(written("default.svg"));
    expect(written("standing.svg")).toBe(read("board-circuit-breaker-states-pt-standing.svg"));
  });

  test("Running twice", async () => {
    for (const file of ["first.svg", "second.svg"]) expect((await run(FIXTURE, "--out", file, "--lang", "en", "--layout", "standing")).code).toBe(0);
    expect(written("first.svg")).toBe(written("second.svg"));
  });

  test("Steps of a board diagram", async () => {
    broken(({ drawings }) => drawings.standing.pieces.push(label({ room: 20 }), label({ size: 39 })));
    const { length } = specOf("board-circuit-breaker-states").drawings.standing.pieces;
    const before = readdirSync(root).sort();
    const { code, err } = await run("broken.json", "--out", "never.svg", "--lang", "pt");
    expect(code).toBe(1);
    expect(err).toEqual([expect.stringMatching(new RegExp(`^drawings\\.standing\\.pieces\\[${length}\\]\\.lines\\[0\\]: needs \\d+, has 20$`)), "cover: 1 problem(s) in broken.json; no file written"]);
    expect(readdirSync(root).sort()).toEqual(before);
  });

  test("A board problem stops the command", async () => {
    // One spec per place a problem can be in, built wide: the phone drawing is checked too.
    const cases: [change: (spec: BoardSpec) => void, problem: string][] = [
      [({ drawings }) => delete (drawings as Partial<BoardSpec["drawings"]>).standing, "drawings.standing: missing required parameter"],
      [({ drawings }) => drawings.wide.pieces.unshift({ piece: "pill" } as never), "drawings.wide.pieces[0].piece: not drawn on a board diagram"],
      [({ drawings }) => drawings.standing.pieces.unshift(label({ size: 39 })), "drawings.standing.pieces[0].size: shows under 12 px: at least 40"],
      [({ drawings }) => drawings.standing.pieces.unshift(label({ y: 10 })), "drawings.standing.pieces[0].lines[0]: leaves the frame"],
    ];
    for (const [change, problem] of cases) {
      broken(change);
      const before = readdirSync(root).sort();
      expect(await run("broken.json", "--out", "never.svg", "--lang", "en", "--layout", "wide")).toEqual({ code: 1, err: [problem, "cover: 1 problem(s) in broken.json; no file written"] });
      expect(readdirSync(root).sort()).toEqual(before);
    }
  });
});
