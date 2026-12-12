# Tasks: flow-diagram-format

Every test is a vitest unit test named after its scenario, unless the task says otherwise. A scenario that ends in "the
command exits 1 and writes nothing" has its drawing part in the module's test and its command part in task 3.1.

## 1. Fixtures, tokens and letter widths

- [x] 1.1 Move the four specs of this change's `fixtures/` to `test/fixtures/covers/`, unchanged.
- [x] 1.2 `bodyDiagram.flow` in `tokens/source.json` and `REQUIRED` of `scripts/tokens.ts`; `npm run tokens`. Scenarios "Flow token missing", "Flow token with the wrong type", "Flow values": `test/tokens/illustration.test.ts`, whose comparison of the whole `bodyDiagram` object gains `flow`.
- [x] 1.3 `scripts/advances.ts` writes `src/pieces/flow/advances.ts` from `fonts/`; `src/pieces/flow/measure.ts` (width of a text with code runs, rows). Scenarios "Table out of date", "A character outside the table", "A path in three rooms", "A space before a hyphen", "A word that cannot break": `test/pieces/flow-measure.test.ts`.

## 2. The format

- [x] 2.1 `src/pieces/flow/spec.ts`, `flow` in `FORMATS` and the dispatch in `src/pieces/cover.ts`. Scenarios "A coordinate is refused", "Empty name", "Too many nodes", "Unknown node", "Main path without a link", "Repeated link and link to itself", "Two nodes in one place", "Several keys at once", "Colour by kind is refused", "Unknown icon", "Role is not a state": `test/pieces/flow-spec.test.ts`. Scenarios "Unknown format" (updated) and "Flow keys in another format": `test/scripts/cover.test.ts`; the other scenarios of "Cover spec format" and those of "Every spec problem at once": their existing tests there, unchanged.
- [x] 2.2 `layout.ts`, wide and standing. Scenarios "An empty column", "Columns line up", "Rows of a lane and a lane without a name", "A small drawing", "Only the name that sets a width breaks", "A drawing that already fits", "Too many columns", "Order of reading": `test/pieces/flow-layout.test.ts`.
- [x] 2.3 `route.ts`. Scenarios "Around a box", "Three links into one box", "A link that goes back", "No way left", "Straight links and a shared rail", "Into a named lane", "Too many rails": `test/pieces/flow-route.test.ts`.
- [x] 2.4 `draw.ts`: nodes, the ten icons, the four signs, links. Scenarios "Main path and the rest", "Each icon", "A parked message", "Three kinds of link", "No words": `test/pieces/flow-draw.test.ts`, with a check that every colour of the four fixtures is one the requirements name (`test/pieces/palette.test.ts` checks pieces, not formats, and does not change).
- [x] 2.5 `check.ts` and the places of the words. Scenarios "The fixtures are clean", "A link over the name", "A name wider than a phone", "Words move to the other side", "Words off their own link", "Words over words", "References before drawings", "The phone drawing fails": `test/pieces/flow-check.test.ts`.

## 3. The command

- [x] 3.1 `--layout` in `scripts/cover.ts` and `CoverOptions`. Scenarios "The two drawings", "Layout option problems", "Layout on a cover", "Layout on an unknown format", "Running twice", "Frame and ids", "Wide ids without a language", and the command part of "A word that cannot break", "Too many columns", "No way left", "Too many rails", "A name wider than a phone" and "The phone drawing fails": `test/scripts/cover-formats.test.ts` (integration, the command on files), whose test of the usage line changes; the other scenarios of "Invocation problems": their existing tests in `test/scripts/cover.test.ts`, unchanged.
- [x] 3.2 The goldens of the four fixtures, both layouts, pt and en. Check: every golden of the other formats is unchanged (`git diff --stat -- test/fixtures` lists only new files).

## 4. The owner's approval of the look

- [ ] 4.1 A page with the four fixtures, wide and standing, as PNGs of the real command, for the owner's approval before the pull request is ready. Check: the approval is quoted in the pull request.

## 5. Documentation

- [x] 5.1 What the proposal's `## Documentation` lists for the repository. Check: the reviewer compares it with the diff (DCS-6).
- [ ] 5.2 `npm run typecheck && npm run tokens:check && npm run build && npm test` and `openspec validate --all --strict` pass.
