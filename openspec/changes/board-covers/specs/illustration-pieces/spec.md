# illustration-pieces delta: board-covers

## ADDED Requirements

### Requirement: Board parts on a cover
The library SHALL draw eleven parts of the circuit board for a cover (ADR 0025): `boardChip`, `boardTrace`, `boardPad`, `boardDoor`, `boardSwitch`, `boardCard`, `boardPlug`, `boardPort`, `boardSocket`, `boardStick` and `boardMemory`. A part with a body SHALL fill it white, or `brand.light.border` for an opening, and outline it in ink at `cover.boardOutline`, whatever its size. Every part sets its own strokes, so a surrounding group changes none.

#### Scenario: One outline at every size
- **WHEN** a chip, a pad, a card, a plug and a port are drawn at their smallest and at three times that size
- **THEN** the body of each has `stroke-width` 10 and an ink stroke in both

#### Scenario: Strokes of its own
- **WHEN** each part is drawn, with every symbol and every state
- **THEN** every shape with a visible line has its own `stroke`, or is in a group of the part that sets one, and the text of each part has `stroke` `none`

#### Scenario: A part too small for its outline
- **WHEN** `boardCard` is called with `height: 59`
- **THEN** it throws `RangeError` naming `boardCard: height`

### Requirement: Board chip
`boardChip` SHALL draw a body of `width` by `height` centred on (`cx`, `cy`), a dot at its top left corner, and the pins of the sides in `pins` (the four by default), evenly spaced. It holds nothing, a `word` at `wordSize`, or a `symbol` at `symbolSize`. A word with a symbol, or a size without what it measures, is refused at that parameter.

#### Scenario: Chip cut by the frame
- **WHEN** a chip has `pins: ["top", "bottom"]`
- **THEN** its pins run up and down only, and with `pins: []` none is drawn

#### Scenario: Word and symbol together
- **WHEN** a chip has `word: "AI"` and `symbol: "flask"`
- **THEN** it throws `RangeError` `boardChip: symbol: a chip takes a word or a symbol, not both`

#### Scenario: Size of nothing
- **WHEN** a chip has `wordSize` and no word, then `symbolSize` and no symbol
- **THEN** each is refused, as "needs word" and "needs symbol"

### Requirement: Board symbols
`BOARD_SYMBOL_NAMES` SHALL list the closed set of 26 symbols, each drawn around the chip's centre for a size of 160 (the widest reaches 92 from it), scaled by `symbolSize / 160`, with a line that shows at `cover.boardOutline` at any size. Only `breaker`, `calls` and `pipeline` use a state's colour, each with its sign.

#### Scenario: Every symbol
- **WHEN** a chip is drawn with each of the 26 names
- **THEN** each draws at least one node, and the group's `stroke-width` times its scale is 10 for `symbolSize` 80, 160 and 240

#### Scenario: Unknown symbol
- **WHEN** a chip has `symbol: "rocket"`
- **THEN** it throws `RangeError` naming `boardChip: symbol` and the names

#### Scenario: Symbols without a state
- **WHEN** the other 23 symbols are drawn
- **THEN** none uses a colour of `color.state`

### Requirement: Board trace and pad
`boardTrace` SHALL draw a line through 2 to 40 `points` at `cover.boardTrace`, in ink or in the colour of its `state`, each step straight or at 45 degrees as in a cover's `traces`. `boardPad` SHALL draw a circle of radius `r` (36 by default) with an optional `text` at `textSize`.

#### Scenario: A bend off the 45 degree grid
- **WHEN** a trace has the points `[0, 0]`, `[100, 0]`, `[150, 20]`
- **THEN** it throws `RangeError` `boardTrace: points[2]: a trace runs straight or at 45 degrees from the point before`

#### Scenario: Pad with a number
- **WHEN** a pad has `text: "1"`
- **THEN** its word is in the text, centred on the pad, and `textSize` without `text` is refused as "needs text"

