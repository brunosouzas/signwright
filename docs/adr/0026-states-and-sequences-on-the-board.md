# ADR 0026: States and sequences are drawn with the parts of the circuit board

- Status: accepted; the owner chose the direction from the study on 2026-12-13 ("Sim, versão A") and approved the proposal, with its eight drawings, the same day (SW-418)
- Date: 2026-12-13
- Amends: [ADR 0020](0020-flow-diagrams-from-lanes-and-links.md), the row "Who calls whom over time; which states a thing goes through" of its table; [ADR 0025](0025-covers-on-the-board.md), whose parts now draw a body diagram too; [ADR 0017](0017-colour-roles-orange-is-a-state.md), the words that name a state may take its text colour

## Context

ADR 0020 gave the flow diagrams a new drawing and left sequences and states to the pieces of before. On 2026-12-13 the circuit breaker pages showed the result: a cover on the board, beside a state diagram and a sequence in the old look, whose text is 6 to 8 px on a phone. Eight of the 72 published diagrams are of this kind: lifelines, a start state, or an icon sheet.

## Options considered

1. **Plain boxes and lifelines in the look of the flow diagrams.** Coherent with the flow format, and it explains no more than the words do. Drawn in the study; the owner did not choose it.
2. **Two formats that place the drawing themselves**, one for states and one for sequences, as `flow` does. The right way for many diagrams; here each would have two or three users, and its layout rules would be guessed from one example.
3. **The hand-placed `diagram` format, with the board parts added.** ADR 0020 keeps it for sequences and states. It has one frame 560 wide, always draws rings, and measures no word, and published specs fix all three: a phone drawing and the checks would be a second format under the same name.
4. **A new hand-placed format on the board.** The author places the parts. Chosen: one mechanism for all eight, and its parts exist since ADR 0025.

## Decision

1. **A state is a panel with the mechanism inside, in that state.** The circuit breaker's states show the switch closed, open and under test, the drawing of the video. The reader learns one picture.
2. **A sequence is a few scenes on the board**, one per phase, each with its title: the application as a chip, the mechanism on the trace, the system outside as a port, and what travels written over the trace it takes.
3. **One spec holds two drawings**, wide and standing, each placed by hand, with one table of words per language. The standing one keeps every word of the wide one.
4. **The parts are those of the covers** (ADR 0025), shown at 0.3, so their outline of 10 shows at 3. Words show at 12 px or more at every width a page gives them.
5. **Colour only for a state, with its sign** (ADR 0017). Words that name a blocked call or a failure take that state's text colour, beside the part that has the sign. In a state diagram each state has its own. In a sequence the part that holds the state has it, and a closed switch is neutral.
6. **The command checks what a hand gets wrong:** words wider than the room the author gave them, words out of the frame, words too small.

Which drawing for which question, replacing the third row of ADR 0020's table:

| Question | Drawing |
|---|---|
| Who calls whom over time; which states a thing goes through | The circuit board, as a body diagram (this ADR) |

## Consequences

- The format is an OpenSpec change of this package (`board-diagrams`, roadmap 13u).
- The old pieces (`lifeline`, `phaseBand`, `altFrame`, `stateStart`) stay until no published spec uses them; taking them out is a breaking change of its own.
- The author places every part, about 30 for three states and 40 for three scenes. A drawing whose boxes and links say it all is a flow: use `flow`, which places them itself.
