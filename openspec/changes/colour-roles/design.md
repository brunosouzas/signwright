# Design: colour-roles

The roles and their values are ADR 0017's. This page holds the choices it leaves open and the inventory it asks for.

## Decisions

**D1. The board's layer keys leave `COLORS`; they do not turn grey.** A scene that still reads `COLORS.application`
then fails to compile, where a grey value would pass unseen. `ice` becomes `lit`, the name of what it does. Every scene
that uses the board is redone after this release (SW-407), so no alias is kept.

**D2. A fail-fast arrow takes the text orange, `brand.<surface>.blocked`, not the fill `color.state.blocked`.** ADR 0017
says "blocked" and has both. The fill is made to sit inside an ink outline; alone, as a line on the light panel, it
measures 2.12:1, under the 3:1 of WCAG 1.4.11. The text orange measures 5.36:1 there and 9.59:1 on dark. The failure
arrow keeps `color.state.failure` (3.65:1 and 4.66:1): it passes, and stays apart from the dark orange.

**D3. A `focus` node is told by a thicker outline, 1.5 times a normal node's (4.5 at `inkScale` 1).** Without the caller blue, a white
focus node would equal a normal one on the light surface. Alternatives: an ink body with light words (reads as another
kind of part), or a state colour (focus is not a state). The flow format already marks its main path by weight
(ADR 0020). On dark the face is white too, so it differs from a normal node twice. `roomFor` keeps its limit: at the
smallest height it allows, 12, the thicker outline still leaves 7.5 of face. The 16 `focus` trees of
`pieces-0.2.0.json` change with it: one fill and one width each.

**D4. One source for the signs.** The paths move from `src/pieces/flow/draw.ts` to `src/pieces/state-sign.ts`, with ↩
added in the same 26-unit box; the flow format imports them, and its goldens prove that nothing moved. The piece's disc
is always white and its group sets `stroke="none"`, because the half disc of ◐ has no stroke of its own and would inherit
the cover's 4-unit outline. The shared paths stay as they are. A state's fill belongs to the part that holds it (ADR 0017, rule 3). The kind is `nack`, the word of
ADR 0017: it is a movement, not a fifth state.

**D5. The parts of a bank object that were orange take the object's outline colour.** `skin.accent` stays for the
characters until SW-416.

**D6. The LinkedIn face needs no token.** ADR 0017 gives it one, but `linkIcon` draws every face white since 0.7.0: the
`face` field is data nothing reads. It leaves, and the ADR gets a note.

**D7. An `ingress` and a `branch` trace now look the same.** Both are 2.5 wide, and only the caller blue told them
apart. It is accepted: an ingress trace is the one that enters the application from the edge, a branch leaves the main
line and returns. The weights stay; SW-411 compares them in renders with the board's parts (ADR 0018). The owner is told
with the renders of this change.

**D8. Three targets changed after the first renders, after G1.** The magnifier in ink vanished over the dark code panel
(1.10:1), so it is white between its ink outlines. The banners' pipes in ink lost their outline and weighed more than
the parts they join; white, they read as pipes again, the white body of ADR 0009. The stop sign of `dead-letter-channel`
is not a backend role: a dead letter is blocked, and the notation icon of the same pattern already says so in orange.
The owner judges the three in the renders.

## Inventory

