## ADDED Requirements

### Requirement: Face of a drawn text
A text's family, weight and style SHALL be its own `font-family`, `font-weight` and `font-style`, or the nearest ancestor's. The family is the first comma-separated entry, trimmed, quotes stripped, compared exactly with `IBM Plex Sans`, `IBM Plex Mono` and `IBM Plex Serif`; any other family adds no face. An `italic` or `oblique` run uses the upright face of its weight. A face is embedded only when one of its drawn characters has a glyph in it.

#### Scenario: Label with a code run
- **WHEN** `embedFonts` gets a tree holding ``edgeLabel({ x: 0, y: 0, lines: ["adopts a `correlationId`"] })``
- **THEN** the `style` holds two faces in this order: `IBM Plex Mono` at `550 900` (the `tspan`, whose own `font-family` wins) holding `correlationId`'s characters, then `IBM Plex Sans` at `550 900` holding those of `adopts a `

#### Scenario: Family names compared exactly
- **WHEN** four texts at 400 have the `font-family` `"IBM Plex Sans", serif`, then `'IBM Plex Mono' , monospace` with a leading space, then `ibm plex sans, sans-serif`, then `'IBM Plex Serif', serif`
- **THEN** the faces are `IBM Plex Mono` and `IBM Plex Sans`, both at `100 549`, then `IBM Plex Serif` at `100 900`, and the lower-case family adds none

#### Scenario: First family the package does not ship
- **WHEN** a tree's only text has `font-family` `Georgia, serif`
- **THEN** `embedFonts` returns the tree unchanged, with no `style` node

#### Scenario: Italic and oblique runs
- **WHEN** a `g` with `font-style` `oblique` and `font-weight` 700 holds an IBM Plex Sans text `ab`, beside an IBM Plex Sans text `cd` with `font-style` `italic` at 700 and a text `ef` at 700
- **THEN** the `style` holds one `@font-face`, `IBM Plex Sans` at `550 900` with `font-style:normal`, whose subset holds the glyphs of `a` to `f`

#### Scenario: Text the face lacks
- **WHEN** a tree's only text is `漢字` in IBM Plex Sans at 700
- **THEN** `embedFonts` resolves to a tree deep-equal to the input, with no `style` node

### Requirement: Catalogue sheet carries its type
`npm run pieces:sheet` SHALL pass the sheet's tree through `embedFonts` before writing, so the owner's Chrome review of the sheet shows the pieces' text and the name labels in IBM Plex. When `embedFonts` rejects, the command prints the error's message, exits 1 and writes nothing.

#### Scenario: Sheet carries its faces
- **WHEN** `npm run pieces:sheet -- --out <file.svg>` runs
- **THEN** it prints `wrote <file>`, and the written SVG's first child is a `style` whose `@font-face` rules include `IBM Plex Mono` at `550 900` (the name labels) and `IBM Plex Sans` at `550 900` (the pieces' labels), each with a `data:font/ttf;base64,` source

#### Scenario: Sheet font failure
- **WHEN** the test makes a font file unreadable and runs the sheet with `--out sheet.svg`
- **THEN** the command prints the `Error`'s message, naming the file, exits 1, and `sheet.svg` does not exist

### Requirement: Type of the pinned calls
The seven pinned fixtures that hold words (`pieces-0.2.0`, `pieces-0.5.0`, `pieces-0.8.0`, `message-arrow-0.3.1`, `stamp-0.12.0`, `store-node-0.14.1`, `queue-node-0.14.1`) SHALL hold the type of ADR 0022. For the type, only three values change in them: the stacks of `font.sans` and `font.mono`, and the weight 900, which is now 700. No call, coordinate or size changes.

#### Scenario: No old type in a pinned fixture
- **WHEN** the test reads the seven fixtures
- **THEN** none holds `Source Sans 3`, `Source Code Pro` or a `font-weight` of 900, and each but `stamp-0.12.0`, whose words name no family, holds the stack of `font.sans`

#### Scenario: Only the type changes with ADR 0022
- **WHEN** each fixture is compared with the one of commit `6917818`, after the old stacks are written as the new ones and the weight 900 as 700
- **THEN** the two are equal byte for byte

## MODIFIED Requirements

