# Design: marks-in-two-forms

The forms, their colours and where each goes are ADR 0021's, with ADR 0023 for the cast. This page holds what they leave
to this change, and the geometry, copied from the [piece sheet](../../../docs/spikes/2026-12-12-symbol-studio/piece-sheet.md)
so that the specs have one place to point to.

## Decisions

**D1. `symbol` takes `form`, and the Signature is the default.** Most calls draw a small mark beside a name, and a call
without `form` keeps a drawing of the same shapes. A `sign` asks for the Part by itself: it exists only there, so every
`sign` of 0.23.0 keeps working from 24 units up. `sign` with `form: "signature"` is refused, not ignored.

**D2. The cut-out is one path with holes, not a mask.** The ground must show through on any background. A mask needs an
`id`: two marks on a page would share it, and when the first is hidden by a theme switch the browser drops the second.
Painting the letter in the ground's colour needs a parameter nobody can check. One `path` with `fill-rule="evenodd"`
has neither problem. Its cost is that the letters, drawn as strokes in the Signature, need their outline written once as
data. "Part geometry" proves that data against the table below, point by point, so how it was made does not matter. The
pins and contacts are in the same outline: no second shape lies under a hole or shares an edge with the body. A contact
that reaches the edge is a notch of the outline, cut at the body: as a hole it would be painted where it leaves the body,
and the memory stick's contacts do leave it, by 0.2.

**D3. The refusal is at `scale`, in the piece.** 24 units is the size in the image, which the package knows; the size on
the reader's screen is the page's choice, and the README says it. In a spec the same rule is reported at its JSON path.

**D4. The parent accent tokens leave; they do not point to ink.** ADR 0021 left this open. A spec that still names
`illustration.accent` then fails with its path, where an ink value would turn an arrow, a pipe or a highlight black with
nobody looking. SW-409 already wrote what to use instead.

**D5. The signature stays 24 units wide and moves 9.875 down.** It was centred beside Mira, who was 43.75 tall. Alone,
its box sits at `cover.signatureMargin` from both edges, as the margin's name says.

**D6. `src/brand/cast-motion.ts` stays as it is.** ADR 0023 left its helpers to this change. `emotePop` and `leave` move
the emotes; `blinking`, `breathe`, `squashAfter` and `hop` name no character and wait for the board's parts with eyes.
The package does not publish the file, and `brunosouzas-videos` has its own copy, so taking four tested functions out
would only make the two copies differ. `cast.eyes` and `cast.emotePop` stay for the same reason and for the robot, the
bank objects and the idea emote.

**D7. The board signs with the Signature, at today's place and size.** The corner of `StatusAndLegend` is a `b` typed in a
heavy face on a square. It is a signature, so it takes that form; a Part on the board would read as a component. The board's
folder imports nothing from the pieces ("A scene-free, Remotion-free module"), and one corner is no reason to open that
rule: the folder holds its own three shapes, and "The corner holds the Signature" compares them with `symbol`.

**D8. The frozen baselines of the old marks leave.** `symbol-0.19.0.json`, `favicon-0.19.0.svg`, `avatar-0.9.1.svg` and
`cast-0.11.0.json` pin drawings this change replaces or removes. The shapes of the Signature are written in full in its
scenarios instead. In `stamp-0.12.0.json`, `pieces-0.2.0.json` and `emote-0.7.0.json` only the values that held the old
accent change, and a script compares each with `main`.

## Geometry

All in the 32 × 32 box of `symbol`. In a Part the letter and the moon are the shapes of the Signature, as one group scaled
and moved together.

| Part | Body | Contacts | Letter and moon |
|---|---|---|---|
| Chip (brunosouzas) | 24 × 24 at (4, 4), corner 4 | three pins on each side: bars 2.2 wide and 30 long, from 1 to 31, corner 1, centred at 10.1, 16 and 21.9, across and down; only what is outside the body is seen | scale 0.62, moved by (6.58, 6.08) |
| Network plug (tenavu) | `M5.5 2 H26.5 Q29.5 2 29.5 5 V21.5 Q29.5 24 27 24 H23.5 V27 Q23.5 30 20.5 30 H11.5 Q8.5 30 8.5 27 V24 H5 Q2.5 24 2.5 21.5 V5 Q2.5 2 5.5 2 Z` | six notches 1.15 wide and 3.6 high from y 2, centred at 8, 11.2, 14.4, 17.6, 20.8 and 24 | scale 0.65, moved by (4.43, 6.01) |
| Memory stick (stackledger) | `M2.5 6 H29.5 Q31.5 6 31.5 8 V12.4 A2 2 0 0 0 31.5 16.4 V26 H20.5 V23.6 H17.4 V26 H0.5 V16.4 A2 2 0 0 0 0.5 12.4 V8 Q0.5 6 2.5 6 Z` | seven notches 1.15 wide and 3 high from y 23.2, centred at 3.6, 6.6, 9.6, 12.6, 23.4, 26.4 and 29 | scale 0.58, moved by (5.5, 4.04) |

