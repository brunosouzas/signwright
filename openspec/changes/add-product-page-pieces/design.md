# Design: add-product-page-pieces

## D1. Strings, not React
The site is Astro and writes static HTML. A function that returns SVG text is used at build time with no runtime, like the cover command's output. The pieces module (`src/pieces/`) builds a node tree for whole images with embedded fonts; these pieces are fragments inside a page, so `src/iso/` writes text directly and shares only the tokens and the sign outlines. Alternative rejected: React components, which would add a renderer to the site for static drawings.

## D2. One coordinate system
Every piece takes board coordinates `x`, `y`, `z` (units on the board, z up) and projects them with `project()`. A scene composes pieces back to front; the module does not sort. The caller wraps them with `isoScene()`, which sets the `viewBox` and the accessible name.

## D3. Animation by class
A lit trace draws a pulse path with the class `iso-pulse` and `pathLength="100"`. The site animates it in CSS; the module ships no CSS and no script, and a page that does not animate shows a still trace.

## D4. Tokens
`iso.board.*` (the board's three tones, its copper, its etching), `iso.product.<logger|errors|audit>.*` (face and edge), `iso.part.*` (socket, chip, resistor, capacitor, screw), `iso.object.*` (laptop, toolbox, safe, papers, phone). The values are the studio's, copied from the approved models. State fills come from `color.state.*` and are drawn only with a sign.
