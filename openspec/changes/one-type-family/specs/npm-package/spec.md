## MODIFIED Requirements

### Requirement: Fonts found by the package name
`embedFonts` SHALL read the font files from the `fonts/` beside the nearest `package.json` above its module whose `name` is `@brunosouzas/signwright`. When there is none, a call that needs a face SHALL reject with an error that starts `cannot find the fonts/ folder of @brunosouzas/signwright above`.

#### Scenario: Fonts of the installed package
- **WHEN** `embedFonts` of `@brunosouzas/signwright/fonts`, in the installed package, gets a tree with one IBM Plex Sans text
- **THEN** it resolves to a tree whose `style` holds one `@font-face`

#### Scenario: No package of that name above the module
- **WHEN** a copy of the installed package, placed beside it in the same `node_modules` (so `harfbuzzjs` resolves) and whose manifest name is `signwright`, gets the same call
- **THEN** the call rejects with an error that starts `cannot find the fonts/ folder of @brunosouzas/signwright above`
