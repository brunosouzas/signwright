## ADDED Requirements

### Requirement: State sign
`stateSign({ kind, cx, cy, r })` SHALL draw a sign of ADR 0017 as paths, never as text: `healthy` ✓, `transitional` ◐, `blocked` ❚❚, `failure` ✕ and `nack` ↩. It is a `color.white` disc of radius `r` (default 18, from 8 to 200) with a `color.ink` outline, then the sign in `color.ink`, scaled with `r`. It takes no colour and no surface, and its group sets `stroke="none"`; on dark too, the white disc tells it from the page. The flow format's badges draw the first four from the same paths.

#### Scenario: Five signs
- **WHEN** each `kind` is drawn at (100, 100)
- **THEN** each body is one group with `stroke` `none` holding a circle filled `#FFFFFF` and stroked `#121212`, then one or two nodes painted only `#121212` or `none`, all inside the disc; `text` is empty; and no two kinds have the same nodes

#### Scenario: Scaled with its radius
- **WHEN** `stateSign({ kind: "blocked", cx: 0, cy: 0, r: 36 })` is compared with the same call at `r: 18`
- **THEN** the groups differ only in their `transform`, whose scale doubles

#### Scenario: Flow badges unchanged
- **WHEN** the flow goldens of `test/fixtures/covers/` are written again
- **THEN** each is byte-identical

#### Scenario: Unknown kind or a colour
- **WHEN** `stateSign` gets `kind: "caller"`, then `r: 4`, then `fill: "color.state.blocked"`
- **THEN** each call throws a `RangeError`, naming `kind` with the five names, then `r`, then `fill` as an unknown parameter

### Requirement: No parent accent outside the marks
No piece SHALL draw `brand.light.accent`, `brand.light.accentText`, `brand.dark.accent` or `illustration.accent` by default, except the marks (`symbol`, `ledgerMark` and the `brunosouzas`, `tenavu` and `stackledger` link icons), the seven characters and the emote `liked`, which the change `marks-in-two-forms` redraws or removes (ADR 0017, ADR 0021, ADR 0023). A colour a call or a spec passes is drawn as given.

#### Scenario: The accent is caught
- **WHEN** the palette check is given a `robot` tree whose antenna tip is filled `#E04E17`, then a `codePanel` tree with a line filled `#FF7A45`
- **THEN** it reports each, though a `symbol` tree holding either value passes

#### Scenario: Bank objects in ink
- **WHEN** each bank object is drawn in both themes
- **THEN** no fill or stroke is `#E04E17` or `#FF7A45`, and the parts that held it take the object's outline colour, `#121212` on light and `#ADA79D` on dark

## MODIFIED Requirements

### Requirement: Piece catalogue
The library SHALL export 68 pieces with the parameters and defaults of their designs, in order: the 26 cover pieces of `illustration-pieces` §4, the nine of `metro-and-diagram-pieces` §3, the six of `stackledger-map-and-link-pieces` §3, the ten of `body-diagram-pieces` §3, `stateStart`, `emote`, `mira`, `visor`, `drone`, `kiu`, `sinal`, `bankObject`, `symbol`, `brandNotationIcon`, `categoryIcon`, `headline`, `questionToken`, `balao`, `chaves`, `keyboard` and `stateSign`.

#### Scenario: Every piece draws with its defaults
- **WHEN** the catalogue test calls each of the 68 pieces with only its required parameters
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
- **THEN** `questionToken` is the 64th of the 68 names, after `headline`, and `PIECES.questionToken` is the exported `questionToken`

#### Scenario: Supporting cast in the catalogue
- **GIVEN** the package root's exports
- **WHEN** the test reads `PIECE_NAMES` and `PIECES`
- **THEN** `PIECE_NAMES` has 68 names ending with `headline`, `questionToken`, `balao`, `chaves`, `keyboard`, `stateSign`, each of the first 64 at its 0.12.0 index, and `PIECES.balao`, `PIECES.chaves` and `PIECES.keyboard` are the exported pieces of those names

### Requirement: EIP icons as data
The library SHALL hold 34 EIP icons as data, in alphabetical order (name, title, description, nodes in a 64x40 box) with token colours, and `eipIcon({ name, x, y, scale })` SHALL place one inside a group with `stroke="none"`. Each icon keeps its CC BY 4.0 credit in its description; an unknown name is rejected.

