# Tasks: flow-diagram-format

Every test is a vitest unit test named after its scenario, unless the task says otherwise.

## 1. Tokens and letter widths

- [ ] 1.1 `bodyDiagram.flow` in `tokens/source.json` and `REQUIRED` of `scripts/tokens.ts`; `npm run tokens`. Scenarios "Flow token missing", "Flow token with the wrong type", "Flow values": `test/tokens/illustration.test.ts`.
- [ ] 1.2 `scripts/advances.ts` writes `src/pieces/flow/advances.ts` from `fonts/`; `src/pieces/flow/measure.ts` (width of a text with code runs, rows). Scenarios "Table out of date", "A character the faces lack", "A path breaks after a slash", "A word that cannot break": `test/pieces/flow-measure.test.ts`.

## 2. The format

- [ ] 2.1 `src/pieces/flow/spec.ts`, `flow` in `FORMATS` and the dispatch in `src/pieces/cover.ts`. Scenarios "A complete spec", "A coordinate is refused", "Several problems at once", "Too many nodes", "Unknown node", "Main path without a link", "Repeated link and link to itself", "Colour by kind is refused", "Unknown icon", "Role is not a state": `test/pieces/flow-spec.test.ts`. Scenarios "Unknown format" (updated) and "Flow keys in another format": `test/scripts/cover.test.ts`; the other scenarios of "Cover spec format": their existing tests there, unchanged.
- [ ] 2.2 `layout.ts`, wide and standing. Scenarios "An empty column", "Columns line up", "Stacked nodes and a lane without a name", "A small drawing", "Names broken to fit", "Too many columns", "Order of reading", "A link to the next node and a rail": `test/pieces/flow-layout.test.ts`.
- [ ] 2.3 `route.ts`. Scenarios "Around a box", "Two links into one box", "No way left": `test/pieces/flow-route.test.ts`.
- [ ] 2.4 `draw.ts`: nodes, the ten icons, the four signs, links and words. Scenarios "Main path and the rest", "Each icon", "A parked message", "Three kinds of link", "No words": `test/pieces/flow-draw.test.ts`. The palette check of `test/pieces/palette.test.ts` also runs on the four fixtures.
- [ ] 2.5 `check.ts`. Scenarios "The fixtures are clean", "Words over words", "The phone drawing fails": `test/pieces/flow-check.test.ts`.

## 3. The command

- [ ] 3.1 `--layout` in `scripts/cover.ts` and `CoverOptions`. Scenarios "The two drawings", "Layout option problems", "Layout on a cover", "Running twice" (flow), "Frame and ids", "Wide ids without a language": `test/scripts/cover-formats.test.ts` (integration, the command on files); the other scenarios of "Invocation problems": their existing tests in `test/scripts/cover.test.ts`, unchanged.
- [ ] 3.2 Fixtures in `test/fixtures/covers/`: `orders-api-delivery`, `dead-letter-path`, `invalid-message-channel` and `publish-subscribe`, with their published words in pt and en, and the goldens of both layouts. Check: every golden of the other formats is unchanged (`git diff --stat -- test/fixtures` lists only new files).

## 4. The owner's approval of the look

- [ ] 4.1 A page with the four fixtures, wide and standing, as PNGs of the real command, for the owner's approval before the pull request is ready. Check: the approval is quoted in the pull request.

## 5. Documentation

- [ ] 5.1 What the proposal's `## Documentation` lists for the repository. Check: the reviewer compares it with the diff (DCS-6).
- [ ] 5.2 `npm run typecheck && npm run tokens:check && npm run build && npm test` and `openspec validate --all --strict` pass.