### Requirement: SVG renderer
`toSvg(node)` SHALL write the tree as SVG text: two-space indent per level (a `text` node, and any node holding a string child, is written inline with its whole subtree, so no whitespace is added to its text), attributes in insertion order, numbers through `String`, `&`, `<`, `>` and `"` escaped in text and attribute values, LF line ends. The same tree gives the same string.

#### Scenario: Escaping
- **WHEN** a `text` node holds `a < b & "c"`
- **THEN** the output holds `a &lt; b &amp; &quot;c&quot;`

#### Scenario: Mixed text content
- **WHEN** a `text` node holds `a`, a `title` node and `b`, inside an `svg`
- **THEN** `toSvg` writes `<text>a<title>tooltip</title>b</text>` on one line, and the React path matches it

#### Scenario: Deterministic text
- **WHEN** the same cover tree is rendered twice
- **THEN** both strings are byte-identical

#### Scenario: Text holding only a tspan
- **WHEN** `toSvg` writes the text node of ``edgeLabel({ x: 0, y: 0, lines: ["`200 OK`"] })``
- **THEN** the output is exactly `<text x="0" y="0" font-family="'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif" fill="#121212" font-size="11" font-weight="700" text-anchor="middle"><tspan font-family="'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace">200 OK</tspan></text>`

### Requirement: Code in words
In every text parameter of the ten body diagram pieces and in `pill.text`, a string with an even number of backticks SHALL be drawn as a `text` node whose children are the plain parts as strings and each part between backticks as a `tspan` with only `font-family` `font.mono`; empty parts are dropped and the backticks are not drawn. A string with an odd number of backticks is drawn as is. With an even number, a pill's default width ignores them. Other pieces' words are unchanged.

#### Scenario: A code run inside a label
- **WHEN** ``edgeLabel({ x: 0, y: 0, lines: ["adopts a `correlationId`"] })`` is called
- **THEN** its text node's children are `adopts a ` and a `tspan` whose `font-family` is `'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace` holding `correlationId`

#### Scenario: Only code, and an odd backtick
- **WHEN** `edgeLabel` gets ``lines: ["`200 OK`"]``, and then ``lines: ["a `b"]``
- **THEN** the first text node's only child is a `tspan` holding `200 OK`; the second's only child is the string ``a `b``

#### Scenario: Code through both renderers
- **WHEN** ``diagramBox({ x: 0, y: 0, width: 200, text: ["adopts a `correlationId`"] })`` is written with `toSvg` and with `toReact`
- **THEN** `toSvg` writes the text node with its `tspan` on one line, and both outputs have the same normal form

#### Scenario: Message arrow label stays plain
- **WHEN** `messageArrow` gets ``label: "`x`"``
- **THEN** its text node's only child is the string `` `x` ``

#### Scenario: Code in a pill
- **WHEN** `pill({ x: 0, y: 0 })` gets ``text: "`main`"``, then ``text: "deploy to `prod`"``, then ``text: "a `b"``
- **THEN** the first rect is 76 wide and its text node's only child is a mono `tspan` holding `main`, written on one line by `toSvg`; the second rect is 181 wide with children `deploy to ` and a `tspan` holding `prod`; the third rect is 76 wide and its only child is the string ``a `b``; ``text: "abcd`ef"`` (odd) gives a rect 108 wide, ``text: "abcd`e`f"`` a rect 97 wide

### Requirement: Alt frame
`altFrame` SHALL draw the frame, one dashed divider per section, and a head (tag, then the optional condition on a backdrop) for the frame and for each section, as in `body-diagram-pieces` design §3, all in the surface's colours. A section whose `y` is not strictly inside the frame is rejected naming `sections[<i>].y`.

#### Scenario: Frame with one section
- **WHEN** `altFrame({ x: 0, y: 0, width: 300, height: 200, tag: "alt", condition: "[found]", sections: [{ y: 120, tag: "else", condition: "[not found]" }] })` is called
- **THEN** its body is the rect 300 × 200 (`rx` 7, fill `none`, stroke `#121212`, width 1.75); the `line` from (0, 120) to (300, 120) with stroke-width 1.4 and dash `4 4`; the tag rect at (7, 6), 33.2 × 17, fill `#121212`; the condition backdrop at (42.2, 7.5), 51.4 × 14, fill `#F6F3EC`; the tag rect at (7, 126), 39.6 × 17; and the backdrop at (48.6, 127.5), 76.2 × 14. Its text is `alt` at (23.6, 18.5) in `#FFFFFF`, size 10, weight 700; `[found]` at (46.2, 18.5); `else` at (26.8, 138.5); `[not found]` at (52.6, 138.5)

