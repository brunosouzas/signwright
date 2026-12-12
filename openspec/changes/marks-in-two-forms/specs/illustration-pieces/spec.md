## ADDED Requirements

### Requirement: Pieces of the package
The library SHALL export 61 pieces with the parameters and defaults of their designs, in order: the 26 cover pieces of `illustration-pieces` §4, the nine of `metro-and-diagram-pieces` §3, the six of `stackledger-map-and-link-pieces` §3, the ten of `body-diagram-pieces` §3, `stateStart`, `emote`, `bankObject`, `symbol`, `brandNotationIcon`, `categoryIcon`, `headline`, `questionToken`, `keyboard` and `stateSign`.

#### Scenario: Every piece draws with its defaults
- **WHEN** the catalogue test calls each of the 61 pieces with only its required parameters
- **THEN** each returns valid tags only and colours that are token values; every piece except `edgeLabel` and `headline` returns a non-empty `body`, and those two return an empty `body` and a non-empty `text`

#### Scenario: Catalogue sheet
- **WHEN** `npm run pieces:sheet -- --out <file.svg>` runs
- **THEN** it writes one SVG with every piece once, labelled with its name in the mono font, and prints `wrote <file>`

#### Scenario: Seven-role cast gone
- **WHEN** the test reads the package root's exports and `PIECE_NAMES`
- **THEN** `mascot`, `MASCOTS`, `MASCOT_ACTIONS` and `MASCOT_FACES` are absent, while `emote` and `EMOTE_KINDS` are exported

#### Scenario: Question token in the catalogue
- **GIVEN** the package root's exports
- **WHEN** the test reads `PIECE_NAMES` and `PIECES`
- **THEN** `questionToken` is the 59th of the 61 names, after `headline`, and `PIECES.questionToken` is the exported `questionToken`

#### Scenario: First cast gone
- **WHEN** the test reads the package root's exports and `PIECE_NAMES`
- **THEN** `PIECE_NAMES` ends with `headline`, `questionToken`, `keyboard`, `stateSign`; `mira`, `visor`, `drone`, `kiu`, `sinal`, `balao` and `chaves` are in neither; and `CAST_EXPRESSIONS`, `CAST_VIEWS`, `CAST_FACINGS` and `VISOR_FACINGS` are not exported

### Requirement: Words only from the caller
A piece SHALL draw no word of its own: the only text nodes are the caller's `text`, `word` or label parameters and the glyphs `?` (a question row of a `sheet`, and `questionToken`) and the tick path. An empty label is rejected.

#### Scenario: Stamp word
- **WHEN** `stamp` is called with `word: "GO"`
- **THEN** its `text` holds exactly one text node, `GO`

#### Scenario: Empty label
- **WHEN** `pill` is called with `text: ""`
- **THEN** it throws a `RangeError` naming `text`

#### Scenario: The token's only glyph
- **GIVEN** `questionToken({ cx: 0, cy: 0 })`
- **WHEN** the strings of its `text` are listed
- **THEN** the list is exactly `?`

### Requirement: State colours only on a state
A `color.state.*` value or a `brand.<theme>` state role (`success`, `warning`, `blocked`, `failure`) SHALL appear in "V2 palette of every piece" only where it means a state: `checkBadge`'s disc, a `tail` check on a `sheet`, `stamp`'s face, `serverStack`'s failing light, the emotes `problem`, `refused` and `worked`, `renewalRing`'s inner band, an owned `licenceMark`, `eipIcon` and `nameTag`'s icon, the `deadLetterChannel` icon, and a `failure` or `failFast` `messageArrow`.

#### Scenario: State colours where they mean a state
- **WHEN** `checkBadge`, `stamp`, `licenceMark` and `renewalRing` are drawn with their required parameters
- **THEN** the badge's disc, the stamp's face and the licence's face are `#3DDC84`, and the ring's inner band is `#FF8A3D`

#### Scenario: Failing light only when failing
- **WHEN** `serverStack` is drawn with `units: 3`, once without `failing` and once with `failing: 1`
- **THEN** the first holds no `color.state.*` value, and the second holds `#E04848` only on that unit's light

