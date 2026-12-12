## ADDED Requirements

### Requirement: State colour contrast
In each theme, `brand.<theme>.success`, `warning`, `blocked` and `failure` SHALL each reach a WCAG 2.x contrast of at least 4.5:1 on `brand.<theme>.bg` and `cardBg`, and `color.ink` at least 4.5:1 on each `color.state` fill (ADR 0017). The token test's check, `stateContrastBelow(source, 4.5)`, returns every pair under the floor, comparing the unrounded ratio and reporting it rounded to two decimals.

#### Scenario: State pairs above the floor
- **WHEN** the check runs on the repository's source
- **THEN** it returns no pair

#### Scenario: A fill used as a text colour
- **WHEN** the check runs on a copy of the source whose `brand.light.blocked` is `#FF8A3D` (`color.state.blocked`)
- **THEN** it returns exactly `brand.light.blocked` on `brand.light.bg` at 2.12 and on `brand.light.cardBg` at 2.35

## MODIFIED Requirements

### Requirement: Required tokens
The source SHALL define these tokens with these types; a missing one, or one with another type, is an error. `color`: ink, white, panel, ring; `color.state`: healthy, transitional, blocked, failure (`color`). `outline`: block, arrow, small; `shadow` and `radius`: block, pill, small (`dimension`). `font`: sans, mono, serif (`fontFamily`); weightBold, weightHeavy (`fontWeight`). The motion, illustration and cover tokens are separate requirements.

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

