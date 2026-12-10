# Reuse report: Integration Circuit (SW-384)

Date: 2026-12-10. Inputs: the two test scenes of this spike (`ic-cb-scene`, `ic-idem-scene`), the home loop of `motherboard-hero` (SW-383, rendered as `motherboard-loop.mp4`), and ADR 0012.

The question this report answers: what of this spike becomes the standard for the next EIP videos, where that code lives, and what each new video still writes for itself.

## 1. What the two scenes proved

- **One board, three levels.** L1 (enterprise), L2 (application) and L3 (pattern) are camera framings of the same SVG. No cut and no second art style. Both scenes use it unchanged (`camera.ts`).
- **One timeline engine.** `Builder` in `sceneMotion.ts` (`move`, `hold`, `handle`, `mark`, `set`, `light`, `aim`) built a 65 s synchronous story (Circuit Breaker) and a 26 s asynchronous story with a store and two deliveries (Idempotent Receiver). Only the story functions differ.
- **The behaviour rules held for both** (`pattern-behaviour.md`): the packet travels only on traces, components stay idle until the packet reaches them, labels change on arrival, the camera zooms only while the packet is inside the application, lit traces stay lit, and the last 90 frames are still (SCN-4).
- **The colour code held for both** (`component-colors.md`, ADR 0009). The Idempotent Receiver added one meaning, `color.state.blocked` for the ignored duplicate, taken from the book diagram.
- **The approved-source rule held** (ADR 0004). Every on-screen string of both scenes is traced to the article in `pattern-behaviour.md`.

## 2. What the home loop has that the scenes lost: trace weight

The home loop draws traces in two weights, and its legend names them: a **thin blue line, `ingress`**, and a **thick white bar, `flow`**. A caller's request enters on a thin line. The work the engine does with other systems (systems and messaging) runs on a thick one. The viewer sees, before reading any label, where a request comes in and where the integration works.

| Trace | Home (`motherboard-hero/routes.ts`) | Circuit copy before `9251615` (`tokens.ts`) |
|---|---|---|
| idle | 1.75 | 1.75 |
| ingress | 2.5 | 2.5 |
| system | **4.5** | 2.5 |
| messaging | **4.5** | 2.5 |

The copy flattened system and messaging to 2.5 in its first commit (`45692b4`), with no recorded reason. Inside the patterns, widths were then set by hand per scene (Circuit Breaker internal line 3 and switch 4, store branch 2; Idempotent Receiver internal line 2.5, store branch 2). The legend switched from line samples to colour squares, so the weight no longer has a name.

### Proposed standard: three lit weights, one meaning each

| Role | Width (board units, 960×500) | Colour | Where |
|---|---|---|---|
| `idle` | 1.75 | `traceIdle` | every track not yet lit |
| `ingress` | 2.5 | `caller` | the caller to the application or the first queue it publishes to |
| `flow` | 4.5 | `ice` | the message's main path: application to messaging, application to systems, and the main line through the pattern |
| `branch` | 2.5 | `ice` | a side trip that returns to the main line: a lookup in a store, a state read |

Rules:

1. A width says what the trace is, not what state it is in. State stays in colour (pads, borders, counters).
2. The main line through a pattern is `flow`, so the packet's path reads as one thick line from entry to system. Side trips into a store are `branch`.
3. Widths come from one constant (`STROKE`); no board writes a trace width by hand.
4. The camera scales the strokes with the zoom, so the ratio holds at L3.
5. The legend shows `ingress` and `flow` as line samples, as the home loop does, before the colour squares.
6. Pads stay 10×10 with a 2-unit stroke; a 4.5 trace still lands inside the pad.

Bruno approved the standard on 2026-12-10, and both scenes now use it (stills in `evidence/`; `npm run render:circuit` writes the renders to `out/web/`, not committed). The table and the rules are kept in `component-colors.md`, section "Trace weights".

## 3. Other lessons from the home loop

What it does well and the scenes should keep:

