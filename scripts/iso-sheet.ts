// `npm run iso:sheet -- --out <file.svg>` (change add-product-page-pieces, task 3.3): one SVG with every `./iso`
// piece once, labelled with its name, and a catalogue board built from them, its faces embedded (`embedFonts`), so
// the owner reviews the pieces in Chrome beside the studio's models.
//
// Why: the pieces set their text in the page's font (ADR 0028, rule 6); a sheet opened on its own has no page, so it
// maps the classes `iso-sans` and `iso-mono` to IBM Plex and embeds the subsets it uses (ADR 0008, ADR 0022).
//
// What can go wrong: a missing or non-.svg --out, or a missing folder, prints the problem with the usage and exits 1
// before writing; a font file that cannot be read prints the error's message and exits 1 without writing.
import { existsSync, statSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { tokens } from "../tokens/generated/tokens.ts";
import { embedFonts } from "../src/fonts/embed.ts";
import * as iso from "../src/iso/index.ts";
import type { SvgNode } from "../src/pieces/node.ts";

export const ISO_SHEET_USAGE = "usage: npm run iso:sheet -- --out <file.svg>";
const COLUMNS = 5;
const CELL_W = 320;
const CELL_H = 300;

type Cell = { name: string; body: string; dx: number; dy: number; scale?: number };

/** Every piece once, each placed by hand in its cell around (dx, dy). */
const CELLS: readonly Cell[] = [
  { name: "board", body: iso.board({ width: 220, depth: 160 }), dx: 150, dy: 60, scale: 0.8 },
  { name: "board mint", body: iso.board({ width: 220, depth: 160, tone: "mint" }), dx: 150, dy: 60, scale: 0.8 },
  { name: "board paper", body: iso.board({ width: 220, depth: 160, tone: "paper" }), dx: 150, dy: 60, scale: 0.8 },
  { name: "board sand", body: iso.board({ width: 220, depth: 160, tone: "sand" }), dx: 150, dy: 60, scale: 0.8 },
  { name: "board lavender", body: iso.board({ width: 220, depth: 160, tone: "lavender" }), dx: 150, dy: 60, scale: 0.8 },
  { name: "trace, lit", body: iso.trace([[0, 0], [140, 0], [140, 120]], { lit: true }), dx: 150, dy: 60 },
  { name: "bundle", body: iso.bundle([[0, 0], [140, 0], [180, 40]], 4, 12), dx: 140, dy: 80 },
  { name: "screw, pad", body: iso.screw({ x: 40, y: 40 }) + iso.pad({ x: 120, y: 40 }), dx: 150, dy: 30, scale: 2 },
  { name: "socket", body: iso.socket({ x: 0, y: 0, width: 130 }), dx: 140, dy: 100 },
  { name: "ic", body: iso.ic({ x: 0, y: 0, width: 100, depth: 60 }), dx: 150, dy: 90 },
  { name: "resistor, capacitor", body: iso.resistor({ x: 0, y: 0, width: 60 }) + iso.capacitor({ x: 100, y: 10 }), dx: 130, dy: 120 },
  { name: "processor", body: iso.processor({ x: 0, y: 0, width: 200, depth: 150 }), dx: 160, dy: 60, scale: 0.85 },
  { name: "processor, mark", body: iso.processor({ x: 0, y: 0, width: 200, depth: 150, mark: true }), dx: 160, dy: 60, scale: 0.85 },
  ...iso.PRODUCTS.map((product) => ({ name: `module ${product}`, body: iso.socket({ x: -6, y: 0, width: 108 }) + iso.connectorModule({ product, x: 0, y: 6 }), dx: 150, dy: 190 })),
  { name: "free socket", body: iso.socket({ x: -6, y: 0, width: 108 }) + iso.freeSocket({ x: 0, y: 6 }), dx: 150, dy: 190 },
  { name: "outside, healthy", body: iso.outsideSystem({ x: 0, y: 0, state: "healthy" }), dx: 150, dy: 130 },
  { name: "outside, failure", body: iso.outsideSystem({ x: 0, y: 0, state: "failure" }), dx: 150, dy: 130 },
  { name: "state wire", body: iso.stateWire([[0, 0], [150, 0]], "failure"), dx: 120, dy: 120 },
  { name: "laptop", body: iso.laptop({ x: 0, y: 0, lines: [{ text: "> /tenavu-review" }, { text: "R1 R2 R3 ... R15", accent: true }, { text: "BUILD SUCCESS" }] }), dx: 160, dy: 150, scale: 0.9 },
  { name: "rule card", body: iso.ruleCard({ x: 0, y: 0, text: "48 h" }), dx: 140, dy: 210 },
  { name: "toolbox", body: iso.toolbox({ x: 0, y: 0 }), dx: 150, dy: 150 },
  { name: "safe", body: iso.safe({ x: 0, y: 0 }), dx: 150, dy: 160 },
  { name: "papers", body: iso.papers({ x: 0, y: 0 }), dx: 150, dy: 100 },
  { name: "api chip", body: iso.apiChip({ x: 0, y: 0, name: "Process" }), dx: 150, dy: 100 },
  { name: "queue", body: iso.queue({ x: 0, y: 0 }), dx: 150, dy: 100 },
  { name: "phone", body: iso.phone({ x: 0, y: 0, text: "Pedido recebido", state: "healthy" }), dx: 190, dy: 40, scale: 0.8 },
];

/** The catalogue of the studio's model: the three connectors and two free sockets, each name etched over its lit trace. */
const catalogue = (): string => {
  const W = 700;
  const D = 230;
  const X = [40, 170, 300, 430, 560];
  let s = iso.board({ width: W, depth: D });
  s += [[22, 22], [W - 22, 22], [22, D - 22], [W - 22, D - 22]].map(([x, y]) => iso.screw({ x: x!, y: y! })).join("");
  iso.PRODUCTS.forEach((_, i) => (s += iso.trace([[X[i]! + 48, 80], [X[i]! + 48, 230]], { lit: true, index: i })));
  for (const x of X) s += iso.socket({ x, y: 60, width: 100 });
  X.forEach((x, i) => {
    const product = iso.PRODUCTS[i];
    s += product === undefined ? iso.freeSocket({ x, y: 66, z: 6 }) : iso.connectorModule({ product, x, y: 66, z: 6 });
    if (product !== undefined) s += iso.planeText({ text: product[0]!.toUpperCase() + product.slice(1), x: x + 50, y: 132, size: 24, halo: tokens.iso.boardTeal.top });
  });
  return s;
};

const textOf = (svg: string): string => [...svg.matchAll(/<text[^>]*class="iso-(sans|mono)"[^>]*>([^<]*)<\/text>/g)].map(([, , t]) => t!).join("");
const monoOf = (svg: string): string => [...svg.matchAll(/<text[^>]*class="iso-mono"[^>]*>([^<]*)<\/text>/g)].map(([, t]) => t!).join("");

/** The sheet: the catalogue on top, then every piece in a grid of labelled cells. */
export const isoSheet = async (): Promise<string> => {
  const rows = Math.ceil(CELLS.length / COLUMNS);
  const width = COLUMNS * CELL_W;
  const top = 640;
  const height = top + rows * CELL_H + 20;
  let body = `<rect width="${width}" height="${height}" fill="${tokens.color.panel}"/>`;
  body += `<g transform="translate(500 120)">${catalogue()}</g>`;
  CELLS.forEach(({ name, body: piece, dx, dy, scale = 1 }, i) => {
    const x = (i % COLUMNS) * CELL_W;
    const y = top + Math.floor(i / COLUMNS) * CELL_H;
    body += `<g transform="translate(${x} ${y})"><rect x="10" y="10" width="${CELL_W - 20}" height="${CELL_H - 20}" rx="12" fill="${tokens.color.white}" stroke="${tokens.brand.light.border}" stroke-width="2"/>`;
    body += `<g transform="translate(${dx} ${dy}) scale(${scale})">${piece}</g>`;
    body += `<text x="${CELL_W / 2}" y="${CELL_H - 26}" text-anchor="middle" font-size="16" font-weight="700" fill="${tokens.color.ink}" class="iso-sans">${iso.escapeText(name)}</text></g>`;
  });
  // Which characters each face draws, so the embedded subsets hold them all.
  const decode = (t: string) => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const probe: SvgNode = {
    tag: "svg",
    attrs: {},
    children: [
      { tag: "text", attrs: { "font-family": "IBM Plex Sans", "font-weight": 700 }, children: [decode(textOf(body).replace(monoOf(body), ""))] },
      { tag: "text", attrs: { "font-family": "IBM Plex Mono", "font-weight": 400 }, children: [decode(monoOf(body))] },
    ],
  };
  const embedded = await embedFonts(probe);
  const faces = embedded.children.find((child): child is SvgNode => typeof child !== "string" && child.tag === "style");
  const style = `<style>${faces ? String(faces.children[0]) : ""}\n.iso-sans{font-family:'IBM Plex Sans',sans-serif}.iso-mono{font-family:'IBM Plex Mono',monospace}</style>`;
  return iso.isoScene({ viewBox: `0 0 ${width} ${height}`, label: "The isometric pieces of a product page", body: style + body, className: "iso-sheet" }).replace("<svg ", `<svg width="${width}" height="${height}" `);
};

const main = async (argv: readonly string[]): Promise<void> => {
  const at = argv.indexOf("--out");
  const out = at >= 0 ? argv[at + 1] : undefined;
  const problem =
    out === undefined ? "--out is missing" : !out.endsWith(".svg") ? "--out must end in .svg" : !existsSync(dirname(resolve(out))) || !statSync(dirname(resolve(out))).isDirectory() ? `the folder of ${out} does not exist` : undefined;
  if (problem) {
    console.error(`${problem}\n${ISO_SHEET_USAGE}`);
    process.exit(1);
  }
  try {
    writeFileSync(resolve(out!), await isoSheet());
    console.log(`wrote ${out}`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main(process.argv.slice(2));
