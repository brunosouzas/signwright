# Tasks: board-diagrams (SW-418)

Every test is a vitest unit test named after its scenario. A scenario that ends in "the command exits 1 and writes nothing" has its command part in task 3.2.

## 1. Tokens

- [x] 1.1 `bodyDiagram.board` in `tokens/source.json` and `REQUIRED` of `scripts/tokens.ts`; `npm run tokens`. Scenarios "Board diagram token missing", "Board diagram values": `test/tokens/illustration.test.ts`.

## 2. The pieces

- [x] 2.1 `boardSwitch` (`position`, `length`, `state`). Scenarios "The default switch", "Open breaker", "Closed and neutral", "Closed and healthy", "Under test", "A shorter switch", "A state the switch cannot hold", and "Open and closed" and "No room for a plate" of the door: `test/pieces/board.test.ts`.
- [x] 2.2 `boardChip` `pinStep`, `boardTrace` `idle`, `boardCard` `returning`, `boardPort` `state`. Scenarios "Pins of a wide chip", "Chip cut by the frame", "Word and symbol together", "Size of nothing", "A way nothing takes", "A bend off the 45 degree grid", "Pad with a number", "On its way back", "Message with a number", "Empty text", "A port in a state", "Colour with its sign", "A state that is only a movement": `test/pieces/board.test.ts`.
- [x] 2.3 `boardPanel`, `boardArrow`, `boardLabel` in `src/pieces/board-diagram.ts`. Scenarios "A state's body", "Too small", "A way around", "A short last step after a bend", "A step off the axes", "A step back", "No room for the head", "Code in words", "A tone that is a fill", "Turned label", "Wrong lines", "Words on an arrow", "One language does not fit", "A hair too wide", "Room forgotten": `test/pieces/board-diagram.test.ts`.
- [x] 2.4 The catalogue and the palette. Scenarios "Every piece draws with its defaults", "Catalogue sheet", "Question token in the catalogue", "First cast gone", "Seven-role cast gone": the catalogue tests that exist; "Words that name a state", "State colours where they mean a state", "Failing light only when failing", "A sheet's check": `test/pieces/palette.test.ts`.

## 3. The format

- [x] 3.1 Keys, output and checks. Scenarios "A drawing missing", "A piece of another family", "No piece at all", "Cover keys", "Empty drawing", "The two frames", "Lowest frame", "Both drawings have a problem", "Room before size", "The phone drawing fails", "Out of the frame", "Small words in the wide drawing", "Small words on a part": `test/pieces/board-diagram.test.ts`.
- [x] 3.2 The command. Scenarios "Running twice", "Steps of a board diagram", "Layout of a board diagram", "Layout on a cover", "Layout on an unknown format", "Layout option problems", "The two drawings", "Unknown format", "Unknown background and piece", "Mascot refused", "A character in a spec", and the unchanged scenarios of the five `cover-cli` requirements, whose tests exist: `test/scripts/cover.test.ts`, `test/scripts/cover-formats.test.ts`.
- [x] 3.3 The two examples and their eight goldens, and renders of the eight for the owner. Scenarios "Goldens", "Every word on a phone", "Colour only with its sign": `test/scripts/cover-board-diagram.test.ts`.

## 4. Documentation

- [x] 4.1 `README.md`, `docs/architecture.md`, ADR 0020's table, ADR 0026's status, `docs/roadmap.md`, `test/fixtures/covers/README.md`. Verified by reading each against the code; the README's spec of a board diagram is the example fixture, so a test builds it.
- [x] 4.2 `npm run typecheck && npm run tokens:check && npm run build && npm test`, and `openspec validate --all --strict`.
