# Delta for circuit-motion

## ADDED Requirements

### Requirement: Lanes of the board
The module SHALL export `LANES`, the heights of three lanes one above the other: 92, 236 and 380. The middle one is `PLACE.flowY`, and the others are 144 above and below it.

#### Scenario: Three parts on the lanes
- **WHEN** a compact chip is drawn on each of `LANES`
- **THEN** the three bodies lie whole on the board, at least 40 apart

### Requirement: Compact chip
`CompactChip` SHALL draw an application with five pins above and five below its body, and its `name`, one line, in the middle, at 26 units in the sans face. With `kept`, one to three cells, the chip is wider and the name is above the cells: `null` is an empty cell, a text a white one with that number, one or two characters, in ink, 24 units, the mono face. Without cells it takes the states of `Application`, with the same sign and `event`; with them it stays neutral.

#### Scenario: A name alone, and with cells
- **WHEN** it is rendered without `kept`, then with `kept={["1", null, null]}`
- **THEN** it is 140 wide with no cell and the name's baseline 9 below its centre, then 176 wide with one white cell that holds `1`, two empty ones and the name's baseline 14 above its centre

#### Scenario: State of a compact chip
- **WHEN** it is rendered with `state="failure"` and `event`, then with `state="failure"` alone, then with `event` alone
- **THEN** its body is `err` with the name in `ink` and the ✕ sign at its top right corner; then its body is `body` with that sign; then it is drawn as at rest

#### Scenario: A chip with cells has no state
- **WHEN** a compact chip with `kept` is given a `state`
- **THEN** the types refuse it, and it is drawn as a part at rest

#### Scenario: Cells that do not fit
- **WHEN** `kept` has no cell or four, or a number that is empty or `123`
- **THEN** it throws a `RangeError` naming `kept` and the value

### Requirement: Expansion slot
`ExpansionSlot` (`x`, `name`) SHALL draw a channel that copies each message: an upright slot centred on `x` and the path, with one contact in, on its left edge on the path, and one contact out on its right edge on each of `LANES`. It never takes a state. Its name, a line or a list of lines, is on its left, under the path: right-aligned 15 from its body, the first baseline 136 below the path and the lines 28 apart.

#### Scenario: One contact in and three out
- **WHEN** it is rendered at x 286
- **THEN** its contact in is at (265, 236) and its contacts out are at x 307 and y 92, 236 and 380

#### Scenario: Name of the slot
- **WHEN** it is rendered at x 286 with a name of two lines
- **THEN** both end at x 250, with baselines 372 and 400

#### Scenario: No name on the slot
- **WHEN** it is rendered without `name`
- **THEN** it draws no text

### Requirement: Objects of a story
`RequestBubble`, `QuestionSheet`, `QuestionMark`, `CodeScreen`, `Folder`, `Lens` and `GoStamp` SHALL be flat. Words on paper are `ink` on `white`, and its bars `illustration.textBar`; a screen and a folder are `body`; names outside an object are `text`. The bubble, the sheet, the screen and the folder have an outline of 5 in `line` and are placed by their top left corner (the first three as a `Box`); the mark, the lens and the stamp by their centre. Only `GoStamp` has a state's colour.

#### Scenario: Objects at rest
- **WHEN** each object is rendered, the stamp aside
- **THEN** no colour it draws is a state's, and no `filter` or gradient appears

#### Scenario: The same outside the board
- **WHEN** each object is rendered outside `BoardShell`
- **THEN** every shape has its own fill, so none takes black from the page

#### Scenario: The approved drawing
- **WHEN** each object, in each state, is rendered
- **THEN** it equals its stored drawing

### Requirement: Request bubble
`RequestBubble` SHALL draw a white speech bubble with its tail at the bottom left, that goes from the box `read` to the box `asked` as `small` goes from 0 to 1. At 0 it holds `lines`, 34 units, and the name `who` under it. These fade out in the first quarter. In the last quarter a bar takes their place, and `whoLines` fade in under the bubble, centred, 29 apart. Names are 26 units in `text`.

