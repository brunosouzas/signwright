# ADR 0025: The covers of the site are drawn with the parts of the circuit board

- Status: the owner chose the direction (rules 1 to 3) and approved the 42 drawn covers on 2026-12-12; rules 4 to 7 follow from them and are accepted with the approval of the pull request of SW-417
- Date: 2026-12-12
- Amends, for the covers only: [ADR 0009](0009-one-piece-grammar.md), a board part has an outline of 10, not 4; and [ADR 0017](0017-colour-roles-orange-is-a-state.md), rule 3, the way to a pad that holds a state may take its colour
- Amended by [ADR 0026](0026-states-and-sequences-on-the-board.md): the parts draw a body diagram too

## Context

Every cover of the site was drawn for the language of version 0.7.0: objects beside each other, joined by arrows, over rings.
Colours, marks and type have changed since ([0017](0017-colour-roles-orange-is-a-state.md), [0021](0021-marks-in-two-forms.md),
[0022](0022-one-type-family-ibm-plex.md)), and the videos moved to a motherboard ([0018](0018-motherboard-parts-and-patterns.md)).
The old covers rebuilt with the new colours still looked like the old ones, and the owner asked for new ones that use the board.

The site shows a cover at 800 units in the article and at about 160 in a list. The old covers held five or six objects, which
disappear at that size.

## Options considered

Three directions were drawn on four subjects, light and dark ([studio](../spikes/2026-12-12-board-covers/)):

1. **A, a story on the board:** the video's board, small parts and its status line. It repeats the video and says little at 160.
2. **B, one chip with the subject's symbol:** the same cover every time, told apart by its symbol and its background.
3. **C, one part as large as the frame:** the idea of the text in one drawing, cut by the frame when it helps.

## Decision

1. **An article, a guide and a series take C.** One idea, one or two parts, drawn large. What the frame cuts stays readable.
2. **A project page takes B.** The chip is the project, and the symbol says what it does. A grid of projects reads as a set.
3. **The ground is the colour of the text's track**, as before. The dark board stays in the videos.
4. **One outline for every part**, `cover.boardOutline`, whatever the part's size. Only what is inside a part may be thinner.
5. **A state has its colour and its sign** (ADR 0017), also on a cover. Everything else is white, ink and the neutral gray.
   One exception to ADR 0017: the trace that ends in a pad with a state may take the state's colour. On `isp` two orange lines
   stop at a door among three black ones that pass; with the pad alone in orange, at 160 units wide nobody sees which call stopped.
6. **The parts are pieces of their own**, in `src/pieces/`, and not the components of `src/brand/circuit/`. The board is React at
   one scale, on a dark ground, with a line of 3; a cover is data, on a light ground, with a line of 10. They share the shapes
   and the meaning of ADR 0018, not the code.
7. **The symbols of a chip are a closed set.** A new project adds its symbol to the set, with the owner's yes on the drawing.

## Consequences

- The 42 covers of the site are drawn again, in one change of the content, after this version is published.
- The older pieces stay: the body diagrams, the banners and the published specs use them. No cover needs `rings` any more.
- A change of a part's meaning in ADR 0018 is made in both places. Their drawings may differ where the size asks for it.
- A new article can need a part that is not here. It enters as ADR 0024 says: with a drawing the owner approved.
