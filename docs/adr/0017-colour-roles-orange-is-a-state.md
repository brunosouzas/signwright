# ADR 0017: Colour roles: orange is a state, colour goes to whoever holds it

- Status: accepted (the owner, 2026-12-11); implemented by the change `colour-roles` (SW-409, roadmap 13n)
- Date: 2026-12-11
- Amends: [ADR 0006](0006-three-layer-tokens-and-brand-colour.md) (the brand accent, the state and UI status roles and their meanings), [ADR 0009](0009-one-piece-grammar.md) (the one accent inside a piece), [ADR 0013](0013-one-brand-family.md) (where the parent accent may appear) and the colour roles of the circuit board ([ADR 0015](0015-circuit-board-module.md), [circuit-board.md](../circuit-board.md))
- Amended by [ADR 0021](0021-marks-in-two-forms.md): the symbol studio is closed, so the exception for the marks and the cast (rule 1) ended with the change `marks-in-two-forms` (SW-416): the accent tokens are gone
- Amended by [ADR 0025](0025-covers-on-the-board.md): on a cover, the trace that ends in a pad with a state may take the state's colour
- Amended by [ADR 0026](0026-states-and-sequences-on-the-board.md): on a board diagram, the words that name a blocked call or a failure take that state's text colour, beside the part that has the sign
- Amended by [ADR 0027](0027-objects-of-a-story-on-the-board.md): on the circuit board, a stamp's word is its sign
- Amended by [ADR 0029](0029-flow-diagrams-on-the-dark-ground.md): a flow diagram's boxes on the dark ground are dark, not white

## Context

Orange did six jobs: the brand accent (`#E04E17`: the moon, the site's links and buttons, the board's pattern frame), the arrows and pipes of the pieces, `color.state.blocked` (`#FF8A3D`), `color.state.failFast` (`#E0661F`), the message token and the NACK in the dead-letter scene. The accent and failFast are ΔE 11.5 apart, and 3.5 with deuteranopia (CIE76; Machado et al. 2009, severity 1): the same colour. The UI and the drawings named failure in two hues (`brand.light.failure` magenta `#A1124B`, `color.state.failure` red `#E04848`); the backend coral (`#FF6B6B`) read as failure; the board painted its Application and Systems layers with the tenavu and stackledger accents. Measured contrast faults: the moon on the header's `#B83A0C` tile is 1.44:1, white on the accent 3.98:1.

The owner decided on 2026-12-11 that each product keeps its own face, signed by him, within one design system, and that orange confuses a reader who does not know it is the brand. The colour studio (SW-408, [spike](../spikes/2026-12-11-colour-studio/), two rounds, with independent reviews by two other models, GPT and Grok) compared three owners for orange and tested the motherboard in both themes.

## Options considered

1. **A: orange is a state; the parent has no colour of its own** (ink and cream).
2. **B: orange is the brand; no state is orange**, blocked drawn in ink. Dropped: the owner accepts that orange leaves the parent; ink vanishes on the dark board (1.01:1).
3. **C: orange is a state; the parent takes a hue no state uses** (plum `#5B2A86`, aubergine `#4A2350`). Not now: aubergine is 1.47:1 from ink in light; both reviews preferred ink while the symbol is open. The parent's colour, if it has one, is chosen with its new symbol.

## Decision

Option A, in five rules.

1. **Orange is one state: blocked.** The parent brand signs in ink: links (ink with an underline, since colour alone never marks a link), buttons and the site's accent. Inside a frame (cover, diagram, scene, board) the parent accent (`brand.*.accent`, `illustration.accent`) does not appear: arrows and lit traces are ink (on the dark surface, `surface.dark.text`; idle outlines stay `surface.dark.muted`), and an object with its own ink outline is white, a pipe or the magnifier included (SW-409, after its renders). A product accent in its own house, the track grounds and the category discs stay. **The marks are the exception until the symbol studio replaces them:** the `b` symbol, the product marks (`ledgerMark` included), their moon and the avatar's tile keep ADR 0013's construction, so they are redrawn once, not twice; a signature that draws a mark draws it as it is. The 1.44:1 moon is accepted until then.
2. **Four states, each with a fill, a text colour per theme and a sign.** The token names do not change; the studio's words are in brackets:

   | State | Fill (`color.state.*`, ink text on it) | Text, light (`brand.light.*`) | Text, dark (`brand.dark.*`) | Sign |
   |---|---|---|---|---|
   | `healthy` (ok) | `#3DDC84` (10.5:1) | `success` `#2B7A4B` (4.75:1) | `success` `#5BBF86` (8.3:1) | ✓ |
   | `transitional` (in test, half-open) | `#FFD25A` (13.0:1) | `warning` `#8F5F00` (4.98:1) | `warning` `#EBB34B` (9.95:1) | ◐ |
   | `blocked` (fail-fast with its own label) | `#FF8A3D` (8.0:1) | `blocked` `#A34A00` (5.36:1) | `blocked` `#FFA366` (9.6:1) | ❚❚ |
   | `failure` (failed) | `#E04848` (4.63:1) | `failure` `#B3261E` (5.9:1) | `failure` `#FF8080` (7.8:1) | ✕ |

   Text contrast is on `#F6F3EC` (light) and `#121110` (dark). Ink text on the failure fill is bold and at least 14 px: a house margin, because 4.63:1 passes AA by 0.13 (the owner approved it with the table); it is not a WCAG requirement. The signs, and the NACK's ↩, are drawn as paths, never set as text: the embedded faces have only ✓ (ADR 0008).