| User | Was | Becomes |
|---|---|---|
| `color.state.caller`, `backend`, `failFast` | `#8FB2FF`, `#FF6B6B`, `#E0661F` | removed |
| `brand.light.failure`, `brand.dark.failure` | `#A1124B`, `#FF6696` | `#B3261E`, `#FF8080` |
| `brand.light.blocked`, `brand.dark.blocked` | absent | `#A34A00`, `#FFA366` |
| `brand.*.onAccent` | `#FFFFFF`, `#121110` | removed (no user in the package) |
| `site.*.link` | `brand.*.accentText` | `brand.*.text` |
| `blockArrow.fill` default | `illustration.accent` | `color.ink` |
| `magnifier.color` default | `illustration.accent` | `color.white` (D8) |
| `robot` antenna tip | `brand.light.accent` | `color.ink` |
| `codePanel` tall line | `brand.dark.accent` | `brand.dark.text`, told by its height |
| `bank-objects.ts`, seven uses of `s.accent` | `skin.accent` | `skin.outline` (D5) |
| `category-icon.ts`: the bolt ring, the `mulesoft` and `contributions` dots | `brand.light.accent` | `brand.light.text` |
| `brand-notation-icons.ts`: `a` (router, filter, gate, guardrail) | `brand.*.accent` | `brand.*.text` |
| `brand-notation-icons.ts`: `f` (`deadLetterChannel`) | `brand.*.failure` | `brand.*.blocked` |
| `eip-icons.ts`: adapter plate, last history square, transaction ellipse | `caller`, `backend` | `color.white` |
| `eip-icons.ts`: the stop sign of `dead-letter-channel` | `backend` | `color.state.blocked` (D8) |
| `eip-icons.ts`: three bars of the canonical data model | `caller` | `illustration.iconLine` |
| `metro.ts`: focus face | `caller` | `color.white` and D3 |
| `metro.ts`: `failFast` arrow | `failFast` | `brand.<surface>.blocked` (D2) |
| `link-icons.ts`: `face` | `color.state.*`, `color.white` | removed (D6) |
| `circuit/tokens.ts`, `Trace.tsx`, `chrome.tsx` | layer, brand and caller colours | `lit`, `border`, `text` (D1) |
| `circuit/chrome.tsx`: the `b` square | `illustration.accent` | `text`, with the `b` in `ink`; SW-416 redraws the mark |
| `scripts/pieces-sheet.ts` | `caller`, `illustration.accent` samples | `color.white`, `color.ink` or a state |
| `scripts/png.ts`: the photo zone's safe circle | `illustration.accent` | `color.state.blocked` (a blocked area; never in an image) |
| `eip-icons.ts`: the `dead-letter-channel` description, and those of two covers | "a red stop sign", "orange arrow" | "an orange stop sign", "dark arrow": a description names what is drawn |
| `home-banner.json`, `linkedin-banner.json`: pipes | `illustration.accent` | `color.white` (D8) |
| `pieces-0.5.0.json`: its `failFast` arrows | `#E0661F` | regenerated; no other call changes |
| `pieces-0.2.0.json`: its 16 `focus` nodes | `#8FB2FF`, 3 wide | regenerated; no other call changes. `pieces-0.8.0.json` is never regenerated |
| `test/brand/flow-components.test.ts` | `color.state.caller` as any fill | `color.white` |
| `test/pieces/required-only.ts` (`pipe`, `zone`), and the sample fills of `catalogue`, `metro` and `icons.test.ts` | `"color.state.caller"` | `"color.state.healthy"`, so the test still fails for the reason it names |
| `palette`, `eip-icons`, `diagram`, `circuit`, `catalogue`, `icons` and `test/tokens/` assertions | the old values and `face` | those of the deltas |
| `test/brand/no-colour-literals.test.ts` | a list of top-level state names that must not be read | unchanged: the old names still must not come back |

**Stays until SW-416:** `symbol.ts`, `cover.ts` (the avatar's ground), `ledgerMark`, the three family link icons,
`skin.accent` for `brand-cast.ts` and `supporting-cast.ts`, the emote `liked`, and the tokens `illustration.accent`,
`brand.*.accent`, `brand.*.accentText`. `stamp-0.12.0.json` passes `illustration.accent`, so it stays valid until then.

**Consumers on 2026-12-12,** for the release notes: brunosouzas-content (24 specs name a colour that leaves or the parent
accent), stackledger (`src/map/themes.ts`, the home banner, the how-it-works diagram), brunosouzas-videos (seven scenes
pass `caller` or `backend`, and `circuit-breaker-board`, `idempotent-receiver-board` and `home-loop` draw the board), brunosouzas.com (its generated copy of
`site.*.link`). None breaks before it moves its pinned version.
