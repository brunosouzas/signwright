# Design: board-covers

## D1. Pieces of their own, not the components of the board

The studies drew the parts of `src/brand/circuit/` scaled 2 to 3.5 times, and each scale gave another outline. Three ways:

1. **Export the board's components for covers.** They are React at one scale, dark, with a line of 3. A cover is a JSON spec
   drawn as data, without React.
2. **Scale a piece as a group.** The outline scales with it, which is the problem we start from.
3. **Draw the parts as pieces with their size as a parameter, and the outline as a constant.** Chosen. Shapes come from the
   board's proportions (the plug is 90 x 68, the port 108 x 96), multiplied by the size; every line takes `cover.boardOutline`.

Inside a part a line may be thinner: 8 for a cell of a memory, 7 for the contacts of a port.

## D2. The symbols

They are drawn around 0, 0 in a box of 160 units, and the chip scales the group by `symbolSize / 160`. The line of the group is
`cover.boardOutline / scale`, so it shows at 10 at any size. A symbol is a function of that line, because three of them
(`breaker`, `calls`, `pipeline`) also have inner lines that follow it.

The set is closed (ADR 0025, rule 7): one name for each of the 21 projects, and five more that only the articles use (`arrow`,
`fan`, `list`, `server`, `shield`), 26 in all.

## D3. State

`state` is one of the four of `color.state`. The sign goes inside an empty pad, which is already a disc, and on a white disc
(`stateSign`) at the corner of a pad with a text, a card and a cell. A trace has no place for a sign: it ends in the pad that
shows it, which the README says and the piece cannot check. `boardSwitch` has no `state`: it is drawn open, the only way a cover
needed it, so it is always blocked.

## D4. The ground

Direction C has no ground but the colour. `rings` is required when `traces` is absent, so a new key would add a third way to say
the same; an empty list of traces says it with what exists. `traces: []` was an error, so no valid spec changes.

The copper of a project's chip stays in the spec, as `traces`: 18 lines from the pins to the frame, in the README's example. A
piece could draw them, but the copper belongs to the rings' layer and takes the background's ring colour, which a piece does
not know.

## D5. What the piece does not check

A word wider than its chip, its pad or its card is drawn as it is, as in the other pieces; the author sees it on the render.
Only the small memory refuses it, because its cells are fixed and the text would cover the next cell.
