// Unit tests of the brand, state, type, v2 component, cast eyes and signature
// margin tokens (spec design-tokens, changes identity-v2-guide-and-system and
// identity-v2-type-pieces-cleanup). Each test title is the spec scenario it proves.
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

// A third brand theme with the sixteen tokens of a valid one.
const SEPIA_BRAND: Source = Object.fromEntries(
  ["bg", "cardBg", "text", "textMuted", "border", "borderStrong", "success", "warning", "blocked", "failure", "trackIntegration", "trackDelivery", "trackAi", "trackPersonal", "stackledgerAccent", "tenavuAccent"].map((key) => [
    key,
    token("#FFFFFF", "color"),
  ]),
);

describe("Brand colour roles", () => {
  test("Missing brand role", () => {
    expect(problemsOf(sourceWith(remove("brand.light.text")))).toEqual(["brand.light.text: missing required token (type color)"]);
    expect(problemsOf(sourceWith(remove("brand.dark.trackPersonal")))).toEqual(["brand.dark.trackPersonal: missing required token (type color)"]);
    expect(problemsOf(sourceWith(remove("brand.dark.stackledgerAccent")))).toEqual(["brand.dark.stackledgerAccent: missing required token (type color)"]);
    expect(problemsOf(sourceWith(remove("brand.light.tenavuAccent")))).toEqual(["brand.light.tenavuAccent: missing required token (type color)"]);
    expect(problemsOf(sourceWith(remove("brand.light.blocked")))).toEqual(["brand.light.blocked: missing required token (type color)"]);
  });

  // Change stackledger-product-layer, task 1.1; "writes no file" in files.test.ts.
  test("Product accent with the wrong type", () => {
    expect(problemsOf(sourceWith(set("brand.light.stackledgerAccent", token(4, "dimension"))))).toEqual(["brand.light.stackledgerAccent: expected type color, found dimension"]);
  });

  // Change colour-roles, task 1.1 (ADR 0017): no text sits on the accent.
  test("Text on the accent is gone", () => {
    expect(problemsOf(sourceWith(set("brand.light.onAccent", token("#FFFFFF", "color"))))).toEqual(["brand.light.onAccent: unexpected token in brand"]);
  });

  // Change marks-in-two-forms, task 1.1 (ADR 0021): the old orange has no token left.
  test("The parent accent is gone", () => {
    expect(problemsOf(sourceWith(set("brand.light.accent", token("#E04E17", "color"))))).toEqual(["brand.light.accent: unexpected token in brand"]);
    expect(problemsOf(sourceWith(set("brand.dark.accentText", token("#FF7A45", "color"))))).toEqual(["brand.dark.accentText: unexpected token in brand"]);
  });

  test("No token holds it", () => {
    const values = (node: unknown): string[] => (typeof node === "object" && node !== null ? Object.values(node).flatMap(values) : [String(node).toUpperCase()]);
    const all = values(generatedJson);
    expect(all).toContain("#0019A8");
    expect(all.filter((value) => ["#E04E17", "#FF7A45", "#B83A0C"].includes(value))).toEqual([]);
  });

  test("Extra brand theme", () => {
    const problems = problemsOf(sourceWith(set("brand.sepia", SEPIA_BRAND)));
    expect(Object.keys(SEPIA_BRAND)).toHaveLength(16);
    expect(problems).toEqual([expect.stringMatching(/^brand\.sepia: unexpected surface \(expected light and dark\)/)]);
  });

  test("Measured brand roles, light theme", () => {
    expect(generatedJson.brand.light).toEqual({
      bg: "#F6F3EC",
      cardBg: "#FFFFFF",
      text: "#121212",
      textMuted: "#5C5852",
      border: "#D7D1C5",
      borderStrong: "#5C5852",
      success: "#2B7A4B",
      warning: "#8F5F00",
      blocked: "#A34A00",
      failure: "#B3261E",
      trackIntegration: "#F7C6A1",
      trackDelivery: "#B9DEC3",
      trackAi: "#C5CDF2",
      trackPersonal: "#F4DD8E",
      stackledgerAccent: "#0019A8",
      tenavuAccent: "#0B6E75",
    });
  });

  test("Measured brand roles, dark theme", () => {
    expect(generatedJson.brand.dark).toEqual({
      bg: "#121110",
      cardBg: "#1D1C1A",
      text: "#F1EEE8",
      textMuted: "#ADA79D",
      border: "#3B3834",
      borderStrong: "#ADA79D",
      success: "#5BBF86",
      warning: "#EBB34B",
      blocked: "#FFA366",
      failure: "#FF8080",
      trackIntegration: "#2A1C15",
      trackDelivery: "#18231D",
      trackAi: "#1B1F28",
      trackPersonal: "#29240F",
      stackledgerAccent: "#5B7BFF",
      tenavuAccent: "#55C2C9",
    });
  });
});

