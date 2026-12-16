// Unit tests of the surface, map and site tokens (spec design-tokens, change
// metro-and-diagram-pieces, tasks 1.1 and 1.2; change
// stackledger-map-and-link-pieces, task 1.1; change bend-radius-and-current-colour,
// task 1.1; change stackledger-product-layer, tasks 1.1-1.4). Each test title is the spec
// scenario it proves.
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { buildFromText, formatProblem } from "../../scripts/tokens";
import { tokens } from "../../tokens/generated/tokens";
import generatedJson from "../../tokens/generated/tokens.json";
import { remove, set, sourceWith, token, type Source } from "./fixtures";

const problemsOf = (source: Source): string[] => {
  const result = buildFromText(JSON.stringify(source));
  return result.ok ? [] : result.problems.map(formatProblem);
};
const json = generatedJson as unknown as Record<string, Record<string, Record<string, unknown>>>;
// A third surface with the thirteen tokens of a valid one (change backdrop-tokens).
const SEPIA: Source = {
  ...Object.fromEntries(["background", "text", "muted", "grid", "panel", "shadow", "rim", "backdropWater", "backdropWaterEdge", "backdropPark", "backdropCredit"].map((key) => [key, token("#FFFFFF", "color")])),
  rimWidth: token(0, "dimension"),
  zoneOpacity: token(0.12, "opacity"),
};

describe("Surface tokens", () => {
  test("Surface entry without its shadow", () => {
    expect(problemsOf(sourceWith(remove("surface.dark.shadow")))).toEqual(["surface.dark.shadow: missing required token (type color)"]);
  });

  test("Surface entry without its zone opacity", () => {
    expect(problemsOf(sourceWith(remove("surface.light.zoneOpacity")))).toEqual(["surface.light.zoneOpacity: missing required token (type opacity)"]);
  });

  test("Surface entry without its backdrop water", () => {
    expect(problemsOf(sourceWith(remove("surface.dark.backdropWater")))).toEqual(["surface.dark.backdropWater: missing required token (type color)"]);
  });

  test("Extra surface", () => {
    const problems = problemsOf(sourceWith(set("surface.sepia", SEPIA)));
    expect(Object.keys(SEPIA)).toHaveLength(13);
    expect(problems).toEqual([expect.stringMatching(/^surface\.sepia: unexpected surface \(expected light and dark\)/)]);
  });

  test("Measured surfaces", () => {
    expect(json.surface.light).toEqual({ background: "#F6F3EC", text: "#121212", muted: "#5C5852", grid: "#EDE8DE", panel: "#FFFFFF", shadow: "#121212", rim: "#F6F3EC", rimWidth: 0, zoneOpacity: 0.12, backdropWater: "#C7DAEA", backdropWaterEdge: "#A9C4DA", backdropPark: "#D6E4CF", backdropCredit: "#5C5852" });
    expect(json.surface.dark).toEqual({ background: "#121110", text: "#F1EEE8", muted: "#ADA79D", grid: "#3B3834", panel: "#1D1C1A", shadow: "#121110", rim: "#F1EEE8", rimWidth: 0, zoneOpacity: 0.22, backdropWater: "#1C2733", backdropWaterEdge: "#2A3846", backdropPark: "#1A241D", backdropCredit: "#ADA79D" });
  });

  test("Backdrop tokens in the CSS", () => {
    const css = readFileSync(new URL("../../tokens/generated/tokens.css", import.meta.url), "utf8");
    expect(css).toContain("  --ds-surface-light-backdrop-water: #C7DAEA;\n");
    expect(css).toContain("  --ds-surface-dark-backdrop-credit: #ADA79D;\n");
  });
});

