# Design: add-product-page-pieces

## D1. Strings, not React
The site is Astro and writes static HTML. A function that returns SVG text is used at build time with no runtime, like the cover command's output. The pieces module (`src/pieces/`) builds a node tree for whole images with embedded fonts; these pieces are fragments inside a page, so `src/iso/` writes text directly and shares only the tokens and the sign outlines. Alternative rejected: React components, which would add a renderer to the site for static drawings.

## D2. One coordinate system
Every piece takes board coordinates `x`, `y`, `z` (units on the board, z up) and projects them with `project()`. A scene composes pieces back to front; the module does not sort. The caller wraps them with `isoScene()`, which sets the `viewBox` and the accessible name.

## D3. Animation by class
A lit trace draws a pulse path with the class `iso-pulse` and `pathLength="100"`. The site animates it in CSS; the module ships no CSS and no script, and a page that does not animate shows a still trace.

## D4. Tokens
`iso.board<Teal|Mint|Paper|Sand|Lavender>.*` (top, left, right, copper, etch, hole: the faces, the copper, the etched traces and a pad's hole; the models' `#0B6E75`, `#A9DCD6`, `#F1EEE8`, `#F9EFD8` and `#F1F3FD` boards), `iso.<logger|errors|audit>.*` (face and edge: Logger `#9CBDF5`, Errors `#E79AD8`, Audit `#84D6E8`, the edge each face's lightness × 0.8), `iso.object.skills` `#E9E6F7`, `iso.part.*` (socket, chip, resistor, capacitor, screw), `iso.object.*` (laptop, toolbox, safe, papers; the phone and the laptop share `object.screen`). `scripts/tokens.ts` requires the board and product tokens; the part and object tokens are reached through the typed `tokens` object, so a missing one fails the typecheck. The values are the studio's, copied from the approved models. State fills come from `color.state.*` and are drawn only with a sign.

## D5. The review sheet
`npm run iso:sheet` writes every piece in one SVG for the owner. It is a written file, so it embeds its fonts with `embedFonts` (ADR 0008); the pieces themselves, inside a page, do not.
