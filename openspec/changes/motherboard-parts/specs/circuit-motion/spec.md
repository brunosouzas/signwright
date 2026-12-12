## MODIFIED Requirements

### Requirement: Board palette and frame rate
The module SHALL export `COLORS` with exactly these keys, every value a token: `board`, `body`, `line`, `soft`, `text`, `muted`, `traceIdle`, `lit`, `copper`, `fitting`, `white`, `ink`, `ok`, `warn`, `blocked`, `err`; and `FPS`, equal to `tokens.motion.fps` (30).

#### Scenario: Colours come from the tokens
- **WHEN** `COLORS` is read
- **THEN** it has exactly those keys; `board`, `body`, `line`, `soft` and `text` are `surface.dark` `background`, `panel`, `muted`, `grid` and `text`; `muted` is `surface.dark.muted`, `traceIdle` is `surface.dark.grid`, `lit` is `surface.dark.text`; `copper` and `fitting` are `circuit.board.*`; `white` and `ink` are `color.white` and `color.ink`; `ok`, `warn`, `blocked` and `err` are `color.state` `healthy`, `transitional`, `blocked` and `failure`; and no file of `src/brand/circuit/` holds a colour literal

#### Scenario: Colour only for a state
- **WHEN** the values of `COLORS` are compared with the tokens
- **THEN** only `ok`, `warn`, `blocked` and `err` hold a `color.state` value, and no key holds a product accent or a `brand.dark` state role

#### Scenario: Frame rate
- **WHEN** `FPS` is read
- **THEN** it is 30, the value of `tokens.motion.fps`

### Requirement: Trace weights
The module SHALL export `STROKE` with `idle`, `flow` and `branch`, equal to the tokens `circuit.trace.*` (4, 7 and 4 board units). No file of the module writes a trace width as a number; `Trace` reads `STROKE`.

#### Scenario: Weights from the tokens
- **WHEN** `STROKE` is read
- **THEN** it equals `tokens.circuit.trace`: idle 4, flow 7, branch 4

#### Scenario: No hand-written trace width
- **WHEN** the source of `Trace.tsx` is read
- **THEN** every `strokeWidth` it sets is a `STROKE` value

### Requirement: Camera framing
`cameraFor(level, app, pattern)` SHALL return `L1_CAMERA` (the whole board) for `l1`, and for `l2` and `l3` the rectangle of the board's aspect, centred on the application (`l2`) or the pattern (`l3`), that holds its box plus 24 units on each side: never narrower than 640, never larger than the board, clamped to it. `mixCamera(a, b, t)` eases from `a` to `b` (smoothstep, t clamped to 0 to 1, NaN as 0); `viewBoxOf(rect?)` writes a rectangle, or the whole board, as an SVG `viewBox`.

#### Scenario: Levels keep aspect and stay on the board
- **WHEN** `cameraFor` is called with `l1`, `l2` and `l3` for an application of 440 x 372 centred at (462, 250) and a pattern of 128 x 150 on it
- **THEN** `viewBoxOf` of `l1` is `0 0 960 540`; each rectangle's ratio is 16:9 within 0.001 and lies inside the board; `l2` holds the application plus 24 units on each side; `l3` is 640 wide

#### Scenario: A box larger than the board
- **WHEN** `cameraFor("l2")` is called with an application of 900 x 520
- **THEN** it returns the whole board

#### Scenario: Mixing
- **WHEN** `mixCamera(a, b, t)` is called with t 0, 0.5 and 1
- **THEN** it returns `a`, the midpoint of `a` and `b`, and `b`

#### Scenario: Mixing out of range
- **WHEN** `mixCamera(a, b, t)` is called with t -1, NaN and 2, or `viewBoxOf()` with no rectangle
- **THEN** it returns `a`, `a` and `b`, and `0 0 960 540`

### Requirement: Signature on the board
`BoardShell` SHALL sign its bottom left corner with the Signature of brunosouzas, the same shapes as `symbol`, all in `COLORS.text`, 28 units wide at (52, 498), with no square behind it. A Part of a mark is never drawn on the board, where a chip, a stick and a plug are neutral components.

#### Scenario: The corner holds the Signature
- **WHEN** `BoardShell` is rendered
- **THEN** one group at `translate(52, 498)` holds the shapes of `symbol({ x: 0, y: 0, surface: "dark", scale: 0.875 })`, all in `text`, with no square and no text node

