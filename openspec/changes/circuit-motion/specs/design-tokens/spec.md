## ADDED Requirements

### Requirement: Required circuit tokens
The source SHALL define the `circuit` group with the trace weights of the Integration Circuit board, in board units of the 960 x 500 board: `circuit.trace.idle`, `ingress`, `flow` and `branch`, of type `dimension`, with the values 1.75, 2.5, 4.5 and 2.5. A missing one, or one with another type, is an error.

#### Scenario: Circuit token missing
- **GIVEN** a copy of the source without `circuit.trace.flow`
- **WHEN** the build runs
- **THEN** it fails, names `circuit.trace.flow` as missing (type dimension), and writes no file

#### Scenario: Circuit values
- **GIVEN** the repository's source
- **WHEN** the build runs
- **THEN** `tokens.ts` exports `tokens.circuit.trace` as exactly idle 1.75, ingress 2.5, flow 4.5, branch 2.5, and `tokens.css` has `--ds-circuit-trace-flow: 4.5px;`