### Requirement: Board door and switch
`boardDoor` SHALL draw plates 38 wide at `x`, from `top` to `bottom`, with an opening of `gap` (92 by default) centred on each y of `gaps`; without gaps it is closed. A plate shorter than 38 is refused. `boardSwitch` SHALL draw an open circuit breaker: a contact at (`x`, `y`), the bar up, and the other contact 360 to the right.

#### Scenario: Open and closed
- **WHEN** a door runs from 0 to 400 with `gaps: [200]`, and another without gaps
- **THEN** the first has two plates, up to 154 and from 246, round ends included, and the second one

#### Scenario: No room for a plate
- **WHEN** a door runs from 0 to 400 with `gaps: [60]`, then from 0 to 30 without gaps
- **THEN** the first is refused at `gaps[0]` and the second at `bottom`

#### Scenario: Open breaker
- **WHEN** a switch is drawn
- **THEN** its bar and its first contact are `color.state.blocked`, the second contact is white, and the blocked sign is at the end of the bar

### Requirement: Board card
`boardCard` SHALL draw a message: a card `height` high (100 by default) with two lines, or with a `text` in the code face, the card growing with the text.

#### Scenario: Message with a number
- **WHEN** a card has `text: "400"`, and another has none
- **THEN** the first draws the word and no line, is at least as wide as the word, and the second draws two lines and no word

#### Scenario: Empty text
- **WHEN** a card has `text: " "`
- **THEN** it throws `RangeError` naming `boardCard: text`

### Requirement: Board connectors
`boardPlug` SHALL draw a plug `height` across that points `to` `right` (default), `down`, `left` or `up`, its cable leaving behind it. `boardPort` SHALL draw a network port `height` high, its cable leaving to the right. `boardSocket` SHALL draw an opening of `width` by `height`. A cable runs 10000 units, past any frame.

#### Scenario: Plug to each side
- **WHEN** a plug points to each of the four sides
- **THEN** its group is turned 0, 90, 180 and 270 degrees and nothing else changes

#### Scenario: Plug to nowhere
- **WHEN** a plug has `to: "back"`
- **THEN** it throws `RangeError` naming `boardPlug: to` and the four sides

### Requirement: Board stick
`boardStick` SHALL draw a memory stick of 680 by 206 with exactly five `cells`, each a `message` (two lines), a `letter` (its `text`), an `empty` cell, or a `gap`: a dashed place with an optional text, for what is missing. A text is one character. A letter without a text, a text on a message or an empty cell, and a state on an empty cell or a gap are refused at their path.

#### Scenario: Five letters
- **WHEN** a stick has the letters S, O, L, I and D
- **THEN** five cells are drawn, 114 apart, with their words in order

#### Scenario: Wrong cells
- **WHEN** a stick has four cells, then five: a `letter` without a text, a `message` with one, a `gap` with a state, a `letter` with `text: "AB"` and a `message`
- **THEN** the first is refused at `cells`, and the second reports `cells[0].text`, `cells[1].text`, `cells[2].state` and `cells[3].text`

### Requirement: Board memory
`boardMemory` SHALL draw a small memory of 640 by 180 with two or three `cells`, each a short text in the code face. A text wider than its cell is refused: more than 2 characters with three cells, more than 4 with two.

#### Scenario: A version
- **WHEN** a memory has the cells `1`, `0` and `0`
- **THEN** it draws three cells with their texts in order

#### Scenario: Text wider than its cell
- **WHEN** a memory has the cells `100`, `0` and `0`
- **THEN** it throws `RangeError` `boardMemory: cells[0]: does not fit its cell: at most 2 characters`

### Requirement: State of a board part
A pad, a card and a filled cell of a stick SHALL take a `state`, one of the four of `color.state`: the fill is the state's and the part draws its sign, inside an empty pad and on a white disc at the top right corner of the others. A `boardTrace` with a `state` takes the colour alone, for the way to a pad that shows the sign. `boardSwitch` is always blocked, and three symbols hold states ("Board symbols"). Nothing else on a part SHALL use a colour of `color.state`.

