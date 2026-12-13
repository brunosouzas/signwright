# circuit-motion Specification

## Purpose
The Integration Circuit board as a motion module: the parts of a motherboard, the mechanisms on the trace, the objects of a story, the background, the trace weights, the camera and the timeline engine every circuit scene shares, so each video writes only its story.

## Requirements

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

### Requirement: Revealed path
`revealedPath(points, progress)` SHALL return the SVG path of the polyline's prefix from its first point through `progress` (0 to 1) of its length; progress above 1 counts as 1. It SHALL return an empty string when progress is 0 or less or not a number, or the polyline has fewer than two points.

#### Scenario: A quarter of an L-shaped path
- **WHEN** the points are (0,0), (10,0), (10,10) and progress is 0.25
- **THEN** the path is `M 0 0 L 5 0`

#### Scenario: Nothing to draw
- **WHEN** progress is 0 or NaN, or the polyline has one point
- **THEN** the path is empty

#### Scenario: Progress past the end
- **WHEN** progress is 1.5 on the L-shaped path
- **THEN** the path is the same as at progress 1 and ends at (10,10)

### Requirement: Point on a path
`pointOnPath(points, t)` SHALL return the point at `t` (clamped to 0 to 1; NaN counts as 0) of the polyline's length. With no points it returns (0,0); with one point, or a polyline of zero length, its first point.

#### Scenario: Middle by length
- **WHEN** the points are (0,0), (10,0), (10,10) and t is 0.75
- **THEN** the point is (10,5)

#### Scenario: Clamped and degenerate input
- **WHEN** t is -1, NaN or 2 on that path, or the polyline is a single point (3,4)
- **THEN** the point is (0,0), (0,0), (10,10), and (3,4)

### Requirement: Camera framing
`cameraFor(level, pattern?)` SHALL return `L1_CAMERA` (the whole board) for `l1`, and for `l3` the 608 x 342 rectangle from x 164 to 772, with y centred on the pattern and clamped to the board. For `l3`, no pattern, one this frame does not hold whole, or one with a value not finite throws a `RangeError`. `mixCamera(a, b, t)` eases from `a` to `b` (smoothstep, t clamped to 0 to 1, NaN as 0); `viewBoxOf(rect?)` writes a rectangle, or the whole board, as an SVG `viewBox`.

#### Scenario: Levels keep aspect and stay on the board
- **WHEN** `cameraFor` is called with `l1` and `l3` for a pattern of 340 x 260 centred at (462, 252)
- **THEN** `viewBoxOf` of `l1` is `0 0 960 540`, each rectangle's ratio is 16:9 within 0.001 and lies inside the board, and `l3` holds the whole pattern

#### Scenario: No edge part is cut
- **WHEN** the `l3` rectangle is compared with the bodies, outlines included, of a caller at `PLACE.callerX` and an external system at `PLACE.externalX`
- **THEN** neither body overlaps it

#### Scenario: A pattern that does not fit
- **WHEN** `cameraFor("l3")` is called with a pattern 343 high, one that starts at x 163, one whose height is `NaN`, and no pattern
- **THEN** each throws a `RangeError` naming the pattern

#### Scenario: Mixing
- **WHEN** `mixCamera(a, b, t)` is called with t 0, 0.5 and 1
- **THEN** it returns `a`, the midpoint of `a` and `b`, and `b`

#### Scenario: Mixing out of range
- **WHEN** `mixCamera(a, b, t)` is called with t -1, NaN and 2, or `viewBoxOf()` with no rectangle
- **THEN** it returns `a`, `a` and `b`, and `0 0 960 540`

### Requirement: Timeline moves and lit traces
`Builder` SHALL build a frame list: `move(points, speed, id?, reveal?)` moves the packet one frame per step of about `speed` units (at least 4 per segment) and lights `id` with the fraction of the current segment crossed (`segment`, default) or of the whole path's length (`path`; a zero-length path counts as 1). `light` never lowers a value. `speed` not finite or not above 0 throws a `RangeError`.

#### Scenario: Packet stays on the path and traces never dim
- **WHEN** a builder moves along a three-point path with a trace id, then along another path that crosses the same trace id again
- **THEN** every packet lies on its path, the trace's value never decreases from one frame to the next, and it is 1 after the first move

#### Scenario: Reveal by path
- **WHEN** a two-segment path of equal segments is moved with `reveal` `path`
- **THEN** the trace value is 0.5 on the frame the packet reaches the middle point

#### Scenario: Reveal by segment
- **WHEN** two equal segments are moved with the default `reveal`
- **THEN** the trace value is 1 on the frame the packet reaches the middle point

