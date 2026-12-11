# ADR 0018: On the circuit board, what exists is a part and what happens is on the trace

- Status: proposed (accepted when the owner approves the pull request of SW-410); the board changes in its own change (SW-411, roadmap 13o)
- Date: 2026-12-11
- Amends: [ADR 0015](0015-circuit-board-module.md) and its grammar ([circuit-board.md](../circuit-board.md)): how a component and a pattern are drawn, and behaviour rules 1 and 3

## Context

[ADR 0017](0017-colour-roles-orange-is-a-state.md) took the layer colours and the pattern's orange off the circuit board, so shape has to say what each thing is. Today almost everything on the board is a rounded box told apart by its border colour. The owner asked for a motherboard whose components look like components, with a background that does not crowd the scene, and that a viewer understands without attention to detail.

The motherboard studio (SW-410, [spike](../spikes/2026-12-11-motherboard-studio/)) ran three rounds on the same stories: the Circuit Breaker, the Dead Letter Channel and, from round 2, the Idempotent Receiver.

## Options considered

1. **A: everything is a real electronic part**, the patterns included (a fuse-box breaker, a coil, a transformer). Dropped for the patterns: a filter drawn as a coil asks the viewer to know electronics.
2. **B: one chip for everything**, with the EIP icon engraved on it. Not chosen: the silhouette is always the same.
3. **C: the pattern is what happens to the trace**, with schematic marks for the components. Dropped for the components: it looks least like a board.
4. **A for the components, C for the patterns.** Chosen by the owner.

Two details were compared on the same scenes: the pattern on the surface of the chip or in a window cut in it, and a gate, a jumper or a door for what lets a message through. The owner chose the surface and the door.

## Decision

Option 4, in four rules.

1. **What exists is a part.** Caller: a plug. Application: a chip with pins. Queue: a memory stick with one cell per message. Dead letter queue: the same stick, latched. External system: a network port whose cable leaves the board. Store or counter: a small chip with cells. Wait: the board's clock battery.
2. **What happens is on the trace.** A pattern has no box and no colour of its own. It is the trace that lifts, branches or is closed by a door. The [piece sheet](../spikes/2026-12-11-motherboard-studio/piece-sheet.md) holds the ten parts and the eight patterns, with their states, sizes, parameters and what each must never be.
3. **The pattern is drawn on the surface of the application's chip,** with no inner frame or window. The chip stays neutral while a pattern is drawn on it: the state colour goes to the pattern or to the message (ADR 0017, rule 3).
4. **The background is a full board:** etched copper, capacitors and resistors, in one tone close to the board's, always away from the message's path, never in a state colour. The agent proposed it; the owner saw it beside the quiet one and has not commented on it, so approving this record is what confirms it.

Two behaviour rules of the board change:

- **Rule 1** (the packet travels only on traces): a trace drawn on the application's chip is a trace, so the packet is seen on it. It still never crosses the body of any other part, and is hidden while a part with no trace on it handles the call.
- **Rule 3** (lit traces stay lit): a trace beyond an open switch or a closed door goes back to idle, because a lit trace says the message can pass. Everywhere else it stays lit.

## Not decided here

- **The layer zones, their titles and the legend.** The studio's scenes draw none of them and the owner was not asked. The change shows the board with and without them, and the owner chooses from the renders.
- **The trace weights.** They stay `circuit.trace.*`. The studio drew them thicker; the change compares both at 390 px.
- **The five patterns not played as a story** (Correlation Identifier, Publish-Subscribe, Content-Based Router, Message Filter, Message Translator) are tiles; each is confirmed with its first scene.

## Consequences

- Until the change ships, the published board keeps its boxes, and [circuit-board.md](../circuit-board.md) describes what is published.
- The change is an OpenSpec change (SW-411, roadmap 13o). It depends on SW-409 (the colours and the sign piece). Both are breaking for `./motion`, so the owner may release them together.
- A part enters `src/brand/circuit/` only when a second video reuses it (ADR 0015); the sheet lists how many stories use each. A part used once is drawn by its scene, from the sheet.
- The words on the board still come from the article (ADR 0004). The sheet's stories shorten the numbers (two failures, one test call, three deliveries); a scene uses its article's.
- The EIP icons (`eip-icons.ts`) stay for covers and diagrams. They are not drawn on the board.
