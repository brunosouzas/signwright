# Design: motherboard-parts

The drawings, states and limits of each part are the piece sheet's. This page holds what ADR 0018 left to this change.

## Decisions

**D1. Every part of the sheet enters the module.** The rule of ADR 0015 (a piece enters when a second video reuses it) kept
unproved drawings out. These ten were proved in the studio, played as three stories and approved as a sheet, and SW-407
redoes every published video, so the Dead Letter Channel scenes join the home loop in drawing a latched stick. Keeping the
switch, the battery and the latched stick in their scenes would leave the drawings most worth copying outside the
place they are copied from. The rule becomes: a second video, or a sheet the owner approved. It contradicts ADR 0015 and
ADR 0018, so it is a new record, ADR 0024. Alternative: only the seven the
sheet's table gives to two videos; a scene would draw the other three by hand.

**D2. The board is 960 x 540 and fills its parent.** The studio drew the parts on that size, and it is the video's frame, so
a cable leaves the picture and not a margin. `BoardShell` loses `padding`, `gridId`, its border and its rounded corners.
Alternative: 960 x 500 with a lower chip; the chip would lose the room its mechanism needs.

**D3. No zones, band or legend.** Measured on the same scene ([the trial's renders](../../../docs/spikes/2026-12-12-motherboard-board/)): the zones cut through the chip's pins and
the cables, their titles and the legend are 4 to 5 px high at 390 px, and each repeats what a part, a name or a sign
says. The words of the status band stay in `StatusLine`, 30 units high, about 12 px on a phone.

**D4. Two trace weights.** At 390 px the widths of today (1.75, 2.5 and 4.5) are 0.7, 1 and 1.8 px: the idle track vanishes
and the roles look alike. With 7 and 4 the path reads at a glance. The caller's trace as a third weight (4.5) was drawn too
and said nothing the plug does not. `ingress` and `branch` had become the same line in `colour-roles`; with the role gone,
the question SW-411 inherited is closed.

**D5. Part coordinates are the centre of the body.** The switch is the exception: its x, y is the contact it turns on.
`PLACE` holds the studio's places (`flowY` 236, `callerX` 110, `externalX` 836, `statusX` 480, `statusY` 504), so two scenes
put the caller, the system and the path in the same spot. The chip and
the sticks have no standard place: their size changes with the story. Nothing places a part by itself: the boxes' row
helper existed because every component was the same card.

**D6. `event` separates the fill from the sign.** ADR 0017 draws only the current event at full colour; afterwards the part
keeps its sign. So an application and a system take their `state` and, while it is the event, `event`. A message, a switch and
the messages in a latched stick are coloured for as long as they hold the state, as the sheet says, and take no `event`.

**D7. The signs and the Signature are copies.** The module may import only React, the tokens and itself. It already holds a
copy of the Signature, and a test compares it with the piece; the five signs of `stateSign` get the same.

**D8. The camera has two levels.** L2 framed the application in 660 x 344 units; the chip with its pins is 402 high, so a frame
that holds it is nearly the board. No scene uses L2, and it leaves. L3 is the space between the plug and the port at their
standard places, 608 x 342 from x 164 to 772, so it cuts neither. It holds the studio's patterns (about 340 x 260); a pattern
it cannot hold is refused. The chip's own name is inside it when the pattern's centre is at y 252 or above. A name wider than
128 under the port, or than 108 under the plug, would be cut, and when a queue feeds the application its stick reaches x 230: such a scene stays on the
whole board. The grammar says all four. At these sizes the whole board reads on a phone.

**D9. The background is described, not free.** Groups have one start, one direction and one spacing, so two scenes that give the same
numbers draw the same thing. The status line crosses the bottom copper past 39 characters, and a latched stick as low as the
studio's (y 440) past 15: the grammar gives both limits, and the story of
task 3.3 draws the stick at y 420.

**D10. The Signature moves to the bottom left.** The second bundle of copper enters at the bottom right, and the background is
never behind a name.

**D11. A message's sign stands off its corner.** The sheet centres a sign on the corner. On a card as small as a message the disc
then covers the number, as the trial showed, so it moves 6 right and 7 up. Agreed with the owner at G1.

**D12. The drawings are stored.** The scenarios check sizes, colours and places one by one; the code review changed 41 details and
28 passed. A snapshot of every part and state holds the rest, so any change to a drawing shows in the diff and goes to the owner.

## Risks

- **The parts are redrawn from hand sketches.** The owner approves renders of every part and state, and of the three stories, before the pull request is ready.
- **No real Remotion render here.** The repository has no scene; SW-407 makes the first.
