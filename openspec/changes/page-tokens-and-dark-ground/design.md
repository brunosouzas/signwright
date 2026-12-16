# Design: page-tokens-and-dark-ground

## 1. Spacing and grid values

Measured from the sites that need them (2026-12-16): stackledger writes 0.25, 0.5, 0.75, 1, 1.5, 2, 3 and 3.5 rem and a 1320 px container; tenavu-site writes 6, 8, 10, 12, 16, 20, 24, 28 and 48 px. An eight-step scale on 4 px holds most of them; the rest fall off it and a site moves them to the nearest step when it adopts the tokens: 6 → 4 or 8, 10 → 8 or 12, 20 → 16 or 24, 28 → 24 or 32, 56 (3.5 rem) → 48 or 64.

| Token | px | Token | px |
|---|---|---|---|
| `site.space.xxs` | 4 | `site.space.lg` | 24 |
| `site.space.xs` | 8 | `site.space.xl` | 32 |
| `site.space.sm` | 12 | `site.space.xxl` | 48 |
| `site.space.md` | 16 | `site.space.xxxl` | 64 |

`site.grid`: `container` 1320 (stackledger's), `gutter` 24 (tenavu-site's gap between cards; stackledger writes 16, `gap: 1rem`, and its Workbench module grid is new), `margin` 16 (the side padding of a page on a phone), `breakpointSmall` 640 and `breakpointWide` 1024 (the Workbench contract: one column below 640, two to 1024, four above; tenavu-site writes 700, 760, 860 and 900 today, so these are open at G1). A CSS custom property cannot be read inside `@media`, so a page restates the breakpoints there; the tokens hold them for TypeScript and JSON and name the value a page's CSS must match.

**px or rem.** The type `dimension` writes px, as `site.fontSize` does; `site.heading` is a unitless rem factor because it scales type. Spacing in px needs no new type and no `calc()` at every use. A rem form would need a new token type or the heading's `calc(var(--x) * 1rem)` pattern. Recommended: px (`dimension`); open at G1 (proposal, Open questions).

## 2. `pipe` on dark

`pipe` gains `surface` (`surfaceParam` of `ink.ts`) and draws its casing in `inkOf({ surface }).line`: `color.ink` on light, `surface.dark.muted` on dark. It takes no `inkScale`, since its widths are its own parameters. The palette test and the review sheet already walk every piece that takes `surface` on both surfaces.

## 3. `flow` on a dark ground

The geometry is the same on both grounds: layout and checks run once, and only `drawFlow` takes the ground's paint. Two candidates were rendered from the `dead-letter-path` fixture (scratch, not shipped):

- **A, dark boxes (recommended).** Boxes in `surface.dark.grid` over lanes in `surface.dark.panel`: a dark face with a muted outline and light words, as the diagram nodes are on dark (`nodeBlock` and `storeNode` faces are `surface.dark.panel`, ADR 0009's dark sticker). The flow's box is one step lighter than those, `surface.dark.grid`, so it stands out from its `surface.dark.panel` lane (1.46:1), as the white box stands out from the `color.ring` lane on light.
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

The main link takes `surface.dark.text`: ADR 0017 rule 1 already says arrows are ink, `surface.dark.text` on the dark surface, and idle outlines stay `surface.dark.muted`. Dark box faces depart from ADR 0009's white bodies and ADR 0017 rule 1 (an object with its own ink outline is white), as the diagram nodes already do on dark; the amendment of ADR 0020 says so for a flow on the dark ground. Contrast: `surface.dark.text` on the box face 10.1:1, `surface.dark.muted` on it 4.9:1, on the ground 7.9:1.

**One file per ground.** `--surface dark` writes one drawing; its ids end in `-dark` after the layout (`<id>[-<lang>][-standing]-dark`). A page that switches theme with a class (stackledger's `data-theme`) cannot drive a media query inside an `<img>`, so it picks the file, as it picks the layout.
