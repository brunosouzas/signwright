# Spike: colour studio — who owns orange (2026-12-11)

Exploration only (art-direction DIV-2). Card SW-408. Decision: [ADR 0017](../../adr/0017-colour-roles-orange-is-a-state.md); implementation: SW-409.

## Why

Orange did six jobs (brand accent, blocked, fail-fast, arrows, the message token, the NACK), and the accent and fail-fast were the same colour for a reader with deuteranopia (ΔE 3.5). The owner decided that each product keeps its own face, signed by him, in one design system.

## What is here

- `studio-board.html`: round 1, three owners for orange (A state, B brand, C state with a new parent hue) on real specs, recoloured by hex swap (`build.py`, specs in `specs/`).
- `studio-board-r2.html`: round 2, the dead-letter story on a sketch of the motherboard in both themes (`board.py`), the 390 px grayscale test, NACK options, the four states in both themes, the parent colour in chrome only, a data palette.
- `critique-2026-12-11.md`: both rounds (CRIT-1), with the owner's words.

The boards and the critique are in Portuguese, the owner's studio language (as in the 2026-12-10 site chrome spike). Frames 2, 4 and 5 of the round-2 board show treatments the critique rejected (the consumer green on the happy path; the Tax service still at full red during the NACK and the DLQ; the whole DLQ orange): ADR 0017 rule 3 is the decision, not these frames.

## View

```sh
open docs/spikes/2026-12-11-colour-studio/studio-board-r2.html
```

## Rebuild the samples

```sh
python3 -I docs/spikes/2026-12-11-colour-studio/build.py
python3 -I docs/spikes/2026-12-11-colour-studio/board.py
```

Both need `npm ci` and Google Chrome (`npm run png`). The board sketch is hand-drawn SVG, a studio sketch: it never becomes a piece.