A tenavu sign takes the place of the letter and the moon: its stroke, with round caps and joins, at scale 2, moved by
(−39, −35). Widths are before the scale.

| Sign | Path | Width |
|---|---|---|
| `log` (three lines, was two) | `M24.6 21.9 H30.4 M24.6 25.3 H30.4 M24.6 28.7 H27.6` | 1.7 |
| `errors` | `M27.5 21.8 L30.4 28.8 H24.6 Z` | 1.58 |
| `audit` | `M24.9 25.6 L27 27.7 L30.1 23` | 1.87 |
| `contract` | `M24.9 21.4 H28 L30.1 23.5 V28.9 H24.9 Z` | 1.44 |

The avatar's tile is 50 units: the corner of the mark's box is 22.6 from its centre, and a round crop reaches 25.

## Inventory

| User | Was | Becomes |
|---|---|---|
| `illustration.accent`, `brand.*.accent`, `brand.*.accentText` | `#E04E17`, `#FF7A45`, `#B83A0C` | removed (D4) |
| `brand.*.stackledgerAccent` | `#3B5BDB`, `#7D8CFF` | `#0019A8`, `#5B7BFF` |
| `symbol.ts`: the parent | letter in text, orange moon, inherits the outline | all text, `stroke="none"` |
| `symbol.ts`: a product | letter in its accent, orange moon, sign under the moon | letter in text, moon in its accent; a sign draws the Part |
| `link-icons.ts`: the three family marks | as `symbol` | as the Signature on light, on both surfaces |
| `metro.ts`: `ledgerMark.line` default | `illustration.accent` | `brand.light.stackledgerAccent` |
| `emote.ts`: the heart of `liked` | `brand.light.accent` | `color.ink` |
| `skin.ts`: `Skin.accent` | the parent accent | removed; `body`, `outline`, `visor`, `eye` stay for the bank objects |
| `cover.ts`: `signatureGroup` | Mira and the symbol | the Signature (D5) |
| `cover.ts`: the avatar's ground and margin | parent `accentText`, no margin; product a 38-unit tile | `brand.light.bg`, 50 units, the mark at (9, 9) |
| `circuit/chrome.tsx`: the corner | a typed `b` on a `text` square | the Signature in `text`, its own copy of the shapes (D7) |
| `index.ts` | `type SymbolParams` | and `MARK_FORMS`, `type MarkForm` |
| `brand-cast.ts`, `supporting-cast.ts`, their names in `library.ts` and `index.ts` | seven pieces | removed |
| `paper.ts`, `stamp.ts`, `keyboard.ts` | split out for the cast | stay; their comments stop naming a character |
| `scripts/pieces-sheet.ts` | one cell per character | removed; `symbol` shows both forms, each brand and each sign |
| `scripts/tokens.ts` | five accent paths | removed |
| `scripts/freeze-cast.ts`, `cast-0.11.0.json`, `test/pieces/supporting-cast.test.ts` | the cast's freeze and tests | removed |
| `scripts/freeze-stamp.ts`, `stamp-0.12.0.json` | `fill: illustration.accent` | `color.white` |
| `linkedin-banner.json` and `.svg`, and the README's text on it | Mira at (470, 140) | the chip, at a size the owner sees in the renders, outside `LINKEDIN_PHOTO_ZONES` |
| `og-headline.json` and `.svg` | `symbol`, signed with Mira | `symbol` with `form: "part"`, signed by the Signature |
| `dead-letter-path.json` and its four goldens | in both languages, the sentence on the link to the DLQ says "dashed line" | it says solid, as drawn; the NACK sentence keeps "dashed", which is true; no shape changes |

Consumers, for the release notes: `brunosouzas.com` (404 page, share image, header, home banners, icons),
`brunosouzas-content` (cards that name the old accent, every signed cover), `stackledger` (home banner with Sinal, site art,
links), `tenavu/.github` (banners, share images and avatars), `brunosouzas-videos` (scenes with characters), `atelier`
(skills that name the cast and the marks), and the GitHub profile.