#### Scenario: The 26 names
- **WHEN** the test lists the icon names
- **THEN** they are, in this order, `aggregator`, `canonical-data-model`, `channel-adapter`, `claim-check`, `competing-consumers`, `content-based-router`, `content-enricher`, `content-filter`, `control-bus`, `correlation-identifier`, `dead-letter-channel`, `event-driven-consumer`, `file-transfer`, `guaranteed-delivery`, `idempotent-receiver`, `invalid-message-channel`, `message-expiration`, `message-filter`, `message-history`, `message-store`, `message-translator`, `point-to-point-channel`, `polling-consumer`, `process-manager`, `publish-subscribe-channel`, `recipient-list`, `remote-procedure-invocation`, `request-reply`, `return-address`, `scatter-gather`, `shared-database`, `splitter`, `transactional-client`, `wire-tap`, each with a non-empty title and a description that names Gregor Hohpe and Bobby Woolf and CC BY 4.0

#### Scenario: Icon colours
- **WHEN** the test collects every colour in the icon data
- **THEN** each is the value of `color.ink`, `color.white`, `color.state.healthy`, `color.state.transitional`, `color.state.blocked` or `illustration.iconLine`

#### Scenario: Roles are white
- **WHEN** `channel-adapter`, `message-history`, `transactional-client` and `canonical-data-model` are drawn
- **THEN** the adapter plate, the last small square and the transaction's ellipse are `#FFFFFF` with their outlines unchanged, and the three bars of the canonical model are `#D7D1C5`

#### Scenario: The stop sign is blocked
- **WHEN** `dead-letter-channel` is drawn
- **THEN** its octagon is `#FF8A3D` with its outline unchanged, its description says "an orange stop sign", and no other EIP icon holds `#FF8A3D`

#### Scenario: Unknown icon
- **WHEN** `eipIcon` is called with `name: "message-bus"`
- **THEN** it throws a `RangeError` naming `name` and its message listing the 34 names, from `aggregator` to `wire-tap`

#### Scenario: Recipient List geometry
- **WHEN** `eipIcon({ name: "recipient-list", x: 0, y: 0 })` is called
- **THEN** the nodes of its group are, in order, the face and the list and outputs of `project-category-and-recipient-list-icons` design §2: the component rect, the list rect, its three lines, the three lines from (26, 19.5) to the outputs at y 10, 19.5 and 29, and for each output its diamond and its line to x 58, and no node has a `translate` transform

#### Scenario: Geometry of the seven new icons
- **WHEN** each of the seven new names is drawn with `eipIcon`
- **THEN** its nodes are those of its row of `seven-eip-icons` design, in order, equal in tag, geometry (points, path data, position and size) and in the `fill`, `stroke`, `stroke-width` and line join and cap the design gives, except the fill "Roles are white" names, and every shape, widened by half its stroke width, lies within x 0 to 64 and y 0 to 40

#### Scenario: A new icon on a name tag
- **WHEN** `nameTag` takes `icon: "wire-tap"`
- **THEN** it draws that icon, as with any EIP icon name

### Requirement: EIP icons without offset shadows
No EIP icon SHALL draw an offset shadow (ADR 0009). An offset shadow is a node or group with a `translate(…)` transform, or an ink-filled node without a stroke that repeats the shape of a later node of the same icon moved right and down by the same amount, more than 0 and at most 3, compared at 2 decimals. Every other node of each 0.14.1 icon stays, in its order, unchanged but for the two repaints of "EIP icons as data", with the icon's name, title and description.

#### Scenario: No offset shadow
- **WHEN** the shadow rule of `flat-eip-icons-and-empty-queue` design §1 is applied to each of the 34 icons
- **THEN** it finds no node

#### Scenario: Every face kept
- **GIVEN** `test/fixtures/eip-icons-0.14.1.json`, written by `scripts/freeze-eip-book-pieces.ts` from `d26f254` before any code
- **WHEN** each icon that has a frozen entry (the 26 of 0.14.1) is compared with it
- **THEN** the frozen names appear in the frozen order, each icon's name, title and description equal the frozen ones, except that `dead-letter-channel` says "an orange stop sign" for "a red stop sign", and its nodes deep-equal the frozen nodes without the 46 nodes listed in `flat-eip-icons-and-empty-queue` design §1, except the fills that were `#8FB2FF` or `#FF6B6B`, now those of "Roles are white" and "The stop sign is blocked"

