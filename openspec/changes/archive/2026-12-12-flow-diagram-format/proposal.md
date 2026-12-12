# Proposal: flow-diagram-format (SW-413)

## Why

A body diagram is written with every coordinate by hand (the two specs of the test carry 120 and 72 numbers) and is
laid out once, so on a phone its text is 6 to 8 px. The owner adopted another model on 2026-12-12
([ADR 0020](../../../../docs/adr/0020-flow-diagrams-from-lanes-and-links.md)): the author writes lanes, columns and links,
and the program draws. This change builds that format in the image command.

## What Changes

- A new `format` of the image command, `flow`: `lanes`, `nodes` (lane, column, row, icon, name, note, state), `links`
  (from, to, words, "goes back") and the `main` path. No coordinate, width or height.
- Two drawings of one spec, chosen with a new option: `--layout wide` (the default) and `--layout standing` (343 units
  wide, for a phone). Each run writes one file, as today.
- The icons of the test (branch, server, tag, person, queue, application, done) and the three it lacked: decision,
  store and exchange. A container is a lane with a name; a lane without a name draws no panel; a lane can have rows.
- A link that would cross a box goes around it. When there is no free way, the command says which link and writes
  nothing.
- The command checks both drawings on every run, whichever it writes.
- A committed table of the letter widths of the embedded faces, generated from `fonts/`.
- Tokens for the sizes and line weights of the format, `bodyDiagram.flow.*`.

## Capabilities

### New Capabilities

- `flow-diagrams`: the flow format: its keys, the two layouts, the look, the routes and the checks.

### Modified Capabilities

- `cover-cli`: "Cover spec format" (the `flow` format and its keys), "Invocation problems" (`--layout`), "Every spec
  problem at once" (the steps of a flow check) and a new requirement, "Layout choice".
- `design-tokens`: a new requirement for `bodyDiagram.flow`.

## Out of scope

- The steps of ADR 0020 rule 7: nothing reads them until the scroll script exists, so they come with it (SW-414).
- How a page serves the two files: a change of `brunosouzas.com`, after the release.
- Redrawing published diagrams: one changes when its page is edited (ADR 0020). The four fixtures here are test copies.
- Sequences, states and icon sheets: they stay in the hand-placed `diagram` format, which does not change.
- A dark drawing, two nodes side by side in the standing drawing, and colour for a kind of box or lane.
- The sign piece (SW-409): the four signs are drawn inside this format, and SW-409 turns them into the piece.

## Open questions (G1)

1. The decision: a box with a diamond icon, like every other node (recommended: the words have room and the standing
   drawing keeps one shape), or a drawn diamond. The owner chooses from the render made for this question.

## What the approval also confirms

- ADR 0020 rule 2 says a name breaks into two rows. Three are allowed here, because a flow name such as
  `sf-route-order-to-international-fulfilment` needs three on a phone.
- ADR 0020 rule 1 places a node by lane and column. A lane can also have rows (`row`), for a decision under a decision.
- ADR 0020 rule 7 says steps are an optional part of the spec. This change refuses the key until SW-414 reads it.
- Both drawings must be good for either to be written: a spec whose names do not fit a phone is refused even when the
  author asks for the wide one.
- Names are size 16, not the 17 of the test, the size its code names already had.
- A wide drawing is at most 933 units wide: at the 800 px a page shows it, its 14 px text is then 12 px.
- The secondary links use `surface.light.muted`, darker than the grey of the test, so no new colour enters.
- The panels of `orders-api-delivery` are named `main`, `branch de release` / `release branch` and `tag`. The published
  diagram has no panels; the names are words of the article's own opening sentence. The other fixtures add no word.

## Implicit requirements

- **Errors and invalid input:** every problem with its JSON path, as the other formats; a drawing that breaks a check
  names the layout and the lane, node or link.
- **Limits:** 1 to 12 lanes, 2 to 40 nodes, 1 to 80 links, columns and rows 0 to 11, three rows in a name, six rails on a phone.
- **Repetition and idempotency:** the same spec and layout give the same bytes.
- **Concurrency:** n/a: a pure function and one exclusive temporary file, as today.
- **Security:** the spec holds no free-form drawing (`custom` is refused), so it adds no markup to the SVG; words are
  escaped by the existing renderer.
- **Logs and observability:** n/a: the command prints `wrote <file>` or the problems.
- **Compatibility:** only additions; every committed golden of the other formats stays byte-identical. Minor release.

## Documentation

- `README.md`: "Body diagrams and icons from a spec" gains the flow format, and "Commands" the `--layout` option.
- `docs/architecture.md`: the module map (`src/pieces/flow/`, the width table and its script).
- `docs/adr/0020-flow-diagrams-from-lanes-and-links.md`: accepted, with a dated amendment (three rows, the row of a
  lane, steps with SW-414, and the open shapes decided here).
  `docs/adr/0019-scroll-behaviours.md` and the ADR index: accepted by the approval of pull request #83.
- `docs/roadmap.md`: row 13q.
- `AGENTS.md`: the layout line (the width table is generated, never edited by hand).
- Vault after the merge: `changelog.md` and `roadmap.md` of the project.
- After the release, in their own changes: `atelier`'s `illustration` and `diagrams` skills, and the site.
