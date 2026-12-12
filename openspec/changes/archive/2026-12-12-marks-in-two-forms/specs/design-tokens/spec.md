## MODIFIED Requirements

### Requirement: Token source
The repository SHALL keep every token in one source file, `tokens/source.json`, whose root is a JSON object. Each token has a value and a type. Tokens sit in exactly these top-level groups: `color`, `outline`, `shadow`, `radius`, `font`, `motion`, `illustration`, `cover`, `coverBackground`, `surface`, `brand`, `map`, `site`, `banner`, `bodyDiagram`, `cast`, `scene`, `circuit`; a group may nest one more level (for example `motion.pop.damping`, `brand.light.text`).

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
- **WHEN** the source has `illustration.road`, `cover.width`, `coverBackground.blush.fill`, `surface.dark.shadow`, `brand.light.text`, `map.lineWidth`, `site.light.primary`, `banner.radius`, `bodyDiagram.radius`, `cast.dev.fill`, `scene.ringStep` and `circuit.trace.flow` with valid types and values
- **THEN** the build accepts them and they appear in all three outputs, for example `--ds-cover-background-blush-fill`, `--ds-surface-dark-shadow`, `--ds-brand-light-text`, `--ds-banner-radius`, `--ds-body-diagram-radius`, `--ds-cast-dev-fill`, `--ds-scene-ring-step` and `--ds-circuit-trace-flow` in `tokens.css`

### Requirement: Required illustration tokens
The source SHALL define these `color` tokens: `illustration` codePanel, textBar, road, tape, iconLine. A missing one, or one with another type, is an error. Their values are the v2 values of ADR 0009, each taken from a `brand` role, except `tape`, which keeps the pale integration tint `#F4E4D8` when the track roles move to the families (`design.md`, "Track families").

#### Scenario: Missing illustration token
- **WHEN** the source lacks `illustration.iconLine`
- **THEN** the build fails, names `illustration.iconLine` as missing (type color), and writes no file

#### Scenario: Measured values
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json` has `illustration.codePanel` `#1D1C1A`, `textBar` `#D7D1C5`, `road` `#5C5852`, `tape` `#F4E4D8`, `iconLine` `#D7D1C5`, and no `illustration.accent`, `illustration.healthyShade` or `illustration.transitionalShade`

#### Scenario: Shades no longer required
- **WHEN** a source has the five illustration tokens and no `illustration.accent`, `illustration.healthyShade` or `illustration.transitionalShade`
- **THEN** the build accepts it

### Requirement: Required cover tokens
The source SHALL define `cover` width, height, pillHeight, labelSize, ringStep, ringWidth, ringRadius, traceWidth, tracePadRadius (`dimension`) and labelWeight (`fontWeight`). A missing one, or one with another type, is an error. Values: 800, 420, 36, 19, 28, 2, 90, 5, 8 and 700 (Source Sans 3 ships no static 800).

#### Scenario: Cover token with the wrong type
- **WHEN** `cover.labelWeight` is declared `dimension`
- **THEN** the build fails, naming `cover.labelWeight` and the expected type `fontWeight`, and writes no file