### Requirement: Generated outputs
`npm run tokens` SHALL write three files in `tokens/generated/`: `tokens.css` (one CSS custom property per token on `:root`, named `--ds-` plus the path in kebab case, `textMuted` becoming `text-muted`; `dimension` values with `px`; `fontFamily` values as written), `tokens.ts` (a typed, read-only object with the source's nesting) and `tokens.json` (the same nesting with plain values). It prints one line per file written.

#### Scenario: CSS custom property names and units
- **WHEN** the source has `outline.block` = 4 (`dimension`) and `motion.pop.damping` = 13 (`number`)
- **THEN** `tokens.css` contains `--ds-outline-block: 4px;` and `--ds-motion-pop-damping: 13;`

#### Scenario: TypeScript and JSON keep the nesting
- **WHEN** the source has `motion.pop.damping` = 13
- **THEN** `tokens.ts` exports it as `tokens.motion.pop.damping` with the number 13, and `tokens.json` has the same path with the number 13

#### Scenario: Generated files say they are generated
- **WHEN** the build writes `tokens.css` and `tokens.ts`
- **THEN** each starts with a comment saying it is generated from `tokens/source.json` and must not be edited by hand

### Requirement: Site palette tokens
The source SHALL define `site.light` and `site.dark`, each with exactly primary, body, border, light, dark, text, textDark, textLight and link (`color`); `site.font` primary, secondary and mono (`fontFamily`); `site.fontSize` base and baseSmall (`dimension`); and `site.heading` h1 to h6 and h1Small to h6Small (`number`, rem). A missing or extra one, or another type, is an error.

#### Scenario: Site palette entry missing
- **WHEN** the source has `site.dark` without `textLight`, and then `site.light` without `link`
- **THEN** each build fails, naming `site.dark.textLight`, then `site.light.link`, as missing (type color), and writes no file

#### Scenario: Measured site palette
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json` holds `site.light` `{ primary: #121212, body: #F6F3EC, border: #D7D1C5, light: #FFFFFF, dark: #121212, text: #121212, textDark: #121212, textLight: #5C5852, link: #121212 }`, `site.dark` `{ primary: #F1EEE8, body: #121110, border: #3B3834, light: #1D1C1A, dark: #F1EEE8, text: #F1EEE8, textDark: #F1EEE8, textLight: #ADA79D, link: #F1EEE8 }`, `site.font.primary` `'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif`, `site.font.secondary` `'IBM Plex Serif', Georgia, 'Times New Roman', serif`, `site.font.mono` `'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace` (ADR 0014; illustration `font.*` stays Source), `site.fontSize.base` 16 and `site.heading.h1` 2.985984, and `tokens.css` holds `--ds-site-light-link` and `--ds-site-font-mono`

### Requirement: Brand colour roles
The source SHALL define a `brand` group with exactly the entries `light` and `dark`, each with exactly `bg`, `cardBg`, `text`, `textMuted`, `border`, `borderStrong`, `accent`, `accentText`, `success`, `warning`, `blocked`, `failure`, `trackIntegration`, `trackDelivery`, `trackAi`, `trackPersonal`, `stackledgerAccent`, `tenavuAccent` (`color`). A missing or extra entry, a wrong type, or another theme than `light` and `dark` is an error naming the path.

#### Scenario: Missing brand role
- **WHEN** the source has `brand.light` without `accent`, or `brand.dark` without `trackPersonal`, or `brand.dark` without `stackledgerAccent`, or `brand.light` without `tenavuAccent`, or `brand.light` without `blocked`
- **THEN** the build fails, naming that path as missing (type color), and writes no file

#### Scenario: Product accent with the wrong type
- **WHEN** the source declares `brand.light.stackledgerAccent` with type `dimension`
- **THEN** the build fails, naming `brand.light.stackledgerAccent` with the expected type `color`, and writes no file

#### Scenario: Text on the accent is gone
- **WHEN** the source also has `brand.light.onAccent`
- **THEN** the build fails, naming `brand.light.onAccent` as unexpected, and writes no file

#### Scenario: Extra brand theme
- **WHEN** the source also has `brand.sepia` with the eighteen tokens
- **THEN** the build fails, naming `brand.sepia` and "expected light and dark", and writes no file

#### Scenario: Measured brand roles, light theme
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json`'s `brand.light` has `bg` `#F6F3EC`, `cardBg` `#FFFFFF`, `text` `#121212`, `textMuted` `#5C5852`, `border` `#D7D1C5`, `borderStrong` `#5C5852`, `accent` `#E04E17`, `accentText` `#B83A0C`, `success` `#2B7A4B`, `warning` `#8F5F00`, `blocked` `#A34A00`, `failure` `#B3261E`, `trackIntegration` `#F7C6A1`, `trackDelivery` `#B9DEC3`, `trackAi` `#C5CDF2`, `trackPersonal` `#F4DD8E`, `stackledgerAccent` `#3B5BDB`, `tenavuAccent` `#0B6E75`

#### Scenario: Measured brand roles, dark theme
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json`'s `brand.dark` has `bg` `#121110`, `cardBg` `#1D1C1A`, `text` `#F1EEE8`, `textMuted` `#ADA79D`, `border` `#3B3834`, `borderStrong` `#ADA79D`, `accent` `#FF7A45`, `accentText` `#FF7A45`, `success` `#5BBF86`, `warning` `#EBB34B`, `blocked` `#FFA366`, `failure` `#FF8080`, `trackIntegration` `#2A1C15`, `trackDelivery` `#18231D`, `trackAi` `#1B1F28`, `trackPersonal` `#29240F`, `stackledgerAccent` `#7D8CFF`, `tenavuAccent` `#55C2C9`

#### Scenario: Product accent in the CSS
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.css` declares `--ds-brand-light-stackledger-accent: #3B5BDB`, `--ds-brand-dark-stackledger-accent: #7D8CFF`, `--ds-brand-light-tenavu-accent: #0B6E75` and `--ds-brand-dark-tenavu-accent: #55C2C9`

#### Scenario: Product accent in a spec
- **WHEN** a banner spec gives a `pipe` the fill `brand.light.stackledgerAccent`
- **THEN** the cover command accepts it, and the pipe's coloured path is stroked `#3B5BDB`

### Requirement: Site colours are brand roles
Each `site.<theme>` colour SHALL equal the `brand.<theme>` role it stands for: primary, dark, text, textDark and link equal `text`; body equals `bg`; light equals `cardBg`; border equals `border`; textLight equals `textMuted`; a page underlines its links, because colour alone never marks one (ADR 0017). The token test's mapping check, `siteRoleMismatches(source)`, returns every pair that differs as `<site path> ≠ <brand path>`.

#### Scenario: Every site colour matches its role
- **WHEN** the mapping check runs on the repository's source
- **THEN** it returns no mismatch for the eighteen pairs

#### Scenario: A site colour that drifts from its role
- **WHEN** the mapping check runs on a copy of the source whose `site.dark.textLight` is `#B4AFB6` (its 0.7.0 value)
- **THEN** it returns exactly `site.dark.textLight ≠ brand.dark.textMuted`
