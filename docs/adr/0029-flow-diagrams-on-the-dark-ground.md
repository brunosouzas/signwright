# ADR 0029: A flow diagram can be drawn on the dark ground, with dark boxes

- Status: accepted (the owner, 2026-12-16, G1 of SW-446: "Ok, segue" on option A); built by the change `page-tokens-and-dark-ground` (SW-446)
- Date: 2026-12-16
- Amends, for a flow diagram on the dark ground only: [ADR 0020](0020-flow-diagrams-from-lanes-and-links.md) (rule 3, the look), [ADR 0009](0009-one-piece-grammar.md) (white bodies) and [ADR 0017](0017-colour-roles-orange-is-a-state.md) (rule 1, an object with its own ink outline is white)

## Context

The flow format of ADR 0020 draws on the light ground only. A site with a dark theme (stackledger's Workbench, tenavu.com) gets a cream slab with ink lines on its dark page. The stackledger Workbench studio (SW-445, 2026-12-16) triaged a dark ground as a gap of the package, not a local recipe: more than one site needs it.

## Options considered

1. **The light drawing in a frame.** No change here; the cream slab stays, which is the problem the studio named.
2. **White boxes on a dark ground (B).** The light drawing's boxes and words, only the ground and lanes dark. It keeps ADR 0009's white bodies, but six white slabs glare on a dark page.
3. **Dark boxes (A).** Boxes one step lighter than their lanes, a muted outline and light words, as the diagram nodes already are on dark (`nodeBlock` and `storeNode` faces are `surface.dark.panel`).

The owner chose from renders of the `dead-letter-path` fixture in both options.

## Decision

Option 3.

- **The ground is an option, not part of the spec.** One spec gives a drawing per layout and per ground; the command takes `--surface dark` (the library, `CoverOptions.surface`), and the ids end in `-dark`. The layout and its checks are the same on both grounds. A page picks the file for its theme, as it picks the layout: a media query inside an `<img>` cannot follow a theme switched by a class.
- **The colours on dark.** Ground `surface.dark.background`, lanes `surface.dark.panel`, boxes `surface.dark.grid` with a `surface.dark.muted` outline at the light widths, icons and notes muted, names `surface.dark.text`. The main path and the bold words of a link are `surface.dark.text`, as ADR 0017 rule 1 already says of arrows on the dark surface; other links, regular words and lane names muted.
- **A state keeps its colours.** The badge, its sign and its ink outline are those of the light drawing. A queue's held cell is drawn over the muted icon and outlined in ink: a mark over a state fill stays ink (ADR 0009), and muted on orange would vanish (1.02:1).

## Consequences

- A dark page shows a flow diagram without a slab; the light drawing is byte-identical to before.
- The `board`, `diagram`, cover and banner formats still draw on one ground; `--surface` with them is refused, until a page needs one.
- `pipe` follows ADR 0009's dark ink rule in the same change (its casing is `surface.dark.muted` on dark); that needs no amendment.
