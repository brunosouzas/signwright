## ADDED Requirements

### Requirement: Avatar is the Part on a square
An `avatar` SHALL draw the brand's Part on one square of `brand.light.bg`, the same for every brand: 50 units wide, the mark's 32-unit box at (9, 9), so the mark clears a round crop. A spec without a product brand SHALL accept an optional `background`, a `coverBackground` name but `neutralDark`: the square takes that pair's `fill`, with the same mark and margin, and its ring colour is unused.

#### Scenario: Avatar on a cover ground
- **WHEN** an avatar spec has `background: "trackAi"`
- **THEN** the written SVG is 500 × 500 and its square is filled `#C5CDF2`, with the same mark group as without `background`

#### Scenario: Default avatar
- **WHEN** an avatar spec has no `brand` and no `background`
- **THEN** the written SVG is 500 × 500, its square is filled `#F6F3EC`, and one group `scale(10)` holds the chip that `symbol({ x: 9, y: 9, form: "part" })` draws

#### Scenario: Round crop
- **WHEN** the corners of the 32-unit box of any avatar are compared with the circle inscribed in the frame
- **THEN** every point of the mark's path lies inside the circle

### Requirement: A mark takes no outline
Wherever a format outlines its pieces, a `symbol` or the signature SHALL keep `stroke="none"` on its own group, the parent's included: with the frame's outline the gap between the moon and the letter would close.

#### Scenario: Marks in an outlined frame
- **WHEN** a cover spec holds a `symbol` of each brand, in both forms, and `signature: true`
- **THEN** each mark's group has `stroke="none"`, and no shape of a mark inherits the frame's outline

### Requirement: Question token and keyboard in a spec
Every format that takes `pieces` but `icon` SHALL accept `questionToken` and `keyboard` like any piece: checked against their parameters, with each problem at its JSON path. Their shapes go in the outlined group, and the token's `?` in the labels group, never stroked.

#### Scenario: Token and keyboard drawn
- **GIVEN** a valid cover spec whose `pieces` are `{ "piece": "questionToken", "cx": 200, "cy": 120, "scale": 1.5 }` and `{ "piece": "keyboard", "x": 300, "y": 300 }`
- **WHEN** the command builds it
- **THEN** the outlined group holds the `questionToken` body group and the `keyboard` group, whose keys each have an ancestor inside that group with `stroke` `none`; the labels group holds one `?`, with no ancestor carrying a `stroke` attribute

#### Scenario: Problems at their paths
- **GIVEN** a cover spec whose `pieces` are a `questionToken` with `scale: 0` and a `keyboard` with `width: 79`
- **WHEN** the command runs
- **THEN** it prints `pieces[0].scale` and `pieces[1].width`, in that order, exits 1 and writes nothing

#### Scenario: A character in a spec
- **WHEN** a cover spec holds `{ "piece": "mira", "x": 100, "y": 300 }`
- **THEN** `pieces[0].piece` is reported as `unknown piece "mira"`, listing the 61 piece names, the command exits 1 and writes nothing

### Requirement: Traces behind a mark
A `cover`, `banner`, `linkedin-card`, `og`, `linkedin-banner` or `social` spec SHALL take `traces` in place of `rings`: the copper of a board, drawn in the rings' layer and clipped like them. Each trace is a line through its `points`, in the background's ring colour at `cover.traceWidth`, with round caps and joins. With `pad: true` it ends in a circle of `cover.tracePadRadius` at its last point, stroked like the line and filled with the background. Pads are drawn after every line.

#### Scenario: Traces drawn
- **WHEN** a spec of each of the six formats with `background: "trackIntegration"` has `traces` `[{ "points": [[0, 100], [100, 100], [150, 150]], "pad": true }, { "points": [[300, 0], [300, 80]] }]`
- **THEN** the frame's clipped group holds the paths `M0 100 L100 100 L150 150` and `M300 0 L300 80`, stroked `#E3AB84` at 5, then one circle at (150, 150) of radius 8 filled `#F7C6A1`, and no ring

#### Scenario: Traces under the pieces
- **WHEN** a `banner` spec has `traces` and a `pill`
- **THEN** the traces come before the outlined group

### Requirement: Rings or traces
A spec of those formats SHALL have `rings` or `traces`, not both: with both, `traces` is reported as "rings or traces, not both"; with neither, `rings` is reported as before. A `diagram`, `icon`, `favicon` or `avatar` spec SHALL refuse `traces` with "not used by the <format> format".

#### Scenario: Both grounds
- **WHEN** a cover spec has valid `rings` and valid `traces`
- **THEN** only `traces` is reported, as "rings or traces, not both", the command exits 1 and writes nothing