#### Scenario: Measured widths in a section
- **WHEN** `altFrame` gets `x: 0`, `y: 0`, `width: 300`, `height: 200`, `tag: "alt"` and `sections: [{ y: 120, tag: "else", condition: "[not found]", tagWidth: 50, conditionWidth: 90 }]`
- **THEN** the section's tag rect is 50 wide at (7, 126), its condition backdrop is 90 wide at (59, 127.5), and its condition starts at (63, 138.5)

#### Scenario: Section outside the frame
- **WHEN** `altFrame` gets `y: 0`, `height: 200` and `sections: [{ y: 200, tag: "else" }]`
- **THEN** it throws a `RangeError` naming `sections[0].y`

### Requirement: Headline
`headline` SHALL draw its 1 to 4 `lines` (non-empty strings, drawn as written) in one `g` with `data-piece` `headline`, returned as its `text` with an empty `body`: `font.serif` at `font.weightBold`, integer `size` 24 to 160 (default 64), `letter-spacing` −`size`/100 in user units, fill `brand.<surface>.text` (`surface` default light), `text-anchor` = `anchor` (default start). Line `i` (from 0) sits at `x` as given and `y` + `i` × 1.1 × `size`, rounded to two decimals.

#### Scenario: Three lines at 96
- **WHEN** `headline({ x: 140, y: 190, lines: ["Code that runs", "for the problem", "you have."], size: 96 })` is called
- **THEN** its `body` is empty and its `text` is one `g` with `data-piece` `headline`, `font-family` `'IBM Plex Serif', Georgia, 'Times New Roman', serif`, `font-size` 96, `font-weight` 700, `letter-spacing` -0.96, `fill` `#121212` and `text-anchor` `start`, holding three `text` nodes at (140, 190), (140, 295.6) and (140, 401.2) with those strings

#### Scenario: Defaults and the dark surface
- **WHEN** `headline({ x: 600, y: 100, lines: ["Title"], anchor: "middle", surface: "dark" })` is called
- **THEN** the group has `font-size` 64, `letter-spacing` -0.64, `fill` `#F1EEE8` and `text-anchor` `middle`

#### Scenario: Out-of-range parameters
- **WHEN** `headline` gets `lines: []`, then five lines, then `lines: [""]`, then `size: 200`, then `size: 24.5`, then `anchor: "left"`, then `surface: "navy"`
- **THEN** each call throws a `RangeError` naming `lines`, `lines`, `lines[0]`, `size`, `size`, `anchor` and `surface` in turn

### Requirement: Question token
The package SHALL export `questionToken({ cx, cy, scale, surface })`, the open question as an object (ADR 0009), the mark of a `sheet` question row: a `color.white` circle of radius 13 outlined at `outline.small` (ink on light, `surface.dark.muted` on dark) and a `?` at (`cx`, `cy` + 7), `font.sans` 19 at `font.weightBold`, `color.ink`, centred. Body and text each sit in a `g` with `data-piece` `questionToken`, transformed `translate(cx cy) scale(s) translate(-cx -cy)` when `scale` is not 1.

#### Scenario: Default token
- **GIVEN** `questionToken({ cx: 100, cy: 50 })`
- **WHEN** it is drawn
- **THEN** its `body` is one `g` with `data-piece` `questionToken` and no `transform`, holding one `circle` with `cx` 100, `cy` 50, `r` 13, `fill` `#FFFFFF`, `stroke` `#121212` and `stroke-width` 3; its `text` is one `g` with `data-piece` `questionToken` holding one `text` at (100, 57) with `font-family` `font.sans`, `font-size` 19, `font-weight` 700, `fill` `#121212`, `text-anchor` `middle` and the only child `?`

#### Scenario: Same mark as a sheet's question row
- **GIVEN** `sheet({ x: 0, y: 0, width: 100, height: 100, rows: [{ lead: "question", bar: 40 }] })` and `questionToken({ cx: 30, cy: 57 })`
- **WHEN** both are drawn
- **THEN** the sheet's question circle and the token's circle have the same `cx`, `cy`, `r` and `fill`, the token's `stroke-width` equals the sheet's marks group's, and both `?` text nodes have `x` 30, `y` 64, `font-size` 19 and `font-weight` 700

