# Tasks: board-covers

Tests are vitest unit tests unless a line says otherwise. A scenario's name is its test's title.

## 1. Decision and tokens

- [x] 1.1 ADR 0025 and its row in `docs/adr/README.md`; the "Amended by" lines of ADR 0009 and ADR 0017, and their rows. Check: the links open and the status says who accepted it.
- [x] 1.2 `cover.boardOutline` and `cover.boardTrace` in `tokens/source.json` and `scripts/tokens.ts`; generate. Tests in `test/tokens/illustration.test.ts`: "Cover token with the wrong type", "Measured cover values", "Board measure missing".

## 2. Pieces

- [x] 2.1 `src/pieces/trace-steps.ts`: the step rule, out of `cover.ts`, shared with `boardTrace`. Check: `test/scripts/cover-traces.test.ts` passes unchanged but for the empty list.
- [x] 2.2 `src/pieces/board-symbols.ts` and `src/pieces/board.ts`, exported from the library. Tests in `test/pieces/board.test.ts`: "One outline at every size", "Strokes of its own", "A part too small for its outline"; "Chip cut by the frame", "Word and symbol together", "Size of nothing"; "Every symbol", "Unknown symbol", "Symbols without a state"; "A bend off the 45 degree grid", "Pad with a number"; "Open and closed", "No room for a plate", "Open breaker"; "Message with a number", "Empty text"; "Plug to each side", "Plug to nowhere"; "Five letters", "Wrong cells"; "A version", "Text wider than its cell"; "Colour with its sign", "A state that is only a movement".
- [x] 2.3 The catalogue of 72. Tests in `test/pieces/catalogue.test.ts`: "Every piece draws with its defaults", "Question token in the catalogue", "First cast gone", "Seven-role cast gone"; the parts in `test/pieces/required-only.ts`, and their states and symbols in `test/pieces/palette.test.ts` ("Every piece in the v2 palette", "State colours where they mean a state", "Failing light only when failing", "A sheet's check"); the samples in `scripts/pieces-sheet.ts`, with `test/scripts/pieces-sheet.test.ts` ("Catalogue sheet").

## 3. Covers

- [x] 3.1 `traces: []` in `cover.ts`. Tests in `test/scripts/cover-traces.test.ts`: "Plain ground", "Traces that are not traces", "A pin rounded to two decimals", "A bend off the grid".
- [x] 3.2 The three examples and their goldens in `test/fixtures/covers/`, with the README there. Tests in `test/scripts/cover-board.test.ts`: "Board goldens", "Copper at every pin", "A board part with a wrong parameter".
- [x] 3.3 The three messages that list the names. Tests in `test/scripts/cover.test.ts`: "Unknown background and piece", "Unsafe id", "Invalid JSON", "Unknown format", "Ring count in a spec", "Flow keys in another format", "Emote drawn", "Mascot refused", "Token and keyboard drawn", "Problems at their paths", "A character in a spec". The packed package counts 72 in `test/package/package.test.ts`.
- [x] 3.4 The 42 covers of the site built with the command from this branch, for the owner's approval on the pull request. Check: every spec exits 0, and each render is looked at full size and at 160 wide, with nothing on the Signature; every word was on the published cover of the same text (ADR 0004). The specs are not added here: they go to the content.

## 4. Documentation and checks

- [x] 4.1 `README.md` (board covers, the count, `traces: []`), `docs/architecture.md`, `docs/roadmap.md` (13t), `AGENTS.md`. Check: `grep -rn "61 pieces\|61 names" README.md docs/*.md openspec/specs` finds only history.
- [x] 4.2 `npm run typecheck && npm run tokens:check && npm run build && npm test`, and `openspec validate --all --strict` after the archive.