describe("Map tokens", () => {
  test("Map token with the wrong type", () => {
    expect(problemsOf(sourceWith(set("map.lineWidth", token(12, "number"))))).toEqual([expect.stringMatching(/^map\.lineWidth: expected type dimension, found number/)]);
    expect(problemsOf(sourceWith(set("map.bendRadius", token(32, "number"))))).toEqual([expect.stringMatching(/^map\.bendRadius: expected type dimension, found number/)]);
    expect(problemsOf(sourceWith(set("map.zoneTitleTint", token(0.6, "dimension"))))).toEqual([expect.stringMatching(/^map\.zoneTitleTint: expected type number, found dimension/)]);
  });

  test("Missing bend radius", () => {
    expect(problemsOf(sourceWith(remove("map.bendRadius")))).toEqual(["map.bendRadius: missing required token (type dimension)"]);
  });

  test("Described bend radius", () => {
    const source = JSON.parse(readFileSync(new URL("../../tokens/source.json", import.meta.url), "utf8")) as Record<string, Record<string, Record<string, unknown>>>;
    expect(source.map.bendRadius).toEqual({ $value: 32, $type: "dimension", $description: "Radius of a bundle's centre line at a 45° or 90° bend, in map units (stackledger round-bends, AB#166)." });
    expect(json.map.bendRadius).toBe(32);
  });

  test("Measured map values", () => {
    expect(tokens.map).toEqual({
      outline: 3, shadow: 0, lineWidth: 12, casing: 6, badgeHeight: 20, badgeTextSize: 12, countHeight: 16, countTextSize: 11,
      stopRadius: 12, interchangeExtra: 2, nodeHeight: 46, nodeRadius: 10, edgeWidth: 2.5, labelSize: 13,
      ringWidth: 3, haloWidth: 1.5, licenceSize: 10, zonePadding: 32, bendRadius: 32, zoneTitleTint: 0.6,
    });
    const css = readFileSync(new URL("../../tokens/generated/tokens.css", import.meta.url), "utf8");
    expect(json.map.bendRadius).toBe(32);
    expect(json.map.shadow).toBe(0);
    expect(css).toContain("--ds-map-shadow: 0px;");
    expect(css).toContain("--ds-map-line-width: 12px;");
    expect(css).toContain("--ds-map-halo-width: 1.5px;");
    expect(css).toContain("--ds-map-bend-radius: 32px;");
    expect(css).toContain("--ds-map-zone-title-tint: 0.6;");
    expect(Object.keys(tokens.map)).toHaveLength(20);
  });
});

describe("Site palette tokens", () => {
  test("Site palette entry missing", () => {
    expect(problemsOf(sourceWith(remove("site.dark.textLight")))).toEqual(["site.dark.textLight: missing required token (type color)"]);
    expect(problemsOf(sourceWith(remove("site.light.link")))).toEqual(["site.light.link: missing required token (type color)"]);
    expect(problemsOf(sourceWith(set("site.dark.accent", token("#9DA8FF", "color"))))).toEqual([expect.stringMatching(/^site\.dark\.accent: unexpected token in site/)]);
  });

  test("Measured site palette", () => {
    expect(json.site.light).toEqual({ primary: "#121212", body: "#F6F3EC", border: "#D7D1C5", light: "#FFFFFF", dark: "#121212", text: "#121212", textDark: "#121212", textLight: "#5C5852", link: "#121212" });
    expect(json.site.dark).toEqual({ primary: "#F1EEE8", body: "#121110", border: "#3B3834", light: "#1D1C1A", dark: "#F1EEE8", text: "#F1EEE8", textDark: "#F1EEE8", textLight: "#ADA79D", link: "#F1EEE8" });
    expect(json.site.font).toEqual({
      primary: "'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif",
      secondary: "'IBM Plex Serif', Georgia, 'Times New Roman', serif",
      mono: "'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
    });
    expect(json.site.fontSize).toEqual({ base: 16, baseSmall: 12.8 });
    expect(json.site.heading).toEqual({ h1: 2.985984, h2: 2.48832, h3: 2.0736, h4: 1.728, h5: 1.44, h6: 1.2, h1Small: 2.6873856, h2Small: 2.239488, h3Small: 1.86624, h4Small: 1.5552, h5Small: 1.296, h6Small: 1.08 });
    const css = readFileSync(new URL("../../tokens/generated/tokens.css", import.meta.url), "utf8");
    expect(css).toContain("--ds-site-light-link: #121212;");
    expect(css).toContain("--ds-site-font-primary: 'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;");
    expect(css).toContain("--ds-site-font-mono: 'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace;");
  });
});