#### Scenario: A shadow is caught
- **WHEN** the shadow rule is applied to the frozen 0.14.1 icons, and then to the frozen `splitter` without its node 0 and with a copy of its face rect, filled `#121212`, without a stroke and moved by (2.5, 2.5), put before the face
- **THEN** it finds exactly the 46 nodes of `flat-eip-icons-and-empty-queue` design §1 in the first, and only that copy in the second

### Requirement: Diagram nodes
`nodeBlock`, `pillNode` and `hexNode` SHALL draw a box, a pill or a hexagon with `title` and an optional `subtitle` in the states `normal`, `focus` (face `color.white`, ink text, outline 1.5 × `map.outline` × `inkScale`) and `placeholder` (dashed `5 4` in `surface.muted`, no fill, no shadow). A placeholder's title is centred when it has no subtitle; with one, both follow `stackledger-map-and-link-pieces` design §4. Width is at least twice the height; `nodeBlock.radius` is at most height / 2.

#### Scenario: Default state
- **WHEN** `nodeBlock` is called without `state`
- **THEN** it draws the `normal` sticker: face `#FFFFFF` on the light surface

#### Scenario: Node radius out of range
- **WHEN** `nodeBlock` gets `radius: -1` or `radius: 24` with height 46
- **THEN** each call throws a `RangeError` naming `radius`

#### Scenario: Focus node on dark
- **WHEN** `nodeBlock` is drawn with `state: "focus"` and `surface: "dark"`
- **THEN** its face has fill `#FFFFFF`, its outline is `#ADA79D` at 4.5 and its title fill is `#121212`

#### Scenario: Focus node on light
- **WHEN** `nodeBlock` is drawn with `state: "focus"`, and with `state: "normal"`
- **THEN** both faces are `#FFFFFF` with an outline `#121212`, 4.5 wide on the first and 3 on the second

#### Scenario: Placeholder
- **WHEN** `hexNode` is drawn with `state: "placeholder"` and `title: "Nothing"`
- **THEN** its body is one `polygon` with `fill` none and `stroke-dasharray` `5 4`, and its only text is `Nothing`, centred

#### Scenario: Placeholder with a subtitle
- **WHEN** `nodeBlock({ x: 10, y: 10, width: 200, title: "Stripe", subtitle: "external service", state: "placeholder" })` is called
- **THEN** its body is the one dashed rect, and its text is `Stripe` at (22, 30), bold, font-size 13, then `external service` at (22, 47), weight 400, font-size 11, both filled `#5C5852` with start anchor

