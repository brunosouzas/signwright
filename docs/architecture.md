# Architecture

One token source and a library of pure drawing functions, published as an npm package, with the circuit board motion module (`./motion`), the scroll stories of a page (`./scroll`), the isometric pieces of a product page (`./iso`) and other motion components that stay in this repository. The video scenes live in the private repository `brunosouzas/brunosouzas-videos` ([ADR 0012](adr/0012-videos-in-their-own-repository.md)). The [README](../README.md) owns usage, commands, the pieces and the motion components; [release.md](release.md) owns releases.

## Context

```mermaid
flowchart LR
  repo["this repository"]
  actions["GitHub Actions<br/>CI and release"]
  npm["npm<br/>@brunosouzas/signwright"]
  site["brunosouzas.com"]
  ledger["stackledger"]
  articles["published articles<br/>(source of on-screen words)"]
  videos["brunosouzas-videos<br/>video scenes"]

  articles --> repo
  repo --> actions
  actions -->|release.yml, owner approval| npm
  npm --> site
  npm --> ledger
  npm --> videos
```

## How the parts depend on each other

```mermaid
flowchart LR
  src["tokens/source.json"] -->|npm run tokens| gen["tokens/generated"]
  gen --> pieces["src/pieces"]
  gen --> brand["src/brand"]
  gen --> circuit["src/brand/circuit<br/>./motion"]
  gen -->|variables| scroll["src/scroll<br/>./scroll, ./scroll.css"]
  circuit -.->|a page renders it into| scroll
  pieces --> cover["scripts/cover.ts"]
  fonts["src/fonts and fonts/"] --> cover
```

`src/pieces` has no React in its root entry and reads only the generated tokens, so the same node tree becomes an SVG file or React elements.

## Main flow: write an image from a spec

```mermaid
sequenceDiagram
  actor C as Caller
  participant K as signwright-cover
  participant V as pieces/cover.ts
  participant F as fonts/embed.ts
  participant O as Output file
  C->>K: spec.json, --out, optional --lang
  K->>V: validate the spec
  V-->>K: every problem by JSON path, or valid
  K->>V: coverTree
  V-->>K: SVG node tree
  K->>F: embedFonts
  F-->>K: tree with the font subsets
  K->>O: toSvg, write the file
  Note over K,O: on any problem it exits 1 and writes nothing
```

## Module map

Kept by hand: update it in the pull request that adds, moves or removes a module.

