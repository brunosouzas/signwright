## MODIFIED Requirements

### Requirement: Site palette tokens
The source SHALL define `site.light` and `site.dark`, each with exactly primary, body, border, light, dark, text, textDark, textLight and link (`color`); `site.font` primary, secondary and mono (`fontFamily`); `site.fontSize` base and baseSmall (`dimension`); `site.heading` h1 to h6 and h1Small to h6Small (`number`, rem); and `site.space` and `site.grid` ("Site spacing and grid tokens"). A missing or extra one, or another type, is an error.

#### Scenario: Site palette entry missing
- **WHEN** the source has `site.dark` without `textLight`, and then `site.light` without `link`
- **THEN** each build fails, naming `site.dark.textLight`, then `site.light.link`, as missing (type color), and writes no file

#### Scenario: Measured site palette
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json` holds `site.light` `{ primary: #121212, body: #F6F3EC, border: #D7D1C5, light: #FFFFFF, dark: #121212, text: #121212, textDark: #121212, textLight: #5C5852, link: #121212 }`, `site.dark` `{ primary: #F1EEE8, body: #121110, border: #3B3834, light: #1D1C1A, dark: #F1EEE8, text: #F1EEE8, textDark: #F1EEE8, textLight: #ADA79D, link: #F1EEE8 }`, `site.font.primary` `'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif`, `site.font.secondary` `'IBM Plex Serif', Georgia, 'Times New Roman', serif`, `site.font.mono` `'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace` (ADR 0014; illustration `font.*` stays Source), `site.fontSize.base` 16 and `site.heading.h1` 2.985984, and `tokens.css` holds `--ds-site-light-link` and `--ds-site-font-mono`

## ADDED Requirements

### Requirement: Site spacing and grid tokens
The source SHALL define `site.space` with exactly xxs, xs, sm, md, lg, xl, xxl and xxxl, and `site.grid` with exactly container, gutter, margin, breakpointSmall and breakpointWide, all `dimension`. A missing or extra one, or another type, is an error, as for the rest of the closed `site` group.

#### Scenario: Measured spacing and grid
- **WHEN** the build runs on the repository's source
- **THEN** `tokens.json` holds `site.space` `{ xxs: 4, xs: 8, sm: 12, md: 16, lg: 24, xl: 32, xxl: 48, xxxl: 64 }` and `site.grid` `{ container: 1320, gutter: 24, margin: 16, breakpointSmall: 640, breakpointWide: 1024 }`, and `tokens.css` holds `--ds-site-space-xxs: 4px;`, `--ds-site-space-xxxl: 64px;`, `--ds-site-grid-container: 1320px;` and `--ds-site-grid-breakpoint-wide: 1024px;`

#### Scenario: Spacing step missing, extra or mistyped
- **WHEN** the source lacks `site.space.md`, then has an extra `site.space.huge`, then declares `site.grid.gutter` as `number`
- **THEN** each build fails, naming `site.space.md` as missing (type dimension), then `site.space.huge` as an unexpected token in site, then `site.grid.gutter` with the expected type `dimension`, and writes no file
