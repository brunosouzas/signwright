## MODIFIED Requirements

### Requirement: Pieces of the package
The library SHALL export 75 pieces with the parameters and defaults of their designs, in order: the 26 cover pieces of `illustration-pieces` §4, the nine of `metro-and-diagram-pieces` §3, the six of `stackledger-map-and-link-pieces` §3, the ten of `body-diagram-pieces` §3, `stateStart`, `emote`, `bankObject`, `symbol`, `brandNotationIcon`, `categoryIcon`, `headline`, `questionToken`, `keyboard`, `stateSign`, the eleven board parts, `boardPanel`, `boardArrow` and `boardLabel`.

#### Scenario: Every piece draws with its defaults
- **WHEN** the catalogue test calls each of the 75 pieces with only its required parameters
- **THEN** each returns valid tags only and colours that are token values; every piece except `edgeLabel`, `headline` and `boardLabel` returns a non-empty `body`, and those three return an empty `body` and a non-empty `text`

#### Scenario: Catalogue sheet
- **WHEN** `npm run pieces:sheet -- --out <file.svg>` runs
- **THEN** it writes one SVG with every piece once, labelled with its name in the mono font, and prints `wrote <file>`

#### Scenario: Seven-role cast gone
- **WHEN** the test reads the package root's exports and `PIECE_NAMES`
- **THEN** `mascot`, `MASCOTS`, `MASCOT_ACTIONS` and `MASCOT_FACES` are absent, while `emote` and `EMOTE_KINDS` are exported

#### Scenario: Question token in the catalogue
- **GIVEN** the package root's exports
- **WHEN** the test reads `PIECE_NAMES` and `PIECES`
- **THEN** `questionToken` is the 59th of the 75 names, after `headline`, and `PIECES.questionToken` is the exported `questionToken`

#### Scenario: First cast gone
- **WHEN** the test reads the package root's exports and `PIECE_NAMES`
- **THEN** `PIECE_NAMES` has `headline`, `questionToken`, `keyboard` and `stateSign` in a row, then the eleven board parts, from `boardChip` to `boardMemory`, and ends with `boardPanel`, `boardArrow` and `boardLabel`; `mira`, `visor`, `drone`, `kiu`, `sinal`, `balao` and `chaves` are in neither; and `CAST_EXPRESSIONS`, `CAST_VIEWS`, `CAST_FACINGS` and `VISOR_FACINGS` are not exported

### Requirement: Board trace and pad
`boardTrace` SHALL draw a line through 2 to 40 `points` at `cover.boardTrace`, in ink or in the colour of its `state`, each step straight or at 45 degrees as in a cover's `traces`; `idle: true` draws it in `brand.light.border`, for a way nothing takes, and is refused with a `state`. `boardPad` SHALL draw a circle of radius `r` (36 by default) with an optional `text` at `textSize`.

#### Scenario: A bend off the 45 degree grid
- **WHEN** a trace has the points `[0, 0]`, `[100, 0]`, `[150, 20]`
- **THEN** it throws `RangeError` `boardTrace: points[2]: a trace runs straight or at 45 degrees from the point before`

#### Scenario: Pad with a number
- **WHEN** a pad has `text: "1"`
- **THEN** its word is in the text, centred on the pad, and `textSize` without `text` is refused as "needs text"

#### Scenario: A way nothing takes
- **WHEN** a trace has `idle: true`, then also `state: "blocked"`
- **THEN** the first is drawn in `brand.light.border`, and the second is refused at `idle`

### Requirement: Board door and switch
`boardDoor` SHALL draw plates 38 wide at `x`, from `top` to `bottom`, with an opening of `gap` (92 by default) centred on each y of `gaps`; without gaps it is closed. A plate shorter than 38 is refused. `boardSwitch` SHALL draw a circuit breaker: a contact at (`x`, `y`), the other `length` (360 by default, 120 to 360) to the right, and the bar, up when `position` is `open` (the default) and down on both when it is `closed` or `test`.

#### Scenario: Open and closed
- **WHEN** a door runs from 0 to 400 with `gaps: [200]`, and another without gaps
- **THEN** the first has two plates, up to 154 and from 246, round ends included, and the second one

#### Scenario: No room for a plate
- **WHEN** a door runs from 0 to 400 with `gaps: [60]`, then from 0 to 30 without gaps
- **THEN** the first is refused at `gaps[0]` and the second at `bottom`

#### Scenario: Open breaker
- **WHEN** a switch is drawn
- **THEN** its bar and its first contact are `color.state.blocked`, the second contact is white, and the blocked sign is at the end of the bar

#### Scenario: The default switch
- **WHEN** a switch has only `x` and `y`
- **THEN** it draws the same nodes as before this change

#### Scenario: Closed and under test
- **WHEN** a switch has `position: "closed"`, then `position: "test"`
- **THEN** the first has an ink bar and no sign, and the second a `color.state.transitional` bar with its sign over the middle; in both the bar joins the two contacts

#### Scenario: A shorter switch
- **WHEN** a switch has `length: 120`, in each position
- **THEN** its outline is still 10 and its sign has a radius of at least 38, and `length: 119` is refused at `length`

### Requirement: Board card
`boardCard` SHALL draw a message: a card `height` high (100 by default) with two lines, or with a `text` in the code face, the card growing with the text. `returning: true` adds the sign of a message on its way back (`nack`) and no colour, and is refused with a `state`.

#### Scenario: Message with a number
- **WHEN** a card has `text: "400"`, and another has none
- **THEN** the first draws the word and no line, is at least as wide as the word, and the second draws two lines and no word

#### Scenario: Empty text
- **WHEN** a card has `text: " "`
- **THEN** it throws `RangeError` naming `boardCard: text`

#### Scenario: On its way back
- **WHEN** a card has `returning: true`, then also `state: "failure"`
- **THEN** the first is white with the `nack` sign at its top right corner, and the second is refused at `returning`

### Requirement: State of a board part
A pad, a card, a port and a filled cell of a stick SHALL take a `state`, one of the four of `color.state`: the fill is the state's and the part draws its sign, inside an empty pad and on a white disc at the top right corner of the others. A `boardTrace` with a `state` takes the colour alone. `boardSwitch` is blocked when open, transitional under test, and `healthy` only when closed with that `state`. Three symbols hold states. Nothing else on a part SHALL use a colour of `color.state`.

#### Scenario: Colour with its sign
- **WHEN** an empty pad, a pad with a text, a card, a port and a cell are drawn in each of the four states
- **THEN** each has the state's fill once and the paths of that state's sign

#### Scenario: A state that is only a movement
- **WHEN** a card has `state: "nack"`
- **THEN** it throws `RangeError` naming `boardCard: state` and the four states

#### Scenario: A state the switch cannot hold
- **WHEN** a switch has `position: "open"` and `state: "healthy"`, then `position: "closed"` and `state: "failure"`
- **THEN** each is refused at `state`
