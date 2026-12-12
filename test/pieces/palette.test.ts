// The v2 palette of every piece (spec illustration-pieces, "V2 palette of every
// piece", "State colours that keep a meaning"; task 3.7 of
// identity-v2-type-pieces-cleanup, ADR 0009). Each test title is the spec
// scenario it proves.
//
// Values are compared as hex, not as token paths: a piece that drew a
// decorative colour through another path with the same value would still pass,
// which is what the reader sees.
import { describe, expect, test } from "vitest";
import { BRAND_NOTATION_ICON_NAMES, CATEGORY_ICON_NAMES, EMOTE_KINDS, LINK_ICON_NAMES, STATE_SIGN_KINDS } from "../../src/pieces/index";
import * as P from "../../src/pieces/library";
import type { Drawn, SvgNode } from "../../src/pieces/node";
import { tokens } from "../../tokens/generated/tokens";
import { REQUIRED_ONLY } from "./required-only";

const valuesOf = (tree: object): string[] =>
  Object.values(tree).flatMap((value) => (typeof value === "string" ? [value] : typeof value === "object" && value !== null ? valuesOf(value) : []));

/** The accents: the products' where a spec names one (card 303), the parent's only in the marks (change colour-roles, ADR 0017). */
const ACCENT_ROLES = new Set(["stackledgerAccent", "tenavuAccent", "accent", "accentText"]);
/** A state's text and line colours: allowed where the state's fill is, part by part, never as decoration. */
const STATE_ROLES = ["success", "warning", "blocked", "failure"] as const;
const brandRoles = Object.values(tokens.brand).flatMap((theme) => Object.entries(theme).flatMap(([role, value]) => (ACCENT_ROLES.has(role) || (STATE_ROLES as readonly string[]).includes(role) ? [] : [value])));

/** The v2 palette: brand.* (but the accents and the state roles) and surface.* of both themes, the four neutrals, illustration.*, the cast's eyes. */
const ALLOWED = new Set<string>([
  ...brandRoles,
  ...valuesOf(tokens.surface),
  tokens.color.white,
  tokens.color.ink,
  tokens.color.ring,
  tokens.color.panel,
  ...Object.entries(tokens.illustration).flatMap(([name, value]) => (name === "accent" ? [] : [value])),
  tokens.cast.eyes,
  // The category badge's disc rings (change site-palette-and-category-badges, design.md Decision 2); its fills are brand.light.track*.
  tokens.coverBackground.trackIntegration.ring,
  tokens.coverBackground.trackDelivery.ring,
  tokens.coverBackground.trackAi.ring,
  tokens.coverBackground.trackPersonal.ring,
  "none",
]);
/** "No parent accent outside the marks": the marks, the seven characters and the emote `liked`, until `marks-in-two-forms`. */
const PARENT_ACCENT = new Set<string>([tokens.brand.light.accent, tokens.brand.dark.accent, tokens.illustration.accent]);
const DRAWS_PARENT_ACCENT = new Set(["symbol", "ledgerMark", "linkIcon:brunosouzas", "linkIcon:tenavu", "linkIcon:stackledger", "mira", "visor", "drone", "kiu", "sinal", "balao", "chaves", "emote:liked"]);
/** A product's link icon names its product, so it may draw its accent. */
const PRODUCT_ICON = new Map<string, string>([["linkIcon:tenavu", tokens.brand.light.tenavuAccent], ["linkIcon:stackledger", tokens.brand.light.stackledgerAccent]]);
const STATE = new Set<string>([...valuesOf(tokens.color.state), ...STATE_ROLES.flatMap((role) => [tokens.brand.light[role], tokens.brand.dark[role]])]);
const BLOCKED_LINE = [tokens.brand.light.blocked, tokens.brand.dark.blocked];
const S = tokens.color.state;

/**
 * Where a state colour keeps its meaning ("State colours that keep a meaning"),
 * per call label: the part, where its node sits (child indexes from the
 * drawing's body, then text: `at` the node itself, or `within` its subtree), the
 * attribute and the values it may take. A state value anywhere else in a call,
 * or a part with `at` that the call does not draw in its state colour, is a
 * problem: the allowance is per part, not per piece.
 */
