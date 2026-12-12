## ADDED Requirements

### Requirement: Type tokens
`font.sans` SHALL be `'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif`, `font.mono` `'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace`, and `font.serif` (`fontFamily`) `'IBM Plex Serif', Georgia, 'Times New Roman', serif`. A missing `font.serif`, or one of another type, is an error. `font.weightBold` is 700. The three are the stacks of `site.font.primary`, `site.font.mono` and `site.font.secondary`.

#### Scenario: IBM Plex stacks in the outputs
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json` has `font.sans` `'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif` and `font.mono` `'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace`, and `tokens.css` has `--ds-font-serif: 'IBM Plex Serif', Georgia, 'Times New Roman', serif;`

#### Scenario: Missing serif stack
- **WHEN** the source lacks `font.serif`
- **THEN** the build fails, names `font.serif` as missing (type fontFamily), and writes no file

#### Scenario: Serif stack with another type
- **WHEN** `font.serif` is declared `fontWeight`
- **THEN** the build fails, naming `font.serif` and the expected type `fontFamily`, and writes no file

#### Scenario: One family with the site
- **WHEN** the test reads the generated tokens
- **THEN** `font.sans`, `font.mono` and `font.serif` equal `site.font.primary`, `site.font.mono` and `site.font.secondary`

## MODIFIED Requirements

### Requirement: Required tokens
The source SHALL define these tokens with these types; a missing one, or one with another type, is an error. `color`: ink, white, panel, ring; `color.state`: healthy, transitional, blocked, failure (`color`). `outline`: block, arrow, small; `shadow` and `radius`: block, pill, small (`dimension`). `font`: sans, mono, serif (`fontFamily`); weightBold (`fontWeight`). The motion, illustration and cover tokens are separate requirements.

#### Scenario: Missing required token
- **WHEN** the source lacks `color.state.failure`
- **THEN** the build fails, names `color.state.failure` as missing, and writes no file

#### Scenario: Required token with the wrong type
- **WHEN** `outline.block` is declared with type `number`
- **THEN** the build fails, naming `outline.block` and the expected type `dimension`, and writes no file

#### Scenario: State colours only under color.state
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json` has `color.state.healthy` `#3DDC84` and no `color.healthy`, and `tokens.css` declares `--ds-color-state-healthy` and no `--ds-color-healthy`, `--ds-color-fail-fast` or other top-level state colour

#### Scenario: Top-level state colour no longer required
- **WHEN** a source has every `color.state` token and no `color.healthy` … `color.failure`
- **THEN** the build accepts it

#### Scenario: A role is not a state
- **WHEN** the build runs on the repository's source
- **THEN** `color.state` holds exactly `healthy`, `transitional`, `blocked` and `failure`: no `caller`, `backend` or `failFast`

#### Scenario: The heavy weight is gone
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json` has `font.weightBold` 700 and no `font.weightHeavy`, and `tokens.css` declares no `--ds-font-weight-heavy`

### Requirement: Required cover tokens
The source SHALL define `cover` width, height, pillHeight, labelSize, ringStep, ringWidth, ringRadius, traceWidth, tracePadRadius (`dimension`) and labelWeight (`fontWeight`). A missing one, or one with another type, is an error. Values: 800, 420, 36, 19, 28, 2, 90, 5, 8 and 700 (IBM Plex stops at 700).

#### Scenario: Cover token with the wrong type
- **WHEN** `cover.labelWeight` is declared `dimension`
- **THEN** the build fails, naming `cover.labelWeight` and the expected type `fontWeight`, and writes no file

#### Scenario: Measured cover values
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.ts` exports `tokens.cover.width` 800, `height` 420, `pillHeight` 36, `labelSize` 19, `ringStep` 28, `ringWidth` 2, `ringRadius` 90, `traceWidth` 5, `tracePadRadius` 8 and `labelWeight` 700

## REMOVED Requirements

### Requirement: Source type tokens
**Reason**: the type is IBM Plex (ADR 0022), and `font.weightHeavy` has no face left.
**Migration**: "Type tokens" holds the new stacks.