// Requirement "Site spacing and grid tokens" (change page-tokens-and-dark-ground, tasks 1.1 and 1.2).
describe("Site spacing and grid tokens", () => {
  test("Measured spacing and grid", () => {
    expect(json.site.space).toEqual({ xxs: 4, xs: 8, sm: 12, md: 16, lg: 24, xl: 32, xxl: 48, xxxl: 64 });
    expect(json.site.grid).toEqual({ container: 1320, gutter: 24, margin: 16 });
    const css = readFileSync(new URL("../../tokens/generated/tokens.css", import.meta.url), "utf8");
    for (const line of ["--ds-site-space-xxs: 4px;", "--ds-site-space-xxxl: 64px;", "--ds-site-grid-container: 1320px;", "--ds-site-grid-margin: 16px;"]) expect(css).toContain(line);
  });

  test("Spacing step missing, extra or mistyped", () => {
    expect(problemsOf(sourceWith(remove("site.space.md")))).toEqual(["site.space.md: missing required token (type dimension)"]);
    expect(problemsOf(sourceWith(set("site.space.huge", token(96, "dimension"))))).toEqual([expect.stringMatching(/^site\.space\.huge: unexpected token in site/)]);
    expect(problemsOf(sourceWith(set("site.grid.gutter", token(24, "number"))))).toEqual([expect.stringMatching(/^site\.grid\.gutter: expected type dimension, found number/)]);
  });
});

// Requirement "Brand colour roles" (change stackledger-product-layer, task 1.1),
// beside the site CSS lines it sits next to in tokens.css.
describe("Brand colour roles", () => {
  test("Product accent in the CSS", () => {
    const css = readFileSync(new URL("../../tokens/generated/tokens.css", import.meta.url), "utf8");
    expect(css).toContain("  --ds-brand-light-stackledger-accent: #0019A8;\n");
    expect(css).toContain("  --ds-brand-dark-stackledger-accent: #5B7BFF;\n");
    expect(css).toContain("  --ds-brand-dark-tenavu-accent: #55C2C9;\n");
    expect(css).toContain("  --ds-brand-light-tenavu-accent: #0B6E75;\n");
  });
});

// The brand role each site colour stands for (design.md Decision 1, change site-palette-and-category-badges).
const SITE_ROLES = { primary: "text", body: "bg", border: "border", light: "cardBg", dark: "text", text: "text", textDark: "text", textLight: "textMuted", link: "text" } as const;
type SourceTree = Record<string, Record<string, Record<string, { $value?: unknown }>>>;
/** A colour of the source; a missing or non-hex value throws, so no check skips a pair silently. */
const valueAt = (source: SourceTree, group: string, theme: string, name: string): string => {
  const value = source[group]?.[theme]?.[name]?.$value;
  if (typeof value !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(value)) throw new Error(`${group}.${theme}.${name}: expected a #RRGGBB colour, found ${JSON.stringify(value)}`);
  return value.toUpperCase();
};
const repoSource = (): SourceTree => JSON.parse(readFileSync(new URL("../../tokens/source.json", import.meta.url), "utf8")) as SourceTree;

/** Every site colour that differs from its brand role, as `<site path> ≠ <brand path>` (requirement "Site colours are brand roles"). */
const siteRoleMismatches = (source: SourceTree): string[] =>
  ["light", "dark"].flatMap((theme) =>
    Object.entries(SITE_ROLES)
      .filter(([site, role]) => valueAt(source, "site", theme, site) !== valueAt(source, "brand", theme, role))
      .map(([site, role]) => `site.${theme}.${site} ≠ brand.${theme}.${role}`),
  );

const luminance = (hex: string): number => {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(1) + 0.0722 * channel(2);
};
const contrast = (a: string, b: string): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Every text, textLight or link pair on body or light under `floor`, compared unrounded, reported rounded (requirement "Site palette contrast"). */
const siteContrastBelow = (source: SourceTree, floor: number): string[] =>
  ["light", "dark"].flatMap((theme) =>
    ["text", "textLight", "link"].flatMap((fg) =>
      ["body", "light"].flatMap((bg) => {
        const ratio = contrast(valueAt(source, "site", theme, fg), valueAt(source, "site", theme, bg));
        return ratio < floor ? [`site.${theme}.${fg} on site.${theme}.${bg} at ${ratio.toFixed(2)}`] : [];
      }),
    ),
  );

