// Calls valid in an earlier release still draw the trees (and SVG bytes) pinned
// in the frozen fixtures (spec illustration-pieces, "Existing calls unchanged",
// "UI icon calls of 0.3.0 unchanged", "Message arrow calls of 0.3.1 unchanged",
// "Piece calls of 0.5.0 unchanged", "Store node calls of 0.14.1 unchanged", "Queue node calls of 0.14.1
// unchanged").
// Each fixture was first written by its freeze script on the release it names (scripts/freeze-pieces.ts on 897f2ff,
// scripts/freeze-ui-icons.ts on 2bfe4a5, scripts/freeze-message-arrow.ts on the
// 0.3.1 tree, scripts/freeze-pieces-0.5.0.ts on f91ba2e), and re-run once for
// 0.7.0 (change identity-v2-type-pieces-cleanup, task 5.6) from the drawing the
// owner approved, with the same calls (each top-level color.<state> written
// color.state.<state>). scripts/freeze-pieces.ts was re-run once more for 0.8.1
// (card 303, change stackledger-product-layer, task 2.4): only the trees of the
// three ledgerMark calls changed, to the "Folha" mark the owner approved from
// renders; test/fixtures/pieces-0.8.0.json keeps the 0.8.0 fixture to prove it.
// Both were re-run once for ADR 0017 (change colour-roles, task 2.4): only the 16 focus nodes and the five failFast
// arrows changed.
// Seven fixtures took the type of ADR 0022 (change one-type-family, design D5) by one command, not by a freeze
// script, because the code that drew them is gone: the two stacks and the weight 900, now 700 (spec "Type of the
// pinned calls"). Nothing else in them changed.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { PIECES, type PieceName } from "../../src/pieces/library";
import type { SvgNode } from "../../src/pieces/node";
import { toSvg } from "../../src/pieces/render";
import { stamp, type StampParams } from "../../src/pieces/stamp";
import { tokens } from "../../tokens/generated/tokens";
import { queueNode, storeNode, type QueueNodeParams, type StoreNodeParams } from "../../src/pieces/diagram";

type Frozen = { piece: PieceName; params: Record<string, unknown>; tree: unknown };
type FrozenSvg = Frozen & { svg: string };
type Written = { body: readonly SvgNode[]; text?: readonly SvgNode[] };
type Draw = (piece: PieceName, params: Record<string, unknown>) => Written;
const load = <T>(name: string) => JSON.parse(readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), "utf8")) as T;
const call: Draw = (piece, params) => (PIECES[piece] as unknown as (p: Record<string, unknown>) => Written)(params);
/** Body nodes then text nodes, each through toSvg, joined with no separator. */
const svgOf = (drawn: Written) => [...drawn.body, ...(drawn.text ?? [])].map((node) => toSvg(node)).join("");
/** The calls whose tree or SVG bytes, drawn by `draw` and written by `render`, differ from the pinned ones. */
const changedCalls = (frozen: readonly FrozenSvg[], draw: Draw = call, render: (drawn: Written) => string = svgOf): string[] =>
  frozen
    .filter(({ piece, params, tree, svg }) => {
      const drawn = draw(piece, params);
      return JSON.stringify(JSON.parse(JSON.stringify(drawn))) !== JSON.stringify(tree) || render(drawn) !== svg;
    })
    .map(({ piece, params }) => `${piece} ${JSON.stringify(params)}`);
const sha = (text: string) => createHash("sha256").update(text).digest("hex");

const frozen = load<Frozen[]>("pieces-0.2.0");

describe("Existing calls unchanged", () => {
  test("Frozen 0.2.0 calls", () => {
    expect(frozen).toHaveLength(55);
    for (const { piece, params, tree } of frozen) {
      expect(JSON.parse(JSON.stringify(call(piece, params))), `${piece} ${JSON.stringify(params)}`).toEqual(tree);
      if (piece === "ledgerMark") expect(JSON.parse(JSON.stringify(call(piece, { ...params, surface: "light" })))).toEqual(tree);
    }
  });

  // Change stackledger-product-layer (card 303), task 2.4.
  test("Only the mark trees change in 0.8.1", () => {
    const before = load<Frozen[]>("pieces-0.8.0");
    expect(frozen.map(({ piece, params }) => ({ piece, params }))).toEqual(before.map(({ piece, params }) => ({ piece, params })));
    const changed = frozen.flatMap(({ piece, params, tree }, index) => (params.state === "focus" || JSON.stringify(tree) === JSON.stringify(before[index].tree) ? [] : [`${index} ${piece}`]));
    expect(changed).toEqual(["52 ledgerMark", "53 ledgerMark", "54 ledgerMark"]);
    expect(frozen.filter(({ piece }) => piece === "ledgerMark")).toHaveLength(3);
  });

  // Change colour-roles, task 2.4 (design D3).
  test("Only the focus nodes change with ADR 0017", () => {
    const before = load<Frozen[]>("pieces-0.8.0");
    const focus = frozen.flatMap((entry, index) => (entry.params.state === "focus" ? [{ ...entry, was: before[index].tree }] : []));
    expect(focus).toHaveLength(16);
    for (const { piece, params, tree, was } of focus) {
      // One fill and one width, and nothing else: the 0.8.0 tree with those two replaced is the new tree.
      const repainted = JSON.stringify(was).replace('"fill":"#8FB2FF"', '"fill":"#FFFFFF"').replace('"stroke-width":3,', '"stroke-width":4.5,');
      expect(JSON.parse(repainted), `${piece} ${JSON.stringify(params)}`).toEqual(tree);
    }
  });
});

