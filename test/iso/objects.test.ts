// @vitest-environment jsdom
// Change add-product-page-pieces: product-page-pieces "Product objects", "Story parts".
import { describe, expect, test } from "vitest";
import { apiChip, laptop, phone, queue, ruleCard } from "../../src/iso/index.ts";
import { parse } from "./svg.ts";

const SKILLS = ["> POST /orders", "R1 R2 R3 ... R15", "R13: ACME-IDEM-1", "18 tests", "BUILD SUCCESS"].map((text) => ({ text }));

describe("Product objects", () => {
  test("The skills laptop and a rule card", () => {
    const texts = [...parse(laptop({ x: 0, y: 0, lines: SKILLS })).querySelectorAll("text")];
    expect(texts.length).toBe(5);
    expect(texts.every((t) => t.getAttribute("class") === "iso-mono")).toBe(true);
    expect(parse(ruleCard({ x: 0, y: 0, text: "48 h" })).querySelector("text")!.textContent).toBe("48 h");
  });

  test("Text that does not fit", () => {
    expect(() => laptop({ x: 0, y: 0, lines: [...SKILLS, { text: "six" }] })).toThrow(/lines/);
    expect(() => laptop({ x: 0, y: 0, lines: [{ text: "x".repeat(19) }] })).toThrow(/lines/);
    expect(() => ruleCard({ x: 0, y: 0, text: "1234567" })).toThrow(/text/);
  });
});

describe("Story parts", () => {
  test("Named and unnamed chips", () => {
    expect(parse(apiChip({ x: 0, y: 0, name: "Process" })).querySelector("text")!.textContent).toBe("Process");
    expect(parse(apiChip({ x: 0, y: 0 })).querySelector("text")).toBeNull();
    expect(parse(phone({ x: 0, y: 0, text: "Pedido recebido", state: "healthy" })).querySelector("circle.disc")).not.toBeNull();
  });

  test("A queue out of range", () => {
    expect(() => queue({ x: 0, y: 0, cells: 1 })).toThrow(/cells/);
    expect(() => queue({ x: 0, y: 0, cells: 7 })).toThrow(/cells/);
  });
});
