## Purpose

Draws a flow diagram of an approved text from lanes, columns and links, with no coordinate in the spec: one spec, a wide drawing and a standing one for a phone, each checked before it is written.

## ADDED Requirements

### Requirement: Flow spec keys
A spec with `format: "flow"` SHALL have `id`, `title`, `description`, `lanes`, `nodes`, `links` and `main`, may have `text`, and refuses any other key. A lane has `id` and an optional `name`; a node has `id`, `lane`, `col`, `name` and optional `icon`, `note` and `state`; a link has `from`, `to` and optional `words` (a string, or one or two strings) and `back` (a boolean). A missing, unknown or mistyped key is a problem at its JSON path.

#### Scenario: A complete spec
- **WHEN** the `orders-api-delivery` fixture is checked with `--lang pt` and with `--lang en`
- **THEN** it has no problem

#### Scenario: A coordinate is refused
- **WHEN** `nodes[0]` has `x: 40` and the spec has `height: 300`
- **THEN** `height` and `nodes[0].x` are each reported as an unknown key, with the keys that are expected there

#### Scenario: Several problems at once
- **WHEN** `lanes[1]` has no `id`, `nodes[2].col` is `-1` and `links[0].back` is `"yes"`
- **THEN** three problems are printed, for `lanes[1].id`, `links[0].back` and `nodes[2].col`, in that order

### Requirement: Flow spec limits
A flow spec SHALL have 1 to 12 lanes, 2 to 40 nodes, 1 to 80 links and a `col` that is an integer from 0 to 11. A value outside is a problem at its path that names the allowed range. A column or a lane that no node uses takes no room in either drawing.

#### Scenario: Too many nodes
- **WHEN** a spec has 41 nodes
- **THEN** `nodes` is reported as "expected 2 to 40 nodes, found 41"

#### Scenario: An empty column
- **WHEN** every node of a spec is in column 0 or column 2
- **THEN** both drawings are byte-identical to those of the same spec with column 1 in place of column 2

### Requirement: Flow references
Ids of lanes SHALL be unique, and ids of nodes too. A node's `lane`, a link's `from` and `to`, and every entry of `main` SHALL name an existing id. A link SHALL join two different nodes, and two links never join the same two nodes in the same direction. `main` lists at least two nodes, each used once, and every two in a row are joined by a link without `back`. Each break is a problem at the entry's path.

#### Scenario: Unknown node
- **WHEN** `links[3].to` is `"relase"`
- **THEN** `links[3].to` is reported as "no node has the id relase"

#### Scenario: Main path without a link
- **WHEN** `main` is `["feature", "test"]` and no link joins them
- **THEN** `main[1]` is reported as "no link goes from feature to test"

#### Scenario: Repeated link and link to itself
- **WHEN** `links[5]` repeats `links[2]`, and `links[6]` goes from `uat` to `uat`
- **THEN** `links[5]` is reported as a repeat of `links[2]`, and `links[6].to` as a link to its own node

### Requirement: Wide drawing
The wide drawing SHALL put columns left to right and lanes top to bottom. A column is as wide as its widest node. Nodes of the same lane and column stack in the order written. A lane with a `name` is drawn as a panel filled `color.ring` with the name at its top left; a lane without one has no panel. The frame is as wide as the drawing, never under `bodyDiagram.width` (800), with the drawing centred.

#### Scenario: Columns line up
- **WHEN** the `orders-api-delivery` fixture is drawn wide
- **THEN** its three lanes are three panels of the same width, and the boxes of `main`, `release/X.Y.Z` and `tag vX.Y.Z` have the same left edge and the same width

#### Scenario: Stacked nodes and a lane without a name
- **WHEN** the `publish-subscribe` fixture is drawn wide
- **THEN** the queue `order-created-inventory` is under the exchange `order-created`, inside the one panel, `Anypoint MQ`, and the lanes of the API and of the consumers have no panel

#### Scenario: A small drawing
- **WHEN** a spec has two nodes in one column
- **THEN** the frame is 800 wide and the boxes are centred in it at their own size

### Requirement: Width of the wide drawing
When the wide drawing is wider than `bodyDiagram.flow.wideMax` (933), the command SHALL break every name that can break into two rows and lay it out again. When it is still wider, the problem is at `nodes`: "the wide drawing is <width> wide, at most 933: use fewer columns or shorter words", and nothing is written.

#### Scenario: Names broken to fit
- **WHEN** the `publish-subscribe` fixture, whose names on one row need more than 933, is drawn wide
- **THEN** `order-created-` and `inventory` are two rows of one name, and the frame is at most 933 wide

#### Scenario: Too many columns
- **WHEN** a spec has eight columns whose names cannot break
- **THEN** that problem is printed for `nodes`, the command exits 1 and writes nothing

### Requirement: Standing drawing
The standing drawing SHALL be `bodyDiagram.flow.standingWidth` (343) wide, with every node in one column, in the order the lanes are written and, inside a lane, the nodes. Every node has the same width. Sizes of text are the same as in the wide drawing.

#### Scenario: Order of reading
- **WHEN** the `publish-subscribe` fixture is drawn standing
- **THEN** from top to bottom its nodes are the API, the exchange, the three queues in the order written and the three consumers

