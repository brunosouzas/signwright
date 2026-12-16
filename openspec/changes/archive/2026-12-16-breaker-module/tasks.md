# Tasks: breaker-module (SW-442)

- [x] 1.1 `iso.breaker.face` and `iso.breaker.edge` in `tokens/source.json` and in the required tokens of `scripts/tokens.ts`, then `npm run tokens`. Check: `npm run tokens:check`.
- [x] 1.2 `breaker` in `Product`, `PRODUCTS` and the sign map of `src/iso/index.ts`. Scenario "The circuit breaker's module", with "The three products" unchanged: `test/iso/module.test.ts` (unit).
- [x] 1.3 A free socket is drawn as before: scenario "A free socket", `test/iso/module.test.ts` (unit). The refusal still holds with a name the package does not know (`bom`) and with `contract`. Scenario "A product with no module": `test/iso/module.test.ts` (unit).
- [x] 1.4 The palette check passes with the new tokens: "Palette of the iso pieces", `test/iso/palette.test.ts` (unit).
- [x] 1.5 The review sheet shows the four modules. Check: `npm run iso:sheet -- --out <file.svg>`, rendered.
- [x] 2.1 README: the products of `connectorModule` and the tone of each.