#### Scenario: A sheet's check
- **GIVEN** a `sheet` whose only row has `tail: "check"`, and the same sheet without the tail
- **WHEN** both are drawn
- **THEN** the first holds `#3DDC84` only on the tail box, and the second holds no `color.state.*` value

### Requirement: Signature of each brand
`symbol` SHALL take `brand` (`brunosouzas`, the default, `tenavu`, `stackledger`) and draw by default its Signature: one group with `stroke="none"` in the 32 × 32 box holding the letter, one `path` filled `brand.<surface>.text`, then its moon, a `circle` r 3.35 at the end of the letter's line, after a gap that shows the ground. The moon of `brunosouzas` takes the letter's colour, a product's its accent, `brand.<surface>.tenavuAccent` or `stackledgerAccent`.

#### Scenario: The parent Signature in ink
- **WHEN** `symbol({ x: 0, y: 0 })` is called on light and on dark, with and without `brand: "brunosouzas"` and `form: "signature"`
- **THEN** its group has `stroke="none"` and holds the outline of the `b` in design.md of `marks-in-two-forms` ("Geometry"), with `fill-rule` `evenodd`, then the circle (8, 4.4) r 3.35, both `#121212` on light and `#F1EEE8` on dark, and nothing else

#### Scenario: The tenavu mark
- **WHEN** `symbol({ x: 0, y: 0, brand: "tenavu" })` is called
- **THEN** its group has `stroke="none"` and holds the outline of the `t` filled `#121212`, then the circle (23, 13.4) r 3.35 filled `#0B6E75`, and nothing else

#### Scenario: The stackledger mark on dark
- **WHEN** `symbol({ x: 0, y: 0, brand: "stackledger", surface: "dark" })` is called
- **THEN** its group holds the outline of the `s` filled `#F1EEE8`, then the circle (21.8, 13.3) r 3.35 filled `#5B7BFF`

#### Scenario: Unknown brand
- **WHEN** `symbol` is called with `brand: "acme"`
- **THEN** it throws a `RangeError` naming `brand` and listing the three brands

### Requirement: Signs of the tenavu products
`symbol` with `brand: "tenavu"` SHALL take an optional `sign` (`log`, `errors`, `audit`, `contract`), which draws tenavu's Part with that sign cut out of the plug in place of the letter and the moon (design.md of `marks-in-two-forms`, "Geometry"). A `sign` asks for the Part by itself: `form` may be left out. `sign` with any other brand, or with `form: "signature"`, is refused. Of several refusals only the first is reported: the brand, the form, then the size.

#### Scenario: A sign inside the plug
- **WHEN** `symbol` is called with `brand: "tenavu"` and each of the four signs, with and without `form: "part"`
- **THEN** both calls draw the same tree, one path in `#0B6E75` whose outline is the plug's; the points of the sign's strokes lie outside it, and the points of the `t` and the moon that no sign's stroke covers lie inside it

#### Scenario: A sign without tenavu
- **WHEN** `symbol` is called with `sign: "log"` and no `brand`, or with `brand: "stackledger"`
- **THEN** it throws a `RangeError` naming `sign`

#### Scenario: A sign on the Signature
- **WHEN** `symbol` is called with `brand: "tenavu"`, `sign: "log"` and `form: "signature"`
- **THEN** it throws a `RangeError` naming `sign`: "a sign needs the part"

#### Scenario: Several reasons, one refusal
- **WHEN** `symbol` is called at `scale` 0.5 with `sign: "log"` and `form: "signature"`, for `stackledger`, then for `tenavu`
- **THEN** the first error is "only the tenavu mark takes a sign" and the second "a sign needs the part"

### Requirement: Mark parts
`symbol` SHALL take `form`: `signature` (the default) or `part`. `form: "part"` draws the brand as a piece of the motherboard, brunosouzas a chip, tenavu a network plug, stackledger a memory stick: one group with `stroke="none"` holding one `path` in one colour, `brand.<surface>.text` for `brunosouzas` and the product's accent for a product. The letter, the moon or the sign, and the contacts, are holes or notches of that path. The package exports `MARK_FORMS` and the type `MarkForm`.