type StatePart = { part: string; attr: "fill" | "stroke"; values: readonly string[] } & ({ at: string } | { within: string });
const EIP_STATES = [S.healthy, S.transitional, S.blocked];
const STATE_PARTS: Record<string, readonly StatePart[]> = {
  checkBadge: [{ part: "disc (done)", at: "0", attr: "fill", values: [S.healthy] }],
  "sheet:tail": [{ part: "tail check (done)", at: "1/1", attr: "fill", values: [S.healthy] }],
  stamp: [{ part: "face (approved)", at: "0/0", attr: "fill", values: [S.healthy] }],
  "serverStack:failing": [{ part: "failing unit's light", at: "5", attr: "fill", values: [S.failure] }],
  // Visor's held sheet (change sdd-scene-pieces): root group, held group, the sheet's marks group, its second mark.
  "visor:sheet": [{ part: "held sheet's tail check (done)", at: "0/0/1/1", attr: "fill", values: [S.healthy] }],
  "visor:sheet:left": [{ part: "held sheet's tail check (done)", at: "0/0/1/1", attr: "fill", values: [S.healthy] }],
  // The supporting cast (change supporting-characters, task 3.7): Balão's held stamp (root, held group, the stamp's
  // turned group, its face), Chaves's held sheet (root, held group, the sheet's marks group, its second mark).
  "balao:stamp": [{ part: "held stamp's face (approved)", at: "0/0/0/0", attr: "fill", values: [S.healthy] }],
  "balao:stamp:left": [{ part: "held stamp's face (approved)", at: "0/0/0/0", attr: "fill", values: [S.healthy] }],
  "chaves:sheet": [{ part: "held sheet's tail check (done)", at: "0/0/1/1", attr: "fill", values: [S.healthy] }],
  "chaves:sheet:left": [{ part: "held sheet's tail check (done)", at: "0/0/1/1", attr: "fill", values: [S.healthy] }],
  "emote:problem": [{ part: "warning sign (failure)", at: "0/5", attr: "fill", values: [S.failure] }],
  "emote:refused": [{ part: "disc (failure)", at: "0/0", attr: "fill", values: [S.failure] }],
  "emote:worked": [{ part: "disc (done)", at: "0/5", attr: "fill", values: [S.healthy] }],
  renewalRing: [{ part: "inner band (renewal due)", at: "1", attr: "stroke", values: [S.blocked] }],
  licenceMark: [{ part: "face (owned)", at: "0", attr: "fill", values: [S.healthy] }],
  // A dead letter is blocked, and an arrow of a failure or fail-fast path is painted whole: its line, then its head.
  "brandNotationIcon:deadLetterChannel": [{ part: "dead letter (blocked)", within: "0", attr: "fill", values: BLOCKED_LINE }, { part: "dead letter (blocked)", within: "0", attr: "stroke", values: BLOCKED_LINE }],
  "messageArrow:failFast": [{ part: "line (blocked)", at: "0", attr: "stroke", values: BLOCKED_LINE }, { part: "head (blocked)", at: "1", attr: "fill", values: BLOCKED_LINE }, { part: "head's outline (blocked)", at: "1", attr: "stroke", values: BLOCKED_LINE }],
  "messageArrow:failure": [{ part: "line (failure)", at: "0", attr: "stroke", values: [S.failure] }, { part: "head (failure)", at: "1", attr: "fill", values: [S.failure] }, { part: "head's outline (failure)", at: "1", attr: "stroke", values: [S.failure] }],
  // The published EIP notation ("Icon colours"), alone or on a name tag: anywhere in the icon.
  eipIcon: [{ part: "icon", within: "0", attr: "fill", values: EIP_STATES }, { part: "icon's signal line", within: "0", attr: "stroke", values: [S.healthy] }],
  nameTag: [{ part: "icon", within: "1/2", attr: "fill", values: EIP_STATES }, { part: "icon's signal line", within: "1/2", attr: "stroke", values: [S.healthy] }],
};

const nodesOf = (nodes: readonly (SvgNode | string)[]): SvgNode[] => nodes.flatMap((node) => (typeof node === "string" ? [] : [node, ...nodesOf(node.children)]));

