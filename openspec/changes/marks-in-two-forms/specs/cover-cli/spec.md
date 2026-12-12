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
Wherever a format outlines its pieces, a `symbol` or the signature SHALL keep `stroke="none"` on its own group, the parent's included: with the frame's outline an ink moon would all but touch the ring of the `b`.

#### Scenario: Marks in an outlined frame
- **WHEN** a cover spec holds a `symbol` of each brand, in both forms, and `signature: true`
- **THEN** each mark's group has `stroke="none"`, and no shape of a mark inherits the frame's outline

#### Scenario: A part too small in a spec
- **WHEN** a cover spec holds `{ "piece": "symbol", "x": 10, "y": 10, "form": "part", "scale": 0.5 }`
- **THEN** the command reports `pieces[0].scale: a part needs 24 units: use the signature below scale 0.75`, exits 1 and writes nothing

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

## MODIFIED Requirements

### Requirement: Cover spec format
A spec SHALL be a JSON object with `id` (safe slug), `title` and `description` (non-empty strings), optional `format` (`cover`, `banner`, `diagram`, `icon`, `favicon`, `linkedin-card`, `og`, `avatar`, `linkedin-banner`, `social`, `flow`; default `cover`) and the keys its format allows: `background`, `rings` (`cx`, `cy`, optional `radius`), `pieces`, `custom`, `customAt`, `height`, `text`, `signature`, `brand`, `sign`. `flow` has its own ("Flow spec keys"). Any other key is an error.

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