#### Scenario: One colour per part
- **WHEN** the Part of each brand is drawn on light and on dark
- **THEN** each tree is one group with `stroke="none"` holding one `path` with `fill-rule` `evenodd`, no `stroke`, no `id`, no `mask` and no `clip-path`, filled `#121212`, `#0B6E75` and `#0019A8` on light, and `#F1EEE8`, `#55C2C9` and `#5B7BFF` on dark

#### Scenario: Unknown form
- **WHEN** `symbol` is called with `form: "chip"`
- **THEN** it throws a `RangeError` naming `form` and listing `signature, part`, the names in `MARK_FORMS` of the package root

### Requirement: Mark geometry
Every mark SHALL follow the geometry of `marks-in-two-forms` design.md ("Geometry") in the 32 × 32 box. A point more than 0.05 from every edge is in a letter when it is within half the width of its centre line and more than 4.85 from the moon's centre; it is in a Part when it is in the body or a pin, and not in a contact, the letter, the moon or the sign as the tables place them.

#### Scenario: The path is the mark
- **GIVEN** the letters of the three Signatures, and the seven Parts: the three brands, and tenavu with each sign
- **WHEN** a grid of points 0.1 apart over the box is tested against the path and against the tables' shapes (a stroke is every point within half its width of its line), leaving out the points within 0.05 of an edge
- **THEN** both agree on every point, and every path lies inside the 32 × 32 box

#### Scenario: A moved letter is caught
- **WHEN** the same test gets the chip with the letter's offset moved by 0.5
- **THEN** it reports points that disagree

#### Scenario: A notch outside the body is caught
- **WHEN** the same test gets a memory stick whose notches are holes that run to y 26.2, past the body's edge at 26
- **THEN** it reports points under the stick, which such a path fills

### Requirement: The Part starts at 24 units
A Part SHALL be refused below `scale` 0.75, 24 units wide, where its contacts and its letter no longer read: the error names `scale` when `form: "part"` asked for it, and `sign` when only the sign did. The Signature has no such limit.

#### Scenario: Smallest Part
- **WHEN** `symbol` is called with `form: "part"` at `scale` 0.75, then at 0.74
- **THEN** the first draws, and the second throws a `RangeError` naming `scale`: "a part needs 24 units: use the signature below scale 0.75"

#### Scenario: Smallest sign
- **WHEN** `symbol` is called with `brand: "tenavu"` and `sign: "log"` at `scale` 0.5
- **THEN** it throws a `RangeError` naming `sign`, with the same words

#### Scenario: A small Signature
- **WHEN** `symbol({ x: 0, y: 0, scale: 0.5 })` is called
- **THEN** it draws the Signature

#### Scenario: A part too small in a spec
- **WHEN** a cover spec holds `{ "piece": "symbol", "x": 10, "y": 10, "form": "part", "scale": 0.5 }`
- **THEN** the command reports `pieces[0].scale: a part needs 24 units: use the signature below scale 0.75`, exits 1 and writes nothing

### Requirement: The old orange is gone
No token SHALL hold `#E04E17`, `#FF7A45` or `#B83A0C`, the parent accent of 0.23.0, and no piece SHALL draw one of its own, so orange means blocked everywhere in the package (ADR 0017, ADR 0021). A token path that held one is an unknown path. A data colour that a call passes is drawn as given ("Line colours from data").

#### Scenario: The accent is caught
- **WHEN** the palette check is given a `robot` tree whose antenna tip is filled `#E04E17`, then a `symbol` tree whose moon is
- **THEN** it reports each

#### Scenario: No token holds it
- **WHEN** the values of `tokens.json` are listed
- **THEN** none is one of the three, in any letter case

#### Scenario: A spec that names the old accent
- **WHEN** a cover spec gives a `blockArrow` the fill `illustration.accent`
- **THEN** the command reports `pieces[0].fill` as an unknown colour token, exits 1 and writes nothing

#### Scenario: Bank objects in ink
- **WHEN** each bank object is drawn in both themes
- **THEN** no fill or stroke is `#E04E17` or `#FF7A45`, and the parts that held it take the object's outline colour, `#121212` on light and `#ADA79D` on dark

