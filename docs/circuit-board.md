# The circuit board

The Integration Circuit board is the stage of the EIP videos: one board of 960 x 500 units, with the layers Ingress, Application, Systems and, when the story needs it, Messaging, and a packet that travels on traces between components. The module `src/brand/circuit/` draws it and is published as `@brunosouzas/signwright/motion` ([ADR 0015](adr/0015-circuit-board-module.md), [ADR 0016](adr/0016-motion-subpath-starts-with-the-board.md)). A scene in `brunosouzas-videos` writes only its story: which cards it draws, its beats and words, and its timing.

This page is the board's grammar. Every scene follows it, and a change to it is a visual change the owner approves from renders.

[ADR 0018](adr/0018-motherboard-parts-and-patterns.md) changes how components, patterns and the background are drawn, and behaviour rules 1 to 4. Until its change ships (SW-411), this page describes what is published.

[ADR 0019](adr/0019-scroll-behaviours.md), once accepted, lets the camera follow the message across the board on a web page on a phone. A video keeps behaviour rule 4.

## What the module gives a scene

| Part | Names |
|---|---|
| Palette, weights, frame rate | `COLORS`, `STROKE`, `FPS` (30) |
| Layout and piece sizes | `BOARD`, `boardLayers`, `appFrame`, `appRow`, `edgeCard`, `messagingCards`, `PIECE` |
| Camera | `L1_CAMERA`, `cameraFor` (`l1` the board, `l2` the application, `l3` the pattern), `mixCamera`, `viewBoxOf` |
| Traces | `Trace` (by role), `revealedPath`, `pointOnPath` |
| Chrome | `BoardShell`, `Zone`, `LayerZones`, `Pad`, `StatusAndLegend`, `baseLegend` |
| Timeline | `Builder`: `move`, `moveAll`, `hold`, `handle`, `mark`, `set`, `light`, `aim`, `animate` |

The module imports neither Remotion nor a font loader. `BoardShell` is a `div` that fills its parent; the scene puts it in its composition and loads Source Sans 3 and Source Code Pro with `@remotion/google-fonts`, the first families of the `font.sans` and `font.mono` stacks the board names. A scene renders `builder.frames[frame]`.

The board places one application in the Application layer. A piece the board does not have yet (a second application, a store chip, a key node, a switch) is drawn by the scene that needs it, and enters the module when a second video reuses it.

## Trace weights

A trace's width says what the trace is; its colour and its pads say the state. The weights are the tokens `circuit.trace.*`, read as `STROKE`; no board writes a trace width by hand, and `Trace` draws each role at its width.

| Role | Width (board units) | Colour | Where |
|---|---|---|---|
| `idle` | 1.75 | `traceIdle` | a track not yet lit |
| `ingress` | 2.5 | `caller` | the caller to the application, or to the first queue it publishes to |
| `flow` | 4.5 | `ice` | the message's main path: into the application, through the pattern, to messaging and to systems |
| `branch` | 2.5 | `ice` | a side trip that returns to the main line: a store lookup, a state read |

- The main line through a pattern is `flow`, so the packet's path reads as one thick line from entry to system. A part of the main line that shows a state (a switch lever) is still `flow`, in the state's colour (`Trace`'s `color`).
- A dashed guide and the connector between two chips are not traces, and keep their own thin strokes.
- The camera scales the strokes with the zoom, so the ratio holds at L3. Pads are 10 x 10 with a 2-unit stroke; a `flow` trace lands inside the pad.
- The legend starts with the `ingress` line and the `flow` bar (`baseLegend()`), then the colour squares.

## Colour roles

A component starts on the idle border. It takes its layer colour only when the packet reaches the connection that activates it. Colour means the component is in use, or it shows a status (ADR 0009: a state colour only where it means that state).

| Role | Colour | Token | `COLORS` |
|---|---|---|---|
| Idle component | border gray | `brand.dark.border` | `border` |
| Ingress | blue | `color.state.caller` | `ingress` |
| Application | teal | `brand.dark.tenavuAccent` | `application` |
| Pattern | brand orange | `illustration.accent` | `pattern` |
| Systems | periwinkle | `brand.dark.stackledgerAccent` | `system` |
| Messaging | gold | `brand.dark.warning` | `messaging` |
| Success status | green | `color.state.healthy` | `ok` |
| Failure status | red | `color.state.failure` | `err` |
| Transition status | yellow | `color.state.transitional` | `warn` |
| Blocked or ignored | orange | `color.state.blocked` | `blocked` |

[ADR 0017](adr/0017-colour-roles-orange-is-a-state.md) changes these roles (SW-409): no product, brand or state colour marks a layer, and colour goes only to whoever holds a state. Until that change ships, the table above holds. The application frame uses the application colour, not the pattern orange; the pattern uses brand orange because it is the subject of the video. Green and red on a system show the outcome of the call and replace the system colour while that status is visible.

## Behaviour rules

1. **The packet travels only on traces.** It leaves a component at the exit pad and arrives at the next entry pad; it never crosses the body of a card. While a component handles the call the packet is hidden (`handle`).
2. **Components change on arrival.** A component, a label or a counter changes when the packet reaches it, never before.
3. **Lit traces stay lit.** A trace stays idle gray until the packet crosses it; the crossed part takes the line colour and keeps it to the end of the video (`light` never dims).
4. **The camera zooms only inside the application.** L3 frames the pattern while the packet travels inside the application; when the packet goes to Systems or Ingress the camera returns to the whole board, so the external response is read there. The zoom runs while the packet keeps moving (`aim`).
5. **A still ending.** The video ends on a still frame held for more than 90 frames (more than 3 seconds).

Each scene sets its own pace and reading pauses; the first route is usually slower than its repeats.

## Every on-screen word

The words on the board come from the article the video illustrates (ADR 0004), listed with their source line in the scene's behaviour page in `brunosouzas-videos`. The layer titles (`INGRESS`, `APPLICATION`, `SYSTEMS`, `MESSAGING`) and the legend labels are part of the board the owner approved from the spike's renders (SW-384); they name the board's parts, not a claim of the article.

## History

The grammar was proved by the Integration Circuit spike (SW-384): its [reuse report](spikes/2026-12-09-integration-circuit/reuse-report.md), the [component colours](spikes/2026-12-09-integration-circuit/component-colors.md) and the [pattern behaviour](spikes/2026-12-09-integration-circuit/pattern-behaviour.md) of the Circuit Breaker and Idempotent Receiver test scenes. The spike's code is at commit `29827dd`.