type StateUse = { at: string; attr: "fill" | "stroke"; value: string };
/** Every state value a drawing uses, with where its node sits. */
const stateUses = (drawn: Drawn): StateUse[] => {
  const uses: StateUse[] = [];
  const visit = (nodes: readonly (SvgNode | string)[], prefix: string) =>
    nodes.forEach((node, index) => {
      if (typeof node === "string") return;
      const at = prefix === "" ? String(index) : `${prefix}/${index}`;
      for (const attr of ["fill", "stroke"] as const) {
        const value = String(node.attrs[attr]);
        if (STATE.has(value)) uses.push({ at, attr, value });
      }
      visit(node.children, at);
    });
  visit([...drawn.body, ...drawn.text], "");
  return uses;
};
const inPart = (use: StateUse, part: StatePart): boolean =>
  use.attr === part.attr && part.values.includes(use.value) && ("at" in part ? use.at === part.at : use.at.startsWith(`${part.within}/`));

/** Every fill and stroke of a drawing outside the palette or outside its state parts, as "<label>: <value>[ at <node>]". */
const paletteProblems = (label: string, drawn: Drawn): string[] => {
  const problems = new Set<string>();
  for (const node of nodesOf([...drawn.body, ...drawn.text])) {
    for (const attr of ["fill", "stroke"]) {
      const value = node.attrs[attr];
      if (value === undefined || ALLOWED.has(String(value)) || STATE.has(String(value))) continue;
      if (PARENT_ACCENT.has(String(value)) && (DRAWS_PARENT_ACCENT.has(label) || DRAWS_PARENT_ACCENT.has(label.split(":")[0]))) continue;
      if (PRODUCT_ICON.get(label) === value) continue;
      problems.add(`${label}: ${value}`);
    }
  }
  const parts = STATE_PARTS[label] ?? [];
  const uses = stateUses(drawn);
  for (const use of uses) if (!parts.some((part) => inPart(use, part))) problems.add(`${label}: ${use.value} at ${use.at} ${use.attr}`);
  for (const part of parts) if ("at" in part && uses.filter((use) => inPart(use, part)).length !== 1) problems.add(`${label}: ${part.part} not drawn once in its state colour`);
  return [...problems];
};

// The required colour parameters get ink, so the check sees the piece's own colours.
const INK = "color.ink";
const COLOURED: Partial<Record<P.PieceName, Record<string, unknown>>> = {
  rail: { nodes: [INK] },
  lineBadge: { fill: INK },
  pipe: { fill: INK },
  zone: { fill: INK },
  phaseBand: { fill: INK },
};
const draw = (name: P.PieceName, params: Record<string, unknown>): Drawn => (P.PIECES[name] as unknown as (p: Record<string, unknown>) => Drawn)(params);
const takesSurface = (name: P.PieceName) => Object.hasOwn((P.PIECES[name] as unknown as { schema: object }).schema, "surface");

const HELD_WITH_CHECK = { width: 150, height: 160, rows: [{ lead: "question", bar: 40, tail: "check" }], label: "proposal.md" };

