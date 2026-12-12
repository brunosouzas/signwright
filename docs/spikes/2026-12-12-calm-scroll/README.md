# Calm scroll: the three behaviours on the built board

Exploration only (2026-12-12, SW-414), never shipped. One page with the three behaviours of [ADR 0019](../../adr/0019-scroll-behaviours.md), drawn with the parts of `./motion` (SW-411), in IBM Plex and at the pace the owner chose: 360 px of scroll per step, nine steps. It tried the markup of the `scroll-behaviours` change, and now plays the built module.

- `build.mjs` writes the page (from the repository root, after `npm run build`: `node docs/spikes/2026-12-12-calm-scroll/build.mjs <out.html>`), with `dist/src/scroll/` inside. The trial's own script and style are in the history (commit `673fb43`).
- The stories and their words are those of the [first studio](../2026-12-12-scroll-stories/): the wiki page `dead-letter-channel-in-mulesoft` (shortened), the contract of `tenavu-contract` and the README of `tenavu-examples`.
- Seen in the desktop app's browser at 1280 x 800, 390 x 844 and 844 x 390 (too low: the still layout), and after the stop function.

What the trial settled:

- **The scene is its final drawing.** A part that leaves before the end says when (`data-to`); what has no `data-to` is the last drawing. So one line of CSS gives the page without JavaScript, and no step number is written in the style.
- **One still layout.** A reader without JavaScript, a window too low and a list on a narrow page all get the same block: the script takes a box over only when it has room for it.
- **A part changes by being drawn again** (two copies, each with its steps), not by sliding: the same rule as a video, where a part changes when the message arrives.
