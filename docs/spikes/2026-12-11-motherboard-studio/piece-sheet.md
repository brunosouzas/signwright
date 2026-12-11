# Piece sheet: the motherboard parts (SHEET-1)

The contract of the change that builds these parts in `src/brand/circuit/`. The drawings are in [piece-sheet.html](piece-sheet.html) (in Portuguese); the decision is [ADR 0018](../../adr/0018-motherboard-parts-and-patterns.md). The drawings are hand-made studio sketches: the change redraws them as pieces, from the tokens, and the owner approves the renders.

## Rules for every part

- What exists is a part; what happens is on the trace.
- The v2 grammar (ADR 0009): flat, one rounded outline, no shadow, no gradient; outlines in ink on light and `surface.dark.muted` on dark.
- State colours and signs follow ADR 0017. A part at full colour is the current event; afterwards it keeps only its sign.
- Every part must be told from the others at 390 px wide, in grayscale and without its label.
- Sizes are in the sheet's units, a frame of 960 x 540. The module's board is 960 x 500, so the change fits them to `PIECE` and shows the result.

## The parts

| Part | Drawing | States | Parameters | Size | Must never |
|---|---|---|---|---|---|
| Message | a white card with two lines, or its number | normal, blocked (orange, ❚❚), going back (neutral, ↩) | number, state, going back | 38 x 30; with a number 54 x 38 | take the colour of its sender |
| Caller | a plug, its cable coming from the edge of the board | normal only | name | 90 x 68 plus the cable | become a box with a person or a screen |
| Application | a chip with pins on its four sides | normal, healthy, failure; neutral while a pattern is drawn on it | name, width, height | 172 x 172 (name only) to 440 x 372 (a pattern on it) | lose its pins |
| Queue | a memory stick, one cell per message | the number of full cells; the body never changes colour | name, messages, width | 204 to 250 x 76 | become a cylinder (a cylinder is a database) |
| Dead letter queue | the same stick held by two latches | empty, or holding a message (that cell orange, ❚❚ on the stick) | name, messages, which one is held | the queue plus 20 for each latch | lose its latches |
| External system | a network port, its cable leaving the board | normal, healthy, transitional, blocked, failure | name, state, sign | 108 x 96 plus the cable | lose its cable |
| Memory | a small chip whose cells fill up: it counts, or it keeps IDs | the full cells, or the numbers kept; the body never changes colour | cells, full cells, numbers | 112 to 260 x 68 | be as large as the application it belongs to |
| Wait | the board's clock battery, with hands | still, or counting (the hands turn); never a colour | how far the hands turned | 112 x 84 | show digits |
| Circuit Breaker switch | a stretch of the trace that lifts | closed (neutral), open (orange, ❚❚), in test (yellow, ◐) | state, angle | 128 between the contacts | become a boxed part |
| Door | two plates across the trace that slide apart | closed or open, always neutral; the message it stops takes the orange | open or closed, the trace's direction | 105 closed; each plate slides 26 | have a body or a hole (that is the Message Filter), or turn (that is the switch) |

A full queue cell is drawn as a message (filled, with its two lines), so a full queue and an empty one differ in grayscale.

## The eight patterns

| Pattern | What happens to the trace |
|---|---|
| Circuit Breaker | the trace lifts and leaves a gap |
| Dead Letter Channel | a door opens the branch to the latched stick |
| Idempotent Receiver | a memory decides whether the door opens |
| Correlation Identifier | two traces, out and back, carry the same number |
| Publish-Subscribe | one trace splits and each branch carries the same message |
| Content-Based Router | a switch points to one of the exits |
| Message Filter | one fixed plate with a hole the shape of the message; another shape falls |
| Message Translator | one shape enters and another leaves |

Only the first three were played as a story. The other five are tiles: their change starts from a story with its article, and the tile may change then.

## Which part enters the module

`AGENTS.md` keeps a part in its scene until a second video reuses it. In the three stories of the sheet:

| Used by | Parts |
|---|---|
| three stories | application, external system, memory, message |
| two stories | queue, door |
| one story | caller, dead letter queue, wait, Circuit Breaker switch |

The change confirms the list against the scenes that exist in `brunosouzas-videos`.
