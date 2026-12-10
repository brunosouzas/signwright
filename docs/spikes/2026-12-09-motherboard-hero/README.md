# Spike: MotherboardHero (2026-12-09)

> **Closed (SW-388, 2026-12-10).** Superseded by the home loop on the circuit board (ADR 0015); the spike's code (`src/spikes/motherboard-hero/`) left this repository and is readable at commit `29827dd`. The board grammar is [docs/circuit-board.md](../../circuit-board.md). Commands and paths below describe the spike as it was.

Reusable EIP board: four pillars + five pattern scenes. Packet = brand orange; ingress = caller; systems/messaging = ice; status on pads/borders only (`color.state.*`). Flat ink grammar ([ADR 0009](../../adr/0009-one-piece-grammar.md)): no blur, no gradients, no neon glow.

**Linear:** [SW-383](https://linear.app/brunosouzas/issue/SW-383/signwright-reusable-motherboardhero-home-video-layouts)

Board art viewBox is **960×500**. Two Remotion framings share the same art (`preserveAspectRatio` meet — no stretch):

| Layout | Composition | Frame | Use |
|---|---|---|---|
| `video` | `motherboard-loop` | 1920×1080 (16:9) | EIP videos, Studio default |
| `home` | `motherboard-loop-home` | 1920×900 | Site home loop (tighter vertical margin) |

## Studio

```sh
npm run studio:motherboard
```

Opens http://localhost:3333 (`@remotion/cli` is a pinned devDependency).

### Compositions

| Id | What |
|---|---|
| `motherboard-loop` | Full reel, video frame |
| `motherboard-loop-home` | Full reel, home strip |
| `motherboard-loop-paper` | Full reel, paper theme, video frame |
| `mb-sync` … `mb-events` | One pattern each (video frame) |

## Render for the site

Prefer the **home** composition for `public/videos/home/`:

```sh
npm run still:motherboard
npm run render:motherboard
```

Copy into `brunosouzas.com` as `public/videos/home/motherboard-loop.{png,mp4}`.

For EIP videos / catalogue, use `motherboard-loop` (16:9) or `mb-<scene>`.

## Pillars

| Area | Role |
|---|---|
| Ingress | Order API · Payment API · Scheduler |
| Integration Engine | Orchestration (dynamic ops caption) |
| Systems | ERP · Database · Notification |
| Messaging | Work Queue · Event Topic · Dead Letter Queue |

## Scenes (matrix)

1. **Synchronous** — Order → Engine → ERP+DB (scatter-gather) → Notify → Order **200**
2. **Error Handling** — Payment → Engine → ERP **FAILED** → Notify → Payment **502** (no DB write)
3. **Asynchronous** — Scheduler → Work Queue → consume → ERP+DB → **ACK** (no HTTP reply to Scheduler)
4. **Retry & DLQ** — Scheduler → Queue → ERP fail → **RETRY** → fail → **DLQ**
5. **Event-Driven** — Order → Event Topic → ERP/DB/Notification subscribe → Order **202**

HTTP status codes only on Order / Payment.

## Next (SW-383)

- [ ] Bruno Studio / stills pass
- [ ] Promote out of `src/spikes/` into published motion / catalogue when approved
- [ ] Taller **internal** board geometry for video-only if 960×500 still feels tight
- [ ] Per-pattern clips in `brunosouzas-videos`
