# board-diagrams Specification

## Purpose
The `board` format of the image command: a state diagram or a sequence of a text, placed by hand with the parts of the circuit board, as a wide drawing and a standing one for a phone, from one spec (ADR 0026).

## Requirements

### Requirement: Board spec keys
A spec with `format: "board"` SHALL have `id`, `title`, `description` and `drawings`, an object with exactly `wide` and `standing`, and MAY have `text`. Each drawing SHALL have `height`, a number from 1 to 20000, and `pieces`, 1 to 200 entries whose `piece` is one of the eleven board parts, `boardPanel`, `boardArrow` or `boardLabel`. Any other key is an unknown key. A piece of another family is reported at its `piece` as "not drawn on a board diagram"; a name of no piece, as in a cover.

#### Scenario: A drawing missing
- **WHEN** a board spec has only `drawings.wide`
- **THEN** `drawings.standing` is reported as "missing required parameter", the command exits 1 and writes nothing

#### Scenario: A piece of another family
- **WHEN** `drawings.wide.pieces[0]` is a `pill`
- **THEN** `drawings.wide.pieces[0].piece` is reported as "not drawn on a board diagram"

#### Scenario: No piece at all
- **WHEN** `drawings.wide.pieces` holds `{ "piece": "boardRocket" }`, `{}` and `3`, and `drawings.standing` is `[]`
- **THEN** one problem is printed for each: `drawings.standing`, `drawings.wide.pieces[0].piece` as an unknown piece, `drawings.wide.pieces[1].piece` as missing and `drawings.wide.pieces[2]`

#### Scenario: Cover keys
- **WHEN** a board spec has `rings`, `background` and `custom`
- **THEN** each is reported as an unknown key, at its path

#### Scenario: Empty drawing
- **WHEN** `drawings.standing` has `height: 0` and `pieces: []`
- **THEN** `drawings.standing.height` and `drawings.standing.pieces` are reported

### Requirement: Board diagram output
The output SHALL be an `svg` with a cover's attributes, `title`, `desc` and LF ending. Its `viewBox` is the drawing's width (`bodyDiagram.board.wideWidth` or `standingWidth`) and `height`, and its `width` and `height` are those times `bodyDiagram.board.scale`. It has a `color.panel` rect whose corners show at `bodyDiagram.radius`, no rings, then the shapes of the pieces in order, then their words in order, so a word is over every shape. Its ids are those of "Flow output".

#### Scenario: The two frames
- **WHEN** the `board-circuit-breaker-states` fixture is built with `--lang en`, then also with `--layout standing`
- **THEN** the roots are 930 and 342 wide, with `viewBox` widths 3100 and 1140, and their ids start with `board-circuit-breaker-states-en-` and `board-circuit-breaker-states-en-standing-`

#### Scenario: Lowest frame
- **WHEN** a drawing has `height: 1`
- **THEN** the root is 0.3 high and the command writes it

### Requirement: Board checks in order
Every run on a `board` spec SHALL check both drawings, whichever it writes, in two steps: the keys and the parameters of every piece, the room of its words included; then the frame and the size of the words. The second runs only when the first found nothing. Each step prints all of its problems in the usual order ("Every spec problem at once"), so `drawings.standing` comes before `drawings.wide`. The same spec, language and layout SHALL always give the same bytes.

#### Scenario: Both drawings have a problem
- **WHEN** `drawings.wide.pieces[0]` and `drawings.standing.pieces[4]` are labels wider than their room
- **THEN** both are printed, the standing one first

#### Scenario: Room before size
- **WHEN** a label has a line wider than its room, and another has `size: 39`
- **THEN** only the first is printed; once it is fixed, a second run prints the second

#### Scenario: The phone drawing fails
- **WHEN** a spec whose standing drawing has a label wider than its room is built with `--layout wide`
- **THEN** that problem is printed at `drawings.standing.pieces[<i>].lines[<j>]`, the command exits 1 and writes nothing

#### Scenario: Running twice
- **WHEN** the same command runs twice
- **THEN** the file is byte-identical after both runs

### Requirement: Board panel
`boardPanel` SHALL draw a white rect with round corners at (`x`, `y`), `width` by `height`, each at least 120, with a corner of 33 and the outline of a board part. It has no pin and no dot, so it is never read as an application.

#### Scenario: A state's body
- **WHEN** a panel of 700 by 500 is drawn
- **THEN** its body is one white rect with an ink stroke of 10, and its `text` is empty

#### Scenario: Too small
- **WHEN** a panel has `width: 119`
- **THEN** it throws `RangeError` naming `boardPanel: width`

### Requirement: Board arrow
`boardArrow` SHALL draw an ink line of `cover.boardOutline` through 2 to 20 `points`, with a filled head 40 long and 44 wide whose tip is the last point. The line ends where the head starts. A bend is rounded at 33, or at half the shorter of its two steps when that is less, the last step counted without the head. A step runs along one axis and never back over the one before, and the last is at least 40 long; each break is refused at its point.

#### Scenario: A way around
- **WHEN** an arrow has the points `[0, 0]`, `[0, 200]`, `[900, 200]`, `[900, 0]`
- **THEN** its line has two round bends of 33 and ends at `[900, 40]`, and the head's tip is at `[900, 0]`

