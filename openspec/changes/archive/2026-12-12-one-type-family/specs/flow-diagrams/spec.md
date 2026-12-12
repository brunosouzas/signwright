## MODIFIED Requirements

### Requirement: Letter widths
The room of a text SHALL be computed from the advance widths of IBM Plex Sans Regular and Bold and IBM Plex Mono Regular and Bold, at the characters U+0020 to U+02FF, kept in a committed table generated from `fonts/`. A character outside the table counts as one em. Kerning is not counted. `npm test` fails when the table differs from the fonts.

#### Scenario: Table out of date
- **WHEN** one width in the table is changed by hand
- **THEN** the test that compares the table with the fonts fails and names the face and the character

#### Scenario: A character outside the table
- **WHEN** the text `漢字` is measured at size 16
- **THEN** its width is 32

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
