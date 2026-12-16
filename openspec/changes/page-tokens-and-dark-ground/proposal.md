# Page spacing tokens, and `pipe` and `flow` on a dark ground (SW-446)

## Why

The stackledger Workbench studio (SW-445, 2026-12-16) found three gaps that the owner triaged as core, because more than one site needs them (stackledger and tenavu.com):

1. The `site.*` layer has colours, fonts and a type scale, but no spacing or page grid, so each site writes its own spacing in px and rem (stackledger `gap: 1rem`, `padding: 0 1rem`, `--container: 1320px`; tenavu-site `gap: 24px`, `padding: 12px 16px`).
2. `pipe` has no `surface`: its casing is always `color.ink`, which vanishes on the dark page, so a site swaps it to `surface.dark.muted` by hand.
3. The `flow` format draws only on the light ground: on a dark page it leaves a cream slab (`color.panel`) with ink lines.

The Workbench module and the home grid stay a local recipe in stackledger; only these three gaps come here.

## What changes

- **Spacing and grid tokens.** `site.space` gains an eight-step scale (`xxs` 4 to `xxxl` 64) and `site.grid` the page values: `container` 1320, `gutter` 24, `margin` 16, and the two breakpoints of the Workbench contract, `breakpointSmall` 640 and `breakpointWide` 1024. All are `dimension` (px in CSS), like `site.fontSize`. `site` stays a closed group.
- **`pipe` on dark.** `pipe` takes `surface` (`light` default, `dark`); on dark its casing is `surface.dark.muted` (ADR 0009's dark ink rule). Light output is unchanged.
- **`flow` on a dark ground.** The cover command takes `--surface light|dark` (library: `CoverOptions.surface`) for a `flow` spec. On dark, the drawing takes the `surface.dark.*` colours, with boxes in the dark panel colour as `nodeBlock` does on dark (design.md); the light drawing is byte-identical to today's. The ids gain `dark`, so a page can hold both grounds.
- ADR 0020 is amended with the look on the dark ground.

## Out of scope

- The Workbench module, its 4/2/1 column grid and the home layout (stackledger's local recipe), and any change to stackledger or tenavu-site.
- A dark ground for the `board`, `diagram`, cover and banner formats: `--surface` with them is refused.
- A type for rem values, or changing `site.fontSize` and `site.heading`.
- One SVG that follows the page theme by itself (a media query inside the image): a page picks one file per ground, as it does per layout (ADR 0020, amended).

## Implicit requirements

- Errors and invalid input: a missing, extra or mistyped `site.space` or `site.grid` token fails the build (closed group); `pipe` refuses an unknown `surface`; `--surface` with no value, repeated, unknown, or with a format other than `flow` is refused (scenarios).
- Limits: the token values are fixed by scenario; the dark flow keeps every layout check of the light one, since geometry does not depend on the ground.
- Repetition and idempotency: the build and the command stay deterministic; the same options give byte-identical files.
- Concurrency: n/a, pure functions and a one-shot command.
- Security: n/a, no new input beyond two enums and fixed tokens.
- Logs and observability: n/a, no logs; problems are reported as today.

## Documentation

`README.md` (the `site.*` tokens, `pipe`'s `surface`, the flow's `--surface` and the options table), ADR 0020 (amended: the dark ground), `docs/roadmap.md` (this change). No new ADR: spacing tokens follow ADR 0006's site layer, and `pipe` follows ADR 0009's dark ink rule. Vault: none until stackledger adopts it (SW-445 phase 3).