#### Scenario: Node too narrow, without a title, or a placeholder with a subtitle
- **WHEN** `pillNode` gets `width: 80` with height 46, or `title: ""`, or `state: "placeholder"` with an empty `subtitle: ""`; and then `state: "placeholder"` with `subtitle: "agent"`
- **THEN** the first three calls throw a `RangeError` naming `width`, `title` or `subtitle`; the last one draws (a placeholder's subtitle is no longer refused)

### Requirement: Message arrow kinds
`messageArrow` SHALL take `kind`: `message` (default) and `reply` paint `surface.text`, `failure` paints `color.state.failure`, `failFast` paints `brand.<surface>.blocked`; the path's stroke and each head's fill and stroke take that paint. Unless `dashed` says otherwise ("Message arrow dash"), `reply`, `failure` and `failFast` add `stroke-dasharray` `2.4 × width` `3.2 × width` as the path's last attribute. The label keeps `surface.text`.

#### Scenario: Reply
- **WHEN** `messageArrow({ from: [0, 0], to: [100, 0], curve: "straight", kind: "reply" })` is called
- **THEN** its path is `M0,0 L87.5,0` with stroke `#121212`, stroke-width 2.5, cap `round` and dash `6 8`, and its head is the polygon `100,0 87.5,5 87.5,-5` in `#121212`

#### Scenario: Failure and fail-fast
- **WHEN** the same call is made with `kind: "failure"`, and with `kind: "failFast"` and `surface: "dark"`
- **THEN** the first's path and head are `#E04848`, the second's `#FFA366`, both with dash `6 8`

#### Scenario: Fail-fast on light
- **WHEN** the same call is made with `kind: "failFast"` and no `surface`
- **THEN** its path and head are `#A34A00`

#### Scenario: Message kind is the 0.3.1 drawing
- **WHEN** each call of `test/fixtures/message-arrow-0.3.1.json` is made again with `kind: "message"` added
- **THEN** its tree is deep-equal to the pinned one

### Requirement: Piece calls of 0.5.0 unchanged
Every `milestonePin`, `countBadge`, `pill` and `messageArrow` call valid in 0.5.0, with each top-level `color.<state>` value written `color.state.<state>`, SHALL stay valid and draw the tree and the `toSvg` bytes pinned in `test/fixtures/pieces-0.5.0.json`, regenerated with 0.7.0 output and that rewrite. The `failFast` arrows alone differ from 0.7.0: their paint is that of "Message arrow kinds".

#### Scenario: Frozen 0.5.0 calls
- **WHEN** the test re-calls the 44 calls of `test/fixtures/pieces-0.5.0.json`
- **THEN** all 44 trees deep-equal their pinned trees, and their body then text nodes through `toSvg`, joined with no separator, equal the pinned strings; the pill with ``text: "a `b` c"`` has the children `a `, a `tspan` holding `b`, and ` c`

#### Scenario: A changed pin is caught
- **WHEN** the default stem of `milestonePin` changes
- **THEN** the test fails and names the pin calls that differ

#### Scenario: Same 0.5.0 calls after the regeneration
- **WHEN** the regenerated fixture is compared with the 0.6.1 one
- **THEN** both list the same 44 calls in the same order with the same parameters, except that each `color.<state>` value (for example a `milestonePin` or `pill` `fill: "color.transitional"`) is now `color.state.<state>`

### Requirement: Existing calls unchanged
Every call valid in 0.2.0, with each top-level `color.<state>` value written `color.state.<state>`, SHALL stay valid and draw the tree pinned in `test/fixtures/pieces-0.2.0.json` (`stackledger-map-and-link-pieces` design §6b). 0.7.0 regenerated the fixture from the v2 drawing with the same calls except that rewrite, and the proof cover and banner goldens with it; 0.8.1 replaced the trees of its three `ledgerMark` calls (card 303), and ADR 0017 those of its 16 `focus` nodes ("Diagram nodes").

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

### Requirement: New pieces carry their own stroke
Every shape a new piece draws (`renewalRing`, `suggestedHalo`, `licenceMark`, `zone`, `uiIcon`, `linkIcon`, the `ledgerMark` page, `stateSign`, and the ten body diagram pieces) SHALL carry its own `stroke`, or sit in a group of the piece that sets one, so it draws the same inside the cover command's outlined group (`stroke` ink, width 4) as on its own.

#### Scenario: Inside the outlined group
- **WHEN** the test walks each new piece's body, drawn with its required parameters on light and dark, plus `zone` with one, two and three points, `altFrame` with a condition and one section, `edgeLabel` with `backdrop: true`, and `stateSign` once per kind
- **THEN** every `circle`, `ellipse`, `rect`, `line`, `polyline`, `polygon` and `path` has a `stroke` attribute or an ancestor `g` inside the piece's body that has one

### Requirement: Category icon
The package SHALL export `CATEGORY_ICON_NAMES` and `categoryIcon({ category, x, y, scale })`: one group `translate(x y) scale(scale)` with a disc (centre 21, 21, radius 19.5, ring 1) then a glyph on the light surface at 9, 9, scale 0.5. Each category takes a `coverBackground` pair and a glyph, as in the scenarios; `mulesoft` and `contributions` are the open-source projects page's categories.

#### Scenario: Tone and glyph of the article categories
- **WHEN** `integration`, `delivery`, `aiEngineering` and `personalTools` are drawn
- **THEN** their discs take the `coverBackground` pairs trackIntegration, trackDelivery, trackAi and trackPersonal, and their glyphs are pointToPointChannel, gateToProduction, contextWindow and personal tools' own

#### Scenario: Integration badge
- **WHEN** `categoryIcon({ category: "integration", x: 0, y: 0 })` is called
- **THEN** its body is one group with `transform` `translate(0 0) scale(1)` whose first child is a circle `cx` 21, `cy` 21, `r` 19.5, `fill` `#F7C6A1`, `stroke` `#E3AB84`, `stroke-width` 1, and whose second child is the group of `brandNotationIcon({ name: "pointToPointChannel", x: 9, y: 9, scale: 0.5, surface: "light" })`

#### Scenario: Personal tools category icon
- **WHEN** `categoryIcon({ category: "personalTools", x: 0, y: 0 })` is called
- **THEN** its disc is filled `#F4DD8E` and ringed `#DDC46C`, and the group's second child is a group `translate(9 9) scale(0.5)` holding its own glyph (the wrench-and-screwdriver path in `brand.light.text` and the bolt ring in `brand.light.text`)

#### Scenario: One track tone per category
- **WHEN** each name of `CATEGORY_ICON_NAMES` is drawn
- **THEN** the names are `integration`, `delivery`, `aiEngineering`, `personalTools`, `mulesoft` and `contributions` in that order; the disc fills are `#F7C6A1`, `#B9DEC3`, `#C5CDF2`, `#F4DD8E`, `#F7C6A1` and `#B9DEC3` and the rings `#E3AB84`, `#98C6A5`, `#A5AEDA`, `#DDC46C`, `#E3AB84` and `#98C6A5`; and `delivery` and `aiEngineering` carry the `gateToProduction` and `contextWindow` glyphs

#### Scenario: MuleSoft category icon
- **WHEN** `categoryIcon({ category: "mulesoft", x: 0, y: 0 })` is called
- **THEN** its group's `data-piece` is `category-icon-mulesoft` and its second child is a group `translate(9 9) scale(0.5)` holding the joined path `M8 12 L24 24 L8 36 M24 24 H40` in `brand.light.text`, two ink dots at (8, 12) and (8, 36), an ink dot of radius 7 at (24, 24) and a ring at (41, 24)

#### Scenario: Contributions category icon
- **WHEN** `categoryIcon({ category: "contributions", x: 0, y: 0 })` is called
- **THEN** its group's `data-piece` is `category-icon-contributions` and its second child is a group `translate(9 9) scale(0.5)` holding the trunk `M14 14 V34` and the branch `M34 18 C34 30 14 24 14 34` in `brand.light.text`, two rings at (14, 10) and (14, 38) and an ink dot of radius 6 at (34, 13)

#### Scenario: Placed and scaled
- **WHEN** `categoryIcon({ category: "delivery", x: 10, y: 20, scale: 4 })` is called
- **THEN** its group's `transform` is `translate(10 20) scale(4)` and its children are those of the same call at 0, 0 and scale 1

#### Scenario: Unknown category rejected
- **WHEN** `categoryIcon` is called with `category: "news"`
- **THEN** it throws a `RangeError` naming `category`

#### Scenario: Surface no longer a parameter
- **WHEN** `categoryIcon` is called with `category: "delivery"` and `surface: "dark"`
- **THEN** it throws a `RangeError` naming `surface` as an unknown parameter

### Requirement: Brand notation icons
The package SHALL export the brand notation, a family separate from the 34 diagram icons (`EIP_ICONS`, `EIP_ICON_NAMES`, `eipIcon`): `BRAND_NOTATION_ICON_NAMES` (19 camelCase names: 13 EIP, 3 delivery, 3 AI) and the piece `brandNotationIcon({ name, x, y, surface, scale })`. The two families share no export and no piece; the same pattern may carry the same word in both name lists (`splitter`, `aggregator`), each drawn only by its own piece.

#### Scenario: Two families, no shared export
- **WHEN** the package's exports are read
- **THEN** `brandNotationIcon` and `eipIcon` are different pieces, and `BRAND_NOTATION_ICON_NAMES` and `EIP_ICON_NAMES` are different lists

#### Scenario: Notation icon count
- **WHEN** `BRAND_NOTATION_ICON_NAMES` is read
- **THEN** it has exactly 19 entries

#### Scenario: Colours of the notation
- **WHEN** the 19 icons are drawn on both surfaces
- **THEN** `deadLetterChannel` is painted `brand.<surface>.blocked` (`#A34A00` on light, `#FFA366` on dark), and every other icon only `brand.<surface>.text`, `textMuted`, `bg` or `none`

#### Scenario: Drawing a notation icon
- **WHEN** `brandNotationIcon({ name: "contentBasedRouter", x: 100, y: 100 })` is called
- **THEN** it returns a valid `{ body, text }` tree, and calling it with a name outside `BRAND_NOTATION_ICON_NAMES` throws a `RangeError` naming `name`

### Requirement: Robot in the v2 grammar
`robot({ cx, top })` SHALL draw a white body and white ears, a `brand.light.text` visor showing the cast's idle eyes in `cast.eyes`, one grille bar in `brand.light.border`, and an antenna tip in `color.ink`. No shape takes a state colour: the 0.6.1 green body, green ears and eyes, three mouth bars and orange `color.blocked` tip are gone.

#### Scenario: V2 robot
- **WHEN** `robot({ cx: 400, top: 140 })` is called
- **THEN** its body fills are only `#FFFFFF`, `#121212`, `#FFC98A` and `#D7D1C5`, with `#FFC98A` inside the visor and exactly one grille bar filled `#D7D1C5`, and no fill is `#3DDC84`, `#2BB673`, `#FF8A3D` or `#E04E17`

#### Scenario: Robot takes no colour
- **WHEN** `robot` gets `fill: "color.state.healthy"`
- **THEN** it throws a `RangeError` naming `fill` as an unknown parameter

### Requirement: White defaults of the cover pieces
Without a colour from the caller, `serverStack`, `gear`, `parcel`, `steps`, `speechBubble`, `nameTag`, `milestonePin` and `rail` SHALL draw their main fill in `color.white`, with `serverStack`'s bars in `illustration.textBar`, `gear`'s hub in `brand.light.bg`, `speechBubble`'s line in `illustration.textBar` and `rail`'s centre line in `brand.light.border`; `muleFlow`'s default bar is `brand.light.bg`. A colour the caller passes is drawn as given.

#### Scenario: Defaults
- **WHEN** each of the nine pieces is drawn with only its required parameters
- **THEN** the main fill of the first eight is `#FFFFFF`, `serverStack`'s bars are `#D7D1C5`, `gear`'s hub is `#F6F3EC`, `rail`'s centre line is `#D7D1C5`, and `muleFlow`'s bar is `#F6F3EC`

#### Scenario: Explicit colour still drawn
- **WHEN** `serverStack` gets `fill: "color.state.failure"` and `gear` gets `fill: "color.state.transitional"`
- **THEN** the units are filled `#E04848` and the gear `#FFD25A`

#### Scenario: Failing light keeps its meaning
- **WHEN** `serverStack` gets `units: 3` and `failing: 1`
- **THEN** that unit's light is `#E04848` and every other unit is white

### Requirement: Ink defaults on pale backgrounds
`arcArrow` SHALL default its `color`, and `blockArrow` its `fill`, to `color.ink`, because a white line vanishes on the pale backgrounds, and `priceTag` SHALL draw its string in `color.ink`. `magnifier` SHALL default its `color` to `color.white`: its ink outlines hold it on a pale background, and it stays visible over a `codePanel`. A colour the caller passes is drawn as given.

#### Scenario: Default arc arrow and price tag string
- **WHEN** `arcArrow` is drawn with only its points, and `priceTag` with a `stringFrom`
- **THEN** the arrow's path and head are `#121212`, and the tag's string is stroked `#121212`

#### Scenario: Default block arrow and magnifier
- **WHEN** `blockArrow` and `magnifier` are drawn with only their required parameters
- **THEN** the arrow is filled `#121212`, and the magnifier's ring and handle are `#FFFFFF` between ink outlines

#### Scenario: White arc arrow on request
- **WHEN** `arcArrow` gets `color: "color.white"`
- **THEN** its path and head are `#FFFFFF`

### Requirement: Code panel lines in the v2 grammar
`codePanel` SHALL draw each line in `brand.dark.textMuted`, a line whose `color` is `white` in `brand.dark.text`, and a `tall` line (the one under review) in `brand.dark.text` whatever its `color`, told by its height. The `color` enum keeps its values (`healthy`, `caller`, `white`, `backend`), so existing specs stay valid.

#### Scenario: Lines by kind
- **WHEN** `codePanel` gets lines with `color` `healthy`, `caller`, `white`, `backend`, and a `healthy` line with `tall: true`
- **THEN** the lines are filled `#ADA79D`, `#ADA79D`, `#F1EEE8`, `#ADA79D` and `#F1EEE8`, on a panel `#1D1C1A`, the last 16 high and the others 10

#### Scenario: Unknown line colour
- **WHEN** a line has `color: "red"`
- **THEN** it throws a `RangeError` naming `lines[0].color`

### Requirement: Sheet marks in the v2 grammar
By default `sheet` SHALL draw a checked box in `color.ink` with a `color.white` tick, and a question row's `?` on a white disc; a row's `tail` check keeps `color.state.healthy`, a done check. `leadFill` and `tick`, when given, are drawn as given.

#### Scenario: Default marks
- **WHEN** `sheet` gets rows with `lead` `checked`, `lead` `question` and `tail` `check`
- **THEN** the checked box is `#121212` with a tick stroked `#FFFFFF`, the question disc is `#FFFFFF` with its `?`, and the tail box is `#3DDC84`

#### Scenario: Given lead colour
- **WHEN** the same sheet gets `leadFill: "color.state.transitional"`
- **THEN** the checked box is `#FFD25A`

### Requirement: V2 palette of every piece
Each piece drawn with its defaults, on both surfaces when it takes one, SHALL use as `fill` and `stroke` only `none` or the value of a `brand.*` token but the accents and state roles, a `surface.*` token, a default track ring, `color.white`, `color.ink`, `color.ring`, `color.panel`, an `illustration.*` token but `accent`, or `cast.eyes`; the parent accent only where "No parent accent outside the marks" allows it, and a state's colour only where "State colours that keep a meaning" names it.

#### Scenario: Every piece in the v2 palette
- **WHEN** the test walks every node of each piece's required-only call of the catalogue test (`REQUIRED_ONLY`), with every required colour parameter (`rail.nodes`, `lineBadge.fill`, `pipe.fill`, `zone.fill`, `phaseBand.fill`) set to `color.ink`, `emote` drawn once per kind, `stateSign` once per kind, `categoryIcon` drawn once per category, `brandNotationIcon` once per name, `messageArrow` once per kind, plus a `sheet` with a `tail` check, a `serverStack` with `failing: 1`, a `visor` holding a sheet with a `question` row and a `tail` check, facing right and facing left, and, on both surfaces and facing both ways, a `balao` speaking, a `balao` holding a stamp, a `chaves` typing, pointing, and holding a sheet with a `question` row and a `tail` check
- **THEN** each `fill` and `stroke` is `none` or one of those values, a state's colour appears only on a piece's part listed in "State colours that keep a meaning" (the node of that part, not another node of the same piece), and each listed part the call draws holds its state value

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
- **WHEN** the palette check is given a `pill` tree filled `#3B5BDB` (`brand.light.stackledgerAccent`), then one filled `#0B6E75` (`brand.light.tenavuAccent`)
- **THEN** it reports each: a product's accent is drawn only where a call or a spec names its product

### Requirement: State colours that keep a meaning
A `color.state.*` value or a `brand.<theme>` state role (`success`, `warning`, `blocked`, `failure`) SHALL appear in "V2 palette of every piece" only where it means a state: `checkBadge`'s disc, a `tail` check on a `sheet`, `stamp`'s face (each also when held), `serverStack`'s failing light, the emotes `problem`, `refused` and `worked`, `renewalRing`'s inner band, an owned `licenceMark`, `eipIcon` and `nameTag`'s icon, the `deadLetterChannel` icon, and a `failure` or `failFast` `messageArrow`.

#### Scenario: State colours where they mean a state
- **WHEN** `checkBadge`, `stamp`, `licenceMark` and `renewalRing` are drawn with their required parameters
- **THEN** the badge's disc, the stamp's face and the licence's face are `#3DDC84`, and the ring's inner band is `#FF8A3D`

#### Scenario: Failing light only when failing
- **WHEN** `serverStack` is drawn with `units: 3`, once without `failing` and once with `failing: 1`
- **THEN** the first holds no `color.state.*` value, and the second holds `#E04848` only on that unit's light

#### Scenario: A held sheet's check
- **GIVEN** Visor holding a sheet whose only row has `tail: "check"`, and the same Visor without the tail
- **WHEN** both are drawn
- **THEN** the first holds `#3DDC84` only on the tail box, and the second holds no `color.state.*` value

#### Scenario: The supporting cast's state colours
- **GIVEN** `balao` with and without `holdsStamp: { word: "GO" }`, and `chaves` holding a sheet whose only row has `tail: "check"`, with and without the tail
- **WHEN** they are drawn
- **THEN** the stamp's face is `#3DDC84` and the call without the stamp holds no `color.state.*` value; the sheet's tail box is `#3DDC84` and the sheet without the tail holds no `color.state.*` value

### Requirement: Ink on the dark surface
On the dark surface, every ink stroke on the background or a dark face SHALL take `surface.dark.muted` instead of `color.ink`: sticker outlines, the `storeNode` lid, the `queueNode` rails, a flat `lineBadge`'s outline, the `renewalRing` ink band, emote outlines, rays and Z casings, the `linkIcon` outline. Marks over a light or state fill (`?`, `!`, ticks, crosses, the bulb filament, link glyphs) or on a white face (`ledgerMark`'s stations), and a `stateSign`'s disc outline, stay `color.ink`.