// The calls that draw the state parts the required-only calls leave out.
const STATE_CALLS: Partial<Record<P.PieceName, { label: string; params: Record<string, unknown> }[]>> = {
  // A question row with a tail check (its tail rect is the second mark, 1/1), then a checked row without one.
  sheet: [{ label: "sheet:tail", params: { rows: [{ lead: "question", bar: 40, tail: "check" }, { lead: "checked", bar: 40 }] } }],
  serverStack: [{ label: "serverStack:failing", params: { units: 3, failing: 1 } }],
  // A store with words: its required-only call draws none since text became optional (change store-node-without-words, task 2.2).
  storeNode: [{ label: "storeNode:words", params: { text: ["a"] } }],
  // A queue with words, for the same reason (change flat-eip-icons-and-empty-queue, task 2.4).
  queueNode: [{ label: "queueNode:words", params: { text: ["a"] } }],
  // Visor holding a sheet with a question row and a tail check, facing right and left (change sdd-scene-pieces, task 5.4).
  visor: [
    { label: "visor:sheet", params: { holdsSheet: HELD_WITH_CHECK } },
    { label: "visor:sheet:left", params: { holdsSheet: HELD_WITH_CHECK, facing: "left" } },
  ],
  messageArrow: ["reply", "failure", "failFast"].map((kind) => ({ label: `messageArrow:${kind}`, params: { kind } })),
  brandNotationIcon: BRAND_NOTATION_ICON_NAMES.map((name) => ({ label: `brandNotationIcon:${name}`, params: { name } })),
  // Every action of the supporting cast, facing right and left (change supporting-characters, task 3.7).
  balao: [
    { label: "balao:speaks", params: { speaks: true } },
    { label: "balao:speaks:left", params: { speaks: true, facing: "left" } },
    { label: "balao:stamp", params: { holdsStamp: { word: "GO" } } },
    { label: "balao:stamp:left", params: { holdsStamp: { word: "GO" }, facing: "left" } },
  ],
  chaves: [
    { label: "chaves:types", params: { types: true } },
    { label: "chaves:types:left", params: { types: true, facing: "left" } },
    { label: "chaves:points", params: { points: true } },
    { label: "chaves:points:left", params: { points: true, facing: "left" } },
    { label: "chaves:sheet", params: { holdsSheet: HELD_WITH_CHECK } },
    { label: "chaves:sheet:left", params: { holdsSheet: HELD_WITH_CHECK, facing: "left" } },
  ],
};

/** Each piece's required-only call (and its STATE_CALLS), on both surfaces when it takes one, and every emote kind. */
const calls = (): { label: string; drawn: Drawn }[] =>
  P.PIECE_NAMES.flatMap((name) => {
    const base = { ...REQUIRED_ONLY[name], ...COLOURED[name] };
    const variants =
      name === "emote"
        ? EMOTE_KINDS.map((kind) => ({ label: `emote:${kind}`, params: { ...base, kind } }))
        : name === "categoryIcon"
          ? CATEGORY_ICON_NAMES.map((category) => ({ label: `categoryIcon:${category}`, params: { ...base, category } }))
          : name === "stateSign"
            ? STATE_SIGN_KINDS.map((kind) => ({ label: `stateSign:${kind}`, params: { ...base, kind } }))
            : name === "linkIcon"
              ? LINK_ICON_NAMES.map((icon) => ({ label: `linkIcon:${icon}`, params: { ...base, icon } }))
              : [{ label: name, params: base }, ...(STATE_CALLS[name] ?? []).map(({ label, params }) => ({ label, params: { ...base, ...params } }))];
    const surfaces = takesSurface(name) ? (["light", "dark"] as const) : [undefined];
    return variants.flatMap(({ label, params }) => surfaces.map((surface) => ({ label, drawn: draw(name, surface === undefined ? params : { ...params, surface }) })));
  });

