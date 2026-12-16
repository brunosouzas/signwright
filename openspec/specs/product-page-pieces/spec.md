# product-page-pieces Specification

## Purpose
The isometric pieces of a product family's pages (ADR 0028): a board seen at an angle, connectors standing in sockets, and the objects of each product, returned as SVG text for a page's build.

## Requirements

### Requirement: The iso subpath
`./iso` SHALL export pieces that return SVG text with no `<script>` element, no attribute whose name starts with `on`, and no `href` or `xlink:href` except the `href` of a link the caller passes to `isoLink`. Text a caller passes SHALL be escaped.

#### Scenario: Output of every piece
- **WHEN** each piece's default output is parsed
- **THEN** no element is `script`, no attribute name starts with `on`, and no attribute is `href` or `xlink:href`

#### Scenario: Text that looks like markup
- **WHEN** `planeText` is given the text `<b>&`
- **THEN** its output holds `&lt;b&gt;&amp;` and no `<b>` element

### Requirement: Scene and links
`isoScene({ viewBox, label, role, body })` SHALL wrap pieces in one `<svg>` with that `viewBox`. With `label`, `role` is `img` by default or `group`, and `aria-label` is the label; without it the svg is `aria-hidden="true"`. `isoLink({ href, label, body })` SHALL wrap pieces in an `<a>` with that `href` (relative, `http` or `https`) and `aria-label`.

#### Scenario: A board of links
- **WHEN** a scene with `role: "group"` holds three `isoLink`
- **THEN** the svg has `role="group"` and three `<a>` with their `href` and `aria-label`

#### Scenario: A scene with no label
- **WHEN** a scene is built without `label`
- **THEN** it has `aria-hidden="true"` and no `role`

#### Scenario: A link with no label
- **WHEN** `isoLink` gets an empty `label`
- **THEN** it throws a `RangeError` naming `label`

### Requirement: Projection and planes
`project(x, y, z)` SHALL return ((x − y)·cos 30°, (x + y)/2 − z). `planeText({ text, x, y, z, plane, size })` SHALL set a text on the `top` or `front` plane of the board, in the page's font (no embedded face), ink or a colour the piece names.

#### Scenario: One step on each axis
- **WHEN** `project` is called with (10, 0, 0), (0, 10, 0) and (0, 0, 10)
- **THEN** it returns (8.66, 5), (−8.66, 5) and (0, −10), to two decimals

#### Scenario: A text on the top plane
- **WHEN** `planeText` sets `Logger` on `top` at (50, 132, 0)
- **THEN** its `transform` is the matrix of the top plane at `project(50, 132, 0)` and it has no `font-family` of an embedded face

#### Scenario: Values that are not usable
- **WHEN** a coordinate is `NaN` or `Infinity`, or `plane` is `side`
- **THEN** it throws a `RangeError` naming the coordinate or `plane`

### Requirement: Board
`board({ width, depth, height, tone })` SHALL draw a rounded slab with a top, a left and a right face in the three values of `iso.board<Tone>`, one of `teal`, `mint`, `paper`, `sand` and `lavender`, `teal` by default, with one ink outline. `screw` and `pad` SHALL draw a screw head and a copper pad on its top.

#### Scenario: The default board, a screw and a pad
- **WHEN** a board 320 by 250, a screw and a pad are drawn
- **THEN** the faces are `iso.boardTeal.top`, `.left` and `.right`; the screw is an ellipse in `iso.part.screw`, the pad one in `iso.boardTeal.copper` with a hole

#### Scenario: Wrong board
- **WHEN** the width or depth is not larger than twice the corner radius, or `tone` is not one of the five
- **THEN** it throws a `RangeError` naming the size or `tone`

### Requirement: Traces and etching
`trace(points, { lit, index })` SHALL draw a copper trace with an ink edge; with `lit` it SHALL add a white pulse path with the class `iso-pulse`, `pathLength="100"`, the CSS variable `--i` set to `index`, and `opacity="0"` until the page's CSS shows it. `bundle(points, count, gap, { tone, flat })` SHALL draw `count` parallel thin traces ending in pads, in the board tone's etching colour; with `flat` they are drawn in page coordinates, with no projection, for a page's background.

#### Scenario: A lit trace
- **WHEN** a trace of three points is drawn with `lit` and `index: 2`
- **THEN** it has an ink path, a copper path and one path with the class `iso-pulse`, `--i:2` and `opacity="0"`

#### Scenario: A flat bundle
- **WHEN** a bundle of 5 is drawn with `flat`
- **THEN** it has 5 paths and 5 ring ends, with the points as given

#### Scenario: Too few points
- **WHEN** a trace or a bundle gets fewer than two points, or a bundle a count below 1
- **THEN** it throws a `RangeError` naming `points` or `count`

### Requirement: Small parts
`socket`, `ic`, `resistor` and `capacitor` SHALL each draw one solid of three faces in `iso.part.*` tones: the socket with a dark slot on top, the IC with pins on its two visible sides, the resistor with two bands, the capacitor as a cylinder.

#### Scenario: A socket and an IC
- **WHEN** a socket 100 wide and an IC with 5 pins are drawn
- **THEN** the socket has one slot polygon on its top, and the IC 5 pins on its front side

#### Scenario: A part with no size
- **WHEN** any of them gets a width, depth or radius of 0 or less
- **THEN** it throws a `RangeError` naming the size