#### Scenario: Neither ground
- **WHEN** a cover spec has neither
- **THEN** `rings` is reported as "missing or not an object (expected cx, cy and an optional radius)"

#### Scenario: Traces refused by the other formats
- **WHEN** a `diagram`, an `icon`, a `favicon` and an `avatar` spec have `traces`
- **THEN** each run reports `traces` as "not used by the <format> format" and writes nothing

### Requirement: Trace keys
`traces` SHALL be an array of 1 to 60 objects with `points`, 2 to 40 pairs of numbers within ±10000, and an optional boolean `pad`. Each step between two points is horizontal, vertical or at 45°, within 0.01, and has a length. Every problem is reported at its JSON path, and a `color` as "unknown parameter: the trace colour comes from the background".

#### Scenario: Traces that are not traces
- **WHEN** a cover spec has `traces: []`, then `traces: [1, { "points": [[0, 0]] }, { "points": [[0, 0], [1, "a"]], "pad": 1, "color": "color.ink", "width": 3 }]`
- **THEN** the first run reports `traces` as "expected 1 to 60 traces", and the second reports `traces[0]` as "expected an object with points and an optional pad", `traces[1].points` as "expected 2 to 40 points", `traces[2].color`, `traces[2].pad` as "expected true or false", `traces[2].points[1]` as "expected [x, y], two numbers from -10000 to 10000" and `traces[2].width` as "unknown parameter (expected points, pad)"

#### Scenario: A pin rounded to two decimals
- **WHEN** a trace has `points` `[[100, 0], [100.01, 100]]`, then `[[100, 0], [100.02, 100]]`
- **THEN** the first is drawn, and the second is reported at `points[1]`

#### Scenario: A bend off the grid
- **WHEN** a trace has `points` `[[0, 0], [100, 0], [150, 20], [150, 20]]`
- **THEN** `points[2]` and `points[3]` are reported as "a trace runs straight or at 45 degrees from the point before"

### Requirement: The mark's images stand on traces
`og-headline` and `linkedin-banner`, the fixtures whose subject is a Part, SHALL stand it on `traces`, not on `rings`, and every pin of the chip SHALL have one trace that starts at its end.

#### Scenario: A trace at every pin
- **WHEN** the test reads the two specs
- **THEN** neither has `rings`, and the first points of the first twelve traces are the twelve pin ends of the chip at the symbol's `x`, `y` and `scale`, within 0.01

## MODIFIED Requirements

### Requirement: Cover spec format
A spec SHALL be a JSON object with `id` (safe slug), `title` and `description` (non-empty strings), optional `format` (`cover`, `banner`, `diagram`, `icon`, `favicon`, `linkedin-card`, `og`, `avatar`, `linkedin-banner`, `social`, `flow`; default `cover`) and the keys its format allows: `background`, `rings` (`cx`, `cy`, optional `radius`), `traces`, `pieces`, `custom`, `customAt`, `height`, `text`, `signature`, `brand`, `sign`. `flow` has its own ("Flow spec keys"). Any other key is an error.

#### Scenario: Unknown background and piece
- **WHEN** a spec has `background: "pink"` and a piece `{ "piece": "rocket" }`
- **THEN** both are reported, `background` before `pieces[0].piece`, the second listing the 61 piece names, the last `stateSign`

#### Scenario: Unsafe id
- **WHEN** `id` is `../sdd` or `SDD`
- **THEN** `id` is reported as not a safe slug

#### Scenario: Invalid JSON
- **WHEN** the spec has a trailing comma
- **THEN** the command prints the parser's line and column, exits 1 and writes nothing

#### Scenario: Unknown format
- **WHEN** a spec has `format: "poster"`, or `format: 1`
- **THEN** exactly one problem is printed for `format`: "expected one of cover, banner, diagram, icon, favicon, linkedin-card, og, avatar, linkedin-banner, social, flow", the command exits 1 and writes nothing

#### Scenario: Ring count in a spec
- **WHEN** a cover, banner or diagram spec has `rings.count: 30`
- **THEN** `rings.count` is reported as "unknown parameter: the ring count comes from the format"

#### Scenario: Flow keys in another format
- **WHEN** a diagram spec has `lanes: []`
- **THEN** `lanes` is reported as an unknown key

### Requirement: Emote on a cover
A cover, banner or diagram spec SHALL accept `emote` in `pieces` like any other piece, checked with the same schema and relations, with problems reported at their JSON path. `mascot` is no longer a piece: an entry naming it is an unknown piece.