### Requirement: Stamp calls unchanged
`stamp` SHALL draw, for every call of `test/fixtures/stamp-0.12.0.json`, the pinned tree and `toSvg` bytes: round and `rect`, at the default `r` and at 24, with the default `rotate` and `fill` and with `rotate` 0 and `fill` `color.white`, word `GO` (8 calls). The fixture's set fill was `illustration.accent` until that token left; only that value changed in it.

#### Scenario: Stamp calls of 0.12.0 unchanged
- **WHEN** each call is made
- **THEN** its tree is deep-equal to the pinned tree and its `toSvg` bytes are equal

#### Scenario: Only the set fill changes
- **WHEN** the fixture is compared with the one of `main` before this change
- **THEN** the four calls without `fill` are deep-equal, and the other four differ only in the fill: as parameter, in the tree and in the pinned SVG

## MODIFIED Requirements

### Requirement: Ledger mark
`ledgerMark` SHALL draw the 32-unit mark in a group translated to (`x`, `y`) and scaled by `size` / 32: a white page with one outline 1.25 wide, the bent line in `line` (default `brand.light.stackledgerAccent` on both surfaces: the page is white) and two white ink-outlined stations, no text. `size` is from 12 to 512. The outline is `color.ink` on the light surface and `surface.dark.muted` on the dark one, so the page keeps one outline that reads on either background (ADR 0009).

#### Scenario: Favicon size
- **WHEN** `ledgerMark({ x: 0, y: 0 })` is called
- **THEN** its group has transform `translate(0 0) scale(1)` and holds, in order, the `rect` at (0.625, 0.625) 30.75 × 30.75 with radius 6.6, fill `#FFFFFF`, stroke `#121212` and stroke-width 1.25, the `path` `M7 23 L14 16 L25 16` with stroke `#0019A8` and width 4.5, and circles at (14, 16) r 4 and (25, 16) r 2.6

#### Scenario: Scaled and too small
- **WHEN** `ledgerMark` gets `size: 16`, and then `size: 8`
- **THEN** the first group has `scale(0.5)` with the same children; the second throws a `RangeError` naming `size`

#### Scenario: Mark on a dark surface
- **WHEN** `ledgerMark({ x: 0, y: 0, surface: "dark" })` is called
- **THEN** its group holds the same children as "Favicon size" except that the `rect`'s stroke is `#ADA79D`, and it holds no other `rect`

#### Scenario: Unknown surface on the mark
- **WHEN** `ledgerMark` gets `surface: "navy"`
- **THEN** it throws a `RangeError` naming `surface` and listing `light, dark`

### Requirement: Existing calls unchanged
Every call valid in 0.2.0, with each top-level `color.<state>` value written `color.state.<state>`, SHALL stay valid, unless it names a token removed since, and draw the tree pinned in `test/fixtures/pieces-0.2.0.json` (`stackledger-map-and-link-pieces` design §6b). 0.7.0 regenerated it from the v2 drawing with that rewrite; 0.8.1 replaced the trees of its three `ledgerMark` calls (card 303), ADR 0017 those of its 16 `focus` nodes, and ADR 0021 the line of two `ledgerMark` calls.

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
- **WHEN** the fixture's three `ledgerMark` trees are compared with those of `main` before this change
- **THEN** the two calls without `line` differ only in the bent line's stroke, `#E04E17` then `#0019A8`, and the one with `line` is deep-equal

### Requirement: Piece calls of 0.5.0 unchanged
Every `milestonePin`, `countBadge`, `pill` and `messageArrow` call valid in 0.5.0, with each top-level `color.<state>` value written `color.state.<state>`, SHALL stay valid, unless it names a token removed since, and draw the tree and the `toSvg` bytes pinned in `test/fixtures/pieces-0.5.0.json`, regenerated with 0.7.0 output and that rewrite. The `failFast` arrows alone differ from 0.7.0: their paint is that of "Message arrow kinds".

#### Scenario: Frozen 0.5.0 calls
- **WHEN** the test re-calls the 44 calls of `test/fixtures/pieces-0.5.0.json`
- **THEN** all 44 trees deep-equal their pinned trees, and their body then text nodes through `toSvg`, joined with no separator, equal the pinned strings; the pill with ``text: "a `b` c"`` has the children `a `, a `tspan` holding `b`, and ` c`

