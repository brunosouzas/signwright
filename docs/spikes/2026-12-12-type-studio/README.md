# Type studio (SW-406), exploration

Nothing here ships. The question: do the images and the videos take IBM Plex, the site's type since [ADR 0014](../../adr/0014-site-chrome-ibm-plex.md)?

- `studio-board.html` (written by `build.py`): six images in today's type (Source) and in IBM Plex Sans, four of them in IBM Plex Sans Condensed too, at the same sizes. Five are published; the flow diagram is a fixture of this repository. It takes Plex from Google Fonts, so it needs the network.
- `render.ts` draws every image spec of `brunosouzas-content` and five fixtures of this repository (237 images, 202 with words, 17 of them from the fixtures; 8 old specs are refused by the current package) and `measure.py` checks each word in Chrome: the shape that holds it in Source must still hold it in the candidate.

| Type, same sizes | Mean width | Words that no longer fit, of 2,457 |
|---|---|---|
| IBM Plex Sans | x1.059 | 20, in 14 images |
| IBM Plex Sans at 94% | x0.996 | 0 |
| IBM Plex Sans Condensed | x0.980 | 0 |

One of the 20 is in a fixture, so 19, in 13 images, are in the images of the blog.

The check sees a word that leaves its shape, leaves the image or runs into another word, not one that only comes close to an edge. IBM Plex has no weight above 700, so the words at 900 today are drawn at 700.

In Remotion (4.0.549, `brunosouzas-videos` copied outside its repository): one frame of `circuit-breaker-states`, `idempotent-receiver-board`, `circuit-breaker-topology` and `idempotent-receiver-mule`, and ten seconds of the first, rendered in IBM Plex from `@remotion/google-fonts`. Every text fitted; "Simulated charge" comes close to the edge of its box.

The decision is [ADR 0022](../../adr/0022-one-type-family-ibm-plex.md); the session's record is the [critique](critique-2026-12-12.md).
