# ADR 0019: Three scroll behaviours, for the pages that earn them

- Status: accepted (2026-12-12, by the owner's approval of its pull request, #83); built by SW-414 (0.24.0), which settled the open points (see [Settled when it was built](#settled-when-it-was-built))
- Date: 2026-12-12
- Builds on: [ADR 0018](0018-motherboard-parts-and-patterns.md) (the board's parts and stories)
- Amends: ADR 0018 and behaviour rule 4 of [circuit-board.md](../circuit-board.md), for a page on a phone only: there the camera may follow the message across the board. A video keeps the rule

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
3. **One story, several uses.** A scene is one list of parts and steps, and the page and the still image read it. The video reading the same list is the aim, not yet possible (see below).
4. **Nobody is left out.**
   - Reduced motion: each step shows its end state.
   - No JavaScript: the final drawing and the whole text; in the index, each item with its own picture.
   - Screen reader: every step's words are in the page, not only the current one's, and the drawing has a description.
   - Phone: the pinned scene and the walking text stay, with a camera that follows the message; the index becomes a list with its pictures. A window too low for the drawing and its words gets the layout without JavaScript.
   - A pinned scene has a skip link and steps that can be clicked.
5. **No library.** One small script serves the three behaviours. A site that has no React does not gain it for this.

### Who decided what

The owner chose the three behaviours, as a standard for some pages. The rest is the agent's proposal, and approving this record confirms it: when to use each one and when not, its numbers included, and rules 2 to 5.

## Not decided here

- Where the script lives (this package or each site) and its interface: the design of the change that builds it.
- Where a scene's list lives, and how a video reads it: today a video's story is written on the `Builder` timeline in `brunosouzas-videos` (ADR 0015).
- How the board reaches a page: the published module is React and dark only (ADR 0016, ADR 0018), while a page gets static SVG and the wiki sketch uses a light board.
- How many steps and how much scroll per step: the sketches use nine steps and 240 px each; the owner was asked about the pace and has not answered yet.
- Which pages get one. The tenavu site and the wiki's pattern pages are the candidates.

## Settled when it was built

SW-414, change `scroll-behaviours`, 2026-12-12. [Scroll stories](../scroll-stories.md) is the guide.

- **The pace.** 360 px of scroll per step: the owner chose the calm one. It is the token `scroll.step`, tried with nine steps.
- **Where the script lives.** In this package, as `./scroll` and `./scroll.css`: one function, no React and no other library.
- **Where a scene's list lives.** In the page's HTML: each part of the drawing names the steps it is in, and the words are the page's own text. What says no last step is the final drawing, so the still image needs no second list. A video still has its own timeline.
- **How the board reaches a page.** Rendered on the server from `./motion`, so the page has no React in the browser. It stays dark.
- **A window with no room** (rule 4) has limits, in the guide. A phone turned in the middle of a story stays at that story, which starts again when it is turned back.
- **The steps of a flow diagram** ([ADR 0020](0020-flow-diagrams-from-lanes-and-links.md), rule 7) wait for the first page that wants them, agreed with the owner.

## Consequences

- The sketches are exploration and are not shipped.
- The rule of when to use each behaviour also goes to the `design` skills (`atelier`), once there is code to point at.