#### Scenario: No other mark on the board
- **WHEN** the files of `src/brand/circuit/` are read
- **THEN** none imports or draws a Part or a product's mark

## ADDED Requirements

### Requirement: Board and standard places
The module SHALL export `BOARD` (960 x 540), `PART`, the size of each part, and `PLACE`, where a scene puts them unless its story needs another place: `flowY` 236, `callerX` 110, `externalX` 836, `statusX` 480, `statusY` 504. `BoardShell` (props `camera`, `ground`, `children`) draws the board in a `div` that fills its parent, with no margin, border or grid, and sets the mono face.

#### Scenario: Board and places
- **WHEN** `BOARD` and `PLACE` are read
- **THEN** they hold those values, and a caller at `callerX` and an external system at `externalX` lie whole on the board

#### Scenario: Shell framed by a camera
- **WHEN** `BoardShell` is rendered with an `l3` camera, and without one
- **THEN** its `svg` has that camera's `viewBox`, then `0 0 960 540`; its `div` has no padding, and no `pattern` element is drawn

### Requirement: Board background
`BoardShell` SHALL draw a mounting hole in each corner and, under everything else, the `ground`: two bundles of etched copper in `copper`, `top` and `bottom` (its half-turn), both unless `ground.copper` names fewer; and the `capacitors` and `resistors` the scene places, each a group `{ x, y, count }` of two to six in `fitting`. A count outside two to six, or not whole, throws a `RangeError`.

#### Scenario: Background by default
- **WHEN** `BoardShell` is rendered with no `ground`
- **THEN** it draws ten copper lines and four holes, no capacitor and no resistor, all in `copper` or `fitting`, before its children

#### Scenario: A scene's groups
- **WHEN** it is rendered with `ground={{ copper: ["top"], capacitors: [{ x: 700, y: 60, count: 4 }], resistors: [{ x: 700, y: 420, count: 2 }] }}`
- **THEN** it draws five copper lines, four capacitors and two resistors

#### Scenario: A group out of range
- **WHEN** a group has a count of 1, 7 or 2.5
- **THEN** it throws a `RangeError` naming the group and the count

### Requirement: How a part is drawn
Every part SHALL be flat, with an outline of 4 units in `line`, a `body` fill, details in `line` and inner fills in `soft`; x and y are the centre of its body (the switch: the contact it turns on). Its `name`, one line or a list of lines, is drawn at 26 units, bold, in the sans face and `text`, where the part puts it. No part draws a shadow, a gradient or a filter.

#### Scenario: A part at rest
- **WHEN** every part is rendered with no state
- **THEN** each colour it draws is `body`, `line`, `soft`, `text`, `muted`, `white`, `ink`, `lit` or `board`, never a state's, and no `filter`, gradient or `opacity` appears

#### Scenario: A name in two lines
- **WHEN** an external system is rendered with `name={["Payment", "provider"]}`
- **THEN** it draws two lines of text at 26 units, the second under the first, both centred on the part

### Requirement: State of a part
A part that takes a `state` SHALL show its sign, a white disc of radius 18 with an ink outline, centred on the body's top right corner. While `event` is true its body takes the state's colour, with ink details, white inner fills and the same outline. `event` without a `state` changes nothing.

#### Scenario: The current event
- **WHEN** an external system is rendered with `state="failure"` and `event`
- **THEN** its body is `err`, its details are `ink`, its outline is `line` and the ✕ sign is at its top right corner

#### Scenario: After the event
- **WHEN** it is rendered with `state="failure"` alone
- **THEN** its body is `body` and the ✕ sign is still there

#### Scenario: An event with no state
- **WHEN** it is rendered with `event` alone
- **THEN** it is drawn as a part at rest

### Requirement: Signs of the board
The module SHALL export `StateSign` (`kind`, `x`, `y`), which draws the five signs of `stateSign` (`healthy`, `transitional`, `blocked`, `failure`, `nack`) at radius 18, with the same shapes.

#### Scenario: Same signs as the pieces
- **WHEN** each `StateSign` is compared with `stateSign` of the same kind at radius 18
- **THEN** the shapes, widths and colours are equal

### Requirement: Message
`Message` SHALL draw a white card with ink lines, 38 x 30, or 54 x 38 with its `number` in the mono face. With `state="blocked"` the card is `blocked` with the ❚❚ sign; with `state="returning"` it stays white with the ↩ sign. It takes no other state or colour.

