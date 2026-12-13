## ADDED Requirements

### Requirement: Board diagram tokens
The source SHALL define `bodyDiagram.board` with `scale` 0.3, of type `number`, and `wideWidth` 3100 and `standingWidth` 1140, of type `dimension`, in units of a board part. A missing one, or one with another type, is an error.

#### Scenario: Board diagram token missing
- **WHEN** the source lacks `bodyDiagram.board.scale`
- **THEN** the build fails, names `bodyDiagram.board.scale` as missing, and writes no file

#### Scenario: Board diagram values
- **WHEN** the tokens are built
- **THEN** `tokens.ts` exports `bodyDiagram.board` with those three values
