# Proposal: circuit-motion (SW-388)

## Why

The Integration Circuit spike (SW-384, `src/spikes/integration-circuit/`) proved one board for three videos the owner
approved from renders: Circuit Breaker, Idempotent Receiver and the home banner loop. ADR 0015 decides that the board
becomes a motion module of this package, published as the first `./motion` export, and that the scenes move to
`brunosouzas-videos` on the package (SW-389). Until this change is released no circuit scene can be built there
without a third copy of the board (roadmap item 13m).

## What Changes

- New folder `src/brand/circuit/`, extracted from the spike, with no type of any scene in it:
  - `COLORS` (the board palette, read from the tokens), `STROKE` (the trace weights) and `FPS` (`tokens.motion.fps`, 30);
  - the trace weights move into `tokens/source.json` as the new group `circuit.trace` (`idle` 1.75, `ingress` 2.5,
    `flow` 4.5, `branch` 2.5, in board units), so they are written in one place;
  - layout and piece sizes: `BOARD`, `boardLayers`, `appFrame`, `appRow`, `edgeCard`, `messagingCards`, `PIECE`;
  - camera: `L1_CAMERA`, `cameraFor` (L1, L2, L3), `mixCamera` (now clamps t to 0..1), `viewBoxOf`;
  - left in the spike, as scene or demo code: `CB_PATTERN`, `IDEM_PATTERN`, `cameraAt`, `CAMERA_FRAMES`, `fitAspect`
    (unused by the boards), `frameOf`, `idemKeyNode`, the trace id types and the beat types;
  - traces: `revealedPath`, `pointOnPath`, and one `Trace` component that takes a role and a progress, so no board
    writes a trace width;
  - chrome: `BoardShell` (its `layout: "video" | "home"` becomes `padding`, default `3.5%`), `Zone` (with a
    subtitle), `LayerZones`, `Pad`, `StatusAndLegend`, `baseLegend`;
  - the timeline engine `Builder`, generic over the beat, the trace ids and the live state (`move`, `moveAll`, `hold`,
    `handle`, `mark`, `set`, `light`, `aim`, and `animate`, which replaces the Circuit Breaker's `lift`); `aim` also
    takes `l2` (the spike's engine took `l1` and `l3`), and `hold(0)`, `animate(0)` and `moveAll([])` add no frame.
- `package.json` exports `./motion` (the folder's `index.ts`), built by `tsconfig.build.json`. The module imports
  neither Remotion nor the web-font loader: React stays the only (optional) peer. ADR 0016 (proposed here) records
  this, and amends ADR 0015 step 3: `brunosouzas-videos` keeps its copy of the rest of `src/brand/`.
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

- More than one application in the Application layer: the spike drew it but no video used it, so `appFrame` places
  one application. It enters the module when a video needs it (owner at G1, 2026-12-10: a thing enters signwright
  only when a second video reuses it).

- The devDependencies: `@remotion/cli` stays for the Remotion Studio of later work; no package is added or removed.

- The scenes: their stories, boards (cards, labels, pattern internals), beats, strings, compositions and renders, and
  `pattern-behaviour.md` per pattern. They go to `brunosouzas-videos` (SW-389).
- Pattern pieces (store chip, key node, switch, counter): they move into the module when a second scene needs one
  (ADR 0015).
- The rest of `src/brand/` (state blocks, arrows, cast motion, fonts): it stays unpublished, and its copy in
  `brunosouzas-videos` stays (ADR 0012), until a change of its own.
- Any change to how the board looks: the module draws what the approved spike drew.
- The site's home banner (step 4 of ADR 0015).

## Open questions (G1)

1. D1: `./motion` holds only the circuit board, without Remotion (recommended, ADR 0016), or all of `src/brand/`
   with Remotion as optional peers. With the second, the "Motion subpath with React only" and "A scene-free,
   Remotion-free module" requirements change and ADR 0016 is rewritten.
2. `aim` also takes `l2` (the spike's engine took `l1` and `l3`; `cameraFor` already frames L2). Recommended: keep,
   so a scene can hold the application view without its own camera code.

## Implicit requirements

- **Errors and invalid input:** out-of-range progress is clamped (`revealedPath`, `pointOnPath`, `mixCamera`); a
  polyline with fewer than two points gives an empty path or its only point; zero frames and no routes add nothing.
  A missing or mistyped circuit token fails the token build. A `move` or `moveAll` with a speed that is not a positive finite
  number, messaging cards that do not fit throw a `RangeError`; in the
  spike the first hung and the others drew outside their layer. The palette, the weights and `boardLayers` take no
  input that can be out of range: their scenarios check the values.
- **Limits:** the board is 960 x 500 units; every camera rectangle keeps that aspect and stays on the board. An
  application row keeps its pattern at least 120 wide; a row with more cards than fit is not supported.
- **Repetition and idempotency:** the frame logic is pure; building the same timeline twice gives the same frames.
- **Concurrency, security, logs:** n/a: a library of pure functions and React components, no I/O.
- **Compatibility:** only additions to the package API; the spikes were never exported. Minor release.

## Documentation

- `docs/circuit-board.md` (new): the board grammar.
- `docs/architecture.md`: module map (`src/brand/circuit/`, `./motion`; spikes removed).
- `README.md`: the `./motion` subpath.
- `AGENTS.md`: the spike exception ends; layout names `src/brand/circuit/`; the copy rule for `src/brand/` excludes
  `circuit/`, which reaches `brunosouzas-videos` through releases (ADR 0016).
- `docs/adr/0016-motion-subpath-starts-with-the-board.md` (new) and the ADR index; ADR 0015 and 0012 marked amended.
- `docs/roadmap.md`: item 13m.
- `docs/spikes/2026-12-09-integration-circuit/`: stays as the spike's record; its README points to the module.
- Vault after the merge: the project's `changelog.md` and `roadmap.md`.
