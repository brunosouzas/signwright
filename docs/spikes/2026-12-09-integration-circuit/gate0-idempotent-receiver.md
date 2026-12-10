# Gate 0 — Idempotent Receiver (Integration Circuit)

SW-384 · same Application-centric board copy as Circuit Breaker.

## Board

- Spike: `src/spikes/integration-circuit/IdempotentReceiverBoard.tsx`
- Compositions: `ic-idem-new` · `ic-idem-charged` · `ic-idem-duplicate`
- Stills: `npm run still:circuit:idem` → `out/stills/integration-circuit/idem-*.png`
- Studio: `npm run studio:circuit` (port 3334) — pick `ic-idem-*`

## Beats (with source)

| # | Beat | Source |
|---|---|---|
| 1 | `PAY-001` arrives on Work Queue; Key Check **MISS**; Object Store **EMPTY**; gateway not yet called | Wiki + EIP Idempotent Receiver; ChatGPT NEW MESSAGE |
| 2 | First process stores key; Payment Gateway charged once (**£1** / 1 TRANSACTION) | Wiki / EIP — process once |
| 3 | Duplicate `PAY-001`; Key Check **HIT**; store already has key; **no** second charge | Wiki / EIP — same effect |

## Layout notes

Payment Service (~60% center). Ingress = Payment Producer (thin). Systems = Payment Gateway + totals. Messaging strip carries the Work Queue tag — async entry, as locked in the brief.
