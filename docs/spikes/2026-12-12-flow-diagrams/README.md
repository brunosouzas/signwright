# Flow diagrams: lanes, columns and links in, drawing out

Exploration only (2026-12-12), never shipped. The owner asked what we could do for our diagrams after seeing Archify's. Two published diagrams, drawn again from a file that holds no coordinate. The owner adopted the model ("Sim, adotar", 2026-12-12): [ADR 0020](../../adr/0020-flow-diagrams-from-lanes-and-links.md).

- `orders-api-delivery.json`, `dlq-path.json`: lanes, nodes (lane, column, icon, name, state) and links. `flow.py`: `wide()` and `tall()`, two drawings of the same file. `build.py` writes `flow.html` (`python3 docs/spikes/2026-12-12-flow-diagrams/build.py`).
- `today-*.svg`: copies of the published images, for comparison.

What was measured:

- The published specs carry 120 and 72 numbers, all written by hand (92 and 54 are positions and box sizes; the rest are text sizes, line widths, the canvas height and the ring's centre); the new files carry one number per node, its column.
- 64 of the 72 published diagrams use only boxes, containers, queues, stores, exchanges, decisions and arrows, the kinds this model is for. The test draws the box and the queue, and a container as a lane. The other 8 use lifelines, a start state or an icon sheet.
- On a 375 px phone the published text is 6 to 8 px; the standing drawing keeps 14 to 17 px. The wide one is replaced by it before its small text goes under 12 px.

What the test changes in the content, and an article would have to confirm: the back-merge is a link to `main` instead of a box, the lanes have names, the orange is on the message in the DLQ, not on the queue (ADR 0017, rule 3), and the move to the DLQ is a solid line, with no red on it or on the NACK.

Known limits: no decision, store or exchange shape yet; links between lanes take a straight way or one bend, so a link that crosses an unrelated node is not avoided; the icons are sketches.