- The trace draws itself from pad to pad behind the packet (`evolvePath`; the copy's `revealedPath` does the same).
- A system card shows the outcome in its own corner (`COMMITTED`, `SENT`, `FAILED`, `IN FLIGHT`), coloured by state. The scenes use counters in the Systems column instead; both work, and a scene may choose either.
- Layer subtitles (`how integration begins`, `where business happens`) explain the board to a first-time viewer. They are home copy, not article copy, so an EIP scene uses them only if the article says it.

What it does differently from the rules the scenes now follow (all fixed in the remake, `ic-home-loop`, section 5):

- The engine's entry pad turns blue before the packet arrives (rule: components change on arrival).
- The engine's centre dot stays brand orange while the packet travels outside the chip, so the viewer sees two "packets".
- The engine labels (`[publish to queue]`, `[attempt 1]`) are home copy with no source; fine for the home banner, not for an EIP scene.

## 4. Where the code goes (ADR 0012)

Decided in [ADR 0015](../../adr/0015-circuit-board-module.md) (2026-12-10), as proposed below, with two additions: the MP4 evidence leaves this repository before SW-384 merges, and the module's change removes both spikes.

This spike keeps compositions, a Remotion root and video files in this repository, which ADR 0012 does not allow outside a spike. The split proposed for after the spike:

| Goes to `signwright` (published, `./motion`) | Goes to `brunosouzas-videos` (each video) |
|---|---|
| Board tokens: `COLORS`, `STROKE` with the weights above, `FPS` | The scene's story: the `build…Scene` function, its timing and pace |
| Board chrome: `BoardShell`, `Zone`, `LayerZones`, `Pad`, `StatusAndLegend` (legend items as data) | The scene's board: which cards, labels and pattern internals it draws |
| Layout: `boardLayers`, `appFrame`, `appRow`, `edgeCard`, `messagingCards`, piece sizes | Beats and on-screen strings (from the article) |
| Camera: L1/L2/L3 framing, `mixCamera`, `viewBoxOf` | The Remotion root, compositions, renders and stills |
| Timeline engine: a generic `Builder` (move, moveAll, hold, handle, mark, set, light, aim) and `revealedPath`, `pointOnPath` | `pattern-behaviour.md` for that pattern |
| Shared pattern pieces once a second pattern needs them: store chip, key node, switch, counter | |

The two boards (`CircuitBreakerBoard`, `IdempotentReceiverBoard`) each draw their own lines and inline widths today. Before the move, the trace drawing becomes one component (`Trace`, with `role` and `progress`), so a scene board only lists its paths.

The module moves as a spec change of its own (an OpenSpec change for the `./motion` subpath), then a release, then the two scenes move to `brunosouzas-videos` and use the package. Until then the spike stays here as evidence, as this card allows.

## 5. The home loop

Two options, for Bruno:

1. **Keep it as it is.** It is the home banner, it works, and the spike README says not to edit it for this experiment.
2. **Remake it on the extracted module.** The home then shares one grammar with the EIP videos (trace weights, arrival rule, legend), and its defects above go away. It becomes a scene in `brunosouzas-videos`, like the others.

Bruno chose option 2 on 2026-12-10, without waiting for the module to move. The remake is the composition `ic-home-loop` in this spike (see the README, "Home loop on the circuit module"). Building it needed two changes to the shared code, both kept for the module: `Builder` is generic over the scene's live state and moves parallel packets (`moveAll`), and the legend is a list of items (`baseLegend()` plus each scene's own).

## 6. Checklist for the next EIP video

1. Article published or approved; list every on-screen string with its source line.
2. Story in beats on the four layers (Ingress, Application, Systems, Messaging only when used).
3. Camera: L1 for context, L3 only while the packet is inside the application.
4. Traces: `ingress`, `flow`, `branch`; colours from `component-colors.md`.
5. Stills of each beat, then the render; last 90 frames still.
6. Bruno approves from the renders.
