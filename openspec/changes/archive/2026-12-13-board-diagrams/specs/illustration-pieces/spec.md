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

### Requirement: Board chip
`boardChip` SHALL draw a body of `width` by `height` centred on (`cx`, `cy`), a dot at its top left corner, and the pins of the sides in `pins` (the four by default), evenly spaced, about `pinStep` apart (52 by default, 40 to 400). It holds nothing, a `word` at `wordSize`, or a `symbol` at `symbolSize`. A word with a symbol, or a size without what it measures, is refused at that parameter.

#### Scenario: Chip cut by the frame
- **WHEN** a chip has `pins: ["top", "bottom"]`
- **THEN** its pins run up and down only, and with `pins: []` none is drawn

#### Scenario: Word and symbol together
- **WHEN** a chip has `word: "AI"` and `symbol: "flask"`
- **THEN** it throws `RangeError` `boardChip: symbol: a chip takes a word or a symbol, not both`

#### Scenario: Size of nothing
- **WHEN** a chip has `wordSize` and no word, then `symbolSize` and no symbol
- **THEN** each is refused, as "needs word" and "needs symbol"

#### Scenario: Pins of a wide chip
- **WHEN** a chip 1867 by 467 has no `pinStep`, then `pinStep: 108`
- **THEN** its top has 36 pins, then 18, the first and the last 34 from the corners in both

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
`boardDoor` SHALL draw plates 38 wide at `x`, from `top` to `bottom`, with an opening of `gap` (92 by default) centred on each y of `gaps`; without gaps it is closed. A plate shorter than 38 is refused. `boardSwitch` draws a circuit breaker: "Board switch".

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
`boardCard` SHALL draw a message: a card `height` high (100 by default) with two lines, or with a `text` in the code face, the card growing with the text. `returning: true` adds at its top right corner the sign of a message on its way back (`nack`), with a radius of 0.4 of `height`, and no colour; it is refused with a `state`.

#### Scenario: Message with a number
- **WHEN** a card has `text: "400"`, and another has none
- **THEN** the first draws the word and no line, is at least as wide as the word, and the second draws two lines and no word

#### Scenario: Empty text
- **WHEN** a card has `text: " "`
- **THEN** it throws `RangeError` naming `boardCard: text`

#### Scenario: On its way back
- **WHEN** a card 80 high has `returning: true`, then also `state: "failure"`
- **THEN** the first is white with the `nack` sign on a disc of radius 32, and the second is refused at `returning`

### Requirement: State of a board part
A pad, a card, a port and a filled cell of a stick SHALL take a `state`, one of the four of `color.state`: the body's fill is the state's and the part draws its sign, inside an empty pad and on a white disc at the top right corner of the others (a port's has a radius of a sixth of its height, and its opening turns white). A `boardTrace` with a `state` takes the colour alone, for the way to a pad that shows the sign. Nothing else on a part SHALL use one, but a switch and three symbols.

#### Scenario: Colour with its sign
- **WHEN** an empty pad, a pad with a text, a card, a port and a cell are drawn in each of the four states
- **THEN** each has the state's fill once and the paths of that state's sign

#### Scenario: A state that is only a movement
- **WHEN** a card has `state: "nack"`
- **THEN** it throws `RangeError` naming `boardCard: state` and the four states

#### Scenario: A port in a state
- **WHEN** a port 240 high has `state: "failure"`, then none
- **THEN** the first has a body `#E04848`, a white opening and its sign on a disc of radius 40; the second has a white body, an opening `brand.light.border` and no sign

### Requirement: State colours only on a state
A `color.state.*` value or a `brand.<theme>` state role SHALL appear in "V2 palette of every piece" only where it means a state: `checkBadge`'s disc, a `tail` check on a `sheet`, `stamp`'s face, `serverStack`'s failing light, the emotes `problem`, `refused` and `worked`, `renewalRing`'s inner band, an owned `licenceMark`, `eipIcon` and `nameTag`'s icon, `deadLetterChannel`'s icon, a `failure` or `failFast` `messageArrow`, "State of a board part" and "State words of a label".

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

## ADDED Requirements

### Requirement: Board switch
`boardSwitch` SHALL draw a circuit breaker: a contact at (`x`, `y`), the other `length` (360 by default, 120 to 360) to its right, and a bar; `length` scales them, not the outline. In `position` `open` (the default) the bar is up and `blocked`; in `test`, down and `transitional`; in `closed`, down and ink, or `healthy` with that `state`, refused elsewhere. A coloured bar has its sign, of radius 38 or more: at its end when up, centred over it, 14 clear, when down.

#### Scenario: The default switch
- **WHEN** a switch has only `x` and `y`
- **THEN** it draws the same nodes as before this change

#### Scenario: Closed and neutral
- **WHEN** a switch has `position: "closed"`
- **THEN** its bar is ink from contact to contact, both contacts are white and no sign is drawn

#### Scenario: Closed and healthy
- **WHEN** a switch at `[0, 0]` has `position: "closed"`, `state: "healthy"` and `length: 360`
- **THEN** its bar is `color.state.healthy`, both contacts are white, and the sign is a disc of radius 40 centred on `[180, -89]`

#### Scenario: Under test
- **WHEN** a switch has `position: "test"`
- **THEN** its bar is `color.state.transitional`, both contacts are white, and the `transitional` sign is centred over it

#### Scenario: A shorter switch
- **WHEN** a switch has `length: 120`, in each position
- **THEN** its outline is still 10 and its sign has a radius of 38, and `length: 119` is refused at `length`

#### Scenario: A state the switch cannot hold
- **WHEN** a switch has `position: "open"` and `state: "healthy"`, then `position: "test"` and the same, then `position: "closed"` and `state: "failure"`
- **THEN** each is refused at `state`

### Requirement: State words of a label
The state roles of `brand.<theme>` are `success`, `warning`, `blocked` and `failure`. The `tone` `blocked` or `failure` of a `boardLabel` SHALL take the text colour of that state (`brand.light`), never its fill, and draw no sign: the part of the same drawing that holds the state draws it.

#### Scenario: Words that name a state
- **WHEN** the palette test walks a `boardLabel` in each tone
- **THEN** `blocked` and `failure` take `brand.light.blocked` and `brand.light.failure`, the other two tones no state's colour, and none a value of `color.state`