#### Scenario: A changed pin is caught
- **WHEN** the default stem of `milestonePin` changes
- **THEN** the test fails and names the pin calls that differ

#### Scenario: Same 0.5.0 calls after the regeneration
- **WHEN** the regenerated fixture is compared with the 0.6.1 one
- **THEN** both list the same 44 calls in the same order with the same parameters, except that each `color.<state>` value (for example a `milestonePin` or `pill` `fill: "color.transitional"`) is now `color.state.<state>`

### Requirement: Bank objects
The package SHALL export one `bankObject({ name, x, y, surface, scale })` piece and `BANK_OBJECT_NAMES` (`courier`, `lume`, `carga`, `anel`, `modulo`, `hub`), each object drawn with two idle eyes in `cast.eyes` on its screen and no other expression, for use on track covers; `modulo` has no inner strokes between its legs. A bank object SHALL NOT accept an `expression` or `face` parameter.

#### Scenario: Every bank object draws
- **WHEN** `bankObject` is called once for each name in `BANK_OBJECT_NAMES`, in both themes
- **THEN** every call returns a valid tree

#### Scenario: Idle eyes on every screen
- **WHEN** each bank object is drawn in both themes
- **THEN** each tree holds the idle eyes, filled `#FFC98A`, inside its screen, and the eyes are the same shapes in both themes

#### Scenario: Modulo legs
- **WHEN** `bankObject({ name: "modulo", x: 0, y: 0 })` is called
- **THEN** its tree holds no path `M-22 -40 L-32 -2 M22 -40 L32 -2`, the 0.6.1 drawing's two inner strokes between its legs

#### Scenario: Bank object has no face
- **WHEN** `bankObject({ name: "carga", x: 0, y: 0, face: "done" })` is called
- **THEN** it throws a `RangeError` naming `face` as an unknown parameter

### Requirement: Robot in the v2 grammar
`robot({ cx, top })` SHALL draw a white body and white ears, a `brand.light.text` visor showing two idle eyes in `cast.eyes`, one grille bar in `brand.light.border`, and an antenna tip in `color.ink`. No shape takes a state colour: the 0.6.1 green body, green ears and eyes, three mouth bars and orange `color.blocked` tip are gone.

#### Scenario: V2 robot
- **WHEN** `robot({ cx: 400, top: 140 })` is called
- **THEN** its body fills are only `#FFFFFF`, `#121212`, `#FFC98A` and `#D7D1C5`, with `#FFC98A` inside the visor and exactly one grille bar filled `#D7D1C5`, and no fill is `#3DDC84`, `#2BB673`, `#FF8A3D` or `#E04E17`

#### Scenario: Robot takes no colour
- **WHEN** `robot` gets `fill: "color.state.healthy"`
- **THEN** it throws a `RangeError` naming `fill` as an unknown parameter

### Requirement: Emote colours
An emote SHALL draw no shadow, its idea bulb in `cast.eyes` and its base in `brand.light.border`, no disc behind a burst (rays only), its drops and Zs in `color.white`, and its heart in `color.ink`; `problem` and `refused` keep `color.state.failure` and `worked` `color.state.healthy`. It reads no `cast` colour other than `cast.eyes`.

#### Scenario: Idea and liked
- **WHEN** `idea` and `liked` are drawn
- **THEN** the bulb is `#FFC98A`, its base `#D7D1C5`, the heart `#121212` on both surfaces, and no shape is a translated ink copy

#### Scenario: Every colour is allowed
- **WHEN** every kind is drawn with and without its burst, on both surfaces
- **THEN** every `fill` and `stroke` is `none` or the value of `color.white`, `color.ink`, `surface.dark.muted`, `cast.eyes`, `brand.light.border`, `color.state.failure` or `color.state.healthy`

### Requirement: Emote look frozen
For each emote call in `test/fixtures/emote-0.7.0.json` (each kind, with and without its burst, on both surfaces, at scale 1 and 2), the SHA-256 of `toSvg(g({}, ...body, ...text))` SHALL equal the call's recorded hash. The fixture was written from the 0.7.0 drawing the owner approved; ADR 0021 regenerated only the hashes of `liked`, whose heart is ink.

