# ADR 0018: On the circuit board, what exists is a part and what happens is on the trace

- Status: accepted by the owner's approval of pull request #82; implemented by SW-411 (roadmap 13o, change `motherboard-parts`)
- Date: 2026-12-11
- Amends: [ADR 0015](0015-circuit-board-module.md) and its grammar ([circuit-board.md](../circuit-board.md)): how a component, a pattern and the background are drawn, and behaviour rules 1 to 4
- Amended by [ADR 0019](0019-scroll-behaviours.md): on a phone page the camera may follow the message across the board
- Amended by [ADR 0024](0024-how-a-part-enters-the-board.md): a part enters the module with a second video or with a sheet the owner approved
- Amended by [ADR 0027](0027-objects-of-a-story-on-the-board.md): beside the parts, the board holds the objects of a story, which stand for no system

## Context

[ADR 0017](0017-colour-roles-orange-is-a-state.md) took the layer colours and the pattern's orange off the circuit board, so shape has to say what each thing is. Today almost everything on the board is a rounded box told apart by its border colour. The owner asked for a motherboard whose components look like components, with a background that does not crowd the scene, and that a viewer understands without attention to detail.

The motherboard studio (SW-410, [spike](../spikes/2026-12-11-motherboard-studio/)) ran three rounds on the same stories: the Circuit Breaker, the Dead Letter Channel and, from round 2, the Idempotent Receiver.

## Options considered

1. **A: everything is a real electronic part**, the patterns included (a fuse-box breaker, a coil, a transformer). Dropped for the patterns: a filter drawn as a coil asks the viewer to know electronics.
2. **B: one chip for everything**, with the EIP icon engraved on it. Not chosen: the silhouette is always the same.
3. **C: the pattern is what happens to the trace**, with schematic marks for the components. Dropped for the components: it looks least like a board.
4. **A for the components, C for the patterns.** Chosen by the owner.

Two details were compared on the same scenes: the pattern on the surface of the chip or in a window cut in it, and a gate, a jumper or a door for what lets a message through. The owner chose the surface (asked on the Circuit Breaker) and the door (asked on the Idempotent Receiver and the Dead Letter Channel).

## Decision

Option 4, in four rules.

1. **What exists is a part.** Caller: a plug. Application: a chip with pins. Queue: a memory stick with one cell per message. Dead letter queue: the same stick, latched. External system: a network port whose cable leaves the board. Store or counter: a small chip with cells. Wait: the board's clock battery.
2. **What happens is a mechanism on the trace.** A pattern has no labelled box and no colour of its own. The three patterns played in the studio are the trace that lifts (Circuit Breaker) and the door that opens or not (Dead Letter Channel, Idempotent Receiver). Some later patterns may need a small unlabelled body on the trace, as the filter and translator tiles have.
3. **The mechanism is drawn where the pattern runs.** One the application runs (Circuit Breaker, Idempotent Receiver) is on the surface of its chip, with no inner frame or window; the chip stays neutral and the state colour goes to the mechanism or the message (ADR 0017, rule 3). One the broker runs (Dead Letter Channel) is on the board, on the trace between its parts: the article says the application does not write to the DLQ, so the drawing must not say it does (ADR 0004).
4. **The background is a full board:** etched copper, capacitors and resistors, in two tones close to the board's, never on a trace or behind a name, never in a state colour. Copper may run under a part, which covers it; capacitors and resistors may not. It replaces the board's grid.

Four behaviour rules of [circuit-board.md](../circuit-board.md) change. Rule 5 does not.

- **Rule 1** (the packet travels only on traces): a trace drawn on the application's chip is a trace, so the packet is seen on it, and it passes through an open door and a closed switch. It never crosses the body of a part that has no trace on it, and is hidden while that part handles the call.
- **Rule 2** (components change on arrival) gets one exception: a broker's count. No message travels to it, so it changes when the queue delivers, as the message leaves the stick. A memory on the chip keeps the rule: the packet travels to it on every count or lookup, as in the published scenes.
- **Rule 3** (lit traces stay lit): the trace beyond an open switch or a closed door goes back to idle, because a lit trace says the message can pass. Every other trace stays lit, side traces included.
- **Rule 4** (the camera zooms only inside the application): unchanged for a pattern on the chip. For a pattern on the board the camera stays on the whole board.

### Who decided what

The owner chose, from the studio's boards: the components of A with the patterns of C, the pattern on the surface of the chip, and the door. The rest is the agent's proposal, and approving this record is what confirms it: the full background, the place of a broker's pattern (rule 3), the changes to the behaviour rules, the drawing of each part and its "must never" in the piece sheet, and the Message Filter, redrawn after round 3 so it is not taken for the door.

## Settled by SW-411

The owner chose these on 2026-12-12, from the [board trial](../spikes/2026-12-12-motherboard-board/); the list under "Not decided here" is kept as it was written.

- **Zones, titles, band and legend:** none. One status line stays under the parts.
- **Layout:** the board is 960 x 540 and fills the frame; the parts keep their size.
- **Trace weights:** two, 7 for the message's path and 4 for a side trip and an idle track.
- **Theme:** dark only.

## Not decided here

- **The layer zones, their titles and the legend.** The studio's scenes draw none of them and the owner was not asked. The change shows the board with and without them, and the status band too, and the owner chooses from the renders.
- **The layout.** The parts are larger than the boxes they replace: the port is 108 x 96 where `PIECE.edge` is 96 x 44, and the stick is 76 high where `PIECE.msg` is 36. The studio also drew on 960 x 540 with no status band, while the board is 960 x 500 with the band at y 418: the studio's 372-high chip and its lower stick do not fit above it. The parts keep their size, and `PIECE`, `appRow` and `boardLayers` change around them; the application's chip may be lower, or the board taller. How is the change's design.
- **The trace weights.** They stay `circuit.trace.*`. The studio drew them thicker; the change compares both at 390 px.
- **The theme.** The module's board is dark only. The sheet shows each part in both themes so a light board stays possible; the change builds the dark one unless its spec says otherwise.
- **The five patterns not played as a story** (Correlation Identifier, Publish-Subscribe, Content-Based Router, Message Filter, Message Translator) are tiles, with no contract until their first scene.
- **Parts the home loop needs and the sheet does not have:** a scheduler, a database, a topic and a notification service. They get their sheet before that video moves to the new board. Its retry story sends the message from the engine to the dead letter queue; on the new board the queue's own door does it (rule 3).

## Consequences

- Until the change ships, the published board keeps its boxes, and [circuit-board.md](../circuit-board.md) describes what is published.
- The change is an OpenSpec change (SW-411, roadmap 13o). It depends on SW-409 (the colours and the sign piece). Both are breaking for `./motion`, so the owner may release them together.
- The timeline engine changes with rule 3: `Builder.light` never dims a trace today, so it needs a way to put one back to idle. `BoardShell` changes with the background, and its grid leaves.
- A part enters `src/brand/circuit/` only when a second video reuses it (ADR 0015); the sheet counts the board's videos. A part used once is drawn by its scene, in `brunosouzas-videos`, from the same sheet.
- The words on the board still come from the article (ADR 0004). The sheet's stories are shortened: the circuit opens after two counted failures, where the article opens it on a failure rate over a sliding window; one test call closes it; three deliveries fill the memory, where Anypoint MQ's default is ten. A scene follows its article, so the memory's cells must not be read as a counter of consecutive failures there.
- The EIP icons (`eip-icons.ts`) stay for covers and diagrams. They are not drawn on the board.
