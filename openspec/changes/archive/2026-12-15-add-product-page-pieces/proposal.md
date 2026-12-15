# Proposal: add-product-page-pieces

## Why

The new tenavu.com is drawn as one circuit board seen at an angle: connectors standing in sockets, free sockets, small parts and traces. The owner approved the home and nine page models in the studio on 2026-12-15 (SW-440). The site must build those drawings from this package, not from the studio's scripts, so that every product page uses the same pieces in its three sizes. The drawing breaks ADRs 0009, 0017 and 0021, so it comes with ADR 0028, a second language for product pages only.

## What changes

- ADR 0028 (proposed with this change): where the isometric language is used, how it is drawn, how colour and state read on it, and the connector as a module.
- A new subpath, `@brunosouzas/signwright/iso`: pure functions that return SVG text for a page's build, with no script.
- The pieces the approved models use: the projection and text on a plane, the scene and its links, the board in five tones, traces and the flat etching of a page's background, small parts, the processor with tenavu's Signature, the socket, the connector module and the free socket, the laptop, the rule card, the toolbox, the safe, the papers, and the parts of the home's story (an API chip, a queue, a phone and an outside system, the last two with a state).
- `npm-package`: the exports gain `./iso` (eleven subpaths).
- New `iso.*` tokens for the board, the products' tones, the copper and the small parts, and a palette check of `./iso` against them.
- `SIGN_OUTLINES` and `LETTERS` of `symbol.ts` become exported, so the module draws the same sign as the mark and the processor the same letter.

## Owner's answers at G1 (2026-12-15)

1. **The processor:** two forms of the piece, with tenavu's Signature and without it, so the site never draws a mark of its own.
2. **Product tones:** new tones, away from the state fills. From two measured options the owner chose option 2: Logger blue `#9CBDF5`, Errors magenta `#E79AD8`, Audit cyan `#84D6E8`, each at least 31 ΔE00 from every state fill and 17 from each other; the Skills' lavender becomes `#E9E6F7`.
3. **Small departures:** accepted. The queue's head cell becomes white, the phone keeps its ✓ disc as a state, and the story's green and red wires stay, as the trace that ends in a part with a state.

## Out of scope

- The scenes themselves (the home's hero, the catalogue board, the story): they are compositions and belong to the site (ADR 0028, rule 5).
- The circuit breaker's module: it joins with stage 4 of the restructure, with its own sign.
- Any change to covers, body diagrams, flow diagrams, marks, social images or the motion module.
- React components: the site's pages are static HTML.
- The site's change that uses the pieces (stage 3, in `tenavu/site`).

## Implicit requirements

- **Errors and invalid input:** an unknown product, a state that has no sign, a trace of fewer than two points, a non-finite coordinate and a non-positive size throw a `RangeError` that names the parameter and the value.
- **Limits:** taken from the models: a rule card holds one line of up to 6 characters, a laptop's screen up to 5 lines of 18, a phone one line of 18, a queue 2 to 6 cells. Longer text throws.
- **Repetition and idempotency:** every function is pure; the same arguments give the same text.
- **Concurrency:** n/a, pure functions with no shared state.
- **Security:** the output has no `<script>`, no `on*` attribute and no link except one the caller passes to `isoLink`; text passed in is escaped. Its words come from the page's approved text (ADR 0004); the site checks them, the package checks only that they fit.
- **Logs and observability:** n/a, a library with no runtime of its own.

## Documentation

- `docs/adr/0028-product-pages-in-isometric-view.md` (new) and the ADR index.
- `AGENTS.md`: Layout (`src/iso/`), Run locally (`npm run iso:sheet`), and the lines of ADRs 0009, 0017 and 0021 gain "except on product pages (ADR 0028)".
- `README.md`: the `./iso` subpath and its pieces.
- `docs/architecture.md`: the module map gains `src/iso/`.
- `docs/roadmap.md`: the change's line.
- Vault `10-personal/projects/signwright/`: after the merge, the changelog line.