#### Scenario: Every call matches
- **WHEN** the test re-makes each call of the fixture
- **THEN** every hash matches

#### Scenario: A changed drawing is caught
- **WHEN** one coordinate of the idea's bulb changes
- **THEN** the test fails and names the calls whose hash differs

#### Scenario: Only the heart changes
- **WHEN** the regenerated fixture is compared with the one of `main` before this change
- **THEN** both list the same calls in the same order, and only the hashes of the `liked` calls differ

### Requirement: V2 palette of every piece
Each piece drawn with its defaults, on both surfaces when it takes one, SHALL use as `fill` and `stroke` only `none` or the value of a `brand.*` token but the product accents and state roles, a `surface.*` token, a default track ring, `color.white`, `color.ink`, `color.ring`, `color.panel`, an `illustration.*` token, or `cast.eyes`; a product's accent only on its own marks (`symbol`, its link icon, `ledgerMark`), and a state's colour only where "State colours only on a state" names it.

#### Scenario: Every piece in the v2 palette
- **WHEN** the test walks every node of each piece's required-only call of the catalogue test (`REQUIRED_ONLY`), with every required colour parameter (`rail.nodes`, `lineBadge.fill`, `pipe.fill`, `zone.fill`, `phaseBand.fill`) set to `color.ink`, `emote` drawn once per kind, `stateSign` once per kind, `categoryIcon` drawn once per category, `brandNotationIcon` once per name, `messageArrow` once per kind, `symbol` once per brand, form and sign, plus a `sheet` with a `tail` check and a `serverStack` with `failing: 1`
- **THEN** each `fill` and `stroke` is `none` or one of those values, a state's colour appears only on a piece's part listed in "State colours only on a state" (the node of that part, not another node of the same piece), and each listed part the call draws holds its state value

#### Scenario: Dark card on a piece without a surface
- **WHEN** the check walks `codePanel`, which takes no `surface`, with one line of each `color` and a `tall` line
- **THEN** it passes: the panel `#1D1C1A` and the lines `#ADA79D` and `#F1EEE8` are values of `brand.dark.*`

#### Scenario: A decorative state colour is caught
- **WHEN** the palette check is given a `gear` tree whose body is filled `#FFD25A` (its 0.6.1 default, `color.transitional`), then a `checkBadge` tree whose tick is also stroked `#3DDC84`, then a `robot` whose antenna tip takes each of `brand.<theme>.success`, `warning`, `blocked` and `failure`
- **THEN** it reports `gear` and `#FFD25A`, then `checkBadge`, `#3DDC84` and the tick's node, though the badge's disc may be `#3DDC84`, then each of the robot's eight

#### Scenario: Only the default track rings
- **WHEN** the palette check is given a `pill` tree filled `#E0ABC0` (`coverBackground.personalRose.ring`)
- **THEN** it reports `pill` and `#E0ABC0`, while every `categoryIcon` call passes

#### Scenario: The product accent is caught
- **WHEN** the palette check is given a `pill` tree filled `#0019A8` (`brand.light.stackledgerAccent`), then one filled `#0B6E75` (`brand.light.tenavuAccent`), then a `symbol` tree of tenavu whose moon is `#0019A8`
- **THEN** it reports each: a product's accent is drawn only on that product's marks

### Requirement: The stackledger link icon
`linkIcon` with `icon: "stackledger"` SHALL draw, after the face, one group `translate(7.01 3.26) scale(0.875)` holding the stackledger Signature's `s` and moon exactly as `symbol` draws them on the light surface, on both surfaces, every shape inside the face. Its title is `stackledger` and its description `stackledger icon: the product's mark, an s with the family's moon.`

#### Scenario: stackledger on light
- **WHEN** `linkIcon({ icon: "stackledger", x: 0, y: 0 })` is called
- **THEN** its group holds, in order, the face rect (2, 2) 38 × 38 radius 9 fill `#FFFFFF` stroke `#121212` at 2.5 and the group, whose children equal those of `symbol({ x: 0, y: 0, brand: "stackledger" })`'s group, and nothing else

