# Proposal: scroll-behaviours (SW-414, roadmap 13p)

## Why

[ADR 0019](../../../docs/adr/0019-scroll-behaviours.md) chose three behaviours for the pages that explain with a drawing: a
pinned scene, text that walks past a drawing, and a question index. Two pages are candidates, in two repositories (the
tenavu site and the wiki of brunosouzas.com), so the code has to be in one place. It is the last part of 0.24.0.

## What Changes

- **`./scroll`**, one function, `scrollStories()`, that finds the stories in the page's HTML and plays them. It returns
  the function that puts the page back as it was. No React, no dependency.
- **`./scroll.css`**, the layout of the three behaviours. It reads the tokens, so a page loads `tokens.css` too.
- **The page writes the story in HTML.** The drawing is an inline SVG whose parts name their steps (`data-from`, `data-to`);
  a trace can be drawn as the step plays (`data-draw`) and a message can travel (`data-along`). Any 16:9 SVG serves: the
  board's parts rendered on the server, the illustration pieces, or a drawing of the page's own. This markup is the one list of
  parts and steps of ADR 0019, rule 3: the page and its still image read it.
- **The calm pace**, 360 px of scroll per step of a pinned scene (the owner's choice, 2026-12-12), as the token `scroll.step`.
- **One still layout** for whoever cannot play it: no JavaScript, a window too low, the index on a narrow page.
- **The reader keeps their place.** A pinned story is about four times as high when it plays; when that happens above the window, the page
  scrolls by the difference. A phone turned in the middle of a story stays at that story.
- A development dependency, `jsdom`, so the tests can read a page. Nothing of it reaches the package.

A trial of the three, with the board's parts: [calm scroll](../../../docs/spikes/2026-12-12-calm-scroll/).

## Capabilities

### New Capabilities

- `scroll-stories`: what a page writes, and what the scroll does with it.

### Modified Capabilities

- `npm-package`: two more subpaths.
- `design-tokens`: the group `scroll`, with `scroll.step`.

## Out of scope

- **The steps of a flow diagram.** ADR 0020 (rule 7) and roadmap row 13q said they come with this card. They light a box
  instead of showing a part, in two drawings (wide and standing), and no page asks for them yet. They can come later and break
  nothing, but the owner wanted everything in one release, and later means another one after 0.24.0. *Question for the owner at G1;
  recommended: later, with the first page that wants one.* If the owner agrees, ADR 0020 and row 13q will say so.
- Any page: the sites adopt it after the release (SW-405 for brunosouzas.com).
- A story here: no scene enters this repository (ADR 0012). The trial is exploration.
- A helper that writes the markup from a list of steps, and a video that reads the same list (ADR 0019, "Not decided here"): no second story has asked for it.
- A light board: `./motion` stays dark only (ADR 0018).
- Moving a part smoothly between two states. A part changes when its step begins, as in a video.
- The rule of when to use each behaviour in the `design` skills (atelier): after the release.

## Implicit requirements

- **Errors and invalid input:** a story whose markup cannot play stays still, one console error says why, and the others play ("Story that cannot play").
- **Limits:** nine steps were tried; the module sets no maximum. A window 520 px high or lower gets the still layout ("Window with no room").
- **Repetition and idempotency:** a second call leaves a box the first one took alone; stopping puts the markup back ("Stories of a page").
- **Concurrency:** one animation frame for all the stories of a call, and one more per camera; nothing else runs at the same time.
- **A script that arrives late:** what is being read below a story does not move ("Reader's place"). A reader already inside the still story sees it turn into the pinned one, some steps in; the page loads the script early to avoid it.
- **Security:** it reads attributes, writes no HTML from text and makes no request.
- **Logs and observability:** the console error above; nothing else.

## Documentation

- New `docs/scroll-stories.md`: the markup, when to use each behaviour, what the page still has to do.
- [ADR 0019](../../../docs/adr/0019-scroll-behaviours.md): the pace and what this change settles of "Not decided here"; [ADR 0020](../../../docs/adr/0020-flow-diagrams-from-lanes-and-links.md): its steps wait for a page, if the owner agrees.
- `README.md` (the two subpaths, 0.24.0), `docs/architecture.md`, `docs/roadmap.md` (13o, 13p, 13q), `AGENTS.md` (layout), `docs/circuit-board.md` (a link).
- After the merge: the vault notes of the project.
