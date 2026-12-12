## ADDED Requirements

### Requirement: Flow diagram tokens
The source SHALL define `bodyDiagram.flow` with `standingWidth` 343, `wideMax` 933, `nameSize` 16, `noteSize` 14, `laneSize` 15, `outline` 1.8, `outlineMain` 2.6, `link` 2 and `linkMain` 3, each of type `dimension`, in units of the drawing. A missing one, or one with another type, is an error.

#### Scenario: Flow token missing
- **WHEN** the source lacks `bodyDiagram.flow.link`
- **THEN** the build fails, names `bodyDiagram.flow.link` as missing, and writes no file

#### Scenario: Flow token with the wrong type
- **WHEN** `bodyDiagram.flow.nameSize` is declared `number`
- **THEN** the build fails, naming `bodyDiagram.flow.nameSize` and the expected type `dimension`, and writes no file

#### Scenario: Flow values
- **WHEN** the tokens are built
- **THEN** `tokens.ts` exports `bodyDiagram.flow` with those nine values, and `tokens.css` has `--ds-body-diagram-flow-standing-width: 343px;`