#### Scenario: stackledger on dark
- **WHEN** `linkIcon({ icon: "stackledger", x: 0, y: 0, surface: "dark" })` is called
- **THEN** only the face rect's stroke differs from the light call, `#ADA79D`; the `s` stays `#121212` and the moon `#0019A8`

#### Scenario: Glyph inside the face
- **WHEN** the test computes the box of each glyph shape through the group's transform, widened by half its stroke width
- **THEN** every box lies within 2 to 40 on both axes, and the glyph's centre is within 0.01 of (21, 21)

#### Scenario: Same size as the other link icons
- **WHEN** `linkIcon({ icon: "stackledger", x: 10, y: 20, size: 28 })` is called
- **THEN** its group has the same transform as `linkIcon({ icon: "github", x: 10, y: 20, size: 28 })`, `translate(10 20) scale(28 / 46)`

#### Scenario: stackledger in an icon spec
- **WHEN** an icon spec holds `{ "piece": "linkIcon", "icon": "stackledger" }` with a title and a description
- **THEN** the command writes a 46 x 46 SVG holding the icon, and the palette check, admitting `brand.light.stackledgerAccent` for this icon, passes it on both surfaces

### Requirement: The brunosouzas link icon
`linkIcon` with `icon: "brunosouzas"` SHALL draw, after the face, one group `translate(7.9 7.11) scale(0.875)` holding the brand symbol's two shapes exactly as `symbol` draws them on the light surface (letter and moon in `brand.light.text`), on both surfaces, every shape inside the face. Its title is `brunosouzas.com` and its description `brunosouzas.com icon: the brand symbol, a b with a moon.`

#### Scenario: brunosouzas on light
- **WHEN** `linkIcon({ icon: "brunosouzas", x: 0, y: 0 })` is called
- **THEN** its group holds, in order, the face rect (2, 2) 38 × 38 radius 9 fill `#FFFFFF` stroke `#121212` at 2.5 and a group `translate(7.9 7.11) scale(0.875)` holding the outline of the `b`, then the circle (8, 4.4) r 3.35, both filled `#121212`, and nothing else

#### Scenario: brunosouzas on dark
- **WHEN** `linkIcon({ icon: "brunosouzas", x: 0, y: 0, surface: "dark" })` is called
- **THEN** only the face rect's stroke differs from the light call, `#ADA79D`; the letter and the moon stay `#121212`

#### Scenario: Same drawing as the symbol
- **WHEN** the glyph group's children are compared with the shapes inside the group of `symbol({ x: 0, y: 0 })`
- **THEN** they are equal, node for node

#### Scenario: Glyph inside the face, brunosouzas
- **WHEN** the test computes the box of each glyph shape through the group's transform, widened by half its stroke width
- **THEN** every box lies within 2 to 40 on both axes, and the box of both (about x 12 to 30, y 8 to 34) has its centre within 0.01 of the face's centre (21, 21)

#### Scenario: brunosouzas in an icon spec
- **WHEN** an icon spec holds `{ "piece": "linkIcon", "icon": "brunosouzas" }` with a title and a description, on light and with `surface: "dark"`
- **THEN** the command writes a 46 x 46 SVG holding the icon, and the palette check passes the drawn tree on both surfaces

### Requirement: Keyboard
The package SHALL export `keyboard({ x, y, width, surface })`, the laptop's base (`supporting-characters` design §4): one `g` with `data-piece` `keyboard` holding a `rect` at (`x`, `y`), `width` × 16, radius 6, filled `color.white`, stroked at `outline.block` (ink on light, `surface.dark.muted` on dark), then a `g` with `stroke` `none` holding floor((`width` − 44) / 21) + 1 keys, 12 × 4, radius 2, filled `color.ink`, at (`x` + 16 + 21·i, `y` + 6). No `text`.

#### Scenario: Default keyboard
- **GIVEN** `keyboard({ x: 0, y: 0 })`
- **WHEN** it is drawn
- **THEN** its body is one `g` with `data-piece` `keyboard` holding the slab `rect` (0, 0, 150 × 16, radius 6, `fill` `#FFFFFF`, `stroke` `#121212`, `stroke-width` 4, `stroke-linejoin` `round`), then a `g` whose only attribute is `stroke` `none`, holding six keys at x 16, 37, 58, 79, 100 and 121, y 6, each filled `#121212`; its `text` is empty