/**
 * Every pair of stackledger's product accent on `site.<theme>.body` or
 * `site.<theme>.light` under `floor`, compared unrounded, reported with two
 * decimals (requirement "Product accent contrast", change
 * stackledger-product-layer, task 1.2). A missing or non-hex value throws
 * through `valueAt`, so no pair is skipped.
 */
const productAccentContrastBelow = (source: SourceTree, floor: number): string[] =>
  ["light", "dark"].flatMap((theme) =>
    ["body", "light"].flatMap((bg) => {
      return ["stackledgerAccent", "tenavuAccent"].flatMap((accent) => {
        const ratio = contrast(valueAt(source, "brand", theme, accent), valueAt(source, "site", theme, bg));
        return ratio < floor ? [`brand.${theme}.${accent} on site.${theme}.${bg} at ${ratio.toFixed(2)}`] : [];
      });
    }),
  );

/**
 * Every state's text colour on `brand.<theme>.bg` or `cardBg`, and every ink on a state's fill, under `floor`, compared
 * unrounded, reported with two decimals (requirement "State colour contrast", change colour-roles, task 1.1).
 */
const stateContrastBelow = (source: SourceTree, floor: number): string[] => {
  const below = (what: string, a: string, b: string): string[] => (contrast(a, b) < floor ? [`${what} at ${contrast(a, b).toFixed(2)}`] : []);
  return [
    ...["light", "dark"].flatMap((theme) =>
      ["success", "warning", "blocked", "failure"].flatMap((role) =>
        ["bg", "cardBg"].flatMap((bg) => below(`brand.${theme}.${role} on brand.${theme}.${bg}`, valueAt(source, "brand", theme, role), valueAt(source, "brand", theme, bg))),
      ),
    ),
    ...["healthy", "transitional", "blocked", "failure"].flatMap((state) => below(`color.ink on color.state.${state}`, tokens.color.ink, valueAt(source, "color", "state", state))),
  ];
};

/**
 * Every backdrop credit that differs from the muted text role, as
 * `<surface path> ≠ <brand path>` (requirement "Backdrop credit is the muted
 * text role", change stackledger-product-layer, task 1.4): the credit keeps the
 * contrast of `textMuted` on the background.
 */
const backdropCreditMismatches = (source: SourceTree): string[] =>
  ["light", "dark"]
    .filter((theme) => valueAt(source, "surface", theme, "backdropCredit") !== valueAt(source, "brand", theme, "textMuted"))
    .map((theme) => `surface.${theme}.backdropCredit ≠ brand.${theme}.textMuted`);

