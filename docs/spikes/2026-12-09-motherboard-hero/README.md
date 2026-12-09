# Spike: MotherboardHero (2026-12-09)

Reusable EIP board: four pillars + five pattern scenes. Packet = brand orange; ingress = caller; systems/messaging = ice; status on pads/borders only (`color.state.*`). Flat ink grammar ([ADR 0009](../../adr/0009-one-piece-grammar.md)): no blur, no gradients, no neon glow.

**Linear:** [SW-383](https://linear.app/brunosouzas/issue/SW-383/signwright-reusable-motherboardhero-home-video-layouts) — promote this spike into a lasting artefact (home + video layouts). Recovered into the repo after an accidental local-main commit was reset.

Board art viewBox is **960×500** (taller than the first home strip). Remotion compositions are **1920×1080** (16:9) so the board has vertical margin for video; the site home loop uses the same reel.

## Studio

```sh
npx remotion studio src/spikes/motherboard-hero/index.ts --port 3333
```

### Compositions

| Id | What |
|---|---|
| `motherboard-loop` | Full reel (all five scenes) |
| `motherboard-loop-paper` | Same on paper theme |
| `mb-sync` | Synchronous Integration only |
| `mb-error` | Error Handling only |
| `mb-async` | Asynchronous Processing only |
| `mb-retry-dlq` | Retry & Dead Letter only |
| `mb-events` | Event-Driven Integration only |

## Render for the site

From the repository root (needs network the first time for the headless browser / fonts):

```sh
npx remotion still src/spikes/motherboard-hero/index.ts motherboard-loop \
  --output out/stills/motherboard-loop.png --frame=0
npx remotion render src/spikes/motherboard-hero/index.ts motherboard-loop \
  out/web/motherboard-loop.mp4
```

Copy into `brunosouzas.com` as `public/videos/home/motherboard-loop.{png,mp4}` (see IntegrationFlow on the site).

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

HTTP status codes only on Order / Payment. Reuse this board for pattern explainers — swap motion, keep geometry.

## Next (SW-383)

- [ ] Compact / banner composition if the home needs a shorter crop than 16:9
- [ ] Move out of `src/spikes/` into published motion / catalogue path when Bruno approves stills
- [ ] Per-pattern clips consumed by `brunosouzas-videos` EIP pages
