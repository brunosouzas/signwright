# Proposal: colour-roles (SW-409, roadmap 13n)

## Why

[ADR 0017](../../../docs/adr/0017-colour-roles-orange-is-a-state.md) decided that orange means one thing, blocked, and
that colour goes only to whoever holds a state. The published tokens and pieces still do the opposite: the same orange
is the brand, the arrows, the robot's antenna and the fail-fast arrow; blue and coral name a caller and a backend; the
circuit board paints its layers with product colours; and the UI and the drawings name failure in two hues.

## What Changes

**BREAKING**, released together with 13o, 13p, 13r and 13s.

- **State tokens:** `color.state` keeps `healthy`, `transitional`, `blocked` and `failure`; `caller`, `backend` and
  `failFast` leave. No fill changes value.
- **Text colours of the states:** `brand.<theme>.blocked` is new (`#A34A00` light, `#FFA366` dark);
  `brand.<theme>.failure` becomes `#B3261E` and `#FF8080`; `onAccent` leaves. A test guards their contrast.
- **Links:** `site.<theme>.link` is the text colour; the page underlines it.
- **The signs:** a new piece, `stateSign`, draws ✓ ◐ ❚❚ ✕ ↩ as paths.
- **The parent accent leaves every piece** but the marks, the seven characters and the emote `liked`: block arrow,
  robot, code panel, bank objects, category icons and brand notation icons use ink; the magnifier is white between its
  outlines.
- **Roles are neutral:** the blue and coral fills of the EIP icons become white (a line: the icon-line grey; the dead
  letter's stop sign: blocked), and a
  `focus` node is white with a thicker outline.
- **Fail-fast is blocked:** `messageArrow` `kind: "failFast"` takes `brand.<surface>.blocked`, and the notation icon
  `deadLetterChannel` too (a dead letter is blocked, no longer failed).
- **The circuit board is lit in ink:** `COLORS` loses `caller`, `ingress`, `brand`, `application`, `pattern`, `system`
  and `messaging`; `ice` becomes `lit`; the screws are grey; the legend has no layer squares.
- `LINK_ICONS` entries lose `face`, which nothing draws since 0.7.0.
- The palette check, `AGENTS.md`, `README.md` and `docs/circuit-board.md` follow.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `design-tokens`: the state, brand and site colour requirements, and a contrast check for the states.
- `illustration-pieces`: the state sign (new), the rule on the parent accent (new), and every requirement that names a
  colour that changes.
- `circuit-motion`: the palette, the lit colour, the pads and the legend.
- `cover-cli`: the error that lists the piece names has 68, the last `stateSign`.

## Out of scope

- The marks, the avatar's ground, the characters, the signature and the emote `liked`: SW-416 (13r). Until it merges,
  `illustration.accent`, `brand.*.accent` and `brand.*.accentText` stay for them.
- The board's parts, its patterns and its background: SW-411 (13o). Type: SW-406 (13s).
- The green and yellow bodies of the EIP icons: they are the published notation ("Icon colours"), and ADR 0017 names
  only their caller and backend fills.
- The `✕` that `src/brand/motion.ts` gives as text to a video's result square: only videos use it, and they are redone
  with the board's parts (SW-407).
- The data palette of the stackledger map (ADR 0017, not decided).
- The consumers (site, content, stackledger, videos, profile): each changes once, after the release.

## Implicit requirements

- **Errors and invalid input:** a spec that names a colour that left is refused as any unknown token path, with its JSON
  path. A source with `brand.<theme>.onAccent`, or without `blocked`, fails the token build. An unknown sign is a
  `RangeError`.
- **Limits:** the sign's radius is from 8 to 200.
- **Repetition, idempotency, concurrency:** n/a: pure functions and static data.
- **Security:** n/a: no new input, no new dependency.
- **Logs and observability:** n/a: the commands' messages are the existing ones.
- **Compatibility:** breaking. The "Upgrading" section of the README says what replaces each name.

## Open questions

none. The two choices ADR 0017 leaves open are in `design.md` (D2, D3), and the owner sees them in the renders.

## Documentation

- `AGENTS.md`: the colour rule and the grammar rule. `README.md`: the token and piece texts that name a changed colour,
  `stateSign`, and the "Upgrading" section. `docs/circuit-board.md`: the trace table, the colour roles and the legend.
- `docs/adr/0017-…`: its status, and a note on the LinkedIn face. `docs/roadmap.md`: row 13n.
- `test/fixtures/covers/README.md`: why the goldens changed.
- Vault, after the merge: `10-personal/projects/signwright/` (`changelog.md`, `roadmap.md`).
