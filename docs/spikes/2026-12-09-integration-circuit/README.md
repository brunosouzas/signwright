# Spike: Integration Circuit (2026-12-09)

> **Closed (SW-388, 2026-12-10).** The board of this spike is now the module `src/brand/circuit/`, published as `@brunosouzas/signwright/motion`; its grammar is [docs/circuit-board.md](../../circuit-board.md). The spike's code (`src/spikes/integration-circuit/`, the three scenes and the home loop) left this repository; it is readable at commit `29827dd`, and the scenes are rebuilt in `brunosouzas-videos` (SW-389). Commands and paths below describe the spike as it was.

**Linear:** [SW-384](https://linear.app/brunosouzas/issue/SW-384/integration-circuit-validate-l1-l2-l3-with-circuit-breaker-idempotent)  
**Depends on:** motherboard spike ([SW-383](https://linear.app/brunosouzas/issue/SW-383/signwright-reusable-motherboardhero-home-video-layouts), on `main`)

Internal name for the visual language (need not appear on the site): **Integration Circuit**.

## Decision (Bruno, 2026-12-09)

1. **Keep today’s motherboard.** `src/spikes/motherboard-hero/` stays the L1 enterprise board (home banner / five-scene loop). Do **not** mutate it for EIP videos.
2. **Copy → new model.** Integration Circuit is a **fork** of that board: same PCB grammar (grid, gold screws, pads, 45° traces, orange packet, colour legend, brand mark). Layout changes live only on the copy.
3. **Application is the highlight.** On the copy, the Application occupies ~60% of the useful area (center). Ingress and Systems (external) shrink with fewer / smaller cards — enough context to see where the EIP sits, not the hero.
4. **Patterns nest inside the Application** (Circuit Breaker, Idempotent Receiver, …), with their own internals (switch, state store, cooldown, object store, …).
5. Patterns do **not** replace an Integration Engine box; the Engine of the home board becomes, on this model, the **Application** shell that holds the pattern.

| Level | Name | What the viewer sees |
|---|---|---|
| **L1** | Enterprise context | Same family board; thin Ingress · **Application** · Systems · Messaging |
| **L2** | Application | Order Service / Payment Service (~60% center) |
| **L3** | Pattern | Circuit Breaker / Idempotent Receiver module + internals |

Camera moves in the **same SVG coordinate system** (zoom/pan). No hard cut to a different art style.

Home banner stays on **motherboard-hero** (macro). Article videos use the **integration-circuit** copy.

## Colour semantics (unchanged)

Ingress / flow / message (brand orange) / success / retry·warning / failure / inactive — from Signwright tokens (`color.state.*`, brand). Message pulse stays orange; tracks and pads carry state.

Do **not** invent a new accent for “pattern” (ADR 0009).

## Electronic metaphor (thin for the experiment)

A full component catalogue (relay, oscillator, filter, …) is **out of scope** for SW-384. For the two validation videos, introduce only what the story needs:

| Software role | Sketch metaphor (experiment) |
|---|---|
| Application | Nested board / module frame (orange stroke) |
| Circuit Breaker | Switch + State Store + Cooldown |
| Idempotent Receiver | Key check + Object Store (memory chip) |
| Object Store / State Store | Memory chip (cells fill) |

Richer component vocabulary → later DS work after reuse is proven.

## Code layout

| Path | Role |
|---|---|
| `src/spikes/motherboard-hero/` | Untouched base (SW-383) |
| `src/spikes/integration-circuit/` | Copy + Application-centric layout (this spike) |

Studio: `npm run studio:circuit` → http://localhost:3334

## Experiment videos (only these)

### 1. Circuit Breaker

**Sources:** [blog](https://brunosouzas.com/blog/circuit-breaker-in-mulesoft/), [Fowler](https://martinfowler.com/bliki/CircuitBreaker.html).

**Thesis:** Retry alone multiplies load on a struggling payment/ERP; a breaker opens and fails fast without calling the backend; HALF_OPEN tests recovery.

**L2:** Order Service (depends on external ERP).  
**L3:** Circuit Breaker — Circuit Switch, State Store (logical), Cooldown Timer.  
**Beats:** CLOSED + timeouts → OPEN (no call to Systems) → HALF_OPEN test → CLOSED.

### 2. Idempotent Receiver

**Sources:** [wiki](https://brunosouzas.com/wiki/idempotent-receiver-in-mulesoft/), [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html).

**Thesis:** Same key charges once; duplicate stops before the gateway.

**L2:** Payment Service (entered via Messaging / Work Queue).  
**L3:** Idempotent Receiver — Key Extractor, Key Validator, Object Store, Duplicate Handler.  
**Beats:** first message processes + stores key; second lights existing key and does **not** call Payment Gateway.

Idempotent Gate 0: [`gate0-idempotent-receiver.md`](./gate0-idempotent-receiver.md) — stills `evidence/idem-*.png` (same card; CB language already validated).


## Layers (Bruno, 2026-12-10)

The board is split into **INGRESS · APPLICATION · SYSTEMS**, plus **MESSAGING** only when the story uses it.

- Application holds one or more applications / APIs.
- Messaging hidden on Circuit Breaker (sync) so Application and the nested pattern gain height.
- Messaging shown on Idempotent Receiver (Work Queue is part of the path).
- Sizing still `evidence/sizing.png` (`ic-sizing-all-layers`) puts all four layers and two applications on one board to judge piece sizes.
- The strip below Messaging is the **status bar** (theme + current beat). The brand mark sits in the footer with the legend, outside that bar.
- Layout of this board is closed for Gate 0 (Bruno, 2026-12-10).
- Camera proof (same SVG): L1 full board → L2 Application → L3 Pattern. Stills `evidence/*-cam-l*.png`. Studio compositions `ic-cb-camera` and `ic-idem-camera` play the zoom. Beat motion comes after the camera framing is accepted.
- Piece sizes (`pieces.ts`): Ingress/Systems cards 96×44; application small cards 80×44; pattern height 160 with width from the row; messaging cards 200×36. Equal gaps place the pattern in the row. The application name has no `application` subtitle.
- Test scenes: `ic-cb-scene` and `ic-idem-scene`. Camera moves L1 → L2 → L3, then the packet travels the traces through the story beats. Renders: `npm run render:circuit` writes `out/web/ic-cb-scene.mp4` and `out/web/ic-idem-scene.mp4`; they are not committed (ADR 0015, ADR 0012).
- Circuit Breaker scene accepted for this stage: about 65 seconds, threshold of two failures, scene-specific pace. Behaviour: `pattern-behaviour.md`. Colours: `component-colors.md`. The Idempotent Receiver scene is still the earlier test render.

## Home loop on the circuit module (Bruno, 2026-12-10)

Composition `ic-home-loop` remakes the home banner loop of `motherboard-hero` on this module: the same five scenes and the same words (scene titles, engine operations, step captions, card statuses, HTTP results), drawn with this board's chrome, trace weights, arrival rule and timeline engine (`homeLoop.ts`, `HomeLoopBoard.tsx`). `motherboard-hero` stays as it was; the site keeps its current video until Bruno replaces it.

What changed from the original loop:

- Ingress traces are thin and caller blue; every other trace is thick (`flow`). The legend names both.
- Pads, cards and the engine change when the packet arrives, not before.
- The engine has no fixed orange dot: the packet is the only orange on the board, and it is hidden while the engine handles it.
- The engine is a chip in the middle of its zone, so the traces to Ingress and Systems are long. The queues hang from one bus between the zones.
- The scene title and the current step sit in the status bar; the HTTP result stays there in its colour at the end of a scene.
- Parallel calls (scatter-gather, the event fan-out) run as parallel packets (`Builder.moveAll`).
- In the event scene the publisher does not wait for subscribers (Bruno, 2026-12-10): the event goes to the topic and comes back, `✓ 202 Accepted` returns to the Order API, then the topic delivers the event to the engine, which dispatches it to ERP, Database and Notification. The scene ends at the subscribers. In the original, the packets stopped at the systems and the reply left the engine with nothing returning to it.
- About 42 s for the loop (the original ran 37 s), with short reading pauses on each step.
- One exception to the arrival rule, kept from the original: a queue's broker state (`IN FLIGHT`, `RETRY`, `EXHAUSTED`, `ACK`) changes on the Work Queue card while the packet is in the engine or at the ERP, because the broker tracks a message it already delivered. Every other card, pad and status changes only when a packet reaches it. Tests: `test/spikes/integration-circuit-home.test.ts`.

Render: `npm run render:circuit:home` writes `out/web/ic-home-loop.mp4` (not committed); stills `evidence/home-*.png` (`npm run still:circuit:home`).

## Where this goes (ADR 0015)

The board becomes a motion module of this package (`src/brand/circuit/`, subpath `./motion`); the three scenes become videos in `brunosouzas-videos`; both spikes leave this repository when the module is extracted. Order and reasons: [ADR 0015](../../adr/0015-circuit-board-module.md).

## Reuse report

[`reuse-report.md`](./reuse-report.md): what becomes the standard for the next EIP videos, the trace weights taken back from the home loop (`ingress` thin, `flow` thick), and the split between this package and `brunosouzas-videos` (ADR 0012).

## Out of scope

- Editing `motherboard-hero` for this experiment  
- Full EIP catalogue / Wire Tap / File Transfer queue  
- CloudHub cross-replica races, OSv2 latency storytelling  
- Recraft cast (optional later)  
- Public rename beyond the internal name  

## Gate 0

See `gate0-circuit-breaker.md`. Concept **A** (L1→L2→L3 on the Application-centric copy).

Visual target: [`chatgpt-reference/`](./chatgpt-reference/) — share https://chatgpt.com/s/t_6b19e00d39748191adca62338b880215  
Sketch: [`gate0-contact-sheet.html`](./gate0-contact-sheet.html)
