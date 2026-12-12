# Proposal: motherboard-parts (SW-411, roadmap 13o)

## Why

[ADR 0018](../../../docs/adr/0018-motherboard-parts-and-patterns.md) decided that what exists on the circuit board is a
part and what happens is on the trace. The published board still draws every component as a rounded box, told apart by its
name alone since the colours became states (ADR 0017). The videos that will be redone (SW-407) need the parts first, and
the owner asked that they be standard, easy to reuse and always drawn the same way.

## What Changes

**BREAKING** for `./motion`, released together with 13n, 13p, 13r and 13s.

- **The parts.** `Message`, `Caller`, `Application`, `ExternalSystem`, `Queue`, `DeadLetterQueue`, `Memory` and `Wait`, from
  the [piece sheet](../../../docs/spikes/2026-12-11-motherboard-studio/piece-sheet.md), each with its states and its sign, and its name where the sheet gives one.
- **The mechanisms.** `Switch` (the trace that lifts) and `Door` (two plates that slide apart), drawn on the trace.
- **All ten enter the module.** Today a piece waits for a second video. The sheet the owner approved becomes a second way
  in: what it defines enters at once, so no scene draws its own version (design D1, ADR 0024; the owner confirms this at G1).
- **The board is 960 x 540**, the shape of a video frame, and fills it. Etched copper, capacitors and resistors replace the grid.
- **The zones, their titles, the status band and the legend leave.** A part tells what it is and a sign tells its state. One
  line of text under the parts, `StatusLine`, keeps the band's main text; its label on the left (the pattern's name, or a title
  in the home loop) has no place of its own (the owner chooses from renders at G1).
- **Two trace weights instead of three.** The message's path is 7, a side trip and a track not yet lit are 4. The `ingress`
  role leaves: the plug already says who calls, and at 390 px wide today's weights almost disappear (the owner chooses from
  renders at G1).
- **A trace can go back to idle** (`Builder.clear`), for the trace beyond an open switch or a closed door.
- **The camera keeps two levels.** `l1` is the whole board and `l3` the space between the caller and the system. `l2`, the whole
  application, leaves: with its pins the chip is nearly as high as the board, and no scene uses it (design D8).
- **The boxes' layout leaves:** `boardLayers`, `appFrame`, `appRow`, `edgeCard`, `messagingCards`, `PIECE`, `Pad`, `Zone`,
  `LayerZones`, `StatusAndLegend`, `baseLegend`. `PART` gives the sizes and `PLACE` the standard places.
- **Props and colours leave with them:** `gridId` and `padding` of `BoardShell`; the `app` box of `Builder` and `cameraFor`; and from `COLORS`
  `cardIdle`, `cardActive`, `border`, `zoneBorder`, `chipBorder`, `chipBg`, `screw`, `pageBoard` and `grid`. `body`, `line`, `soft`, `copper`, `fitting` and `white` enter.
- **A latched stick holds every message in orange.** The sheet's parameter "which one is held" leaves: a message in a dead letter queue is blocked for as long as it is there.

SW-402 (the board's family under Remotion) lost its cause in `one-type-family`; it closes with this change.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `circuit-motion`: the parts, the mechanisms, the background, the status line, the weights, the camera, the trace back to
  idle; the zones, the cards and the legend leave.
- `design-tokens`: the values of `circuit.trace.*`, without `ingress`; two background tones, `circuit.board.*`.
- `npm-package`: the weight its `./motion` scenario reads.

## Out of scope

- The scenes: they move to the new board in `brunosouzas-videos`, after the release (SW-407).
- A light board. The module stays dark only (ADR 0018, "The theme"), so the sheet's light tones get no token here.
- The home loop's scheduler, database, topic and notification service: they get their own sheet before that video moves.
- The five patterns that are only tiles (Correlation Identifier, Publish-Subscribe, Content-Based Router, Message Filter, Message Translator).
- The scroll behaviours and the camera that follows the message on a phone (SW-414).
- The illustration pieces and the flow diagrams: they do not draw these parts.

## Implicit requirements

- **Errors and invalid input:** a requirement: a size outside the sheet's range, or a count a part cannot hold, throws a
  `RangeError` that names the prop and the value ("Values a part refuses"). A background group out of range does the same.
- **Limits:** a requirement: a queue draws five cells and stays full past five messages; a memory has two or three cells.
  The number of a message and the text of a cell have a longest length, because the mono face has one width. A name that is too long is not measured: the module has no font, and the owner sees the scene's stills.
- **Repetition, idempotency, concurrency:** n/a: pure components and a pure timeline.
- **Security:** n/a: no input from outside, no dependency added.
- **Logs and observability:** n/a: nothing runs in production.
- **Compatibility:** breaking. `brunosouzas-videos` is pinned to 0.22.0 and keeps its scenes until SW-407 moves them.

## Open questions

For the owner, at G1, with the renders of the [board trial](../../../docs/spikes/2026-12-12-motherboard-board/):

1. The board without zones, band and legend, with one status line (proposed), or with them. One line means the label the band
   has today on its left leaves.
2. Two trace weights (proposed), today's three, or the caller's trace thinner than the path.
3. All ten parts and mechanisms in the module (proposed), or only those a second video already reuses.

## Documentation

- `docs/circuit-board.md` (the grammar, rewritten), `docs/adr/0024` (new: how a part enters the module; it supersedes that rule of
  ADR 0015 and ADR 0018), `docs/adr/0018` (what this change settled), `docs/adr/0015` and the index,
  `docs/architecture.md`, `docs/roadmap.md` (13o), `README.md` ("Upgrading to 0.24.0", the `./motion` row), `AGENTS.md`
  (when a piece enters `src/brand/circuit/`).
- Vault, after the merge: `10-personal/projects/signwright/` (`_index.md`, `changelog.md`, `roadmap.md`).