#### Scenario: Invalid move
- **WHEN** `move` is called with speed 0, or with one point and a trace id
- **THEN** the first throws a `RangeError` naming `speed`; the second adds no frame and leaves the trace unlit

#### Scenario: Short segment
- **WHEN** a segment shorter than `speed` is moved
- **THEN** it still takes 4 frames

### Requirement: Timeline frames and state
Each frame SHALL hold `beat` as given and copies of `camera`, `packet`, `extras`, `traces` and `live`; these and `frames` are public fields a scene may set or read. `hold(n, packet?)` adds n frames; `handle(exit)` hides the packet for 5 frames then shows it on `exit`; `mark` merges into `live`; `set` replaces `beat`; `animate(n, step)` merges `step(t)` into `live` on each of n frames, t from 1/n to 1, packet unchanged.

#### Scenario: Handling a call
- **WHEN** `handle(exit)` is called
- **THEN** 6 frames are added: 5 without a packet, then one with the packet on `exit`

#### Scenario: State is copied per frame
- **WHEN** a scene changes a field of `b.live` in place after frames were added
- **THEN** the earlier frames keep the live state they had

#### Scenario: Animate
- **WHEN** `animate(4, t => ({ lift: t }))` is called while the packet is at a point
- **THEN** 4 frames are added whose `live.lift` is 0.25, 0.5, 0.75 and 1, each with the packet at that point

#### Scenario: Zero frames
- **WHEN** `hold(0)` or `animate(0, step)` is called
- **THEN** no frame is added

### Requirement: Parallel packets
`moveAll(routes, speed)` SHALL move one packet per route at once, all arriving on the same frame; the first route's packet is `packet` and the others are `extras`, which are empty again after the move. Each route's trace lights as it is crossed. Routes of fewer than two points are left out; with none left it adds no frame. `speed` is checked as in `move`.

#### Scenario: Fan-out arrives together
- **WHEN** two routes of different lengths are moved together
- **THEN** on the last frame each packet is at the end of its route, and the frame after the move has no extras

#### Scenario: No routes
- **WHEN** `moveAll([], 10)` is called, or with one route of two points and one empty route
- **THEN** the first adds no frame and leaves `packet` unchanged; the second moves one packet and no extras

### Requirement: Camera moves in the timeline
`aim(level, n)` SHALL move the camera from where it is to `cameraFor(level, pattern)` (with `l1` or `l3`) over the next n frames the builder adds, whatever adds them, and keep it there; n not finite or below 0 throws a `RangeError`. The constructor takes the beat, traces, live state (both copied) and, for a scene that uses `l3`, the pattern box.

#### Scenario: Zoom while moving
- **WHEN** `aim("l3", 10)` is followed by a move of 20 frames
- **THEN** the camera reaches the L3 frame on the tenth of those frames and keeps it on the rest

#### Scenario: Aim with a bad frame count
- **WHEN** `aim("l3", NaN)` or `aim("l3", -1)` is called
- **THEN** it throws a `RangeError` naming `frames`

#### Scenario: A scene with no pattern
- **WHEN** a builder made without a pattern box is given `aim("l1", 0)` and then `aim("l3", 10)`
- **THEN** the first keeps the whole board and the second throws a `RangeError` naming the pattern

#### Scenario: Built twice from the same objects
- **WHEN** two builders start from the same traces and live objects and run the same moves
- **THEN** both give the same frames, and the starting objects are unchanged

#### Scenario: Aim over zero frames
- **WHEN** `aim("l1", 0)` is followed by one hold frame
- **THEN** that frame's camera is the L1 frame

### Requirement: A scene-free, Remotion-free module
No file of `src/brand/circuit/` SHALL import anything but `react`, `react/jsx-runtime`, the generated tokens or a file of the folder, and no file SHALL contain a scene's name (`CircuitBreaker`, `Circuit Breaker`, `Idempotent`, `HomeLoop`, `home loop`, `motherboard`, any case), in code or comments.

#### Scenario: Imports and names in the module
- **WHEN** every file in `src/brand/circuit/` is read
- **THEN** each import specifier is `react`, `react/jsx-runtime`, the generated tokens or a file of the folder, and no scene name above appears

#### Scenario: A forbidden import
- **GIVEN** the check run on a text that imports `remotion`, or one with a comment naming the Circuit Breaker
- **WHEN** the check reads it
- **THEN** it reports that file

### Requirement: Signature on the board
`BoardShell` SHALL sign its bottom left corner with the Signature of brunosouzas, the same shapes as `symbol`, all in `COLORS.text`, 28 units wide at (52, 498), with no square behind it. A Part of a mark is never drawn on the board, where a chip, a stick and a plug are neutral components.

