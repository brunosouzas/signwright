// Shared skin of the bank objects: porcelain white body, ink outline,
// near-black visor and amber eyes (ADR 0007, identity studio I2/I3). The first
// cast wore it too, until it left the package (ADR 0023).
//
// Why code, not a token: the three-segment path limit (ADR 0006) rules out
// `cast.<name>.<theme>.*`, and every object shares one skin anyway.
import { type SurfaceName } from "./ink.ts";
import { colour } from "./params.ts";

export type Skin = { readonly body: string; readonly outline: string; readonly visor: string; readonly eye: string };

const c = (path: string): string => colour(path);

/**
 * The resolved colours for one surface. The visor is deliberately not
 * the mirror of the outline: the approved sheets keep the screen face
 * near-black in both themes (contrast against the white body), so dark-theme
 * visor reads `brand.dark.bg`, not the light cream `brand.dark.text`.
 */
export const skin = (surface: SurfaceName): Skin =>
  surface === "light"
    ? { body: c("color.white"), outline: c("brand.light.text"), visor: c("brand.light.text"), eye: c("cast.eyes") }
    : { body: c("color.white"), outline: c("brand.dark.textMuted"), visor: c("brand.dark.bg"), eye: c("cast.eyes") };

/** `fill`/`stroke`/`stroke-width`/`stroke-linejoin` for an outlined body shape (the sheets' `ob()`). */
export const outlined = (s: Skin, width = 8) => ({ fill: s.body, stroke: s.outline, "stroke-width": width, "stroke-linejoin": "round" as const });