#### Scenario: Scaled token
- **GIVEN** `questionToken({ cx: 100, cy: 50, scale: 2 })`
- **WHEN** it is drawn
- **THEN** both groups have `transform` `translate(100 50) scale(2) translate(-100 -50)`, and the circle and text node are deep-equal to the default token's

#### Scenario: Token on the dark surface
- **GIVEN** `questionToken({ cx: 0, cy: 0, surface: "dark" })`
- **WHEN** it is drawn
- **THEN** the circle is filled `#FFFFFF` and stroked `#ADA79D`, and the `?` stays `#121212`

#### Scenario: Token carries its own stroke
- **GIVEN** the token drawn on `light` and on `dark`, at `scale` 1 and 2
- **WHEN** the test walks its body
- **THEN** the circle has its own `stroke` and `stroke-width`, so it draws the same inside the cover command's outlined group as on its own

#### Scenario: Same token through React
- **GIVEN** the default, dark and scaled tokens
- **WHEN** each `g({}, ...body, ...text)` is rendered by `toSvg` and by `renderToStaticMarkup(toReact(…))`
- **THEN** both parse to the same normal form, so a scene draws the same token as an SVG

### Requirement: Fonts embedded in an SVG tree
`embedFonts(tree)`, async, SHALL resolve to a new tree with one `style` node right after the root's `desc` (or as its first child without one) holding one `@font-face` per face of the tree's drawn text ("Drawn text", "Face of a drawn text", "Face weights"), each with `src: url(data:font/ttf;base64,…) format('truetype')` and a subset of only the characters drawn in that face. The input tree is not modified. A tree with no face to embed resolves deep-equal to the input.

#### Scenario: Cover tree with labels
- **WHEN** `embedFonts` gets the tree of a cover whose only text is the label `request` at `cover.labelWeight`
- **THEN** the result's root holds `title`, `desc`, then one `style` with exactly one `@font-face`, naming `IBM Plex Sans`, `font-weight:550 900` and `font-style:normal`, whose font holds the glyphs of `r`, `e`, `q`, `u`, `s`, `t` and no other character

#### Scenario: Tree without text
- **WHEN** `embedFonts` gets the tree of an `eipIcon` or a `stateStart` wrapped in an `svg`
- **THEN** it resolves to a tree deep-equal to the input, with no `style` node

#### Scenario: Character the face lacks
- **WHEN** a tree's only text is `漢 ok` in IBM Plex Sans
- **THEN** `embedFonts` resolves without error and the embedded subset holds the glyphs of `o`, `k` and the space but none for `漢`

#### Scenario: Same tree, same bytes
- **WHEN** `embedFonts` runs twice on the same tree, with other calls in between
- **THEN** `toSvg` of both results is byte-identical, and the input tree is not modified

### Requirement: Fonts entry point
`embedFonts` SHALL be exported only from the subpath `@brunosouzas/signwright/fonts` (`package.json` `exports["./fonts"]`, module `src/fonts/embed.ts`), never from the package root. The root entry (`src/pieces/index.ts`) imports nothing from `src/fonts/`, reads no file and loads no WebAssembly, so a browser bundle can import it; "Pure pieces" holds unchanged. The wasm module and the font files load only when a call needs them ("Fonts loaded on first need"), never at import.

#### Scenario: Root entry stays pure
- **WHEN** the test scans the imports (static, side-effect, dynamic `import()` and `require()`) of every module under `src/pieces/` and of every module reachable by relative imports from the root entry (the source of `package.json` `exports["."]`), and reads the root entry's exports
- **THEN** no module imports from `src/fonts/` or a `node:` module, and the root exports no `embedFonts`

#### Scenario: Nothing loads at import
- **WHEN** the test imports `src/fonts/embed.ts` with file reads and WebAssembly instantiation observed, then calls `embedFonts` once on a tree with one IBM Plex Sans text
- **THEN** no font file is read and no wasm module instantiated before the call, and both have happened after it

#### Scenario: Subpath in the installed package
- **WHEN** the package test imports `embedFonts` from `@brunosouzas/signwright/fonts` in the installed package and passes it the `coverTree` of a valid cover spec with one `pill`, imported from the root
- **THEN** it resolves to a tree whose `style` holds one `@font-face` for `IBM Plex Sans`, and importing `embedFonts` from the root gives `undefined`

