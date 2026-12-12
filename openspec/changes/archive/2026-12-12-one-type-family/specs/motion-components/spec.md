## ADDED Requirements

### Requirement: Motion fonts
The motion components' font module, `src/brand/fonts.ts`, SHALL load IBM Plex Sans and IBM Plex Mono, each at 400 and 700, through `@remotion/google-fonts` and compose each loaded family with its token stack (`font.sans`, `font.mono`). The name `@remotion/google-fonts` gives each family SHALL be the first family of the token stack, so the words of a piece or of the circuit board draw in the loaded face with no mapping. Tests and scripts never import the font module.

#### Scenario: IBM Plex families loaded
- **WHEN** the test reads `src/brand/fonts.ts`
- **THEN** its only `@remotion/google-fonts` imports are `IBMPlexSans` and `IBMPlexMono`, each with weights 400 and 700, and it exports a sans and a mono family that end with `font.sans` and `font.mono`

#### Scenario: Same names as the tokens
- **WHEN** the test reads, as text, the family name in the installed `@remotion/google-fonts` modules of IBM Plex Sans, Mono and Serif
- **THEN** each is the first family of `font.sans`, `font.mono` and `font.serif`

#### Scenario: No other face left
- **WHEN** the test scans `src/` for `google-fonts/Lato`, the word `Lato`, `Source Sans`, `Source Code Pro` and `Source Serif`
- **THEN** it finds nothing

## REMOVED Requirements

### Requirement: Scene fonts
**Reason**: its scenario "Source families loaded" named the old type.
**Migration**: "Motion fonts" holds the new families.

### Requirement: Sans family mapping for SVG words
**Reason**: it existed because `@remotion/google-fonts` registers Source Sans 3 under another name. IBM Plex is registered under the name the tokens use ("Motion fonts", "Same names as the tokens").
**Migration**: delete `src/brand/svg-fonts.ts` and the calls of `withSansFamily`: a piece tree needs no change before Remotion draws it.
