// Parses the SVG text of a `./iso` piece in jsdom, so a test can look at its elements (change add-product-page-pieces).
// A test that imports this file runs in the jsdom environment (its first line says so).
import * as iso from "../../src/iso/index.ts";

/** The piece's text inside one svg, parsed as XML; a parse error throws. */
export const parse = (body: string): Element => {
  const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${body}</svg>`, "image/svg+xml");
  const error = doc.querySelector("parsererror");
  if (error) throw new Error(`not well-formed SVG: ${error.textContent}`);
  return doc.documentElement;
};

/** Every piece once, with the values the spec's scenarios use, named for the messages of a failing test. */
export const EVERY_PIECE: Readonly<Record<string, string>> = {
  board: iso.board({ width: 320, depth: 250 }),
  ...Object.fromEntries(iso.BOARD_TONES.map((tone) => [`board ${tone}`, iso.board({ width: 320, depth: 250, tone })])),
  screw: iso.screw({ x: 22, y: 22 }),
  pad: iso.pad({ x: 40, y: 40 }),
  trace: iso.trace([[0, 0], [60, 0], [60, 80]]),
  "lit trace": iso.trace([[0, 0], [60, 0], [60, 80]], { lit: true, index: 2 }),
  bundle: iso.bundle([[0, 0], [100, 0]], 3, 10),
  "flat bundle": iso.bundle([[0, 0], [100, 0]], 5, 10, { flat: true }),
  socket: iso.socket({ x: 0, y: 0, width: 100 }),
  ic: iso.ic({ x: 0, y: 0, width: 60, depth: 40 }),
  resistor: iso.resistor({ x: 0, y: 0 }),
  capacitor: iso.capacitor({ x: 0, y: 0 }),
  processor: iso.processor({ x: 0, y: 0, width: 320, depth: 220 }),
  "processor with mark": iso.processor({ x: 0, y: 0, width: 320, depth: 220, mark: true }),
  ...Object.fromEntries(iso.PRODUCTS.map((product) => [`module ${product}`, iso.connectorModule({ product, x: 0, y: 0 })])),
  "free socket": iso.freeSocket({ x: 0, y: 0 }),
  "free socket ink": iso.freeSocket({ x: 0, y: 0, tone: "ink" }),
  "outside healthy": iso.outsideSystem({ x: 0, y: 0, state: "healthy" }),
  "outside failure": iso.outsideSystem({ x: 0, y: 0, state: "failure" }),
  "wire healthy": iso.stateWire([[0, 0], [50, 0]], "healthy"),
  "wire failure": iso.stateWire([[0, 0], [50, 0]], "failure"),
  laptop: iso.laptop({ x: 0, y: 0, lines: [{ text: "> /tenavu-review" }, { text: "R1 R2 R3", accent: true }] }),
  "rule card": iso.ruleCard({ x: 0, y: 0, text: "48 h" }),
  toolbox: iso.toolbox({ x: 0, y: 0 }),
  safe: iso.safe({ x: 0, y: 0 }),
  papers: iso.papers({ x: 0, y: 0 }),
  "api chip": iso.apiChip({ x: 0, y: 0, name: "Process" }),
  queue: iso.queue({ x: 0, y: 0 }),
  phone: iso.phone({ x: 0, y: 0, text: "Pedido recebido" }),
  "phone healthy": iso.phone({ x: 0, y: 0, text: "Pedido recebido", state: "healthy" }),
  "phone failure": iso.phone({ x: 0, y: 0, text: "Pedido recusado", state: "failure" }),
  "plane text": iso.planeText({ text: "Logger", x: 50, y: 132 }),
};
