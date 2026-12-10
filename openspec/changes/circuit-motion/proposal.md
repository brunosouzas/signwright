# Proposal: circuit-motion (SW-388)

## Why

The Integration Circuit spike (SW-384, `src/spikes/integration-circuit/`) proved one board for three videos the owner
approved from renders: Circuit Breaker, Idempotent Receiver and the home banner loop. ADR 0015 decides that the board
becomes a motion module of this package, published as the first `./motion` export, and that the scenes move to
`brunosouzas-videos` on the package (SW-389). Until this change is released no circuit scene can be built there
without a third copy of the board (roadmap item 13m).

## What Changes

- New folder `src/brand/circuit/`, extracted from the spike, with no type of any scene in it:
  - `COLORS` (the board palette, read from the tokens), `STROKE` (the trace weights) and `FPS` (30);
  - the trace weights move into `tokens/source.json` as the new group `circuit.trace` (`idle` 1.75, `ingress` 2.5,
    `flow` 4.5, `branch` 2.5, in board units), so they are written in one place;
  - layout and piece sizes: `BOARD`, `boardLayers`, `appFrame`, `appRow`, `edgeCard`, `messagingCards`, `PIECE`;
  - camera: `L1_CAMERA`, `cameraFor` (L1, L2, L3), `mixCamera`, `viewBoxOf`;
  - traces: `revealedPath`, `pointOnPath`, and one `Trace` component that takes a role and a progress, so no board
    writes a trace width;
  - chrome: `BoardShell`, `Zone` (with a subtitle), `LayerZones`, `Pad`, `StatusAndLegend`, `baseLegend`;
  - the timeline engine `Builder`, generic over the beat, the trace ids and the live state (`move`, `moveAll`, `hold`,
    `handle`, `mark`, `set`, `light`, `aim`, and `animate`, which replaces the Circuit Breaker's `lift`).
- `package.json` exports `./motion` (the folder's `index.ts`), built by `tsconfig.build.json`. The module imports
  neither Remotion nor the web-font loader: React stays the only (optional) peer.
- `docs/circuit-board.md`: the board grammar (trace weights, colour roles, behaviour rules).
- `src/spikes/integration-circuit/`, `src/spikes/motherboard-hero/`, their npm scripts and their tests are removed;
  the spike exception of ADR 0015 ends. Their code stays readable at `29827dd` for SW-389.

## Capabilities

### New Capabilities

- `circuit-motion`: the Integration Circuit board module.

### Modified Capabilities

- `npm-package`: "Package identity" (eight subpaths, `./motion` added) and a new requirement for the motion subpath.
- `design-tokens`: a new requirement for the circuit trace tokens.

## Out of scope

- The scenes: their stories, boards (cards, labels, pattern internals), beats, strings, compositions and renders, and
  `pattern-behaviour.md` per pattern. They go to `brunosouzas-videos` (SW-389).
- Pattern pieces (store chip, key node, switch, counter): they move into the module when a second scene needs one
  (ADR 0015).
- The rest of `src/brand/` (state blocks, arrows, cast motion, fonts): it stays unpublished, and its copy in
  `brunosouzas-videos` stays (ADR 0012), until a change of its own.
- Any change to how the board looks: the module draws what the approved spike drew.
- The site's home banner (step 4 of ADR 0015).

## Implicit requirements

- **Errors and invalid input:** out-of-range progress is clamped (`revealedPath`, `pointOnPath`, `mixCamera`); a
  polyline with fewer than two points gives an empty path or its only point. A missing circuit token fails the token
  build, as every required token does.
- **Limits:** the board is 960 x 500 units; every camera rectangle keeps that aspect and stays on the board.
- **Repetition and idempotency:** the frame logic is pure; building the same timeline twice gives the same frames.
- **Concurrency, security, logs:** n/a: a library of pure functions and React components, no I/O.
- **Compatibility:** only additions to the package API; the spikes were never exported. Minor release.

## Documentation

- `docs/circuit-board.md` (new): the board grammar.
- `docs/architecture.md`: module map (`src/brand/circuit/`, `./motion`; spikes removed).
- `README.md`: the `./motion` subpath.
- `AGENTS.md`: the spike exception ends; layout names `src/brand/circuit/`.
- `docs/roadmap.md`: item 13m.
- `docs/spikes/2026-12-09-integration-circuit/`: stays as the spike's record; its README points to the module.
- Vault after the merge: the project's `changelog.md` and `roadmap.md`.