#### Scenario: A link to the next node and a rail
- **WHEN** the `invalid-message-channel` fixture is drawn standing
- **THEN** the link from the request to the first decision is one straight vertical line, and the link from the first decision to the invalid channel leaves and enters by the right side

### Requirement: Names in rows
A name that does not fit its box SHALL break into at most three rows, after a space, a hyphen or a slash, and never shrinks; a space at the break is not drawn. A row that still does not fit, or a fourth row, is a problem at `nodes[<i>].name`: "does not fit the <layout> drawing: <row>". A `note` and the words of a link break after a space only, with the same limit and their own path.

#### Scenario: A path breaks after a slash
- **WHEN** a node named `` `POST /eip/invoices/requests` `` is drawn standing
- **THEN** its rows are `POST /eip/` and `invoices/requests`, both in the code face

#### Scenario: A word that cannot break
- **WHEN** a node is named with one word of 40 letters
- **THEN** `nodes[<i>].name` is reported as not fitting the standing drawing, the command exits 1 and writes nothing

### Requirement: Letter widths
The room of a text SHALL be computed from the advance widths of the embedded faces (Source Sans 3 Regular and Bold, Source Code Pro Bold), kept in a committed table generated from `fonts/`. A character without an entry counts as the widest entry of its face. `npm test` fails when the table differs from the fonts.

#### Scenario: Table out of date
- **WHEN** one width in the table is changed by hand
- **THEN** the test that compares the table with the fonts fails and names the face and the character

#### Scenario: A character the faces lack
- **WHEN** a node is named `漢字`
- **THEN** its box is as wide as for two characters of the widest entry, and the file is written

### Requirement: Look of a node
A node SHALL be a `color.white` box with rounded corners and one `color.ink` outline, `bodyDiagram.flow.outlineMain` (2.6) wide on the main path and `bodyDiagram.flow.outline` (1.8) elsewhere; its icon on the left; its name in bold `color.ink`, size 16; its note under it, size 14, in `surface.light.muted`. A node without `icon` has its words centred. A text between backticks is drawn in the code face, as "Code in words" says.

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
`state` SHALL be `healthy`, `transitional`, `blocked` or `failure`. It draws a round badge at the box's top right corner, filled with that state's `color.state` token, with its sign in ink (✓, half disc, ❚❚, ✕), drawn as paths. On a `queue` the state belongs to the message: the last cell of the icon takes the colour and a small white badge beside it holds the sign. No other part of the drawing has a colour.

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

### Requirement: Way of a link
A link SHALL cross no box but the two it joins, and never run on top of another link. It takes the first free way of a fixed list: straight, one bend, two bends, around the outside. When none is free the problem is at `links[<i>]`: "no free way from <from> to <to> in the <layout> drawing: move a node to another column or lane", and nothing is written.

#### Scenario: Around a box
- **WHEN** three nodes A, B and C are in one lane, in columns 0, 1 and 2, with links A to B, B to C and A to C
- **THEN** the link from A to C bends around B, and no line of it is inside B's box

#### Scenario: Two links into one box
- **WHEN** the `invalid-message-channel` fixture is drawn wide
- **THEN** its three links into the invalid channel enter by its top, its left side and its bottom, and no two of them share a stretch

#### Scenario: No way left
- **WHEN** a spec stacks eight nodes in one column and joins each of them to every other
- **THEN** at least one link is reported with that problem, the command exits 1 and writes nothing

### Requirement: Words on a drawing
After laying out a drawing the command SHALL report any words that leave the frame, or that touch other words, a box, a lane's name or a link other than their own, at the path of the link, node or lane they come from: "its words touch <what> in the <layout> drawing". Nothing is written while there is one.

#### Scenario: The fixtures are clean
- **WHEN** the four fixtures are drawn in both layouts and both languages
- **THEN** none has a problem

#### Scenario: Words over words
- **WHEN** a test gives the check two link labels whose boxes overlap
- **THEN** one problem is reported, at the path of the later link, naming the other

### Requirement: Both drawings checked
Every run on a `flow` spec SHALL lay out and check the wide and the standing drawing, whichever it writes, and print the problems of both in the usual order. The same spec, language and layout always give the same bytes.

#### Scenario: The phone drawing fails
- **WHEN** a spec whose names fit only the wide drawing is built with `--layout wide`
- **THEN** the problem of the standing drawing is printed, the command exits 1 and writes nothing

#### Scenario: Running twice
- **WHEN** the same command runs twice
- **THEN** the file is byte-identical after both runs

### Requirement: Flow output
The output SHALL be an `svg` with a cover's attributes, `title`, `desc` and LF ending, whose `width`, `height` and `viewBox` are the drawing's own size, on a `color.panel` rect with `rx` `bodyDiagram.radius` (14), with no rings. Its ids use `<id>`, the language when there is one, and `standing` for the standing drawing, so both drawings can be in one page.

#### Scenario: Frame and ids
- **WHEN** the `dead-letter-path` fixture is built with `--lang pt --layout standing`
- **THEN** the root is 343 wide, its `aria-labelledby` is `dead-letter-path-pt-standing-title dead-letter-path-pt-standing-desc`, its first drawn node is the `#F6F3EC` rect, and it holds no `circle` filled or stroked `#EDE8DE`

#### Scenario: Wide ids without a language
- **WHEN** a spec without `text` and with `id: "two-steps"` is built
- **THEN** its `aria-labelledby` is `two-steps-title two-steps-desc`