#### Scenario: The corner holds the Signature
- **WHEN** `BoardShell` is rendered
- **THEN** one group at `translate(52, 498)` holds the shapes of `symbol({ x: 0, y: 0, surface: "dark", scale: 0.875 })`, all in `text`, with no square and no text node

#### Scenario: No other mark on the board
- **WHEN** the files of `src/brand/circuit/` are read
- **THEN** none imports or draws a Part or a product's mark

### Requirement: Board and standard places
The module SHALL export `BOARD` (960 x 540) and `PLACE`, the places every scene shares unless its story needs another: the path `flowY` 236, `callerX` 110, `externalX` 836, and the status line `statusX` 480, `statusY` 504. `BoardShell` (props `camera`, `ground`, `children`) draws the board in a `div` that fills its parent, with no margin, border or grid, and sets the mono face.

#### Scenario: Board and places
- **WHEN** `BOARD` and `PLACE` are read
- **THEN** they hold those values, and a caller at `callerX` and an external system at `externalX` lie whole on the board

#### Scenario: Shell framed by a camera
- **WHEN** `BoardShell` is rendered with an `l3` camera, and without one
- **THEN** its `svg` has that camera's `viewBox`, then `0 0 960 540`; its `div` has no padding, and no `pattern` element is drawn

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

### Requirement: Board background
`BoardShell` SHALL draw a mounting hole in each corner and, under everything else, the `ground`: two bundles of five etched lines in `copper`, `top` and `bottom` (its half-turn), both unless `ground.copper` names fewer, and the `capacitors` and `resistors` the scene places, in `fitting`. No state colour, text or movement is in it.

#### Scenario: Background by default
- **WHEN** `BoardShell` is rendered with no `ground`
- **THEN** it draws ten copper lines and four holes, no capacitor and no resistor, all in `copper` or `fitting`, before its children

#### Scenario: One bundle turned off
- **WHEN** it is rendered with `ground={{ copper: ["top"] }}`, then with `ground={{ copper: [] }}`
- **THEN** it draws the five lines that enter the top edge, then none

### Requirement: Groups of the background
A group SHALL be `{ x, y, count }`, with x, y the centre of its first item. Capacitors stand in one row to the right, 44 apart, two to six of them. Resistors stand in pairs, one 20 under the other, each pair 48 to the right of the last: two, four or six. Any other count throws a `RangeError` that names the group and the count.

#### Scenario: A scene's groups
- **WHEN** the ground has `capacitors: [{ x: 700, y: 60, count: 4 }]` and `resistors: [{ x: 700, y: 420, count: 4 }]`
- **THEN** it draws capacitors at x 700, 744, 788 and 832, and resistors at (700, 420), (700, 440), (748, 420) and (748, 440)

#### Scenario: A group out of range
- **WHEN** a capacitor group has a count of 1, 7 or 2.5, or a resistor group a count of 3
- **THEN** it throws a `RangeError` naming the group and the count

### Requirement: How a part is drawn
`Caller`, `Application`, `ExternalSystem`, `Queue`, `DeadLetterQueue`, `Memory`, `Wait`, `CompactChip` and `ExpansionSlot` SHALL have an outline of 4 units in `line`, a `body` fill, details in `line` and inner fills in `soft`. `Message`, `Switch` and `Door` have only the colours their own requirement gives. Every one is flat (no shadow, gradient or filter), the same outside `BoardShell`, and x, y is the centre of its body (the switch: the contact it turns on; the slot: its x, on the path).

#### Scenario: A part at rest
- **WHEN** every part and mechanism is rendered with no state
- **THEN** no colour it draws is a state's, and no `filter` or gradient appears

#### Scenario: The approved drawing
- **WHEN** the board and every part and mechanism, in each state, are rendered
- **THEN** each equals its stored drawing

### Requirement: Name of a part
A part's `name`, one line or a list of lines, SHALL be drawn at 26 units, bold, in the sans face and `text`, lines 28 apart: centred under a caller and an external system (first baseline 80 below the centre) and under a memory (70 below), centred above a queue (last baseline 58 above). A message, a wait, a switch and a door have no name.

#### Scenario: A name in two lines
- **WHEN** an external system at (836, 236) is rendered with `name={["Payment", "provider"]}`
- **THEN** it draws two lines at 26 units, centred on x 836, with baselines 316 and 344

#### Scenario: No name
- **WHEN** a part is rendered without `name`
- **THEN** it draws no name