describe("V2 palette of every piece", () => {
  test("Every piece in the v2 palette", () => {
    const all = calls();
    expect(new Set(all.map((call) => call.label.split(":")[0]))).toEqual(new Set(P.PIECE_NAMES));
    expect(all.flatMap(({ label, drawn }) => paletteProblems(label, drawn))).toEqual([]);
  });

  test("Dark card on a piece without a surface", () => {
    expect(takesSurface("codePanel")).toBe(false);
    const lines: P.CodeLine[] = (["healthy", "caller", "white", "backend"] as const).map((color) => ({ indent: 0, w: 40, color }));
    const drawn = P.codePanel({ x: 0, y: 0, width: 200, height: 200, lines: [...lines, { indent: 0, w: 40, color: "healthy", tall: true }] });
    expect(paletteProblems("codePanel", drawn)).toEqual([]);
    const seen = new Set(nodesOf(drawn.body).map((node) => node.attrs.fill));
    for (const value of [tokens.brand.dark.cardBg, tokens.brand.dark.textMuted, tokens.brand.dark.text]) expect(seen.has(value), value).toBe(true);
  });

  test("A decorative state colour is caught", () => {
    const gear = P.gear({ cx: 0, cy: 0 });
    const painted: Drawn = { ...gear, body: [{ ...gear.body[0], attrs: { ...gear.body[0].attrs, fill: S.transitional } }, ...gear.body.slice(1)] };
    expect(paletteProblems("gear", painted)).toEqual(["gear: #FFD25A at 0 fill"]);
    // Per part, not per piece: a listed piece's state value on another of its parts is caught too.
    const badge = P.checkBadge({ cx: 0, cy: 0 });
    const tick = badge.body.findIndex((node, index) => index > 0 && typeof node !== "string");
    const moved: Drawn = { ...badge, body: badge.body.map((node, index) => (index === tick && typeof node !== "string" ? { ...node, attrs: { ...node.attrs, stroke: S.healthy } } : node)) };
    expect(paletteProblems("checkBadge", moved)).toEqual([`checkBadge: #3DDC84 at ${tick} stroke`]);
    // A state's text colour is no decoration either (code review round 1 of colour-roles).
    const robot = P.robot({ cx: 0, top: 0 });
    const tip = robot.body.findIndex((node) => node.tag === "circle");
    for (const value of STATE_ROLES.flatMap((role) => [tokens.brand.light[role], tokens.brand.dark[role]])) {
      const lit: Drawn = { ...robot, body: robot.body.map((node, index) => (index === tip ? { ...node, attrs: { ...node.attrs, fill: value } } : node)) };
      expect(paletteProblems("robot", lit)).toEqual([`robot: ${value} at ${tip} fill`]);
    }
  });
  // Change site-palette-and-category-badges, task 2.2.
  test("Only the default track rings", () => {
    const rose = tokens.coverBackground.personalRose.ring;
    expect(rose).toBe("#E0ABC0");
    const pill = P.pill({ x: 0, y: 0, text: "a" });
    const roseFill = (nodes: readonly (SvgNode | string)[]): (SvgNode | string)[] =>
      nodes.map((node) => (typeof node === "string" ? node : { ...node, attrs: node.attrs.fill === undefined || node.attrs.fill === "none" ? node.attrs : { ...node.attrs, fill: rose }, children: roseFill(node.children) }));
    expect(paletteProblems("pill", { body: roseFill(pill.body) as SvgNode[], text: pill.text })).toContain(`pill: ${rose}`);
    for (const category of CATEGORY_ICON_NAMES) expect(paletteProblems(`categoryIcon:${category}`, P.categoryIcon({ category, x: 0, y: 0 }))).toEqual([]);
  });

  // Change stackledger-product-layer (card 303), task 2.5.
  test("The product accent is caught", () => {
    expect([tokens.brand.light.stackledgerAccent, tokens.brand.dark.stackledgerAccent]).toEqual(["#3B5BDB", "#7D8CFF"]);
    const pill = P.pill({ x: 0, y: 0, text: "a" });
    // Both themes' accents are refused: the light one is the scenario, the dark one keeps the exclusion whole.
    for (const accent of [tokens.brand.light.stackledgerAccent, tokens.brand.dark.stackledgerAccent, tokens.brand.light.tenavuAccent, tokens.brand.dark.tenavuAccent]) {
      const accentFill = (nodes: readonly (SvgNode | string)[]): (SvgNode | string)[] =>
        nodes.map((node) => (typeof node === "string" ? node : { ...node, attrs: node.attrs.fill === undefined || node.attrs.fill === "none" ? node.attrs : { ...node.attrs, fill: accent }, children: accentFill(node.children) }));
      expect(paletteProblems("pill", { body: accentFill(pill.body) as SvgNode[], text: pill.text })).toContain(`pill: ${accent}`);
    }
  });
  // Change colour-roles, task 2.5 ("No parent accent outside the marks").
  test("The accent is caught", () => {
    const repaint = (drawn: Drawn, from: string, to: string): Drawn => {
      const walk = (nodes: readonly (SvgNode | string)[]): (SvgNode | string)[] => nodes.map((node) => (typeof node === "string" ? node : { ...node, attrs: node.attrs.fill === from ? { ...node.attrs, fill: to } : node.attrs, children: walk(node.children) }));
      return { ...drawn, body: walk(drawn.body) as SvgNode[] };
    };
    const robot = P.robot({ cx: 0, top: 0 });
    const tip: Drawn = { ...robot, body: robot.body.map((node) => (node.tag === "circle" ? { ...node, attrs: { ...node.attrs, fill: "#E04E17" } } : node)) };
    expect(paletteProblems("robot", robot)).toEqual([]);
    expect(paletteProblems("robot", tip)).toEqual(["robot: #E04E17"]);
    const panel = P.codePanel({ x: 0, y: 0, width: 200, height: 200, lines: [{ indent: 0, w: 40, color: "white" }] });
    expect(paletteProblems("codePanel", repaint(panel, tokens.brand.dark.text, "#FF7A45"))).toEqual(["codePanel: #FF7A45"]);
    for (const surface of ["light", "dark"] as const) expect(paletteProblems("symbol", P.symbol({ x: 0, y: 0, surface }))).toEqual([]);
  });
});

