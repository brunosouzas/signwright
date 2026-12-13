# ADR 0027: The board also holds the objects of a story, and a stamp's word is its sign

- Status: accepted by the owner, who accepted it with the proposal of `shared-board-objects` (SW-438, pull request #99)
- Date: 2026-12-13
- Amends: [ADR 0017](0017-colour-roles-orange-is-a-state.md) (rule 2: the sign of a state) and [ADR 0018](0018-motherboard-parts-and-patterns.md) (rule 1: what is drawn on the board)

## Context

ADR 0018 draws what exists as a part of a motherboard and what happens as a mechanism on the trace. It was written for integration patterns. The three videos of the article on spec-driven development tell another kind of story: someone asks, questions are written in a file, a change is reviewed and approved, and only then there is code. A plug or a memory stick would say something false about a request or a file. The scenes drew a speech bubble, a sheet, a folder, a screen, a lens and a stamp on the board's ground, with the board's traces, message and door, and the owner approved them.

They drew the approval as a green stamp that says GO, with no ✓. ADR 0017 asks for a sign beside the colour of every state, so that the state reads without colour. The proposals of the videos named the exception; no record of this repository does.

## Options considered

1. **Leave the objects to the scenes.** Each new story about people and documents copies them.
2. **Bring them in as parts.** A reader would meet a folder listed beside a queue, as if it were a component of a system.
3. **A family of its own, the objects of a story.** Chosen.

For the stamp: a ✓ beside the word, or the word alone. The word is larger than any sign and says more than ✓, and the videos are approved with the word alone.

## Decision

1. The board has parts, mechanisms and **objects of a story**: what people write, read and approve. An object never stands for a system, and a part never stands for a person or a document. Objects enter the module as parts do ([ADR 0024](0024-how-a-part-enters-the-board.md)).
2. Objects are neutral, as parts are. **A stamp takes the colour of the state it declares, and its word is its sign.** A stamp with no word is refused.

## Consequences

- A story about a process is told on the same ground as a pattern, with the same traces, door and status line.
- The sign of ADR 0017 stays required on every part, mechanism and message that takes a state's colour. The words of the status line take a tone as before.
- The GO stamp is the only stamp in the module. The NO-GO stamp of one video follows the same rule there.
