// The site's category badge (change site-palette-and-category-badges, design.md
// Decision 2; owner's choice Q7 of card 302): a disc in the default tone of a
// track family, ringed in that tone's cover ring, with a glyph on it, in a
// 42 x 42 box before `scale`. Integration, delivery and AI take a brand
// notation glyph. Personal tools keeps its own (a wrench crossing a
// screwdriver, a ring for the bolt), ported from
// `~/.hermes/cache/scratch/ab267/phase4.py`'s `cat_icon()`. The disc and those
// four glyphs are the approved preview
// (`~/.hermes/cache/scratch/ab302/cat/cat.mjs`, 168 x 168) at a quarter. The
// projects page's MuleSoft and Contributions draw their own glyphs (change
// project-category-and-recipient-list-icons).
import { brandNotationIcon, type BrandNotationIconName } from "./brand-notation-icons.ts";
import { drawn, el, g, type Drawn, type SvgNode } from "./node.ts";
import { colour, num, pos, type Schema } from "./params.ts";
import { definePiece } from "./piece.ts";

export const CATEGORY_ICON_NAMES = ["integration", "delivery", "aiEngineering", "personalTools", "mulesoft", "contributions"] as const;
export type CategoryIconName = (typeof CATEGORY_ICON_NAMES)[number];

/** The badge's box before `scale` (spec cover-cli, "Icon output"). */
export const CATEGORY_ICON_SIZE = 42;

const TRACK: Record<CategoryIconName, string> = {
  integration: "trackIntegration",
  delivery: "trackDelivery",
  aiEngineering: "trackAi",
  personalTools: "trackPersonal",
  // The projects page's own categories repeat two track tones; the glyph tells them apart.
  mulesoft: "trackIntegration",
  contributions: "trackDelivery",
};
const GLYPH: Record<"integration" | "delivery" | "aiEngineering", BrandNotationIconName> = {
  integration: "pointToPointChannel",
  delivery: "gateToProduction",
  aiEngineering: "contextWindow",
};
const KEBAB: Record<CategoryIconName, string> = { integration: "integration", delivery: "delivery", aiEngineering: "ai-engineering", personalTools: "personal-tools", mulesoft: "mulesoft", contributions: "contributions" };

export type CategoryIconParams = { category: CategoryIconName; x: number; y: number; scale?: number };

/** Personal tools' own glyph, in its 48 x 48 box, at 9, 9 and scale 0.5 like a notation glyph. */
const personalToolsGlyph = (): SvgNode =>
  g(
    { transform: "translate(9 9) scale(0.5)", stroke: "none" },
    el("path", { d: "M12 36 L28 20 M24 12 L36 24", stroke: colour("brand.light.text"), "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" }),
    el("circle", { cx: 16, cy: 32, r: 6, fill: "none", stroke: colour("brand.light.text"), "stroke-width": 3.5 }),
  );

const line = (d: string, width: number): SvgNode =>
  el("path", { d, stroke: colour("brand.light.text"), "stroke-width": width, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" });
const dot = (cx: number, cy: number, r: number): SvgNode => el("circle", { cx, cy, r, fill: colour("brand.light.text") });
const ring = (cx: number, cy: number): SvgNode => el("circle", { cx, cy, r: 5, fill: colour("brand.light.bg"), stroke: colour("brand.light.text"), "stroke-width": 3.5 });
const ownGlyph = (...shapes: SvgNode[]): SvgNode => g({ transform: "translate(9 9) scale(0.5)", stroke: "none" }, ...shapes);

/** The glyphs that are not brand notation, in the same 48 x 48 box: tools, systems joined by an API, a pull request. */
const OWN_GLYPH: Record<"personalTools" | "mulesoft" | "contributions", () => SvgNode> = {
  personalTools: personalToolsGlyph,
  mulesoft: () => ownGlyph(line("M8 12 L24 24 L8 36 M24 24 H40", 4), dot(8, 12, 5), dot(8, 36, 5), dot(24, 24, 7), ring(41, 24)),
  contributions: () => ownGlyph(line("M14 14 V34", 4), line("M34 18 C34 30 14 24 14 34", 3.5), ring(14, 10), ring(14, 38), dot(34, 13, 6)),
};

const drawCategoryIcon = (p: CategoryIconParams): Drawn => {
  const track = TRACK[p.category];
  const disc = el("circle", { cx: 21, cy: 21, r: 19.5, fill: colour(`coverBackground.${track}.fill`), stroke: colour(`coverBackground.${track}.ring`), "stroke-width": 1 });
  const glyph = p.category === "integration" || p.category === "delivery" || p.category === "aiEngineering"
    ? brandNotationIcon({ name: GLYPH[p.category], x: 9, y: 9, scale: 0.5, surface: "light" }).body[0]!
    : OWN_GLYPH[p.category]();
  return drawn([g({ "data-piece": `category-icon-${KEBAB[p.category]}`, transform: `translate(${p.x} ${p.y}) scale(${p.scale ?? 1})` }, disc, glyph)]);
};

/** One of the site's category badges: the glyph on a disc in its track's default tone, a 42×42 box before `scale`. */
export const categoryIcon = definePiece<CategoryIconParams>(
  "categoryIcon",
  { category: { kind: "enum", required: true, values: CATEGORY_ICON_NAMES }, x: pos(), y: pos(), scale: num({ min: 0.25, max: 8 }) } satisfies Schema,
  drawCategoryIcon,
);
