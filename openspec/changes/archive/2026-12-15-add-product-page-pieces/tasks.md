# Tasks: add-product-page-pieces

## 1. Tokens and module
- [x] 1.0 Studio: the owner chooses the product tones from measured options (no state fill closer than 25 ΔE00).
- [x] 1.1 Add `iso.*` to `tokens/source.json` with the models' values and the chosen product tones; `npm run tokens` and `npm run tokens:check` pass.
- [x] 1.2 Create `src/iso/` with `project`, `planeText`, `isoScene`, `isoLink` and escaping; export `./iso`; export `SIGN_OUTLINES` and `LETTERS` from `symbol.ts`. `test/iso/scene.test.ts`, unit: "Output of every piece", "Text that looks like markup", "A board of links", "A scene with no label", "A link with no label", "One step on each axis", "A text on the top plane", "Values that are not usable".
- [x] 1.3 Update the package test for eleven subpaths: `test/package` suite, integration: "Manifest identity", "Subpaths of the installed package", "Old name does not resolve".

## 2. Pieces
- [x] 2.1 `board`, `screw`, `pad`, `trace`, `bundle`. `test/iso/board.test.ts`, unit: "The default board, a screw and a pad", "Wrong board", "A lit trace", "A flat bundle", "Too few points".
- [x] 2.2 `socket`, `ic`, `resistor`, `capacitor`, `processor`. `test/iso/parts.test.ts`, unit: "A socket and an IC", "A part with no size", "With and without the mark", "A processor too small for its lid".
- [x] 2.3 `connectorModule`, `freeSocket`, `outsideSystem`. `test/iso/module.test.ts`, unit: "The three products", "A free socket", "A product with no module", "A failed outside system", "A state with no sign here".
- [x] 2.4 `laptop`, `ruleCard`, `toolbox`, `safe`, `papers`. `test/iso/objects.test.ts`, unit: "The skills laptop and a rule card", "Text that does not fit".
- [x] 2.5 `apiChip`, `queue`, `phone`. `test/iso/objects.test.ts`, unit: "Named and unnamed chips", "A queue out of range".

## 3. Checks and review
- [x] 3.1 `test/iso/palette.test.ts`, unit: "Every piece passes", "A colour outside the list".
- [x] 3.2 `npm run typecheck && npm run tokens:check && npm run build && npm test`: "Frozen outputs and goldens". `git diff --stat origin/main -- src/pieces src/brand src/scroll` lists only `symbol.ts`: "Other sources untouched".
- [x] 3.3 `npm run iso:sheet -- --out <file.svg>` (fonts embedded); render it at 1360 px for the owner beside the studio models.

## 4. Documentation and release
- [x] 4.1 ADR 0028 accepted and in the index; README, AGENTS.md, `docs/architecture.md` and `docs/roadmap.md` updated.
- After the merge (not a task of this branch), the owner merges release-please's pull request and approves `npm`; `npm view @brunosouzas/signwright version` shows the new minor version, and its `exports` include `./iso`.
