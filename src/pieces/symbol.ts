// The marks of the brand family in their two forms (ADR 0021; change
// marks-in-two-forms, design D1 to D3 and "Geometry"). The Signature signs: a
// letter drawn as one line that ends at its moon, like a station. The Part is
// the subject: a piece of the motherboard (a chip, a network plug, a memory
// stick) with the same letter and moon cut out.
//
// Each letter is one outline of arcs and straight lines, held once in LETTERS.
// A Part is one path with holes (`fill-rule: evenodd`), so the ground shows
// through on any background. There is no mask: a mask needs an id, and two marks
// on one page would share it. A contact is a notch of the body's outline, not a
// hole: where a hole leaves the body, evenodd would paint it.
//
// What can go wrong: the schema rejects an unknown brand, form or sign. The
// relations reject a sign outside the tenavu Part, and a Part under 24 units,
// where its contacts and its letter no longer read.
import { drawn, el, g, type Drawn, type SvgNode } from "./node.ts";
import { surfaceParam, type SurfaceName } from "./ink.ts";
import { colour, num, pos, type Problem, type Schema } from "./params.ts";
import { definePiece } from "./piece.ts";

/** The marks of the brand family: the parent's `b`, and each product's initial (ADR 0013, ADR 0021). */
export const BRANDS = ["brunosouzas", "tenavu", "stackledger"] as const;
export type Brand = (typeof BRANDS)[number];
export type ProductBrand = Exclude<Brand, "brunosouzas">;
/** The two forms of a mark: the letter and its moon, or the piece of the motherboard. */
export const MARK_FORMS = ["signature", "part"] as const;
export type MarkForm = (typeof MARK_FORMS)[number];
/** The signs of tenavu's products, cut out of the plug in place of the letter and the moon. */
export const SIGNS = ["log", "errors", "audit", "contract", "breaker"] as const;
export type Sign = (typeof SIGNS)[number];

export type SymbolParams = { x: number; y: number; surface?: SurfaceName; scale?: number; brand?: Brand; form?: MarkForm; sign?: Sign };

/** The box of every mark, in units. */
const BOX = 32;
/** The smallest Part, in units: 24, the width of the signature of a cover. */
const PART_MIN = 24;
const MOON_RADIUS = 3.35;

type Letter = { readonly outline: string; readonly moon: readonly [number, number] };
/** Each brand's letter, its end cut by a circle 1.5 wider than the moon, and the moon's centre. */
export const LETTERS: Record<Brand, Letter> = {
  brunosouzas: {
    outline: "M5.5 8.556 V20.8 A9.9 9.9 0 1 0 10.5 12.198 V8.556 A4.85 4.85 0 0 1 5.5 8.556 Z M10.5 20.8 A4.9 4.9 0 1 1 20.3 20.8 A4.9 4.9 0 1 1 10.5 20.8 Z",
    moon: [8, 4.4],
  },
  tenavu: {
    outline:
      "M8.7 5.6 A2.5 2.5 0 0 1 13.7 5.6 V11 H18.785 A4.85 4.85 0 0 0 18.785 15.8 H13.7 V22.2 A3.5 3.5 0 0 0 17.2 25.7 H19.2 A2.5 2.5 0 0 1 19.2 30.7 H17.2 A8.5 8.5 0 0 1 8.7 22.2 V15.8 H6.6 A2.4 2.4 0 0 1 6.6 11 H8.7 Z",
    moon: [23, 13.4],
  },
  stackledger: {
    outline:
      "M17.53 11 H12.6 A5.7 5.7 0 0 0 10.744 22.089 L15.886 23.86 A1.1 1.1 0 0 1 15.528 26 H14.6 A6.2 6.2 0 0 1 10.615 24.549 A2.3 2.3 0 0 0 7.658 28.073 A10.8 10.8 0 0 0 14.6 30.6 H15.528 A5.7 5.7 0 0 0 17.384 19.511 L12.242 17.74 A1.1 1.1 0 0 1 12.6 15.6 H17.53 A4.85 4.85 0 0 1 17.53 11 Z",
    moon: [21.8, 13.3],
  },
};

