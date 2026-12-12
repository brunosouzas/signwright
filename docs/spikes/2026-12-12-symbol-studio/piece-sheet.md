# Piece sheet: the marks (SHEET-1)

The contract of SW-416. The drawings are in [piece-sheet.html](piece-sheet.html) (in Portuguese); the decision is [ADR 0021](../../adr/0021-marks-in-two-forms.md). The drawings are studio sketches: they are redrawn as pieces, from the tokens, and the owner approves the renders. Where this page and a drawing differ, this page holds.

## Which form goes where

| Place | Form |
|---|---|
| Beside the brand's name (site header, footer, image signature), at any size | Signature |
| Alone, below 24 px (browser tab), and inside a link icon at any size | Signature |
| Alone, 24 px and above (avatar, share image, product page, package page) | Part |
| A tenavu product (log, errors, audit, contract), 24 px and above, beside its name or not | Part with the product's sign |
| A tenavu product below 24 px | tenavu's Signature, with no sign |

## Colours

| Element | Light | Dark |
|---|---|---|
| Signature: the letter | `brand.light.text` `#121212` | `brand.dark.text` `#F1EEE8` |
| Signature: the moon of brunosouzas | as the letter | as the letter |
| Signature: the moon of a product | the product's accent | the product's accent |
| Part: the body of brunosouzas | `brand.light.text` | `brand.dark.text` |
| Part: the body of a product | the product's accent | the product's accent |
| Part: contacts, notches, letter, moon, sign | cut out: the ground shows through | the same |
| `tenavuAccent` (unchanged) | `#0B6E75`, 5.41:1 on the tile | `#55C2C9`, 8.93:1 on the page |
| `stackledgerAccent` (was `#3B5BDB` / `#7D8CFF`) | `#0019A8`, 11.12:1 on the tile | `#5B7BFF`, 5.14:1 on the page, 4.64:1 on a card |
| Tile of an avatar, and of a product's favicon | `brand.light.bg` `#F6F3EC` | the same cream tile |

## Geometry

All in the 32 x 32 box of `symbol`. The letters and the moon are the ones `src/pieces/symbol.ts` draws today; only their colours change in the Signature. In a Part, letter and moon are one group, scaled and moved together, so the moon keeps its place beside the letter.

| Part | Body | Contacts | Letter and moon |
|---|---|---|---|
| Chip (brunosouzas) | 24 x 24 at (4, 4), corner 4 | three pins on each side, 2.2 wide, at 9, 14.9 and 20.8, from 1 to 31, corner 1 | scale 0.62, moved by (6.58, 6.08) |
| Network plug (tenavu) | `M5.5 2 H26.5 Q29.5 2 29.5 5 V21.5 Q29.5 24 27 24 H23.5 V27 Q23.5 30 20.5 30 H11.5 Q8.5 30 8.5 27 V24 H5 Q2.5 24 2.5 21.5 V5 Q2.5 2 5.5 2 Z` | six cuts 1.15 wide and 3.6 high from y 2, centred at 8, 11.2, 14.4, 17.6, 20.8 and 24 | scale 0.65, moved by (4.43, 6.01) |
| Memory stick (stackledger) | `M2.5 6 H29.5 Q31.5 6 31.5 8 V12.4 A2 2 0 0 0 31.5 16.4 V26 H20.5 V23.6 H17.4 V26 H0.5 V16.4 A2 2 0 0 0 0.5 12.4 V8 Q0.5 6 2.5 6 Z` | seven cuts 1.15 wide and 3 high from y 23.2, centred at 3.6, 6.6, 9.6, 12.6, 23.4, 26.4 and 29 | scale 0.58, moved by (5.5, 4.04) |

A product's sign takes the place of the letter and the moon: scale 2, moved by (-39, -35), round caps and joins. Widths are before the scale.

| Sign | Path | Width |
|---|---|---|
| `log` (new) | `M24.6 21.9 H30.4 M24.6 25.3 H30.4 M24.6 28.7 H27.6` | 1.7 |
| `errors` | `M27.5 21.8 L30.4 28.8 H24.6 Z` | 1.58 |
| `audit` | `M24.9 25.6 L27 27.7 L30.1 23` | 1.87 |
| `contract` | `M24.9 21.4 H28 L30.1 23.5 V28.9 H24.9 Z` | 1.44 |

## Must never

- The Signature: take the colour of a state, or lose its moon.
- A Part: be drawn below 24 px, carry an outline, or lose its contacts.
- The plug: be read as the board's caller. The caller is a USB plug with a cable, in neutral colours.
- The stick: be shorter than 1.5 times its height; a squarer one reads as a game cartridge.
- Any mark: appear on the circuit board as a part. A board part has no letter and no product colour (ADR 0017, rule 5).
- stackledger: use the roundel of London's transport, its name or its typeface. Only the colour is borrowed.

## Checks the change needs

- The renders at 16, 24, 32 and 48 px, in both themes, in the round crop and in grayscale, for the owner.
- Each letter stays readable in its Part at 24 px.
- The product accents keep 4.5:1 on `site.<theme>.body` and `site.<theme>.light`.

## The characters

Not part of SW-416. The sheet shows the direction only: the board's parts with two ink eyes and no visor, on short legs. The first one is chosen with the storyboard of the first video that needs it, and gets its own sheet then.
