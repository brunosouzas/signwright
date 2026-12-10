# ADR 0015: The circuit board is a motion module; its scenes are videos

- Status: accepted
- Date: 2026-12-10
- Applies: [ADR 0012](0012-videos-in-their-own-repository.md) to the Integration Circuit spike (SW-384); nothing in 0012 changes

## Context

The Integration Circuit spike (`src/spikes/integration-circuit/`) proved one board for three videos: the Circuit Breaker scene, the Idempotent Receiver scene, and the home banner loop remade from `src/spikes/motherboard-hero/` ([reuse report](../spikes/2026-12-09-integration-circuit/reuse-report.md)). The three share the board's chrome, layout, camera, trace weights and timeline engine; only the story and the scene's own pieces differ.

ADR 0012 keeps the motion components in this library, to be published as the subpath `./motion`, and puts every scene, Remotion root and video file in `brunosouzas-videos`. The spike breaks the second half on purpose: it holds compositions, a Remotion root and, on its branch, rendered MP4 evidence. Before it merges, the split has to be decided.

## Options considered

1. **Everything to `brunosouzas-videos`.** The board would be one more folder there. The library would stay as it is, but the board could not be reused by anything that is not a video in that repository, and the grammar (trace weights, colour roles, arrival rule) would have no versioned home next to the tokens it reads.
2. **Board in the library, scenes in `brunosouzas-videos`.** The board is a motion component under ADR 0012 and is published with `./motion`; each video uses it from the package.
3. **Everything stays in the library as a spike.** No move, but it contradicts ADR 0012 for good and keeps growing the package's repository with videos.

## Decision

Option 2, decided by the agent at the owner's request on 2026-12-10.

**In this library** (folder `src/brand/circuit/`, published with the first release that exports `./motion`):

- the board palette and trace weights (`COLORS`, `STROKE`, `FPS`), read from the tokens, with no value of their own;
- the board chrome: `BoardShell`, `Zone` (with a subtitle), `LayerZones`, `Pad`, `StatusAndLegend` with `baseLegend()` and legend items as data;
- the layout and piece sizes (`boardLayers`, `appFrame`, `appRow`, `edgeCard`, `messagingCards`, `PIECE`);
- the camera (L1/L2/L3 framing, `mixCamera`, `viewBoxOf`);
- traces: `revealedPath`, `pointOnPath`, and one `Trace` component that takes a role (`ingress`, `flow`, `branch`) and a progress, so no scene writes a width;
- the timeline engine `Builder`, generic over the beat, the trace ids and the live state, with no type of any scene in it;
- the board grammar as a page of the package's docs: trace weights, colour roles and the behaviour rules every scene follows (packet only on traces, components change on arrival, the camera zooms only inside the application, lit traces stay lit, a still ending).

The frame logic gets unit tests; CI still renders nothing.

**In `brunosouzas-videos`** (one scene each, on the package):

- the Circuit Breaker scene, the Idempotent Receiver scene and the home loop: their stories, their boards (cards, labels, pattern internals), their beats and on-screen strings with sources, their compositions and renders;
- each pattern's behaviour page (`pattern-behaviour.md` today, split by scene).

The home loop is a video like the others; the site plays its MP4.

**What leaves this repository:**

- Before SW-384 merges, the MP4 evidence under `docs/spikes/2026-12-09-integration-circuit/evidence/` leaves this repository; the PNG stills and the spike's docs stay as its record. The renders are made again in `brunosouzas-videos`.
- The change that creates `src/brand/circuit/` removes `src/spikes/integration-circuit/` and `src/spikes/motherboard-hero/`. The home loop on the circuit board supersedes `motherboard-hero`.

## Consequences

- The work runs in this order, each a change of its own:
  1. SW-384 merges: the spike, this ADR and the reuse report, without video files.
  2. A spec change here (`circuit-motion`) extracts the module into `src/brand/circuit/` with its tests, exports `./motion`, removes both spikes, and is released.
  3. `brunosouzas-videos` moves to that release, drops its copy of `src/brand/` (ADR 0012), and adds the three scenes on the package.
  4. brunosouzas.com replaces the home banner MP4 with the new render.
- Until step 2 is released, no scene of the circuit board is built in `brunosouzas-videos`, so no third copy of the board exists.
- A new pattern video adds only its story, its board and its pattern pieces. A pattern piece moves into the module when a second scene needs it (a store chip, a key node, a switch).
- The grammar changes in one place and reaches every scene through a release, so a change to it is a visual change the owner approves from renders.