3. **Colour goes to whoever holds the state**, the component or the message. A component that fails turns red whole; a message parked in a dead letter queue turns its cell orange, not the queue. Only the current event is at full colour; an earlier state drops its fill and keeps only its sign. A component in use with no state keeps its outline, and the trace that reaches it is lit in ink.
4. **NACK is a movement:** neutral, with the ↩ sign. The failure stays on the component that failed, as its ✕ sign while the NACK is the current event.
5. **Messages and roles are neutral.** A message is white until its state changes. Caller, backend, application and queue are told by shape; the caller blue and the backend coral leave the state palette. A product accent is a brand theme, drawn only in that product's house, never as a layer colour of the board.

### What the roles become

| Role (`brand.<theme>.*`) | Light | Dark | Meaning |
|---|---|---|---|
| `success` | `#2B7A4B` (unchanged) | `#5BBF86` (unchanged) | healthy, done |
| `warning` | `#8F5F00` (unchanged) | `#EBB34B` (unchanged) | transitional, waiting, retry |
| `blocked` (new) | `#A34A00` | `#FFA366` | blocked, fail-fast, dead letter |
| `failure` | `#B3261E` (was `#A1124B`) | `#FF8080` (was `#FF6696`) | failure only |
| `accent`, `accentText` | unchanged | unchanged | the marks only (the moon, the avatar's tile), until the symbol studio |
| `onAccent` | leaves | leaves | no text sits on the accent |
| `site.<theme>.link` | the text colour | the text colour | links, with an underline |

A dead letter is blocked, no longer failure (it amends ADR 0006's meaning).

## Consequences

- Until SW-409 ships, the published tokens and pieces keep their values; AGENTS.md points to this ADR. A new piece or scene follows it where the existing tokens allow.
- SW-409 is a breaking release, done as an OpenSpec change. Its design inventories every user of `brand.*.accent`, `accentText`, `onAccent`, `illustration.accent`, `site.*.link` and the removed state tokens (in `src/`, `scripts/`, `test/` and the fixtures) and gives each a target. The owner approves the renders. The known users and their default targets:
  - **Tokens:** the two tables above; `failFast`, `backend` and `caller` leave `color.state`.
  - **The signs:** one piece that draws the five signs as paths.
  - **Users of the removed state tokens:** the circuit board's `COLORS.caller`, `ingress` and `brand`, its chrome tones and legend (ink or neutral); the caller and backend fills of `eip-icons.ts` and metro's focus sticker (white bodies, shape tells the role; SW-409 painted the stop sign of the dead letter blocked, the state it means; SW-421 made the green components and yellow applications white too); metro's `failFast` message arrow (blocked); the LinkedIn face of `link-icons.ts` (a token of its own outside `color.state`: it is LinkedIn's colour; SW-409 found that no face has been drawn in colour since 0.7.0, so the unused `face` left and no token was needed); `scripts/pieces-sheet.ts` and `scripts/png.ts`; the tests that name them.
  - **Parent accent inside frames:** `blockArrow`, `magnifier`, `brandNotationIcon`, the code panel's tall line, the robot antenna, `category-icon.ts`, the bank objects (`skin.accent`), and the pipes of the home and LinkedIn banners (ink, or a state where the piece means one; SW-409 drew the magnifier and the pipes white between their ink outlines, because ink vanished on the dark panel and swallowed the outline). `illustration.accent` stays only as the marks' default. The cast, the supporting cast and the emotes are not repainted: the owner said on 2026-12-11 that they will be replaced or redone, and the new cast follows rule 1.
  - **The board:** `COLORS.application`, `system`, `pattern`, `messaging`, `screw` and `ice` stop using product, brand or state colours, and activation follows rule 3 (outline plus a lit ink trace) instead of a layer colour. New component shapes are the motherboard studio, not SW-409.
  - **Checks and documentation:** `test/pieces/palette.test.ts` allows the parent accent only in the marks and the cast; the AGENTS.md colour and grammar rules, the README token tables and the colour table of [circuit-board.md](../circuit-board.md) follow this ADR.
  - **Consumers:** the release notes say what a spec uses instead: `color.white` and the piece's shape for a caller or backend, `color.state.blocked` for fail-fast, ink for arrows, white for pipes.
- The board needs a silhouette per EIP pattern, since orange no longer marks the pattern: the motherboard studio.
- The parent symbol, its colour and the product marks are the symbol studio; it ends the exception of rule 1.
- The data palette for map lines is not decided here: it is tested on the real stackledger map, with every journey, in both themes.