### Requirement: Name beside or inside a part
A name to the right of a dead letter queue (23 past its latch) or in the middle of an application SHALL be centred on the part's height: one line has its baseline 9 below the centre, and each further line moves the first one 14 up.

#### Scenario: Names of the sticks
- **WHEN** a queue at (180, 176) and a dead letter queue at (194, 420), both 250 wide, are rendered with a name
- **THEN** the first is centred on x 180 with its baseline at 118; the second starts at x 362 with its baseline at 429

#### Scenario: Two lines inside an application
- **WHEN** an application centred at y 176 is rendered with a name of two lines
- **THEN** their baselines are 171 and 199

### Requirement: State of an application and a system
`Application` and `ExternalSystem` SHALL show the sign of their `state`, a white disc of radius 18 with an ink outline, centred on the body's top right corner. While `event` is true the body also takes the state's colour, with ink details, white inner fills, the same outline and, when the name is inside the body, the name in ink. `event` without a `state` changes nothing.

#### Scenario: The current event
- **WHEN** an external system is rendered with `state="failure"` and `event`
- **THEN** its body is `err`, its details are `ink`, its outline is `line`, its name under it is `text` and the ✕ sign is at its top right corner

#### Scenario: The event on an application
- **WHEN** an application is rendered with `event` and `state` `healthy`, then `failure`
- **THEN** its body is `ok`, then `err`, with its name in `ink` both times

#### Scenario: After the event
- **WHEN** an external system is rendered with `state="failure"` alone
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
`Message` SHALL draw a white card with ink lines, or, with its `number` (one to three characters, in ink, 24 units, the mono face), a numbered card. With `state="blocked"` the card is `blocked` for as long as it holds the state, with the ❚❚ sign; with `state="returning"` it stays white with the ↩ sign. Either sign is centred 6 right of and 7 above its top right corner, clear of the number. It takes no other state or colour.

#### Scenario: A message and a numbered one
- **WHEN** `Message` is rendered with no number, then with `number="42"`
- **THEN** it is a white card of 38 x 30 with two lines, then one of 54 x 38 with the text `42`

#### Scenario: Blocked and returning
- **WHEN** it is rendered with `state="blocked"`, then with `state="returning"`
- **THEN** the card is `blocked` with the ❚❚ sign, then white with the ↩ sign

#### Scenario: A number that does not fit
- **WHEN** its `number` is empty or `1234`
- **THEN** it throws a `RangeError` naming `number` and the value

### Requirement: Caller and external system
`Caller` SHALL draw a plug whose cable comes from the board's left edge, and never takes a state. `ExternalSystem` SHALL draw a network port whose cable runs to the board's right edge; it takes the states `healthy`, `transitional`, `blocked` and `failure`.

#### Scenario: Cables reach the edges
- **WHEN** a caller is at x 110 and an external system at x 836
- **THEN** the caller's cable starts at x 0 and the system's ends at x 960, both on the part's centre line

#### Scenario: Each state of a system
- **WHEN** an external system is rendered with each of its four states and `event`
- **THEN** its body is `ok`, `warn`, `blocked` and `err`, each with its own sign

### Requirement: Application
`Application` SHALL draw a chip of its `w` and `h`, 172 each by default, with pins on its four sides and a dot in its top left corner. Its name is in the middle, or at the top with `namePlace="top"` (first baseline 38 below its top edge), which leaves the surface free for a pattern. It takes the states `healthy` and `failure` with its name in the middle only: a chip with a pattern on it stays neutral.

#### Scenario: Pins on four sides
- **WHEN** an application of 172 x 172 and one of 440 x 372 are rendered
- **THEN** each has pins on its four sides, evenly spaced between its corners, the larger one with more of them

#### Scenario: Name at the top
- **WHEN** the larger one is rendered with `namePlace="top"`
- **THEN** its name is centred on the chip with its baseline 38 below the top edge

#### Scenario: A chip with a pattern has no state
- **WHEN** an application with `namePlace="top"` is given a `state`
- **THEN** the types refuse it, and it is drawn as a part at rest

### Requirement: Queue and dead letter queue
`Queue` SHALL draw a memory stick, 250 wide by default, with five cells: `messages` of them (0 by default), counted from the exit on its right, hold a white message; past five it stays full. `DeadLetterQueue` is the same stick between two latches, and each message it holds is `blocked` for as long as it is there, with one ❚❚ sign on the stick's top right corner. Neither body changes colour.

#### Scenario: Cells fill from the exit
- **WHEN** a queue is rendered with 2 messages, then with 7
- **THEN** its two rightmost cells are full and white, then all five

