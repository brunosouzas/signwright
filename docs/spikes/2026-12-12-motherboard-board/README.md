# Board trial (SW-411), exploration

Nothing here ships. ADR 0018 left to its change the zones and the legend, the layout and the trace weights. `build.py` puts the parts of the [motherboard studio](../2026-12-11-motherboard-studio/) on a 960 x 540 board, in IBM Plex, and compares them.

| Image | Question |
|---|---|
| `zones-and-legend.png` | the same scene with the zones, the status band and the legend of today's board, and with one status line; below, both at 390 px |
| `trace-weights.png` | at 390 px: today's weights (1.75, 2.5, 4.5), two weights (4 and 7), and a thinner trace for the caller (4.5) |
| `stories.png` | the Circuit Breaker and the Idempotent Receiver with the proposed choices |

The sketches reuse the studio's hand drawing; the module redraws the parts from the tokens. The words of the status line are placeholders: a scene takes them from its article (ADR 0004). The proposal is the change `motherboard-parts`.
