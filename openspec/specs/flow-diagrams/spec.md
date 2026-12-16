# flow-diagrams Specification

## Purpose
Draws a flow diagram of an approved text from lanes, columns and links, with no coordinate in the spec: one spec, a wide drawing and a standing one for a phone, each checked before it is written.

## Requirements

### Requirement: Flow spec keys
A `format: "flow"` spec SHALL have `id`, `title`, `description`, `lanes`, `nodes`, `links` and `main`, may have `text`, and refuses any other key. A lane has `id`, optional `name`; a node `id`, `lane`, `col`, `name`, optional `row` (default 0), `icon`, `note`, `state`; a link `from`, `to`, optional `words` (one or two strings) and `back` (a boolean). An id of a lane or node is a safe slug; `name`, `note` and `words` are not empty. A missing, unknown or mistyped key is a problem at its path.

#### Scenario: A coordinate is refused
- **WHEN** `nodes[0]` has `x: 40` and the spec has `height: 300`
- **THEN** `height` and `nodes[0].x` are each reported as an unknown key, with the keys that are expected there

#### Scenario: Empty name
- **WHEN** `nodes[0].name` is `""` and `links[0].words` is `[]`
- **THEN** `links[0].words` and `nodes[0].name` are each reported

### Requirement: Flow spec limits
A flow spec SHALL have 1 to 12 lanes, 2 to 40 nodes, 1 to 80 links, a `col` that is an integer from 0 to 11 and a `row` from 0 to 11. A value outside is a problem at its path that names the allowed range. A column, a row or a lane that no node uses takes no room in either drawing.

#### Scenario: Too many nodes
- **WHEN** a spec has 41 nodes
- **THEN** `nodes` is reported as "expected 2 to 40 nodes, found 41"

#### Scenario: An empty column
- **WHEN** every node of a spec is in column 0 or column 2
- **THEN** both drawings are byte-identical to those of the same spec with column 1 in place of column 2

### Requirement: Flow references
Ids of lanes SHALL be unique, and ids of nodes too. A node's `lane`, a link's `from` and `to` and each entry of `main` name an existing id. Two nodes never share lane, column and row. A link joins two different nodes, and no two links join the same nodes in the same direction. `main` lists at least two nodes, each once, and every two in a row are joined by a link without `back`. Each break is a problem at the entry's path.

#### Scenario: Unknown node
- **WHEN** `links[3].to` is `"relase"`
- **THEN** `links[3].to` is reported as "no node has the id relase"

#### Scenario: Main path without a link
- **WHEN** `main` is `["feature", "test"]` and no link joins them
- **THEN** `main[1]` is reported as "no link goes from feature to test"

#### Scenario: Repeated link and link to itself
- **WHEN** `links[5]` repeats `links[2]`, and `links[6]` goes from `uat` to `uat`
- **THEN** `links[5]` is reported as a repeat of `links[2]`, and `links[6].to` as a link to its own node

#### Scenario: Two nodes in one place
- **WHEN** `nodes[4]` has the lane, the column and the row of `nodes[1]`
- **THEN** `nodes[4]` is reported as "in the same place as nodes[1]: give it another row or col"

### Requirement: Flow checks in order
A flow spec SHALL be checked in three steps: its keys and limits, then its references, then its two drawings. A step runs only when the one before found nothing, and prints all of its problems in the usual order.

#### Scenario: Several keys at once
- **WHEN** `lanes[1]` has no `id`, `nodes[2].col` is `-1` and `links[0].back` is `"yes"`
- **THEN** exactly three problems are printed, for `lanes[1].id`, `links[0].back` and `nodes[2].col`, in that order, and none about a reference

#### Scenario: References before drawings
- **WHEN** a link names an unknown node and a name fits neither drawing
- **THEN** only the link's problem is printed

### Requirement: Wide drawing
The wide drawing SHALL put columns left to right, lanes top to bottom and a lane's rows top to bottom inside it. Every box fills its column, whose width is that of its widest node, and its row, whose height is that of its tallest. A lane with a `name` is drawn as a panel filled `color.ring`, as wide as the drawing, with the name at its top; a lane without one has no panel. The frame is as wide as the drawing, never under `bodyDiagram.width` (800), with the drawing centred.

