# Proposal: shared-board-objects (SW-438, roadmap 13w)

## Why

Five videos published on the circuit board draw objects that `./motion` does not have. `brunosouzas-videos` draws them in
two shared files, `src/scenes/spec-board.tsx` and `src/scenes/fan-out-board.tsx`, with the decision that the shared ones
come here in one change after the third video of the spec-driven development article. That video is done (SW-436).
[ADR 0024](../../../../docs/adr/0024-how-a-part-enters-the-board.md) lets an object in when a second video reuses it.

| Object there | Videos that draw it | Here |
|---|---|---|
| `Request` (who asks, and what) | request, review, living spec | `RequestBubble` |
| `CodeScreen` | request, review, living spec | `CodeScreen` |
| `GoStamp` | request, review, living spec | `GoStamp` |
| `QuestionSheet`, with its `QuestionMark` | request, review | the same names |
| `Folder` | review, living spec | `Folder` |
| `Lens` | review, living spec | `Lens` |
| `CompactChip` | Publish-Subscribe, book and Mule | `CompactChip` |
| `ExpansionSlot` | Publish-Subscribe, book and Mule | `ExpansionSlot` |
| `SpecSheet` | living spec only | stays in the video |
| `FileSheet` | review only | stays in the video |
| `NoGoStamp` | review only | stays in the video |

## What Changes

- **Two parts** enter the board: `CompactChip`, an application low enough for three of them to stand one above the other,
  and `ExpansionSlot`, a channel that copies a message to every output. `LANES` gives the three heights they share.
- **The objects of a story** enter as a third family, beside the parts and the mechanisms: `RequestBubble`,
  `QuestionSheet`, `QuestionMark`, `CodeScreen`, `Folder`, `Lens` and `GoStamp`. They are what people write, read and
  approve, not components of a system.
- **The drawing does not change.** Each object looks as it does in the published videos; only `Request` gets another name.
- **A stamp's word is its sign.** The GO stamp is green with no ✓, as the owner approved in the three videos. It becomes a
  rule of the board in ADR 0027, which the owner accepts with this proposal.
- **`PART` gets the sizes** a scene lays out with: `compactChip`, `slot`, `questionSheet`, `codeScreen` and `folder`.
- **A value an object cannot draw is refused** with a `RangeError`, as every part does. No published frame holds one.

Nothing is removed or renamed in `./motion`.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `circuit-motion`: two parts, three lanes, seven objects of a story and their sizes.

## Out of scope

- `SpecSheet`, `FileSheet` and `NoGoStamp`: one video each, and no approved sheet (ADR 0024).
- The helpers of the two files, which are not objects: `Words`, `turn`, `mix`, `perLane` and `eachLane`. The objects that
  stay in the videos still use them there.
- `brunosouzas-videos`. Its move to the release that has these objects is a later change there.
- The illustration pieces that show the same things on a cover (`stamp`, `folder`, `magnifier`, `speechBubble`): another
  grammar (ADR 0009), not drawn on the board.
- The release: it is the owner's.

## Implicit requirements

- **Errors and invalid input:** a requirement: "Values an object refuses", and the cells of a compact chip.
- **Limits:** a requirement: a compact chip keeps one to three messages with a number of one or two characters, and takes no state while it keeps them, because no video draws both, and a code
  screen has six lines. The length of words, and the room rows need in the box a scene gives, are not measured: the
  module has no font, and the owner sees the scene's stills.
- **Repetition, idempotency, concurrency:** n/a: pure components.
- **Security:** n/a: no input from outside, no dependency added.
- **Logs and observability:** n/a: nothing runs in production.
- **Compatibility:** additions only; every 0.26.0 call draws the same. A check of the exact keys of `PART` must add five.

## Documentation

- `docs/circuit-board.md` (the two parts, the objects of a story and how they are layered), `docs/architecture.md` (module
  map), `docs/roadmap.md` (13w), `README.md` (the `./motion` row and "Upgrading to 0.27.0").
- `docs/adr/0027` (new: the objects of a story, and the stamp whose word is its sign), `docs/adr/0017` and `docs/adr/0018`
  (amended by it), the index, and the colour rule of `AGENTS.md`.
- Vault, after the merge: `10-personal/projects/signwright/` (`changelog.md`, `roadmap.md`).
