## MODIFIED Requirements

### Requirement: Required circuit tokens
The source SHALL define the `circuit` group of the Integration Circuit board, in units of the 960 x 540 board: the trace weights `circuit.trace.idle`, `flow` and `branch`, of type `dimension`, with the values 4, 7 and 4; and the background tones `circuit.board.copper` and `circuit.board.fitting`, of type `color`, with the values `#1A1917` and `#2A2825`. A missing one, or one with another type, is an error.

#### Scenario: Circuit token missing
- **GIVEN** a copy of the source without `circuit.trace.flow`
- **WHEN** the build runs
- **THEN** it fails, names `circuit.trace.flow` as missing (type dimension), and writes no file

#### Scenario: Circuit token with the wrong type
- **GIVEN** a copy of the source where `circuit.trace.idle` is declared `number`
- **WHEN** the build runs
- **THEN** it fails, naming `circuit.trace.idle` and the expected type `dimension`, and writes no file

#### Scenario: Circuit values
- **GIVEN** the repository's source
- **WHEN** the build runs
- **THEN** `tokens.ts` exports `tokens.circuit` as exactly trace idle 4, flow 7, branch 4 and board copper `#1A1917`, fitting `#2A2825`, and `tokens.css` has `--ds-circuit-trace-flow: 7px;` and `--ds-circuit-board-copper: #1A1917;`
