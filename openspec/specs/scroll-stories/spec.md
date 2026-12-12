# scroll-stories Specification

## Purpose
What a page writes so that its scroll tells a story (a pinned scene, text that walks past a drawing, a question index), what the script does with it, and what a reader gets when the story cannot play.

## Requirements

### Requirement: Stories of a page
`scrollStories()` SHALL take every element of the page with `data-scroll` `pinned`, `walk` or `index`, mark it `data-live` while it plays, and return a function that stops them and puts their markup back. An element an earlier call took and has not stopped is left alone, live or still.

#### Scenario: Three stories
- **WHEN** a page with one story of each kind is played in a 1280 x 800 window
- **THEN** the three have `data-live`

#### Scenario: A page with no story
- **WHEN** it is called on a page with no `data-scroll`
- **THEN** nothing changes and it returns a function that can be called

#### Scenario: Stopped
- **WHEN** the page is scrolled to the middle of each story and the returned function is called
- **THEN** the HTML of each story equals the one it had before, and a later scroll changes nothing

#### Scenario: Called twice
- **WHEN** it is called twice in a window of 844 x 390, which then becomes 390 x 844
- **THEN** the pinned story has one row of step buttons

#### Scenario: Played again
- **WHEN** it is called, stopped and called again
- **THEN** the stories are live

### Requirement: Markup of a drawing
A story's drawing SHALL be one inline `svg` with a `viewBox`, 16:9, inside a `.ds-scroll-scene` that has `role="img"` and an `aria-label`. An element of the SVG names its steps, counted from 1: `data-from`, the first, and `data-to`, the last, absent when it stays to the end. An element with `data-along` has both, is drawn around 0,0 with no `transform`, and its path is in the units of its parent.

#### Scenario: The board as a drawing
- **WHEN** a `BoardShell` of `./motion` rendered to static markup is the content of a `.ds-scroll-scene`
- **THEN** the story plays it

### Requirement: Markup of the stories
A `pinned` box SHALL hold an optional `.ds-scroll-skip` link and a `.ds-scroll-stage` with the scene and an `ol.ds-scroll-steps`, one `li` per step. A `walk` box holds the scene and a `.ds-scroll-text` whose children have `data-steps`, the number of steps of each. An `index` box is a list, each `li` a block of text and then a `figure` with any picture. An `li` or a paragraph may have `data-look`, an x of the drawing.

#### Scenario: The example of each behaviour
- **WHEN** the three examples of `docs/scroll-stories.md` are played
- **THEN** the three are live and no error is written

### Requirement: Steps of a drawing
An SVG element with `data-from` SHALL be shown from that step through `data-to` or, without it, the last step, and hidden at any other.

#### Scenario: A part that changes
- **WHEN** a part has `data-from="1" data-to="2"` and its next state has `data-from="3"`, and the story is at step 2, then at step 3, then at step 2
- **THEN** only the first is shown at step 2 and only the second at step 3

### Requirement: Trace drawn by the scroll
An element with `data-draw`, when it is a `path`, or else each `path` inside it, SHALL be revealed from its first point as the step `data-from` plays, and be whole from the end of the step's movement on.

#### Scenario: Half drawn
- **WHEN** the path measures 200 and the movement of its step is half done
- **THEN** its first 100 are drawn

#### Scenario: Drawn
- **WHEN** the movement is over, or a later step plays
- **THEN** the path has no dash

### Requirement: Message that travels
An element with `data-along`, the `d` of a path, SHALL travel that path in the step `data-from`: at its start when the step begins, at its end when 72% of the step is done, and there through `data-to`.

#### Scenario: On the way and arrived
- **WHEN** the path goes from x 100 to x 300 and 36%, then 90%, of the step is done
- **THEN** the element is at x 200, then at x 300

#### Scenario: Waiting in the next step
- **WHEN** it has `data-from="1" data-to="2"` and step 2 plays
- **THEN** it is at x 300

### Requirement: Pinned scene
In a `pinned` story the `.ds-scroll-stage` SHALL stay in the window while the page scrolls `scroll.step` px per step, the same distance for each, and leave with the page after the last one. Scrolling back plays it back. While the box is still below the window the story is at the beginning of step 1; once it is above the window, at the end of the last.