const frozenIcons = load<FrozenSvg[]>("ui-icons-0.3.0");

describe("UI icon calls of 0.3.0 unchanged", () => {
  test("Frozen 0.3.0 icon calls", () => {
    expect(frozenIcons).toHaveLength(21);
    for (const { piece, params, tree, svg } of frozenIcons) {
      const drawn = call(piece, params);
      expect(JSON.parse(JSON.stringify(drawn)), JSON.stringify(params)).toEqual(tree);
      expect(svgOf(drawn), JSON.stringify(params)).toBe(svg);
    }
  });

  test("White icons keep their 0.3.0 bytes", () => {
    const white = frozenIcons.filter(({ params }) => params.colour === "color.white");
    expect(white).toHaveLength(7);
    // SHA-256 of the seven color.white strings of the 0.6.1 fixture, joined with "\n".
    expect(sha(white.map(({ piece, params }) => svgOf(call(piece, params))).join("\n"))).toBe("1665c6dd1e4f0725de5c0083d2acd72049727e252fa9c006d059b685f576fb8b");
  });
});

const frozenArrows = load<FrozenSvg[]>("message-arrow-0.3.1");

describe("Message arrow calls of 0.3.1 unchanged", () => {
  test("Frozen 0.3.1 arrow calls", () => {
    expect(frozenArrows).toHaveLength(8);
    for (const { piece, params, tree, svg } of frozenArrows) {
      const drawn = call(piece, params);
      expect(JSON.parse(JSON.stringify(drawn)), JSON.stringify(params)).toEqual(tree);
      expect(svgOf(drawn), JSON.stringify(params)).toBe(svg);
    }
  });

  test("A changed arrow is caught", () => {
    // A longer head: each head polygon's two base points move one unit along x.
    const longerHead = (node: SvgNode): SvgNode =>
      node.tag === "polygon"
        ? { ...node, attrs: { ...node.attrs, points: String(node.attrs.points).split(" ").map((point, i) => (i === 0 ? point : point.replace(/^-?[\d.]+/, (x) => String(Number(x) - 1)))).join(" ") } }
        : node;
    const altered: Draw = (piece, params) => {
      const drawn = call(piece, params);
      return { ...drawn, body: drawn.body.map(longerHead) };
    };
    const withHead = frozenArrows.filter(({ params }) => params.head !== false).map(({ piece, params }) => `${piece} ${JSON.stringify(params)}`);
    expect(withHead).toHaveLength(7);
    expect(changedCalls(frozenArrows)).toEqual([]);
    expect(changedCalls(frozenArrows, altered)).toEqual(withHead);
  });
});

const frozen050 = load<FrozenSvg[]>("pieces-0.5.0");

describe("Piece calls of 0.5.0 unchanged", () => {
  test("Frozen 0.5.0 calls", () => {
    expect(frozen050).toHaveLength(44);
    expect(changedCalls(frozen050)).toEqual([]);
    const pill = call("pill", { x: 0, y: 0, text: "a `b` c" });
    expect(pill.text?.[0].children).toEqual(["a ", { tag: "tspan", attrs: { "font-family": "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace" }, children: ["b"] }, " c"]);
  });

  test("A changed pin is caught", () => {
    // The default stem one unit longer (45 for 44): only the pin calls that give no stem differ.
    const altered: Draw = (piece, params) => call(piece, piece === "milestonePin" ? { stem: 45, ...params } : params);
    const defaultStem = frozen050.filter(({ piece, params }) => piece === "milestonePin" && params.stem === undefined).map(({ piece, params }) => `${piece} ${JSON.stringify(params)}`);
    expect(defaultStem).toHaveLength(2);
    expect(changedCalls(frozen050, altered)).toEqual(defaultStem);
  });
});

// Change supporting-characters (AB#337), task 2.0: spec illustration-pieces, "Stamp calls of 0.12.0 unchanged".
// The fixture was written by scripts/freeze-stamp.ts on the 0.12.0 code (655525d), before `stamp` moved
// unchanged from library.ts to stamp.ts; its `svg` is the body then the text nodes through toSvg (`svgOf`).
const frozenStamp = load<FrozenSvg[]>("stamp-0.12.0");
const drawStamp: Draw = (_piece, params) => stamp(params as StampParams);