#### Scenario: Measured cover values
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.ts` exports `tokens.cover.width` 800, `height` 420, `pillHeight` 36, `labelSize` 19, `ringStep` 28, `ringWidth` 2, `ringRadius` 90, `traceWidth` 5, `tracePadRadius` 8 and `labelWeight` 700

### Requirement: Brand colour roles
The source SHALL define a `brand` group with exactly the entries `light` and `dark`, each with exactly `bg`, `cardBg`, `text`, `textMuted`, `border`, `borderStrong`, `success`, `warning`, `blocked`, `failure`, `trackIntegration`, `trackDelivery`, `trackAi`, `trackPersonal`, `stackledgerAccent`, `tenavuAccent` (`color`). A missing or extra entry, a wrong type, or another theme than `light` and `dark` is an error naming the path.

#### Scenario: Missing brand role
- **WHEN** the source has `brand.light` without `text`, or `brand.dark` without `trackPersonal`, or `brand.dark` without `stackledgerAccent`, or `brand.light` without `tenavuAccent`, or `brand.light` without `blocked`
- **THEN** the build fails, naming that path as missing (type color), and writes no file

#### Scenario: Product accent with the wrong type
- **WHEN** the source declares `brand.light.stackledgerAccent` with type `dimension`
- **THEN** the build fails, naming `brand.light.stackledgerAccent` with the expected type `color`, and writes no file

#### Scenario: Text on the accent is gone
- **WHEN** the source also has `brand.light.onAccent`
- **THEN** the build fails, naming `brand.light.onAccent` as unexpected, and writes no file

#### Scenario: The parent accent is gone
- **WHEN** the source also has `brand.light.accent`, then `brand.dark.accentText`
- **THEN** each build fails, naming that path as unexpected, and writes no file

#### Scenario: Extra brand theme
- **WHEN** the source also has `brand.sepia` with the sixteen tokens
- **THEN** the build fails, naming `brand.sepia` and "expected light and dark", and writes no file

#### Scenario: Measured brand roles, light theme
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json`'s `brand.light` has `bg` `#F6F3EC`, `cardBg` `#FFFFFF`, `text` `#121212`, `textMuted` `#5C5852`, `border` `#D7D1C5`, `borderStrong` `#5C5852`, `success` `#2B7A4B`, `warning` `#8F5F00`, `blocked` `#A34A00`, `failure` `#B3261E`, `trackIntegration` `#F7C6A1`, `trackDelivery` `#B9DEC3`, `trackAi` `#C5CDF2`, `trackPersonal` `#F4DD8E`, `stackledgerAccent` `#0019A8`, `tenavuAccent` `#0B6E75`

#### Scenario: Measured brand roles, dark theme
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json`'s `brand.dark` has `bg` `#121110`, `cardBg` `#1D1C1A`, `text` `#F1EEE8`, `textMuted` `#ADA79D`, `border` `#3B3834`, `borderStrong` `#ADA79D`, `success` `#5BBF86`, `warning` `#EBB34B`, `blocked` `#FFA366`, `failure` `#FF8080`, `trackIntegration` `#2A1C15`, `trackDelivery` `#18231D`, `trackAi` `#1B1F28`, `trackPersonal` `#29240F`, `stackledgerAccent` `#5B7BFF`, `tenavuAccent` `#55C2C9`

#### Scenario: Product accent in the CSS
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.css` declares `--ds-brand-light-stackledger-accent: #0019A8`, `--ds-brand-dark-stackledger-accent: #5B7BFF`, `--ds-brand-light-tenavu-accent: #0B6E75` and `--ds-brand-dark-tenavu-accent: #55C2C9`

#### Scenario: Product accent in a spec
- **WHEN** a banner spec gives a `pipe` the fill `brand.light.stackledgerAccent`
- **THEN** the cover command accepts it, and the pipe's coloured path is stroked `#0019A8`

### Requirement: Cast eyes colour and signature margin
`cast` SHALL gain `eyes` (`color`), shared by the screens of the robot and the bank objects and by the idea emote, in both themes. `cover` SHALL gain `signatureMargin` (`dimension`), the signature's fixed distance from a frame's right and bottom edges.

#### Scenario: Cast eyes present
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json`'s `cast.eyes` is `#FFC98A`

#### Scenario: Signature margin present
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.ts` exports `tokens.cover.signatureMargin` as a positive number of pixels

#### Scenario: Cast colour is not a token
- **WHEN** a bank object draws its body, outline or screen
- **THEN** it picks `color.white` (body), `brand.light.text`/`brand.dark.textMuted` (outline) or `brand.light.text`/`brand.dark.bg` (visor) itself from its `surface` parameter; the visor is deliberately not the mirror of the outline, since the approved sheets keep the screen face near-black in both themes

### Requirement: Site palette contrast
In each theme, `site.<theme>.text`, `textLight` and `link` SHALL each reach a WCAG 2.x contrast of at least 4.5:1 on `site.<theme>.body` and on `site.<theme>.light`. The token test's contrast check, `siteContrastBelow(source, 4.5)`, returns every pair under the floor, comparing the unrounded ratio and reporting it rounded to two decimals.

#### Scenario: Site pairs above the floor
- **WHEN** the contrast check runs on the repository's source
- **THEN** it returns no pair

#### Scenario: A link below the floor
- **WHEN** the contrast check runs on a copy of the source whose `site.light.link` is `#E04E17` (the parent accent of 0.23.0)
- **THEN** it returns exactly `site.light.link` on `site.light.body` at 3.59 and `site.light.link` on `site.light.light` at 3.98
