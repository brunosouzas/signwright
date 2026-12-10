# Tasks: circuit-motion

## 1. Tokens

- [ ] 1.1 Add the `circuit` group and `circuit.trace.{idle,ingress,flow,branch}` to `tokens/source.json` and to `GROUPS` and `REQUIRED` in `scripts/tokens.ts`; run `npm run tokens`. Scenarios "Circuit token missing", "Circuit token with the wrong type", "Circuit values": unit tests of the same names in `test/tokens/illustration.test.ts`. Scenarios "Source with an unknown group" (eighteen groups) and "New groups accepted" (`circuit.trace.flow`): the existing tests of those names in `test/tokens/illustration.test.ts`, updated; "Source file missing or not an object" and "Token without a type": their existing tests, unchanged.

## 2. Module `src/brand/circuit/`

- [ ] 2.1 `tokens.ts` (`COLORS`, `STROKE`, `FPS`), `layout.ts`, `pieces.ts`, `camera.ts` (`mixCamera` clamps), `path.ts` (`revealedPath`, `pointOnPath`), moved from the spike with `.ts` import specifiers and without what the proposal leaves in the spike. Scenarios "Colours come from the tokens", "Frame rate", "Weights from the tokens", "A quarter of an L-shaped path", "Nothing to draw", "Progress past the end", "Middle by length", "Clamped and degenerate input", "Without messaging", "With messaging", "Two applications", "Messaging cards", "Equal gaps", "Too many cards", "Pattern sizes", "Edge card", "Levels keep aspect and stay on the board", "Mixing", "Mixing out of range": unit tests in `test/brand/circuit.test.ts`; the colour-literal part also by the existing `test/brand/no-colour-literals.test.ts`.
- [ ] 2.2 `Trace.tsx` and `chrome.tsx` (`BoardShell` on a plain `div` with `padding`, `Zone`, `LayerZones`, `Pad`, `StatusAndLegend`, `baseLegend`), text in the token font stacks. Scenarios "A flow trace half lit", "Not lit yet", "Colour and track overridden", "No hand-written trace width", "Legend starts with the trace weights", "Omitted items", "Shell framed by a camera": unit tests in `test/brand/circuit.test.ts` (rendered with `react-dom/server`, no Remotion).
- [ ] 2.3 `builder.ts`: the generic `Builder` (`animate` in place of `lift`, `aim` for `l1`, `l2`, `l3`, nothing added for zero frames or no routes). Scenarios "Packet stays on the path and traces never dim", "Reveal by path", "Short segment", "Handling a call", "State is copied per frame", "Animate", "Zero frames", "Fan-out arrives together", "No routes", "Zoom while moving", "Aim over zero frames": unit tests in `test/brand/circuit-builder.test.ts`.
- [ ] 2.4 `index.ts` exporting the module. Scenarios "Imports and names in the module" and "A forbidden import": unit tests in `test/brand/circuit.test.ts` (the check is a function run on the folder and on two fixture texts).

## 3. Package

- [ ] 3.1 `./motion` in `package.json` `exports` and `src/brand/circuit` in `tsconfig.build.json`. Scenarios "Manifest identity", "Subpaths of the installed package", "Old name does not resolve", "Board drawn from the installed package", "No new dependency": `test/package/package.test.ts` (integration, the packed build installed offline; the last two are new tests, "Old name does not resolve" is unchanged).

## 4. Spikes out, docs in

- [ ] 4.1 Remove `src/spikes/integration-circuit/`, `src/spikes/motherboard-hero/`, their npm scripts and `test/spikes/`. Check: `grep -rn "src/spikes" --exclude-dir=node_modules --exclude-dir=.git .` lists only records (ADRs, archived changes, the spike's docs, this change).
- [ ] 4.2 `docs/circuit-board.md` (trace weights, colour roles, behaviour rules); ADR 0016 accepted and the ADR index; `docs/architecture.md`, `README.md`, `AGENTS.md` (spike exception, copy rule), `docs/roadmap.md`, the spike README. Check: the reviewer compares them with the diff (DCS-6).
- [ ] 4.3 `npm run typecheck && npm run tokens:check && npm run build && npm test` passes.
