# Scroll stories: what the page does while you read

Exploration only (2026-12-12), never shipped. Two page sketches in Portuguese that let the scroll play the board's stories (ADR 0018), in three behaviours:

| Behaviour | Where | What it does |
|---|---|---|
| Pinned scene | `tenavu.html`, the main image | The drawing holds the window; the scroll plays the story both ways; the page goes on when it ends |
| Walking text | `wiki.html` | The article's paragraphs pass; the drawing stays and shows the part being read |
| Question index | `tenavu.html`, second section | The list passes; the fixed picture swaps with the question |

- `scenes.py` the stories, on the motherboard studio's parts; `scroll.js` the one engine; `build.py` writes the pages (`python3 docs/spikes/2026-12-12-scroll-stories/build.py`).
- The scroll is the browser's own: `position: sticky` and the distance scrolled, no library.
- On a phone the pinned scene and the walking text stay, with a camera that follows the message; the index becomes a plain list with its pictures.
- With reduced motion each step shows its end state; without JavaScript the reader gets the final drawing and the text, and each question its own picture. A window lower than 520 px gets the same still layout; so does the walking text on a stacked page wider than it is high, where the drawing would cover the words.
- Text sources: the published wiki page `dead-letter-channel-in-mulesoft` (shortened), the contract of `tenavu-contract` and the README of `tenavu-examples`. No `tenavu` connector is released yet.
