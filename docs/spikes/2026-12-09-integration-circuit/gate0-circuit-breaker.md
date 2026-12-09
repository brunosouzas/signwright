# Gate 0 — Circuit Breaker (Integration Circuit)

SW-384 · storyboard before any scene spec (motion MOT-3).

## Board rule (Bruno, 2026-12-09)

- `motherboard-hero` stays as today’s L1 enterprise board.
- Gate 0 / EIP videos use the **copy** `src/spikes/integration-circuit/` — same PCB chrome, Application ~60% center, Ingress/Systems thin.
- Stills: `npm run still:circuit:all` → `out/stills/integration-circuit/`. Studio: `npm run studio:circuit` (port 3334).

## Beats (with source)

| # | Beat | Source |
|---|---|---|
| 1 | Checkout / Order path calls payment (or ERP); calls pass (CLOSED) | Blog “peak sale”; Fowler wrap |
| 2 | Backend times out; retries multiply load | Blog demo 20→60 calls |
| 3 | Failure threshold → OPEN; further calls fail without hitting Systems | Fowler trip; blog CIRCUIT-BREAKER:OPEN |
| 4 | After wait, HALF_OPEN test call | Fowler reset; blog resetTimeout |
| 5 | Success → CLOSED | Fowler / blog |

Optional (only if stills stay readable): declined card = business error, circuit stays CLOSED (blog + Fowler “not all errors”).

## Concepts (differ in structure)

### A — Integration Circuit zoom (recommend)

L1 full board → camera into **Order Service** (L2) → into **Circuit Breaker** module (L3: switch, state, cooldown). Same PCB grammar as the home motherboard. Shows *where* the pattern sits in a real solution.

**Why first:** matches the locked decision; tests nested Application/PatternModule + camera — the reuse question.

### B — Hub-only states

Keep today’s flat motherboard; Engine caption shows CLOSED/OPEN/HALF_OPEN; packets stop at Engine when OPEN. Minimal new geometry.

**Why weaker:** cheaper, but does not prove Application-inside-board or zoom language.

### C — One stage, two takes

Take 1 retry-only vs take 2 with breaker (classic comparison). Strong pedagogy; weak Integration Circuit reuse test.

**Why keep as control:** if A fails readability, C still ships a CB explainer — but SW-384’s success criterion is A.

## Handover for Bruno

1. Confirm brief in `README.md`.  
2. Pick Gate 0 concept (recommendation: **A**).  
3. Then: contact-sheet stills for A (and B if you want a side-by-side), then OpenSpec scene in `brunosouzas-videos`.

## Length (estimate)

~35–50 s for the CB experiment reel (not a full catalogue piece).
