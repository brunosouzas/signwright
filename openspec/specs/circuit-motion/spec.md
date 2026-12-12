# circuit-motion Specification

## Purpose
The Integration Circuit board as a motion module: palette, trace weights, layout, camera, traces, chrome and the timeline engine every circuit scene shares, so each video writes only its story and its own pieces.

## Requirements

### Requirement: Board palette and frame rate
The module SHALL export `COLORS` with exactly these keys, every value a token: `board`, `cardIdle`, `cardActive`, `border`, `zoneBorder`, `chipBorder`, `chipBg`, `text`, `muted`, `traceIdle`, `lit`, `ok`, `warn`, `blocked`, `err`, `screw`, `pageBoard`, `ink`, `grid`; and `FPS`, equal to `tokens.motion.fps` (30).

#### Scenario: Colours come from the tokens
- **WHEN** `COLORS` is read
- **THEN** it has exactly those keys; `traceIdle` is `surface.dark.grid`, `lit` is `surface.dark.text`, `screw` is `brand.dark.border`, `ok` is `color.state.healthy`, `warn` is `color.state.transitional`, `blocked` is `color.state.blocked`, `err` is `color.state.failure`; and no file of `src/brand/circuit/` holds a colour literal

#### Scenario: Colour only for a state
- **WHEN** the values of `COLORS` are compared with the tokens
- **THEN** only `ok`, `warn`, `blocked` and `err` hold a `color.state` value, and no key holds a product accent or a `brand.dark` state role

#### Scenario: Frame rate
- **WHEN** `FPS` is read
- **THEN** it is 30, the value of `tokens.motion.fps`

### Requirement: Trace weights
The module SHALL export `STROKE` with `idle`, `ingress`, `flow` and `branch`, equal to the tokens `circuit.trace.*` (1.75, 2.5, 4.5 and 2.5 board units). No file of the module writes a trace width as a number; `Trace` and the legend read `STROKE`.

#### Scenario: Weights from the tokens
- **WHEN** `STROKE` is read
- **THEN** it equals `tokens.circuit.trace`: idle 1.75, ingress 2.5, flow 4.5, branch 2.5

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

### Requirement: Trace by role
The `Trace` component SHALL draw the idle track of its points at `STROKE.idle` in `traceIdle`, then the revealed prefix at the width of its role (`ingress`, `flow` or `branch`), round caps and joins, `fill="none"`. The lit colour is `lit` for every role, unless `color` is given; `idle={false}` leaves out the track.

#### Scenario: A flow trace half lit
- **WHEN** a `flow` trace is drawn with progress 0.5
- **THEN** it has an idle path at width 1.75 and a lit path at width 4.5 in `lit` ending half way, both with `fill="none"`

#### Scenario: Ingress is lit in ink
- **WHEN** an `ingress` trace is drawn with progress 1
- **THEN** its lit path is at `STROKE.ingress` in `lit`, the colour of a `flow` trace

#### Scenario: Not lit yet
- **WHEN** an `ingress` trace is drawn with progress 0
- **THEN** only the idle path is drawn

#### Scenario: Colour and track overridden
- **WHEN** a `flow` trace is drawn with a colour and `idle={false}`
- **THEN** only the lit path is drawn, at width 4.5 in that colour

### Requirement: Board layers
The module SHALL export `BOARD` (960 x 500) and `boardLayers(showMessaging)`, which places Ingress, Application and Systems side by side, with the status band at y 418. Without messaging the three layers are 358 units tall and `messaging` is null; with it they are 250 and Messaging spans 888 units under them.

#### Scenario: Without messaging
- **WHEN** `boardLayers(false)` is called
- **THEN** the three layers are 358 tall, `messaging` is null and `statusY` is 418

#### Scenario: With messaging
- **WHEN** `boardLayers(true)` is called
- **THEN** the three layers are 250 tall and Messaging starts 14 units below them, 888 wide and 96 tall

### Requirement: Application frame and messaging cards
`appFrame(layer)` SHALL return the inner frame of the one application in the Application layer: 12 units in from each side, 28 from the top and 10 from the bottom. `messagingCards(msg, count)` places `count` cards of `PIECE.msg` (200 x 36) inside a 16-unit inset of the layer, with equal gaps at both ends and between cards, and throws a `RangeError` when `count` is below 1 or the cards do not fit.

#### Scenario: One application
- **WHEN** `appFrame` is called with the Application layer of `boardLayers(false)`
- **THEN** the frame is x 180, y 72, 600 wide and 320 tall

#### Scenario: Messaging cards
- **WHEN** `messagingCards` places 3 cards in the Messaging layer of `boardLayers(true)`
- **THEN** each card is 200 x 36 and, inside the 16-unit inset, the gaps before, between and after the cards are each 64

#### Scenario: Out of range
- **WHEN** `messagingCards` is called with 0 cards, or with 5 cards in that layer
- **THEN** each throws a `RangeError` naming the input

### Requirement: Application row and piece sizes
`appRow(app, before, after, size)` SHALL place `before` and `after` small cards (`PIECE.appSmall`, or `appSmallCompact`) and one pattern between them, with equal gaps at both ends and between pieces, while the pattern is at least 120 wide; the pattern is never narrower than 120. Its height is `PIECE.patternH`, `patternHTall` or `patternHCompact`. `edgeCard` centres a `PIECE.edge` card in its column on the flow line.