#### Scenario: Read, then asked
- **WHEN** it is rendered with `small` 0, then 1
- **THEN** it fills `read` with the words of `lines` and `who` and no bar; then it fills `asked` with one bar, the words of `whoLines` and none of the others

#### Scenario: Half way
- **WHEN** it is rendered with `small` 0.5
- **THEN** its box is half way between the two and it holds no word and no bar

#### Scenario: Someone with no words
- **WHEN** it is rendered with `small` 1, `lines` and `whoLines` empty and `who` an empty text
- **THEN** it is the small bubble with its bar and no text

### Requirement: Question sheet
`QuestionSheet` SHALL draw a white sheet with its file `name` above it, 26 units in the mono face, and a row for each of `rows` (`question`, `settled`, `answer`), the first 40 below its top and the next 46 apart. `written` and `answered` count the rows written and answered from the top, and a fraction fades in the next one. An open row has a `QuestionMark` and its `question`; an answered one a check, `settled` and, at the right, its `answer`.

#### Scenario: A question and its answer
- **WHEN** a sheet of three rows is rendered with `written` 2 and `answered` 1
- **THEN** the first row has a check, its `settled` and its `answer`, and no mark; the second its mark and its `question`; the third is not drawn

#### Scenario: Nothing written
- **WHEN** it is rendered with `written` 0 and no `bars`
- **THEN** it is an empty sheet with its name

### Requirement: A row being answered
While the answer of a row fades in, its mark SHALL fade out and its check fade in with the answer; `settled` takes the place of `question` at once, at full opacity, as soon as the answer starts. A row that is not written is not drawn, whatever `answered` is.

#### Scenario: Half answered
- **WHEN** a sheet is rendered with `written` 2 and `answered` 0.5
- **THEN** in the first row the mark, the check and the `answer` are at half their opacity, `settled` is whole and `question` is not there

#### Scenario: Answered before it is written
- **WHEN** it is rendered with `written` 1 and `answered` 2
- **THEN** only the first row is drawn

### Requirement: Text before the questions
With `bars`, one width for each of `rows`, `QuestionSheet` SHALL draw a bar for the text a row has before its question is written. The bar fades out as the question fades in. A list of `bars` of another length throws a `RangeError` naming `bars` and its length.

#### Scenario: Before the questions
- **WHEN** it is rendered with three `bars` and `written` 1.5
- **THEN** the first bar is gone, the second is at half its opacity, as its row is, and the third is whole

#### Scenario: A bar too many
- **WHEN** a sheet of three rows is given four `bars`, or two
- **THEN** it throws a `RangeError` naming `bars` and the count

### Requirement: Code screen
`CodeScreen` SHALL draw a dark screen with its `name` above it and `lines` of its six lines of code, 0 by default, from the top, as bars in `line` whose widths follow the screen's; a fraction grows the next line from its left end. Its `children` are drawn on it, over the lines.

#### Scenario: Lines of code
- **WHEN** it is rendered with `lines` 2.5, then 6
- **THEN** it has two whole lines and a third at half its width, then six

#### Scenario: An empty screen
- **WHEN** it is rendered without `lines`, with a text as its child
- **THEN** it has no line, and the text is on it

### Requirement: Folder and lens
`Folder` SHALL draw a dark folder of 118 x 86 with the edge of a white sheet inside, and its `name`, when given, centred under it, 26 units. `Lens` SHALL draw a magnifier centred on its glass, in `text` with an edge in `ink`, so it reads over a white sheet and over the board; its glass is clear.

#### Scenario: A folder and its name
- **WHEN** a folder is rendered at (32, 213) with a name, then without
- **THEN** its body spans x 32 to 150 and y 213 to 299 with the name centred on x 91; then it has no text

#### Scenario: A lens over a sheet
- **WHEN** a lens is rendered
- **THEN** its glass has no fill, and each of its two strokes in `text` lies on a wider one in `ink`

### Requirement: GO stamp
`GoStamp` SHALL draw a round stamp in `ok` with an ink outline and its `word` in ink, turned 9 degrees to the left. It is green because it is the approval, and its word is its sign (ADR 0027), so an empty `word` is refused with a `RangeError`. `size` is its scale, from 0: 1 is the stamp on the board.