#### Scenario: A short last step after a bend
- **WHEN** the last step of an arrow is 50 long, after a bend
- **THEN** that bend is rounded at 5, and with a last step of 40 the corner is square

#### Scenario: A step off the axes
- **WHEN** an arrow has the points `[0, 0]`, `[100, 50]`, or `[0, 0]`, `[0, 0]`
- **THEN** it throws `RangeError` naming `boardArrow: points[1]`

#### Scenario: A step back
- **WHEN** an arrow has the points `[0, 0]`, `[200, 0]`, `[100, 0]`
- **THEN** it is refused at `points[2]`

#### Scenario: No room for the head
- **WHEN** the last step of an arrow is 39 long
- **THEN** it is refused at that point

### Requirement: Board label
`boardLabel` SHALL draw 1 to 6 `lines` down from the baseline (`x`, `y`), 1.28 of `size` apart, at `size` (47 by default, 16 to 200), by `anchor` (`start` by default, `middle`, `end`), regular or `bold`, in the `tone` `ink` (default), `muted` (`surface.light.muted`), `blocked` or `failure` (`brand.light`). Text between backticks is in the code face, as in a flow diagram. `turn: "up"` turns it to read upwards around (`x`, `y`).

#### Scenario: Code in words
- **WHEN** a label has the line "(`resetTimeout`)"
- **THEN** the name is in the code face, the parentheses in the sans, and no backtick is drawn

#### Scenario: A tone that is a fill
- **WHEN** a label has `tone: "blocked"`
- **THEN** its words are `brand.light.blocked`, never `color.state.blocked`

#### Scenario: Turned label
- **WHEN** a label has `turn: "up"`
- **THEN** its group is turned by -90 degrees around its `x` and `y`

#### Scenario: Wrong lines
- **WHEN** a label has `lines: []`, then seven lines, then an empty one
- **THEN** each is refused, at `lines`, `lines` and `lines[0]`

### Requirement: Backdrop of a label
With `backdrop: true` a `boardLabel` SHALL draw a `color.panel` rect behind each line, 48 wider than it on each side, from 0.8 of `size` over its baseline to 0.25 under it, turned with the label. It is a shape, so it covers the arrow placed before it and no word.

#### Scenario: Words on an arrow
- **WHEN** a label with `backdrop: true` comes after an arrow that runs under its line
- **THEN** the arrow shows up to 48 from each end of the words

### Requirement: Room of the words
A `boardLabel` SHALL have `room`, the width its lines may take in units. A line wider than it is refused at its path as "needs <n>, has <room>", the first rounded up to a whole unit and the second down. Widths come from the table of "Letter widths".

#### Scenario: One language does not fit
- **WHEN** a label with `room: 400` has a line 371.2 wide in Portuguese and 424.3 in English
- **THEN** with `--lang pt` nothing is reported, and with `--lang en` the line is reported as "needs 425, has 400"

#### Scenario: A hair too wide
- **WHEN** a line is 400.7 wide and `room` is 400.2
- **THEN** it is reported as "needs 401, has 400"

#### Scenario: Room forgotten
- **WHEN** a label has no `room`
- **THEN** it is reported there as "missing required parameter"

### Requirement: Words of a board diagram
In a board diagram every word SHALL show at 12 px or more: 47 units in the wide drawing, which a page shows at 800, and 40 in the standing one. Smaller ones are reported as "shows under 12 px: at least <n>" at the parameter that sets them: a label's `size`, a chip's `wordSize`, a pad's `textSize` (its `r` when that is not given), a card's `height`. A line of a label out of the frame, with its anchor, turn and the height of "Backdrop of a label", is reported at its path as "leaves the frame".

#### Scenario: Small words in the wide drawing
- **WHEN** a label with `size: 46` is in both drawings
- **THEN** only `drawings.wide.pieces[<i>].size` is reported, as "shows under 12 px: at least 47"

#### Scenario: Small words on a part
- **WHEN** the standing drawing has a chip with a word at `wordSize: 39`, a card with a text and `height: 60`, and a pad with a text and neither `r` nor `textSize`
- **THEN** `wordSize`, `height` ("shows under 12 px: at least 65") and the pad's `r` ("at least 39") are reported

#### Scenario: Out of the frame
- **WHEN** a label of the standing drawing starts at `x: 1000` with a line 200 wide, another has its baseline at `y: 10`, and a turned one is longer than the drawing is high
- **THEN** each line is reported as "leaves the frame"

### Requirement: Board diagram examples
The repository SHALL hold two board diagrams as examples, `board-circuit-breaker-states` and `board-circuit-breaker-sequence`, each with goldens of both drawings in Portuguese and English, in the words of the published article.

#### Scenario: Goldens
- **WHEN** the test builds the two specs in both languages and layouts
- **THEN** each of the eight outputs is byte for byte its golden

#### Scenario: Every word on a phone
- **WHEN** the words of the two drawings of a spec are compared, line breaks and the punctuation that joins a title aside
- **THEN** the standing drawing has every word of the wide one

#### Scenario: Colour only with its sign
- **WHEN** the fills and strokes of `color.state` in the eight outputs are listed
- **THEN** each belongs to a switch or a port that also draws that state's sign