type Body = { readonly outline: string; readonly scale: number; readonly dx: number; readonly dy: number };
/** Each brand's piece of the motherboard, its contacts cut as notches, and where the letter sits in it. */
const BODIES: Record<Brand, Body> = {
  // A chip with three pins on each side.
  brunosouzas: {
    outline:
      "M8 4 H9 V2 A1 1 0 0 1 10 1 H10.2 A1 1 0 0 1 11.2 2 V4 H14.9 V2 A1 1 0 0 1 15.9 1 H16.1 A1 1 0 0 1 17.1 2 V4 H20.8 V2 A1 1 0 0 1 21.8 1 H22 A1 1 0 0 1 " +
      "23 2 V4 H24 A4 4 0 0 1 28 8 V9 H30 A1 1 0 0 1 31 10 V10.2 A1 1 0 0 1 30 11.2 H28 V14.9 H30 A1 1 0 0 1 31 15.9 V16.1 A1 1 0 0 1 30 17.1 H28 V20.8 H30 " +
      "A1 1 0 0 1 31 21.8 V22 A1 1 0 0 1 30 23 H28 V24 A4 4 0 0 1 24 28 H23 V30 A1 1 0 0 1 22 31 H21.8 A1 1 0 0 1 20.8 30 V28 H17.1 V30 A1 1 0 0 1 16.1 31 " +
      "H15.9 A1 1 0 0 1 14.9 30 V28 H11.2 V30 A1 1 0 0 1 10.2 31 H10 A1 1 0 0 1 9 30 V28 H8 A4 4 0 0 1 4 24 V23 H2 A1 1 0 0 1 1 22 V21.8 A1 1 0 0 1 2 20.8 H4 " +
      "V17.1 H2 A1 1 0 0 1 1 16.1 V15.9 A1 1 0 0 1 2 14.9 H4 V11.2 H2 A1 1 0 0 1 1 10.2 V10 A1 1 0 0 1 2 9 H4 V8 A4 4 0 0 1 8 4 Z",
    scale: 0.66,
    dx: 6.12,
    dy: 5.52,
  },
  // A network plug with six contacts.
  tenavu: {
    outline:
      "M5.5 2 H7.425 V5.6 H8.575 V2 H10.625 V5.6 H11.775 V2 H13.825 V5.6 H14.975 V2 H17.025 V5.6 H18.175 V2 H20.225 V5.6 H21.375 V2 H23.425 V5.6 H24.575 V2 " +
      "H26.5 Q29.5 2 29.5 5 V21.5 Q29.5 24 27 24 H23.5 V27 Q23.5 30 20.5 30 H11.5 Q8.5 30 8.5 27 V24 H5 Q2.5 24 2.5 21.5 V5 Q2.5 2 5.5 2 Z",
    scale: 0.68,
    dx: 5.61,
    dy: 5.11,
  },
  // A memory stick with seven contacts.
  stackledger: {
    outline:
      "M2.5 6 H29.5 Q31.5 6 31.5 8 V12.4 A2 2 0 0 0 31.5 16.4 V26 H29.575 V23.2 H28.425 V26 H26.975 V23.2 H25.825 V26 H23.975 V23.2 H22.825 V26 H20.5 V23.6 " +
      "H17.4 V26 H13.175 V23.2 H12.025 V26 H10.175 V23.2 H9.025 V26 H7.175 V23.2 H6.025 V26 H4.175 V23.2 H3.025 V26 H0.5 V16.4 A2 2 0 0 0 0.5 12.4 V8 Q0.5 6 " +
      "2.5 6 Z",
    scale: 0.7,
    dx: 4.8,
    dy: 0.41,
  },
};

/** The outline of each sign's stroke, at its place in the plug. */
export const SIGN_OUTLINES: Record<Sign, string> = {
  log: "M10.2 7.1 H21.8 A1.7 1.7 0 0 1 21.8 10.5 H10.2 A1.7 1.7 0 0 1 10.2 7.1 Z M10.2 13.9 H21.8 A1.7 1.7 0 0 1 21.8 17.3 H10.2 A1.7 1.7 0 0 1 10.2 13.9 Z M10.2 20.7 H16.2 A1.7 1.7 0 0 1 16.2 24.1 H10.2 A1.7 1.7 0 0 1 10.2 20.7 Z",
  errors: "M17.46 7.995 L23.26 21.995 A1.58 1.58 0 0 1 21.8 24.18 L10.2 24.18 A1.58 1.58 0 0 1 8.74 21.995 L14.54 7.995 A1.58 1.58 0 0 1 17.46 7.995 Z M16 12.728 L19.435 21.02 L12.565 21.02 Z",
  audit: "M12.122 14.878 L14.701 17.457 L19.639 9.97 A1.87 1.87 0 0 1 22.761 12.03 L16.561 21.43 A1.87 1.87 0 0 1 13.678 21.722 L9.478 17.522 A1.87 1.87 0 0 1 12.122 14.878 Z",
  breaker: "M10.2 19.3 L11.325 19.3 L18.817 8.812 A1.7 1.7 0 0 1 21.583 10.788 L13.583 21.988 A1.7 1.7 0 0 1 12.2 22.7 L10.2 22.7 A1.7 1.7 0 0 1 10.2 19.3 Z M19.4 19.3 L21.8 19.3 A1.7 1.7 0 0 1 21.8 22.7 L19.4 22.7 A1.7 1.7 0 0 1 19.4 19.3 Z",
  contract: "M10.8 6.36 L17 6.36 A1.44 1.44 0 0 1 18.018 6.782 L22.218 10.982 A1.44 1.44 0 0 1 22.64 12 L22.64 22.8 A1.44 1.44 0 0 1 21.2 24.24 L10.8 24.24 A1.44 1.44 0 0 1 9.36 22.8 L9.36 7.8 A1.44 1.44 0 0 1 10.8 6.36 Z M12.24 9.24 L16.404 9.24 L19.76 12.596 L19.76 21.36 L12.24 21.36 Z",
};