#### Scenario: Columns line up
- **WHEN** the `orders-api-delivery` fixture is drawn wide
- **THEN** its three lanes are three panels of the same width, and the boxes of `main`, `release/X.Y.Z` and `tag vX.Y.Z` have the same left edge and the same width

#### Scenario: Rows of a lane and a lane without a name
- **WHEN** the `publish-subscribe` fixture is drawn wide
- **THEN** the exchange is above the three queues, which share one top edge, all four inside the one panel, `Anypoint MQ`, and the lanes of the API and of the consumers have no panel

#### Scenario: A small drawing
- **WHEN** a spec has two nodes in one column
- **THEN** the frame is 800 wide, and the distance from each side of the boxes to the frame is the same

### Requirement: Width of the wide drawing
When the wide drawing is wider than `bodyDiagram.flow.wideMax` (933), the command SHALL break names until it fits, one column at a time: the widest column that gets narrower when the names that set its width take one more row. Other names stay whole. When no column gets narrower the problem is at `nodes`: "the wide drawing is <width> wide, at most 933: use fewer columns or shorter words".

#### Scenario: Only the name that sets a width breaks
- **WHEN** the `publish-subscribe` fixture is drawn wide
- **THEN** `order-created-` and `inventory` are two rows of one name, `order-created-payment` is one row, and the frame is at most 933 wide

#### Scenario: A drawing that already fits
- **WHEN** the `orders-api-delivery` fixture is drawn wide in en
- **THEN** every name is in one row

#### Scenario: One name over the limit
- **WHEN** the same fixture is drawn wide in pt, whose words are wider
- **THEN** only `release/X.Y.Z` breaks, after the slash, and the frame is at most 933 wide

#### Scenario: Too many columns
- **WHEN** a spec has eight columns, each with a name of 13 letters that cannot break
- **THEN** that problem is printed for `nodes`, the command exits 1 and writes nothing

### Requirement: Standing drawing
The standing drawing SHALL be `bodyDiagram.flow.standingWidth` (343) wide, with every node in one column and of one width, in the order the lanes are written and, inside a lane, the order the nodes are written; `col` and `row` do not count. A lane with a name is a panel there too. Sizes of text are those of the wide drawing.

#### Scenario: Order of reading
- **WHEN** the `publish-subscribe` fixture is drawn standing
- **THEN** from top to bottom its nodes are the API, the exchange, the three queues in the order written and the three consumers, and only the exchange and the queues are on a panel

### Requirement: Names in rows
A text wider than its room SHALL break into at most three rows and never shrink: a name after a space, a hyphen or a slash, a note or a link's words after a space only. Of the ways to break it, the one with the fewest rows wins, then the fewest breaks not after a space, then the narrowest widest row, then the earliest break. No row has under three characters, and a space at a break is not drawn. A text with no such way is a problem at its path: "does not fit the <layout> drawing".

#### Scenario: A path in three rooms
- **WHEN** `` `POST /eip/invoices/requests` `` (size 16) is broken for rooms of 242, 200 and 160
- **THEN** the rows are `POST` and `/eip/invoices/requests`; `POST /eip/` and `invoices/requests`; `POST`, `/eip/invoices/` and `requests`

#### Scenario: A space before a hyphen
- **WHEN** `` `Content-Type` é JSON? `` is broken for a room of 120
- **THEN** the rows are `Content-Type` and `é JSON?`, and only the first is in the code face

#### Scenario: A word that cannot break
- **WHEN** a node is named with one word of 40 letters
- **THEN** `nodes[<i>].name` is reported as not fitting the standing drawing, the command exits 1 and writes nothing

### Requirement: Letter widths
The room of a text SHALL be computed from the advance widths of IBM Plex Sans Regular and Bold and IBM Plex Mono Regular and Bold, at the characters U+0020 to U+02FF, kept in a committed table generated from `fonts/`. A character outside the table counts as one em. Kerning is not counted. `npm test` fails when the table differs from the fonts.

#### Scenario: Table out of date
- **WHEN** one width in the table is changed by hand
- **THEN** the test that compares the table with the fonts fails and names the face and the character