describe("State colours that keep a meaning", () => {
  test("State colours where they mean a state", () => {
    expect(P.checkBadge({ cx: 0, cy: 0 }).body[0].attrs.fill).toBe("#3DDC84");
    expect(nodesOf(P.stamp({ cx: 0, cy: 0, word: "GO" }).body).find((node) => node.tag === "circle")!.attrs.fill).toBe("#3DDC84");
    expect(P.licenceMark({ cx: 0, cy: 0 }).body[0].attrs.fill).toBe("#3DDC84");
    expect(P.renewalRing({ cx: 0, cy: 0, r: 18 }).body.at(-1)!.attrs.stroke).toBe("#FF8A3D");
  });

  // Change sdd-scene-pieces (AB#333), task 5.4.
  test("A held sheet's check", () => {
    const states = (drawn: Drawn) => nodesOf(drawn.body).filter((node) => STATE.has(String(node.attrs.fill)) || STATE.has(String(node.attrs.stroke)));
    const answered = states(P.visor({ x: 0, y: 0, holdsSheet: { width: 150, height: 120, rows: [{ lead: "question", bar: 40, tail: "check" }] } }));
    expect(answered).toHaveLength(1);
    expect(answered[0]).toMatchObject({ tag: "rect", attrs: { width: 22, height: 22, fill: "#3DDC84" } });
    expect(states(P.visor({ x: 0, y: 0, holdsSheet: { width: 150, height: 120, rows: [{ lead: "question", bar: 40 }] } }))).toEqual([]);
  });

  // Change supporting-characters (AB#337), task 3.7.
  test("The supporting cast's state colours", () => {
    const states = (drawn: Drawn) => nodesOf([...drawn.body, ...drawn.text]).filter((node) => STATE.has(String(node.attrs.fill)) || STATE.has(String(node.attrs.stroke)));
    const stamped = states(P.balao({ x: 0, y: 0, holdsStamp: { word: "GO" } }));
    expect(stamped).toHaveLength(1);
    expect(stamped[0]).toMatchObject({ tag: "circle", attrs: { r: 24, fill: "#3DDC84" } });
    expect(states(P.balao({ x: 0, y: 0 }))).toEqual([]);
    const answered = states(P.chaves({ x: 0, y: 0, holdsSheet: { width: 150, height: 120, rows: [{ lead: "question", bar: 40, tail: "check" }] } }));
    expect(answered).toHaveLength(1);
    expect(answered[0]).toMatchObject({ tag: "rect", attrs: { width: 22, height: 22, fill: "#3DDC84" } });
    expect(states(P.chaves({ x: 0, y: 0, holdsSheet: { width: 150, height: 120, rows: [{ lead: "question", bar: 40 }] } }))).toEqual([]);
  });

  test("Failing light only when failing", () => {
    const states = (drawn: Drawn) => nodesOf(drawn.body).filter((node) => STATE.has(String(node.attrs.fill)) || STATE.has(String(node.attrs.stroke)));
    expect(states(P.serverStack({ x: 0, y: 0, units: 3 }))).toEqual([]);
    const failing = P.serverStack({ x: 0, y: 0, units: 3, failing: 1 });
    const lit = states(failing);
    expect(lit).toHaveLength(1);
    expect(lit[0]).toMatchObject({ tag: "circle", attrs: { cy: 70, fill: "#E04848" } });
  });
});
