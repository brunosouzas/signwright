# ADR 0019: Three scroll behaviours, for the pages that earn them

- Status: proposed; accepted by the owner's approval of its pull request
- Date: 2026-12-12
- Builds on: [ADR 0018](0018-motherboard-parts-and-patterns.md) (the board's parts and stories)

## Context

The owner wants pages that explain with more than text: a drawing that stays while the page moves, and a main image that tells its story as the reader scrolls. The studio ([spike](../spikes/2026-12-12-scroll-stories/)) played three behaviours on two page sketches. The owner approved them and asked for a standard "not for everything, but for some pages where it makes sense".

## Decision

1. **Three behaviours, each with its place.**

   | Behaviour | Use it when | Do not use it when |
   |---|---|---|
   | **Pinned scene**: the drawing holds the window and the scroll plays its story | A page opens with one story of cause and effect; at most one per page | The page is a reference people come back to, or the story has fewer than four steps |
   | **Walking text**: the paragraphs pass and the drawing stays, showing the part being read | An article or wiki page explains a path | The paragraphs do not each point at a part of the drawing |
   | **Question index**: a list passes and the fixed picture swaps | Three to seven items of one kind, each with its picture | The items have to be compared side by side |

2. **The scroll is the reader's.** The page uses the browser's own scroll and `position: sticky`. It never changes the speed, never snaps, and the story runs back when the reader scrolls back.
3. **One story, several uses.** A scene is one list of parts and steps. The page, the still image and the video read the same list.
4. **Nobody is left out.**
   - Reduced motion: each step shows its end state.
   - No JavaScript: the final drawing and the whole text.
   - Phone: the pinned scene and the walking text stay, with a camera that follows the message; the index becomes a list with its pictures.
   - A pinned scene has a skip link and steps that can be clicked.
5. **No library.** One small script serves the three behaviours. A site that has no React does not gain it for this.

## Not decided here

- Where the script lives (this package or each site) and its interface: the design of the change that builds it.
- How many steps and how much scroll per step: the sketches use nine steps and 240 px each; the owner was asked about the pace and has not answered yet.
- Which pages get one. The tenavu site and the wiki's pattern pages are the candidates.

## Consequences

- The sketches are exploration and are not shipped.
- The rule of when to use each behaviour also goes to the `design` skills (`atelier`), once there is code to point at.