#### Scenario: The distance of nine steps
- **WHEN** a story with nine steps is live
- **THEN** its `--steps` is 9 and the stylesheet makes a live box `100svh` plus `--steps` times `--ds-scroll-step` high

#### Scenario: Forward and back
- **WHEN** the page is scrolled 3.5 steps into the story, then back to 1.5
- **THEN** the item with `data-current` is the fourth, then the second

#### Scenario: Before and after the story
- **WHEN** the whole box is below the window, then above it
- **THEN** the current step is the first, with the message at the start, then the last, with its movement done

### Requirement: Words for every reader
A live pinned story SHALL show the words of the current step only, and an index the current `figure` only, by their opacity, and only that one takes a click: the words of every step and the description of every drawing stay in what a screen reader reads.

#### Scenario: Words not on screen
- **WHEN** a pinned story and an index play
- **THEN** no step, question or `figure` has `display: none`, `visibility: hidden`, `hidden` or `aria-hidden`, from the script or the stylesheet

### Requirement: Steps the reader can choose
A live pinned story SHALL show one button per step, named by the words of that step; the current one has `aria-current="step"` and fills as the step plays. Pressing one scrolls the page to that step with its movement done. The `.ds-scroll-skip` link is shown when it has the focus, and only while the story is live.

#### Scenario: Pressing a step
- **WHEN** the button of step 5 is pressed
- **THEN** the page scrolls to 80% of step 5

#### Scenario: Named by its words
- **WHEN** the third step says "Ele não responde a tempo."
- **THEN** the third button has that accessible name

### Requirement: Walking text
In a `walk` story each paragraph block SHALL own the next `data-steps` steps, spread over its height. The current one is the last whose top has passed the reading line: 55% down the window or, at 1000 px wide or narrower, 55% down the space under the drawing. Before the first has passed, the story is at the beginning of step 1; when the last has gone by, at the end of the last.

#### Scenario: A paragraph with three steps
- **WHEN** the first block owns three steps and half of its height has passed the line
- **THEN** the drawing is at step 2 and that block has `data-current`

#### Scenario: The next paragraph
- **WHEN** the top of the second block passes the line
- **THEN** the drawing is at step 4

#### Scenario: Before and after the text
- **WHEN** the first block has not reached the line, then the last is above the window
- **THEN** the message of step 1 is at its start, then the last step has its movement done

### Requirement: Question index
In an `index` story the current item SHALL be the last whose text's top has passed the middle of the window, or the first item when none has.

#### Scenario: The second question
- **WHEN** the top of the second question passes the middle of the window
- **THEN** only the second item has `data-current`

#### Scenario: Before the list
- **WHEN** no question has reached the middle
- **THEN** the first item has `data-current`

### Requirement: Still page
A story that is not live SHALL be an ordinary block: the final drawing (no element with `data-to`), every step or paragraph as text, each question with its own picture, no step button and no skip link.

#### Scenario: The style without the script
- **WHEN** a page with the stylesheet and no script is read
- **THEN** the elements with `data-to` and the skip link have `display: none`, and every step is shown

### Requirement: Window with no room
A story SHALL be still, and play again when there is room, in these windows: 520 px high or lower, for `pinned` and `walk`; 1000 px wide or narrower and at least as wide as high, for `walk`; 1000 px wide or narrower, for `index`. A box that is not shown, as in a closed section, is also still until the first scroll or resize after it is shown, and the page does not scroll for it.

#### Scenario: A phone turned on its side
- **WHEN** a 390 x 844 window with a live pinned story becomes 844 x 390, then 390 x 844 again
- **THEN** the story loses `data-live` and its HTML is the one the page wrote, then it is live again

#### Scenario: At the limits
- **WHEN** the window is 1280 x 520, then 1280 x 521
- **THEN** the pinned story is still, then live

### Requirement: Reader's place
When a story the reader has passed (its end is above the middle of the window, and more of it is above the window than in it) changes between still and live, the page SHALL scroll at once by the difference of its height, so what is being read does not move. When any other live story whose top has left the window goes still, the page scrolls at once to that top. Any other change moves nothing.

