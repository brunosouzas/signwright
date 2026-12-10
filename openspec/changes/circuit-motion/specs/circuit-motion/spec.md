## Purpose

The Integration Circuit board as a motion module: palette, trace weights, layout, camera, traces, chrome and the timeline engine every circuit scene shares, so each video writes only its story and its own pieces.

## ADDED Requirements

### Requirement: Board palette and frame rate
The module SHALL export `COLORS`, every value read from the tokens (`traceIdle` is `surface.dark.grid`, `caller` and `ingress` are `color.state.caller`, `application` is `brand.dark.tenavuAccent`, `pattern` and `brand` are `illustration.accent`, `system` is `brand.dark.stackledgerAccent`, `messaging` is `brand.dark.warning`, `ok` is `color.state.healthy`, `err` is `color.state.failure`, `blocked` is `color.state.blocked`), and `FPS` 30.

#### Scenario: Colours come from the tokens
- **WHEN** `COLORS` is read
- **THEN** each role above equals its token's value, and no file of `src/brand/circuit/` holds a colour literal

#### Scenario: Frame rate
- **WHEN** `FPS` is read
- **THEN** it is 30

### Requirement: Trace weights
The module SHALL export `STROKE` with `idle`, `ingress`, `flow` and `branch`, equal to the tokens `circuit.trace.*` (1.75, 2.5, 4.5 and 2.5 board units). No other width for a trace is written in the module.

#### Scenario: Weights from the tokens
- **WHEN** `STROKE` is read
- **THEN** it equals `tokens.circuit.trace`: idle 1.75, ingress 2.5, flow 4.5, branch 2.5

### Requirement: Revealed path
`revealedPath(points, progress)` SHALL return the SVG path of the polyline's prefix from its first point through `progress` (0 to 1) of its length; progress above 1 counts as 1. It SHALL return an empty string when progress is 0 or less, or the polyline has fewer than two points.

#### Scenario: Half of an L-shaped path
- **WHEN** the points are (0,0), (10,0), (10,10) and progress is 0.5
- **THEN** the path is `M 0 0 L 10 0`

#### Scenario: Nothing to draw
- **WHEN** progress is 0, or the polyline has one point
- **THEN** the path is empty

#### Scenario: Progress past the end
- **WHEN** progress is 1.5 on the L-shaped path
- **THEN** the path ends at (10,10), the same as at progress 1

### Requirement: Point on a path
`pointOnPath(points, t)` SHALL return the point at `t` (clamped to 0 to 1) of the polyline's length. With no points it returns (0,0); with one point, or a polyline of zero length, its first point.

#### Scenario: Middle by length
- **WHEN** the points are (0,0), (10,0), (10,10) and t is 0.75
- **THEN** the point is (10,5)

#### Scenario: Clamped and degenerate input
- **WHEN** t is -1 or 2 on that path, or the polyline is a single point (3,4)
- **THEN** the point is (0,0), (10,10), and (3,4)

### Requirement: Trace by role
The `Trace` component SHALL draw the idle track of its points at `STROKE.idle` in `traceIdle`, then the revealed prefix at the width of its role (`ingress`, `flow` or `branch`) with round caps. The lit colour is `caller` for `ingress` and `ice` otherwise, unless a colour is given; `idle={false}` leaves out the track.

#### Scenario: A flow trace half lit
- **WHEN** a `flow` trace is drawn with progress 0.5
- **THEN** it has an idle path at width 1.75 and a lit path at width 4.5 in `ice` ending half way

#### Scenario: Not lit yet
- **WHEN** an `ingress` trace is drawn with progress 0
- **THEN** only the idle path is drawn

#### Scenario: Colour and track overridden
- **WHEN** a `flow` trace is drawn with a colour and `idle={false}`
- **THEN** only the lit path is drawn, at width 4.5 in that colour

### Requirement: Board layers
`boardLayers(showMessaging)` SHALL place Ingress, Application and Systems side by side on the 960 x 500 board, with the status band at y 418. Without messaging the three layers are 358 units tall and `messaging` is null; with it they are 250 and Messaging spans 888 units under them.

#### Scenario: Without messaging
- **WHEN** `boardLayers(false)` is called
- **THEN** the three layers are 358 tall, `messaging` is null and `statusY` is 418

#### Scenario: With messaging
- **WHEN** `boardLayers(true)` is called
- **THEN** the three layers are 250 tall and Messaging starts 14 units below them, 888 wide and 96 tall

### Requirement: Application row and piece sizes
`appRow(app, before, after, size)` SHALL place `before` and `after` small cards of one size (`PIECE.appSmall`, or `appSmallCompact`) and one pattern between them, with equal gaps at both ends and between pieces; the pattern height is `PIECE.patternH`, `patternHTall` or `patternHCompact`. `edgeCard` centres a `PIECE.edge` card in its column on the flow line.

#### Scenario: Equal gaps
- **WHEN** one card before and one after are placed in the application frame of `boardLayers(false)`
- **THEN** the gap before the first card, between the pieces and after the last card is the same, and both cards have the flow line at their vertical centre