#### Scenario: A character outside the table
- **WHEN** the text `漢字` is measured at size 16
- **THEN** its width is 32

### Requirement: Look of a node
A node SHALL be a `color.white` box with rounded corners and one `color.ink` outline, `bodyDiagram.flow.outlineMain` (2.6) wide on the main path and `bodyDiagram.flow.outline` (1.8) elsewhere; its icon on the left; its name in bold `color.ink`, size 16; its note under it, size 14, in `surface.light.muted`. A node without `icon` has its words centred. A run between backticks, in a name, a note or a link's words, is drawn in the code face at the weight of its row.

#### Scenario: Main path and the rest
- **WHEN** the `orders-api-delivery` fixture is drawn
- **THEN** the box of `release/X.Y.Z` has the outline 2.6 and the box of `TEST` the outline 1.8, both `#121212` on `#FFFFFF`

#### Scenario: Colour by kind is refused
- **WHEN** a node has `fill: "color.state.healthy"`
- **THEN** `nodes[<i>].fill` is reported as an unknown key

### Requirement: Icons of a node
`icon` SHALL be one of `application`, `branch`, `decision`, `done`, `exchange`, `person`, `queue`, `server`, `store` and `tag`, each a line drawing in `color.ink` at stroke 2 in a 24 x 24 box. Any other name is a problem at its path that lists the ten.

#### Scenario: Each icon
- **WHEN** a spec with one node per icon is drawn
- **THEN** each node holds its own icon, and no icon has a fill other than `none`

#### Scenario: Unknown icon
- **WHEN** a node has `icon: "database"`
- **THEN** `nodes[<i>].icon` is reported as "expected one of application, branch, decision, done, exchange, person, queue, server, store, tag"

### Requirement: State of a node
`state` SHALL be `healthy`, `transitional`, `blocked` or `failure`. It draws a round badge at the box's top right corner, filled with that state's `color.state` token, with its sign in ink (✓, half disc, ❚❚, ✕), drawn as paths. On a `queue` the state belongs to the message: the last cell of the icon takes the colour and a small white badge over it holds the sign. No other part of the drawing has a colour.

#### Scenario: A parked message
- **WHEN** the `dead-letter-path` fixture, whose DLQ has `state: "blocked"`, is drawn
- **THEN** the last cell of that queue's icon is `#FF8A3D`, its badge is white, and its box stays `#FFFFFF` with the outline in `#121212`

#### Scenario: Role is not a state
- **WHEN** a node has `state: "caller"`
- **THEN** `nodes[<i>].state` is reported as "expected one of healthy, transitional, blocked, failure"

### Requirement: Look of a link
A link SHALL be horizontal and vertical lines with rounded bends and one filled arrow head that touches the box it enters. On the main path it is `color.ink`, `bodyDiagram.flow.linkMain` (3) wide; any other is `surface.light.muted`, `bodyDiagram.flow.link` (2) wide; a link with `back: true` is dashed. The first string of `words` is bold, size 14, `color.ink`; the second is regular, size 14, `surface.light.muted`.

#### Scenario: Three kinds of link
- **WHEN** the `orders-api-delivery` fixture is drawn
- **THEN** `feature` to `main` is ink and 3 wide, `main` to `test` is muted and 2 wide, and `prod` to `main` is muted, 2 wide and the only dashed one

#### Scenario: No words
- **WHEN** a link has no `words`
- **THEN** it is drawn with no text node

### Requirement: Way of a link in the wide drawing
A link of the wide drawing SHALL cross no state badge and no box but the two it joins, pass at least 8 from any other and never run on, or within 12 of, a parallel stretch of another link. Two links may cross. It takes the first free way of the list in design.md D5. When none is free the problem is at `links[<i>]`: "no free way from <from> to <to> in the wide drawing: move a node to another column or row".

#### Scenario: Around a box
- **WHEN** three nodes A, B and C are in one lane, in columns 0, 1 and 2, with links A to B, B to C and A to C
- **THEN** the link from A to C goes under B, no stretch of it is inside B's box, and all of it is inside the frame

#### Scenario: Three links into one box
- **WHEN** the `invalid-message-channel` fixture is drawn wide
- **THEN** its three links into the invalid channel enter by its top, its left side and its bottom