#### Scenario: A message and a numbered one
- **WHEN** `Message` is rendered with no number, then with `number="42"`
- **THEN** it is a white card of 38 x 30 with two lines, then one of 54 x 38 with the text `42`

#### Scenario: Blocked and returning
- **WHEN** it is rendered with `state="blocked"`, then with `state="returning"`
- **THEN** the card is `blocked` with the ❚❚ sign, then white with the ↩ sign

### Requirement: Caller and external system
`Caller` SHALL draw a plug of 90 x 68 whose cable comes from the board's left edge, and never takes a state. `ExternalSystem` SHALL draw a network port of 108 x 96 whose cable runs to the board's right edge; it takes the states `healthy`, `transitional`, `blocked` and `failure`. Each draws its name under its body.

#### Scenario: Cables reach the edges
- **WHEN** a caller is at x 110 and an external system at x 836
- **THEN** the caller's cable starts at x 0 and the system's ends at x 960, both on the part's centre line

#### Scenario: Each state of a system
- **WHEN** an external system is rendered with each of its four states and `event`
- **THEN** its body is `ok`, `warn`, `blocked` and `err`, each with its own sign

### Requirement: Application
`Application` SHALL draw a chip of its `w` and `h`, from 172 x 172 up, with pins 15 units long on its four sides and a dot in its top left corner. Its name is in the middle, or at the top with `namePlace="top"`, which leaves the surface free for what happens on it. It takes the states `healthy` and `failure`.

#### Scenario: Pins on four sides
- **WHEN** an application of 172 x 172 and one of 440 x 372 are rendered
- **THEN** each has pins on its four sides, evenly spaced between its corners, the larger one with more of them

#### Scenario: Name at the top
- **WHEN** the larger one is rendered with `namePlace="top"`
- **THEN** its name is centred in the first 50 units of the chip

### Requirement: Queue and dead letter queue
`Queue` SHALL draw a memory stick, `w` 204 to 250 and 76 high, with five cells: the first `messages` of them, counted from the exit (right), hold a white message; past five it stays full. Its body never changes colour. `DeadLetterQueue` is the same stick between two latches, 20 units wider on each side; while it holds a message it has the ❚❚ sign and, with `event`, the last message to arrive is `blocked`.

#### Scenario: Cells fill from the exit
- **WHEN** a queue is rendered with 2 messages, then with 7
- **THEN** its two rightmost cells are full, then all five

#### Scenario: A message held
- **WHEN** a dead letter queue is rendered with 0 messages, with 1 and `event`, and with 1 alone
- **THEN** it has two latches and no sign; then its rightmost cell is `blocked` with the ❚❚ sign; then that cell is white and the sign stays

### Requirement: Memory
`Memory` SHALL draw a small chip, `w` 112 to 260 and 68 high, with the two or three `cells` given: `false` an empty cell, `true` a counted one in `line`, a text a white cell that keeps it, in ink and the mono face. Its body never changes colour.

#### Scenario: Counting and keeping
- **WHEN** a memory is rendered with `cells={[true, false]}`, then with `cells={["42", false, false]}`
- **THEN** it has one filled and one empty cell, then one white cell with the text `42` and two empty ones

### Requirement: Wait
`Wait` SHALL draw the board's clock battery, 112 x 84, with two hands; the minute hand turns by `turn`, in whole turns from 0. It never takes a state and shows no digit.

#### Scenario: The hand turns
- **WHEN** a wait is rendered with `turn` 0, 0.25 and 1
- **THEN** its minute hand is rotated by 0, 90 and 360 degrees and nothing else changes

### Requirement: Switch
`Switch` SHALL draw two contacts 128 units apart on the trace and the bar between them, 15 thick, turning on the first. `closed` is neutral: the bar is `lit`. `open` has the bar and the first contact in `blocked` and the ❚❚ sign at the bar's end; `test` has the bar in `warn` and the ◐ sign above its middle. `lift`, 0 to 1, is how far the bar is up, 1 being 36 degrees; without it, `open` is at 1 and the others at 0.

#### Scenario: The three states
- **WHEN** a switch is rendered `closed`, `open` and `test`
- **THEN** its bar is `lit` at 0 degrees with no sign, `blocked` at -36 degrees with ❚❚, and `warn` at 0 degrees with ◐

#### Scenario: Half way up
- **WHEN** an `open` switch is rendered with `lift` 0.5
- **THEN** its bar is at -18 degrees and its sign follows the bar's end

