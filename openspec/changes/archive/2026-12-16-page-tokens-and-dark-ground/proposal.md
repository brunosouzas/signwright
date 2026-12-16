# Page spacing tokens, and `pipe` and `flow` on a dark ground (SW-446)

## Why

The stackledger Workbench studio (SW-445, 2026-12-16) found three gaps that the owner triaged as core, because more than one site needs them (stackledger and tenavu.com):

1. The `site.*` layer has colours, fonts and a type scale, but no spacing or page grid, so each site writes its own spacing in px and rem (stackledger `gap: 1rem`, `padding: 0 1rem`, `--container: 1320px`; tenavu-site `gap: 24px`, `padding: 12px 16px`).
2. `pipe` has no `surface`: its casing is always `color.ink`, which vanishes on the dark page, so a site swaps it to `surface.dark.muted` by hand.
3. The `flow` format draws only on the light ground: on a dark page it leaves a cream slab (`color.panel`) with ink lines.

The Workbench module and the home grid stay a local recipe in stackledger; only these three gaps come here.

## What changes

- **Spacing and grid tokens.** `site.space` gains an eight-step scale (`xxs` 4 to `xxxl` 64) and `site.grid` the page values: `container` 1320, `gutter` 24 and `margin` 16. All are `dimension` (px in CSS), like `site.fontSize`. `site` stays a closed group. No breakpoint: the only ones asked for (640 and 1024) are the Workbench recipe's.
- **`pipe` on dark.** `pipe` takes `surface` (`light` default, `dark`); on dark its casing is `surface.dark.muted` (ADR 0009's dark ink rule). Light output is unchanged.
- **`flow` on a dark ground.** The cover command takes `--surface light|dark` (library: `CoverOptions.surface`) for a `flow` spec. On dark, the drawing takes the `surface.dark.*` colours: lanes in `surface.dark.panel` and boxes in `surface.dark.grid`, a dark face with a muted outline as the diagram nodes have on dark (design.md); the light drawing is byte-identical to today's. The ids gain `dark`, so a page can hold both grounds.
- A new ADR, 0029, decides the flow on the dark ground. It amends ADR 0020 (the look), ADR 0009 (white bodies) and ADR 0017 rule 1 (an outlined object is white) for a flow on that ground, as the diagram nodes already depart on dark; their headers and `docs/adr/README.md` rows say so.

## Out of scope

- The Workbench module, its 4/2/1 column grid and the home layout (stackledger's local recipe), and any change to stackledger or tenavu-site.
- A dark ground for every format but `flow`: `--surface` with any other is refused.
- A type for rem values, or changing `site.fontSize` and `site.heading`.
- Breakpoint tokens (the Workbench's 640 and 1024 stay in stackledger's recipe; G1 question 2).
- A check of `CoverOptions.surface` or `CoverOptions.layout` given to the library with a value outside its type: the library trusts its typed options, as it does for `layout` today; the command checks what a person types.
- One SVG that follows the page theme by itself (a media query inside the image): a page picks one file per ground, as it does per layout (ADR 0020, amended).

## Open questions (G1)

1. **Spacing in px or rem.** Recommended: px (`dimension`), as `site.fontSize`; no new token type, no `calc()` at each use. Alternative: a rem factor like `site.heading` (`calc(var(--ds-site-space-md) * 1rem)`). Changes the scenario "Measured spacing and grid".
2. **The scale, the grid values and breakpoints.** Recommended: the eight steps and the three grid values of design.md §1, and no breakpoint token: the only breakpoints asked for (640, 1024) are the Workbench recipe's, tenavu-site uses 520, 700, 900 and 1000 and stackledger 768, and a CSS variable cannot be read inside `@media`. Alternative: add `site.grid.breakpointSmall` 640 and `breakpointWide` 1024, which pulls a value of the local recipe into core. Changes "Measured spacing and grid".
3. **Boxes on the dark flow.** Recommended: A, dark boxes (`surface.dark.grid`). Alternative: B, white boxes as on light (stills of both at G1). Changes "Dark boxes", "A box without icon or note on dark" and "Same geometry on dark".

## Implicit requirements

- Errors and invalid input: a missing, extra or mistyped `site.space` or `site.grid` token fails the build (closed group); `pipe` refuses an unknown `surface`; `--surface` with no value, repeated, unknown, or with a format other than `flow` is refused (scenarios).
- Limits: "Boxes on the dark ground" and "Links and words on the dark ground" take no input of their own, so they have boundary scenarios (a box without icon or note, a link without words) and no error scenario; the ground's errors are cover-cli "Surface choice". The token values are fixed by scenario; the dark flow keeps every layout check of the light one, since geometry does not depend on the ground.
- Repetition and idempotency: the build and the command stay deterministic; the same options give byte-identical files.
- Concurrency: n/a, pure functions and a one-shot command.
- Security: n/a, no new input beyond two enums and fixed tokens.
- Logs and observability: n/a, no logs; problems are reported as today.

## Documentation

`README.md` (the `site.*` tokens, `pipe`'s `surface`, the flow's `--surface` and the options table), a new ADR 0029 (the flow on the dark ground; AGENTS.md: a change that contradicts an ADR needs a new one) with "Amended by" lines in ADR 0009, 0017 and 0020 and their rows in `docs/adr/README.md`, `docs/roadmap.md` (this change). Spacing tokens follow ADR 0006's site layer and `pipe` ADR 0009's dark ink rule: no ADR for them. `docs/roadmap.md`: the line "A dark-surface body diagram (not asked by the designer, AB#173)" under out of scope changes, since this builds it for the flow format. Vault: none until stackledger adopts it (SW-445 phase 3).