const r3 = (value: number): number => Math.round(value * 1000) / 1000;

/** An outline of absolute M, L, H, V, A and Z commands, scaled by `k` and moved by (`dx`, `dy`). */
const placed = (d: string, { scale: k, dx, dy }: Omit<Body, "outline">): string =>
  d.replace(/([MLHVA])([^MLHVAZ]*)/g, (_, command: string, args: string) => {
    const v = args.trim().split(/\s+/).map(Number);
    const point = (x: number, y: number) => `${r3(x * k + dx)} ${r3(y * k + dy)}`;
    if (command === "H") return `H${r3(v[0] * k + dx)} `;
    if (command === "V") return `V${r3(v[0] * k + dy)} `;
    if (command === "A") return `A${r3(v[0] * k)} ${r3(v[1] * k)} ${v[2]} ${v[3]} ${v[4]} ${point(v[5], v[6])} `;
    return `${command}${point(v[0], v[1])} `;
  });

/** The moon as an outline, for a Part, where it is a hole. */
const moonOutline = ([cx, cy]: readonly [number, number]): string => {
  const r = MOON_RADIUS;
  return `M${r3(cx - r)} ${cy} A${r} ${r} 0 1 1 ${r3(cx + r)} ${cy} A${r} ${r} 0 1 1 ${r3(cx - r)} ${cy} Z`;
};

/** A Part's one path: the body, then the sign, or the letter and its moon, as holes. */
const partPath = (brand: Brand, sign?: Sign): string => {
  const body = BODIES[brand];
  const hole = sign ? SIGN_OUTLINES[sign] : placed(`${LETTERS[brand].outline} ${moonOutline(LETTERS[brand].moon)}`, body);
  return `${body.outline} ${hole}`;
};

const themeOf = (surface: SurfaceName): "light" | "dark" => (surface === "light" ? "light" : "dark");
/** The colour that says whose mark it is: the text colour for the parent, the product's accent for a product. */
const ownColour = (brand: Brand, surface: SurfaceName): string => colour(`brand.${themeOf(surface)}.${brand === "brunosouzas" ? "text" : `${brand}Accent`}`);

/** A brand's Signature in the 32 x 32 box: the letter in the text colour, then its moon. One drawing, shared by
 * `symbol` (a favicon, the signature of an image) and the family's link icons. */
export const signatureShapes = (brand: Brand, surface: SurfaceName): SvgNode[] => {
  const { outline, moon: [cx, cy] } = LETTERS[brand];
  return [
    el("path", { d: outline, fill: colour(`brand.${themeOf(surface)}.text`), "fill-rule": "evenodd" }),
    el("circle", { cx, cy, r: MOON_RADIUS, fill: ownColour(brand, surface) }),
  ];
};

const drawSymbol = ({ x, y, surface = "light", scale = 1, brand = "brunosouzas", sign, form = sign ? "part" : "signature" }: SymbolParams): Drawn => {
  const shapes =
    form === "part" ? [el("path", { d: partPath(brand, sign), fill: ownColour(brand, surface), "fill-rule": "evenodd" })] : signatureShapes(brand, surface);
  // A mark takes no outline from a frame: it would close the gap between the letter and its moon.
  return drawn([g({ transform: `translate(${x} ${y}) scale(${scale})`, stroke: "none" }, ...shapes)]);
};

/** Only the first refusal is reported: the brand, the form, then the size. */
const markProblems = ({ brand, form, sign, scale = 1 }: SymbolParams): Problem[] => {
  if (sign !== undefined && brand !== "tenavu") return [{ path: "sign", message: "only the tenavu mark takes a sign" }];
  if (sign !== undefined && form === "signature") return [{ path: "sign", message: "a sign needs the part" }];
  if ((form === "part" || sign !== undefined) && scale * BOX < PART_MIN) {
    return [{ path: form === "part" ? "scale" : "sign", message: `a part needs ${PART_MIN} units: use the signature below scale ${PART_MIN / BOX}` }];
  }
  return [];
};

/** A brand's mark in a 32 x 32 box before `scale`: its Signature, or its Part with `form: "part"` or a tenavu `sign`. */
export const symbol = definePiece<SymbolParams>(
  "symbol",
  {
    x: pos(),
    y: pos(),
    surface: surfaceParam,
    scale: num({ min: 0.1, max: 20 }),
    brand: { kind: "enum", values: BRANDS },
    form: { kind: "enum", values: MARK_FORMS },
    sign: { kind: "enum", values: SIGNS },
  } satisfies Schema,
  drawSymbol,
  markProblems,
);
