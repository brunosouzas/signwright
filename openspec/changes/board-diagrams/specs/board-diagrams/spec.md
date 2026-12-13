## Purpose

The `board` format of the image command: a state diagram or a sequence of a text, placed by hand with the parts of the circuit board, as a wide drawing and a standing one for a phone, from one spec (ADR 0026).

## ADDED Requirements

### Requirement: Board spec keys
A spec with `format: "board"` SHALL have `id`, `title`, `description` and `drawings`, an object with exactly `wide` and `standing`, and MAY have `text`. Each drawing SHALL have `height`, a number from 1 to 20000, and `pieces`, 1 to 200 entries whose `piece` is `stateSign` or starts with `board`. Any other key is an unknown key, and any other piece is reported at its path as "not drawn on a board diagram".

#### Scenario: A drawing missing
- **WHEN** a board spec has only `drawings.wide`
- **THEN** `drawings.standing` is reported as "missing required parameter", the command exits 1 and writes nothing

#### Scenario: A piece of another family
- **WHEN** `drawings.wide.pieces[0]` is a `pill`
- **THEN** `drawings.wide.pieces[0].piece` is reported as "not drawn on a board diagram"

#### Scenario: Cover keys
- **WHEN** a board spec has `rings`, `background` and `custom`
- **THEN** each is reported as an unknown key, at its path

#### Scenario: Empty drawing
- **WHEN** `drawings.standing` has `height: 0` and `pieces: []`
- **THEN** `drawings.standing.height` and `drawings.standing.pieces` are reported

### Requirement: Board diagram output
The output SHALL be an `svg` with a cover's attributes, `title`, `desc` and LF ending. Its `viewBox` is the drawing's width (`bodyDiagram.board.wideWidth` or `standingWidth`) and `height`, and its `width` and `height` are those times `bodyDiagram.board.scale`. It has a `color.panel` rect whose corners show at `bodyDiagram.radius`, no rings, and the pieces in order, clipped by the frame. Its ids are those of "Flow output".

#### Scenario: The two frames
- **WHEN** the `board-circuit-breaker-states` fixture is built with `--lang en`, then also with `--layout standing`
- **THEN** the roots are 930 and 342 wide, with `viewBox` widths 3100 and 1140, and their ids start with `board-circuit-breaker-states-en-` and `board-circuit-breaker-states-en-standing-`

#### Scenario: Lowest frame
- **WHEN** a drawing has `height: 1`
- **THEN** the root is 0.3 high and the command writes it

### Requirement: Both board drawings checked
Every run on a `board` spec SHALL check the wide and the standing drawing, whichever it writes, and print the problems of the wide one before those of the standing one, each at its JSON path. The same spec, language and layout SHALL always give the same bytes.

#### Scenario: The phone drawing fails
- **WHEN** a spec whose standing drawing has a label wider than its room is built with `--layout wide`
- **THEN** that problem is printed at `drawings.standing.pieces[<i>].lines[<j>]`, the command exits 1 and writes nothing

#### Scenario: Running twice
- **WHEN** the same command runs twice
- **THEN** the file is byte-identical after both runs

### Requirement: Board panel
`boardPanel` SHALL draw a white rect with round corners at (`x`, `y`), `width` by `height`, each at least 120, with the outline of a board part. It has no pin and no dot, so it is never read as an application.

#### Scenario: A state's body
- **WHEN** a panel of 700 by 500 is drawn
- **THEN** its body is one white rect with an ink stroke of 10, and its `text` is empty

#### Scenario: Too small
- **WHEN** a panel has `width: 119`
- **THEN** it throws `RangeError` naming `boardPanel: width`

### Requirement: Board arrow
`boardArrow` SHALL draw an ink line of `cover.boardOutline` through 2 to 20 `points`, each step along one axis, its bends rounded at 33 or at half the shorter step when that is less, with a filled head at the last point. A step off the axes, or a last step shorter than the head (40), is refused at its point.

#### Scenario: A way around
- **WHEN** an arrow has the points `[0, 0]`, `[0, 200]`, `[900, 200]`, `[900, 0]`
- **THEN** its line has two round bends and stops where the head starts, and the head's tip is at `[900, 0]`

#### Scenario: A step off the axes
- **WHEN** an arrow has the points `[0, 0]`, `[100, 50]`
- **THEN** it throws `RangeError` naming `boardArrow: points[1]`

#### Scenario: No room for the head
- **WHEN** the last step of an arrow is 39 long
- **THEN** it is refused at that point

### Requirement: Board label
`boardLabel` SHALL draw 1 to 6 `lines` down from the baseline (`x`, `y`), 1.28 of `size` apart, at `size` (47 by default, 40 to 200), by `anchor` (`start` by default, `middle`, `end`), regular or `bold`, in the `tone` `ink` (default), `muted`, `blocked` or `failure`. Text between backticks is in the code face. `turn: "up"` turns it to read upwards around (`x`, `y`). `backdrop: true` puts a `color.panel` rect behind each line, 24 wider on each side.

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

### Requirement: Room of the words
A `boardLabel` MAY have `room`, the width its lines may take in units. In a board diagram a line wider than it SHALL be reported at its path as "needs <n>, has <room>", both rounded up to a whole unit. A line that leaves the drawing's frame, its turn and anchor counted, SHALL be reported there as "leaves the frame". Widths come from the table of "Letter widths".

#### Scenario: One language does not fit
- **WHEN** a label with `room: 400` has a line 372 wide in Portuguese and 425 in English
- **THEN** with `--lang pt` nothing is reported, and with `--lang en` the line is reported as "needs 425, has 400"

#### Scenario: Out of the frame
- **WHEN** a label of the standing drawing starts at `x: 1000` with a line 200 wide
- **THEN** the line is reported as "leaves the frame"

### Requirement: Smallest words of a board diagram
In a board diagram every label SHALL show at 12 px or more: its `size` is at least 47 in the wide drawing, which a page shows at 800, and 40 in the standing one. A smaller one SHALL be reported at its `size` as "shows under 12 px: at least <n>".

#### Scenario: Small words in the wide drawing
- **WHEN** a label with `size: 46` is in both drawings
- **THEN** only `drawings.wide.pieces[<i>].size` is reported, as "shows under 12 px: at least 47"

### Requirement: Board diagram examples
The repository SHALL hold two board diagrams as examples, `board-circuit-breaker-states` and `board-circuit-breaker-sequence`, each with goldens of both drawings in Portuguese and English, in the words of the published article.

#### Scenario: Goldens
- **WHEN** the test builds the two specs in both languages and layouts
- **THEN** each of the eight outputs is byte for byte its golden

#### Scenario: Every word on a phone
- **WHEN** the words of the two drawings of a spec are compared, line breaks and the punctuation that joins a title aside
- **THEN** the standing drawing has every word of the wide one

#### Scenario: Colour only with its sign
- **WHEN** the fills of `color.state` in the eight outputs are listed
- **THEN** each belongs to a switch, a port or a card that also draws that state's sign
