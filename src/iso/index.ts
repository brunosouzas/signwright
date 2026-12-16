// The isometric pieces of a product family's pages (ADR 0028, change add-product-page-pieces).
//
// Why: the pages of tenavu.com draw one circuit board seen at an angle, with the connectors standing in sockets.
// Every page builds its scene from these pieces, so the home, a product's page and its docs show the same parts.
//
// How: each piece is a pure function that returns SVG text for a page's build, with no script. Board coordinates
// are x to the right and down, y to the left and down, z up; `project` turns them into the drawing's points. A
// scene draws its pieces from the back to the front and wraps them with `isoScene`. Text is set in the page's own
// font (ADR 0028, rule 6), so nothing here embeds a face.
//
// What can go wrong: a value a piece cannot draw (a size of 0, an unknown product, a text too long for its piece)
// throws a RangeError that names the parameter and the value.
import { tokens } from "../../tokens/generated/tokens.ts";
import { LETTERS, SIGN_OUTLINES } from "../pieces/symbol.ts";

const COS = Math.cos(Math.PI / 6);
const INK = tokens.color.ink;
const WHITE = tokens.color.white;
const PANEL = tokens.color.panel;
const T = tokens.iso;

export type Point = readonly [number, number];
export type Plane = "top" | "front";
export type BoardTone = "teal" | "mint" | "paper" | "sand" | "lavender";
export type Product = "logger" | "errors" | "audit" | "breaker";
export type PieceState = "healthy" | "failure";

export const BOARD_TONES: readonly BoardTone[] = ["teal", "mint", "paper", "sand", "lavender"];
export const PRODUCTS: readonly Product[] = ["logger", "errors", "audit", "breaker"];
const SIGN_OF: Record<Product, keyof typeof SIGN_OUTLINES> = { logger: "log", errors: "errors", audit: "audit", breaker: "breaker" };

const fail = (name: string, value: unknown, why: string): never => {
  throw new RangeError(`${name}: ${why} (got ${typeof value === "number" ? String(value) : JSON.stringify(value)})`);
};
const finite = (name: string, value: number): number => (Number.isFinite(value) ? value : fail(name, value, "must be a finite number"));
const positive = (name: string, value: number): number => (finite(name, value) > 0 ? value : fail(name, value, "must be larger than 0"));
const fits = (name: string, text: string, most: number): string => ([...text].length <= most ? text : fail(name, text, `at most ${most} characters`));

/** A number as the drawing writes it: one decimal, no trailing zero. */
const n = (value: number): string => String(Math.round(value * 10) / 10);
const pts = (list: readonly Point[]): string => list.map(([a, b]) => `${n(a)},${n(b)}`).join(" ");

/** Escapes text for an SVG text node or attribute. */
export const escapeText = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A board point (x, y, z) in the drawing: ((x − y)·cos 30°, (x + y)/2 − z). */
export const project = (x: number, y: number, z = 0): Point => {
  finite("x", x);
  finite("y", y);
  finite("z", z);
  return [(x - y) * COS, (x + y) * 0.5 - z];
};

