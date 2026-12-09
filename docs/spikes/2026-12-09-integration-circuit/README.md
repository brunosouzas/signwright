# Spike: Integration Circuit (2026-12-09)

**Linear:** [SW-384](https://linear.app/brunosouzas/issue/SW-384/integration-circuit-validate-l1-l2-l3-with-circuit-breaker-idempotent)  
**Depends on:** motherboard spike ([SW-383](https://linear.app/brunosouzas/issue/SW-383/signwright-reusable-motherboardhero-home-video-layouts), on `main`)

Internal name for the visual language (need not appear on the site): **Integration Circuit**.

## Decision (Bruno, 2026-12-09)

Follow the refined direction: patterns do **not** replace the Integration Engine. They live **inside** an Application on the same motherboard family as the home banner. Article videos navigate depth on one board; they are not a second art style.

| Level | Name | What the viewer sees |
|---|---|---|
| **L1** | Enterprise | Current home board: Ingress · Engine · Systems · Messaging |
| **L2** | Application | One app module (~60% of useful area) with internal wiring |
| **L3** | Pattern | Zoom into a pattern module (Circuit Breaker, Idempotent Receiver, …) |

Camera moves in the **same SVG coordinate system** (zoom/pan). No hard cut to a different layout language.

Home banner stays **L1 only**. Videos are the zoom.

## Colour semantics (unchanged)

Ingress / flow / message (brand orange) / success / retry·warning / failure / inactive — from Signwright tokens (`color.state.*`, brand). Message pulse stays orange; tracks and pads carry state.

Do **not** invent a new accent for “pattern” (ADR 0009).

## Electronic metaphor (thin for the experiment)

A full component catalogue (relay, oscillator, filter, …) is **out of scope** for SW-384. For the two validation videos, introduce only what the story needs:

| Software role | Sketch metaphor (experiment) |
|---|---|
| Application | Nested board / module frame |
| Circuit Breaker | Switch + state readout + cooldown |
| Idempotent Receiver | Key check + memory slots |
| Object Store / State Store | Memory chip (cells fill) |

Richer component vocabulary → later DS work after reuse is proven.

## Experiment videos (only these)

### 1. Circuit Breaker

**Sources:** [blog](https://brunosouzas.com/blog/circuit-breaker-in-mulesoft/), [Fowler](https://martinfowler.com/bliki/CircuitBreaker.html).

**Thesis:** Retry alone multiplies load on a struggling payment/ERP; a breaker opens and fails fast without calling the backend; HALF_OPEN tests recovery.

**L2:** Order Service (depends on external ERP/Payment).  
**L3:** Circuit Breaker module — Circuit Switch, State Store (logical), Cooldown Timer.  
**Beats:** CLOSED + timeouts → OPEN (no call to Systems) → HALF_OPEN test → CLOSED. Business error (declined card) does **not** open — only if it fits without clutter.

### 2. Idempotent Receiver

**Sources:** [wiki](https://brunosouzas.com/wiki/idempotent-receiver-in-mulesoft/), [EIP](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html).

**Thesis:** Same `orderId` charges once; duplicate stops before the gateway.

**L2:** Payment Service (entered via Messaging / Work Queue).  
**L3:** Idempotent Receiver — Key Extractor, Key Validator, Object Store, Duplicate Handler.  
**Beats:** first message processes + stores key; second lights existing key and does **not** call Payment Gateway.

Idempotent Gate 0 starts **after** CB validates the language (same card).

## Remotion shape (target)

Not one React tree per pattern forever — a **nested** visual kit:

- `Application` container (children = patterns / processors)
- `PatternModule` container (children = switch, store, timer, …)
- Deterministic timeline from `useCurrentFrame`
- Camera = viewBox / transform over shared coordinates

Implementation lives in `brunosouzas-videos` for scenes; reusable primitives graduate into Signwright when the experiment says so.

## Out of scope

- Full EIP catalogue / Wire Tap / File Transfer queue  
- CloudHub cross-replica races, OSv2, +5.6 ms latency storytelling  
- Recraft cast (optional later; board carries these two stories)  
- Public rename of the language beyond the internal name  

## Gate 0

See `gate0-circuit-breaker.md`. Recommend **concept A** (L1→L2→L3 Integration Circuit).

Visual target is the ChatGPT share frames (not a separate art style): [`chatgpt-reference/`](./chatgpt-reference/) — board frame with gold screws, Application ~60% center, nested PatternModule, square pads, 45° traces, orange packet, status strip. Static sketch: [`gate0-contact-sheet.html`](./gate0-contact-sheet.html). Share: https://chatgpt.com/s/t_6b19e00d39748191adca62338b880215