describe("Stamp calls of 0.12.0 unchanged", () => {
  test("Frozen stamp calls from the new module", () => {
    expect(frozenStamp).toHaveLength(8);
    expect(frozenStamp.every(({ piece }) => piece === "stamp")).toBe(true);
    expect(PIECES.stamp).toBe(stamp);
    expect(changedCalls(frozenStamp, drawStamp)).toEqual([]);
  });

  test("A changed stamp is caught", () => {
    // The default rotation one degree more (-11 for -12): only the calls that set no rotate differ.
    const altered: Draw = (_piece, params) => stamp({ rotate: -11, ...params } as StampParams);
    const defaultRotate = frozenStamp.filter(({ params }) => params.rotate === undefined).map(({ piece, params }) => `${piece} ${JSON.stringify(params)}`);
    expect(defaultRotate).toHaveLength(4);
    expect(changedCalls(frozenStamp, altered)).toEqual(defaultRotate);
  });
});

// Change store-node-without-words (SW-248), task 1.2: spec illustration-pieces, "Store node calls of 0.14.1
// unchanged". The fixture was written by scripts/freeze-store-node.ts while src/ and tokens/ equalled 0.14.1
// (d334273), before `text` became optional; its `svg` is the body then the text nodes through toSvg (`svgOf`).
const frozenStore = load<FrozenSvg[]>("store-node-0.14.1");
const drawStore: Draw = (_piece, params) => storeNode(params as StoreNodeParams);

describe("Store node calls of 0.14.1 unchanged", () => {
  test("Frozen store node calls", () => {
    expect(frozenStore).toHaveLength(8);
    expect(frozenStore.every(({ piece }) => piece === "storeNode")).toBe(true);
    expect(changedCalls(frozenStore, drawStore)).toEqual([]);
  });

  test("A changed store node is caught", () => {
    // The default ry drawn as 9 instead of 8: every call that sets no ry differs, the one with ry 15 does not.
    const altered: Draw = (_piece, params) => storeNode({ ry: 9, ...params } as StoreNodeParams);
    const defaultRy = frozenStore.filter(({ params }) => params.ry === undefined).map(({ piece, params }) => `${piece} ${JSON.stringify(params)}`);
    expect(defaultRy).toHaveLength(7);
    expect(changedCalls(frozenStore, altered)).toEqual(defaultRy);
  });
});

// Change flat-eip-icons-and-empty-queue (SW-249), task 1.2: spec illustration-pieces, "Queue node calls of 0.14.1
// unchanged". The fixture was written by scripts/freeze-eip-book-pieces.ts while src/ and tokens/ equalled d26f254,
// where queueNode draws as in 0.14.1, before `text` became optional; its `svg` is the body then the text nodes
// through toSvg (`svgOf`).
const frozenQueue = load<FrozenSvg[]>("queue-node-0.14.1");
const drawQueue: Draw = (_piece, params) => queueNode(params as QueueNodeParams);

describe("Queue node calls of 0.14.1 unchanged", () => {
  test("Frozen queue node calls", () => {
    expect(frozenQueue).toHaveLength(8);
    expect(frozenQueue.every(({ piece }) => piece === "queueNode")).toBe(true);
    expect(changedCalls(frozenQueue, drawQueue)).toEqual([]);
  });

  test("A changed queue node is caught", () => {
    // The default height drawn as 47 instead of 46: every call that sets no height differs, the others do not.
    const altered: Draw = (_piece, params) => queueNode({ height: 47, ...params } as QueueNodeParams);
    const defaultHeight = frozenQueue.filter(({ params }) => params.height === undefined).map(({ piece, params }) => `${piece} ${JSON.stringify(params)}`);
    expect(defaultHeight).toHaveLength(4);
    expect(changedCalls(frozenQueue, altered)).toEqual(defaultHeight);
  });
});

// Spec illustration-pieces, "Type of the pinned calls" (change one-type-family, task 2.3).
describe("Type of the pinned calls", () => {
  const typed = ["pieces-0.2.0", "pieces-0.5.0", "pieces-0.8.0", "message-arrow-0.3.1", "stamp-0.12.0", "store-node-0.14.1", "queue-node-0.14.1"];

  test.each(typed)("No old type in a pinned fixture (%s)", (name) => {
    const fixture = readFileSync(new URL(`../fixtures/${name}.json`, import.meta.url), "utf8");
    expect(fixture).not.toMatch(/Source (Sans 3|Code Pro)|font-weight(": ?|=\\")900/);
    // The stamp's word names no family: it takes the one of the image that holds it.
    if (name !== "stamp-0.12.0") expect(fixture).toContain(tokens.font.sans);
  });
});
