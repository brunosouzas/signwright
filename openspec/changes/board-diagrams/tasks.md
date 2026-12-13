# Tasks: board-diagrams (SW-418)

Every test is a vitest unit test named after its scenario. A scenario that ends in "the command exits 1 and writes nothing" has its command part in task 3.2.

## 1. Tokens and measure

- [ ] 1.1 `bodyDiagram.board` in `tokens/source.json` and `REQUIRED` of `scripts/tokens.ts`; `npm run tokens`. Scenarios "Board diagram token missing", "Board diagram values": `test/tokens/illustration.test.ts`.
- [ ] 1.2 Move the width table and `widthOf`, `lettersOf` from `src/pieces/flow/` to `src/pieces/`; the flow goldens do not change (`test/pieces/flow*.test.ts`, the cover goldens).

## 2. The pieces

- [ ] 2.1 `boardSwitch` (`position`, `length`, `state`). Scenarios "The default switch", "Open breaker", "Closed and under test", "A shorter switch", "A state the switch cannot hold": `test/pieces/board.test.ts`.
- [ ] 2.2 `boardTrace` `idle`, `boardCard` `returning`, `boardPort` `state`. Scenarios "A way nothing takes", "On its way back", "Colour with its sign", and the existing ones of these requirements: `test/pieces/board.test.ts`.
- [ ] 2.3 `boardPanel`, `boardArrow`, `boardLabel` in `src/pieces/board-diagram.ts`, and the catalogue. Scenarios "A state's body", "Too small", "A way around", "A step off the axes", "No room for the head", "Code in words", "A tone that is a fill", "Turned label", "Wrong lines": `test/pieces/board-diagram.test.ts`; "Every piece draws with its defaults", "Catalogue sheet", "Question token in the catalogue", "First cast gone", "Seven-role cast gone": the catalogue tests that exist.

## 3. The format

- [ ] 3.1 Keys, output and checks. Scenarios "A drawing missing", "A piece of another family", "Cover keys", "Empty drawing", "The two frames", "Lowest frame", "The phone drawing fails", "One language does not fit", "Out of the frame", "Small words in the wide drawing": `test/pieces/board-diagram.test.ts`.
- [ ] 3.2 The command. Scenarios "Running twice", "Layout of a board diagram", "Layout on a cover", "Layout on an unknown format", "Layout option problems", "The two drawings", "Unknown format", "Unknown background and piece", "Mascot refused", "A character in a spec", and the other existing scenarios of the four requirements changed: `test/scripts/cover.test.ts`, `test/scripts/cover-formats.test.ts`.
- [ ] 3.3 The two examples and their eight goldens, and renders of the eight for the owner. Scenarios "Goldens", "Every word on a phone", "Colour only with its sign": `test/scripts/cover-board-diagram.test.ts`.

## 4. Documentation

- [ ] 4.1 `README.md`, `docs/architecture.md`, ADR 0020's table, ADR 0026's status, `docs/roadmap.md`, `test/fixtures/covers/README.md`. Verified by reading each against the code; the README's example is built by the README test when it has one.
- [ ] 4.2 `npm run typecheck && npm run tokens:check && npm run build && npm test`, and `openspec validate --all --strict`.
