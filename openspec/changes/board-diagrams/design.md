# Design: board-diagrams (SW-418)

## D1. One format, placed by hand

ADR 0026 compares the options. The spec of a `board` diagram:

```json
{
  "id": "circuit-breaker-states", "format": "board",
  "title": "@title", "description": "@description",
  "drawings": {
    "wide": { "height": 1000, "pieces": [{ "piece": "boardPanel", "x": 53, "y": 113, "width": 700, "height": 500 }] },
    "standing": { "height": 2133, "pieces": [] }
  },
  "text": { "pt": {}, "en": {} }
}
```

`drawings` and not two specs: the words, the title and the description are one, and the two drawings are checked together, so a page never gets one without the other. `custom` is allowed in no drawing: a shape the board lacks enters as a piece.

## D2. Units and sizes

The pieces keep the units of the covers. The frame is 3100 units wide (930 shown) or 1140 (342 shown), a scale of 0.3: an outline of 10 shows at 3. A page shows the wide drawing at 800 or more, 0.86 of its size, so its smallest label is 47 units (14.1, then 12.1 px). The standing one is shown at its own size, so its smallest is 40 (12 px).

The output has `width` and `height` in shown units and the `viewBox` in board units, as `diagram` does, so no group scales a stroke.

## D3. The width of words

`src/pieces/flow/measure.ts` has the widths of IBM Plex Sans and Mono, regular and bold, without reading a font. `boardLabel` uses it for `room`, for the frame and for `backdrop`. The module moves to `src/pieces/measure.ts` with its table; `flow/` imports it from there and draws the same bytes.

## D4. The switch

`boardSwitch` keeps its bar of 360 as the default. `length` scales the bar, its thickness and its contacts; the outline stays 10 and the sign keeps a radius of at least 38, or its strokes close up at 0.3. `position` is `open` (blocked, as today), `test` (transitional) or `closed` (ink). Only a closed switch takes `state: "healthy"`.

## D5. Where the files go

`src/pieces/board.ts` (340 lines) keeps the parts. The three new pieces and the format go in `src/pieces/board-diagram.ts`: validation of `drawings`, the checks, the tree. `cover.ts` dispatches to it as it does to `flow/`.
