// Test helper of the flow diagram tests (spec flow-diagrams): the four fixture
// specs with their words in one language, small specs, and the parts of a
// layout found by id. Not a test file.
import { readFileSync } from "node:fs";
import type { FlowLayout, PlacedLink } from "../../src/pieces/flow/layout";
import type { FlowLink, FlowNode, FlowSpec } from "../../src/pieces/flow/spec";
import type { Row } from "../../src/pieces/flow/measure";
import type { SvgNode } from "../../src/pieces/node";

export const FLOW_FIXTURES = ["orders-api-delivery", "dead-letter-path", "invalid-message-channel", "publish-subscribe"] as const;
export type FlowFixture = (typeof FLOW_FIXTURES)[number];

/** A fixture as written, with its text tables. */
export const rawFixture = (name: FlowFixture): FlowSpec => JSON.parse(readFileSync(new URL(`../fixtures/covers/${name}.json`, import.meta.url), "utf8"));

/** A fixture with every `@key` replaced by the words of one language. */
export const flowFixture = (name: FlowFixture, lang: "pt" | "en" = "pt"): FlowSpec => {
  const { text, ...spec } = rawFixture(name);
  const visit = (value: unknown): unknown => {
    if (typeof value === "string" && value.startsWith("@")) return text![lang][value.slice(1)];
    if (Array.isArray(value)) return value.map(visit);
    if (typeof value === "object" && value !== null) return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, visit(child)]));
    return value;
  };
  return visit(spec) as FlowSpec;
};

/** A spec of one unnamed lane; `nodes` as [id, col, row], `links` as "a>b". The main path is the first link. */
export const flowSpec = (nodes: readonly (readonly [id: string, col: number, row?: number, extra?: Partial<FlowNode>])[], links: readonly string[], extra: Partial<FlowSpec> = {}): FlowSpec => ({
  id: "f",
  format: "flow",
  title: "Title",
  description: "Description",
  lanes: [{ id: "l" }],
  nodes: nodes.map(([id, col, row = 0, more = {}]) => ({ id, lane: "l", col, row, name: id, ...more })),
  links: links.map((link): FlowLink => ({ from: link.split(">")[0], to: link.split(">")[1] })),
  main: links[0].split(">"),
  ...extra,
});

/** A copy of a spec changed in place. */
export const changed = <T>(spec: T, change: (copy: T) => void): T => {
  const copy = structuredClone(spec);
  change(copy);
  return copy;
};

export const text = (row: Row): string => row.map(({ character }) => character).join("");
export const boxOf = (layout: FlowLayout, id: string) => layout.nodes.find(({ node }) => node.id === id)!.box;
export const linkOf = (layout: FlowLayout, from: string, to: string): PlacedLink => layout.links.find(({ link }) => link.from === from && link.to === to)!;

/** Every node of a tree, in drawing order. */
export const nodesOf = (tree: readonly (SvgNode | string)[]): SvgNode[] => tree.flatMap((node) => (typeof node === "string" ? [] : [node, ...nodesOf(node.children)]));
/** The words of a tree. */
export const textOf = (node: SvgNode | string): string => (typeof node === "string" ? node : node.children.map(textOf).join(""));
