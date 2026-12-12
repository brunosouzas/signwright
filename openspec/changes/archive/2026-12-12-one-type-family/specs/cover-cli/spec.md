## MODIFIED Requirements

### Requirement: Parity with the published proof covers
The repository SHALL keep as spec fixtures, with their golden SVG output: the three published proof covers (`spec-driven-development`, `ai-writes-code`, `integration-patterns`), the banner `home-banner`, the body diagram `circuit-breaker-states` (one spec, a golden per language), the icon `eip-splitter`, the og image `og-headline` and `linkedin-banner`. No other spec enters the repository. Cover and banner fixtures use a remaining background; goldens are drawn in the v2 grammar.

#### Scenario: Golden output
- **WHEN** the test builds each fixture, the diagram once with `--lang pt` and once with `--lang en`
- **THEN** each of the nine results equals its golden SVG byte for byte

#### Scenario: Visual parity (local)
- **WHEN** the owner renders each golden at its width (800, 1200 for the banner and the og image, 1584 for the LinkedIn banner, 64 for the icon) in headless Chrome through an `<img>`, next to the 0.6.1 golden
- **THEN** the text shows in IBM Plex, the layout, rings and words match the 0.6.1 golden, and the owner approves the pair; no PSNR against the published originals applies, because the v2 colours and type differ from them by design; `og-headline` and `linkedin-banner` have no 0.6.1 golden and are approved from their own renders

#### Scenario: Golden drifts
- **WHEN** one byte of a golden differs from what the command writes
- **THEN** the golden test fails naming that fixture

### Requirement: Fonts embedded in every written image
Before writing, the command SHALL pass every format's tree through `embedFonts` of `@brunosouzas/signwright/fonts` ("Fonts embedded in an SVG tree"), so the written SVG carries a subset of the IBM Plex faces its text uses and a reader sees IBM Plex inside an `<img>` without the fonts installed. A spec whose text needs a character the faces lack is still written; the browser draws that character from the next family of the stack.

#### Scenario: Proof cover carries its faces
- **WHEN** the `spec-driven-development` fixture is built
- **THEN** the written SVG has exactly one `<style>`, right after `<desc>`, holding one `@font-face` rule, `IBM Plex Sans` with `font-weight:550 900` and `font-style:normal` (the labels, the `?` marks and the `GO` stamp, all at 700); its `src` is a `data:font/ttf;base64,` URL with `format('truetype')`, and the file equals its golden

#### Scenario: Diagram carries its code face
- **WHEN** the `circuit-breaker-states` fixture is built with `--lang en`
- **THEN** its `<style>` holds two `@font-face` rules in this order: `IBM Plex Mono` at `550 900` (the `resetTimeout` run, which inherits weight 700), then `IBM Plex Sans` at `550 900` (every other word, at 700)

#### Scenario: Text-free output gets no font style
- **WHEN** the `eip-splitter` icon fixture and a `favicon` spec are built
- **THEN** the icon holds no `<style>`, and the favicon holds only its theme `<style>` of "New icon formats", with no `@font-face`

#### Scenario: Character the faces lack
- **WHEN** a cover spec holds a `pill` with `text: "漢 ok"`
- **THEN** the command writes the cover and exits 0, and the embedded subset holds the glyphs of `o`, `k` and the space but none for `漢`

#### Scenario: Embedding is deterministic
- **WHEN** the same diagram spec is built twice with `--lang pt`
- **THEN** both files are byte-identical, embedded fonts included

### Requirement: Font embedding failure in the command
When `embedFonts` rejects (a font file cannot be read, or the WebAssembly module fails to load), the command SHALL print the `Error`'s message, which names the file path or `harfbuzzjs`, exit 1 and write nothing: an existing output file keeps its bytes.

#### Scenario: Unreadable font file
- **WHEN** the test makes the read of the IBM Plex Sans Bold file fail and runs the command on the `home-banner` fixture with `--out` naming an existing file
- **THEN** the command prints one line holding that file's path, exits 1, prints no `wrote` line, and the existing file keeps its bytes

#### Scenario: WebAssembly fails to load
- **WHEN** the test makes the instantiation of the `harfbuzzjs` wasm module fail and runs the command on a valid cover spec with no output file yet
- **THEN** the command prints one line naming `harfbuzzjs`, exits 1, and no output file exists

### Requirement: Headline in a written image
Every format that takes `pieces` but `icon` (cover, banner, linkedin-card, og, social, diagram) SHALL accept `headline` like any piece, checked against its parameters. Its group is written in the labels group, outside the outlined group, so its letters are never stroked, and the written SVG embeds the IBM Plex Serif face its lines use ("Fonts embedded in every written image").

#### Scenario: Title on the og image
- **WHEN** an `og` spec with `background: "neutral"`, `signature: true` and one `headline` with `lines: ["Code that runs", "for the problem", "you have."]` and `size: 96` is built
- **THEN** the written SVG is 1200×630, its `<style>` holds exactly one `@font-face`, `IBM Plex Serif` with `font-weight:100 900` and `font-style:normal`, and the `headline` group has no ancestor carrying a `stroke` attribute

#### Scenario: Title on a diagram
- **WHEN** a `diagram` spec holds one `headline` with `lines: ["States"]`
- **THEN** the command writes the diagram, its `headline` group has no ancestor carrying a `stroke` attribute, and its `<style>` holds an `IBM Plex Serif` face at `100 900`

#### Scenario: Headline from text tables
- **WHEN** an `og` spec has `text` tables `en` and `pt`, each with `slogan` as an array of three lines, and one `headline` with `lines: "@slogan"`, built with `--lang pt`
- **THEN** the `headline` group's three `text` nodes hold the `pt` lines in order, and the output's ids use `-pt`

#### Scenario: Headline out of range in a spec
- **WHEN** an `og` spec has a `headline` with `size: 200` and `lines: []`
- **THEN** `pieces[0].lines` and `pieces[0].size` are reported, the command exits 1 and writes nothing