#### Scenario: Stickers and diagram strokes on dark
- **WHEN** `stationMarker`, `storeNode`, `queueNode` and a flat `lineBadge` are drawn with `surface: "dark"`
- **THEN** the marker's face, the store's face and lid, the queue's face and rails, and the badge's outline are stroked `#ADA79D`, and none of them holds a stroke `#121212`

#### Scenario: Emote on dark
- **WHEN** `problem` and `waiting` are drawn with `surface: "dark"`
- **THEN** every outline, ray and Z casing is stroked `#ADA79D`, the `!` mark stays `#121212`, the group holds no `rim` group and no shadow copy, and it has as many children as the light call

#### Scenario: Link icon on dark
- **WHEN** `linkIcon({ icon: "github", x: 0, y: 0, surface: "dark" })` is called
- **THEN** its face rect is filled `#FFFFFF` and stroked `#ADA79D`, and the glyph inside it keeps `#121212`

#### Scenario: Stations inside the ink square
- **WHEN** `ledgerMark({ x: 0, y: 0, surface: "dark" })` is called
- **THEN** its page `rect` is filled `#FFFFFF` and stroked `#ADA79D`, and its two station circles are filled `#FFFFFF` and stroked `#121212`

#### Scenario: Light surface unchanged
- **WHEN** `stationMarker`, `storeNode`, `queueNode`, a flat `lineBadge`, `renewalRing`, `ledgerMark`, `linkIcon` and the emotes `problem` and `waiting` are each drawn with `surface: "light"` and without `surface`
- **THEN** both trees of each piece are deep-equal, their ink strokes are `#121212`, and `#ADA79D` appears in neither

