// The published package, as a consumer gets it (AB#155): packs the built
// package, installs the tarball into an empty project with no network, and uses
// every entry point from there. Needs `npm run build` first (CI runs it before
// the tests).
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { afterAll, beforeAll, describe, expect, test } from "vitest";

const ROOT = new URL("../..", import.meta.url).pathname;
const NAME = "@brunosouzas/signwright";
// Where an install puts the package, from the consumer's folder.
const INSTALLED = `node_modules/${NAME}`;
const FIXTURE = join(ROOT, "test/fixtures/covers/spec-driven-development.json");
// The five IBM files the pieces draw (spec illustration-pieces, "Fonts shipped with the package").
const FONT_FILES = ["IBMPlexMono-Bold.ttf", "IBMPlexMono-Regular.ttf", "IBMPlexSans-Bold.ttf", "IBMPlexSans-Regular.ttf", "IBMPlexSerif-Bold.ttf"];
let work = "";
let files: string[] = [];

const run = (command: string, args: string[], cwd: string) => execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });

beforeAll(() => {
  if (!existsSync(join(ROOT, "dist/src/pieces/index.js"))) throw new Error("dist/ is missing: run npm run build before this test");
  work = mkdtempSync(join(tmpdir(), "ds-package-"));
  // --ignore-scripts: dist/ is already built; prepack would rebuild it.
  const [packed] = JSON.parse(run("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", work], ROOT)) as { filename: string; files: { path: string }[] }[];
  files = packed.files.map((file) => file.path).sort();
  const consumer = join(work, "consumer");
  run("mkdir", ["-p", consumer], work);
  writeFileSync(join(consumer, "package.json"), JSON.stringify({ name: "consumer", private: true, type: "module" }));
  // The one runtime dependency (harfbuzzjs) is packed from this repository's node_modules and installed beside
  // the package, so the install needs neither the network nor npm's metadata cache (CI's `npm ci` fills the
  // cache with tarballs only, not the registry metadata an install by version needs).
  const [dependency] = JSON.parse(run("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", work, join(ROOT, "node_modules/harfbuzzjs")], ROOT)) as { filename: string }[];
  run("npm", ["install", "--offline", "--no-audit", "--no-fund", "--ignore-scripts", join(work, packed.filename), join(work, dependency.filename)], consumer);
  // A second consumer that has React: linked from this repository, so the test stays offline.
  const withReact = join(work, "with-react");
  mkdirSync(join(withReact, "node_modules"), { recursive: true });
  writeFileSync(join(withReact, "package.json"), JSON.stringify({ name: "with-react", private: true, type: "module" }));
  // A copy, not a link: Node resolves a linked package from its real folder, which has no React.
  cpSync(join(consumer, INSTALLED), join(withReact, INSTALLED), { recursive: true });
  for (const name of ["react", "react-dom", "@types"]) symlinkSync(join(ROOT, "node_modules", name), join(withReact, "node_modules", name));
}, 120_000);

afterAll(() => {
  if (work) rmSync(work, { recursive: true, force: true });
});