#### Scenario: Equal gaps
- **WHEN** one card before and one after are placed in the application frame of `boardLayers(false)`
- **THEN** the gap before the first card, between the pieces and after the last card is the same, and both cards have the flow line at their vertical centre

#### Scenario: Too many cards
- **WHEN** four cards before and three after are placed in that frame
- **THEN** the pattern is 120 wide (the row is wider than the frame; the board must not ask for it)

#### Scenario: Pattern sizes
- **WHEN** the row is placed with `standard`, `tall` and `compact`
- **THEN** the pattern heights are 160, 220 and 64

#### Scenario: Edge card
- **WHEN** `edgeCard` places a card in the Ingress layer on a flow line
- **THEN** the card is 96 x 44, centred in the layer and on the line

### Requirement: Camera framing
`cameraFor(level, app, pattern)` SHALL return `L1_CAMERA` (the whole board) for `l1`; for `l2` x 150 and width 660, for `l3` x 156 and width 640, with the board's aspect and y centred on the application (`l2`) or pattern (`l3`), clamped to the board. `mixCamera(a, b, t)` eases from `a` to `b` (smoothstep, t clamped to 0 to 1, NaN as 0); `viewBoxOf(rect?)` writes a rectangle, or the whole board, as an SVG `viewBox`.

#### Scenario: Levels keep aspect and stay on the board
- **WHEN** `cameraFor` is called with `l1`, `l2` and `l3` for the application and pattern of an `appRow`
- **THEN** `viewBoxOf` of `l1` is `0 0 960 500`, and each rectangle's ratio is 1.92 within 0.001 and lies inside the board

#### Scenario: Mixing
- **WHEN** `mixCamera(a, b, t)` is called with t 0, 0.5 and 1
- **THEN** it returns `a`, the midpoint of `a` and `b`, and `b`

#### Scenario: Mixing out of range
- **WHEN** `mixCamera(a, b, t)` is called with t -1, NaN and 2, or `viewBoxOf()` with no rectangle
- **THEN** it returns `a`, `a` and `b`, and `0 0 960 500`

### Requirement: Board chrome and legend
The module SHALL export `BoardShell` (props `gridId`, `camera`, `padding`, default `3.5%`: the board with grid and screws in a `div` filling its parent), `Zone` (title, optional subtitle), `LayerZones`, `Pad` and `StatusAndLegend`. `Pad` takes `tone`: `idle`, `lit`, `ok`, `warn` or `err`. `baseLegend(omit)` lists the `ingress` line, the `flow` bar, the `message` dot and `success`, without the labels in `omit`. A layer has no colour, so it has no legend item.

#### Scenario: Legend starts with the trace weights
- **WHEN** `baseLegend()` is read and `StatusAndLegend` is rendered with it
- **THEN** its first two items are the `ingress` line and the `flow` bar, drawn at `STROKE.ingress` and `STROKE.flow`

#### Scenario: Colours of the legend and the mark
- **WHEN** `StatusAndLegend` is rendered with `baseLegend()`
- **THEN** the `ingress` line, the `flow` bar and the `message` dot are in `lit`, only the `success` square holds a `color.state` value, and the corner's mark is in `text`

#### Scenario: A lit pad
- **WHEN** `Pad` is rendered with `tone="lit"`
- **THEN** its stroke is `lit`

#### Scenario: Omitted items
- **WHEN** `baseLegend(["message"])` is read
- **THEN** it lists `ingress`, `flow` and `success`, in that order

#### Scenario: Shell framed by a camera
- **WHEN** `BoardShell` is rendered with the `l3` camera and no padding
- **THEN** its `svg` has that camera's `viewBox` and its `div` has padding `3.5%`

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
`aim(level, n)` SHALL move the camera from where it is to `cameraFor(level, app, pattern)` (with `l1`, `l2` or `l3`) over the next n frames the builder adds, whatever adds them, and keep it there; n not finite or below 0 throws a `RangeError`. The constructor takes the beat, traces, live state (both copied), application frame and pattern box.

#### Scenario: Zoom while moving
- **WHEN** `aim("l3", 10)` is followed by a move of 20 frames
- **THEN** the camera reaches the L3 frame on the tenth of those frames and keeps it on the rest

#### Scenario: Aim with a bad frame count
- **WHEN** `aim("l3", NaN)` or `aim("l3", -1)` is called
- **THEN** it throws a `RangeError` naming `frames`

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
`StatusAndLegend` SHALL sign its bottom right corner with the Signature of brunosouzas, the same shapes as `symbol`, all in `COLORS.text`, 28 units wide at (892, 458), with no square behind it. A Part is never drawn on the board, where a chip, a stick and a plug are neutral components.

#### Scenario: The corner holds the Signature
- **WHEN** `StatusAndLegend` is rendered
- **THEN** its last group is at `translate(892, 458)` and holds the shapes of `symbol({ x: 0, y: 0, surface: "dark", scale: 0.875 })`, all in `text`, with no square and no text node

#### Scenario: No other mark on the board
- **WHEN** the files of `src/brand/circuit/` are read
- **THEN** none imports or draws a Part or a product's mark