#### Scenario: A message held
- **WHEN** a dead letter queue is rendered with 0 messages, with 1 and with 7
- **THEN** it has two latches and no sign; then its rightmost cell is `blocked` and the stick has the ❚❚ sign; then all five cells are `blocked`, with one sign

### Requirement: Memory
`Memory` SHALL draw a small chip with the two or three `cells` given: `false` an empty cell, `true` a counted one in `line`, a text a white cell that keeps it, in ink, 22 units, the mono face. Its `w` is 112 by default with two cells and 260 with three; a cell is `(w - 36) / n - 8` wide and 38 high. A text that is empty, or wider than its cell (13.2 a character plus 3), throws a `RangeError`. Its body never changes colour.

#### Scenario: Counting and keeping
- **WHEN** a memory is rendered with `cells={[true, false]}`, then with `cells={["42", false, false]}`
- **THEN** it has one filled and one empty cell, then one white cell with the text `42` and two empty ones

#### Scenario: A text that does not fit
- **WHEN** it is rendered with `cells={["42", false, false]}` and `w={112}`, with `["12345", false, false]` at 260, and with an empty text
- **THEN** each throws a `RangeError` naming `cells` and the text, while `"42"` in two cells at 112 and `"1234"` in three at 260 are drawn

### Requirement: Wait
`Wait` SHALL draw the board's clock battery with two hands; the minute hand turns by `turn`, in whole turns from 0. It never takes a state and shows no digit.

#### Scenario: The hand turns
- **WHEN** a wait is rendered with `turn` 0, 0.25 and 1
- **THEN** its minute hand is rotated by 0, 90 and 360 degrees and nothing else changes

### Requirement: Switch
`Switch` SHALL draw two contacts on the trace and the bar between them, turning on the first. `closed`: the bar is `lit`, with no sign. `open`: the bar and the first contact are `blocked`, with ❚❚ at the bar's end. `test`: the bar is `warn`, with ◐ centred 36 above its middle. A bar with a state keeps an edge in `lit`, 24 wide. `lift`, 0 to 1, is how far it is up, 1 being 36 degrees; by default `open` is at 1 and the others at 0.

#### Scenario: The three states
- **WHEN** a switch is rendered `closed`, `open` and `test`
- **THEN** its bar is `lit` at 0 degrees with no sign, `blocked` at -36 degrees with ❚❚, and `warn` at 0 degrees with ◐; the last two have the `lit` edge

#### Scenario: Half way up
- **WHEN** an `open` switch is rendered with `lift` 0.5
- **THEN** its bar is at -18 degrees and its sign follows the bar's end

### Requirement: Door
`Door` SHALL draw two plates across the trace in `line` that meet on it when closed and slide apart along themselves: `open`, 0 to 1, moves each by 26 units at 1, or 34 with `wide`, for a numbered message on a vertical trace. `trace` (`horizontal`, the default, or `vertical`) turns it. It is always neutral: the colour is on the message it stops.

#### Scenario: Closed and open
- **WHEN** a door is rendered with `open` 0, then 1
- **THEN** its plates meet on the trace, then leave a gap of 49 units, at least 10 more than a message 38 across

#### Scenario: A numbered message on a vertical trace
- **WHEN** it is rendered with `trace="vertical"`, `wide` and `open` 1
- **THEN** its plates lie across a vertical trace and leave a gap of 65 units, at least 10 more than 54

### Requirement: Values a part refuses
A part SHALL throw a `RangeError` naming the prop and the value for an application `w` or `h` below 172, a queue `w` outside 204 to 250, a memory `w` outside 112 to 260, `cells` that are not two or three, `messages` that are not a whole number from 0, a `turn` below 0, and an `open` or `lift` outside 0 to 1. A value that is not a finite number is refused too.

#### Scenario: Out of range
- **WHEN** an application `w` is 171, a queue `w` 203 or 251, a memory `w` 111 or 261, `cells` has one or four items, `messages` is -1 or 1.5, `turn` is -0.1, `open` or `lift` is -0.1 or 1.1, or any of the numbers is `NaN` or `Infinity`
- **THEN** the part throws a `RangeError` that names the prop and the value

#### Scenario: At the limits
- **WHEN** an application is 172 x 172, a queue `w` is 204 or 250, a memory `w` is 112 or 260, `messages` and `turn` are 0, and `open` and `lift` are 0 or 1
- **THEN** the part is drawn

### Requirement: Status line
`StatusLine` (`text`; `color`, `COLORS.text` by default) SHALL draw one line centred on `PLACE.statusX`, with its baseline at `PLACE.statusY`, at 30 units, bold, in the mono face. An empty text draws nothing.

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
