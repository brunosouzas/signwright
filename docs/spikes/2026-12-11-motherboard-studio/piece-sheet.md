# Piece sheet: the motherboard parts (SHEET-1)

The contract of SW-411, and of any scene that draws one of these parts itself. The drawings are in [piece-sheet.html](piece-sheet.html) (in Portuguese); the decision is [ADR 0018](../../adr/0018-motherboard-parts-and-patterns.md). The drawings are hand-made studio sketches: they are redrawn as pieces, from the tokens, and the owner approves the renders. Where this page and a drawing differ, this page holds ([the list](#where-the-drawings-differ)).

## Rules for every part

- The v2 grammar (ADR 0009): flat, one rounded outline, no shadow, no gradient.
- State colours and signs follow ADR 0017. A part at full colour is the current event; afterwards it keeps only its sign.
- Every part must be told from the others at 390 px wide, in grayscale and without its label.
- Sizes are in units of the studio's frame, 960 x 540 with no status band. The module's board has the same width but is 960 x 500 with the band, so the layout changes around the parts (ADR 0018, Not decided here). The sizes are the smallest the studio looked at, at 390 px: a part may grow, but does not shrink without a new look. The one exception is the application's chip, whose height follows what is drawn on it.

| Element | Light | Dark |
|---|---|---|
| Body | white | `surface.dark.panel` |
| Outline (4 units) and details | ink | `surface.dark.muted` |
| Inner fill (socket, latch, battery clip) | `brand.light.border` | `surface.dark.grid` |
| Inner fill of a part in a state | white | white |
| Name of the part (Source Sans 3, 26) | ink | `surface.dark.text` |
| Lit trace | ink | `surface.dark.text` |
| Idle trace | the board's idle trace (`traceIdle`; the light one has no token yet, drawn `#C9C2B4`) | `surface.dark.grid` (`traceIdle`) |
| Body in a state | `color.state.*`, with ink details and the same outline as without a state | the same |
| Message, sign, full queue cell | white with ink lines (a full queue cell: `brand.light.border`) | white with ink lines |
| Counted memory cell | ink | `surface.dark.muted` |
| Memory cell that keeps a number | white, ink text | white, ink text |
| Switch, closed | the bar as a lit trace, the contacts as a part | the same |
| Switch, open or in test | the bar in the state's colour with a lit-trace edge; when open, the contact it turns on takes the colour too | the same |
| Door plates | ink | `surface.dark.muted` |

Messages, signs and white cells keep their ink outline on the dark board too, an exception to the muted outline of ADR 0009: their white body already stands out from the ground.

A sign is a white disc of radius 18 with an ink outline, centred on the top right corner of the part, message or lever that holds the state. The ◐ of the switch is centred above it.

## The parts

| Part | Drawing | States | Parameters | Size | Must never |
|---|---|---|---|---|---|
| Message | a white card with two lines, or its number | normal, blocked (orange, ❚❚), going back (neutral, ↩) | number, state, going back | 38 x 30; with a number 54 x 38 | take the colour of its sender |
| Caller | a plug, its cable coming from the edge of the board | normal only | name | 90 x 68 plus the cable | become a box with a person or a screen |
| Application | a chip with pins on its four sides | normal, healthy, failure; neutral while a pattern is drawn on it | name, width, height | 172 x 172 (name only) to 440 x 372 (a pattern on it), pins 15 long | lose its pins |
| Queue | a memory stick with five cells, one per message | the number of full cells, filled from the side of the exit; past five it stays full; the body never changes colour | name, messages (0 to 5), width | 204 to 250 x 76 | become a cylinder (a cylinder is a database) |
| Dead letter queue | the same stick held by two latches | empty, or holding a message (that cell orange, ❚❚ on the stick) | name, messages, which one is held | the queue plus 20 for each latch | lose its latches |
| External system | a network port, its cable leaving the board | normal, healthy, transitional, blocked, failure | name, state, sign | 108 x 96 plus the cable | lose its cable |
| Memory | a small chip whose cells fill up: it counts, or it keeps IDs | the full cells, or the numbers kept; the body never changes colour | cells (2 or 3 drawn), full cells, numbers | 112 to 260 x 68 | be as large as the application |
| Wait | the board's clock battery, with hands | still, or counting (the hands turn); never a colour | how far the hands turned | 112 x 84 | show digits |

A memory belongs to whoever keeps the count: it is on the chip when the application does (Circuit Breaker, Idempotent Receiver) and on the board, by the queue, when the broker does (Dead Letter Channel). On the chip, the packet travels to it on every count or lookup, and it changes on arrival. By the queue, no message travels to it: it counts when the queue delivers, as the message leaves the stick (ADR 0018, behaviour rule 2).

## The mechanisms

They sit on the trace, so the message passes through them.

| Mechanism | Drawing | States | Parameters | Size | Must never |
|---|---|---|---|---|---|
| Circuit Breaker switch | a stretch of the trace that lifts between two round contacts | closed (neutral), open (orange, ❚❚), in test (yellow, ◐) | state, angle | 128 between the contacts, bar 15 thick, open at 36 degrees | become a boxed part |
| Door | two plates across the trace that slide apart | closed or open, always neutral; the message it stops takes the orange | open or closed, the trace's direction | 105 long closed, plates 17 thick; each slides 26, a gap of 49, for a message 38 across. The gap is the message's size across the door plus at least 10, so a numbered card on a vertical trace (54) needs each plate to slide 34 | have a hole (that is the Message Filter), or turn (that is the switch) |

## The background (proposed by the agent)

| Element | Drawing | Tone |
|---|---|---|
| Etched copper | two bundles of five lines, 4 thick, 14 apart, with 45 degree bends: one enters the top edge at x 60 to 116 and runs right at y 66 to 90, ending at x 290 to 330; the other is its half-turn, from the bottom edge | a step from the board: `#EDE8DE` light (`surface.light.grid`), `#1A1917` dark |
| Capacitors | circles of radius 17 with a filled segment, in rows 44 apart | a second step: `#E4DED2` light, `#2A2825` dark |
| Resistors | 32 x 12 bars with two filled ends, in pairs | the second step |
| Mounting holes | a ring of radius 11 in each corner, 28 from the edges | the second step |

The three tones with no token (`#1A1917`, `#E4DED2`, `#2A2825`) enter `tokens/source.json` with the change. The scene gives the positions of the capacitors and resistors, in groups of two to six; a group never touches a part, a name or a trace. The copper and the holes are the same in every scene; the copper may run under a part, and a scene turns a bundle off when it would cross a trace or a name. The grid the board has today leaves. The background must never carry a state colour, a label or anything that moves.

## The patterns

The three played as a story have a contract:

| Pattern | What happens | Where |
|---|---|---|
| Circuit Breaker | the trace lifts and leaves a gap | on the application's chip |
| Idempotent Receiver | a memory decides whether the door opens | on the application's chip |
| Dead Letter Channel | a door opens the branch to the latched stick | on the board, between the queue and the DLQ |

The other five are tiles, a direction for their first scene and not a contract. The filter and the translator also need a second message shape, which the sheet does not define.

| Pattern | The tile |
|---|---|
| Correlation Identifier | two traces, out and back, carry the same number |
| Publish-Subscribe | one trace splits and each branch carries the same message |
| Content-Based Router | a lever points to one of the exits |
| Message Filter | one fixed plate with a hole the shape of the message; another shape falls |
| Message Translator | one shape enters a body and another leaves |

## Which part enters the module

`AGENTS.md` keeps a part in its scene until a second video reuses it. The videos on the board today, in `brunosouzas-videos` at `8e1d553`, are the Circuit Breaker, the Idempotent Receiver and the home loop:

| Part or mechanism | Circuit Breaker | Idempotent Receiver | Home loop |
|---|---|---|---|
| Message, application, external system | yes | yes | yes |
| Caller | yes | yes | yes |
| Memory | yes (state store) | yes (processed IDs) | no |
| Queue, door | no | yes | yes (the door in its retry story) |
| Dead letter queue | no | no | yes |
| Wait, switch | yes | no | no |

The table reads each scene as it would be drawn with the new parts. So the dead letter queue, the wait and the switch start in their scene. The Dead Letter Channel videos do not use the board yet; when one does, the dead letter queue has its second video. SW-411 checks this table again.

## Where the drawings differ

- **Side traces dim in the Circuit Breaker story** (the one to the memory after step 6, the one to the battery after step 9). Behaviour rule 3 keeps them lit.
- **The trace to the closed door goes idle in the Idempotent Receiver** (steps 6 to 8), between the memory's branch and the door. It lies before the door, so it stays lit.
- **The memory counts with no packet in the Circuit Breaker** (steps 4 and 6). The packet travels to it first.
- **The sheet's door has one opening.** It opens more for a larger message.
- **A part in a state has an ink outline on the dark board**, so the outline disappears. It keeps `surface.dark.muted`.