### Requirement: Door
`Door` SHALL draw two plates across the trace in `line`, 17 thick and 105 long together when closed, that slide apart along themselves: `open`, 0 to 1, moves each by 26 units at 1, or 34 with `wide`, for a numbered message on a vertical trace. `trace` (`horizontal`, the default, or `vertical`) turns it. It is always neutral: the colour is on the message it stops.

#### Scenario: Closed and open
- **WHEN** a door is rendered with `open` 0, then 1
- **THEN** its plates meet on the trace, then leave a gap of 49 units, at least 10 more than a message 38 across

#### Scenario: A numbered message on a vertical trace
- **WHEN** it is rendered with `trace="vertical"`, `wide` and `open` 1
- **THEN** its plates lie across a vertical trace and leave a gap of 65 units, at least 10 more than 54

### Requirement: Part sizes and refusals
A part SHALL throw a `RangeError` naming the prop and the value for an application narrower or lower than 172, a queue `w` outside 204 to 250, a memory `w` outside 112 to 260, `cells` that are not two or three, `messages` that are not a whole number from 0, a `turn` below 0, and an `open` or `lift` outside 0 to 1. A value that is not a number is refused too.

#### Scenario: Out of range
- **WHEN** each of those props is given a value just outside its range, or `NaN`
- **THEN** the part throws a `RangeError` that names the prop and the value

#### Scenario: At the limits
- **WHEN** each is given the first and the last value of its range
- **THEN** the part is drawn

### Requirement: Status line
`StatusLine` (`text`, `color`, `text` by default) SHALL draw one line at (`PLACE.statusX`, `PLACE.statusY`), centred, 30 units high, bold, in the mono face. An empty text draws nothing.

#### Scenario: A status
- **WHEN** it is rendered with `text="FAIL FAST"` and `color={COLORS.blocked}`, then with an empty text
- **THEN** it draws that text once at (480, 504) in `blocked`, then nothing

### Requirement: Trace with two roles
The `Trace` component SHALL draw the idle track of its points at `STROKE.idle` in `traceIdle`, then the revealed prefix at the width of its role (`flow`, the message's path, or `branch`, a side trip), round caps and joins, `fill="none"`. The lit colour is `lit` for every role, unless `color` is given; `idle={false}` leaves out the track.

#### Scenario: A flow trace half lit
- **WHEN** a `flow` trace is drawn with progress 0.5
- **THEN** it has an idle path at width 4 and a lit path at width 7 in `lit` ending half way, both with `fill="none"`

#### Scenario: A side trip
- **WHEN** a `branch` trace is drawn with progress 1
- **THEN** its lit path is at `STROKE.branch` in `lit`, thinner than a `flow` trace

#### Scenario: Not lit yet
- **WHEN** a `branch` trace is drawn with progress 0
- **THEN** only the idle path is drawn

#### Scenario: Colour and track overridden
- **WHEN** a `flow` trace is drawn with a colour and `idle={false}`
- **THEN** only the lit path is drawn, at width 7 in that colour

### Requirement: Trace back to idle
`Builder.clear(...ids)` SHALL put each of those traces back to 0 from the next frame on, for the trace beyond an open switch or a closed door. The other traces and the frames already added keep their values, and a later move lights the trace again.

#### Scenario: The trace beyond an open switch
- **WHEN** two traces are lit by moves, one is cleared and a frame is held
- **THEN** that frame has the cleared trace at 0 and the other at 1, and the earlier frames are unchanged

#### Scenario: Lit again
- **WHEN** the packet moves along the cleared trace again
- **THEN** its value rises from 0 to 1

## REMOVED Requirements

### Requirement: Trace by role
**Reason**: the `ingress` role leaves; the caller's plug says who calls.
**Migration**: `Trace with two roles`: draw the caller's trace as `flow`.

### Requirement: Board layers
**Reason**: the parts say what each thing is, and the board has no zones (ADR 0018, settled by this change).
**Migration**: `PLACE` gives the standard places.

### Requirement: Application frame and messaging cards
**Reason**: an application is a chip of its own size and a queue is a memory stick.
**Migration**: `Application`, `Queue` and `PART`.

### Requirement: Application row and piece sizes
**Reason**: the cards it placed are gone; what happens inside the application is on the chip's surface.
**Migration**: `PART` and `PLACE`.

### Requirement: Board chrome and legend
**Reason**: the grid, the zones, the pads, the band and the legend leave.
**Migration**: `BoardShell` draws the new background; `StatusLine` keeps the words of the band.
