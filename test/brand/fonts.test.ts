// Spec motion-components, "Motion fonts" (change one-type-family, task 4.1; ADR
// 0008, ADR 0022). The font module fetches from Google Fonts when imported, so
// this test reads its source text and never imports it; the scan for other faces
// walks every file under src/. Each test title is the scenario it proves.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { tokens } from "../../tokens/generated/tokens";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const source = readFileSync(join(repoRoot, "src/brand/fonts.ts"), "utf8");

/** Every file under `folder`, relative to the repository. */
const filesUnder = (folder: string): string[] =>
  readdirSync(join(repoRoot, folder))
    .sort()
    .flatMap((name) => {
      const path = join(folder, name);
      return statSync(join(repoRoot, path)).isDirectory() ? filesUnder(path) : [path];
    });

describe("Motion fonts", () => {
  test("IBM Plex families loaded", () => {
    // Each loader's import, then its weights, in the call bound to that import's name.
    const loaders = [...source.matchAll(/import \{ loadFont as (\w+) \} from "@remotion\/google-fonts\/(\w+)";/g)].map((m) => [m[2], m[1]]);
    expect(source.match(/google-fonts\//g)).toHaveLength(2);
    expect(loaders.map(([module]) => module)).toEqual(["IBMPlexSans", "IBMPlexMono"]);
    for (const [, name] of loaders) expect(source).toMatch(new RegExp(`= ${name}\\("normal", \\{ weights: \\["400", "700"\\]`));
    expect(source).toMatch(/export const sans = `\$\{\w+\.fontFamily\}, \$\{tokens\.font\.sans\}`;/);
    expect(source).toMatch(/export const mono = `\$\{\w+\.fontFamily\}, \$\{tokens\.font\.mono\}`;/);
  });

  // A piece names its face by the token stack; Remotion draws it only when the loader registers that same name.
  test("Same names as the tokens", () => {
    const registered = (module: string) => /fontFamily: ['"]([^'"]+)['"]/.exec(readFileSync(join(repoRoot, `node_modules/@remotion/google-fonts/dist/cjs/${module}.js`), "utf8"))?.[1];
    const first = (stack: string) => /^'([^']+)'/.exec(stack)?.[1];
    expect([registered("IBMPlexSans"), registered("IBMPlexMono"), registered("IBMPlexSerif")]).toEqual([tokens.font.sans, tokens.font.mono, tokens.font.serif].map(first));
    expect(registered("IBMPlexSans")).toBe("IBM Plex Sans");
  });

  test("No other face left", () => {
    const other = /google-fonts\/Lato|\bLato\b|Source Sans|Source Code Pro|Source Serif/;
    const found = filesUnder("src").filter((path) => other.test(readFileSync(join(repoRoot, path), "utf8")));
    expect(found.map((path) => relative(".", path))).toEqual([]);
    // The scan sees the font module itself, and would see a stray mention.
    expect(filesUnder("src")).toContain(join("src", "brand", "fonts.ts"));
    expect(other.test('import { loadFont } from "@remotion/google-fonts/Lato";')).toBe(true);
    expect(other.test("'Source Sans 3', sans-serif")).toBe(true);
  });
});
