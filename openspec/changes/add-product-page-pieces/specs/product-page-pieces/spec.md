# Delta for product-page-pieces

## Purpose

The isometric pieces of a product family's pages (ADR 0028): a board seen at an angle, connectors standing in sockets, and the objects of each product, returned as SVG text for a page's build.

## ADDED Requirements

### Requirement: The iso subpath
The package SHALL export `./iso`, whose pieces return SVG text with no `<script>`, no `on*` attribute and no external reference, and escape any text passed to them. `isoScene({ viewBox, label, body })` SHALL wrap pieces in an `<svg>` with that `viewBox`, `role="img"` and `aria-label` set to `label`; without `label` it is `aria-hidden="true"`.

#### Scenario: A scene with a name
- **WHEN** `isoScene` is called with a board and the label `Três conectores`
- **THEN** the text is one `<svg>` with `role="img"` and `aria-label="Três conectores"`, and holds no `<script` and no ` on` attribute

#### Scenario: Text that looks like markup
- **WHEN** a piece is given the text `<b>&`
- **THEN** the output holds `&lt;b&gt;&amp;`

### Requirement: Projection
`project(x, y, z)` SHALL return the point ((x − y)·cos 30°, (x + y)/2 − z). Every piece places its points through it.

#### Scenario: One step on each axis
- **WHEN** it is called with (10, 0, 0), (0, 10, 0) and (0, 0, 10)
- **THEN** it returns (8.66, 5), (−8.66, 5) and (0, −10), to two decimals

#### Scenario: A coordinate that is not a number
- **WHEN** it is called with `NaN` or `Infinity` as any coordinate
- **THEN** it throws a `RangeError` naming the coordinate

### Requirement: Board
`board({ width, depth, height, tone })` SHALL draw a rounded slab with a top, a left and a right face in the three tones of `iso.board.<tone>`, `teal` by default, and one ink outline. `screw` and `pad` SHALL draw a screw head and a copper pad on its top.

#### Scenario: The default board
- **WHEN** it is drawn 320 by 250
- **THEN** its top face is `iso.board.teal.top` and its edges are `iso.board.teal.left` and `iso.board.teal.right`

#### Scenario: A board too small for its corners
- **WHEN** its width or depth is not larger than twice its corner radius
- **THEN** it throws a `RangeError` naming the size

### Requirement: Traces
`trace(points, { lit })` SHALL draw a copper trace along points on the board's top, with an ink edge; with `lit` it SHALL add a white pulse path with the class `iso-pulse` and `pathLength="100"`. `bundle(points, count, gap)` SHALL draw `count` parallel thin traces, each ending in a pad.

#### Scenario: A lit trace
- **WHEN** a trace of three points is drawn with `lit`
- **THEN** it has an ink path, a copper path and one path with the class `iso-pulse`

#### Scenario: A trace of one point
- **WHEN** a trace or a bundle gets fewer than two points, or a bundle a count below 1
- **THEN** it throws a `RangeError` naming `points` or `count`

### Requirement: Small parts
`socket`, `ic`, `resistor` and `capacitor` SHALL each draw one solid of three faces with its tones from `iso.part.*`; the socket has a dark slot on its top, the IC pins on its two visible sides, the resistor two bands.

#### Scenario: A socket and an IC
- **WHEN** a socket 100 wide and an IC with 5 pins are drawn
- **THEN** the socket has one slot polygon on its top, and the IC has 5 pins on its front side

#### Scenario: A part with no size
- **WHEN** any of them gets a width or depth of 0 or less
- **THEN** it throws a `RangeError` naming the size

### Requirement: Connector module
`connectorModule({ product, x, y, scale })` SHALL draw tenavu's plug standing in a socket, extruded, its face in `iso.product.<product>.face` and its depth in `.edge`, with the product's sign cut from the same outline as `SIGN_OUTLINES` of the mark. `freeSocket` SHALL draw the same plug as a dashed outline with no fill.

#### Scenario: The three products
- **WHEN** it is drawn for `logger`, `errors` and `audit`
- **THEN** each face takes its product's token and carries that product's sign path

#### Scenario: A product with no module
- **WHEN** `product` is `contract` or a name the package does not know
- **THEN** it throws a `RangeError` naming `product`

### Requirement: A product's tone is not a state
A module SHALL never draw a state sign, and a piece that holds a state SHALL draw its sign. `outsideSystem({ state })` SHALL draw a box with a white disc on its front and the sign of `healthy` (✓) or `failure` (✕) in that state's text colour.

#### Scenario: A failed outside system
- **WHEN** it is drawn with `state: "failure"`
- **THEN** its disc holds the ✕ path in `brand.light.failure`

#### Scenario: A state with no sign here
- **WHEN** it is drawn with `state: "transitional"` or a name that is not a state
- **THEN** it throws a `RangeError` naming `state`

### Requirement: Product objects
`laptop({ lines })`, `ruleCard({ text })`, `toolbox()`, `safe()` and `papers()` SHALL draw the objects of the skills, tools and blog pages in `iso.object.*` tones: a laptop with its screen's lines in the mono face, a plug-shaped card with one short line, an open box with three tools, a safe with a dial and a keyhole, three stacked sheets.

#### Scenario: A laptop and a rule card
- **WHEN** a laptop gets two lines and a rule card the text `48 h`
- **THEN** the laptop's screen holds two `<text>` in the mono face, and the card holds `48 h`

#### Scenario: Text that does not fit
- **WHEN** a laptop gets 5 lines or a line of 19 characters, or a rule card a text of 7 characters
- **THEN** it throws a `RangeError` naming `lines` or `text`

### Requirement: Story parts
`apiChip({ name })`, `queue()` and `phone({ text })` SHALL draw the parts of a page's story: an application chip with its name on top, a queue as a row of cells, a phone with one line on its screen. They are neutral: no state colour.

#### Scenario: An API chip
- **WHEN** an API chip is drawn with the name `Process`
- **THEN** its top holds the text `Process` and no state colour

#### Scenario: A chip with no name
- **WHEN** `name` is empty
- **THEN** it throws a `RangeError` naming `name`

### Requirement: Palette of the iso pieces
Every colour of a `./iso` piece SHALL be an `iso.*` token, ink, white, or a state's fill or text colour drawn with its sign. `test/iso/palette.test.ts` SHALL walk every piece's default output against that list.

#### Scenario: Every piece passes
- **WHEN** the palette test runs
- **THEN** every piece's colours are in the list

#### Scenario: A colour outside the list
- **WHEN** a piece's output holds a hex that is not in the list
- **THEN** the test names the piece and the hex

### Requirement: The first language does not move
Adding `./iso` SHALL not change any output of `.`, `./motion`, `./scroll` or the cover command.

#### Scenario: Frozen outputs
- **WHEN** `npm test` runs after the change
- **THEN** `test/pieces/frozen.test.ts` passes with its fixtures unchanged