describe("Site colours are brand roles", () => {
  test("Every site colour matches its role", () => {
    expect(Object.keys(SITE_ROLES)).toHaveLength(9);
    expect(siteRoleMismatches(repoSource())).toEqual([]);
  });

  test("A missing site colour is not skipped", () => {
    const source = repoSource();
    delete (source.site.light as Record<string, unknown>).link;
    expect(() => siteRoleMismatches(source)).toThrow(/site\.light\.link: expected a #RRGGBB colour/);
    expect(() => siteContrastBelow(source, 4.5)).toThrow(/site\.light\.link: expected a #RRGGBB colour/);
  });

  test("A site colour that drifts from its role", () => {
    const source = repoSource();
    source.site.dark.textLight = { $value: "#B4AFB6" };
    expect(siteRoleMismatches(source)).toEqual(["site.dark.textLight ≠ brand.dark.textMuted"]);
  });
});

describe("Site palette contrast", () => {
  test("Site pairs above the floor", () => {
    expect(siteContrastBelow(repoSource(), 4.5)).toEqual([]);
  });

  test("A link below the floor", () => {
    const source = repoSource();
    source.site.light.link = { $value: "#E04E17" };
    expect(siteContrastBelow(source, 4.5)).toEqual(["site.light.link on site.light.body at 3.59", "site.light.link on site.light.light at 3.98"]);
  });
});

describe("State colour contrast", () => {
  test("State pairs above the floor", () => {
    expect(stateContrastBelow(repoSource(), 4.5)).toEqual([]);
  });

  test("A fill used as a text colour", () => {
    const source = repoSource();
    source.brand.light.blocked = { $value: "#FF8A3D" };
    expect(stateContrastBelow(source, 4.5)).toEqual(["brand.light.blocked on brand.light.bg at 2.12", "brand.light.blocked on brand.light.cardBg at 2.35"]);
  });
});

describe("Product accent contrast", () => {
  test("Accent above the floor", () => {
    expect(productAccentContrastBelow(repoSource(), 4.5)).toEqual([]);
  });

  test("An accent below the floor", () => {
    const source = repoSource();
    source.brand.light.stackledgerAccent = { $value: "#8FB2FF" };
    expect(productAccentContrastBelow(source, 4.5)).toEqual(["brand.light.stackledgerAccent on site.light.body at 1.90", "brand.light.stackledgerAccent on site.light.light at 2.10"]);
  });

  test("A missing accent value", () => {
    const source = repoSource();
    delete (source.brand.dark as Record<string, unknown>).tenavuAccent;
    expect(() => productAccentContrastBelow(source, 4.5)).toThrow(/brand\.dark\.tenavuAccent: expected a #RRGGBB colour/);
  });
});

describe("Backdrop credit is the muted text role", () => {
  test("Credit matches its role", () => {
    expect(backdropCreditMismatches(repoSource())).toEqual([]);
  });

  test("A credit that drifts", () => {
    const source = repoSource();
    source.surface.dark.backdropCredit = { $value: "#9AA6D6" };
    expect(backdropCreditMismatches(source)).toEqual(["surface.dark.backdropCredit ≠ brand.dark.textMuted"]);
  });

  test("A missing credit value", () => {
    const source = repoSource();
    delete (source.surface.light as Record<string, unknown>).backdropCredit;
    expect(() => backdropCreditMismatches(source)).toThrow(/surface\.light\.backdropCredit: expected a #RRGGBB colour/);
  });
});

/** The colour at a two-level path (`scene.pathColor`); throws naming the path when it is missing or not #RRGGBB. */
const colourAt = (source: SourceTree, group: string, name: string): string => {
  const value = (source[group] as Record<string, { $value?: unknown }> | undefined)?.[name]?.$value;
  if (typeof value !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(value)) throw new Error(`${group}.${name}: expected a #RRGGBB colour, found ${JSON.stringify(value)}`);
  return value.toUpperCase();
};

/**
 * The scene's path colour when it differs from the muted text role, as
 * `scene.pathColor ≠ brand.light.textMuted` (requirement "Scene path colour is
 * the muted text role", change sdd-scene-pieces, task 2.2). Tokens have no
 * aliases, so this check keeps the two equal; a missing or non-hex value throws.
 */
const pathColourMismatches = (source: SourceTree): string[] =>
  colourAt(source, "scene", "pathColor") !== valueAt(source, "brand", "light", "textMuted") ? ["scene.pathColor ≠ brand.light.textMuted"] : [];

describe("Scene path colour is the muted text role", () => {
  test("Path colour matches its role", () => {
    const source = repoSource();
    expect(pathColourMismatches(source)).toEqual([]);
    expect((source.scene as Record<string, { $description?: string }>).pathColor.$description).toContain("brand.light.textMuted");
  });

  test("A path colour that drifts", () => {
    const source = repoSource();
    (source.scene as Record<string, { $value?: unknown }>).pathColor = { $value: "#121212" };
    expect(pathColourMismatches(source)).toEqual(["scene.pathColor ≠ brand.light.textMuted"]);
  });

  test("A missing or malformed path colour", () => {
    const missing = repoSource();
    delete (missing.scene as Record<string, unknown>).pathColor;
    expect(() => pathColourMismatches(missing)).toThrow(/scene\.pathColor: expected a #RRGGBB colour/);
    const grey = repoSource();
    grey.brand.light.textMuted = { $value: "grey" };
    expect(() => pathColourMismatches(grey)).toThrow(/brand\.light\.textMuted: expected a #RRGGBB colour/);
  });
});
