## MODIFIED Requirements

### Requirement: Token source
The repository SHALL keep every token in one source file, `tokens/source.json`, whose root is a JSON object. Each token has a value and a type. Tokens sit in exactly these top-level groups: `color`, `outline`, `shadow`, `radius`, `font`, `motion`, `illustration`, `cover`, `coverBackground`, `surface`, `brand`, `map`, `site`, `banner`, `bodyDiagram`, `cast`, `scene`, `circuit`; a group may nest one more level (for example `motion.pop.damping`, `brand.light.accent`).

#### Scenario: Source file missing or not an object
- **WHEN** `tokens/source.json` does not exist, or its root is `[]` or `null`
- **THEN** the build fails, saying which, and writes no file

#### Scenario: Source with an unknown group
- **WHEN** the source has a top-level group outside the eighteen named groups, such as `colour`
- **THEN** the build fails, names the group, and writes no file

#### Scenario: Token without a type
- **WHEN** a token has a value but no type, or a type outside the supported types
- **THEN** the build fails, names the token's full path and the reason, and writes no file

#### Scenario: New groups accepted
- **WHEN** the source has `illustration.accent`, `cover.width`, `coverBackground.blush.fill`, `surface.dark.shadow`, `brand.light.accent`, `map.lineWidth`, `site.light.primary`, `banner.radius`, `bodyDiagram.radius`, `cast.dev.fill`, `scene.ringStep` and `circuit.trace.flow` with valid types and values
- **THEN** the build accepts them and they appear in all three outputs, for example `--ds-cover-background-blush-fill`, `--ds-surface-dark-shadow`, `--ds-brand-light-accent`, `--ds-banner-radius`, `--ds-body-diagram-radius`, `--ds-cast-dev-fill`, `--ds-scene-ring-step` and `--ds-circuit-trace-flow` in `tokens.css`

## ADDED Requirements

### Requirement: Required circuit tokens
The source SHALL define the `circuit` group with the trace weights of the Integration Circuit board, in board units of the 960 x 500 board: `circuit.trace.idle`, `ingress`, `flow` and `branch`, of type `dimension`, with the values 1.75, 2.5, 4.5 and 2.5. A missing one, or one with another type, is an error.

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
- **THEN** `tokens.ts` exports `tokens.circuit.trace` as exactly idle 1.75, ingress 2.5, flow 4.5, branch 2.5, and `tokens.css` has `--ds-circuit-trace-flow: 4.5px;`
