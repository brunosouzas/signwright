## MODIFIED Requirements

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

### Requirement: Both drawings checked
Every run on a `flow` spec SHALL lay out and check the wide and the standing drawing, whichever it writes, and print the problems of both in the usual order. The same spec, language, layout and ground always give the same bytes.

#### Scenario: The phone drawing fails
- **WHEN** a spec whose names fit only the wide drawing is built with `--layout wide`
- **THEN** the problem of the standing drawing is printed, the command exits 1 and writes nothing

#### Scenario: Running twice
- **WHEN** the same command runs twice
- **THEN** the file is byte-identical after both runs

## ADDED Requirements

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