#### Scenario: Pattern sizes
- **WHEN** the row is placed with `standard`, `tall` and `compact`
- **THEN** the pattern heights are 160, 220 and 64

#### Scenario: Edge card
- **WHEN** `edgeCard` places a card in the Ingress layer on a flow line
- **THEN** the card is 96 x 44, centred in the layer and on the line

### Requirement: Camera framing
`cameraFor(level, app, pattern)` SHALL return the whole board for `l1`, a frame around the application for `l2` and around the pattern for `l3`, each with the board's aspect and inside the board. `mixCamera(a, b, t)` eases from `a` to `b` (smoothstep); `viewBoxOf` writes a rectangle as an SVG `viewBox`.

#### Scenario: Levels keep aspect and stay on the board
- **WHEN** `cameraFor` is called with `l1`, `l2` and `l3` for the application and pattern of an `appRow`
- **THEN** `l1` is `0 0 960 500`, and each rectangle has the ratio 960:500 and lies inside the board

#### Scenario: Mixing
- **WHEN** `mixCamera(a, b, t)` is called with t 0, 0.5 and 1
- **THEN** it returns `a`, the midpoint of `a` and `b`, and `b`

### Requirement: Board chrome and legend
The module SHALL export `BoardShell` (the board with its grid and screws, framed by a camera), `Zone` (a title and an optional subtitle), `LayerZones`, `Pad` and `StatusAndLegend`. `baseLegend(omit)` lists the legend items in order (the `ingress` line, the `flow` bar, the layer squares, the `message` dot, `success`) without the labels in `omit`.

#### Scenario: Legend starts with the trace weights
- **WHEN** `baseLegend()` is read
- **THEN** its first two items are the `ingress` line and the `flow` bar, and the legend draws them at `STROKE.ingress` and `STROKE.flow`

#### Scenario: Omitted items
- **WHEN** `baseLegend(["pattern", "messaging"])` is read
- **THEN** neither label is in the list and the others keep their order

### Requirement: Timeline moves and lit traces
`Builder` SHALL build a frame list: `move(points, speed, id?, reveal?)` moves the packet along the points, one frame per step of about `speed` units (at least 4 per segment), and lights trace `id` as it is crossed; `light` never lowers a trace's value. Each frame holds the beat, camera, packet, parallel packets, traces and live state.

#### Scenario: Packet stays on the path and traces never dim
- **WHEN** a builder moves along a three-point path with a trace id, then along another path that crosses the same trace id again
- **THEN** every packet lies on its path, the trace's value never decreases from one frame to the next, and it is 1 after the first move

#### Scenario: Short segment
- **WHEN** a segment shorter than `speed` is moved
- **THEN** it still takes 4 frames

### Requirement: Timeline holds, handling and state
`Builder` SHALL add these frames: `hold(n, packet?)` adds n frames; `handle(exit)` hides the packet for 5 frames then shows it on the exit pad; `mark(partial)` merges into the live state and `set(beat)` replaces the beat for the frames that follow; `animate(n, step)` merges `step(t)` into the live state on each of n frames, t from 1/n to 1.

#### Scenario: Handling a call
- **WHEN** `handle(exit)` is called
- **THEN** 6 frames are added: 5 without a packet, then one with the packet on `exit`

#### Scenario: State is copied per frame
- **WHEN** `mark` changes the live state after frames were added
- **THEN** the earlier frames keep the live state they had

#### Scenario: Animate
- **WHEN** `animate(4, t => ({ lift: t }))` is called
- **THEN** 4 frames are added whose `live.lift` is 0.25, 0.5, 0.75 and 1

### Requirement: Parallel packets
`moveAll(routes, speed)` SHALL move one packet per route at once, all arriving on the same frame; the first route's packet is `packet` and the others are `extras`, which are empty again after the move. Each route's trace lights as it is crossed.

#### Scenario: Fan-out arrives together
- **WHEN** two routes of different lengths are moved together
- **THEN** on the last frame each packet is at the end of its route, and the frame after the move has no extras

### Requirement: Camera moves in the timeline
`aim(level, n)` SHALL move the camera from where it is to `cameraFor(level, app, pattern)` over the next n frames the builder adds, whatever adds them, and keep it there.

#### Scenario: Zoom while moving
- **WHEN** `aim("l3", 10)` is followed by a move of 20 frames
- **THEN** the camera reaches the L3 frame on the tenth of those frames and keeps it on the rest

#### Scenario: Zero frames
- **WHEN** `aim("l1", 0)` is followed by one hold frame
- **THEN** that frame's camera is the L1 frame

### Requirement: A scene-free, Remotion-free module
No file of `src/brand/circuit/` SHALL import `remotion`, `@remotion/*`, `src/brand/fonts.ts` or a module outside `src/brand/circuit/` other than React and the generated tokens, and none names a scene (Circuit Breaker, Idempotent Receiver, home).

#### Scenario: Imports of the module
- **WHEN** the import specifiers of every file in `src/brand/circuit/` are read
- **THEN** each is `react`, `react/jsx-runtime`, the generated tokens or a file of the folder
