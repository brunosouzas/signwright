# Proposal: board-covers (SW-417, roadmap 13t)

## Why

The 42 covers of the site still have the drawings of version 0.7.0. With the new colours and type they look like the old
ones, and the owner asked for covers that use the circuit board. He chose two directions from studies, C for articles and
guides and B for projects, and approved the 42 drawn covers (2026-12-12). The studies are drawn by hand with the parts of the
videos, at several scales, so their outlines differ from part to part. The cover command has none of these parts.

## What Changes

- **Eleven board parts as pieces:** `boardChip`, `boardTrace`, `boardPad`, `boardDoor`, `boardSwitch`, `boardCard`,
  `boardPlug`, `boardPort`, `boardSocket`, `boardStick` and `boardMemory`. They are white with ink lines, and they all have
  one outline, whatever their size. `PIECE_NAMES` has 72 names.
- **Symbols for a chip:** a closed set of 26, for what a project does. `BOARD_SYMBOL_NAMES` lists them.
- **A state on a part** takes the fill of the state and shows its sign. The part draws the sign itself.
- **A plain ground:** `traces: []` draws the background alone. A cover of direction C has no rings and no copper.
- **Two measures in the tokens:** `cover.boardOutline` (10) and `cover.boardTrace` (22).
- **Three covers as examples**, with their goldens: an open circuit breaker, the SOLID letters on a memory stick, and a
  project's chip on its copper.
- **[ADR 0025](../../../docs/adr/0025-covers-on-the-board.md)** records the language of the covers.

No existing call or spec changes its drawing.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `illustration-pieces`: the eleven parts, the symbols, the state on a part, the catalogue of 72.
- `cover-cli`: the empty list of traces, the board covers, the count of names in three messages.
- `design-tokens`: the two measures.

## Out of scope

- The 42 covers of the site and their specs: they are content, and change in `brunosouzas-content` after the release.
- The flow diagrams of the texts, which take the format `flow` (ADR 0020) in the same change of the content.
- The circuit board of the videos (`src/brand/circuit/`) and any motion.
- A dark version of the parts: the covers are drawn on the light grounds.
- The default share image and the banners, which keep their drawings.

## Implicit requirements

- **Errors and invalid input:** every problem is a `RangeError` that names the parameter, and in a spec it is reported at its
  JSON path, as for every piece: a word and a symbol on one chip, a trace off the 45 degree grid, a door with no room for a
  plate, a letter cell without its letter, a state on an empty cell, a text that does not fit a cell of the small memory.
- **Limits:** 2 to 40 points on a trace, 10 gaps on a door, five cells on a stick, two or three on a small memory, 0 to 60
  traces on the ground.
- **Repetition, idempotency, concurrency:** n/a: pure functions and static data.
- **Security:** n/a: no new input, no new dependency. Words are escaped by the renderer, as today.
- **Logs and observability:** n/a: the commands' messages are the existing ones.
- **Compatibility:** additive. A check of the exact list of `PIECE_NAMES` or of the `cover` tokens must add the new names.

## Open questions

none.

## Documentation

- `README.md`: a section on board covers, the count of pieces, `traces: []`. `docs/architecture.md`: the module map.
- `docs/adr/`: ADR 0025 and its row in the index. `docs/roadmap.md`: row 13t.
- `AGENTS.md`: the outline of the board parts in the rule on the piece grammar.
- `test/fixtures/covers/README.md`: the three examples.
- `docs/spikes/2026-12-12-board-covers/`: the studies (already in this branch).
- Vault, after the merge: `10-personal/projects/signwright/` (`changelog.md`, `roadmap.md`).
- Atelier, after the release, as its own change: the cover rules of the `illustration` skill.
