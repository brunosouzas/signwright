# Tasks: add-product-page-pieces

## 1. Tokens and module
- [ ] 1.1 Add `iso.*` to `tokens/source.json` with the studio's values; `npm run tokens` and `npm run tokens:check` pass.
- [ ] 1.2 Create `src/iso/` with `project`, `isoScene` and an escape helper; export `./iso` in `package.json`; export `SIGN_OUTLINES` from `symbol.ts`. Proves "The iso subpath" (both scenarios) and "Projection" (both) in `test/iso/scene.test.ts`, unit.

## 2. Pieces
- [ ] 2.1 `board`, `screw`, `pad`, `trace`, `bundle`. Proves "Board" and "Traces" (all scenarios) in `test/iso/board.test.ts`, unit.
- [ ] 2.2 `socket`, `ic`, `resistor`, `capacitor`. Proves "Small parts" in `test/iso/parts.test.ts`, unit.
- [ ] 2.3 `connectorModule`, `freeSocket`, `outsideSystem`. Proves "Connector module" and "A product's tone is not a state" in `test/iso/module.test.ts`, unit.
- [ ] 2.4 `laptop`, `ruleCard`, `toolbox`, `safe`, `papers`. Proves "Product objects" in `test/iso/objects.test.ts`, unit.
- [ ] 2.5 `apiChip`, `queue`, `phone`. Proves "Story parts" in `test/iso/story.test.ts`, unit.

## 3. Checks and review
- [ ] 3.1 `test/iso/palette.test.ts`. Proves "Palette of the iso pieces" (both scenarios), unit.
- [ ] 3.2 Run the repository's checks: `npm run typecheck && npm run tokens:check && npm run build && npm test`; `frozen.test.ts` unchanged proves "The first language does not move".
- [ ] 3.3 `npm run iso:sheet -- --out <file.svg>` writes every piece on one sheet; render it at 1360 px for the owner beside the studio models.

## 4. Documentation
- [ ] 4.1 ADR 0028 accepted and in the index; README, `docs/architecture.md` and `docs/roadmap.md` updated.
