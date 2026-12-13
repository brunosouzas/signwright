# Design: board-diagrams (SW-418)

## D1. One format, placed by hand

ADR 0026 compares the options. The spec of a `board` diagram:

```json
{
  "id": "circuit-breaker-states", "format": "board",
  "title": "@title", "description": "@description",
  "drawings": {
    "wide": { "height": 1000, "pieces": [{ "piece": "boardPanel", "x": 53, "y": 113, "width": 700, "height": 500 }] },
    "standing": { "height": 2090, "pieces": [] }
  },
  "text": { "pt": {}, "en": {} }
}
```

`drawings` and not two specs: the words, the title and the description are one, and the two drawings are checked together, so a page never gets one without the other. `custom` is allowed in no drawing: a shape the board lacks enters as a piece.

## D2. Units and sizes

The pieces keep the units of the covers. The frame is 3100 units wide (930 shown) or 1140 (342 shown), a scale of 0.3: an outline of 10 shows at 3. A page shows the wide drawing at 800 or more, 0.86 of its size, so its smallest label is 47 units (14.1, then 12.1 px). The standing one is shown at its own size, so its smallest is 40 (12 px).

The output has `width` and `height` in shown units and the `viewBox` in board units, as `diagram` does, so no group scales a stroke.

## D3. The width of words

`src/pieces/flow/measure.ts` has the widths of IBM Plex Sans and Mono, regular and bold, without reading a font. `boardLabel` imports `widthOf` and `lettersOf` from there, for `room`, the frame and `backdrop`; nothing moves. `room` is a relation of the piece, so it fails from code too, and it is required: the study's one defect was a phrase that fitted in Portuguese and touched a box in English.

`edgeLabel`, the label of the `diagram` format, is not reused: it is always bold, has no tone and no turn, estimates its width by counting characters, and published specs fix its drawing.

## D4. The switch

`boardSwitch` keeps its bar of 360 as the default. `length` / 360 scales the bar's thickness (50), its contacts (55) and the place of its end (321, -164); the outline stays 10, and the sign keeps a radius of at least 38, or its strokes close up at 0.3. A bar that is down is drawn as the open one, outline and all, so a neutral one is ink, 70 thick at full length, and still thicker than the trace (22) at the shortest length a phone uses.

## D5. Where the files go

`src/pieces/board.ts` (340 lines) keeps the parts. The three new pieces go in `src/pieces/board-diagram.ts`, and the format (validation of `drawings`, the checks, the tree) in `src/pieces/board-format.ts`, because the library holds the pieces and the format reads the library. `cover.ts` dispatches to the format as it does to `flow/`. The check and the drawing of one entry of `pieces` move from `cover.ts` to `src/pieces/entry.ts`, unchanged, so both use them.

## D6. What was tried

The pieces of D4 and the three new ones were written in a throwaway copy and drew the eight images of the study's page. What it settled: pins 108 apart on a chip, a sign of 0.4 of the height on a returning card, a backdrop of 48, and a trace that starts 6 inside the edge of its panel, so its round end meets the outline.
