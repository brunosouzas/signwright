## Purpose

What a page writes so that its scroll tells a story (a pinned scene, text that walks past a drawing, a question index), what the script does with it, and what a reader gets when the story cannot play.

## ADDED Requirements

### Requirement: Stories of a page
`scrollStories(root = document)` SHALL play every element under `root` with `data-scroll` `pinned`, `walk` or `index`, mark it `data-live` while it plays, and return a function that stops them and puts their markup back. An element already live is left alone.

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
- **WHEN** it is called a second time on the same page
- **THEN** each pinned story still has one row of step buttons

### Requirement: Steps of a drawing
In a story's `.ds-scroll-scene`, an SVG element with `data-from` SHALL be shown from that step, through `data-to` or, without it, the last step, and hidden at any other. Steps count from 1.

#### Scenario: A part that changes
- **WHEN** a part has `data-from="1" data-to="2"` and its next state has `data-from="3"`, and the story is at step 2, then at step 3
- **THEN** only the first is shown at step 2 and only the second at step 3

### Requirement: Trace drawn by the scroll
Each `path` inside an element with `data-draw` SHALL be revealed from its first point as the step `data-from` plays, and be whole from the end of that movement on.

#### Scenario: Half drawn
- **WHEN** the path measures 200 and the movement of its step is half done
- **THEN** its first 100 are drawn

#### Scenario: Drawn
- **WHEN** the movement is over, or a later step plays
- **THEN** the path has no dash

### Requirement: Message that travels
An element with `data-along` (the `d` of a path) SHALL be placed along that path as its step plays: at the start when the step begins, at the end when 72% of it is done, and there until the step ends.

#### Scenario: On the way and arrived
- **WHEN** the path goes from x 100 to x 300 and 36%, then 90%, of the step is done
- **THEN** the element is at x 200, then at x 300

### Requirement: Pinned scene
In a `pinned` story the items of `.ds-scroll-steps` are the steps. Its `.ds-scroll-stage` SHALL stay in the window while the page scrolls `scroll.step` px per step, the same distance for each, show the words of the current step only, and leave with the page after the last one. Scrolling back SHALL play it back.

#### Scenario: The distance of nine steps
- **WHEN** a story with nine steps is played
- **THEN** the box is the height of the window plus nine times `--ds-scroll-step`

#### Scenario: Forward and back
- **WHEN** the page is scrolled 3.5 steps into the story, then back to 1.5
- **THEN** the item with `data-current` is the fourth, then the second

#### Scenario: Before and after the story
- **WHEN** the page is above the box, then below it
- **THEN** the current step is the first, with nothing moved, then the last, complete

### Requirement: Steps the reader can choose
A live pinned story SHALL show one button per step, named by the words of that step; the current one has `aria-current="step"` and fills as the step plays. Pressing one scrolls the page to that step with its movement done. The page's `.ds-scroll-skip` link is shown on focus, and only while the story is live.

#### Scenario: Pressing a step
- **WHEN** the button of step 5 is pressed
- **THEN** the page scrolls to 80% of step 5

#### Scenario: Named by its words
- **WHEN** the third step says "Ele não responde a tempo."
- **THEN** the third button has that accessible name

### Requirement: Walking text
In a `walk` story each element with `data-steps="n"` SHALL own the next `n` steps, spread over its height. The current one is the last whose top has passed the reading line, 55% down the window or, at 1000 px wide or narrower, 55% down the space under the drawing.

#### Scenario: A paragraph with three steps
- **WHEN** the first paragraph owns three steps and half of its height has passed the line
- **THEN** the drawing is at step 2 and that paragraph has `data-current`

#### Scenario: The next paragraph
- **WHEN** the top of the second paragraph passes the line
- **THEN** the drawing is at step 4

#### Scenario: A paragraph without a whole number
- **WHEN** a paragraph has `data-steps="0"` or `data-steps="x"`
- **THEN** the story cannot play

### Requirement: Question index
In an `index` story, a list, the current item SHALL be the last whose first child's top has passed the middle of the window, or the first item, and only its `figure` is shown.

#### Scenario: The second question
- **WHEN** the top of the second question passes the middle of the window
- **THEN** only the second item has `data-current`

#### Scenario: Before the list
- **WHEN** no question has reached the middle
- **THEN** the first item has `data-current`

### Requirement: Still page
Without the script a story SHALL be an ordinary block: the final drawing (no element with `data-to`), every step or paragraph as text, each question with its own picture, and neither step buttons nor skip link.

#### Scenario: The style without the script
- **WHEN** a page with the stylesheet and no script is read
- **THEN** the elements with `data-to`, the skip link and any step buttons have `display: none`, and every step is shown

### Requirement: Window with no room
A story SHALL go back to the still page, and play again when there is room, in these windows: 520 px high or lower, for `pinned` and `walk`; 1000 px wide or narrower and at least as wide as high, for `walk`; 1000 px wide or narrower, for `index`.

#### Scenario: A phone turned on its side
- **WHEN** a 390 x 844 window with a live pinned story becomes 844 x 390, then 390 x 844 again
- **THEN** the story loses `data-live` and its markup is the still one, then it is live again

#### Scenario: At the limits
- **WHEN** the window is 1280 x 520, then 1280 x 521
- **THEN** the pinned story is still, then live

### Requirement: Camera on a phone
In a window 760 px wide or narrower the drawing SHALL show 7/12 of its width at its whole height, centred on the message that travels or, in a step without one, on the x in `data-look` of the step's words, and never past the drawing's edges. With neither, the camera stays where it was.

#### Scenario: Following the message
- **WHEN** a 960 x 540 drawing is played at 390 px wide and the message rests at x 480
- **THEN** the camera comes to rest at the `viewBox` `200 0 560 540`

#### Scenario: At the edge
- **WHEN** the step has `data-look="900"`
- **THEN** it comes to rest at `400 0 560 540`

#### Scenario: Wider than a phone
- **WHEN** the window becomes 1280 px wide
- **THEN** the `viewBox` is the one the page wrote

### Requirement: Reduced motion
When the reader asks for reduced motion each step SHALL show its end at once: traces whole, the message at the end of its way, the camera in place, no transition and no smooth scroll. The page still goes step by step.

#### Scenario: A step begins
- **WHEN** reduced motion is on and 1% of the step is done
- **THEN** the message is at the end of its path and the trace has no dash

### Requirement: Story that cannot play
A story SHALL stay still, with one console error that names the element and the reason, when its scene or its steps are missing, a `data-from` or `data-to` is not a whole number inside the story's steps or ends before it begins, its `data-scroll` is unknown, or a pinned box has no distance to scroll (the stylesheet or the tokens are not loaded). The other stories play.

#### Scenario: A step past the end
- **WHEN** a story with three steps has a part with `data-from="4"`, and another story follows it
- **THEN** the first has no `data-live`, one error names it and says 4 is not inside 1 to 3, and the second is live

#### Scenario: No stylesheet
- **WHEN** a pinned box is no higher than its stage
- **THEN** it is still, and the error says that `scroll.css` or `tokens.css` is missing

### Requirement: The reader's own scroll
The module SHALL only read the page's scroll: it listens to no wheel, touch or key event, cancels none, and the stylesheet sets no snap. It scrolls the page only when the reader presses a step. It imports nothing and touches the page only when called.

#### Scenario: Nothing held back
- **WHEN** the sources of the module and the stylesheet are read
- **THEN** they have no `wheel`, `touch`, `keydown`, `preventDefault`, `scroll-snap` or `import`