#### Scenario: Emote drawn
- **WHEN** a cover spec has the piece `{ "piece": "emote", "kind": "idea", "x": 520, "y": 160 }`
- **THEN** the command writes the cover, and its outlined group holds a `g` with `data-emote` `idea`

#### Scenario: Mascot refused
- **WHEN** a cover spec has `{ "piece": "mascot", "who": "dev", "x": 0, "y": 0 }` and `{ "piece": "emote", "kind": "zzz", "x": 0, "y": 0 }`
- **THEN** both are reported, `pieces[0].piece` ("unknown piece \"mascot\"", listing the 61 piece names, the last `stateSign`) before `pieces[1].kind`, the command exits 1 and writes nothing

### Requirement: Signature lockup
A `cover`, `banner`, `linkedin-card`, `og` or `social` spec SHALL accept an optional boolean `signature`; `true` adds the Signature of brunosouzas, 24 units wide, after every piece and before the labels, its box `cover.signatureMargin` from the frame's right and bottom edges. It takes no outline from the frame. A `diagram`, `favicon`, `avatar`, `icon` or `linkedin-banner` spec refuses the key (for the icon: "Icon keys").

#### Scenario: Signature drawn
- **WHEN** a cover spec has `signature: true`
- **THEN** the written SVG's outlined group ends with a group `data-piece` `signature` holding only the group `symbol` draws for `brunosouzas` on light at `scale` 0.75, with `stroke="none"`, at (frame width − `cover.signatureMargin` − 24, frame height − `cover.signatureMargin` − 24)

#### Scenario: No signature by default
- **WHEN** a cover spec omits `signature`
- **THEN** the written SVG has no signature group

#### Scenario: Signature refused by an icon
- **WHEN** an icon spec has `signature: true`
- **THEN** `signature` is reported as "not used by the icon format" and nothing is written, where 0.6.x accepted it and drew nothing

#### Scenario: Signature refused by a LinkedIn banner
- **WHEN** a `linkedin-banner` spec has `signature: true`, then `signature: false`
- **THEN** each run reports `signature` as "not used by the linkedin-banner format", exits 1 and writes nothing

### Requirement: Brand on favicon and avatar
A `favicon` or `avatar` spec SHALL accept `brand` (`brunosouzas`, `tenavu`, `stackledger`); no `brand` is `brunosouzas`. A favicon draws the brand's Signature: the parent's in both themes, with no tile; a product's on the light surface at (3, 3) of a 38-unit tile in `brand.light.bg`, 32 × 32, corner radius 7, no `<style>`. An avatar draws the Part ("Avatar is the Part on a square"). Other formats refuse `brand`.

#### Scenario: Product favicon
- **WHEN** a `favicon` spec has `brand: "tenavu"`, then `brand: "stackledger"`
- **THEN** each SVG is 32 × 32 with `viewBox` 0 0 38 38, a rect filled `#F6F3EC` with `rx="7"`, that brand's Signature at (3, 3), its letter `#121212` and its moon in the product's accent, and no `<style>`

#### Scenario: Product avatar
- **WHEN** an `avatar` spec has `brand: "tenavu"`, then `brand: "stackledger"`
- **THEN** each SVG is 500 × 500, its full square is filled `#F6F3EC`, and one group `scale(10)` holds what `symbol` draws for that brand with `form: "part"` at (9, 9)

#### Scenario: Parent output unchanged
- **WHEN** an avatar spec and a favicon spec are built with `brand: "brunosouzas"` and without `brand`
- **THEN** each pair is byte-identical: naming the parent changes nothing; and the favicon's two groups hold the Signature in `#121212` and in `#F1EEE8`

#### Scenario: Brand refused
- **WHEN** an `og` spec has `brand: "tenavu"`, or an avatar spec `brand: "acme"`, or a product avatar (any value, `pink` or `neutralDark` included) or favicon a `background`
- **THEN** it reports `brand: not used by the og format`, or `brand: expected one of brunosouzas, tenavu, stackledger, found "acme"`, or `background: a product's tile is always cream`, or, on a favicon, `background: not used by the favicon format`; nothing is written

### Requirement: Product sign on an avatar
An `avatar` spec with `brand: "tenavu"` SHALL accept `sign` (`log`, `errors`, `audit`, `contract`), passed to `symbol`. A `sign` without tenavu is reported as `sign: only the tenavu mark takes a sign`; any other format, `favicon` included, reports `sign: not used by the <format> format`, because a favicon is the Signature, and a sign is drawn only inside the Part. Where a format refuses `brand` or `sign`, that message is the only one for the key.

