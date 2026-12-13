## MODIFIED Requirements

### Requirement: EIP icons as data
The library SHALL hold 34 EIP icons as data, in alphabetical order (name, title, description, nodes in a 64x40 box) with token colours: white bodies, gray channels, ink lines, and a state colour only on the stop sign of `dead-letter-channel`; `eipIcon({ name, x, y, scale })` SHALL place one inside a group with `stroke="none"`. Each icon keeps its CC BY 4.0 credit in its description; an unknown name is rejected.

#### Scenario: The 26 names
- **WHEN** the test lists the icon names
- **THEN** they are, in this order, `aggregator`, `canonical-data-model`, `channel-adapter`, `claim-check`, `competing-consumers`, `content-based-router`, `content-enricher`, `content-filter`, `control-bus`, `correlation-identifier`, `dead-letter-channel`, `event-driven-consumer`, `file-transfer`, `guaranteed-delivery`, `idempotent-receiver`, `invalid-message-channel`, `message-expiration`, `message-filter`, `message-history`, `message-store`, `message-translator`, `point-to-point-channel`, `polling-consumer`, `process-manager`, `publish-subscribe-channel`, `recipient-list`, `remote-procedure-invocation`, `request-reply`, `return-address`, `scatter-gather`, `shared-database`, `splitter`, `transactional-client`, `wire-tap`, each with a non-empty title and a description that names Gregor Hohpe and Bobby Woolf and CC BY 4.0

#### Scenario: Icon colours
- **WHEN** the test collects every colour in the icon data
- **THEN** each is the value of `color.ink`, `color.white`, `color.state.blocked` or `illustration.iconLine`

#### Scenario: Roles are white
- **WHEN** `channel-adapter`, `message-history`, `transactional-client` and `canonical-data-model` are drawn
- **THEN** the adapter plate, the last small square and the transaction's ellipse are `#FFFFFF` with their outlines unchanged, and the three bars of the canonical model are `#D7D1C5`

#### Scenario: Bodies are white
- **WHEN** the 34 icons are drawn
- **THEN** every component's face, the applications of `file-transfer`, `remote-procedure-invocation`, `shared-database` and `channel-adapter`, the envelope of `return-address`, the key of `claim-check`, the marks of `message-history` and the sign of `invalid-message-channel` are `#FFFFFF` with their outlines unchanged, the signal of `control-bus` is a `#FFFFFF` line, and no icon holds `#3DDC84`, `#FFD25A` or `#E04848`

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
No EIP icon SHALL draw an offset shadow (ADR 0009). An offset shadow is a node or group with a `translate(…)` transform, or an ink-filled node without a stroke that repeats the shape of a later node of the same icon moved right and down by the same amount, more than 0 and at most 3, compared at 2 decimals. Every other node of each 0.14.1 icon stays, in its order, unchanged but for the repaints of "EIP icons as data", with the icon's name, title and description.

#### Scenario: No offset shadow
- **WHEN** the shadow rule of `flat-eip-icons-and-empty-queue` design §1 is applied to each of the 34 icons
- **THEN** it finds no node

#### Scenario: Every face kept
- **GIVEN** `test/fixtures/eip-icons-0.14.1.json`, written by `scripts/freeze-eip-book-pieces.ts` from `d26f254` before any code
- **WHEN** each icon that has a frozen entry (the 26 of 0.14.1) is compared with it
- **THEN** the frozen names appear in the frozen order, each icon's name, title and description equal the frozen ones, except that `dead-letter-channel` says "an orange stop sign" for "a red stop sign" and `invalid-message-channel` says "a warning sign" for "a yellow warning sign", and its nodes deep-equal the frozen nodes without the 46 nodes listed in `flat-eip-icons-and-empty-queue` design §1, except the fills that were `#8FB2FF`, `#FF6B6B`, `#3DDC84` or `#FFD25A`, now those of "Roles are white", "Bodies are white" and "The stop sign is blocked"

#### Scenario: A shadow is caught
- **WHEN** the shadow rule is applied to the frozen 0.14.1 icons, and then to the frozen `splitter` without its node 0 and with a copy of its face rect, filled `#121212`, without a stroke and moved by (2.5, 2.5), put before the face
- **THEN** it finds exactly the 46 nodes of `flat-eip-icons-and-empty-queue` design §1 in the first, and only that copy in the second

### Requirement: State colours only on a state
A `color.state.*` value or a `brand.<theme>` state role SHALL appear in "V2 palette of every piece" only where it means a state: `checkBadge`'s disc, a `tail` check on a `sheet`, `stamp`'s face, `serverStack`'s failing light, the emotes `problem`, `refused` and `worked`, `renewalRing`'s inner band, an owned `licenceMark`, the stop sign of the icon `dead-letter-channel`, `deadLetterChannel`'s icon, a `failure` or `failFast` `messageArrow`, "State of a board part" and "State words of a label".

#### Scenario: State colours where they mean a state
- **WHEN** `checkBadge`, `stamp`, `licenceMark` and `renewalRing` are drawn with their required parameters
- **THEN** the badge's disc, the stamp's face and the licence's face are `#3DDC84`, and the ring's inner band is `#FF8A3D`

#### Scenario: Failing light only when failing
- **WHEN** `serverStack` is drawn with `units: 3`, once without `failing` and once with `failing: 1`
- **THEN** the first holds no `color.state.*` value, and the second holds `#E04848` only on that unit's light

#### Scenario: An icon with no state
- **WHEN** `eipIcon` is drawn with each of the 34 names, and `nameTag` with `icon: "splitter"` and `icon: "dead-letter-channel"`
- **THEN** only the two drawings of `dead-letter-channel` hold a `color.state.*` value, `#FF8A3D`, on the stop sign

#### Scenario: A sheet's check
- **GIVEN** a `sheet` whose only row has `tail: "check"`, and the same sheet without the tail
- **WHEN** both are drawn
- **THEN** the first holds `#3DDC84` only on the tail box, and the second holds no `color.state.*` value