| Path | Responsibility |
|---|---|
| `tokens/source.json`, `tokens/generated/` | The only place token values are written, and the committed CSS, TypeScript and JSON exports |
| `scripts/tokens.ts` | Validates the source and generates the exports |
| `src/pieces/` | Illustration pieces, node tree, parameter schemas, SVG and React renderers, `pose`, cover specs |
| `src/pieces/board.ts`, `board-symbols.ts`, `trace-steps.ts` | The board's parts on a cover and in a board diagram (ADR 0025, ADR 0026), the symbols of a chip, and the 45 degree rule that a trace and a cover's `traces` share |
| `src/pieces/board-diagram.ts`, `board-format.ts` | The three pieces of a board diagram (a panel, an arrow, words), and the `board` format (ADR 0026): its checks and its two drawings |
| `src/pieces/entry.ts` | One entry of a spec's `pieces`: its problems and its drawing, for every format that has them |
| `src/pieces/flow/` | The `flow` format (ADR 0020): `spec.ts` the keys and references, `measure.ts` the width of words (a board diagram uses it too) and their rows, `layout.ts` the wide and standing places, `route.ts` the ways of the links, `check.ts` the words of the links and what they touch, `draw.ts` the drawing, on the light or the dark ground (ADR 0029). `advances.ts` is a generated table |
| `src/fonts/`, `fonts/` | Font subsets embedded in a written SVG |
| `src/brand/circuit/` | The circuit board of the EIP videos: palette, trace weights, camera, traces, the board (`chrome.tsx`), the parts (`parts.tsx`), the mechanisms on the trace (`mechanisms.tsx`), the objects of a story (`objects.tsx`), the signs (`signs.tsx`) and the `Builder` timeline engine; published as `./motion`, React only ([grammar](circuit-board.md), ADR 0015, ADR 0016, ADR 0018, ADR 0027) |
| `src/scroll/` | The scroll stories of a page (ADR 0019): `index.ts` the three behaviours, when a box plays and the reader's place, `drawing.ts` the steps of a drawing and the phone's camera, `media.ts` the window sizes, `scroll.css` the layout; published as `./scroll` and `./scroll.css`, browser only, no React ([guide](scroll-stories.md)) |
| `src/brand/` (the rest) | Remotion components and their frame logic; not in the package, and no video uses it (ADR 0016) |
| `scripts/cover.ts`, `pieces-sheet.ts`, `png.ts` | Image commands |
| `scripts/advances.ts` | Writes the flow format's table of letter widths from `fonts/`; a test fails when the two differ |
| `scripts/freeze-*.ts` | Write the frozen fixtures that tests compare against |
| `scripts/release-detect.mjs`, `check-release-tag.mjs`, `release-publish.sh` | Release steps |
| `src/iso/` | The isometric pieces of a product page (ADR 0028): pure functions that return SVG text, from `iso.*` tokens; published as `./iso`, no script, no React ([README](../README.md#product-page-pieces)) |
| `test/` | vitest suites: pieces, tokens, scripts, brand, scroll and iso (in `jsdom`), package |
| `openspec/` | Specs and changes |

## Decisions

Status and amendments are in the [ADR index](adr/README.md).

- [ADR 0001](adr/0001-remotion-for-motion.md): animated explainers are code, rendered with Remotion.
- [ADR 0002](adr/0002-one-token-source.md): one token source with generated exports.
- [ADR 0003](adr/0003-visual-language-and-colour-meaning.md): the first visual language and fixed colour meanings; superseded by 0006 and amended by 0008 and 0009.
- [ADR 0004](adr/0004-scenes-illustrate-published-articles.md): on-screen words come from an approved source.
- [ADR 0005](adr/0005-neutral-videos-and-the-cast.md): language-neutral videos by default; its cast is superseded by 0007, and that one by 0023.
- [ADR 0006](adr/0006-three-layer-tokens-and-brand-colour.md): three token layers and the brand colour roles.
- [ADR 0007](adr/0007-mira-and-the-pillar-cast.md): Mira and the pillar characters, the first cast; superseded by 0023, and out of the package since 0.24.0.
- [ADR 0008](adr/0008-type-inside-the-image.md): a written SVG carries its own font subset; its faces are IBM Plex since 0022.
- [ADR 0009](adr/0009-one-piece-grammar.md): one grammar for every piece.
- [ADR 0012](adr/0012-videos-in-their-own-repository.md): the video scenes live in their own repository; the motion components stay here.
- [ADR 0015](adr/0015-circuit-board-module.md): the circuit board is a motion module; its scenes are videos.
- [ADR 0016](adr/0016-motion-subpath-starts-with-the-board.md): `./motion` starts with the circuit board, without Remotion.
- [ADR 0019](adr/0019-scroll-behaviours.md): three scroll behaviours for the pages that earn them, in `./scroll` (SW-414).
- [ADR 0028](adr/0028-product-pages-in-isometric-view.md): product pages drawn in an isometric view, a second language for them only, in `./iso` (SW-440).
- [ADR 0022](adr/0022-one-type-family-ibm-plex.md): one type family, IBM Plex, in the site, the images and the videos (SW-406).
- [ADR 0023](adr/0023-the-first-cast-retires.md): the first cast leaves the package; the next characters are the board's parts (SW-416).
- [ADR 0024](adr/0024-how-a-part-enters-the-board.md): a part enters the board with a second video or an approved sheet (SW-411).
- [ADR 0025](adr/0025-covers-on-the-board.md): the covers of the site are drawn with the board's parts (SW-417).
- [ADR 0026](adr/0026-states-and-sequences-on-the-board.md): states and sequences are drawn with the board's parts, by hand, wide and standing in one spec (SW-418).
- [ADR 0027](adr/0027-objects-of-a-story-on-the-board.md): the board also holds the objects of a story, and a stamp's word is its sign (SW-438).
