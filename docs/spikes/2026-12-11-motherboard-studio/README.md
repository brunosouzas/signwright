# Spike: motherboard studio, a shape for each component and EIP pattern (2026-12-11)

Exploration only (art-direction DIV-2). Card SW-410. Decision: [ADR 0018](../../adr/0018-motherboard-parts-and-patterns.md). The boards and critiques are in Portuguese, the owner's studio language.

## Why

[ADR 0017](../../adr/0017-colour-roles-orange-is-a-state.md) took orange away from the pattern on the circuit board, so shape has to say what each thing is. Today almost everything on the board is a rounded box told apart by its border colour.

## What is here

- [`piece-sheet.md`](piece-sheet.md): the contract, in English. `piece-sheet.html`, `build_sheet.py`: its drawings, the three stories played with the door, and the eight patterns.
- `studio-board.html`: round 1. Three directions on the same two stories (a circuit breaker that opens, a message in the dead letter queue), light and dark: A, the real electronic part; B, one chip with the EIP icon on it; C, the mechanism in the trace. With eight patterns shown without names, and the scenes at 390 px in grayscale without labels.
- `critique-2026-12-11.md`: the owner chose to mix A and C.
- `studio-board-r2.html`: round 2. The mix (what exists is a part, what happens is on the trace) played step by step in three stories, the eight patterns redone, and two comparisons: the mechanism on the chip or in a window, and a full or quiet background.
- `critique-2026-12-11-r2.md`: the owner put the pattern on the surface of the chip.
- `studio-board-r3.html`, `build3.py`: round 3. The draft piece sheet (states, sizes, parameters, what each part must never be) and three drawings for what lets a message through.
- `critique-2026-12-11-r3.md`: the owner chose the door.
- `draw2.py`, `build2.py`: round 2's drawing and page, on top of round 1's.
- `draw.py`, `build.py`: the hand-drawn SVG and the page. Studio sketches: none of it becomes a piece.
- `eip-icons.json`: the seven EIP icons B uses, exported from `src/pieces/eip-icons.ts`. Redrawn from the Enterprise Integration Patterns icons by Gregor Hohpe and Bobby Woolf, enterpriseintegrationpatterns.com, CC BY 4.0; here without their colours.

## Rebuild

```sh
python3 docs/spikes/2026-12-11-motherboard-studio/build.py
python3 docs/spikes/2026-12-11-motherboard-studio/build2.py
python3 docs/spikes/2026-12-11-motherboard-studio/build3.py
python3 docs/spikes/2026-12-11-motherboard-studio/build_sheet.py
```