### Requirement: Fonts loaded on first need
`embedFonts` SHALL read only the font files of the faces its tree's drawn text resolves to, each file once per process, on the first call that needs it, and load the `harfbuzzjs` wasm module once, on the first call that has such a face. A tree with no drawn text in a shipped face loads neither. A failed load is not cached: that call rejects ("Font embedding failure") and the next call that needs the file or the module tries again.

#### Scenario: Only the faces used
- **WHEN** the test makes the read of the IBM Plex Mono Regular file fail and calls `embedFonts` twice on a tree whose only text is in IBM Plex Sans at 700
- **THEN** both calls resolve with the `550 900` face, the IBM Plex Sans Bold file is read once, and no other font file is read

#### Scenario: No shipped face, nothing loaded
- **WHEN** the test makes the instantiation of the `harfbuzzjs` wasm module fail and calls `embedFonts` on a text-free tree, then on a tree whose only text is in `Georgia, serif`
- **THEN** both calls resolve deep-equal to their input, with no `style` node, and no font file is read

#### Scenario: Failure not cached
- **WHEN** the read of the IBM Plex Sans Bold file fails on a first call on a tree with an IBM Plex Sans text at 700, and succeeds on a second call on the same tree
- **THEN** the first call rejects naming that file, the second resolves with the `550 900` face, and the file has been read twice

#### Scenario: Subsetter not resolvable, not cached
- **WHEN** the resolution of the `harfbuzzjs` wasm file fails on a first call on a tree with an IBM Plex Sans text at 400, before any await, and succeeds on a second call on the same tree
- **THEN** the first call rejects naming `harfbuzzjs`, the second resolves with the `100 549` face, and the wasm file has been resolved twice

### Requirement: Drawn text
The drawn text of a tree SHALL be the string children of its `text` and `tspan` nodes, excluding every string inside a `title`, `desc` or `style` subtree, wherever that subtree sits. Each string is drawn in the face of the nearest `text` or `tspan` that holds it.

#### Scenario: Title inside a text
- **WHEN** `embedFonts` gets an `svg` whose only `text`, in IBM Plex Sans at 700, holds `a`, a `title` holding `tooltip`, then `b`
- **THEN** the one `@font-face`'s subset holds the glyphs of `a` and `b` and none of `t`, `o`, `l`, `i`, `p`

#### Scenario: Icon with only a title and a description
- **WHEN** `embedFonts` gets the `coverTree` of the `eip-splitter` fixture, whose root holds a `title` and a `desc` but no `text`
- **THEN** it resolves deep-equal to the input, with no `style` node

### Requirement: Face weights
A text's weight SHALL be 400 when its resolved `font-weight` is missing, `normal`, `bolder`, `lighter` or a non-numeric string, 700 for `bold`, and otherwise its number. Each `@font-face` declares a range (IBM Plex Sans and IBM Plex Mono: `100 549`, `550 900`; IBM Plex Serif: `100 900`, its one face); a weight takes the first face whose range's upper bound it does not exceed, so a fraction between two ranges takes the heavier face, as browser matching does.

#### Scenario: Weights snapped
- **WHEN** texts are drawn in IBM Plex Sans at 549, 549.5, 550, 800 and 900, and in IBM Plex Mono at 549, 549.5, 550 and 900
- **THEN** the `style` holds four faces: `IBM Plex Mono` `100 549` (the 549 text), `IBM Plex Mono` `550 900` (the 549.5, 550 and 900 texts), `IBM Plex Sans` `100 549` (the 549 text) and `IBM Plex Sans` `550 900` (the 549.5, 550, 800 and 900 texts)

#### Scenario: Weight keywords
- **WHEN** IBM Plex Sans texts have no `font-weight`, then `normal`, `bold`, `bolder`, `lighter` and `heavy`
- **THEN** the `bold` text uses the `550 900` face and the five others share the `100 549` face

#### Scenario: One serif face for every weight
- **WHEN** texts are drawn in IBM Plex Serif at 400, 700 and 900
- **THEN** the `style` holds one face, `IBM Plex Serif` at `100 900`, whose subset holds the characters of all three texts

