# Design: flow-diagram-format

The test ([spike](../../../../docs/spikes/2026-12-12-flow-diagrams/)) proved the two layouts on two diagrams. D4 to D6 were
then proved on the four specs now in `test/fixtures/covers/`, in both languages and both layouts, by
`docs/spikes/2026-12-12-flow-diagrams/rules.py`: no problem in any of the sixteen drawings. Where this text leaves
a number or a rule out, the one in that file holds; where the two differ, the requirements win, then this text.

## D1. Where the format lives

Options: a command of its own (rejected: a second bin, with the same validation, languages, fonts and safe write); a
piece, `flow`, inside a `diagram` (rejected: a piece draws in the frame the author sized, and here the drawing sizes
the frame); a format of the image command. Choice: the format. `validateCoverSpec` and `coverTree` dispatch to
`src/pieces/flow/`: `spec.ts` (keys and references), `measure.ts` (widths and rows), `layout.ts` (wide and standing),
`route.ts`, `check.ts`, `draw.ts`.

## D2. Letter widths

The layout needs the width of a word, and `src/pieces` is synchronous and reads no file. Options: an estimate by
character count, as `pill` does (rejected: a check against an estimate is not a check); `harfbuzzjs` at run time
(rejected: asynchronous, so `validateCoverSpec` and `coverTree` would change for every consumer); a committed table of
advance widths, generated from `fonts/`. Choice: the table, `src/pieces/flow/advances.ts`, written by
`scripts/advances.ts` for Source Sans 3 and Source Code Pro, Regular and Bold, from U+0020 to U+02FF (Latin with every
accent the blog uses); a test reads the fonts and compares. A character outside it counts as one em. Kerning is ignored.

## D3. Two layouts, one option

Options: one run writes two files (rejected: the safe write and the `wrote` line are for one file); one SVG that
switches by media query (rejected: inside an `<img>` the frame's proportions are fixed by one `viewBox`); `--layout`.
Choice: `--layout wide|standing`. Both are laid out and checked on every run, so an author who builds only the wide one
still learns that a name does not fit a phone.

## D4. The grid

A node says its lane, its `col` and, when a lane needs more than one line of boxes, its `row`. Options for two nodes of
one lane and column: stack them in writing order (rejected: a stack beside a single node needs an alignment rule, and
top, centre and bottom each break one fixture); a row (chosen: like `col`, it is a place in a grid, not a coordinate).

| | Wide | Standing |
|---|---|---|
| Margin of the frame | 4, and 22 over a first lane or under a last one without a name; 38 at the top and the right when a link goes back to another column and another row; then at least 20 beyond every link, at the right and the bottom, which counts for the 933 | 4, and 22 as in the wide one |
| Box | least width 80, or 108 with a badge, when a link may meet its top or bottom, so that one off the centre still meets the straight part; least height 60; rows of a name 20, of a note 18 | least height 56; the same |
| Room of a name | the box less 59 with an icon, 28 without | the same |
| Between columns | 44, or the words of a link between two boxes side by side plus 34 | none |
| Between rows of a lane | 52 | 30, or the words in it, 18 a row, plus 14 |
| Between lanes | 60 | the same 30 or words |
| Panel | padding 22, 46 over its first row, corner 18 | 12 outside the boxes, 42 over the first, 16 under the last, corner 16 |
| Rails | none | 14 at each side plus 16 a rail; a box is 343 wide less both sides less 20 |

Box corner 12; icon centred 25 from the box's left edge, 24 x 24; words from 45; badge of radius 13 centred 6 left of
and 4 under the top right corner, of radius 7.8 over the last cell on a queue. So that no word touches a badge, a box
with a badge and a note gives its words 10 less, and a standing gap whose words end over a badge is 8 taller (found when
the real images were looked at). Back links dashed 7 and 6; bends of radius 10; arrow head 11 long and 12 wide. The lane's name is bold, `surface.light.muted`, size 15; in the wide drawing it starts at the panel's left or,
when a link passes there, 12 after that link, and every panel is widened to hold the widest name with its padding
(rejected: a link that goes around the name, a long detour over a common layout).

## D5. The way of a link

Options: a path search on a grid (rejected: more code, and a small change to a spec moves links it did not touch); the
author giving the way (rejected: a coordinate by another name); a fixed list, first free wins. Choice: the list. Links
whose two boxes share a column or a row of the grid are placed first, then the others, each group in writing order.

Wide, in this order (c is the centre of the side, and c-24, c+24 are tried after it unless the line says otherwise):

1. Same row: straight, side to side.
2. Same column: straight, at c, c-28, c+28; when the two nodes are linked both ways, 26 to the left going down and 26 to
   the right going up, then the reverse.
3. `back`, neither: out by the right side, up at 18 outside the panels, along 12 from the top, in by the top.
4. Neither: out by the side, in by the top or bottom.
5. Neither: side to side, with the bend 30, 42 or 18 before the box it enters.
6. Neither: out by the top or bottom, in by the side.
7. Neither: out by the top or bottom, along 26 before the box it enters, in by the top or bottom.
8. Same row: out by the bottom, along 34 or 44 under the boxes, in by the bottom.
9. Any: out by the right side, down or up at 18 or 32 outside the panels, in by the right side.

Where both ends of a way can move, the end it enters moves first. A way is free when it also passes 6 or more from every
state badge, so that no badge hides an arrow head.

Standing: the rule is the requirement. Links take their rails from the shortest to the longest, each the innermost rail
it may use; the length is the number of boxes between its two. A rail meets the middle of a box's side; where one rail leaves and another enters
the same side of a box, the one that leaves is 10 lower and the one that enters 10 higher.

## D6. The place of a link's words

Placed after every link has its way, in writing order. Wide, in this order:

1. First stretch horizontal: the first string 10 over the line and the second under it, centred when the link is
   straight, else from 14 after the box; then both under the line; then both over it.
2. First stretch vertical: at its right, then at its left, 12 from the line, in one row a string; then the same with
   rows of at most 220; then 150. Centred in the gap between the two panels, or in the stretch when there is none.
3. A link with a bend: over, then under, the middle of its longest horizontal stretch.

The words stay off their own link too: a bent one can run through the first place. They stay inside the frame of the
image, 800 wide or more, not only inside a narrower drawing. Beside a vertical line they are centred 2 higher than in
`rules.py`, so that they sit in the middle of the gap.

Standing: the words of a straight link start beside the arrow, in its gap; those of a left rail start at the left edge
of the boxes, in the gap over the node it enters, or over its panel when the rail comes from before that lane; those of
a right rail end at the right edge, in the gap under the node it leaves, or over the node it enters when more than one
right rail with words leaves that node. Words at the right go under those at the left when the two would touch. With
a straight link in the gap, every word has the box less 45 of room. Words of a left rail in a gap with a straight link
would sit on its arrow and read as its own, so they are refused; another order of the nodes, or of the lanes when
they are in different lanes, solves it (the order of the lanes changes the wide drawing too).

## D7. The decision (G1 question 1)

Box with a diamond icon, or a drawn diamond. The diamond is the known flow chart sign; but a question inside it has about
half the room of a box, so on a phone it breaks into two rows and each decision takes about 40 more units of height.
ADR 0020 rule 3 already says "white boxes with one thin ink outline and a line icon". Recommended: the box.