describe("Package contents", () => {
  // Change scope-signwright-package (SW-273): npm-package "Manifest identity".
  test("Manifest identity", () => {
    const read = (file: string) => JSON.parse(readFileSync(join(ROOT, file), "utf8"));
    const manifest = read("package.json");
    const lock = read("package-lock.json");
    expect([manifest.name, lock.name, lock.packages[""].name]).toEqual([NAME, NAME, NAME]);
    expect(manifest.publishConfig.access).toBe("public");
    expect(manifest.repository.url).toBe("git+https://github.com/brunosouzas/signwright.git");
    expect(manifest.homepage).toBe("https://github.com/brunosouzas/signwright#readme");
    expect(Object.keys(manifest.exports).sort()).toEqual([".", "./fonts", "./iso", "./motion", "./package.json", "./react", "./scroll", "./scroll.css", "./tokens", "./tokens.css", "./tokens.json"]);
  });

  test("Only the built code and the generated tokens ship", () => {
    expect(files).toContain("dist/src/pieces/index.js");
    expect(files).toContain("dist/src/fonts/embed.js");
    expect(files).toContain("fonts/OFL.txt");
    expect(files).toContain("dist/src/pieces/index.d.ts");
    expect(files).toContain("dist/scripts/cover.js");
    expect(files.filter((file) => file.startsWith("dist/src/scroll/")).sort()).toEqual(["drawing.d.ts", "drawing.js", "index.d.ts", "index.js", "media.d.ts", "media.js", "scroll.css"].map((name) => `dist/src/scroll/${name}`));
    expect(files).toContain("tokens/generated/tokens.css");
    expect(files).toContain("tokens/generated/tokens.json");
    expect(files.filter((file) => /^(src|test|scripts|openspec|docs)\//.test(file) || file.endsWith(".tsx"))).toEqual([]);
  });

  test("Font file missing", () => {
    // A font absent from the packed package fails here, naming it.
    for (const name of FONT_FILES) expect(files, `fonts/${name} is missing from the packed package`).toContain(`fonts/${name}`);
    expect(files.filter((file) => file.startsWith("fonts/")).sort()).toEqual(["fonts/OFL.txt", ...FONT_FILES.map((name) => `fonts/${name}`)].sort());
  });

  // Change presence-formats (AB#325), task 4.2: cover-cli "Not in the package".
  test("Not in the package", () => {
    expect(files.filter((file) => /(^|\/)png(\.d)?\.(ts|js)$/.test(file))).toEqual([]);
    const installed = JSON.parse(readFileSync(join(work, "consumer", INSTALLED, "package.json"), "utf8"));
    expect(Object.keys(installed.bin)).toEqual(["signwright-cover"]);
    expect(Object.keys(installed.dependencies)).toEqual(["harfbuzzjs"]);
    expect(existsSync(join(work, "consumer", INSTALLED, "dist/scripts/png.js"))).toBe(false);
  });

  test("One pinned dependency", () => {
    const manifest = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
    expect(Object.keys(manifest.dependencies)).toEqual(["harfbuzzjs"]);
    expect(manifest.dependencies.harfbuzzjs).toMatch(/^\d+\.\d+\.\d+$/);
    // The piece modules stay free of file access: the dependency is used only by src/fonts/.
    const pieces = join(ROOT, "src/pieces");
    for (const name of readdirSync(pieces, { recursive: true, encoding: "utf8" }).filter((path) => path.endsWith(".ts"))) expect(readFileSync(join(pieces, name), "utf8"), name).not.toMatch(/from "node:|require\("node:/);
    // The stylesheet must survive tree shaking in a consumer's bundle.
    expect(manifest.sideEffects).toEqual(["**/*.css"]);
    expect(manifest.peerDependenciesMeta.react.optional).toBe(true);
  });

  // Change circuit-motion (SW-388): npm-package "Motion subpath with React only".
  test("No new dependency", () => {
    const manifest = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
    expect(Object.keys(manifest.dependencies)).toEqual(["harfbuzzjs"]);
    expect(Object.keys(manifest.peerDependencies)).toEqual(["react"]);
    expect(manifest.peerDependenciesMeta.react.optional).toBe(true);
  });
});

describe("Installed package", () => {
  const consumer = () => join(work, "consumer");
  const node = (code: string) => run("node", ["--input-type=module", "-e", code], consumer());

  test("Subpaths of the installed package", () => {
    const names = [NAME, ...["react", "fonts", "iso", "motion", "scroll", "scroll.css", "tokens", "tokens.css", "tokens.json", "package.json"].map((subpath) => `${NAME}/${subpath}`)];
    const out = node(`
      import { fileURLToPath } from "node:url";
      console.log(JSON.stringify(${JSON.stringify(names)}.map((name) => fileURLToPath(import.meta.resolve(name)))));
    `);
    const resolved = JSON.parse(out) as string[];
    const installed = realpathSync(join(consumer(), INSTALLED)) + sep;
    expect(resolved).toHaveLength(11);
    for (const [i, path] of resolved.entries()) {
      expect(realpathSync(path).startsWith(installed), `${names[i]} resolves to ${path}`).toBe(true);
    }
  });

  // Change scroll-behaviours (SW-414): npm-package "Scroll subpaths".
  test("Loaded on a server", () => {
    expect(existsSync(join(consumer(), "node_modules/react")), "the project has no React").toBe(false);
    const out = node(`
      const scroll = await import("${NAME}/scroll");
      console.log(JSON.stringify(Object.entries(scroll).map(([name, value]) => [name, typeof value])));
    `);
    expect(JSON.parse(out)).toEqual([["scrollStories", "function"]]);
    // Change add-product-page-pieces: the iso pieces are text, built on a server with no React.
    const iso = node(`
      const iso = await import("${NAME}/iso");
      console.log(JSON.stringify([typeof iso.board, iso.board({ width: 100, depth: 80 }).startsWith("<g")]));
    `);
    expect(JSON.parse(iso)).toEqual(["function", true]);
  });

  test("Variables of the stylesheet", () => {
    const read = (file: string) => readFileSync(join(consumer(), INSTALLED, file), "utf8");
    const used = new Set([...read("dist/src/scroll/scroll.css").matchAll(/var\((--ds-[\w-]+)/g)].map(([, name]) => name!));
    const declared = new Set([...read("tokens/generated/tokens.css").matchAll(/^\s*(--ds-[\w-]+):/gm)].map(([, name]) => name!));
    expect(used.has("--ds-scroll-step")).toBe(true);
    expect([...used].filter((name) => !declared.has(name))).toEqual(["--ds-scroll-ratio"]);
  });

  test("Old name does not resolve", () => {
    // Both former names: the unscoped one (0.18.0) and the one before the rename.
    const out = node(`
      const codes = [];
      for (const name of ["signwright", "@brunosouzas/design-system"]) codes.push(await import(name).then(() => "resolved", (error) => error.code));
      console.log(JSON.stringify(codes));
    `);
    expect(JSON.parse(out)).toEqual(["ERR_MODULE_NOT_FOUND", "ERR_MODULE_NOT_FOUND"]);
  });

  test("No old command", () => {
    const installed = JSON.parse(readFileSync(join(consumer(), INSTALLED, "package.json"), "utf8"));
    expect(Object.keys(installed.bin)).toEqual(["signwright-cover"]);
    expect(existsSync(join(consumer(), "node_modules/.bin/brunosouzas-cover"))).toBe(false);
  });

  test("No package of that name above the module", () => {
    // Beside the installed package, so harfbuzzjs still resolves; only its manifest name differs.
    const copy = join(consumer(), `${INSTALLED}-copy`);
    cpSync(join(consumer(), INSTALLED), copy, { recursive: true });
    try {
      const manifest = JSON.parse(readFileSync(join(copy, "package.json"), "utf8"));
      writeFileSync(join(copy, "package.json"), JSON.stringify({ ...manifest, name: "signwright" }));
      const out = node(`
        import { coverTree } from "./${INSTALLED}-copy/dist/src/pieces/index.js";
        import { embedFonts } from "./${INSTALLED}-copy/dist/src/fonts/embed.js";
        const spec = { id: "t", title: "Title", description: "Description", background: "trackIntegration", rings: { cx: 400, cy: 215 }, pieces: [{ piece: "pill", x: 100, y: 100, text: "request" }] };
        console.log(await embedFonts(coverTree(spec)).then(() => "resolved", (error) => error.message));
      `);
      expect(out.trim()).toMatch(/^cannot find the fonts\/ folder of @brunosouzas\/signwright above /);
    } finally {
      rmSync(copy, { recursive: true, force: true });
    }
  });

  test("Pieces and tokens import without React", () => {
    const out = node(`
      import { pill, toSvg, tokens, PIECE_NAMES } from "${NAME}";
      import { tokens as fromTokens } from "${NAME}/tokens";
      const svg = toSvg(pill({ x: 10, y: 10, text: "hi" }).body[0]);
      const all = await import("${NAME}");
      const helpers = ["inkOf", "sticker", "words", "limits", "roomFor", "atLeast"].filter((name) => name in all);
      console.log(JSON.stringify({ svg, ink: tokens.color.ink, same: fromTokens === tokens || fromTokens.color.ink === tokens.color.ink, pieces: PIECE_NAMES.length, helpers }));
    `);
    const result = JSON.parse(out);
    // The ink helpers stay internal (change body-diagram-pieces, task 2.2).
    expect(result.helpers).toEqual([]);
    expect(result.svg).toMatch(/^<rect /);
    expect(result.ink).toBe("#121212");
    expect(result.same).toBe(true);
    expect(result.pieces).toBe(75);
    expect(existsSync(join(consumer(), "node_modules/react"))).toBe(false);
  });

  test("Token files are exported", () => {
    const out = node(`
      import { createRequire } from "node:module";
      const require = createRequire(import.meta.url);
      console.log(require.resolve("${NAME}/tokens.css") + "\\n" + require.resolve("${NAME}/tokens.json"));
    `);
    const [css, json] = out.trim().split("\n");
    expect(readFileSync(css, "utf8")).toContain("--ds-color-ink: #121212;");
    expect(JSON.parse(readFileSync(json, "utf8")).color.ink).toBe("#121212");
  });

  test("Files in the installed package", () => {
    const installed = join(consumer(), INSTALLED, "fonts");
    expect(readdirSync(installed).sort()).toEqual([...FONT_FILES, "OFL.txt"].sort());
    for (const name of [...FONT_FILES, "OFL.txt"]) expect(readFileSync(join(installed, name)).equals(readFileSync(join(ROOT, "fonts", name))), name).toBe(true);
  });

  test("Subpath in the installed package", () => {
    const out = node(`
      import { embedFonts } from "${NAME}/fonts";
      import * as root from "${NAME}";
      const spec = { id: "t", title: "Title", description: "Description", background: "trackIntegration", rings: { cx: 400, cy: 215 }, pieces: [{ piece: "pill", x: 100, y: 100, text: "request" }] };
      const tree = await embedFonts(root.coverTree(spec));
      const style = tree.children.find((child) => typeof child !== "string" && child.tag === "style");
      console.log(JSON.stringify({ css: style.children.join(""), fromRoot: typeof root.embedFonts }));
    `);
    const { css, fromRoot } = JSON.parse(out);
    expect(css.match(/@font-face/g)).toHaveLength(1);
    expect(css).toContain("font-family:'IBM Plex Sans'");
    expect(fromRoot).toBe("undefined");
  });

  test("The React entry renders the same drawing as the SVG renderer", () => {
    const out = run("node", ["--input-type=module", "-e", `
      import { pill, g, toSvg } from "${NAME}";
      import { toReact } from "${NAME}/react";
      import { renderToStaticMarkup } from "react-dom/server";
      const tree = g({ "stroke-width": 4 }, ...pill({ x: 10, y: 10, text: "hi" }).body);
      console.log(JSON.stringify({ react: renderToStaticMarkup(toReact(tree)), svg: toSvg(tree) }));
    `], join(work, "with-react"));
    const { react, svg } = JSON.parse(out);
    expect(react).toContain('stroke-width="4"');
    expect(react.replace(/<\/rect>/g, "").replace(/\s+/g, "")).toBe(svg.replace(/\/>/g, ">").replace(/\s+/g, ""));
  });

  // Change circuit-motion (SW-388): npm-package "Motion subpath with React only".
  test("Board drawn from the installed package", () => {
    const consumerDir = join(work, "with-react");
    expect(existsSync(join(consumerDir, "node_modules/remotion"))).toBe(false);
    const out = run("node", ["--input-type=module", "-e", `
      import { createElement } from "react";
      import { renderToStaticMarkup } from "react-dom/server";
      import { Queue, STROKE, Trace } from "${NAME}/motion";
      const markup = renderToStaticMarkup(createElement("svg", null, createElement(Trace, { points: [{ x: 0, y: 0 }, { x: 10, y: 0 }], role: "flow", progress: 1 })));
      const queue = renderToStaticMarkup(createElement("svg", null, createElement(Queue, { x: 200, y: 200, messages: 2 })));
      console.log(JSON.stringify({ flow: STROKE.flow, markup, queue }));
    `], consumerDir);
    const { flow, markup, queue } = JSON.parse(out);
    expect(flow).toBe(7);
    expect(markup).toMatch(/<path [^>]*stroke-width="7"/);
    expect(queue.match(/data-cell=/g)).toHaveLength(5);
  });

  test("The type declarations compile in a TypeScript consumer", () => {
    const consumerDir = join(work, "with-react");
    writeFileSync(join(consumerDir, "use.ts"), [
      `import { pill, toSvg, tokens, type CoverSpec } from "${NAME}";`,
      `import { toReact } from "${NAME}/react";`,
      `import { tokens as t } from "${NAME}/tokens";`,
      `import { Builder, Trace, BoardShell, STROKE, type BuilderFrame } from "${NAME}/motion";`,
      'export type Frame = BuilderFrame<string, "a", { lit: boolean }>;',
      'export const board = [Builder, Trace, BoardShell, STROKE.flow];',
      'const ink: "#121212" = tokens.color.ink;',
      'const spec: Pick<CoverSpec, "background"> = { background: "trackIntegration" };',
      'export const out = [toSvg(pill({ x: 1, y: 1, text: "a" }).body[0]), toReact, t.cover.width, ink, spec];',
    ].join("\n"));
    writeFileSync(join(consumerDir, "tsconfig.json"), JSON.stringify({ compilerOptions: { module: "nodenext", moduleResolution: "nodenext", strict: true, noEmit: true, skipLibCheck: false, types: [] }, files: ["use.ts"] }));
    const tsc = join(ROOT, "node_modules/typescript/bin/tsc");
    const result = spawnSync("node", [tsc, "-p", "."], { cwd: consumerDir, encoding: "utf8" });
    expect(result.stdout + result.stderr).toBe("");
    expect(result.status).toBe(0);
  });

  test("The cover command resolves relative paths from where npm was run", () => {
    const project = join(work, "project");
    mkdirSync(join(project, "covers"), { recursive: true });
    writeFileSync(join(project, "spec.json"), readFileSync(FIXTURE));
    // npm run / npx set INIT_CWD to the folder the person ran npm in; the bin runs from elsewhere.
    const out = execFileSync(join(consumer(), "node_modules/.bin/signwright-cover"), ["spec.json", "--out", "covers/sdd.svg"], {
      cwd: consumer(),
      env: { ...process.env, INIT_CWD: project },
      encoding: "utf8",
    });
    expect(out.trim()).toBe("wrote covers/sdd.svg");
    expect(readFileSync(join(project, "covers/sdd.svg"), "utf8")).toBe(readFileSync(join(ROOT, "test/fixtures/covers/spec-driven-development.svg"), "utf8"));
  });

  test("The cover command runs as a bin", () => {
    const out = run(join(consumer(), "node_modules/.bin/signwright-cover"), [FIXTURE, "--out", join(work, "cover.svg")], consumer());
    expect(out.trim()).toBe(`wrote ${join(work, "cover.svg")}`);
    expect(readFileSync(join(work, "cover.svg"), "utf8")).toBe(readFileSync(join(ROOT, "test/fixtures/covers/spec-driven-development.svg"), "utf8"));
  });
});
