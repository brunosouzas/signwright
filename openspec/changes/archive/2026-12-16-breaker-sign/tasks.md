# Tasks: breaker-sign (SW-442)

- [x] 1.1 `breaker` in `SIGNS` and its outline in `SIGN_OUTLINES` of `src/pieces/symbol.ts`; in `test/pieces/mark-geometry.ts`, its stroke in `SIGN_LINES` and its name in `SIGN_NAMES`, and the count of marks in `test/pieces/mark-parts.test.ts` from 10 to 11. Scenarios "A sign inside the plug" (`test/pieces/brand-family.test.ts`, unit) and "The path is the mark" (`test/pieces/mark-parts.test.ts`, unit).
- [x] 1.2 The avatar accepts `sign: "breaker"`, and the refusal lists it. Scenarios "Breaker icon" and "Sign refused": `test/scripts/cover-formats.test.ts` (unit).
- [x] 1.3 The scenarios copied unchanged into the MODIFIED blocks stay green under `npm test`: "A sign without tenavu", "A sign on the Signature", "Several reasons, one refusal" (`test/pieces/brand-family.test.ts`), "A moved letter is caught", "A notch outside the body is caught" (`test/pieces/mark-parts.test.ts`), "Connector icon" and "Format refusal wins" (`test/scripts/cover-formats.test.ts`), all unit.
- [x] 1.4 The review sheet fits five signs: the signs row of `scripts/pieces-sheet.ts` steps 44 instead of 54. Check: `npm run pieces:sheet -- --out <file.svg>` shows the five signs whole in the `symbol` cell.
- [x] 2.1 README: the list of signs. Check: the paragraph on `sign` lists `log`, `errors`, `audit`, `contract`, `breaker`.