### Requirement: Order of the faces
The `@font-face` rules SHALL be ordered by family name in code-point order, then by weight ascending; each rule names `font-family`, `font-weight` (its range) and `font-style:normal`, the only style shipped.

#### Scenario: Every sort key
- **WHEN** a tree draws, in this order, IBM Plex Serif at 700, IBM Plex Sans at 900, IBM Plex Mono at 700, IBM Plex Sans italic at 400 and IBM Plex Mono at 400
- **THEN** the rules are `IBM Plex Mono` `100 549`, `IBM Plex Mono` `550 900`, `IBM Plex Sans` `100 549`, `IBM Plex Sans` `550 900`, `IBM Plex Serif` `100 900`, each with `font-style:normal`

### Requirement: Font embedding failure
When a font file cannot be read or the WebAssembly module fails to load, `embedFonts` SHALL reject with an `Error` naming the cause: the path of the file that could not be read, or `harfbuzzjs` for the module. It never resolves with a tree that lacks a face its text uses.

#### Scenario: Unreadable font file
- **WHEN** the test makes the read of the IBM Plex Sans Bold file in `fonts/` fail and calls `embedFonts` on a tree with an IBM Plex Sans text at 700
- **THEN** the promise rejects with an `Error` whose message holds that file's path

#### Scenario: WebAssembly fails to load
- **WHEN** the test makes the instantiation of the `harfbuzzjs` wasm module fail and calls `embedFonts` on a tree with text
- **THEN** the promise rejects with an `Error` whose message names `harfbuzzjs`

### Requirement: Fonts shipped with the package
The package SHALL ship in `fonts/` the unmodified static TTF files of the faces the pieces draw, from IBM's releases of IBM Plex Sans 1.3.6 (Regular, Bold), IBM Plex Mono 2.5.0 (Regular, Bold) and IBM Plex Serif 2.0.0 (Bold), with their licence in `OFL.txt`; their SHA-256 sums are in `test/fixtures/fonts-sha256.json`. `embedFonts` reads only these files, never the network, through `harfbuzzjs`, the package's one runtime dependency, pinned exactly. The piece modules stay free of file access.

#### Scenario: Files in the installed package
- **WHEN** the package test packs and installs the package
- **THEN** the installed `fonts/` holds the five TTF files and `OFL.txt`, each TTF byte-identical to the repository's copy

#### Scenario: Release files verified
- **WHEN** the test hashes every TTF file in the repository's `fonts/`
- **THEN** there are exactly five, and each SHA-256 equals its entry in `test/fixtures/fonts-sha256.json`

#### Scenario: A changed font file is caught
- **WHEN** the hash check runs on a copy of `fonts/` where one TTF differs by one byte, and on a copy holding a sixth TTF
- **THEN** each run fails naming that file

#### Scenario: Font file missing
- **WHEN** one of the five files is absent from the packed package
- **THEN** the package test fails naming that file

#### Scenario: One pinned dependency
- **WHEN** the test reads `package.json`
- **THEN** `dependencies` holds exactly `harfbuzzjs`, at an exact version with no range, and the scan of `src/pieces/` still finds no `node:` import

### Requirement: Dark catalogue sheet
`npm run pieces:sheet -- --out <file.svg> --surface dark` SHALL write the sheet on a `surface.dark.background` page drawing every piece that takes `surface` with `surface: "dark"` in a dark cell labelled in `surface.dark.text`, and the others in their light cell as on the light sheet, its fonts embedded as on the light sheet. `--surface light`, or no `--surface`, writes the light sheet. Any other value prints the problem and the usage, exits 1 and writes nothing.

#### Scenario: Dark sheet
- **WHEN** `npm run pieces:sheet -- --out dark.svg --surface dark` runs
- **THEN** it prints `wrote dark.svg`; the page rect is filled `#121110`; the `storeNode` face is filled `#1D1C1A` and stroked `#ADA79D`; the `gear` cell (no `surface`) keeps its light cell and shapes; and the first child is a `style` holding an `IBM Plex Mono` face at `550 900`

#### Scenario: Unknown sheet surface
- **WHEN** `npm run pieces:sheet -- --out dark.svg --surface blue` runs
- **THEN** it prints a line naming `--surface` and `blue`, then `usage: npm run pieces:sheet -- --out <file.svg> [--surface light|dark]`, exits 1, and `dark.svg` does not exist

