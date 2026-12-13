# Proposal: board-diagrams (SW-418, roadmap 13u)

## Why

The circuit breaker pages have a cover on the board and, under it, a state diagram and a sequence in the look of version 0.7.0, with text of 6 to 8 px on a phone. ADR 0020 gave the flow diagrams a new drawing and left these two kinds out. The owner asked for them, and on 2026-12-13 chose version A of each from a [study](../../../docs/spikes/2026-12-13-board-diagrams/), drawn again there with the pieces of this change: the video's switch inside each state, and the sequence as scenes on the board. The image command cannot draw them.

## What Changes

- **A new format, `board`**, for a body diagram placed by hand with the board's parts. One spec holds two drawings, `wide` (930) and `standing` (342, for a phone), chosen with the `--layout` that exists, and one table of words per language, chosen with `--lang`.
- **Three new pieces:** `boardPanel` (a white card, the body of a state), `boardArrow` (a line with round bends and a head) and `boardLabel` (words, with a tone, code between backticks, and a room that a line cannot pass). `PIECE_NAMES` has 75 names.
- **Five parts learn what a diagram needs:** `boardChip` takes the step of its pins, or a wide one reads as a comb; `boardSwitch` is closed, open or under test, from 120 to 360 long; `boardPort` takes a state; `boardTrace` can be idle; `boardCard` can be a message on its way back.
- **Three checks:** words wider than their room, words out of the frame, words that would show under 12 px, on any part.
- **Two examples**, the circuit breaker's states and its sequence, with their goldens in Portuguese and English.
- **[ADR 0026](../../../docs/adr/0026-states-and-sequences-on-the-board.md)** records the language.

No existing spec changes its drawing: the defaults of the five parts are what they draw today.

## Capabilities

### New Capabilities

- `board-diagrams`: the format, its three pieces and its checks.

### Modified Capabilities

- `cover-cli`: the list of formats, the steps of the checks, `--layout`, the count of piece names in three messages.
- `illustration-pieces`: the five parts, the state on a part, the words that take a state's colour, the catalogue of 75.
- `design-tokens`: the scale and the two widths.

## Out of scope

- The diagrams of the site: their specs live in `brunosouzas-content` and change after the release. The other seven old drawings come after the circuit breaker's.
- A layout computed by the program (ADR 0026, option 2).
- Taking out the old sequence and state pieces: published specs use them.
- A dark version, motion, and the board of the videos (`src/brand/circuit/`).

## Implicit requirements

- **Errors and invalid input:** every problem is reported at its JSON path, in both drawings whichever is written, as for `flow` (requirements "Board spec keys", "Board checks in order", "Room of the words").
- **Limits:** 1 to 200 pieces and a height of 1 to 20000 units in each drawing; 1 to 6 lines in a label; 2 to 20 points on an arrow.
- **Repetition and idempotency:** the same spec, language and layout give the same bytes (requirement "Board checks in order").
- **Concurrency:** n/a: pure functions.
- **Security:** n/a: no new input beyond the spec and no new dependency. Words are escaped by the renderer, as today.
- **Logs and observability:** n/a: the command prints what it prints today.

## Open questions

For the owner's yes at the gate, each as drawn in the study's page. Recommended: as drawn.

1. The format is placed by hand, one spec for both drawings (ADR 0026, option 4).
2. The closed switch is green in a state diagram, where it is the state being explained, and neutral in a sequence, where the payment service holds the state.
3. Words that name a failure or a blocked call are red and orange, without a sign of their own: the part beside them has it. This widens "State colours only on a state".
4. The second line of each state, and "(with a minimum call count)" in the wide drawing, are in the muted ink.
5. The start dot of the old state diagram is gone: CLOSED comes first and is the green one.
6. Against the drawing he chose from, the real pieces keep the sizes of the covers: a thicker trace and closed bar, larger contacts, shorter pins, a smaller dot on the chip, a bar that opens a little less, and a paler trace where nothing passes. HALF_OPEN says "test calls", not "test calls only", which the article does not say. The study's page has both drawings.

## Documentation

- `README.md`: the format, the three pieces, the count. `docs/architecture.md`: the module map.
- `docs/adr/`: ADR 0026 and its row; ADR 0020's table points to it. `docs/roadmap.md`: row 13u.
- `AGENTS.md`: n/a, `src/pieces/` keeps its layout line.
- `test/fixtures/covers/README.md`: the two examples.
- `docs/spikes/2026-12-13-board-diagrams/`: the study (already in this branch).
- Vault, after the merge: `10-personal/projects/signwright/` (`changelog.md`, `roadmap.md`).
- Atelier, after the release, as its own change: the `illustration` and `diagrams` skills.
