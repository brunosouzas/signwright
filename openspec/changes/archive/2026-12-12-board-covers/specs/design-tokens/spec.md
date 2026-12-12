# design-tokens delta: board-covers

## MODIFIED Requirements

### Requirement: Required cover tokens
The source SHALL define `cover` width, height, pillHeight, labelSize, ringStep, ringWidth, ringRadius, traceWidth, tracePadRadius, boardOutline, boardTrace (`dimension`) and labelWeight (`fontWeight`). A missing one, or one with another type, is an error. Values: 800, 420, 36, 19, 28, 2, 90, 5, 8, 10, 22 and 700 (IBM Plex stops at 700).

#### Scenario: Cover token with the wrong type
- **WHEN** `cover.labelWeight` is declared `dimension`
- **THEN** the build fails, naming `cover.labelWeight` and the expected type `fontWeight`, and writes no file

#### Scenario: Measured cover values
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.ts` exports `tokens.cover.width` 800, `height` 420, `pillHeight` 36, `labelSize` 19, `ringStep` 28, `ringWidth` 2, `ringRadius` 90, `traceWidth` 5, `tracePadRadius` 8, `boardOutline` 10, `boardTrace` 22 and `labelWeight` 700

#### Scenario: Board measure missing
- **WHEN** the source has no `cover.boardOutline`
- **THEN** the build fails, naming `cover.boardOutline` as missing, and writes no file