### Requirement: Existing calls unchanged
Every call valid in 0.2.0, with each top-level `color.<state>` value written `color.state.<state>`, SHALL stay valid, unless it names a token removed since, and draw the tree pinned in `test/fixtures/pieces-0.2.0.json`. 0.7.0 regenerated it from the v2 drawing with that rewrite; 0.8.1 replaced the trees of its three `ledgerMark` calls (card 303), ADR 0017 those of its 16 `focus` nodes, and ADR 0021 the line of two. For ADR 0022, see "Type of the pinned calls".

#### Scenario: Goldens unchanged
- **WHEN** the four golden fixtures are built
- **THEN** each output equals its regenerated golden byte for byte

#### Scenario: Frozen 0.2.0 calls
- **WHEN** each call of `test/fixtures/pieces-0.2.0.json` is made again
- **THEN** its tree is deep-equal to the pinned one, and each `ledgerMark` call with `surface: "light"` added is deep-equal to the same pinned tree

#### Scenario: Same calls after the regeneration
- **WHEN** the regenerated fixture is compared with the 0.6.1 one
- **THEN** both list the same calls in the same order with the same parameters, except that each `color.<state>` value (`lineBadge.fill`, `ledgerMark.line`) is now `color.state.<state>`; only the trees differ

#### Scenario: Only the mark trees change in 0.8.1
- **WHEN** the 0.8.1 fixture is compared with the 0.8.0 one
- **THEN** both list the same calls with the same parameters in the same order, the trees of the three `ledgerMark` calls differ, and every other tree but those of the 16 `focus` nodes is deep-equal

#### Scenario: Only the focus nodes change with ADR 0017
- **WHEN** each `focus` tree of the fixture is compared with its 0.8.0 one
- **THEN** the two differ only in the face's `fill`, `#8FB2FF` then `#FFFFFF`, and its `stroke-width`, 3 then 4.5

#### Scenario: Only the mark lines change with ADR 0021
- **WHEN** the fixture's three `ledgerMark` trees are compared with those of 0.23.0
- **THEN** the two calls without `line` differ only in the bent line's stroke, `#E04E17` then `#0019A8`, and the one with `line` is deep-equal

### Requirement: Message arrow calls of 0.3.1 unchanged
Every `messageArrow` call valid in 0.3.1 SHALL stay valid and draw the tree and the `toSvg` bytes pinned in `test/fixtures/message-arrow-0.3.1.json`, the 0.7.0 output of the eight calls of `body-diagram-pieces` design §5, in the type of "Type of the pinned calls".

#### Scenario: Frozen 0.3.1 arrow calls
- **WHEN** the test re-calls the eight calls of `test/fixtures/message-arrow-0.3.1.json`
- **THEN** each tree deep-equals its pinned tree, and its body nodes then its text nodes, each through `toSvg` and joined with no separator, equal its pinned string

#### Scenario: A changed arrow is caught
- **WHEN** the head length of the drawing changes
- **THEN** the test fails and names the calls that differ

### Requirement: Piece calls of 0.5.0 unchanged
Every `milestonePin`, `countBadge`, `pill` and `messageArrow` call valid in 0.5.0, with each top-level `color.<state>` value written `color.state.<state>`, SHALL stay valid, unless it names a token removed since, and draw the tree and the `toSvg` bytes pinned in `test/fixtures/pieces-0.5.0.json`, regenerated with 0.7.0 output and that rewrite. Two things differ from 0.7.0: the paint of the `failFast` arrows ("Message arrow kinds") and the type ("Type of the pinned calls").

#### Scenario: Frozen 0.5.0 calls
- **WHEN** the test re-calls the 44 calls of `test/fixtures/pieces-0.5.0.json`
- **THEN** all 44 trees deep-equal their pinned trees, and their body then text nodes through `toSvg`, joined with no separator, equal the pinned strings; the pill with ``text: "a `b` c"`` has the children `a `, a `tspan` holding `b`, and ` c`

#### Scenario: A changed pin is caught
- **WHEN** the default stem of `milestonePin` changes
- **THEN** the test fails and names the pin calls that differ