const P = project;
const matrix = (plane: Plane, x: number, y: number, z: number): string => {
  const [a, b] = P(x, y, z);
  return plane === "top" ? `matrix(${COS.toFixed(4)} .5 ${(-COS).toFixed(4)} .5 ${n(a)} ${n(b)})` : `matrix(${COS.toFixed(4)} .5 0 1 ${n(a)} ${n(b)})`;
};
const poly = (list: readonly Point[], fill: string, width = 3, stroke = INK): string =>
  `<polygon points="${pts(list)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const flatPoly = (list: readonly Point[], fill: string): string => `<polygon points="${pts(list)}" fill="${fill}"/>`;

/** A solid box: the front face (+y), the right face (+x), then the top. */
const box = (x: number, y: number, z: number, w: number, d: number, h: number, top: string, left: string, right: string, width = 3): string =>
  poly([P(x, y + d, z + h), P(x + w, y + d, z + h), P(x + w, y + d, z), P(x, y + d, z)], left, width) +
  poly([P(x + w, y + d, z + h), P(x + w, y, z + h), P(x + w, y, z), P(x + w, y + d, z)], right, width) +
  poly([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], top, width);

const rrect = (w: number, h: number, r: number): string =>
  `M${r} 0 H${w - r} Q${w} 0 ${w} ${r} V${h - r} Q${w} ${h} ${w - r} ${h} H${r} Q0 ${h} 0 ${h - r} V${r} Q0 0 ${r} 0 Z`;

/** Extrudes a path of a plane: `front` along +y, `top` along +z. */
const slab = (path: string, plane: Plane, x: number, y: number, z: number, depth: number, face: string, edge: string, width = 3, between = ""): string => {
  const steps = Math.max(2, Math.floor(depth / 1.5));
  const at = Array.from({ length: steps + 1 }, (_, i) => (plane === "front" ? ([x, y + (depth * i) / steps, z] as const) : ([x, y, z + (depth * i) / steps] as const)));
  const copies = at.map(([a, b, c]) => `<path d="${path}" transform="${matrix(plane, a, b, c)}"/>`).join("");
  const [lx, ly, lz] = at[at.length - 1];
  return (
    `<g fill="${INK}" stroke="${INK}" stroke-width="${width * 2}">${copies}</g><g fill="${edge}">${copies}</g>${between}` +
    `<path d="${path}" transform="${matrix(plane, lx, ly, lz)}" fill="${face}" stroke="${INK}" stroke-width="${n(width * 0.9)}"/>`
  );
};

const ellipseAt = (x: number, y: number, z: number, r: number, fill: string, extra = ""): string => {
  const [a, b] = P(x, y, z);
  return `<ellipse cx="${n(a)}" cy="${n(b)}" rx="${n(r * 1.2247)}" ry="${n(r * 0.7071)}" fill="${fill}"${extra}/>`;
};

const boardTones = (tone: BoardTone) => {
  if (!BOARD_TONES.includes(tone)) fail("tone", tone, `must be one of ${BOARD_TONES.join(", ")}`);
  return T[`board${tone[0].toUpperCase()}${tone.slice(1)}` as `boardTeal`];
};

// ---------- scene, links and text ----------

export type SceneParams = { viewBox: string; label?: string; role?: "img" | "group"; body: string; className?: string };
/** Wraps pieces in one svg. With a label it is an image or a group of links; without one it is hidden from readers. */
export const isoScene = ({ viewBox, label, role = "img", body, className = "iso" }: SceneParams): string => {
  if (role !== "img" && role !== "group") fail("role", role, "must be img or group");
  const named = label ? `role="${role}" aria-label="${escapeText(label)}"` : `aria-hidden="true"`;
  return `<svg class="${escapeText(className)}" viewBox="${escapeText(viewBox)}" ${named} xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
};

/** Wraps pieces in a link: the only `href` a piece writes is the one the caller passes here. */
export const isoLink = ({ href, label, body, className = "piece" }: { href: string; label: string; body: string; className?: string }): string => {
  if (!label.trim()) fail("label", label, "a link needs a label");
  // A page link: relative, http or https; never a script URL.
  // A browser drops tabs and line breaks and leading spaces before it reads the scheme, so a control character is refused.
  if (/[\u0000-\u001F\u007F]/.test(href)) fail("href", href, "must hold no control character, tab or line break");
  const clean = href.trimStart();
  if (/^[a-z][a-z0-9+.-]*:/i.test(clean) && !/^https?:/i.test(clean)) fail("href", href, "must be relative, http or https");
  return `<a href="${escapeText(href)}" class="${escapeText(className)}" aria-label="${escapeText(label)}">${body}</a>`;
};

export type PlaneTextParams = { text: string; x: number; y: number; z?: number; plane?: Plane; size?: number; colour?: string; anchor?: "start" | "middle" | "end"; mono?: boolean; weight?: 400 | 700; halo?: string };
/** A text lying on the board's top or standing on a front face, in the page's own font; `halo`, the board's top tone,
 * draws a band of that tone behind the letters, so a trace that passes under the name does not cross them. */
export const planeText = ({ text, x, y, z = 0, plane = "top", size = 22, colour = PANEL, anchor = "middle", mono = false, weight = 700, halo }: PlaneTextParams): string => {
  if (plane !== "top" && plane !== "front") fail("plane", plane, "must be top or front");
  if (anchor !== "start" && anchor !== "middle" && anchor !== "end") fail("anchor", anchor, "must be start, middle or end");
  if (weight !== 400 && weight !== 700) fail("weight", weight, "must be 400 or 700");
  positive("size", size);
  return `<text transform="${matrix(plane, x, y, z)}" font-size="${n(size)}" fill="${escapeText(colour)}" text-anchor="${anchor}" font-weight="${weight}"${halo ? ` stroke="${escapeText(halo)}" stroke-width="7" paint-order="stroke" stroke-linejoin="round"` : ""} class="${mono ? "iso-mono" : "iso-sans"}">${escapeText(text)}</text>`;
};

// ---------- board, traces ----------

