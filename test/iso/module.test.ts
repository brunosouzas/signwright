// @vitest-environment jsdom
// Changes add-product-page-pieces and breaker-module: product-page-pieces "Connector module", "State on a piece".
import { describe, expect, test } from "vitest";
import { tokens } from "../../tokens/generated/tokens.ts";
import { SIGN_OUTLINES } from "../../src/pieces/symbol.ts";
import { connectorModule, freeSocket, outsideSystem, PRODUCTS, stateWire } from "../../src/iso/index.ts";
import { parse } from "./svg.ts";

const SIGN = { logger: "log", errors: "errors", audit: "audit" } as const;

describe("Connector module", () => {
  test("The three products", () => {
    for (const product of ["logger", "errors", "audit"] as const) {
      const root = parse(connectorModule({ product, x: 0, y: 0 }));
      expect([...root.querySelectorAll("path")].some((p) => p.getAttribute("fill") === tokens.iso[product].face), product).toBe(true);
      expect(root.querySelector("path.sign")!.getAttribute("d"), product).toBe(SIGN_OUTLINES[SIGN[product]]);
      expect(root.querySelector("circle"), `${product}: a module never has a disc`).toBeNull();
    }
  });

  test("The circuit breaker's module", () => {
    expect(PRODUCTS).toContain("breaker");
    const root = parse(connectorModule({ product: "breaker", x: 0, y: 0 }));
    const fills = [...root.querySelectorAll("[fill]")].map((e) => e.getAttribute("fill"));
    expect(fills).toContain(tokens.iso.breaker.face);
    expect(fills).toContain(tokens.iso.breaker.edge);
    expect(root.querySelector("path.sign")!.getAttribute("d")).toBe(SIGN_OUTLINES.breaker);
    expect(root.querySelector("circle"), "a module never has a disc").toBeNull();
  });

  test("A free socket", () => {
    const path = parse(freeSocket({ x: 0, y: 0, tone: "paper" })).querySelector("path")!;
    expect(path.hasAttribute("stroke-dasharray")).toBe(true);
    expect(path.getAttribute("stroke")).toBe(tokens.color.panel);
    expect(path.getAttribute("fill-opacity")).toBe("0.08");
  });

  test("A product with no module", () => {
    // @ts-expect-error: the contract has no module
    expect(() => connectorModule({ product: "contract", x: 0, y: 0 })).toThrow(/product/);
    // @ts-expect-error: a name the package does not know
    expect(() => connectorModule({ product: "bom", x: 0, y: 0 })).toThrow(RangeError);
  });
});

describe("State on a piece", () => {
  test("A failed outside system", () => {
    const root = parse(outsideSystem({ x: 0, y: 0, state: "failure" }));
    expect(root.querySelector("circle.disc")!.getAttribute("fill")).toBe(tokens.color.white);
    expect(root.querySelector("path.sign-failure")!.getAttribute("stroke")).toBe(tokens.brand.light.failure);
  });

  test("A state with no sign here", () => {
    // @ts-expect-error: a state the product pages do not draw
    expect(() => outsideSystem({ x: 0, y: 0, state: "transitional" })).toThrow(/state/);
    // @ts-expect-error: not a state
    expect(() => outsideSystem({ x: 0, y: 0, state: "red" })).toThrow(RangeError);
    // @ts-expect-error: a state the wire does not take
    expect(() => stateWire([[0, 0], [10, 0]], "blocked")).toThrow(/state/);
    expect(() => outsideSystem({ x: 0, y: 0, depth: 0, state: "healthy" })).toThrow(/depth/);
  });
});
