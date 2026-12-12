# Piece sheet: the marks (SHEET-1)

The contract of SW-416. The drawings are in [piece-sheet.html](piece-sheet.html) (in Portuguese); the decision is [ADR 0021](../../adr/0021-marks-in-two-forms.md). The drawings are studio sketches: they are redrawn as pieces, from the tokens, and the owner approves the renders. Where this page and a drawing differ, this page holds.

Amended by [ADR 0023](../../adr/0023-the-first-cast-retires.md): the cast leaves the package, so its rows and checks below no longer apply, and the Signature signs an image alone, without Mira. Amended again on 2026-12-12 (SW-416): the moon is the end of the letter's line. The letters of `piece-sheet.html` are the ones before that; [studio-board-r4.png](studio-board-r4.png) shows the new ones.

## Which form goes where

The Signature signs; the Part is the subject. The size is the one shown to the reader; inside an image it is in the units of its format.

| Output of the package | Form | Notes |
|---|---|---|
| `symbol` | Signature by default, the Part when asked | the parameter's name is the design of SW-416; a `sign` asks for tenavu's Part. Below `scale` 0.75 (24 units) the piece refuses the Part and a `sign`, naming the parameter: the caller asks for the Signature |
| Signature of an image (`signature: true`, 24 units, beside Mira) | Signature | |
| `favicon`, parent and products | Signature | parent: both themes, no tile; a product: the cream tile of today (38 units, the mark at (3, 3)) |
| `avatar`, parent and products | Part | on one tile for all: 50 units square, the mark at (9, 9), so every corner clears a round crop; on 500 px the scale is 10. With a `background` (the parent only), the same margin on that ground |
| `og`, `social`, `banner`, `linkedin-card`, `linkedin-banner`, a cover, a `diagram` | Part, when a spec draws a mark as the image's subject, with or without the name in the same image | 24 units or more |
| `linkIcon` (`brunosouzas`, `tenavu`, `stackledger`) | Signature, at any size | at 0.875 in its face, as today |