export type BoardParams = { width: number; depth: number; height?: number; tone?: BoardTone; radius?: number };
/** The board: a rounded slab with its three faces in one tone, and one ink outline. */
export const board = ({ width, depth, height = 16, tone = "teal", radius = 22 }: BoardParams): string => {
  const t = boardTones(tone);
  positive("radius", radius);
  positive("width", width);
  positive("depth", depth);
  positive("height", height);
  if (width <= 2 * radius) fail("width", width, `must be larger than twice the corner radius ${radius}`);
  if (depth <= 2 * radius) fail("depth", depth, `must be larger than twice the corner radius ${radius}`);
  // The right face's straight part, over the extruded edge; the rounded corners keep the left tone.
  const right = flatPoly([P(width, radius, 0), P(width, depth - radius, 0), P(width, depth - radius, -height), P(width, radius, -height)], t.right);
  return slab(rrect(width, depth, radius), "top", 0, 0, -height, height, t.top, t.left, 3.5, right);
};

/** A copper pad with its hole, on the board's top. */
export const pad = ({ x, y, z = 0, r = 6, tone = "teal" }: { x: number; y: number; z?: number; r?: number; tone?: BoardTone }): string => {
  const t = boardTones(tone);
  positive("r", r);
  const [a, b] = P(x, y, z);
  return ellipseAt(x, y, z, r, t.copper) + `<ellipse cx="${n(a)}" cy="${n(b)}" rx="${n(r * 0.55)}" ry="${n(r * 0.32)}" fill="${t.hole}"/>`;
};

/** A screw head on the board's top. */
export const screw = ({ x, y }: { x: number; y: number }): string => {
  const [a, b] = P(x, y, 0);
  return ellipseAt(x, y, 0, 11, T.part.screw) + `<ellipse cx="${n(a)}" cy="${n(b)}" rx="${n(11 * 0.55)}" ry="${n(11 * 0.32)}" fill="${T.part.screwHole}"/>`;
};

const pathOf = (points: readonly Point[], z: number, flat: boolean): string =>
  "M" + points.map(([x, y]) => (flat ? [x, y] : P(x, y, z))).map(([a, b]) => `${n(a)} ${n(b)}`).join(" L");
const needPoints = (points: readonly Point[]): void => {
  if (points.length < 2) fail("points", points.length, "a trace needs at least two points");
  for (const [x, y] of points) {
    finite("x", x);
    finite("y", y);
  }
};

/** A copper trace with an ink edge; lit, it carries a white pulse, hidden (`stroke-dasharray` 0 100, opacity 0) until
 * the page's CSS shows and runs it, so a still image or a reader who asks for less motion sees the copper alone. */
export const trace = (points: readonly Point[], { lit = false, index = 0, tone = "teal", width = 5.5 }: { lit?: boolean; index?: number; tone?: BoardTone; width?: number } = {}): string => {
  positive("width", width);
  needPoints(points);
  const t = boardTones(tone);
  const d = pathOf(points, 0, false);
  const base =
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${n(width + 4)}" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${t.copper}" stroke-width="${n(width)}" stroke-linejoin="round"/>`;
  return lit ? base + `<path d="${d}" pathLength="100" class="iso-pulse" style="--i:${Math.trunc(finite("index", index))}" stroke-dasharray="0 100" opacity="0" fill="none" stroke="${WHITE}" stroke-width="${n(width + 3)}" stroke-linecap="round"/>` : base;
};

/** A parallel of a polyline, with mitred corners. */
const offset = (list: readonly Point[], dist: number): Point[] => {
  const segs = list.slice(1).map((end, i): [Point, Point] => {
    const [x1, y1] = list[i];
    const [x2, y2] = end;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const nx = (-(y2 - y1) / len) * dist;
    const ny = ((x2 - x1) / len) * dist;
    return [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny]];
  });
  const out: Point[] = [segs[0][0]];
  for (let i = 0; i < segs.length - 1; i++) {
    const [[x1, y1], [x2, y2]] = segs[i];
    const [[x3, y3], [x4, y4]] = segs[i + 1];
    const den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(den) < 1e-6) {
      out.push([x2, y2]);
      continue;
    }
    const a = x1 * y2 - y1 * x2;
    const b = x3 * y4 - y3 * x4;
    out.push([(a * (x3 - x4) - (x1 - x2) * b) / den, (a * (y3 - y4) - (y1 - y2) * b) / den]);
  }
  out.push(segs[segs.length - 1][1]);
  return out;
};

/** Parallel thin traces in the board tone's etching colour, each ending in a pad; flat, in page coordinates. */
export const bundle = (points: readonly Point[], count: number, gap: number, { tone = "teal", width = 4, flat = false }: { tone?: BoardTone; width?: number; flat?: boolean } = {}): string => {
  if (finite("gap", gap) < 0) fail("gap", gap, "must be 0 or more");
  positive("width", width);
  needPoints(points);
  if (!Number.isInteger(count) || count < 1) fail("count", count, "must be a whole number of 1 or more");
  const t = boardTones(tone);
  let s = "";
  for (let i = 0; i < count; i++) {
    const line = offset(points, (i - (count - 1) / 2) * gap);
    s += `<path d="${pathOf(line, 0, flat)}" fill="none" stroke="${t.etch}" stroke-width="${n(width)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const [ex, ey] = line[line.length - 1];
    s += flat
      ? `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(width * 1.5)}" fill="none" stroke="${t.etch}" stroke-width="${n(width)}"/>`
      : ellipseAt(ex, ey, 0, width * 1.5, t.etch);
  }
  return s;
};

