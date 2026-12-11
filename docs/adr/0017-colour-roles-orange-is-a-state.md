# ADR 0017: Colour roles: orange is a state, colour goes to whoever holds it

- Status: accepted (the owner, 2026-12-11); the tokens, pieces and circuit board change in their own change (SW-409, roadmap 13n)
- Date: 2026-12-11
- Amends: [ADR 0006](0006-three-layer-tokens-and-brand-colour.md) (the brand accent, the state and UI status roles and their meanings), [ADR 0009](0009-one-piece-grammar.md) (the one accent inside a piece), [ADR 0013](0013-one-brand-family.md) (where the parent accent may appear) and the colour roles of the circuit board ([ADR 0015](0015-circuit-board-module.md), [circuit-board.md](../circuit-board.md))

## Context

Orange did six jobs: the brand accent (`#E04E17`: the moon, the site's links and buttons, the board's pattern frame), the arrows and pipes of the pieces, `color.state.blocked` (`#FF8A3D`), `color.state.failFast` (`#E0661F`), the message token and the NACK in the dead-letter scene. The accent and failFast are ΔE 11.5 apart, and 3.5 with deuteranopia: the same colour. The UI and the drawings named failure in two hues (`brand.light.failure` magenta `#A1124B`, `color.state.failure` red `#E04848`); the backend coral (`#FF6B6B`) read as failure; the board painted its Application and Systems layers with the tenavu and stackledger accents. Measured contrast faults: the moon on the header's `#B83A0C` tile is 1.44:1, white on the accent 3.98:1.

The owner decided on 2026-12-11 that each product keeps its own face, signed by him, within one design system, and that orange confuses a reader who does not know it is the brand. The colour studio (SW-408, [spike](../spikes/2026-12-11-colour-studio/), two rounds, with independent reviews by two other models, GPT and Grok) compared three owners for orange and tested the motherboard in both themes.

## Options considered

1. **A: orange is a state; the parent has no colour of its own** (ink and cream).
2. **B: orange is the brand; no state is orange**, blocked drawn in ink. Dropped: the owner accepts that orange leaves the parent; ink vanishes on the dark board (1.01:1).
3. **C: orange is a state; the parent takes a hue no state uses** (plum `#5B2A86`, aubergine `#4A2350`). Not now: aubergine is 1.47:1 from ink in light; both reviews preferred ink while the symbol is open. The parent's colour, if it has one, is chosen with its new symbol.

## Decision

Option A, in five rules.

1. **Orange is one state: blocked.** The parent brand signs in ink: links, buttons, the site's accent and the video signature. Inside a frame (cover, diagram, scene, board) no brand colour appears: arrows, pipes and lit traces are ink, and on the dark surface `surface.dark.muted`. **The marks are the one exception until the symbol studio replaces them:** the `b` symbol, the product marks (`ledgerMark` included) and their moon keep ADR 0013's construction, so they are redrawn once, not twice.
2. **Four states, each with a fill, a text colour per theme and a sign:**

   | State | Fill (ink text on it) | Text, light | Text, dark | Sign |
   |---|---|---|---|---|
   | ok | `#3DDC84` (10.5:1) | `#2B7A4B` (4.75:1) | `#5BBF86` (8.3:1) | ✓ |
   | in test | `#FFD25A` (13.0:1) | `#8F5F00` (4.98:1) | `#EBB34B` (9.95:1) | ◐ |
   | blocked | `#FF8A3D` (8.0:1) | `#A34A00` (5.36:1) | `#FFA366` (9.6:1) | ❚❚ |
   | failed | `#E04848` (4.63:1) | `#B3261E` (5.9:1) | `#FF8080` (7.8:1) | ✕ |

   Text contrast is on `#F6F3EC` (light) and `#121110` (dark). Fail-fast is blocked with its own label. Ink text on the failed fill is bold and at least 14 px: a house margin, because 4.63:1 passes AA by 0.13 (the owner approved it with the table); it is not a WCAG requirement.
3. **Colour goes to whoever holds the state**, the component or the message. A component that fails turns red whole; a message parked in a dead letter queue turns its cell orange, not the queue. Only the current event is at full colour; an earlier state drops its fill and keeps only its sign.
4. **NACK is a movement:** neutral, with the ↩ sign. The failure stays on the component that failed.
5. **Messages and roles are neutral.** A message is white until its state changes. Caller, backend, application and queue are told by shape; the caller blue and the backend coral leave the state palette. A product accent is a brand theme, drawn only in that product's house, never as a layer colour of the board.

### What the roles become

| Role (`brand.<theme>.*`) | Light | Dark | Meaning |
|---|---|---|---|
| `success` | `#2B7A4B` (unchanged) | `#5BBF86` (unchanged) | ok, done |
| `warning` | `#8F5F00` (unchanged) | `#EBB34B` (unchanged) | in test, waiting, retry |
| `blocked` (new) | `#A34A00` | `#FFA366` | blocked, fail-fast, dead letter |
| `failure` | `#B3261E` (was `#A1124B`) | `#FF8080` (was `#FF6696`) | failure only |
| `accent` | `#E04E17` | `#FF7A45` | the marks only, until the symbol studio |
| `accentText`, `onAccent` | leave | leave | links and text on a button become ink |

A dead letter is blocked, no longer failure (it amends ADR 0006's meaning).

## Consequences

- Until SW-409 ships, the published tokens and pieces keep their values and the AGENTS.md colour rule stays as it is; a new piece or scene follows this ADR where the existing tokens allow it.
- SW-409 is a breaking release; published images change when rebuilt, and the owner approves the renders. Its OpenSpec design records the target of each item below; where this list gives one, it is the default:
  - **Tokens:** the role table above; `failFast`, `backend` and `caller` leave `color.state`; the state text values are added for both themes.
  - **Users of the removed state tokens:** the circuit board's `COLORS.caller`, `ingress` and `brand` (ink or neutral); the caller and backend fills of `eip-icons.ts` and metro's focus sticker (white bodies, shape tells the role); metro's `failFast` message arrow (blocked); the LinkedIn face of `link-icons.ts` (a token of its own, outside `color.state`: it is LinkedIn's colour, not a state); and the tests that name them.
  - **Accent inside frames:** `blockArrow` and `magnifier` (ink); the code panel's tall line, the robot antenna, `category-icon.ts`, the bank objects (`skin.accent`) and the home banner's pipes (ink, or a state where the piece means one). The cast, the supporting cast (Balão, Chaves) and the emotes keep their accent until the cast is redone (the owner, 2026-12-11).
  - **The board's `COLORS`:** `application`, `system`, `pattern`, `messaging` and `screw` stop using product, brand or state colours.
  - **Documentation and checks:** the AGENTS.md colour rule and its "one accent" grammar line, the README token tables, the colour table of [circuit-board.md](../circuit-board.md) and `test/pieces/palette.test.ts`.
- The board needs a silhouette per EIP pattern, since orange no longer marks the pattern: the motherboard studio.
- The parent symbol, its colour and the product marks are the symbol studio; it ends the exception of rule 1.
- The data palette for map lines is not decided here: it is tested on the real stackledger map, with every journey, in both themes.