### Requirement: Link icons as data
The library SHALL hold `LINK_ICONS`, seven stickers: the four of `stackledger-map-and-link-pieces` design §6 (`github`, `linkedin`, `email`, `website`), `stackledger`, `brunosouzas` and `tenavu` (the family marks). `linkIcon({ icon, x, y, size, surface })` SHALL draw one in a group `translate(x y) scale(size / 46)`: the face rect, white with its outline and no frame behind it, then the glyph. `size` defaults to 46. The `github` description credits Font Awesome and CC BY 4.0.

#### Scenario: GitHub on light
- **WHEN** `linkIcon({ icon: "github", x: 0, y: 0 })` is called
- **THEN** its group has transform `translate(0 0) scale(1)` and holds first the face rect (2, 2) 38 × 38 radius 9 fill `#FFFFFF` stroke `#121212` at 2.5, then a group `translate(9.5 9) scale(0.0455)` with the path of brunosouzas.com `social-github.svg` (`e29b3dd`)

#### Scenario: Faces
- **WHEN** each link icon is drawn
- **THEN** every face is `#FFFFFF`, and no entry of `LINK_ICONS` has a `face`

#### Scenario: Dark frame
- **WHEN** `linkIcon({ icon: "email", x: 0, y: 0, surface: "dark" })` is called
- **THEN** its group starts with the face rect (2, 2) 38 × 38 radius 9 filled `#FFFFFF` and stroked `#ADA79D`, with no frame rect before it

#### Scenario: Unknown icon
- **WHEN** `linkIcon` gets `icon: "x"`, or no `icon`
- **THEN** each call throws a `RangeError` naming `icon`, the first listing `github, linkedin, email, website, stackledger, brunosouzas, tenavu`

#### Scenario: Link icon list
- **WHEN** `LINK_ICON_NAMES` is read
- **THEN** it is `github`, `linkedin`, `email`, `website`, `stackledger`, `brunosouzas`, `tenavu`, in that order, and every entry of `LINK_ICONS` has a non-empty English `title` and `description`