#### Scenario: The script arrives late
- **WHEN** the reader is below a pinned story 970 px high, at scroll 2000, and it becomes live and 4040 px high
- **THEN** the page is at scroll 5070

#### Scenario: The end of the story still in the window
- **WHEN** that story's end is 90 px below the window's top, and it becomes live
- **THEN** its end is still 90 px below the window's top

#### Scenario: A short story at the top of the page
- **WHEN** a page in a 390 x 844 window opens with a pinned story of 4 steps, 369 px high when still, and it becomes live
- **THEN** the page does not scroll and the story is at step 1

#### Scenario: A drawing that grows on a phone
- **WHEN** the reader is below a walking text in a 390 x 844 window, and it becomes live with a taller drawing
- **THEN** the text being read does not move

#### Scenario: Turned in the middle of a story
- **WHEN** the reader is at step 5 of a pinned story in a 390 x 844 window, which becomes 844 x 390, then 390 x 844 again
- **THEN** the still story's top is at the window's top, and then the story is live at step 1, in the window, whether the still story is 970 or 369 px high

#### Scenario: A story still to come
- **WHEN** the same story is below the window
- **THEN** the page does not scroll

### Requirement: Camera on a phone
In a window 760 px wide or narrower the drawing SHALL show 7/12 of its width at its whole height, centred on the step's target and never past the drawing's edges. The target is the x of the message that travels in the step, the last in the drawing when several; without one, the `data-look` of the step's words; without it, where the nearest earlier step ended; without any, the drawing's centre.

#### Scenario: Following the message
- **WHEN** a 960 x 540 drawing is played at 390 px wide and the message rests at x 480
- **THEN** the camera comes to rest at the `viewBox` `200 0 560 540`

#### Scenario: At the edge
- **WHEN** the step has `data-look="900"`
- **THEN** it comes to rest at `400 0 560 540`

#### Scenario: A step with no target
- **WHEN** step 2 ends with the message at x 752 and step 3 has neither a message nor `data-look`
- **THEN** the camera rests at `400 0 560 540` in step 3, reached from step 2 or back from step 4

#### Scenario: Wider than a phone
- **WHEN** the window becomes 1280 px wide
- **THEN** the `viewBox` is the one the page wrote

### Requirement: Reduced motion
When the reader asks for reduced motion each step SHALL show its end at once, the first one included while the story is still below: traces whole, the message at the end of its way, the camera in place, no transition and no smooth scroll. The page still goes step by step.

#### Scenario: A step begins
- **WHEN** reduced motion is on and 1% of the step is done
- **THEN** the message is at the end of its path and the trace has no dash

### Requirement: Story that cannot play
A story SHALL stay still, with one console error that names the element and the reason, while the others play, for: an unknown `data-scroll`; no scene, steps, `svg` or `viewBox`; an index item with no `figure`; a step that is not a whole number inside the story's or ends before it begins; `data-to`, `data-draw` or `data-along` with no `data-from`; `data-along` with no `data-to` or no length; a `data-look` that is not a number.

#### Scenario: A step past the end
- **WHEN** a story with three steps has a part with `data-from="4"`, and another story follows it
- **THEN** the first has no `data-live`, one error names it and says 4 is not inside 1 to 3, and the second is live

#### Scenario: Markup that is not a story
- **WHEN** a page has one story per case named above, and one with `data-steps="0"`
- **THEN** each is still and has its own error

### Requirement: Stylesheet not loaded
When a pinned box has a height and, once live, no distance to scroll, the story SHALL go back to still, with one console error that says `scroll.css` or `tokens.css` is missing.

#### Scenario: No stylesheet
- **WHEN** a live pinned box is no higher than its stage
- **THEN** it has no `data-live` and that error is written

### Requirement: The reader's own scroll
The module SHALL only read the page's scroll: it listens to no wheel, touch or key event, cancels none, and the stylesheet sets no snap. It scrolls the page only when the reader presses a step or a story changes ("Reader's place"). It imports no package and touches the page only when called.

#### Scenario: Nothing held back
- **WHEN** the sources of the module and the stylesheet are read
- **THEN** they have no `wheel`, `touch`, `keydown`, `preventDefault`, `scroll-snap` or `@import`, and every module they import is a relative path
