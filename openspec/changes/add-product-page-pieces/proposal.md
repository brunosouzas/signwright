# Proposal: add-product-page-pieces

## Why

The new tenavu.com is drawn as one circuit board seen at an angle: connectors standing in sockets, free sockets, small parts and traces. The owner approved the home and nine page models in the studio on 2026-12-15 (SW-440). The site must build those drawings from this package, not from the studio's scripts, so that every product page uses the same pieces in its three sizes. The drawing breaks ADRs 0009, 0017 and 0021, so it comes with ADR 0028, a second language for product pages only.

## What changes

- ADR 0028 (proposed with this change): where the isometric language is used, how it is drawn, how colour and state read on it, and the connector as a module.
- A new subpath, `@brunosouzas/signwright/iso`: pure functions that return SVG text for a page's build, with no script.
- The pieces the approved models use: the projection, the board, traces, small parts, the socket, the connector module and the free socket, the laptop, the rule card, the toolbox, the safe, the papers, and the parts of the home's story (an API chip, a queue, a phone, an outside system with its state).
- New `iso.*` tokens for the board, the products' tones, the copper and the small parts, and a palette check of `./iso` against them.
- `SIGN_OUTLINES` of `symbol.ts` becomes exported, so the module draws the same sign as the mark.

## Out of scope

- The scenes themselves (the home's hero, the catalogue board, the story): they are compositions and belong to the site (ADR 0028, rule 5).
- The circuit breaker's module: it joins with stage 4 of the restructure, with its own sign.
- Any change to covers, body diagrams, flow diagrams, marks, social images or the motion module.
- React components: the site's pages are static HTML.
- The site's change that uses the pieces (stage 3, in `tenavu/site`).

## Implicit requirements

- **Errors and invalid input:** an unknown product, a state that has no sign, a trace of fewer than two points, a non-finite coordinate and a non-positive size throw a `RangeError` that names the parameter and the value.
- **Limits:** the rule card holds one short line (at most 6 characters); the laptop's screen at most 4 lines of 18 characters. Longer text throws.
- **Repetition and idempotency:** every function is pure; the same arguments give the same text.
- **Concurrency:** n/a, pure functions with no shared state.
- **Security:** the output has no `<script>`, no `on*` attribute and no external reference; text passed in is escaped.
- **Logs and observability:** n/a, a library with no runtime of its own.

## Documentation

- `docs/adr/0028-product-pages-in-isometric-view.md` (new) and the ADR index.
- `README.md`: the `./iso` subpath and its pieces.
- `docs/architecture.md`: the module map gains `src/iso/`.
- `docs/roadmap.md`: the change's line.
- Vault `10-personal/projects/signwright/`: after the merge, the changelog line.