#### Scenario: Colour with its sign
- **WHEN** an empty pad, a pad with a text, a card and a cell are drawn in each of the four states
- **THEN** each has the state's fill once and the paths of that state's sign

#### Scenario: A state that is only a movement
- **WHEN** a card has `state: "nack"`
- **THEN** it throws `RangeError` naming `boardCard: state` and the four states

## MODIFIED Requirements

### Requirement: Pieces of the package
The library SHALL export 72 pieces with the parameters and defaults of their designs, in order: the 26 cover pieces of `illustration-pieces` §4, the nine of `metro-and-diagram-pieces` §3, the six of `stackledger-map-and-link-pieces` §3, the ten of `body-diagram-pieces` §3, `stateStart`, `emote`, `bankObject`, `symbol`, `brandNotationIcon`, `categoryIcon`, `headline`, `questionToken`, `keyboard`, `stateSign` and the eleven board parts.

#### Scenario: Every piece draws with its defaults
- **WHEN** the catalogue test calls each of the 72 pieces with only its required parameters
- **THEN** each returns valid tags only and colours that are token values; every piece except `edgeLabel` and `headline` returns a non-empty `body`, and those two return an empty `body` and a non-empty `text`

#### Scenario: Catalogue sheet
- **WHEN** `npm run pieces:sheet -- --out <file.svg>` runs
- **THEN** it writes one SVG with every piece once, labelled with its name in the mono font, and prints `wrote <file>`

#### Scenario: Seven-role cast gone
- **WHEN** the test reads the package root's exports and `PIECE_NAMES`
- **THEN** `mascot`, `MASCOTS`, `MASCOT_ACTIONS` and `MASCOT_FACES` are absent, while `emote` and `EMOTE_KINDS` are exported

#### Scenario: Question token in the catalogue
- **GIVEN** the package root's exports
- **WHEN** the test reads `PIECE_NAMES` and `PIECES`
- **THEN** `questionToken` is the 59th of the 72 names, after `headline`, and `PIECES.questionToken` is the exported `questionToken`

#### Scenario: First cast gone
- **WHEN** the test reads the package root's exports and `PIECE_NAMES`
- **THEN** `PIECE_NAMES` has `headline`, `questionToken`, `keyboard` and `stateSign` in a row, and ends with the eleven board parts, from `boardChip` to `boardMemory`; `mira`, `visor`, `drone`, `kiu`, `sinal`, `balao` and `chaves` are in neither; and `CAST_EXPRESSIONS`, `CAST_VIEWS`, `CAST_FACINGS` and `VISOR_FACINGS` are not exported

### Requirement: State colours only on a state
A `color.state.*` value or a `brand.<theme>` state role (`success`, `warning`, `blocked`, `failure`) SHALL appear in "V2 palette of every piece" only where it means a state: `checkBadge`'s disc, a `tail` check on a `sheet`, `stamp`'s face, `serverStack`'s failing light, the emotes `problem`, `refused` and `worked`, `renewalRing`'s inner band, an owned `licenceMark`, `eipIcon` and `nameTag`'s icon, the `deadLetterChannel` icon, a `failure` or `failFast` `messageArrow`, and what "State of a board part" lists.

#### Scenario: State colours where they mean a state
- **WHEN** `checkBadge`, `stamp`, `licenceMark` and `renewalRing` are drawn with their required parameters
- **THEN** the badge's disc, the stamp's face and the licence's face are `#3DDC84`, and the ring's inner band is `#FF8A3D`

#### Scenario: Failing light only when failing
- **WHEN** `serverStack` is drawn with `units: 3`, once without `failing` and once with `failing: 1`
- **THEN** the first holds no `color.state.*` value, and the second holds `#E04848` only on that unit's light

#### Scenario: A sheet's check
- **GIVEN** a `sheet` whose only row has `tail: "check"`, and the same sheet without the tail
- **WHEN** both are drawn
- **THEN** the first holds `#3DDC84` only on the tail box, and the second holds no `color.state.*` value
