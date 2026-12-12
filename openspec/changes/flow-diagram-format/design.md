# Design: flow-diagram-format

The test ([spike](../../../docs/spikes/2026-12-12-flow-diagrams/)) proved the two layouts on two diagrams. Before this
proposal, a throwaway prototype drew two more (`invalid-message-channel-in-mulesoft-flow` and
`publish-subscribe-in-mulesoft-anypoint-mq`) with the missing shapes and routes; D3 to D6 come from what it showed.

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
advance widths, generated from `fonts/`. Choice: the table, `src/pieces/flow/advances.ts`, for Source Sans 3 Regular
and Bold and Source Code Pro Bold, written by `scripts/advances.ts`; a test reads the fonts and compares. A character
without an entry counts as the widest entry of its face. Kerning is ignored.

## D3. Two layouts, one option

Options: one run writes two files (rejected: the safe write and the `wrote` line are for one file); one SVG that
switches by media query (rejected: inside an `<img>` the frame's proportions are fixed by one `viewBox`); `--layout`.
Choice: `--layout wide|standing`. Both are laid out and checked on every run, so an author who builds only the wide one
still learns that a name does not fit a phone.

## D4. The grid

Wide: columns left to right, lanes top to bottom. Nodes of the same lane and column stack in writing order, which is
how a decision opens into several ways and how an exchange stands above a queue. A container is a lane with a name; a
lane without one is a plain row. Standing: one column, in the order lanes are written and, inside a lane, nodes are
written; the author controls the reading order by writing order. (The prototype ordered by column first, and drew a
queue above the exchange that feeds it.)

Sizes: node height 60 (wide) and 56 (standing), 20 more per extra row of the name and, in the wide drawing, the tallest
node sets its row; padding of a panel 22; 46 from a panel's top to its first node; gaps of at least 52 between rows, 60
between lanes and 60 between columns, wider when a link's words need it.

## D5. Routes

A link is tried on a fixed list of ways, and the first free one is taken: straight; one bend (leave by the side, enter
by the top or bottom, and the reverse); two bends through the gap between columns or between rows; around the outside.
Each is tried centred and then 24 to 28 units off centre. A way is free when it crosses no box but its own two, keeps 8
units from the others, and does not run on top of another link. Straight links are placed first, so writing order
decides only between links of the same kind. Options rejected: a path search on a grid (more code, and small changes to
a spec move unrelated links); the author giving the way (a coordinate by another name).

In the standing drawing a link to the next node runs straight, unless one of the two is in a named lane and the other
is not in it; any other link runs on a rail, on the left when it is part of the main path and on the right otherwise.

## D6. Where a link's words go

Wide: beside the first stretch of the link. Standing: a straight link's words in its gap; a left rail's above the node
or lane it enters; a right rail's under the node it leaves. The check of words over words, boxes and lines decides
whether a spec is drawn at all, so a crowded spec fails instead of shipping an unreadable image.

## D7. The decision (G1 question 1)

Box with a diamond icon, or a drawn diamond. The diamond is the known flow chart sign; but a question inside it needs
about twice the width of a box, so in the standing drawing (about 250 units for a node) most questions would break into
three rows. ADR 0020 rule 3 already says "white boxes with one thin ink outline and a line icon". Recommended: the box.
