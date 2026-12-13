# States and sequences on the board: the study (SW-418)

Exploration only (2026-12-13), never shipped. The owner looked at the live circuit breaker pages and found the two diagrams still in the old look. Two directions were drawn for each, and he chose A for both ("Sim, versão A"): the video's switch inside each state, and the sequence as three scenes on the board. B was the same content in plain boxes and in classic lifelines.

The images below are the second drawing, made with the pieces the change `board-diagrams` describes, in a throwaway copy of the package: what the owner sees is what the format will draw. Against the first drawing, the trace is thicker, the pins are shorter, the bar opens a little less, and HALF_OPEN says "test calls" instead of "test calls only", which the article does not say. The words are those of the published diagrams of the article, the second line of each state from its list of states.

| | Wide (930 wide) | Standing (342 wide) |
|---|---|---|
| States, Portuguese | ![](states-wide-pt.png) | ![](states-standing-pt.png) |
| States, English | ![](states-wide-en.png) | ![](states-standing-en.png) |
| Sequence, Portuguese | ![](sequence-wide-pt.png) | ![](sequence-standing-pt.png) |
| Sequence, English | ![](sequence-wide-en.png) | ![](sequence-standing-en.png) |

The first drawing, the one he chose from:

![](first-states-wide-pt.png)

![](first-sequence-wide-pt.png)

What the study showed:

- The same phrase is up to 40% longer in one language, so a place that is right in Portuguese can touch a box in English (`window > threshold` did). A label needs a room the command checks.
- On a phone the words of the wire have no place between the chip and the port. They go above the port, and the sequence keeps every word.
- The closed switch is green in the states, where it is the state being explained. In the sequence it is neutral: there the payment service holds the state.
