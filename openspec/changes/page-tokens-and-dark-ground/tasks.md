# Tasks: page-tokens-and-dark-ground (SW-446)

## 1. Spacing and grid tokens

- [ ] 1.1 `site.space` and `site.grid` in `tokens/source.json` and their paths in `REQUIRED` of `scripts/tokens.ts`; `npm run tokens`. Scenarios "Measured spacing and grid" and "Measured site palette": `test/tokens/metro.test.ts` (unit). Check: `npm run tokens:check` passes.
- [ ] 1.2 Scenarios "Spacing step missing, extra or mistyped" and "Site palette entry missing": `test/tokens/metro.test.ts` (unit), on a copy of the source with the token removed, added or retyped.

## 2. `pipe` on dark

- [ ] 2.1 `pipe` takes `surface` and draws its casing in `inkOf(...).line` (`src/pieces/metro.ts`). Scenarios "Pipe on dark", "Light surface unchanged" (pipe added), "Unknown surface or a parameter a piece does not take", "Light sticker", "Dark sticker with its rim", "Ink scale and its bounds", "Stickers and diagram strokes on dark", "Emote on dark", "Link icon on dark", "Stations inside the ink square": `test/pieces/metro.test.ts` (unit; the emote, link icon and ledger scenarios stay where they are tested today, in `test/pieces/emote.test.ts`, `test/pieces/icons.test.ts` and `test/pieces/metro.test.ts`). Check: `test/pieces/palette.test.ts` stays green with `pipe` walked on both surfaces.

## 3. `flow` on a dark ground

- [ ] 3.1 `drawFlow` takes the ground's paint (`src/pieces/flow/draw.ts`), `flowTree` takes the ground (`src/pieces/flow/index.ts`), and `coverTree` adds `dark` to the ids (`src/pieces/cover.ts`). Scenarios "Light by default", "Same geometry on dark", "Dark boxes", "Dark links and words": `test/pieces/flow-draw.test.ts` (unit); "Dark ids", "Frame and ids", "Wide ids without a language": `test/scripts/cover-formats.test.ts` (unit; the wide golden is unchanged).
- [ ] 3.2 `--surface` in `parseCoverArgs` and `COVER_USAGE` (`scripts/cover.ts`), `CoverOptions.surface` and the `format` refusal in `validateCoverSpec`. Scenarios "Dark is deterministic", "Surface option problems", "Surface on another format", "Surface on an unknown format", "Order of option problems", and the copied "Language option problems", "Missing out", "Wrong extension and two specs", "Missing folder", "Out names a folder": `test/scripts/cover.test.ts` and `test/scripts/cover-formats.test.ts` (unit).

## 4. Documentation and stills

- [ ] 4.1 README: `site.space` and `site.grid` beside the `site.*` paragraph, the line "every map and diagram piece takes it except `pipe`" changed to include `pipe`, the flow's `--surface` and the options table; ADR 0020 amended (the dark ground, naming what it amends in ADR 0009 and ADR 0017) and its row in `docs/adr/README.md`; `docs/roadmap.md`: this change, and the out-of-scope line "A dark-surface body diagram (AB#173)" revised. Check: `grep -n "except \`pipe\`" README.md` finds nothing, and `grep -n "AB#173" docs/roadmap.md` shows the revised line.
- [ ] 4.2 Stills for S4, light and dark: `npm run pieces:sheet` on both surfaces (the `pipe` cell), the `dead-letter-path` and `orders-api-delivery` fixtures wide and standing on both grounds, and a page of the spacing and grid tokens. Check: the owner approves them from the pull request.
