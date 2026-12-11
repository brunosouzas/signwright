# ADR 0017: Colour roles: orange is a state, colour goes to whoever holds it

- Status: accepted (the owner, 2026-12-11); the tokens, pieces and circuit board change in their own change (SW-409)
- Date: 2026-12-11
- Amends: [ADR 0006](0006-three-layer-tokens-and-brand-colour.md) (the brand accent, the state and UI status roles), [ADR 0009](0009-one-piece-grammar.md) (the one accent inside a piece), [ADR 0013](0013-one-brand-family.md) (the moon in the parent accent) and the colour roles of the circuit board ([ADR 0015](0015-circuit-board-module.md), [circuit-board.md](../circuit-board.md))

## Context

Orange did six jobs: the brand accent (`#E04E17`: the moon, block arrows, pipes, the hood tip, the board's pattern frame), `color.state.blocked` (`#FF8A3D`), `color.state.failFast` (`#E0661F`), the message token and the NACK in the dead-letter scene. The accent and failFast are ΔE 11.5 apart, and 3.5 with deuteranopia: the same colour. The UI and the drawings named failure in two hues (`brand.light.failure` magenta `#A1124B`, `color.state.failure` red `#E04848`); the backend coral (`#FF6B6B`) read as failure; the board painted its Application and Systems layers with the tenavu and stackledger accents. Measured contrast faults: the moon on the header's `#B83A0C` tile is 1.44:1, white on the accent 3.98:1.

The owner decided on 2026-12-11 that each product keeps its own face, signed by him, within one design system, and that orange confuses a reader who does not know it is the brand. The colour studio (SW-408, [spike](../spikes/2026-12-11-colour-studio/), two rounds, independent reviews by three models) compared three owners for orange and tested the motherboard in both themes.

## Options considered

1. **A: orange is a state; the parent has no colour of its own** (ink and cream).
2. **B: orange is the brand; no state is orange**, blocked drawn in ink. Dropped: the owner accepts that orange leaves the parent; ink vanishes on the dark board (1.01:1).
3. **C: orange is a state; the parent takes a hue no state uses** (plum `#5B2A86`, aubergine `#4A2350`). Not now: aubergine is 1.47:1 from ink in light; plum starts to read as one more brand beside the products. The parent's colour returns with its new symbol.

## Decision

Option A, in five rules.

1. **Orange is one state: blocked.** The parent brand signs in ink for now; its colour, if any, is decided with its new symbol. Inside a frame (cover, diagram, scene, board) no brand colour appears: arrows, pipes and lit traces are ink (on dark, `surface.dark.muted` or the dark text colour).
2. **Four states, each with a fill, a text colour per theme and a sign:**

   | State | Fill (ink text on it) | Text, light | Text, dark | Sign |
   |---|---|---|---|---|
   | ok | `#3DDC84` (10.5:1) | `#2B7A4B` (4.75:1) | `#5BBF86` (8.3:1) | ✓ |
   | in test | `#FFD25A` (13.0:1) | `#8F5F00` (4.98:1) | `#EBB34B` (9.95:1) | ◐ |
   | blocked | `#FF8A3D` (8.0:1) | `#A34A00` (5.36:1) | `#FFA366` (9.6:1) | ❚❚ |
   | failed | `#E04848` (4.63:1) | `#B3261E` (5.9:1) | `#FF8080` (7.8:1) | ✕ |

   Text contrast is on `#F6F3EC` (light) and `#121110` (dark). Fail-fast is blocked with its own label. Ink text on the failed fill is bold and 14 px or larger. The UI's success, warning and failure roles take these hues; the magenta failure leaves.
3. **Colour goes to whoever holds the state**, the component or the message. A component that fails turns red whole; a message parked in a dead letter queue turns its cell orange, not the queue. Only the current event is at full colour; an earlier state recedes to its sign (`motion.dimOpacity`).
4. **NACK is a movement:** neutral, with the ↩ sign. The failure stays on the component that failed.
5. **Messages and roles are neutral.** A message is white until its state changes. Caller, backend, application and queue are told by shape; the caller blue and the backend coral leave the state palette. A product accent is a brand theme, drawn only in that product's house, never as a layer colour of the board.

## Consequences

- Until SW-409 ships, the published tokens and pieces keep their values and the AGENTS.md colour rule stays as it is; a new piece or scene follows this ADR where the existing tokens allow it.
- SW-409 changes the tokens (removes `failFast`, `backend` and `caller` from `color.state`, adds the text values, retunes `brand.*.success`, `warning` and `failure`, fixes `onAccent`), the pieces whose default colour is the accent (`blockArrow`, `magnifier`, `ledgerMark`) and the specs that name `illustration.accent` (the home banner's pipes) and the board's `COLORS` (`application`, `system`, `pattern`, `messaging` and `screw` stop using product, brand or state colours). It is a breaking release and published images change when rebuilt; the owner approves the renders.
- The board needs a silhouette per EIP pattern, since orange no longer marks the pattern: the motherboard studio.
- The parent symbol, its colour and the product marks are the symbol studio; ADR 0013's construction stays until it decides.
- The cast keeps its orange hood tip until the cast is redone (the owner, 2026-12-11).
- The data palette for map lines is not decided here: it is tested on the real stackledger map, with every journey, in both themes.
