## MODIFIED Requirements

### Requirement: Token source
The repository SHALL keep every token in one source file, `tokens/source.json`, whose root is a JSON object. Each token has a value and a type. Tokens sit in exactly these top-level groups: `color`, `outline`, `shadow`, `radius`, `font`, `motion`, `illustration`, `cover`, `coverBackground`, `surface`, `brand`, `map`, `site`, `banner`, `bodyDiagram`, `cast`, `scene`, `circuit`, `scroll`; a group may nest one more level (for example `motion.pop.damping`, `brand.light.text`).

#### Scenario: Source file missing or not an object
- **WHEN** `tokens/source.json` does not exist, or its root is `[]` or `null`
- **THEN** the build fails, saying which, and writes no file

#### Scenario: Source with an unknown group
- **WHEN** the source has a top-level group outside the nineteen named groups, such as `colour`
- **THEN** the build fails, names the group, and writes no file

#### Scenario: Token without a type
- **WHEN** a token has a value but no type, or a type outside the supported types
- **THEN** the build fails, names the token's full path and the reason, and writes no file

#### Scenario: New groups accepted
- **WHEN** the source has `illustration.road`, `cover.width`, `coverBackground.blush.fill`, `surface.dark.shadow`, `brand.light.text`, `map.lineWidth`, `site.light.primary`, `banner.radius`, `bodyDiagram.radius`, `cast.dev.fill`, `scene.ringStep`, `circuit.trace.flow` and `scroll.step` with valid types and values
- **THEN** the build accepts them and they appear in all three outputs, for example `--ds-cover-background-blush-fill`, `--ds-surface-dark-shadow`, `--ds-brand-light-text`, `--ds-banner-radius`, `--ds-body-diagram-radius`, `--ds-cast-dev-fill`, `--ds-scene-ring-step`, `--ds-circuit-trace-flow` and `--ds-scroll-step` in `tokens.css`

## ADDED Requirements

### Requirement: Required scroll token
The source SHALL define `scroll.step`, of type `dimension`, with the value 360: the scroll, in px, that one step of a pinned scene takes (ADR 0019). A missing one, or one with another type, is an error.

#### Scenario: Scroll token missing
- **WHEN** the source lacks `scroll.step`
- **THEN** the build fails, names `scroll.step` as missing (type dimension), and writes no file

#### Scenario: Scroll token with the wrong type
- **WHEN** `scroll.step` is declared `number`
- **THEN** the build fails, naming `scroll.step` and the expected type `dimension`, and writes no file

#### Scenario: The calm pace
- **WHEN** the repository's source is built
- **THEN** `tokens.ts` exports `tokens.scroll` as exactly `step` 360 and `tokens.css` has `--ds-scroll-step: 360px;`
