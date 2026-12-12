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

They are drawn around 0, 0 for a size of 160, and the chip scales the group by `symbolSize / 160`. The size is nominal: most fit
a box of 160, and the widest (`pipeline`) reaches 92 from the centre. The line of the group is
`cover.boardOutline / scale`, so it shows at 10 at any size. A symbol is a function of that line, because three of them
(`breaker`, `calls`, `pipeline`) also have inner lines that follow it.

The set is closed (ADR 0025, rule 7): one name for each of the 21 projects, and five more that only the articles use (`arrow`,
`fan`, `list`, `server`, `shield`), 26 in all.

## D3. State

`state` is one of the four of `color.state`. The sign goes inside an empty pad, which is already a disc, and on a white disc
(`stateSign`) at the corner of a pad with a text, a card and a cell. A trace has no place for a sign: it ends in the pad that
shows it, which the README says and the piece cannot check. ADR 0017 (rule 3) lights a trace in ink;
ADR 0025 (rule 5) records the exception, as a fail-fast arrow of a body diagram is already orange whole. `boardSwitch` has no `state`: it is drawn open, the only way a cover
needed it, so it is always blocked.

## D4. The ground

Direction C has no ground but the colour. `rings` is required when `traces` is absent, so a new key would add a third way to say
the same; an empty list of traces says it with what exists. `traces: []` was an error, so no valid spec changes.

The copper of a project's chip stays in the spec, as `traces`: 18 lines from the pins to the frame, in the README's example. A
piece could draw them, but the copper belongs to the rings' layer and takes the background's ring colour, which a piece does
not know.

## D5. What the piece does not check

A word wider than its chip or its pad is drawn as it is, as in the other pieces; the author sees it on the render. A card grows
with its text. The cells of the two memories are fixed, so a text that would cover the next cell is refused: one character on
a stick, and what fits on the small memory.

The parts have no dark version. `neutralDark` is a ground for banners alone; a banner there would lose the ink lines, and the
command does not refuse it, as for the other pieces without `surface`.

## D6. Parameters

Positions are any finite number; a size goes up to 10000. "From" is the smallest accepted value.

| Piece | Required | Optional, with the default |
|---|---|---|
| `boardChip` | `cx`, `cy`, `width` and `height` from 120 | `pins` the four sides; `word`, `wordSize` 60 (16 to 200); `symbol`, `symbolSize` 160 (from 60) |
| `boardTrace` | `points`, 2 to 40 | `state` |
| `boardPad` | `cx`, `cy` | `r` 36 (from 20); `text`, `textSize` 1.05 x `r` (16 to 200); `state` |
| `boardDoor` | `x`, `top`, `bottom` | `gaps` none, up to 10; `gap` 92 (from 22) |
| `boardSwitch` | `x`, `y` | |
| `boardCard` | `cx`, `cy` | `height` 100 (from 60); `text`; `state` |
| `boardPlug` | `cx`, `cy` | `to` right; `height` 170 (from 100) |
| `boardPort` | `cx`, `cy` | `height` 240 (from 160) |
| `boardSocket` | `cx`, `cy`, `width` and `height` from 30 | |
| `boardStick` | `cx`, `cy`, `cells`, five | a cell's `text`, `state` |
| `boardMemory` | `cx`, `cy`, `cells`, two or three | |

Pins of a chip start 34 from each corner, at a step as near 52 as the side allows, and end 22 from the body (`chipPins`,
`CHIP_PIN`).

The symbols: `arrow`, `book`, `box`, `braces`, `breaker`, `calendar`, `calls`, `catalog`, `checklist`, `clock`, `diagram`,
`document`, `fan`, `feed`, `flask`, `layers`, `list`, `merge`, `metro`, `padlock`, `pipeline`, `router`, `server`, `shapes`,
`shield`, `speaker`.

## D7. What is drawn once stays in its spec

The name tag of `integration-patterns` and the sheet and screen of `spec-driven-development` are each on one cover. Each is that
cover's `custom` object, drawn at the outline of 10; the pieces `nameTag`, `sheet` and `codePanel` have a line of 4 and stay as
they are. The contract of `lsp` is a chip without pins, with its word as `custom`, because the word sits at the top.
