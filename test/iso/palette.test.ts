// @vitest-environment jsdom
// Change add-product-page-pieces: product-page-pieces "Palette of the iso pieces".
import { describe, expect, test } from "vitest";
import { tokens } from "../../tokens/generated/tokens.ts";
import { EVERY_PIECE } from "./svg.ts";

type Tree = { [name: string]: string | number | Tree };
const colours = (tree: Tree): string[] => Object.values(tree).flatMap((v) => (typeof v === "object" ? colours(v) : typeof v === "string" && v.startsWith("#") ? [v] : []));

const BASE = new Set([...colours(tokens.iso as unknown as Tree), tokens.color.ink, tokens.color.white, tokens.color.panel].map((c) => c.toUpperCase()));
/** A state's fill and text colour, allowed only on a piece that draws that state's sign. */
const STATE = {
  healthy: [tokens.color.state.healthy, tokens.brand.light.success],
  failure: [tokens.color.state.failure, tokens.brand.light.failure],
};

/** Every hex of a piece's output that is not in its list, as "piece: hex". */
export const outside = (name: string, body: string): string[] => {
  const allowed = new Set(BASE);
  // A wire that ends in a part with a state takes that state's fill alone: it draws no sign.
  for (const [state, list] of Object.entries(STATE)) if (name.endsWith(state)) for (const c of name.startsWith("wire") ? list.slice(0, 1) : list) allowed.add(c.toUpperCase());
  return [...new Set(body.match(/#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/g) ?? [])].filter((hex) => !allowed.has(hex.toUpperCase())).map((hex) => `${name}: ${hex}`);
};

describe("Palette of the iso pieces", () => {
  test("Every piece passes", () => {
    expect(Object.entries(EVERY_PIECE).flatMap(([name, body]) => outside(name, body))).toEqual([]);
  });

  test("A colour outside the list", () => {
    expect(outside("socket", `<rect fill="#FF8A3D"/>`)).toEqual(["socket: #FF8A3D"]);
    expect(outside("outside healthy", `<path stroke="${tokens.brand.light.failure}"/>`)).toEqual([`outside healthy: ${tokens.brand.light.failure}`]);
    expect(outside("wire healthy", `<path stroke="${tokens.brand.light.success}"/>`)).toEqual([`wire healthy: ${tokens.brand.light.success}`]);
  });
});