#### Scenario: A link that goes back
- **WHEN** the `orders-api-delivery` fixture is drawn wide
- **THEN** the link from `PROD` to `main` leaves by the right side, goes up outside the panels and enters `main` by its top

#### Scenario: No way left
- **WHEN** a spec has eight nodes in one column, one per row, each joined to every one under it
- **THEN** at least one link is reported with that problem, the command exits 1 and writes nothing

### Requirement: Way of a link in the standing drawing
In the standing drawing a link to the next node SHALL run straight down when both are in one lane or neither lane has a name. Any other runs on a rail: at the left when it is part of the main path, at the right otherwise. Two links share a rail only when they leave the same node, enter the same node or have no box in common from the first box of each to its last. Over six rails is a problem at `links`: "the standing drawing needs <n> rails, at most 6".

#### Scenario: Straight links and a shared rail
- **WHEN** the `invalid-message-channel` fixture is drawn standing
- **THEN** the link from the request to the first decision is one straight stretch, and the three links into the invalid channel share one rail at the right

#### Scenario: Into a named lane
- **WHEN** the `publish-subscribe` fixture is drawn standing
- **THEN** the link from the API to the exchange runs on the left rail, and the panel's name is between the two boxes

#### Scenario: Too many rails
- **WHEN** a spec has fourteen nodes and links that join the first to the eighth, the second to the ninth and so on to the fourteenth
- **THEN** `links` is reported as "the standing drawing needs 7 rails, at most 6", the command exits 1 and writes nothing

### Requirement: Name of a lane
The name of a lane SHALL be in one row at the top left of its panel, and no link runs over it. In the wide drawing it starts after a link that passes there, and the panels are widened until the widest name fits. In the standing drawing a name wider than the boxes is a problem at `lanes[<i>].name`: "does not fit the standing drawing".

#### Scenario: A link over the name
- **WHEN** two boxes are in column 0, the lower one in a lane named `branch de release`, and a link joins them
- **THEN** in the wide drawing the link is one straight stretch, the name starts at its right, and the name is inside the panel

#### Scenario: A name wider than a phone
- **WHEN** a lane has a name of 49 letters `m`
- **THEN** `lanes[<i>].name` is reported as not fitting the standing drawing, the command exits 1 and writes nothing

### Requirement: Words on a drawing
Words of a link SHALL take the first place of the list in design.md D6 where they stay inside the frame and touch no box or its badge, no lane name, no other words and no link, their own included. With no such place the problem is at `links[<i>].words`: "touch <what> in the <layout> drawing", where <what> is `the frame`, `the box <id>`, `the lane <id>`, `the words of <from>-<to>`, `a link` or `their own link`, the first found in that order at the first place.

#### Scenario: The fixtures are clean
- **WHEN** the four fixtures are drawn in both layouts and both languages
- **THEN** none has a problem

#### Scenario: Words move to the other side
- **WHEN** the `dead-letter-path` fixture is drawn wide
- **THEN** the words of the delivery are at the left of its link and those of the NACK at the right of theirs

#### Scenario: Words off their own link
- **WHEN** a link with a bend has words longer than its first stretch
- **THEN** in the wide drawing the words take a later place, and no stretch of their own link runs through them

#### Scenario: Words over words
- **WHEN** a test gives the check two link labels whose places overlap
- **THEN** one problem is reported, at the path of the later link, naming the other

### Requirement: Both drawings checked
Every run on a `flow` spec SHALL lay out and check the wide and the standing drawing, whichever it writes, and print the problems of both in the usual order. The same spec, language, layout and ground always give the same bytes.

#### Scenario: The phone drawing fails
- **WHEN** a spec whose names fit only the wide drawing is built with `--layout wide`
- **THEN** the problem of the standing drawing is printed, the command exits 1 and writes nothing

#### Scenario: Running twice
- **WHEN** the same command runs twice
- **THEN** the file is byte-identical after both runs

### Requirement: Flow output
The output SHALL be an `svg` with a cover's attributes, `title`, `desc` and LF ending, whose `width`, `height` and `viewBox` are the drawing's own size, on a rect with `rx` `bodyDiagram.radius` (14) filled with the ground's colour ("Ground of a flow drawing"), with no rings. Its ids use `<id>`, the language when there is one, `standing` for the standing drawing and `dark` for the dark ground, in that order, so every drawing can be in one page.

