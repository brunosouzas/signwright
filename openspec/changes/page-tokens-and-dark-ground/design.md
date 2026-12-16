# Design: page-tokens-and-dark-ground

## 1. Spacing and grid values

Measured from the sites that need them (2026-12-16): stackledger writes 0.25, 0.5, 0.75, 1, 1.5, 2, 3 and 3.5 rem and a 1320 px container; tenavu-site writes 6, 8, 10, 12, 16, 20, 24, 28 and 48 px. A 4-px scale covers both with eight steps:

| Token | px | Token | px |
|---|---|---|---|
| `site.space.xxs` | 4 | `site.space.lg` | 24 |
| `site.space.xs` | 8 | `site.space.xl` | 32 |
| `site.space.sm` | 12 | `site.space.xxl` | 48 |
| `site.space.md` | 16 | `site.space.xxxl` | 64 |

`site.grid`: `container` 1320 (stackledger's), `gutter` 24 (the gap between modules in both sites), `margin` 16 (the side padding of a page on a phone), `breakpointSmall` 640 and `breakpointWide` 1024 (the Workbench contract: one column below 640, two to 1024, four above). A CSS custom property cannot be read inside `@media`, so a page restates the breakpoints there; the tokens hold them for TypeScript and JSON and name the value a page's CSS must match.

**px or rem.** The type `dimension` writes px, as `site.fontSize` does; `site.heading` is a unitless rem factor because it scales type. Spacing in px needs no new type and no `calc()` at every use. A rem form would need a new token type or the heading's `calc(var(--x) * 1rem)` pattern. Chosen: px (`dimension`); open at G1.

## 2. `pipe` on dark

`pipe` gains `surface` (`surfaceParam` of `ink.ts`) and draws its casing in `inkOf({ surface }).line`: `color.ink` on light, `surface.dark.muted` on dark. It takes no `inkScale`, since its widths are its own parameters. The palette test and the review sheet already walk every piece that takes `surface` on both surfaces.

## 3. `flow` on a dark ground

The geometry is the same on both grounds: layout and checks run once, and only `drawFlow` takes the ground's paint. Two candidates were rendered from the `dead-letter-path` fixture (scratch, not shipped):

- **A, dark boxes (chosen).** Boxes in `surface.dark.grid` over lanes in `surface.dark.panel`, as `nodeBlock` draws on dark (a dark face, a muted outline, light words). The drawing sits in the page as the stackledger map does.
- **B, white boxes.** The light drawing's boxes on a dark ground. Simpler, but six white slabs glare on a dark page, which is the problem the studio named.

| Part | Light (today) | Dark |
|---|---|---|
| Ground rect | `color.panel` | `surface.dark.background` |
| Lane panel | `color.ring` | `surface.dark.panel` |
| Box face | `color.white` | `surface.dark.grid` |
| Box outline, icon strokes | `color.ink` | `surface.dark.muted` |
| Name; note | `color.ink`; `surface.light.muted` | `surface.dark.text`; `surface.dark.muted` |
| Main link and head; other link | `color.ink`; `surface.light.muted` | `surface.dark.text`; `surface.dark.muted` |
| Link words, bold; regular | `color.ink`; `surface.light.muted` | `surface.dark.text`; `surface.dark.muted` |
| Lane name | `surface.light.muted` | `surface.dark.muted` |
| State badge, queue cell | state fill, ink sign and outline | unchanged |

The main link takes `surface.dark.text`, not the muted line of ADR 0009's dark ink rule: with both in muted grey the main path would be told only by 3 against 2 units of width. ADR 0020 records this as its own amendment. Contrast: `surface.dark.text` on the box face 10.1:1, `surface.dark.muted` on it 4.9:1, on the ground 7.9:1.

**One file per ground.** `--surface dark` writes one drawing; its ids end in `-dark` after the layout (`<id>[-<lang>][-standing]-dark`). A page that switches theme with a class (stackledger's `data-theme`) cannot drive a media query inside an `<img>`, so it picks the file, as it picks the layout.