describe("State colours", () => {
  // Change colour-roles, task 1.1 (ADR 0017, rule 5): caller and backend are told by shape, fail-fast is blocked.
  test("A role is not a state", () => {
    expect(generatedJson.color.state).toEqual({ healthy: "#3DDC84", transitional: "#FFD25A", blocked: "#FF8A3D", failure: "#E04848" });
  });
});

const CSS = () => readFileSync(new URL("../../tokens/generated/tokens.css", import.meta.url), "utf8");
const repoSource = (): Source => JSON.parse(readFileSync(new URL("../../tokens/source.json", import.meta.url), "utf8"));

describe("Type tokens", () => {
  test("IBM Plex stacks in the outputs", () => {
    expect(generatedJson.font.sans).toBe("'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif");
    expect(generatedJson.font.mono).toBe("'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace");
    expect(CSS()).toContain("  --ds-font-serif: 'IBM Plex Serif', Georgia, 'Times New Roman', serif;\n");
  });

  test("One family with the site", () => {
    const { sans, mono, serif } = generatedJson.font;
    expect({ primary: sans, mono, secondary: serif }).toEqual(generatedJson.site.font);
  });

  // Spec "Required tokens" (change one-type-family, design D1).
  test("The heavy weight is gone", () => {
    expect(generatedJson.font.weightBold).toBe(700);
    expect(generatedJson.font).not.toHaveProperty("weightHeavy");
    expect(CSS()).not.toContain("--ds-font-weight-heavy");
  });

  test("Missing serif stack", () => {
    expect(problemsOf(sourceWith(remove("font.serif")))).toEqual(["font.serif: missing required token (type fontFamily)"]);
  });

  test("Serif stack with another type", () => {
    expect(problemsOf(sourceWith(set("font.serif", token(400, "fontWeight"))))).toEqual(["font.serif: expected type fontFamily, found fontWeight"]);
  });
});

// The v2 values of ADR 0009 (design.md Decision 3), paths unchanged.
const V2_VALUES: Record<string, string | number> = {
  "color.ink": "#121212",
  "color.panel": "#F6F3EC",
  "color.ring": "#EDE8DE",
  "shadow.block": 0,
  "shadow.pill": 0,
  "shadow.small": 0,
  "map.shadow": 0,
};

/** Paths of `V2_VALUES` whose value in a source differs. */
const driftedV2 = (source: Source): string[] => {
  const valueAt = (path: string): unknown => (path.split(".").reduce<unknown>((node, name) => (node as Record<string, unknown> | undefined)?.[name], source) as { $value?: unknown } | undefined)?.$value;
  return Object.entries(V2_VALUES).filter(([path, value]) => valueAt(path) !== value).map(([path]) => path);
};

describe("V2 component values", () => {
  test("V2 values in the outputs", () => {
    expect(driftedV2(repoSource())).toEqual([]);
    expect(generatedJson.color.ink).toBe("#121212");
    expect(generatedJson.color.panel).toBe("#F6F3EC");
    expect(generatedJson.color.ring).toBe("#EDE8DE");
    expect(generatedJson.shadow).toEqual({ block: 0, pill: 0, small: 0 });
    expect(generatedJson.color.ink).toBe(generatedJson.brand.light.text);
    expect(generatedJson.color.panel).toBe(generatedJson.brand.light.bg);
  });

  test("Zero shadow is a valid dimension", () => {
    expect(problemsOf(sourceWith(set("shadow.block", token(0, "dimension"))))).toEqual([]);
    expect(CSS()).toContain("  --ds-shadow-block: 0px;\n");
  });

  test("A v2 value drifts", () => {
    const source = repoSource();
    ((source.color as Record<string, Record<string, unknown>>).ink).$value = "#0A1033";
    expect(driftedV2(source)).toEqual(["color.ink"]);
  });
});

describe("Cast eyes colour and signature margin", () => {
  test("Cast eyes present", () => {
    expect(generatedJson.cast.eyes).toBe("#FFC98A");
  });

  test("Signature margin present", () => {
    expect(typeof tokens.cover.signatureMargin).toBe("number");
    expect(tokens.cover.signatureMargin).toBeGreaterThan(0);
  });
});
