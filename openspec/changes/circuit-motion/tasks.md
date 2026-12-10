# Tasks: circuit-motion

## 1. Tokens

- [ ] 1.1 Add the `circuit` group and `circuit.trace.{idle,ingress,flow,branch}` to `tokens/source.json` and to `GROUPS` and `REQUIRED` in `scripts/tokens.ts`; run `npm run tokens`. Scenarios "Circuit token missing" and "Circuit values": unit tests of the same names in `test/tokens/illustration.test.ts`.

## 2. Module `src/brand/circuit/`

- [ ] 2.1 `tokens.ts` (`COLORS`, `STROKE`, `FPS`), `layout.ts`, `pieces.ts`, `camera.ts`, `path.ts` (`revealedPath`, `pointOnPath`), moved from the spike without scene types (`CbTraceId`, `CircuitBreakerBeat`, `CB_PATTERN`, `cameraAt` stay out). Scenarios "Colours come from the tokens", "Frame rate", "Weights from the tokens", "Half of an L-shaped path", "Nothing to draw", "Progress past the end", "Middle by length", "Clamped and degenerate input", "Without messaging", "With messaging", "Equal gaps", "Pattern sizes", "Edge card", "Levels keep aspect and stay on the board", "Mixing": unit tests in `test/brand/circuit.test.ts`; the colour literal part by the existing `test/brand/no-colour-literals.test.ts`.
- [ ] 2.2 `Trace.tsx` and `chrome.tsx` (`BoardShell` on a plain `div`, `Zone`, `LayerZones`, `Pad`, `StatusAndLegend`, `baseLegend`), text in the token font stacks. Scenarios "A flow trace half lit", "Not lit yet", "Colour and track overridden", "Legend starts with the trace weights", "Omitted items": unit tests in `test/brand/circuit.test.ts` (the element tree, rendered with `react-dom/server`).
- [ ] 2.3 `builder.ts`: the generic `Builder` with `animate` in place of `lift`, and `aim` for `l1`, `l2`, `l3`. Scenarios "Packet stays on the path and traces never dim", "Short segment", "Handling a call", "State is copied per frame", "Animate", "Fan-out arrives together", "Zoom while moving", "Zero frames": unit tests in `test/brand/circuit-builder.test.ts`.
- [ ] 2.4 `index.ts` exporting the module. Scenario "Imports of the module": unit test in `test/brand/circuit.test.ts` that reads every file's import specifiers and scene names.

## 3. Package

- [ ] 3.1 `./motion` in `package.json` `exports` and `src/brand/circuit` in `tsconfig.build.json`. Scenarios "Manifest identity", "Subpaths of the installed package", "Board drawn from the installed package", "No new dependency": `test/package/package.test.ts` (integration, packed build installed offline).

## 4. Spikes out, docs in

- [ ] 4.1 Remove `src/spikes/integration-circuit/`, `src/spikes/motherboard-hero/`, their npm scripts and `test/spikes/`. Check: `grep -rn "src/spikes" --exclude-dir=node_modules --exclude-dir=.git .` lists only records (ADRs, archived changes, the spike's docs).
- [ ] 4.2 `docs/circuit-board.md` (trace weights, colour roles, behaviour rules); `docs/architecture.md`, `README.md`, `AGENTS.md`, `docs/roadmap.md`, the spike README. Check: the reviewer compares them with the diff (DCS-6).
- [ ] 4.3 `npm run typecheck && npm run tokens:check && npm run build && npm test` passes.
