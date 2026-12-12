# Design: scroll-behaviours

## D1. Where the code lives: this package

| Option | For | Against |
|---|---|---|
| **This package, `./scroll` and `./scroll.css`** (chosen) | one copy for two repositories; tested here; the pace is a token | the sites wait for a release |
| Each site its own copy | no release | two copies of the part that is hard to get right (phone, low window, reduced motion) |

It is not part of `./motion`, which is React and the board only (ADR 0016).

## D2. What the page gives: HTML, not a list in JavaScript

| Option | For | Against |
|---|---|---|
| **Attributes on the page's own SVG** (chosen) | the final drawing is in the page before any script; no React in the browser; any SVG serves | the page writes a part twice when it changes state |
| A list of steps the script draws | one list | nothing to see without JavaScript; the drawing code goes to the browser |
| One image per step | simple | nine drawings per story, and no message travelling |

`data-to` is what makes the still page work: a part without it belongs to the last drawing, so `[data-to]{display:none}` is
the whole rule.

## D3. A box is still until the script takes it

The stylesheet describes the still layout first. The script sets `data-live` on a box when the window has room and takes it
away when it has not (a phone turned on its side). So no JavaScript, a low window and a story with a mistake all end in the
same layout, and one box with a mistake does not stop the others.

The limits are those of the approved sketches: 520 px high or lower is still for the pinned scene and the walking text; the
walking text is also still at 1000 px wide or narrower when the window is at least as wide as high; the index is still at 1000 px or
narrower; the camera follows the message at 760 px or narrower. A media query cannot read a token, so the script and the
stylesheet hold 1000 and 760 both, and a test compares them.

## D4. The pace is a token, the rest of the timing is not

`scroll.step` (360) is a choice of the owner that the site may read. In the walking text the paragraph sets the pace, as in
the sketch he approved: its steps share the paragraph's height. The message arrives at 72% of a step and the rest is time to
read (the sketch's value), a constant of the module.

## D5. Tests without a browser

`jsdom` reads the markup but has no layout, no path geometry and no `matchMedia`. So the tests give each box its place, a
path its length, and a `matchMedia` that evaluates the module's own query against the window's size: 520 and 521 px are two
different answers of the real query. A rule of the stylesheet is tested by reading it. What only a browser shows is measured on
the trial page, rewired to the built module (task 3.3), and the owner approves it there.

## D6. The stylesheet is copied to `dist/`

`npm run build` copies `src/scroll/scroll.css` to `dist/src/scroll/`, next to the script, because `tsc` copies no CSS. The
package keeps shipping `dist/`, `tokens/generated/` and `fonts/` only.

## D7. The reader's place is the script's job

Going live changes a pinned box from about 970 to 4040 px. Browsers may keep the place of what is being read (scroll
anchoring), but in the review's run Chrome did not when the script arrived late. The module scrolls to the exact position it
wants instead of by an amount, so a browser that already corrected is not corrected twice.
A story counts as passed by what is behind the reader, not by its end alone: a short story at the top of a page also ends
above the middle of the window, and nobody has read it yet.