#### Scenario: Same 0.5.0 calls after the regeneration
- **WHEN** the regenerated fixture is compared with the 0.6.1 one
- **THEN** both list the same 44 calls in the same order with the same parameters, except that each `color.<state>` value (for example a `milestonePin` or `pill` `fill: "color.transitional"`) is now `color.state.<state>`

### Requirement: Store node calls of 0.14.1 unchanged
Every `storeNode` call valid in 0.14.1 SHALL draw the same tree and the same `toSvg` bytes as in 0.14.1, but for the type ("Type of the pinned calls").

#### Scenario: Frozen store node calls
- **GIVEN** `test/fixtures/store-node-0.14.1.json`, written by `scripts/freeze-store-node.ts` from `d334273` (0.14.1) before any code, with the drawing code of `d334273`, then given the type of ADR 0022: 8 calls at `x: 0`, `y: 0`; at `width: 100`, `height: 60`, `text: ["IDs"]` alone, with `subtitle: "in memory"`, with `fill: "color.state.healthy"`, with `ry: 15` and with `surface: "dark"`; `width: 160`, `height: 120`, `text: ["a", "b", "c"]`; ``width: 200, height: 122, text: ["`orderId`"], textSize: 36``; and `width: 120`, `height: 80`, `text: ["IDs"]`, `inkScale: 2`
- **WHEN** each call is made again
- **THEN** its tree is deep-equal to the pinned tree and its body then text nodes through `toSvg`, joined with no separator, equal the pinned string

#### Scenario: A changed store node is caught
- **GIVEN** the same fixture
- **WHEN** each call is made with the default `ry` drawn as 9 instead of 8 (the call's own `ry` kept)
- **THEN** exactly the 7 calls without `ry` differ from their pinned tree, and the call with `ry: 15` does not

### Requirement: Queue node calls of 0.14.1 unchanged
Every `queueNode` call valid in 0.14.1 SHALL draw the same tree and the same `toSvg` bytes as in 0.14.1, but for the type ("Type of the pinned calls").

#### Scenario: Frozen queue node calls
- **GIVEN** `test/fixtures/queue-node-0.14.1.json`, written by `scripts/freeze-eip-book-pieces.ts` from `d26f254` before any code, then given the type of ADR 0022. It holds 8 calls at `x: 0`, `y: 0`:
  - at `width: 100`, `text: ["orders"]`: alone, with `subtitle: "durable"`, with `fill: "color.state.healthy"` and with `surface: "dark"`;
  - `width: 100`, `height: 60`, `text: ["orders"]`;
  - `width: 160`, `height: 120`, `text: ["a", "b", "c"]`;
  - ``width: 200, height: 60, text: ["`orderId`"], textSize: 36``;
  - `width: 120`, `height: 60`, `text: ["orders"]`, `inkScale: 2`.
- **WHEN** each call is made again
- **THEN** its tree is deep-equal to the pinned tree, and its body then text nodes through `toSvg`, joined with no separator, equal the pinned string

#### Scenario: A changed queue node is caught
- **GIVEN** the same fixture
- **WHEN** each call is made with `height: 47` unless the call sets its own `height`
- **THEN** exactly the 4 calls without `height` differ from their pinned tree

### Requirement: Stamp calls unchanged
`stamp` SHALL draw, for every call of `test/fixtures/stamp-0.12.0.json`, the pinned tree and `toSvg` bytes: round and `rect`, at the default `r` and at 24, with the default `rotate` and `fill` and with `rotate` 0 and `fill` `color.white`, word `GO` (8 calls). The fixture's set fill was `illustration.accent` until that token left; only that value and the type ("Type of the pinned calls") changed in it.

#### Scenario: Stamp calls of 0.12.0 unchanged
- **WHEN** each call is made
- **THEN** its tree is deep-equal to the pinned tree and its `toSvg` bytes are equal

#### Scenario: Only the set fill changes
- **WHEN** the fixture is compared with the one of 0.23.0
- **THEN** but for the type, the four calls without `fill` are deep-equal, and the other four differ only in the fill: as parameter, in the tree and in the pinned SVG

## REMOVED Requirements

### Requirement: Face of a text
**Reason**: its scenario "First family outside Source" named the old type.
**Migration**: "Face of a drawn text" holds the same rules for the three IBM Plex families.

### Requirement: Catalogue sheet in Source
**Reason**: the sheet is drawn in IBM Plex.
**Migration**: "Catalogue sheet carries its type" holds the same rules.