#### Scenario: Keyboard on the dark surface
- **GIVEN** `keyboard({ x: 0, y: 0, surface: "dark" })`
- **WHEN** it is drawn
- **THEN** the slab is stroked `#ADA79D` and the keys stay `#121212`

#### Scenario: Key count follows the width
- **GIVEN** `keyboard` with `width` 80 and 300
- **WHEN** they are drawn
- **THEN** they hold 2 and 13 keys, the last ending at least 16 units inside the slab's right edge

#### Scenario: Keyboard carries its own stroke
- **GIVEN** the keyboard on light and dark
- **WHEN** the test walks its body
- **THEN** the slab has its own `stroke` and `stroke-width`, and every key has a `fill` and an ancestor `g` inside the piece with `stroke` `none`, so no shape takes the cover command's outline ("Token and keyboard drawn" checks it in a cover)

### Requirement: The tenavu link icon
`linkIcon` with `icon: "tenavu"` SHALL draw, after the face, one group `translate(7.63 6.21) scale(0.875)` holding the tenavu Signature's `t` and moon exactly as `symbol` draws them on the light surface, on both surfaces, every shape inside the face. It takes no sign. Its title is `tenavu` and its description `tenavu icon: the product's mark, a t with the family's moon.`

#### Scenario: tenavu on both surfaces
- **WHEN** `linkIcon({ icon: "tenavu", x: 0, y: 0 })` is called, then with `surface: "dark"`
- **THEN** each group holds the face rect and a group with that transform whose children equal those of `symbol({ x: 0, y: 0, brand: "tenavu" })`'s group, and only the face rect's stroke differs, `#121212` then `#ADA79D`

#### Scenario: tenavu inside the face
- **WHEN** the test computes the box of each glyph shape through the group's transform, widened by half its stroke width
- **THEN** every box lies within 2 to 40 on both axes, and the glyph's centre is within 0.01 of (21, 21)

## REMOVED Requirements

### Requirement: Mira and the pillar cast pieces

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Visor holds a sheet

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Held sheet parameters

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Visor faces left or right

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Mirrored Visor keeps its outline and words

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Cast calls of 0.11.0 unchanged

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Balão

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Balão parameters

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Chaves

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Chaves's silhouette

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Chaves parameters

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Supporting characters face left or right

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Supporting cast follows the cast rules

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Emote spot beside the head

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: None in the package. The next character is a part of the motherboard, with its own model sheet, built for the first video that needs it. An earlier version of the package keeps these pieces.

### Requirement: Existing outputs unchanged by the supporting cast

**Reason**: The first cast leaves the package (ADR 0023). Its check of `stamp` is now "Stamp calls unchanged".

**Migration**: None: the frozen fixtures of the other pieces have their own requirements.

### Requirement: No parent accent outside the marks

**Reason**: The exception it described is over: the marks, `ledgerMark` and the emote `liked` lose the orange too (ADR 0021). Its scenario "Bank objects in ink" moves to "The old orange is gone".

**Migration**: `color.ink` for a mark's own ink, or the product's accent where the product is named.

### Requirement: Piece catalogue

**Reason**: Its scenario on the supporting cast no longer holds (ADR 0023).

**Migration**: "Pieces of the package", with 61 pieces.

### Requirement: Words come from the caller

**Reason**: Two of its scenarios are about the first cast (ADR 0023).

**Migration**: "Words only from the caller".

### Requirement: State colours that keep a meaning

**Reason**: Two of its scenarios are about the first cast (ADR 0023).

**Migration**: "State colours only on a state".

### Requirement: Brand family marks

**Reason**: The parent mark is no longer the one 0.19.0 draws, and a product's letter is ink (ADR 0021).

**Migration**: "Signature of each brand"; `form: "part"` draws the other form.

### Requirement: Product signs

**Reason**: A sign no longer stands beside the letter, under the moon: it is inside the Part (ADR 0021).

**Migration**: "Signs of the tenavu products": the same calls, with `scale` 0.75 or more.
