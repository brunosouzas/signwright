# Tasks: shared-board-objects

Each test title is the scenario it proves. All are unit tests (vitest), except where a command is given.

- [ ] 0.1 A render of the objects in their states from the code of the videos, and the proposal, shown to the owner. Nothing below starts before the answer.
- [ ] 1.1 `pieces.ts` (`PART`), `layout.ts` (`LANES`) and `parts.tsx` (`CompactChip`, `ExpansionSlot`). Tests: `test/brand/circuit-parts.test.ts` ("Sizes of the sheet", "Each part at its size", "Each mechanism at its size", "A part at rest", "The approved drawing", "Three parts on the lanes", "A name alone, and with cells", "State of a compact chip", "Cells that do not fit", "One contact in and three out", "Name of the slot", "No name on the slot").
- [ ] 1.2 `objects.tsx`: the seven objects. Tests: `test/brand/circuit-objects.test.ts` ("Objects at rest", "The same outside the board", "The approved drawing", "Read, then asked", "Half way", "Someone with no words", "A question and its answer", "Nothing written", "Half answered", "Answered before it is written", "Before the questions", "A bar too many", "Lines of code", "An empty screen", "A folder and its name", "A lens over a sheet", "The approval", "Before it lands", "A stamp with no word", "Out of range", "At the limits").
- [ ] 1.3 `index.ts`. Tests: `test/package/package.test.ts` ("Board drawn from the installed package", unchanged) and `test/brand/circuit.test.ts` ("Imports and names in the module", unchanged).
- [ ] 2.1 The documents of the proposal. ADR 0027, accepted. Check: `docs/circuit-board.md`, `docs/architecture.md` and the README's `./motion` row name every new export.
- [ ] 3.1 `npm run typecheck && npm run tokens:check && npm run build && npm test`, and `openspec validate shared-board-objects --strict`.
- [ ] 3.2 In a scratch folder, not committed: the scenes of `brunosouzas-videos` at `1b58f31` that draw these objects (`sdd-request-board`, `sdd-review-board`, `sdd-living-spec-board`, `publish-subscribe-book-board`, `publish-subscribe-board`), each frame rendered to static markup with its own objects on signwright 0.25.0 and with the built module. Expected: the same shapes, words, places and colours on every frame, the order of attributes and a `0` coordinate left unwritten aside, and no error.
- [ ] 3.3 The render of 0.1 again, from the built module, shown to the owner. Expected: the same image.