| On a page | Form |
|---|---|
| In a line with the brand's name, in navigation, a footer or a list | Signature |
| The head of a product's or a package's page, beside its title too | Part |
| A tenavu product (log, errors, audit, contract), 24 px and above, in a line with its name or not | Part with the product's sign |
| A tenavu product below 24 px | tenavu's Signature, with no sign |
| Any mark below 24 px | Signature |
| An icon file of 180 px and up (`apple-touch-icon`, a web app's icon) | Part: made from `avatar`, not from `favicon` |

## Colours

| Element | Light | Dark |
|---|---|---|
| Signature: the letter | `brand.light.text` `#121212` | `brand.dark.text` `#F1EEE8` |
| Signature: the moon of brunosouzas | as the letter | as the letter |
| Signature: the moon of a product | the product's accent | the product's accent |
| Part: the body of brunosouzas | `brand.light.text` | `brand.dark.text` |
| Part: the body of a product | the product's accent | the product's accent |
| Part: the pins of the chip | the colour of the body | the same |
| Part: the contacts of the plug and the stick, notches, letter, moon, sign | cut out: the ground shows through | the same |
| `tenavuAccent` (unchanged) | `#0B6E75`, 5.41:1 on the tile | `#55C2C9`, 8.93:1 on the page |
| `stackledgerAccent` (was `#3B5BDB` / `#7D8CFF`) | `#0019A8`, 11.12:1 on the tile | `#5B7BFF`, 5.14:1 on the page, 4.64:1 on a card |
| Tile of an avatar, and of a product's favicon | `brand.light.bg` `#F6F3EC` | the same cream tile |

The dark column is for a mark drawn straight on a dark ground. On a ground that stays light in both themes (the cream tile, a link icon's white face, a light cover background) the light column applies in both; on `neutralDark` the dark column applies.

A mark takes no outline, the parent's included: in a framed image its group sets `stroke: none`. With the frame's outline the gap between the moon and the letter closes.

### What else loses the orange

| Piece | On the light surface | On the dark surface |
|---|---|---|
| Cast, a part wholly on the white body (hood tips, Chaves's cursor, Balão's lit line, Kiu's dots) | `color.ink` | `color.ink`; an outline it has today stays `surface.dark.muted` |
| Cast, a part that touches the page (Mira's needle, front and back, and the message she carries; Visor's card; Drone's cargo) | `color.ink` | `color.ink` with an outline in `surface.dark.muted`, as the bodies have: ink alone is 1.01:1 on the dark page, and a light fill is 1.16:1 on the white body |
| Emote `liked` (the heart) | `color.ink` | `color.ink`, outline as today |
| `ledgerMark`, the line | `brand.light.stackledgerAccent` | the same: its page is white on both surfaces |

A part drawn as a stroke takes that outline as a wider stroke underneath. A white line on an accent part (the strap of Drone's cargo) stays white, since the part is ink on both surfaces. Shapes do not change. The robot's antenna and the bank objects go to ink in SW-409 (ADR 0017), by the same two rows: `skin.accent` is one value for both.

`ledgerMark` is stackledger's own mark, so it may draw the product's accent by default, as the stackledger link icon does (ADR 0006 and ADR 0013 let no other piece do it); the palette check admits it by name.

## Geometry

All in the 32 x 32 box of `symbol`. In a Part, the letter and its moon are one group, scaled and moved together.

### The letters and their moon

Each letter is a line that ends at its moon. The line's end is cut by a circle 1.5 wider than the moon, so a gap shows the ground. The moon is a circle of radius 3.35.

| Letter | Centre line | Width | Moon |
|---|---|---|---|
| `b` | `M8 4.4 V20.8`, and the circle (15.4, 20.8) r 7.4 | 5 | (8, 4.4) |
| `t` | `M11.2 5.6 V22.2 A6 6 0 0 0 17.2 28.2 H19.2`, and the bar `M6.6 13.4 H23` at 4.8 | 5 | (23, 13.4) |
| `s` | `M21.8 13.3 H12.6 A3.4 3.4 0 0 0 11.493 19.915 L16.635 21.685 A3.4 3.4 0 0 1 15.528 28.3 H14.6 A8.5 8.5 0 0 1 9.136 26.311` | 4.6 | (21.8, 13.3) |

Their outlines, the data of the piece:

| Letter | Outline |
|---|---|
| `b` | `M5.5 8.556 V20.8 A9.9 9.9 0 1 0 10.5 12.198 V8.556 A4.85 4.85 0 0 1 5.5 8.556 Z M10.5 20.8 A4.9 4.9 0 1 1 20.3 20.8 A4.9 4.9 0 1 1 10.5 20.8 Z` |
| `t` | `M8.7 5.6 A2.5 2.5 0 0 1 13.7 5.6 V11 H18.785 A4.85 4.85 0 0 0 18.785 15.8 H13.7 V22.2 A3.5 3.5 0 0 0 17.2 25.7 H19.2 A2.5 2.5 0 0 1 19.2 30.7 H17.2 A8.5 8.5 0 0 1 8.7 22.2 V15.8 H6.6 A2.4 2.4 0 0 1 6.6 11 H8.7 Z` |
| `s` | `M17.53 11 H12.6 A5.7 5.7 0 0 0 10.744 22.089 L15.886 23.86 A1.1 1.1 0 0 1 15.528 26 H14.6 A6.2 6.2 0 0 1 10.614 24.549 A2.3 2.3 0 0 0 7.658 28.073 A10.8 10.8 0 0 0 14.6 30.6 H15.528 A5.7 5.7 0 0 0 17.384 19.511 L12.242 17.74 A1.1 1.1 0 0 1 12.6 15.6 H17.53 A4.85 4.85 0 0 1 17.53 11 Z` |

### The parts

| Part | Body | Contacts | Letter and moon |
|---|---|---|---|
| Chip (brunosouzas) | 24 x 24 at (4, 4), corner 4 | three pins on each side: bars 2.2 wide and 30 long, from 1 to 31, corner 1, centred at 10.1, 16 and 21.9, across and down | scale 0.66, moved by (6.12, 5.52) |
| Network plug (tenavu) | `M5.5 2 H26.5 Q29.5 2 29.5 5 V21.5 Q29.5 24 27 24 H23.5 V27 Q23.5 30 20.5 30 H11.5 Q8.5 30 8.5 27 V24 H5 Q2.5 24 2.5 21.5 V5 Q2.5 2 5.5 2 Z` | six cuts 1.15 wide and 3.6 high from y 2, centred at 8, 11.2, 14.4, 17.6, 20.8 and 24 | scale 0.68, moved by (5.61, 5.11) |
| Memory stick (stackledger) | `M2.5 6 H29.5 Q31.5 6 31.5 8 V12.4 A2 2 0 0 0 31.5 16.4 V26 H20.5 V23.6 H17.4 V26 H0.5 V16.4 A2 2 0 0 0 0.5 12.4 V8 Q0.5 6 2.5 6 Z` | seven cuts 1.15 wide and 3 high from y 23.2, centred at 3.6, 6.6, 9.6, 12.6, 23.4, 26.4 and 29 | scale 0.7, moved by (4.8, 0.41) |

A product's sign takes the place of the letter and the moon: scale 2, moved by (-39, -35), round caps and joins. Widths are before the scale.

| Sign | Path | Width |
|---|---|---|
| `log` (new) | `M24.6 21.9 H30.4 M24.6 25.3 H30.4 M24.6 28.7 H27.6` | 1.7 |
| `errors` | `M27.5 21.8 L30.4 28.8 H24.6 Z` | 1.58 |
| `audit` | `M24.9 25.6 L27 27.7 L30.1 23` | 1.87 |
| `contract` | `M24.9 21.4 H28 L30.1 23.5 V28.9 H24.9 Z` | 1.44 |

## Must never

- The Signature: take the colour of a state, lose its moon, or take a second one.
- A Part: be drawn below 24 px, carry an outline, or lose its contacts.
- The plug: be read as a part of the board. The board's external system is a network port and its caller a USB plug; both have a cable, are neutral and carry no letter.
- The stick: be shorter than 1.5 times its height; a squarer one reads as a game cartridge.
- Any mark: appear on the circuit board as a part. A board part has no letter and no product colour (ADR 0017, rule 5).
- stackledger: use the roundel of London's transport, its name or its typeface. Only the colour is borrowed.

## Checks the change needs

- The renders at 16, 24, 32 and 48 px, in both themes, in the round crop and in grayscale, for the owner.
- Each letter stays readable in its Part at 24 px.
- `s` beside `b` in the Signature at 16 px on light: the blue moon is 1.52:1 from ink, and the owner sees whether it still reads as blue.
- An image with a signature, where the frame's outline used to reach the mark.
- The cast and the emotes in ink, in both themes.
- The product accents keep 4.5:1 on `site.<theme>.body` and `site.<theme>.light`.

## New characters

Not part of SW-416 (the existing cast is, above). The sheet shows the direction only: the board's parts with two ink eyes and no visor, on short legs. The first one is chosen with the storyboard of the first video that needs it, and gets its own sheet then.