#### Scenario: Connector icon
- **WHEN** an `avatar` spec has `brand: "tenavu"` and `sign: "log"`
- **THEN** the written SVG holds what `symbol` draws for tenavu with that `sign` at (9, 9): the plug with the three lines, and no `t` and no moon

#### Scenario: Sign refused
- **WHEN** a favicon spec has `brand: "tenavu"` and `sign: "log"`, then an avatar spec has `sign: "log"` and no brand, then `sign: "x"` with tenavu
- **THEN** each run reports, in turn, `sign: not used by the favicon format`, `sign: only the tenavu mark takes a sign`, `sign: expected one of log, errors, audit, contract, found "x"`, and writes nothing

#### Scenario: Format refusal wins
- **WHEN** an `og` spec has `brand: "acme"` and `sign: "log"`, then a cover spec holds a `symbol` piece with `brand: "stackledger"` and `sign: "log"`
- **THEN** only `brand: not used by the og format` and `sign: not used by the og format` are reported for those keys, then `pieces[0].sign: only the tenavu mark takes a sign`, with nothing written

### Requirement: Only track and neutral cover backgrounds
`coverBackground` SHALL hold the pairs of design-tokens "Measured cover backgrounds": the four track defaults, their seven tones, `neutral` and `neutralDark`. All but `neutralDark` are usable by a cover, banner, LinkedIn card, LinkedIn banner, og or social spec (and an avatar); `neutralDark` only by a banner without `signature`. The 21 entries measured before 0.6.0 stay removed.

#### Scenario: Track background accepted
- **WHEN** a cover spec has `background: "trackIntegration"`, then `background: "deliveryMint"`
- **THEN** the command writes each cover with the background fill and ring colours of `coverBackground.trackIntegration` (`#F7C6A1`, `#E3AB84`), then of `coverBackground.deliveryMint` (`#A9DCD6`, `#88C4BD`)

#### Scenario: Dark banner
- **WHEN** a `banner` spec with `background: "neutralDark"` holds a tenavu `symbol` and a `headline`, both with `surface: "dark"`
- **THEN** the background is `#121110`, the rings `#1D1C1A`, the `t` is `#F1EEE8`, its moon `#55C2C9` and the headline `#F1EEE8`

#### Scenario: Dark ground refused
- **WHEN** an `og` spec, then an avatar spec, has `background: "neutralDark"`, then a banner spec has it with `signature: true`
- **THEN** the runs report `background: neutralDark is only for a banner` twice, then `signature: not drawn on neutralDark`, and write nothing

#### Scenario: Removed background refused
- **WHEN** a cover spec has `background: "peach"`, or a banner spec `background: "navy"`
- **THEN** the command prints `background: expected one of aiLilac, aiSky, deliveryMint, deliveryOlive, integrationClay, integrationSand, neutral, neutralDark, personalRose, trackAi, trackDelivery, trackIntegration, trackPersonal, found "peach"` (or `"navy"`), exits 1 and writes nothing

### Requirement: Cover output
When `format` is `cover` or absent, the output SHALL be an 800x420 `svg` with `role="img"`, `aria-labelledby` naming `<id>-title` and `<id>-desc`, the sans font, then `title`, `desc`, the font `<style>` when there is text, a clip-path `<id>-frame`, the background fill, the clipped rings (14) or traces in the background's ring colour, one outlined group with every piece body in paint order and `custom` where "Free-form object's place" puts it, and one label group with every text, ending in LF.

#### Scenario: Layer order
- **WHEN** a spec has a `pill` before a `sheet`
- **THEN** the pill's rect comes before the sheet's shapes in the outlined group, and the pill's label is in the label group after all shapes

#### Scenario: Ring colour from the pair
- **WHEN** a spec has `background: "trackIntegration"` and `rings.radius` 100
- **THEN** the background is `#F7C6A1`, the 14 rings are stroked `#E3AB84`, width 2, radii 100 to 464 in steps of 28

#### Scenario: Default format is the cover
- **WHEN** each proof cover fixture is built once as it is and once with `format: "cover"` added
- **THEN** both outputs equal its golden SVG byte for byte

### Requirement: Banner output
When `format` is `banner`, the output SHALL be a `banner.width` x `banner.height` (1200x420) `svg` with the attributes, `title`, `desc` and LF ending of a cover. The clip-path `<id>-frame` and the background rect both have `rx` `banner.radius` (20). After the background come the clipped rings or traces, then one group clipped by `<id>-frame` holding the outlined group and the label group.

#### Scenario: Banner frame
- **WHEN** a spec with `format: "banner"`, `background: "trackDelivery"` and one `pill` is built
- **THEN** the root has `width="1200" height="420" viewBox="0 0 1200 420"`, the clip rect and the background rect have `rx="20"`, the background is `#B9DEC3`, and the pill's rect and label sit inside the clipped group