// ---------- small parts ----------

export const socket = ({ x, y, width, depth = 26, height = 12 }: { x: number; y: number; width: number; depth?: number; height?: number }): string => {
  positive("height", height);
  positive("width", width);
  positive("depth", depth);
  const p = T.part;
  return (
    box(x, y, 0, width, depth, height, p.socketTop, p.socketLeft, p.socketRight) +
    `<polygon class="slot" points="${pts([P(x + 8, y + 8, height), P(x + width - 8, y + 8, height), P(x + width - 8, y + depth - 8, height), P(x + 8, y + depth - 8, height)])}" fill="${INK}"/>`
  );
};

export const ic = ({ x, y, width, depth, height = 12, pins = 5 }: { x: number; y: number; width: number; depth: number; height?: number; pins?: number }): string => {
  positive("height", height);
  positive("width", width);
  positive("depth", depth);
  if (!Number.isInteger(pins) || pins < 1) fail("pins", pins, "must be a whole number of 1 or more");
  const p = T.part;
  let s = "";
  for (let i = 0; i < pins; i++) {
    const at = x + (width * (i + 0.5)) / pins;
    s += `<polygon class="pin" points="${pts([P(at - 3, y + depth, 5), P(at + 3, y + depth, 5), P(at + 3, y + depth + 9, 0), P(at - 3, y + depth + 9, 0)])}" fill="${p.pin}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  const side = Math.max(2, Math.floor((pins * depth) / width));
  for (let i = 0; i < side; i++) {
    const at = y + (depth * (i + 0.5)) / side;
    s += poly([P(x + width, at - 3, 5), P(x + width, at + 3, 5), P(x + width + 9, at + 3, 0), P(x + width + 9, at - 3, 0)], p.pinSide, 1.6);
  }
  return s + box(x, y, 3, width, depth, height, p.icTop, p.socketLeft, p.socketRight, 2.6);
};

export const resistor = ({ x, y, width = 34 }: { x: number; y: number; width?: number }): string => {
  positive("width", width);
  const p = T.part;
  return (
    box(x, y, 0, width, 14, 9, p.bodyTop, p.bodyLeft, p.bodyRight, 2.4) +
    flatPoly([P(x + 10, y, 9), P(x + 16, y, 9), P(x + 16, y + 14, 9), P(x + 10, y + 14, 9)], T.boardTeal.copper) +
    flatPoly([P(x + 20, y, 9), P(x + 25, y, 9), P(x + 25, y + 14, 9), P(x + 20, y + 14, 9)], INK)
  );
};

export const capacitor = ({ x, y, radius = 12, height = 26 }: { x: number; y: number; radius?: number; height?: number }): string => {
  positive("radius", radius);
  positive("height", height);
  const [a, b] = P(x, y, 0);
  const rx = radius * 1.2247;
  const ry = radius * 0.7071;
  return (
    `<path d="M${n(a - rx)} ${n(b - height)} V${n(b)} A${n(rx)} ${n(ry)} 0 0 0 ${n(a + rx)} ${n(b)} V${n(b - height)} Z" fill="${T.part.capacitor}" stroke="${INK}" stroke-width="3"/>` +
    `<ellipse cx="${n(a)}" cy="${n(b - height)}" rx="${n(rx)}" ry="${n(ry)}" fill="${T.part.bodyTop}" stroke="${INK}" stroke-width="3"/>`
  );
};

/** A white chip with copper pins on its two visible sides. */
const chipBody = (x: number, y: number, w: number, d: number, h: number, cols = 7, rows = 7): string => {
  const p = T.part;
  let s = "";
  for (let i = 0; i < cols; i++) {
    const at = x + (w * (i + 0.5)) / cols;
    s += poly([P(at - 5, y + d, h * 0.45), P(at + 5, y + d, h * 0.45), P(at + 5, y + d + 16, 0), P(at - 5, y + d + 16, 0)], T.boardTeal.copper, 2.4);
  }
  for (let i = 0; i < rows; i++) {
    const at = y + (d * (i + 0.5)) / rows;
    s += poly([P(x + w, at - 5, h * 0.45), P(x + w, at + 5, h * 0.45), P(x + w + 16, at + 5, 0), P(x + w + 16, at - 5, 0)], p.copperSide, 2.4);
  }
  return s + box(x, y, 4, w, d, h - 4, p.chipTop, p.bodyLeft, p.bodyRight, 3.6);
};

/** The board's processor: a chip with a metal lid, with tenavu's Signature on it or without it (ADR 0028, rule 4). */
export const processor = ({ x, y, width, depth, height = 40, mark = false }: { x: number; y: number; width: number; depth: number; height?: number; mark?: boolean }): string => {
  if (finite("height", height) < 20) fail("height", height, "must be 20 or more, to hold the lid");
  if (finite("width", width) < 120) fail("width", width, "must be 120 or more, to hold the lid");
  if (finite("depth", depth) < 120) fail("depth", depth, "must be 120 or more, to hold the lid");
  const inset = 20;
  let s = chipBody(x, y, width, depth, height - 12);
  s += slab(rrect(width - 2 * inset, depth - 2 * inset, 14), "top", x + inset, y + inset, height - 12, 14, WHITE, T.part.bodyRight, 3);
  if (mark) {
    const k = 3.3;
    const { outline, moon } = LETTERS.tenavu;
    s += `<g class="mark" transform="${matrix("top", x + width / 2 - 15.6 * k, y + depth / 2 - 16.9 * k, height + 2)} scale(${k})"><path d="${outline}" fill="${INK}"/><circle cx="${moon[0]}" cy="${moon[1]}" r="3.35" fill="${T.boardTeal.top}"/></g>`;
  }
  return s;
};

// ---------- connector module ----------

/** tenavu's plug, simplified for a standing module: the body with its tab, no contacts. */
const PLUG = "M5.5 2 H26.5 Q29.5 2 29.5 5 V21.5 Q29.5 24 27 24 H23.5 V27 Q23.5 30 20.5 30 H11.5 Q8.5 30 8.5 27 V24 H5 Q2.5 24 2.5 21.5 V5 Q2.5 2 5.5 2 Z";

export type ModuleParams = { product: Product; x: number; y: number; z?: number; scale?: number; depth?: number };
/** A connector standing in its socket: tenavu's plug, pins down, its face in the product's tone with its sign. */
export const connectorModule = ({ product, x, y, z = 4, scale = 3, depth = 12 }: ModuleParams): string => {
  positive("depth", depth);
  if (!PRODUCTS.includes(product)) fail("product", product, `must be one of ${PRODUCTS.join(", ")}`);
  positive("scale", scale);
  const { face, edge } = T[product];
  const H = 30 * scale;
  const steps = 8;
  const at = (i: number) => `${matrix("front", x, y + (depth * i) / steps, z + H)} scale(${scale} ${-scale}) translate(0 -32)`;
  const copies = Array.from({ length: steps + 1 }, (_, i) => `<path d="${PLUG}" transform="${at(i)}"/>`).join("");
  const front = matrix("front", x, y + depth, z + H);
  return (
    `<g class="module" data-product="${product}"><g fill="${INK}" stroke="${INK}" stroke-width="${(6 / scale).toFixed(2)}" stroke-linejoin="round">${copies}</g><g fill="${edge}">${copies}</g>` +
    `<path d="${PLUG}" transform="${front} scale(${scale} ${-scale}) translate(0 -32)" fill="${face}" stroke="${INK}" stroke-width="${(2.6 / scale).toFixed(2)}"/>` +
    `<path class="sign" d="${SIGN_OUTLINES[SIGN_OF[product]]}" transform="${front} scale(${scale}) translate(2.9 3.2) scale(.82)" fill="${INK}" fill-rule="evenodd"/></g>`
  );
};

/** A free socket's module: the same plug as a dashed outline, filled at 8%. */
export const freeSocket = ({ x, y, z = 4, scale = 3, tone = "paper" }: { x: number; y: number; z?: number; scale?: number; tone?: "paper" | "ink" }): string => {
  if (tone !== "paper" && tone !== "ink") fail("tone", tone, "must be paper or ink");
  positive("scale", scale);
  const c = tone === "paper" ? PANEL : INK;
  return `<path class="free" d="${PLUG}" transform="${matrix("front", x, y + 6, z + 30 * scale)} scale(${scale} ${-scale}) translate(0 -32)" fill="${c}" fill-opacity="0.08" stroke="${c}" stroke-width="${(2.6 / scale).toFixed(2)}" stroke-dasharray="2.4 1.7" stroke-linecap="round"/>`;
};

// ---------- a piece with a state ----------

const SIGN_PATH: Record<PieceState, (cx: number, cy: number) => string> = {
  healthy: (cx, cy) => `<path class="sign-healthy" d="M${n(cx - 10)} ${n(cy + 1)} L${n(cx - 2)} ${n(cy + 9)} L${n(cx + 11)} ${n(cy - 8)}" fill="none" stroke="${tokens.brand.light.success}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  failure: (cx, cy) => `<path class="sign-failure" d="M${n(cx - 9)} ${n(cy - 9)} L${n(cx + 9)} ${n(cy + 9)} M${n(cx + 9)} ${n(cy - 9)} L${n(cx - 9)} ${n(cy + 9)}" stroke="${tokens.brand.light.failure}" stroke-width="7" stroke-linecap="round"/>`,
};
const checkState = (state: unknown): PieceState => (state === "healthy" || state === "failure" ? state : fail("state", state, "must be healthy or failure: the states a piece of a product page draws"));
/** The state's disc: white, with its sign in the state's text colour (ADR 0028, rule 3). */
const disc = (state: PieceState, cx: number, cy: number, r = 21): string =>
  `<circle class="disc" cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="${WHITE}" stroke="${INK}" stroke-width="3"/>` + SIGN_PATH[state](cx, cy);

/** A wire that ends in a part with a state: ink edge, the state's fill inside. */
export const stateWire = (points: readonly Point[], state: PieceState): string => {
  needPoints(points);
  const fill = tokens.color.state[checkState(state)];
  const d = pathOf(points, 0, false);
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="10"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="6"/>`;
};

/** A system outside the company: a box with its state's disc on the front. */
export const outsideSystem = ({ x, y, width = 110, depth = 110, height = 70, state }: { x: number; y: number; width?: number; depth?: number; height?: number; state: PieceState }): string => {
  positive("depth", depth);
  const s = checkState(state);
  positive("width", width);
  positive("height", height);
  const p = T.part;
  return box(x, y, 0, width, depth, height, p.outsideTop, p.outsideLeft, p.outsideRight, 3.4) + `<g transform="${matrix("front", x, y + depth, height)}">${disc(s, width / 2, height / 2)}</g>`;
};

// ---------- objects of a page ----------

export type ScreenLine = { text: string; accent?: boolean };
/** The Claude Code laptop: up to 5 lines of up to 18 characters on its screen, in the mono face. */
export const laptop = ({ x, y, width = 136, depth = 84, lines = [] }: { x: number; y: number; width?: number; depth?: number; lines?: readonly ScreenLine[] }): string => {
  positive("depth", depth);
  if (lines.length > 5) fail("lines", lines.length, "at most 5 lines");
  for (const line of lines) fits("lines", line.text, 18);
  positive("width", width);
  const o = T.object;
  let s = box(x, y, 0, width, depth, 8, o.laptopTop, o.laptopLeft, o.laptopRight);
  s += poly([P(x + 12, y + 16, 8), P(x + width - 12, y + 16, 8), P(x + width - 12, y + 50, 8), P(x + 12, y + 50, 8)], o.laptopLeft, 2);
  for (let i = 1; i < 3; i++) s += `<path d="${pathOf([[x + 12, y + 16 + i * 11.3], [x + width - 12, y + 16 + i * 11.3]], 8, false)}" stroke="${INK}" stroke-width="1.6"/>`;
  for (let i = 1; i < 9; i++) s += `<path d="${pathOf([[x + 12 + (i * (width - 24)) / 9, y + 16], [x + 12 + (i * (width - 24)) / 9, y + 50]], 8, false)}" stroke="${INK}" stroke-width="1.6"/>`;
  s += poly([P(x + width / 2 - 20, y + 56, 8), P(x + width / 2 + 20, y + 56, 8), P(x + width / 2 + 20, y + 76, 8), P(x + width / 2 - 20, y + 76, 8)], o.laptopScreen, 1.8);
  const H = width * 0.68;
  s += slab(rrect(width, H, 9), "front", x, y - 2, 8 + H, 8, o.laptopScreen, o.laptopRight);
  s += `<g transform="${matrix("front", x, y + 6, 8 + H)}"><rect x="8" y="8" width="${n(width - 16)}" height="${n(H - 16)}" rx="4" fill="${o.screen}" stroke="${INK}" stroke-width="2"/>`;
  lines.forEach((line, i) => {
    s += `<text x="15" y="${n(26 + i * 15.5)}" font-size="11" class="iso-mono" fill="${line.accent ? o.laptopScreen : PANEL}">${escapeText(line.text)}</text>`;
  });
  return s + "</g>";
};

/** Your rule, as a white card shaped like tenavu's plug, with one short line. */
export const ruleCard = ({ x, y, z = 16, scale = 3.8, text }: { x: number; y: number; z?: number; scale?: number; text: string }): string => {
  if (!text.trim()) fail("text", text, "a rule card needs a text");
  fits("text", text, 6);
  positive("scale", scale);
  const H = 30 * scale;
  const steps = 8;
  const at = (i: number) => `${matrix("front", x, y + (14 * i) / steps, z + H)} scale(${scale} ${-scale}) translate(0 -32)`;
  const copies = Array.from({ length: steps + 1 }, (_, i) => `<path d="${PLUG}" transform="${at(i)}"/>`).join("");
  const front = matrix("front", x, y + 14, z + H);
  return (
    `<g class="rule"><g fill="${INK}" stroke="${INK}" stroke-width="${(6 / scale).toFixed(2)}" stroke-linejoin="round">${copies}</g><g fill="${T.object.sheetRight}">${copies}</g>` +
    `<path d="${PLUG}" transform="${front} scale(${scale} ${-scale}) translate(0 -32)" fill="${WHITE}" stroke="${INK}" stroke-width="${(2.6 / scale).toFixed(2)}"/>` +
    `<g transform="${front} scale(${scale})"><text x="16" y="17.5" font-size="9.4" font-weight="700" text-anchor="middle" fill="${INK}" class="iso-sans">${escapeText(text)}</text>` +
    `<path d="M8 21.4 H24 M8 24.6 H19" stroke="${T.object.laptopRight}" stroke-width="1.5" stroke-linecap="round"/></g></g>`
  );
};

/** An open toolbox with a wrench, a screwdriver and a hammer, in the products' tones. */
export const toolbox = ({ x, y, width = 124, depth = 74, height = 50 }: { x: number; y: number; width?: number; depth?: number; height?: number }): string => {
  positive("depth", depth);
  positive("width", width);
  positive("height", height);
  const o = T.object;
  let s = box(x, y, 0, width, depth, height, o.boxTop, o.boxLeft, o.boxRight, 3.2);
  s += poly([P(x + 8, y + 8, height), P(x + width - 8, y + 8, height), P(x + width - 8, y + depth - 8, height), P(x + 8, y + depth - 8, height)], T.part.icTop, 2.4);
  const up = (path: string, xx: number, yy: number, face: string, edge: string, H = 64) => slab(path, "front", xx, yy, height - 12 + H, 8, face, edge, 2.6);
  s += up("M9 64 V30 C0 26 -2 12 7 5 V17 L14 21 L21 17 V5 C30 12 28 26 19 30 V64 Z", x + 14, y + 18, T.logger.face, T.logger.edge);
  s += up("M6 64 V34 H12 V64 Z", x + 57, y + 22, T.part.pin, T.part.pinSide);
  s += up("M2 4 Q2 0 6 0 H14 Q18 0 18 4 V32 Q18 36 14 36 H6 Q2 36 2 32 Z", x + 54, y + 22, T.audit.face, T.audit.edge, 70);
  s += up("M14 70 V22 H0 V6 H34 Q40 8 42 18 L34 22 H23 V70 Z", x + 80, y + 20, T.errors.face, T.errors.edge, 70);
  s += poly([P(x, y + depth, height), P(x + width, y + depth, height), P(x + width, y + depth, 0), P(x, y + depth, 0)], o.boxLeft, 3.2);
  s += poly([P(x, y + depth - 8, height), P(x + width, y + depth - 8, height), P(x + width, y + depth, height), P(x, y + depth, height)], o.boxTop, 2.6);
  s += `<g transform="${matrix("front", x, y + depth, height)}" stroke="${INK}" stroke-width="2.6"><path d="M0 16 H${n(width)}"/><rect x="20" y="9" width="16" height="16" rx="3" fill="${WHITE}"/><rect x="${n(width - 36)}" y="9" width="16" height="16" rx="3" fill="${WHITE}"/><rect x="${n(width / 2 - 14)}" y="28" width="28" height="11" rx="5.5" fill="${INK}"/></g>`;
  return s;
};

/** A safe with a dial and a keyhole: the Secure Properties, where the key stays. */
export const safe = ({ x, y, width = 104, depth = 92, height = 96 }: { x: number; y: number; width?: number; depth?: number; height?: number }): string => {
  positive("depth", depth);
  positive("width", width);
  positive("height", height);
  const o = T.object;
  let s = ([[6, depth - 20], [width - 22, depth - 20], [width - 22, 6]] as const).map(([a, b]) => box(x + a, y + b, 0, 16, 16, 8, INK, INK, INK, 1)).join("");
  s += box(x, y, 8, width, depth, height, o.boxTop, o.boxLeft, o.boxRight, 3.2);
  const w = width;
  const h = height;
  s += `<g transform="${matrix("front", x, y + depth, 8 + h)}"><rect x="12" y="12" width="${n(w - 24)}" height="${n(h - 24)}" rx="6" fill="${o.boxTop}" stroke="${INK}" stroke-width="3"/><circle cx="${n(w / 2)}" cy="${n(h / 2)}" r="21" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><circle cx="${n(w / 2)}" cy="${n(h / 2 - 5)}" r="6" fill="${INK}"/><path d="M${n(w / 2 - 4)} ${n(h / 2 - 3)} L${n(w / 2 - 7)} ${n(h / 2 + 12)} H${n(w / 2 + 7)} L${n(w / 2 + 4)} ${n(h / 2 - 3)} Z" fill="${INK}"/><path d="M12 30 h-5 M12 ${n(h - 30)} h-5" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g>`;
  return s;
};

/** Three stacked sheets, the top one with a cover panel: the blog. */
export const papers = ({ x, y, width = 118, depth = 92 }: { x: number; y: number; width?: number; depth?: number }): string => {
  positive("width", width);
  positive("depth", depth);
  const o = T.object;
  let s = ([[8, -7], [-3, 5], [0, 0]] as const).map(([a, b], i) => box(x + a, y + b, i * 6, width, depth, 6, WHITE, o.sheetLeft, o.sheetRight, 2.6)).join("");
  s += `<g transform="${matrix("top", x, y, 18)}"><rect x="9" y="9" width="${n(width - 18)}" height="46" fill="${o.skills}" stroke="${INK}" stroke-width="2.4"/><path d="M9 34 H36 M78 34 H${n(width - 9)}" stroke="${INK}" stroke-width="4"/><circle cx="38" cy="33" r="6.5" fill="${WHITE}" stroke="${INK}" stroke-width="3"/><circle cx="76" cy="33" r="6.5" fill="${WHITE}" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < 3; i++) s += `<path d="M9 ${70 + i * 10} H${n(width - 9 - (i === 2 ? 30 : 0))}" stroke="${INK}" stroke-width="3"/>`;
  return s + "</g>";
};

