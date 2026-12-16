# ADR 0020: A flow diagram is written as lanes, columns and links; the program draws it

- Status: accepted (2026-12-12, by the owner's approval of its pull request, #83); built by the change `flow-diagram-format` (SW-413)
- Date: 2026-12-12
- Amends: [ADR 0009](0009-one-piece-grammar.md) for body diagrams of a flow (line weight, lanes, icons, no rings behind); keeps [ADR 0004](0004-scenes-illustrate-published-articles.md) and [ADR 0017](0017-colour-roles-orange-is-a-state.md)
- Amended 2026-12-12 (SW-413; see the last section), and 2026-12-13 by [ADR 0026](0026-states-and-sequences-on-the-board.md), which draws sequences and states
- Amended by [ADR 0029](0029-flow-diagrams-on-the-dark-ground.md): the same drawing on the dark ground (rule 3), with dark boxes

## Context

A body diagram is a JSON spec whose every box, arrow and label has its coordinates written by hand: the two specs of the test carry 120 and 72 numbers, positions and sizes included. It is laid out once, 560 units wide, so on a phone its text shrinks to 6 to 8 px. 64 of the 72 published diagrams use only boxes, containers, queues, stores, exchanges, decisions and arrows.

The owner saw the workflow diagram of [Archify](https://github.com/tt-a1i/archify), liked it, and asked what we could do for ours. In Archify the author writes lanes, columns and links, and a program computes the geometry. The [test](../spikes/2026-12-12-flow-diagrams/) drew two published diagrams again that way, in our language. The owner adopted the model.

## Options considered

1. **Use Archify.** Its output is an HTML page of about 1 MB, its small text is 7 to 12 px, and its colour says the kind of a box, where ours says a state.
2. **Publish Mermaid with a theme.** It stays the draft's language, but the owner keeps it off the site because its drawing is not pretty there (his words when he asked for this, 2026-12-12).
3. **A general layout engine** (ELK, dagre). It would be a second runtime dependency and it decides the order of the boxes, which the author knows.
4. **Our own small layout: the author gives lane and column, the program computes the rest.** Chosen.

## Decision

1. **The spec says what, never where.** A title and a description that tells the whole flow, per language; lanes, nodes (lane, column, icon, name, second line, state), links (from, to, words, "goes back") and the main path. No coordinate, width or height. Text stays in one table per language.
2. **One spec, two drawings.** A wide one, columns side by side, and a standing one for a phone, lanes stacked, whose text keeps its size: a name that does not fit breaks into two rows. The standing one takes over before the wide one's small text would show under 12 px.
3. **The look.** White boxes with one thin ink outline and a line icon; lanes are neutral panels with a name; the main path, its boxes and its links, is heavier than the rest; a link that goes back is dashed. No rings behind the drawing.
4. **Colour only for a state**, as the sign of ADR 0017 on whoever holds it. A queue does not hold a state, its message does: the last cell of the queue's icon takes the colour, with the sign beside it on white, as on the board. A lane or a kind of box never has a colour.
5. **The words come from the approved text** (ADR 0004), the lanes' names and the links' words included.
6. **The program checks its own drawing** and fails the build: words out of their box, words over words, words out of the frame, a link over a box it does not touch.
7. **Steps are part of the spec, and optional.** The walking text of [ADR 0019](0019-scroll-behaviours.md) lights the nodes each step names.

Which drawing for which question:

| Question | Drawing |
|---|---|
| Who does what, in which order | Flow diagram (this ADR) |
| How a message pattern behaves, in a video or with the scroll | The circuit board (ADR 0018) |
| Who calls whom over time; which states a thing goes through | The circuit board, as a body diagram ([ADR 0026](0026-states-and-sequences-on-the-board.md); until then, the sequence and state pieces) |
| Any diagram in a draft | Mermaid, replaced when the text is approved |

### Who decided what

The owner adopted the model from the test page: lanes, columns and links in, our own drawing out. That page showed the wide and the standing drawing and the look. The rest is the agent's proposal, and approving this record confirms it: the rules of the look as written here, the optional steps, the checks, the description, when the standing drawing takes over, the state on the message of a queue, and the table of which drawing answers which question.

## Not decided here

- The shapes of a decision, a store and an exchange, a container that is not a lane, and the route of a link around a box in its way: the test has none of them. The change that builds this has them before it ships.
- How a page serves the two drawings (`<picture>` with two files, or one inline SVG): the change's design, with the site.
- The icons: the test's are sketches; the change proposes the set and the owner chooses from renders.

## Consequences

- The format is an OpenSpec change of this package (roadmap 13q), beside the hand-placed `diagram` format, which stays for sequences, states and icon sheets.
- New diagrams use it once it is released. A published one changes when its page is edited, not in a batch.
- The `illustration` and `diagrams` skills (`atelier`) change after the release, with the pinned version.

## Amended, 2026-12-12: what building it decided (SW-413)

The owner accepted the proposal of `flow-diagram-format` and the first point below; the rest is in that proposal.

- **The open shapes.** A decision is a box with a diamond icon, not a drawn diamond, whose question would have half the room (rule 3 stands as written). A store and an exchange are boxes with their icon too. A container that is not a lane has no drawing: a lane is the container.
- **A link around a box** takes the first free way of a fixed list, never a way the author gives; with none free the build fails and names the link.
- **A name breaks into at most three rows**, not two (rule 2): a long queue name on a phone needs the third.
- **A lane may have more than one line of boxes**: a node can say its `row`, like its `col`.
- **The sign of a queue's message** is over the last cell of the icon, not beside it (rule 4): beside it, it met the name.
- **Steps (rule 7) are not in the format yet.** They come with the first page that wants them, in a change of their own: SW-414 built the scroll behaviours without them, agreed with the owner.
- **How a page serves the two drawings**: two files, one per layout, chosen by the page's `<picture>`. The site's own change does it.