#### Scenario: Piece past a corner
- **WHEN** a banner spec places a `cloud` at `cx` -20, `cy` 10
- **THEN** the command writes the banner, and the cloud's path is inside the group clipped by `<id>-frame`

#### Scenario: Same command for both formats
- **WHEN** the owner runs `npm run cover -- banner.json --out out/banner.svg` on a valid banner spec
- **THEN** it prints `wrote out/banner.svg`, exits 0, and a second run leaves the file byte-identical

### Requirement: LinkedIn banner output
When `format` is `linkedin-banner`, the output SHALL be a 1584x396 `svg` (`viewBox="0 0 1584 396"`, LinkedIn's personal profile background) with a cover's attributes, `title`, `desc`, LF ending and layers: the clip-path `<id>-frame` and the background rect, both without `rx`, the clipped rings or traces, then the outlined group and the label group, unclipped as on a cover.

#### Scenario: LinkedIn banner frame
- **WHEN** a spec with `format: "linkedin-banner"`, `background: "trackDelivery"`, `rings` (1188, 198, radius 60) and one `headline` with `lines: ["Integration"]` and `size: 64` at (900, 120) is built
- **THEN** the root has `width="1584" height="396" viewBox="0 0 1584 396"`, the clip rect and the background rect have no `rx`, the background is `#B9DEC3`, and the `headline` group is in the label group

#### Scenario: Same command, same bytes
- **WHEN** the owner runs `npm run cover -- linkedin.json --out out/linkedin.svg` twice on a valid LinkedIn banner spec
- **THEN** each run prints `wrote out/linkedin.svg` and exits 0, and the file is byte-identical after both

### Requirement: LinkedIn banner keys
A `linkedin-banner` spec SHALL need `background` (a `coverBackground` name), `rings` or `traces`, and `pieces`, and accept `custom` and `customAt` as a cover does. It SHALL accept `text` with one table, `en`, because the words in the image are English (STY-8); any other language is reported at `text.<lang>` as "a LinkedIn banner's words are English". It SHALL refuse `height` with "only a diagram takes a height" and `signature` with "not used by the linkedin-banner format".

#### Scenario: Missing background
- **WHEN** a `linkedin-banner` spec has no `background`
- **THEN** `background` is reported as `expected one of <the cover background names>, found nothing`, the command exits 1 and writes nothing

#### Scenario: Height on a LinkedIn banner
- **WHEN** a `linkedin-banner` spec has `height: 396`
- **THEN** `height` is reported as "only a diagram takes a height" and nothing is written

#### Scenario: English table
- **WHEN** a `linkedin-banner` spec has `text.en.claim: "Integration"` and a `headline` with `lines: ["@claim"]`, built with `--lang en`
- **THEN** the image is written with the headline `Integration` and ids `<id>-en`

#### Scenario: Another language on a LinkedIn banner
- **WHEN** a `linkedin-banner` spec has tables `en` and `pt` with the same keys
- **THEN** `text.pt` is reported as "a LinkedIn banner's words are English", whatever `--lang` names, and nothing is written

### Requirement: Social preview format
`format: "social"` SHALL write a 1280 × 640 image (`viewBox="0 0 1280 640"`), a repository's social preview, with the keys, layers and rules of an `og` image: `background`, `rings` or `traces`, `pieces`, `custom`, `customAt`, `text` and `signature`, without rounded corners; `height` is refused.

#### Scenario: Social size
- **WHEN** a `social` spec with `background: "neutral"` holds a tenavu `symbol` and a `headline`
- **THEN** the SVG has `width="1280" height="640" viewBox="0 0 1280 640"`, the symbol's group has no ink outline, and the headline is outside the outlined group

#### Scenario: Social without a background
- **WHEN** a `social` spec has no `background`, and `height: 100`
- **THEN** `background` and `height` are reported, and nothing is written

## REMOVED Requirements

### Requirement: Avatar ground

**Reason**: The square is no longer the old orange, and the mark is the Part (ADR 0021).

**Migration**: "Avatar is the Part on a square": the same specs, with a new drawing.

### Requirement: Question token and held sheet in a spec

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: `questionToken` is checked by "Question token and keyboard in a spec"; a `sheet` is a piece of its own.

### Requirement: Supporting cast in a spec

**Reason**: The first cast leaves the package (ADR 0023).

**Migration**: `keyboard` is checked by "Question token and keyboard in a spec"; a `stamp` and a `sheet` are pieces of their own.