#### Scenario: Frame and ids
- **WHEN** the `dead-letter-path` fixture is built with `--lang pt --layout standing`
- **THEN** the root is 343 wide, its `aria-labelledby` is `dead-letter-path-pt-standing-title dead-letter-path-pt-standing-desc`, its first drawn node is the `#F6F3EC` rect, and it holds no `circle` filled or stroked `#EDE8DE`

#### Scenario: Wide ids without a language
- **WHEN** a spec without `text` and with `id: "two-steps"` is built
- **THEN** its `aria-labelledby` is `two-steps-title two-steps-desc`

#### Scenario: Dark ids
- **WHEN** the `dead-letter-path` fixture is built with `--lang pt --layout standing --surface dark`, and with `--lang pt --surface dark`
- **THEN** the first `aria-labelledby` is `dead-letter-path-pt-standing-dark-title dead-letter-path-pt-standing-dark-desc`, the second `dead-letter-path-pt-dark-title dead-letter-path-pt-dark-desc`

### Requirement: Ground of a flow drawing
A flow drawing SHALL be drawn on the light ground (default) or the dark ground. The ground rect is `color.panel` on light and `surface.dark.background` on dark; a lane's panel is `color.ring` on light and `surface.dark.panel` on dark, replacing the colour "Wide drawing" names. A light file is byte-identical to one built without a ground. The layout, its checks and every size are the same on both grounds.

#### Scenario: Light by default
- **WHEN** the `orders-api-delivery` fixture is built with `--lang pt`, then with `--lang pt --surface light`
- **THEN** both files are byte-identical and equal the wide golden

#### Scenario: Same geometry on dark
- **WHEN** the `dead-letter-path` fixture is laid out and drawn on light and on dark, wide and standing
- **THEN** each pair has equal width and height and the same number of nodes with equal geometry attributes, the dark first rect is `#121110`, its lane panels `#1D1C1A`, and no colour of the dark drawing is `#F6F3EC` or `#EDE8DE`

### Requirement: Boxes on the dark ground
On the dark ground these colours SHALL replace those of "Look of a node", "Icons of a node" and "State of a node" for the box: a box is filled `surface.dark.grid` and outlined `surface.dark.muted`, at the light widths; its icon strokes are `surface.dark.muted`; a name is `surface.dark.text`, a note `surface.dark.muted`. A state's badge and sign keep their light colours; a held queue cell is drawn over the icon, outlined `color.ink`.

#### Scenario: Dark boxes
- **WHEN** the `dead-letter-path` fixture is built with `--lang en --surface dark`
- **THEN** every box is `#3B3834` outlined `#ADA79D`, the DLQ's last cell is `#FF8A3D` outlined `#121212` after the icon's strokes, under a `#FFFFFF` badge outlined `#121212`, `#121212` appears only in that cell, the state badges and their signs, the name rows are `#F1EEE8` and the note rows `#ADA79D`

#### Scenario: A box without icon or note on dark
- **WHEN** a two-node spec, one of whose nodes has no `icon` and no `note`, is built with `--surface dark`
- **THEN** that node's name is centred in `#F1EEE8`, and its box holds no `#ADA79D` stroke other than its outline

### Requirement: Links and words on the dark ground
On the dark ground these colours SHALL replace those of "Look of a link": a main-path link, its head and the bold words of a link are `surface.dark.text`; other links, their heads, regular words and lane names are `surface.dark.muted`. Widths and dashes are the light ones.

#### Scenario: Dark links and words
- **WHEN** the `dead-letter-path` fixture is built with `--lang en --surface dark`
- **THEN** the `delivery` link is `#F1EEE8` and 3 wide, the `NACK` link is `#ADA79D`, 2 wide and dashed, the word `NACK` is `#F1EEE8` and bold, and the lane name `Anypoint MQ` is `#ADA79D`

#### Scenario: A link without words on dark
- **WHEN** the `dead-letter-path` fixture is built with `--lang en --surface dark`
- **THEN** the link from `dlq` to `own`, which has no words, is `#ADA79D` with no text node beside it
