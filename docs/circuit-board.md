# The circuit board

The Integration Circuit board is the stage of the EIP videos: a motherboard of 960 x 540 units, the shape of a video frame, where a message travels on traces between parts. The module `src/brand/circuit/` draws it and is published as `@brunosouzas/signwright/motion` ([ADR 0015](adr/0015-circuit-board-module.md), [ADR 0016](adr/0016-motion-subpath-starts-with-the-board.md)). A scene in `brunosouzas-videos` writes only its story: which parts it places, its beats and words, and its timing.

**What exists is a part; what happens is on the trace** ([ADR 0018](adr/0018-motherboard-parts-and-patterns.md)). A reader tells a caller from a queue by its shape, and a pattern by what it does to the message. A story about people and documents adds a third family, the [objects of a story](#the-objects-of-a-story) ([ADR 0027](adr/0027-objects-of-a-story-on-the-board.md)).

This page is the board's grammar. Every scene follows it, and a change to it is a visual change the owner approves from renders. [ADR 0019](adr/0019-scroll-behaviours.md) lets the camera follow the message across the board on a web page on a phone; a video keeps behaviour rule 4. How a page plays a story on the board with the scroll is [Scroll stories](scroll-stories.md).

## What the module gives a scene

| Group | Names |
|---|---|
| Palette, weights, frame rate | `COLORS`, `STROKE`, `FPS` (30) |
| Sizes and places | `BOARD`, `PLACE`, `LANES`, `PART` |
| Parts | `Message`, `Caller`, `Application`, `ExternalSystem`, `Queue`, `DeadLetterQueue`, `Memory`, `Wait`, `CompactChip`, `ExpansionSlot` |
| Mechanisms | `Switch`, `Door` |
| Objects of a story | `RequestBubble`, `QuestionSheet`, `QuestionMark`, `CodeScreen`, `Folder`, `Lens`, `GoStamp` |
| Signs | `StateSign` |
| Board | `BoardShell`, `StatusLine` |
| Camera | `L1_CAMERA`, `cameraFor` (`l1` the board, `l3` the pattern), `mixCamera`, `viewBoxOf` |
| Traces | `Trace` (by role), `revealedPath`, `pointOnPath` |
| Timeline | `Builder`: `move`, `moveAll`, `hold`, `handle`, `mark`, `set`, `light`, `clear`, `aim`, `animate` |

The module imports neither Remotion nor a font loader. `BoardShell` is a `div` that fills its parent; the scene puts it in its composition and loads IBM Plex Sans and IBM Plex Mono with `@remotion/google-fonts`, weights 400 and 700. The loader registers them under the first names of the `font.sans` and `font.mono` stacks, so no name needs mapping. A scene renders `builder.frames[frame]`.

```tsx
<BoardShell camera={frame.camera} ground={{ capacitors: [{ x: 752, y: 62, count: 4 }] }}>
  <Application x={462} y={250} w={440} h={372} name="Order Service" namePlace="top" />
  <Trace points={ENTRY} role="flow" progress={frame.traces.entry} />
  <Switch x={398} y={PLACE.flowY} state={frame.live.circuit} />
  <Caller x={PLACE.callerX} y={PLACE.flowY} name="Client" />
  <ExternalSystem x={PLACE.externalX} y={PLACE.flowY} name="ERP" state="failure" event={frame.live.failing} />
  {frame.packet ? <Message {...frame.packet} /> : null}
</BoardShell>
```

Draw in that order: the application, the traces over it, the mechanisms, the other parts, and the message last. A story with objects [draws them after the message](#the-objects-of-a-story).

## The parts

`x`, `y` is the centre of a part's body (an `ExpansionSlot` takes `x` alone: it stands on the path), and of a `Door`, the point where its plates meet on the trace; of a `Switch`, the contact it turns on. Each size is in `PART`. A value outside a part's range throws a `RangeError` that names it.

| Part | What it is | States | Limits |
|---|---|---|---|
| `Message` | a white card; with `number`, a wider one | `blocked`; `returning` (↩, no colour) | a number has 1 to 3 characters |
| `Caller` | a plug, its cable from the left edge | none | |
| `Application` | a chip with pins on four sides | `healthy`, `failure`, with the name in the middle only | 172 x 172 or larger |
| `ExternalSystem` | a network port, its cable to the right edge | all four | |
| `Queue` | a memory stick, one cell per message, filled from the exit on the right | none | 204 to 250 wide; five cells, then it stays full |
| `DeadLetterQueue` | the same stick, latched | every message it holds is blocked | the same |
| `Memory` | a small chip: cells empty (`false`), counted (`true`) or with a kept text | none | 2 or 3 cells; 112 to 260 wide |
| `Wait` | the clock battery; `turn` turns its hand | none | |
| `CompactChip` | an application low enough for three, one on each of `LANES`; with `kept`, the messages it received | `healthy`, `failure`, without `kept` only | 140 x 104, or 176 x 104 with cells; 1 to 3 cells, a number of 1 or 2 characters |
| `ExpansionSlot` | a channel that copies: one contact in on the path, one out on each of `LANES` | none | 42 x 352 |
| `Switch` | the trace that lifts | `closed`, `open`, `test` | `lift` 0 to 1 |
| `Door` | two plates that slide apart; `wide` for a numbered message on a vertical trace | none: the colour is on the message it stops | `open` 0 to 1 |

- **A chip with a pattern stays neutral.** A pattern the application runs is drawn on its chip, with the name at the top (`namePlace="top"`), and the state goes to the mechanism or the message. A pattern the broker runs (a dead letter channel) is on the board, on the trace between its parts.
- **`state` is the sign, `event` the colour.** While the state is the current event the body takes its colour; afterwards only the sign stays. A message, a switch and the messages in a latched stick keep their colour for as long as they hold the state.
- **A part never shrinks.** The sizes are the smallest that read at 390 px wide.
- **Names** are in the sans face, 26 units; a name takes one line or a list of lines.

### Room a part needs

- A numbered message stops at least 66 units from a door and a plain one at least 60 from a contact, centre to centre: closer, its sign touches them.
- A named memory stands at least 90 above the bottom edge of its chip.
- The status line holds 39 characters, and 15 over a latched stick at y 440; a stick at y 420 leaves it free.
- The name of an expansion slot is on its left, under the path, so nothing else stands there.
- A queue that starts a story goes near the left edge; its name is above it, and the name of a dead letter queue to its right.

The part a scene needs and the module does not have is drawn by that scene. It enters the module when a second video reuses it, or in a piece sheet the owner approved ([ADR 0024](adr/0024-how-a-part-enters-the-board.md)).

## The objects of a story

What people write, read and approve: a request, a file, a review. They tell a story about a process on the same ground, with the same traces, door, message and status line. An object never stands for a system, and a part never stands for a person or a document.

`RequestBubble`, `QuestionSheet` and `CodeScreen` are placed as a `Box`, by their top left corner, and `Folder` by its top left corner; `QuestionMark`, `Lens` and `GoStamp` by their centre.

| Object | What it is | What moves it | Limits |
|---|---|---|---|
| `RequestBubble` | what someone asks for, and who; with no words, the person | `small`, 0 to 1: from the box `read`, with its words, to the box `asked`, with one bar | |
| `QuestionSheet` | a file with one question per row | `written` and `answered` count rows from the top; a fraction fades in the next | the middle of the first row is 40 below the top and the next 46 further: six rows need a sheet 310 high; one of `bars` per row, or none |
| `QuestionMark` | a question nobody answered, also outside a sheet | none | |
| `CodeScreen` | the code; its children are written on it | `lines`, 0 to 6 | six lines need a screen 236 high |
| `Folder` | a change, with its files inside | none | 118 x 86 |
| `Lens` | a review; it reads over a sheet and over the board | its place | |
| `GoStamp` | the approval | `size`, its scale: 1 when it is down | its `word` is not empty |

- **An object is neutral, and a stamp is the exception.** `GoStamp` is green because it is the approval, and its word is its sign: it has no ✓. A check on a sheet is ink: an answer is not a state.
- **A message comes out from behind an object and goes in behind one**, so objects are drawn after the message, and it starts and ends where the body hides it. The stamp and the lens are drawn last.
- **Names** are 26 units, outside the object: a file's in the mono face, the others in the sans face. The words on a sheet are 24, and a request that is read is 34.

## Trace weights

A trace's width says what the trace is; its colour says the state. The weights are the tokens `circuit.trace.*`, read as `STROKE`; no board writes a trace width by hand, and `Trace` draws each role at its width.

| Role | Width (board units) | Colour | Where |
|---|---|---|---|
| `flow` | 7 | `lit` | the message's path, from the caller to the last system |
| `branch` | 4 | `lit` | a side trip that returns to the path: a store lookup, a count |
| `idle` | 4 | `traceIdle` | a track not yet lit, under both |

At 390 px wide the path is about 3 px and a side trip 1.6 px, so the two stay apart on a phone.

## Colour roles

Colour means a state and nothing else ([ADR 0017](adr/0017-colour-roles-orange-is-a-state.md)). A part, a trace and a message are neutral: what a part is, its shape and its name tell.

| Role | Colour | Token | `COLORS` |
|---|---|---|---|
| A part's fill, its outline, its inner fill | dark grays | `surface.dark.panel`, `muted`, `grid` | `body`, `line`, `soft` |
| Lit trace | cream | `surface.dark.text` | `lit` |
| Message, sign, kept text | white, with ink lines | `color.white`, `color.ink` | `white`, `ink` |
| Healthy | green | `color.state.healthy` | `ok` |
| Transitional | yellow | `color.state.transitional` | `warn` |
| Blocked: fail-fast, a dead letter | orange | `color.state.blocked` | `blocked` |
| Failure | red | `color.state.failure` | `err` |
| The background | two tones near the board's | `circuit.board.copper`, `circuit.board.fitting` | `copper`, `fitting` |

The state's colour goes to whoever holds it, the part or the message: a system that fails turns red, a message in a dead letter queue turns its cell orange, not the stick. A NACK is a movement: neutral, with the ↩ sign. Each state also has its sign, so it reads without colour. The signs are copies of the piece `stateSign`, and a test compares them. A stamp is the one object filled with a state's colour and no sign: its word says it ([ADR 0027](adr/0027-objects-of-a-story-on-the-board.md)).

## The background

`BoardShell` draws the copper, the four mounting holes and the Signature of brunosouzas at the bottom left. A scene may keep one bundle of copper or none (`ground.copper`), and adds its own groups of capacitors and resistors:

- capacitors go in a row to the right, 44 apart, 2 to 6 of them;
- resistors go in pairs, one 20 under the other, each pair 48 to the right, 2, 4 or 6 of them.

A group never touches a part, a trace, a name or the Signature (x 52 to 80, y 498 to 526). Copper may run under a part, which covers it, and never behind a name.

## Behaviour rules

1. **The packet travels only on traces.** A trace on the application's chip is a trace: the packet is seen on it, and passes through an open door and a closed switch. It never crosses the body of a part with no trace on it, and is hidden while that part handles the call (`handle`).
2. **Parts change on arrival.** A part, a label or a counter changes when the packet reaches it, never before. One exception: a broker's count changes when the queue delivers, as the message leaves the stick, because no message travels to it.
3. **Lit traces stay lit.** The crossed part of a trace is lit and stays so to the end (`light` never dims). One exception: the trace beyond an open switch or a closed door goes back to idle (`clear`), because a lit trace says the message can pass.
4. **The camera zooms only on a pattern on the chip.** L3 is the space between the caller and the system, 608 x 342; when the packet goes to the system or back to the caller, the camera returns to the whole board. The zoom runs while the packet keeps moving (`aim`).
5. **A still ending.** The video ends on a still frame held for more than 90 frames (more than 3 seconds).

A scene stays on the whole board when its pattern is on the board, when a queue feeds the application (its stick reaches x 230, inside L3), when the system's name is wider than 128 units, or when the caller's is wider than 108 ("Client" is 72, "Checkout" 116). The status line is outside L3, so its words are read on the whole board. A scene that never uses L3 gives `Builder` no pattern box. The chip's own name is inside L3 when the pattern's centre is at y 252 or higher on the board.

Each scene sets its own pace and reading pauses; the first route is usually slower than its repeats.

## Every on-screen word

The words on the board, the status line's included, come from the article the video illustrates (ADR 0004), listed in the scene's `scene.ts` in `brunosouzas-videos`, with their source lines in the change's `design.md` and in `timeline.ts`.

## History

The grammar was proved by the Integration Circuit spike (SW-384): its [reuse report](spikes/2026-12-09-integration-circuit/reuse-report.md), the [component colours](spikes/2026-12-09-integration-circuit/component-colors.md) and the [pattern behaviour](spikes/2026-12-09-integration-circuit/pattern-behaviour.md) of the Circuit Breaker and Idempotent Receiver test scenes. The spike's code is at commit `29827dd`.

The parts come from the motherboard studio (SW-410): its [piece sheet](spikes/2026-12-11-motherboard-studio/piece-sheet.md) says what each part must never be. The [board trial](spikes/2026-12-12-motherboard-board/) compared the board with and without zones and legend, and the trace weights. Until 0.23.0 the board was 960 x 500, with boxes in four layers. The compact chip and the expansion slot come from the two Publish-Subscribe videos, and the objects of a story from the three of the article on spec-driven development, drawn as there (SW-438).
