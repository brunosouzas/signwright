# Design: page-tokens-and-dark-ground

## 1. Spacing and grid values

Method (2026-12-16): every px and rem value of `gap`, `padding` and `margin` (and their sides) in the `.css` and `.astro` files under `src/` of stackledger's `site/` (90dfa50) and tenavu-site (ce78bdf), counted per use; rem at 16 px.

- stackledger: 62 of 90 uses are on the scale below (1 rem 19, 1.5 rem 12, 0.5 rem 11, 0.75 rem 6, 0.25 rem 6, 2 rem 4, 3 rem 2, 4 rem 1, 12 px 1). Off it: 0.4 rem (6), 1.25 rem (5), 2.5 rem, 1.2 rem, 0.6 rem, 0.3 rem, 0.35 rem (2 each), and single uses of 3.5, 2.2, 1.4, 0.9, 0.85 and 0.2 rem.
- tenavu-site: 104 of 278 uses are on the scale (16 px 30, 12 px 24, 8 px 23, 24 px 10, 4 px 7, 48 px 6, 32 px 3, 64 px 1). Off it: 10 px (32), 14 px (23), 6 px (19), 20 px (17), 18 px (12), 22 px (9), 40 and 28 px (8 each), 56 px (7), and 2 to 120 px in 37 more uses.

Neither site has a scale today, so no scale covers it. The eight steps on 4 px below hold the commonest values of both; a site moves the rest to the nearest step when it adopts the tokens (that is the point of SW-446: stop inventing spacing), and its own review judges the result.

| Token | px | Token | px |
|---|---|---|---|
| `site.space.xxs` | 4 | `site.space.lg` | 24 |
| `site.space.xs` | 8 | `site.space.xl` | 32 |
| `site.space.sm` | 12 | `site.space.xxl` | 48 |
| `site.space.md` | 16 | `site.space.xxxl` | 64 |

`site.grid`: `container` 1320 (stackledger's `--container`), `gutter` 24 (tenavu-site's gap between cards, and stackledger's 1.5 rem column gaps; stackledger also writes 16, `gap: 1rem`, inside lists), `margin` 16 (the side padding of a page on a phone, stackledger's `padding: 0 1rem`).

**No breakpoints.** The only ones asked for, 640 and 1024, are the Workbench module grid, a local recipe of stackledger. Today tenavu-site's media queries are at 520, 700, 900 and 1000 px and stackledger's at 768; and a CSS custom property cannot be read inside `@media`, so a token would only be restated there. G1 question 2 keeps them as the alternative.

**px or rem.** The type `dimension` writes px, as `site.fontSize` does; `site.heading` is a unitless rem factor because it scales type. Spacing in px needs no new type and no `calc()` at every use. A rem form would need a new token type or the heading's `calc(var(--x) * 1rem)` pattern. Recommended: px (`dimension`); G1 question 1.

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
| State badge | state fill, ink sign and outline | unchanged |
| Held queue cell | state fill under the ink icon | state fill drawn over the muted icon, outlined `color.ink` (ADR 0009: a mark over a state fill stays ink; muted on orange is 1.02:1) |

The main link takes `surface.dark.text`: ADR 0017 rule 1 already says arrows are ink, `surface.dark.text` on the dark surface, and idle outlines stay `surface.dark.muted`. Dark box faces depart from ADR 0009's white bodies and ADR 0017 rule 1 (an object with its own ink outline is white), as the diagram nodes already do on dark (`metro.ts` and `diagram.ts` fill them `s.panel`). AGENTS.md asks a new ADR for a change that contradicts one, so ADR 0029 decides the flow on the dark ground and amends 0009, 0017 and 0020 for it. Contrast: `surface.dark.text` on the box face 10.1:1, `surface.dark.muted` on it 4.9:1, on the ground 7.9:1.

**One file per ground.** `--surface dark` writes one drawing; its ids end in `-dark` after the layout (`<id>[-<lang>][-standing]-dark`). A page that switches theme with a class (stackledger's `data-theme`) cannot drive a media query inside an `<img>`, so it picks the file, as it picks the layout.
