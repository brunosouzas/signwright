// Unit tests of the measured widths and the rows of a flow diagram's words
// (spec flow-diagrams, "Letter widths" and "Names in rows"; change
// flow-diagram-format, task 1.3). Each test title is the spec scenario it proves.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { ADVANCE_FACES, advancesModule, advancesOf, FIRST, LAST } from "../../scripts/advances";
import { ADVANCES, FIRST_CHARACTER } from "../../src/pieces/flow/advances";
import { breakRows, lettersOf, NAME_BREAKS, widthOf, WORD_BREAKS } from "../../src/pieces/flow/measure";
import { text } from "./flow-fixtures";

type Table = Record<string, readonly number[]>;
/** Every width of a table that is not the font's, by face and character. */
const drift = (table: Table): string[] =>
  Object.entries(ADVANCE_FACES).flatMap(([face, file]) => {
    const font = advancesOf(new Uint8Array(readFileSync(new URL(`../../fonts/${file}`, import.meta.url))));
    return font.flatMap((width, i) => (table[face][i] === width ? [] : [`${face} U+${(FIRST + i).toString(16).toUpperCase().padStart(4, "0")}: the table has ${table[face][i]}, the font ${width}`]));
  });

const NAME = { size: 16, bold: true, after: NAME_BREAKS };
const rows = (value: string, room: number, style: Parameters<typeof breakRows>[2] = NAME): string[] | undefined => breakRows(value, room, style)?.map(text);

describe("Letter widths", () => {
  test("Table out of date", () => {
    expect(drift(ADVANCES)).toEqual([]);
    expect(readFileSync(new URL("../../src/pieces/flow/advances.ts", import.meta.url), "utf8")).toBe(advancesModule());
    const changedByHand: Table = { ...ADVANCES, monoBold: ADVANCES.monoBold.map((width, i) => (i === 33 ? width + 1 : width)) };
    expect(drift(changedByHand)).toEqual([`monoBold U+0041: the table has ${ADVANCES.monoBold[33] + 1}, the font ${ADVANCES.monoBold[33]}`]);
  });

  test("A character outside the table", () => {
    expect(widthOf(lettersOf("漢字"), { size: 16, bold: false })).toBe(32);
    // One with no glyph in the face, and one outside the basic plane (one character, two code units).
    expect(widthOf(lettersOf("\u007f"), { size: 16, bold: false })).toBe(16);
    expect(widthOf(lettersOf("🦊"), { size: 16, bold: false })).toBe(16);
    expect([FIRST_CHARACTER, FIRST_CHARACTER + ADVANCES.sans.length - 1]).toEqual([FIRST, LAST]);
  });

  test("Each face by its weight and its run", () => {
    const at = (face: keyof typeof ADVANCES) => ADVANCES[face]["W".charCodeAt(0) - FIRST_CHARACTER] / 1000;
    expect(widthOf(lettersOf("W`W`"), { size: 1, bold: false })).toBeCloseTo(at("sans") + at("mono"), 9);
    expect(widthOf(lettersOf("W`W`"), { size: 1, bold: true })).toBeCloseTo(at("sansBold") + at("monoBold"), 9);
    // An odd number of backticks: no code, and the backtick is drawn.
    expect(lettersOf("a`b")).toEqual(["a", "`", "b"].map((character) => ({ character, code: false })));
  });
});

describe("Names in rows", () => {
  test("A path in three rooms", () => {
    const path = "`POST /eip/invoices/requests`";
    expect(rows(path, 242)).toEqual(["POST", "/eip/invoices/requests"]);
    expect(rows(path, 200)).toEqual(["POST /eip/", "invoices/requests"]);
    expect(rows(path, 160)).toEqual(["POST", "/eip/invoices/", "requests"]);
  });

  test("A space before a hyphen", () => {
    const broken = breakRows("`Content-Type` é JSON?", 120, NAME)!;
    expect(broken.map(text)).toEqual(["Content-Type", "é JSON?"]);
    expect(broken.map((row) => new Set(row.map(({ code }) => code)))).toEqual([new Set([true]), new Set([false])]);
  });

  test("A word that cannot break", () => {
    expect(rows("m".repeat(40), 242)).toBeUndefined();
    // Its drawing part is in flow-check.test.ts ("The phone drawing fails"), its command part in cover-formats.test.ts.
  });

  test("No row under three characters, at most three rows", () => {
    expect(rows("um a b", 25)).toBeUndefined();
    expect(rows("aaa bbb ccc ddd", 30)).toBeUndefined();
    expect(rows("aaa bbb ccc", 30)).toEqual(["aaa", "bbb", "ccc"]);
  });

  test("A long text is measured once", () => {
    // Of 4,000 characters: the cost used to grow with the cube of the length, to minutes.
    const long = "um ".repeat(1334);
    const start = performance.now();
    expect(rows(long, 242)).toBeUndefined();
    expect(rows(long.slice(0, 1500), Infinity, { ...NAME, rows: 3 })).toHaveLength(3);
    expect(performance.now() - start).toBeLessThan(2000);
  });

  test("Words break after a space only", () => {
    const words = { size: 14, bold: false, after: WORD_BREAKS };
    expect(rows("order-created-invoice", 100, words)).toBeUndefined();
    expect(rows("pull requests escolhidos, sobre a última tag", 220, words)).toEqual(["pull requests escolhidos,", "sobre a última tag"]);
  });
});