### Requirement: Processor
`processor({ x, y, width, depth, height, mark })` SHALL draw the board's processor: a white chip with copper pins and a metal lid. With `mark: true` the lid carries tenavu's Signature, the letter ink and the moon in the teal board tone; by default the lid is plain.

#### Scenario: With and without the mark
- **WHEN** it is drawn 320 by 220 with `mark: true`, then without `mark`
- **THEN** the first lid holds tenavu's letter path in ink and one circle in `iso.boardTeal.top`; the second lid holds no path of a letter

#### Scenario: A processor too small for its lid
- **WHEN** width or depth is under 120
- **THEN** it throws a `RangeError` naming the size

### Requirement: Connector module
`connectorModule({ product, x, y, scale })` SHALL draw tenavu's plug standing upright, extruded, its face in `iso.<product>.face` and its depth in `.edge`, with the product's sign in ink from `SIGN_OUTLINES` of the mark. `freeSocket({ x, y, scale, tone })` SHALL draw the same plug as a dashed outline, filled at 8% opacity, in ink or `paper`.

#### Scenario: The three products
- **WHEN** it is drawn for `logger`, `errors` and `audit`
- **THEN** each face takes its product's token and carries that product's sign path

#### Scenario: The circuit breaker's module
- **WHEN** it is drawn for `breaker`
- **THEN** its face is `iso.breaker.face`, its depth `iso.breaker.edge`, and its sign path is the `breaker` sign of the mark

#### Scenario: A free socket
- **WHEN** `freeSocket` is drawn with `tone: "paper"`
- **THEN** its path is dashed, its stroke is `color.panel` and its `fill-opacity` is 0.08

#### Scenario: A product with no module
- **WHEN** `product` is `contract` or a name the package does not know
- **THEN** it throws a `RangeError` naming `product`

### Requirement: State on a piece
A piece that holds a state SHALL draw a white disc with the state's sign in that state's text colour (`brand.light.*`), and the trace that ends in it MAY take that state's fill. `outsideSystem({ state })` SHALL draw a box in `iso.part.outside` with the disc on its front, for `healthy` (✓) or `failure` (✕). A connector module SHALL never draw a disc.

#### Scenario: A failed outside system
- **WHEN** it is drawn with `state: "failure"`
- **THEN** its disc holds the ✕ path in `brand.light.failure`

#### Scenario: A state with no sign here
- **WHEN** it is drawn with `state: "transitional"` or a name that is not a state
- **THEN** it throws a `RangeError` naming `state`

### Requirement: Product objects
`laptop({ lines })`, `ruleCard({ text })`, `toolbox()`, `safe()` and `papers()` SHALL draw in `iso.object.*` tones: a laptop with up to 5 screen lines of up to 18 characters in the mono face; a plug-shaped card with one line of up to 6 characters; an open box with three tools; a safe with a dial and a keyhole; three stacked sheets with a cover panel.

#### Scenario: The skills laptop and a rule card
- **WHEN** a laptop gets the 5 lines of the skills model and a rule card the text `48 h`
- **THEN** the screen holds 5 `<text>` in the mono face, and the card holds `48 h`

#### Scenario: Text that does not fit
- **WHEN** a laptop gets 6 lines or a line of 19 characters, or a rule card a text of 7 characters
- **THEN** it throws a `RangeError` naming `lines` or `text`

### Requirement: Story parts
`apiChip({ name })`, `queue({ cells })` and `phone({ text, state })` SHALL draw a story's parts: a white chip with copper pins and an optional name of up to 14 characters on top; a queue of 2 to 6 cells; a phone with one line of up to 18 characters, set in two rows when it has more than one word, as in the model, and the state disc when `state` is given.

#### Scenario: Named and unnamed chips
- **WHEN** an API chip is drawn with the name `Process`, then with no name
- **THEN** the first has the text `Process` on its top, the second no text

#### Scenario: A queue out of range
- **WHEN** `cells` is 1 or 7
- **THEN** it throws a `RangeError` naming `cells`

### Requirement: Palette of the iso pieces
Every colour of a `./iso` piece SHALL be an `iso.*` token, ink, white, `color.panel`, or a state's fill or text colour on a piece that draws that state's sign. `test/iso/palette.test.ts` SHALL walk every piece's default output, and each state of `outsideSystem` and `phone`, against that list.

#### Scenario: Every piece passes
- **WHEN** the palette test runs
- **THEN** every colour found is in the list

#### Scenario: A colour outside the list
- **WHEN** a piece's output holds a hex that is not in the list
- **THEN** the test names the piece and the hex

### Requirement: The first language does not move
Adding `./iso` SHALL not change any output of `.`, `./motion`, `./scroll` or the cover command, and no file under `src/pieces/`, `src/brand/` or `src/scroll/` except the exports of `SIGN_OUTLINES` and `LETTERS` (the sign of each module and tenavu's letter on the processor).

#### Scenario: Frozen outputs and goldens
- **WHEN** `npm test` runs after the change
- **THEN** `test/pieces/frozen.test.ts`, the cover command's golden tests and the `test/brand` and `test/scroll` suites pass with their fixtures unchanged

#### Scenario: Other sources untouched
- **WHEN** `git diff --stat origin/main -- src/pieces src/brand src/scroll` runs on the branch
- **THEN** it lists only `src/pieces/symbol.ts`, with two changed lines