// ---------- the parts of a story ----------

/** An application: a white chip with copper pins, its name, when it has one, on its top. */
export const apiChip = ({ x, y, width = 134, depth = 96, height = 26, name }: { x: number; y: number; width?: number; depth?: number; height?: number; name?: string }): string => {
  positive("height", height);
  positive("width", width);
  positive("depth", depth);
  if (name !== undefined && !name.trim()) fail("name", name, "leave it out for a chip with no name");
  if (name !== undefined) fits("name", name, 14);
  const body = chipBody(x, y, width, depth, height, 5, 4);
  return name === undefined ? body : body + planeText({ text: name, x: x + width / 2, y: y + depth / 2 + 8, z: height, size: 21, colour: INK });
};

/** A queue: 2 to 6 cells one behind the other. A message in it is neutral. */
export const queue = ({ x, y, cells = 4, width = 106 }: { x: number; y: number; cells?: number; width?: number }): string => {
  if (!Number.isInteger(cells) || cells < 2 || cells > 6) fail("cells", cells, "must be a whole number from 2 to 6");
  positive("width", width);
  const p = T.part;
  return Array.from({ length: cells }, (_, i) => box(x, y + i * 26, 0, width, 16, 30, i === 0 ? WHITE : p.queue, p.queueLeft, p.queueRight, 2.6)).join("");
};

/** The client's phone, lying on the board: one line on its screen, and its state's disc when it has one. */
export const phone = ({ x, y, text, state }: { x: number; y: number; text: string; state?: PieceState }): string => {
  if (!text.trim()) fail("text", text, "a phone shows one line");
  fits("text", text, 18);
  const o = T.object;
  const words = text.split(" ");
  const half = Math.ceil(words.length / 2);
  const rows = words.length > 1 ? [words.slice(0, half).join(" "), words.slice(half).join(" ")] : [text];
  let s = box(x, y, 0, 130, 200, 10, o.screen, T.part.icTop, INK, 3.4);
  s += `<g transform="${matrix("top", x, y, 10)}"><rect x="10" y="12" width="110" height="176" rx="8" fill="${WHITE}" stroke="${INK}" stroke-width="2"/>`;
  if (state !== undefined) s += disc(checkState(state), 65, 62, 26);
  rows.forEach((row, i) => {
    s += `<text x="65" y="${124 + i * 24}" font-size="21" font-weight="700" text-anchor="middle" fill="${INK}" class="iso-sans">${escapeText(row)}</text>`;
  });
  return s + "</g>";
};
