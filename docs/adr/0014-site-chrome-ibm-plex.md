# ADR 0014: Site chrome type is IBM Plex; illustration type stays Source

- Status: accepted; its split by role is superseded by [ADR 0022](0022-one-type-family-ibm-plex.md) (the images and the videos take IBM Plex too, since 0.24.0)
- Date: 2026-12-09
- Amends: [ADR 0006](0006-three-layer-tokens-and-brand-colour.md) (`site.font.*` values only)
- Does not supersede: [ADR 0008](0008-type-inside-the-image.md) (Source remains embedded in written SVGs)

## Context

The site-chrome studio (SW-377, spike `docs/spikes/2026-12-09-site-chrome-estudio/`) chose typography pair **T1 — IBM Plex** (Sans for UI/display, Serif for long reading, Mono for code) for brunosouzas.com, as part of leaving the Astroplate perception and opening the home (editorial C → integration flow A).

The package already splits type into two layers:

- `font.*` — faces drawn inside SVGs and Remotion (`font.sans`, `font.mono`, `font.serif`), subset-embedded per ADR 0008.
- `site.font.*` — CSS stacks the site theme consumes (`primary`, `secondary`, `mono`).

Until this ADR both layers named the Source superfamily. Changing illustration fonts would re-ship every cover and diagram (new subsets, new `fonts/` faces, OFL and hash pins). The studio decision was about **pages people read**, not about redrawing the catalogue.

## Options considered

1. **Site-only override.** brunosouzas.com loads IBM Plex in Astro and ignores or overrides `site.font.*`. Fastest for one site; the design system keeps saying Source for “site” tokens, so every other consumer and the token docs lie.
2. **Move everything to IBM Plex** (`font.*` and `site.font.*`, re-embed SVGs). One family everywhere; large release, breaks byte-identical covers, and fights ADR 0008 until a full migration.
3. **Split by role.** `site.font.*` becomes IBM Plex; `font.*` and ADR 0008 stay Source for written images and motion text.

## Decision

Option 3.

| Token | Role | Family |
|---|---|---|
| `site.font.primary` | Site chrome UI and sans body (`font-primary` / body text) | IBM Plex Sans |
| `site.font.secondary` | Site headings and long-form serif (`font-secondary` on `h1`–`h6`) | IBM Plex Serif |
| `site.font.mono` | Site code | IBM Plex Mono |
| `font.sans` / `font.mono` / `font.serif` | Pieces, covers, diagrams, Remotion | Source (unchanged, ADR 0008) |

Studio T1 named “Sans display, Serif body”; the shipped theme maps the other way around for reading comfort (Sans on body, Serif on titles). The token values are the three Plex families; which CSS variable carries body vs titles is the site’s theme, not a second ADR.

The site repository loads the Plex faces (for example Astro `fontProviders.google()` for IBM Plex Sans / Serif / Mono) so `--font-primary`, `--font-secondary` and `--font-mono` match these stacks. Share images and covers that render package SVGs continue to see Source inside the SVG.

## Consequences

- A new Signwright release that only changes `site.font.*` is enough for token consumers; brunosouzas.com still must point its `<Font>` providers at IBM Plex (SW-378).
- Illustration and video type do not change in this card. Migrating SVG embedding to Plex would be a separate ADR that supersedes or heavily amends 0008.
- stackledger and any other consumer of `site.font.*` pick up Plex on the next package bump; they load the faces themselves.
- Studio critique: `docs/spikes/2026-12-09-site-chrome-estudio/critique-2026-12-09.md` (home C→A, type T1).
