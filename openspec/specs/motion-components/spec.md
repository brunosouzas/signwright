# motion-components Specification

## Purpose
Provides the reusable animation pieces of the visual language (blocks, pills, arrows, travelling tokens, call results, countdowns) so every scene moves and looks the same, with all values taken from the design tokens.

## Requirements

### Requirement: Self-drawing arrow
An arrow SHALL be invisible before its draw frame (set by the scene's timeline), draw its path from start to end over `motion.drawArrow` frames, and show its arrowhead only once fully drawn. It then stays drawn until the end of the composition.

#### Scenario: Before the draw frame
- **WHEN** the frame is one before the arrow's draw frame
- **THEN** no part of the arrow is drawn

#### Scenario: Half way
- **WHEN** the frame is the draw frame plus half of `motion.drawArrow`
- **THEN** about half of the path is drawn and the arrowhead is not shown

#### Scenario: Fully drawn
- **WHEN** the frame is the draw frame plus `motion.drawArrow` or later
- **THEN** the whole path and its arrowhead are drawn

### Requirement: Travelling token
Each time a transition fires, a token SHALL travel along its arrow from the path's start to its end over `motion.travel` frames, and SHALL be shown only during that trip.

#### Scenario: Token position over a trip
- **WHEN** a transition fires at frame F
- **THEN** at frame F the token is at the path's start, at F plus half of `motion.travel` it is at the path's midpoint by length, and from F plus `motion.travel` it is no longer shown

#### Scenario: Transition fires twice
- **WHEN** a transition fires at frames F1 and F2, more than `motion.travel` frames apart
- **THEN** one token travels in each trip and none is shown between them

### Requirement: Focus on the active state
Focus SHALL give each state block an opacity factor and a scale factor, multiplied with its pop-in animation. From the first phase's start, the latest started phase's state is in focus (opacity 1, scale `motion.focusScale`); until the outro frame the others get `motion.dimOpacity`. Focus moves with a `motion.focus` spring. Before the first phase both factors are 1 for every block; from the outro on every opacity factor is 1 and the state in focus keeps its scale.

#### Scenario: Focus changes to the next state
- **WHEN** a new phase starts on another state
- **THEN** within 30 frames the new state is within 0.01 of full opacity and of `motion.focusScale`, and the previous one is within 0.01 of `motion.dimOpacity`

#### Scenario: Between two phases
- **WHEN** the frame falls after one phase's end and before the next phase's start
- **THEN** the state of the phase that ended stays in focus

#### Scenario: Intro and outro
- **WHEN** the frame is before the first phase's start, or at or after the outro frame
- **THEN** every block's opacity factor is 1; in the intro every scale factor is 1, and in the outro the last state in focus keeps `motion.focusScale` and the others are at 1

#### Scenario: Pop-in during the intro
- **WHEN** the test fixture timeline (`test/fixtures/state-timeline.ts`) is at frame 10
- **THEN** the CLOSED block is mid pop-in (opacity and scale come from its pop-in, since both focus factors are 1) and the HALF_OPEN block, whose pop-in starts at 22, is not visible

### Requirement: State block contents at a frame
A state block SHALL show one slot per call its scene allows. While a phase of its state runs, and after it until the state's next phase starts, the slots hold that phase's results that have happened, in order, and the rest are `empty`. When the state's next phase starts, the slots restart empty. Before the state's first phase, every slot is `empty` and a countdown is empty.

#### Scenario: OPEN between its two phases
- **WHEN** the test fixture timeline (`test/fixtures/state-timeline.ts`) is at frame 620 (end of the second OPEN phase)
- **THEN** the OPEN block shows 2 `blocked` and 2 `empty` slots, and its countdown is empty

#### Scenario: Results persist, then reset
- **WHEN** the test fixture timeline (`test/fixtures/state-timeline.ts`) is at frame 400 and then at frame 840
- **THEN** at 400 the CLOSED block still shows the 8 results of its first phase; at 840 it shows 1 `ok` and 7 `empty`

#### Scenario: Before the state's first phase
- **WHEN** the test fixture timeline (`test/fixtures/state-timeline.ts`) is at frame 100
- **THEN** the OPEN block shows 4 `empty` slots and an empty countdown, and the HALF_OPEN block 3 `empty` slots

### Requirement: Call results and countdown
A call-result square SHALL show one of four kinds: `ok` (white fill, ink check mark), `fail` (failure colour, white cross), `blocked` (ink fill, white dash) and `empty` (dashed outline, no fill). A countdown ring SHALL be full at its phase's `from` frame and empty at its `to` frame (phase ranges are inclusive), decreasing linearly between them.

#### Scenario: Blocked call inside the OPEN block
- **WHEN** a `blocked` result is shown inside a block filled with `color.state.blocked`
- **THEN** the square is filled with `color.ink`, not with the block's colour

#### Scenario: Countdown at the phase boundaries
- **WHEN** the frame is the phase's `from`, its midpoint, and its `to`
- **THEN** the ring is full, half full, and empty

### Requirement: Exchange queue and tagged container shapes
Reusable exchange, queue and tagged-container shapes SHALL use generated tokens for colours, type, outlines, radii and motion, with no visible hard offset shadow (the `shadow` tokens are 0, ADR 0009). The exchange SHALL be a white elongated hexagon; the queue a white rounded rectangle with two inset end rails; the container white with a `color.white` pill tab, as the `taggedContainer` piece. Contents and placement SHALL be supplied by the scene, not hard-coded broker names or topology.

#### Scenario: Generic shapes match the diagram language
- **GIVEN** shapes with scene-supplied text and bounds
- **WHEN** their settled appearance is inspected
- **THEN** they have ink outlines and a shadow offset of 0, the exchange's six vertices, queue's two end rails and container's white tab; they contain no hard-coded Anypoint or order labels and use existing token values only

#### Scenario: Shapes before appearance
- **GIVEN** each shape's pop-in frame
- **WHEN** the preceding frame and the pop-in frame are evaluated
- **THEN** it is invisible before appearance and uses the existing token-driven pop spring on appearance, without replacing its opacity with scene focus

### Requirement: Persistent and routed tokens
A reusable token SHALL support scene-supplied stationary points and path travel over `motion.travel` frames, with the existing token's appearance and an optional scene-supplied fill. Travel SHALL be by path length, with no token drawn before departure or after handoff to its destination. Multiple copies and return paths SHALL use the same primitive; the scene SHALL own their identities, counts, split, ACK and NACK rules.

#### Scenario: Stationary path and return placement
- **GIVEN** a stationary token and a routed token departing at F along either a forward or return path
- **WHEN** F−1, F, F+11 and F+22 are evaluated with current `motion.travel` 22
- **THEN** the stationary token stays at its supplied point, the routed one is absent before F, at the path start at F, halfway by length at F+11, and absent at F+22 for an atomic scene-owned destination handoff

#### Scenario: Token path cannot yield a point
- **GIVEN** path evaluation returns no point
- **WHEN** a routed token is placed
- **THEN** no token is drawn and the renderer does not dereference a null point

### Requirement: Cast timing helpers
`src/brand/cast-motion.ts` SHALL export the pure helpers of design §7: `emotePop` (Remotion `spring` with `cast.emotePop`), `leave`, `blinking`, `breathe`, `squashAfter` and `hop`, with the formulas, defaults and input checks given there. The spring's values SHALL come from the tokens, so the no-colour-literal and token rules of the components apply to the file.

#### Scenario: Emote pop
- **WHEN** `emotePop` is read at `at − 1`, `at`, `at + 7` and `at + 30` at 30 fps
- **THEN** it gives 0, 0, 1.2371 (to four decimals, its peak) and a value within 0.001 of 1

#### Scenario: Leave
- **WHEN** `leave(f, 100)` is read at 99, 105, 110 and 200
- **THEN** it gives 1, 0.875, 0 and 0

#### Scenario: Squash after a landing
- **WHEN** `squashAfter(f, 62, 0.1)` is read at 61, 62 and 69
- **THEN** it gives 1, 1.1 and 0.9632 (to four decimals)

#### Scenario: Helper inputs checked
- **WHEN** `hop` gets `len: 0`, `leave` gets `len: -1`, `emotePop` gets `fps: 0` or `frame: NaN`, or `blinking` gets `starts: [1, Infinity]`
- **THEN** each throws a `RangeError` naming `len`, `len`, `fps`, `frame` and `starts[1]`

#### Scenario: Hop and blink bounds
- **WHEN** `hop(f, 246, 60)` is read at 245, 253 and 261, and `blinking` with starts `[18]` at 17, 18, 21 and 22
- **THEN** the hop gives 0, 60 and 0, and the blink false, true, true and false

### Requirement: Stage ring radii
`src/brand/motion.ts` SHALL export `stageRingRadii(width, height, values = tokens.scene)` (`values`: `ringRadius`, `ringStep`, `ringReach`): the radii from `ringRadius` in steps of `ringStep` while below max(`width`, `height`) × `ringReach`, ascending, none when the first is not. All five inputs are positive finite numbers and a call gives at most 1000 radii; else a `RangeError` names the first problem in that order (`values.ringStep` for too many).

#### Scenario: 16:9 stage
- **GIVEN** the repository's tokens
- **WHEN** `stageRingRadii(1920, 1080)` is called
- **THEN** it returns 65 radii, 100, 134, … 2276

#### Scenario: 4:5 stage
- **GIVEN** the repository's tokens
- **WHEN** `stageRingRadii(1080, 1350)` is called
- **THEN** it returns 45 radii, 100, 134, … 1596

#### Scenario: Given values
- **GIVEN** `values` `{ ringRadius: 10, ringStep: 5, ringReach: 1 }`
- **WHEN** `stageRingRadii(20, 10, values)` is called, then with `ringRadius` 20
- **THEN** the first returns `[10, 15]` (20 is not below the reach) and the second returns `[]`

#### Scenario: Frame smaller than the first ring
- **GIVEN** the repository's tokens
- **WHEN** `stageRingRadii(50, 50)` is called
- **THEN** it returns `[]`

#### Scenario: Bad sizes and values
- **GIVEN** `stageRingRadii` with `width` 0, −1, `NaN` or `Infinity`, then `height` 0, then `values` with `ringStep` 0, `ringRadius` −1 or `ringReach` `NaN`
- **WHEN** each is called
- **THEN** each throws a `RangeError` naming `width`, `height`, `values.ringStep`, `values.ringRadius` or `values.ringReach`

#### Scenario: First problem named
- **GIVEN** `stageRingRadii(0, 0, { ringRadius: 10, ringStep: 0, ringReach: 1 })`
- **WHEN** it is called
- **THEN** it throws a `RangeError` naming `width`

#### Scenario: Ring limit
- **GIVEN** `values` `{ ringRadius: 1, ringStep: 1, ringReach: 1 }`
- **WHEN** `stageRingRadii(1001, 10, values)` and `stageRingRadii(1002, 10, values)` are called
- **THEN** the first returns 1000 radii, 1 to 1000, and the second throws a `RangeError` naming `values.ringStep`

### Requirement: Dashed motion path
A `MotionPath` component SHALL draw a scene-supplied SVG path at a scene-supplied opacity, with no fill, stroked `scene.pathColor` at `scene.pathWidth`, dashed `scene.pathDash` / `scene.pathGap` with round caps, in composition pixels, reading no frame itself. A pure helper SHALL give the opacity from a frame, a fade-in range and an optional fade-out range, rising and falling linearly; at opacity 0 nothing is drawn.

#### Scenario: Fade in and out
- **GIVEN** fade-in [90, 100] and fade-out [220, 230]
- **WHEN** the helper is read at 89, 90, 95, 100, 219, 225 and 230
- **THEN** it gives 0, 0, 0.5, 1, 1, 0.5 and 0, and the component draws nothing at 89 and 230

#### Scenario: No fade-out
- **GIVEN** fade-in [600, 610] and no fade-out
- **WHEN** the helper is read at 610 and 779
- **THEN** both give 1

#### Scenario: Drawn from the tokens
- **GIVEN** the component's drawing data for a path at opacity 1
- **WHEN** it is read
- **THEN** stroke, width and dash equal `scene.pathColor`, `scene.pathWidth` and `scene.pathDash scene.pathGap`, line caps are round, fill is none, and the source file holds no colour literal

#### Scenario: Bad ranges
- **GIVEN** a fade-in [100, 90], a fade-out [230, 220], a fade-out starting before the fade-in ends, or a non-finite frame
- **WHEN** the helper is called
- **THEN** each throws a `RangeError` naming `fadeIn`, `fadeOut`, `fadeOut` or `frame`

### Requirement: Failure-rate bar
A `FailureRateBar` component SHALL draw, from `rate`, `threshold`, `width` and `height` and reading no frame: a white track with an `outline.small` ink outline and round ends; a `color.state.failure` fill from the left, `min(width, max(height, rate × width))` wide with round ends when `rate` is above 0, nothing at 0; and an ink threshold tick at `threshold × width`, reaching `0.5 × height` beyond the track on both sides, drawn over the fill.

#### Scenario: Fill and tick
- **GIVEN** `rate` 0.2, `threshold` 0.8, `width` 290 and `height` 16
- **WHEN** its shapes are computed
- **THEN** the track is 290x16 with radius 8, the fill is 58 wide with radius 8 in `color.state.failure`, and the tick is at x 232 from y −8 to 24

#### Scenario: Small and empty rates
- **GIVEN** `rate` 0.01 and then `rate` 0, with `width` 290 and `height` 16
- **WHEN** the shapes are computed
- **THEN** the first fill is 16 wide (not 2.9), and the second has no fill shape

#### Scenario: Narrow track
- **GIVEN** `rate` 0.5, `threshold` 0.8, `width` 10 and `height` 16
- **WHEN** the shapes are computed
- **THEN** the fill is 10 wide, as wide as the track and never wider, with radius 8

#### Scenario: Full rate
- **GIVEN** `rate` 1 and `threshold` 0.8
- **WHEN** the shapes are computed
- **THEN** the fill is as wide as the track and the tick is the last shape, drawn over it

#### Scenario: Drawn from the tokens
- **GIVEN** the component's source files
- **WHEN** the colour-literal test scans them
- **THEN** it reports nothing, and every colour and outline comes from `color.*` and `outline.*`

### Requirement: Failure-rate bar input
The failure-rate bar SHALL throw a `RangeError` naming the prop for a `rate` outside [0, 1] or not finite, a `threshold` outside the open interval (0, 1) or not finite, and a `width` or `height` that is not finite or not above 0.

#### Scenario: Bad props
- **GIVEN** separate calls with `rate` −0.1, `rate` 1.01, `rate` NaN, `threshold` 0, `threshold` 1, `threshold` NaN, `width` 0, `width` NaN and `height` Infinity
- **WHEN** the shapes are computed
- **THEN** each throws a `RangeError` naming `rate`, `rate`, `rate`, `threshold`, `threshold`, `threshold`, `width`, `width` and `height`

#### Scenario: Boundary props accepted
- **GIVEN** `rate` 0 and `rate` 1 with `threshold` 0.5
- **WHEN** the shapes are computed
- **THEN** neither throws

### Requirement: Token radius
`PositionedToken` and its style helper SHALL accept an optional `radius`, a finite number above 0, defaulting to 17; the drawn token's radius SHALL equal it. Every existing caller that passes no `radius` SHALL draw exactly as before. A `radius` that is not finite or not above 0 SHALL throw a `RangeError` naming `radius`.

#### Scenario: Default unchanged
- **GIVEN** a token style computed without `radius`
- **WHEN** it is read
- **THEN** its radius is 17 and every other field equals the 0.12.0 style written out in the test

#### Scenario: Smaller token
- **GIVEN** `radius` 10
- **WHEN** the style is computed
- **THEN** its radius is 10, with the same fill, stroke and stroke width as the default

#### Scenario: Bad radius
- **GIVEN** `radius` 0, −1 or NaN
- **WHEN** the style is computed
- **THEN** each throws a `RangeError` naming `radius`

### Requirement: Component values come from the tokens
Every colour, and every value a token group defines (outlines, shadows, radii, fonts, motion timings), SHALL come from the generated TypeScript tokens. Files under `src/brand/` SHALL contain no colour literal (`#` with three or six hex digits, `rgb(`, `hsl(`); `transparent` and `none` are allowed. The component constants stay in code; choreography frames belong to the timeline the caller supplies.

#### Scenario: Colour literal in a component
- **WHEN** a component file contains `#FF8A3D`, or another contains `rgb(255, 138, 61)`
- **THEN** the component test fails and names each file and line

#### Scenario: Real sources are clean
- **WHEN** the test scans the repository's `src/brand/`
- **THEN** it reports no colour literal, and no file reads a top-level state colour (`color.healthy` … `color.failFast`) instead of `color.state.*`

#### Scenario: Flow shapes drawn from the tokens
- **WHEN** the drawing data of the exchange, queue and tagged container shapes is read
- **THEN** each outline is the built `color.ink` and each shadow the built `shadow.block`, which is 0

#### Scenario: Component source reads the tokens
- **WHEN** the test reads `src/brand/components.tsx` and `src/brand/flow-components.tsx`
- **THEN** `InkBlock` reads `outline.block`, `radius.block` and `shadow.block`; `Pill` and `ContainerTab` read `outline.small`, `radius.pill` and `shadow.pill`; `CallSquare` reads `outline.small`, `radius.small` and `shadow.small`; `Tokens` reads `outline.small` and `shadow.small`; `Arrow` reads `outline.arrow`; `Countdown` reads `outline.small`; and no `strokeWidth`, `border`, `borderRadius` or `boxShadow` starts with a number

### Requirement: Rings read the scene tokens
The `Rings` component SHALL draw, over a `color.panel` rect, one circle per `stageRingRadii(width, height)` radius, centred on `cx`, `cy`, with no fill, stroked `color.ring` at `scene.ringWidth`. The circles' opacity SHALL be `fadeIn(frame, fade)`: 0 up to the range's first frame, then linear to 1 at its second; the rect does not fade. The component SHALL keep no ring constant of its own. For 16:9 and 4:5 frames it SHALL draw the rings of 0.11.0.

#### Scenario: Rings of 0.11.0 kept
- **GIVEN** `test/fixtures/scene-rings-0.11.0.json`, written before any change from the 0.11.0 constants (first radius 100, step 34, reach 1.2) for the 16:9 and 4:5 frames of two 0.11.0 scenes
- **WHEN** `stageRingRadii` is called with each entry's width and height
- **THEN** it returns the pinned radii, and `scene.ringWidth` equals the pinned stroke width 2.5

#### Scenario: No ring constant in the component
- **GIVEN** `src/brand/components.tsx` after the change
- **WHEN** the test reads it
- **THEN** it declares none of `RING_FIRST_RADIUS`, `RING_STEP`, `RING_STROKE`, `RING_REACH`, and the `Rings` component calls `stageRingRadii` and reads `scene.ringWidth`

#### Scenario: Rings drawn over the panel and faded in
- **WHEN** the test reads the `Rings` component in `src/brand/components.tsx`, and `fadeIn` over the range 0 to 20 at frames -1, 0, 10, 20 and 25
- **THEN** a rect of the frame's size filled `color.panel` comes before a group with no fill, stroked `color.ring` at `scene.ringWidth`, with the opacity `fadeIn(frame, fade)` of the current frame, holding one circle per radius at `cx`, `cy`; and `fadeIn` gives 0, 0, 0.5, 1 and 1

### Requirement: Caption at a frame
`captionAt(frame, phases)` SHALL return no caption before the first phase starts, and from then on the state of the latest phase that has started. Its opacity SHALL rise linearly from 0 at that phase's start to 1 `motion.fade` frames after it, and stay 1.

#### Scenario: Caption follows the active state
- **WHEN** it is read at the middle frame and the `to` frame of each phase of the test fixture timeline (`test/fixtures/state-timeline.ts`)
- **THEN** it gives that phase's state at opacity 1

#### Scenario: Caption fades in
- **WHEN** it is read at the start of the first two phases of that timeline (frames 40 and 245), and a quarter, half and all of `motion.fade` after each
- **THEN** it gives that phase's state at opacity 0, 0.25, 0.5 and 1

#### Scenario: Caption outside phases
- **WHEN** it is read at frames 0, 39, 220, 380 and 950 of that timeline, whose first phase starts at 40
- **THEN** 0 and 39 give no caption, and 220, 380 and 950 give `closed`, `open` and `closed` at opacity 1

### Requirement: Pill pop-in frame
`pillAt(timeline, transition)` SHALL give the frame `pillDelay` frames after the transition's arrow starts drawing, which is `arrowLead` frames before the transition first fires.

#### Scenario: Pill after its arrow
- **WHEN** `arrowDrawAt` and `pillAt` are read for `toOpen`, `toHalf`, `halfToOpen` and `halfToClosed` of the test fixture timeline (`arrowLead` 18, `pillDelay` 8)
- **THEN** the arrows start at 197, 362, 497 and 772, and the pills at 205, 370, 505 and 780

#### Scenario: Transition that fires twice
- **GIVEN** that timeline, where `toHalf` fires at 380 and 630
- **WHEN** `pillAt` is read for `toHalf`
- **THEN** it gives 370, from the first fire only

### Requirement: Motion fonts
The motion components' font module, `src/brand/fonts.ts`, SHALL load IBM Plex Sans and IBM Plex Mono, each at 400 and 700, through `@remotion/google-fonts` and compose each loaded family with its token stack (`font.sans`, `font.mono`). The name `@remotion/google-fonts` gives each family SHALL be the first family of the token stack, so the words of a piece or of the circuit board draw in the loaded face with no mapping. Tests and scripts never import the font module.

#### Scenario: IBM Plex families loaded
- **WHEN** the test reads `src/brand/fonts.ts`
- **THEN** its only `@remotion/google-fonts` imports are `IBMPlexSans` and `IBMPlexMono`, each with weights 400 and 700, and it exports a sans and a mono family that end with `font.sans` and `font.mono`

#### Scenario: Same names as the tokens
- **WHEN** the test reads, as text, the family name in the installed `@remotion/google-fonts` modules of IBM Plex Sans, Mono and Serif
- **THEN** each is the first family of `font.sans`, `font.mono` and `font.serif`

#### Scenario: No other face left
- **WHEN** the test scans `src/` for `google-fonts/Lato`, the word `Lato`, `Source Sans`, `Source Code Pro` and `Source Serif`
- **THEN** it finds nothing