#### Scenario: The approval
- **WHEN** it is rendered with `size` 1 and the word `GO`
- **THEN** it is a disc of radius 41 in `ok` with `GO` in `ink`, and no other sign

#### Scenario: Before it lands
- **WHEN** it is rendered with `size` 0.5
- **THEN** it is the same drawing at half the scale, centred on the same point

#### Scenario: A stamp with no word
- **WHEN** its `word` is empty
- **THEN** it throws a `RangeError` naming `word`

### Requirement: Values an object refuses
An object SHALL throw a `RangeError` naming the prop and the value for a `small` outside 0 to 1, a `written` or an `answered` outside 0 to the number of rows, `lines` of a code screen outside 0 to 6, and a `size` below 0. A value that is not a finite number is refused too.

#### Scenario: Out of range
- **WHEN** `small` is -0.1 or 1.1, `written` or `answered` is -0.1 or 3.1 on three rows, `lines` is -0.1 or 6.1, `size` is -0.1, or any of them is `NaN` or `Infinity`
- **THEN** the object throws a `RangeError` that names the prop and the value

#### Scenario: At the limits
- **WHEN** `small` is 0 or 1, `written` and `answered` are 0 or 3 on three rows, `lines` is 0 or 6, and `size` is 0
- **THEN** the object is drawn

## MODIFIED Requirements

### Requirement: Sizes of the parts
The module SHALL export `PART`, the sizes of the parts in board units, measured on the centre line of the outline. A part is drawn at its size, or inside its range where a scene chooses; a compact chip is `narrow` without cells. `questionSheet` is the middle of the first row and the step between rows. The latches of a dead letter queue stand 2 from the stick and start 6 below its top. A switch is measured between the centres of its contacts, and a door when closed.

#### Scenario: Sizes of the sheet
- **WHEN** `PART` is read
- **THEN** it equals `{ message: { w: 38, h: 30 }, numbered: { w: 54, h: 38 }, caller: { w: 90, h: 68 }, application: { minW: 172, minH: 172, pin: 15 }, external: { w: 108, h: 96 }, queue: { minW: 204, maxW: 250, h: 76 }, latch: { w: 18, h: 84 }, memory: { minW: 112, maxW: 260, h: 68 }, wait: { w: 112, h: 84 }, switch: { length: 128, bar: 15, contact: 17, angle: 36 }, door: { length: 105, plate: 17, slide: 26, wideSlide: 34 }, compactChip: { w: 176, narrow: 140, h: 104, pin: 11 }, slot: { w: 42, h: 352 }, questionSheet: { top: 40, step: 46 }, codeScreen: { lines: 6 }, folder: { w: 118, h: 86 } }`

#### Scenario: Each part at its size
- **WHEN** each part is rendered, those with a range at both ends of it and a compact chip with and without cells
- **THEN** the shapes of its body span its `PART` size, centred on x, y: the plug with its contacts for a caller, the battery with its clips for a wait, the stick without its latches for a dead letter queue

#### Scenario: Each mechanism at its size
- **WHEN** a switch and a closed door are rendered
- **THEN** the contacts' centres are 128 apart with radius 17 and the bar is 15 thick; the two plates are 17 thick and 105 long together, round ends included

### Requirement: How a part is drawn
`Caller`, `Application`, `ExternalSystem`, `Queue`, `DeadLetterQueue`, `Memory`, `Wait`, `CompactChip` and `ExpansionSlot` SHALL have an outline of 4 units in `line`, a `body` fill, details in `line` and inner fills in `soft`. `Message`, `Switch` and `Door` have only the colours their own requirement gives. Every one is flat (no shadow, gradient or filter), the same outside `BoardShell`, and x, y is the centre of its body (the switch: the contact it turns on; the slot: its x, on the path).

#### Scenario: A part at rest
- **WHEN** every part and mechanism is rendered with no state
- **THEN** no colour it draws is a state's, and no `filter` or gradient appears

#### Scenario: The approved drawing
- **WHEN** the board and every part and mechanism, in each state, are rendered
- **THEN** each equals its stored drawing
