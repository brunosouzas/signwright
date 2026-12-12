# Scroll stories

Three ways for a page to tell a story with a drawing while the reader scrolls ([ADR 0019](adr/0019-scroll-behaviours.md)). The page writes the story in HTML; `@brunosouzas/signwright/scroll` plays it and `@brunosouzas/signwright/scroll.css` lays it out. No React and no other library.

They are for the pages that earn them, not for every page.

| Behaviour | Use it when | Do not use it when |
|---|---|---|
| **Pinned scene** (`pinned`): the drawing holds the window and the scroll plays its story | A page opens with one story of cause and effect; at most one per page | The page is a reference people come back to, or the story has fewer than four steps |
| **Walking text** (`walk`): the paragraphs pass and the drawing stays, showing the part being read | An article or wiki page explains a path | The paragraphs do not each point at a part of the drawing |
| **Question index** (`index`): a list passes and the fixed picture swaps | Three to seven items of one kind, each with its picture | The items have to be compared side by side |

## Add them to a page

```ts
import "@brunosouzas/signwright/tokens.css";
import "@brunosouzas/signwright/scroll.css";
import { scrollStories } from "@brunosouzas/signwright/scroll";

scrollStories();
```

`scrollStories()` plays every story of the page and returns a function that stops them and puts the HTML back, for a site that changes page without loading a new one. Calling it again leaves a story that is already taken alone.

What the page does itself:

- **Loads the script early**, in a `<script type="module">`. A pinned scene is about four times as high when it plays; what is read below it keeps its place, but a reader already inside it sees it change.
- **Loads IBM Plex**, when the drawing has words.
- **Describes each drawing**: `role="img"` and an `aria-label` that tells the whole story.
- **Writes the skip link** of a pinned scene in its own language.
- **Lets the stage stick.** No element around a story has `overflow: hidden`, `auto` or `scroll`: inside one the drawing does not stay, and nothing warns you.
- **Keeps a fixed header out of the way.** The drawing sticks at the top of the window, so a header that stays there covers it.
- **Leaves some page after a walking text**, at least 45% of the window's height, or its last step cannot end.
- **Takes every word from an approved source** ([ADR 0004](adr/0004-scenes-illustrate-published-articles.md)).

## The drawing

One inline `svg` with a `viewBox`, 16:9, inside a `.ds-scroll-scene`: the [board](circuit-board.md) of `./motion` rendered on the server, the illustration pieces, or a drawing of the page's own. Its elements name their steps, counted from 1.

| Attribute | On | What it does |
|---|---|---|
| `data-from="3"` | any SVG element | shown from step 3; an element without it is always there |
| `data-to="5"` | the same | hidden after step 5. Without it the element stays to the end |
| `data-draw` | a `path`, or a group of them, with `data-from` | drawn from its first point as that step plays, then whole |
| `data-along="M 100 50 H 300"` | an element with `data-from` and `data-to`, drawn around 0,0 and with no `transform` | travels that path in its first step and waits at the end until its last |
| `data-look="470"` | the step's words (the `li`, or the walking paragraph) | the x a phone looks at in a step where nothing travels |

- **The final drawing is what has no `data-to`.** It is what a reader sees without JavaScript, so check it: cover the rest and read it alone.
- **A part that changes is drawn once for each state**, each copy with its steps. It changes when its step begins, so the message arrives in one step and the part changes in the next, as in a video.
- A message travels in the first 72% of a step; the rest is time to read.

With the board's parts, in React on the server:

```tsx
<g data-from="1" data-draw=""><Trace points={ENTRY} role="flow" progress={1} idle={false} /></g>
<g data-from="1" data-to="1" data-along="M 182 176 H 470"><Message x={0} y={0} /></g>
```

`BoardShell` fills its parent, so it goes directly inside the `.ds-scroll-scene`.

## Pinned scene

One `li` per step. Each takes 360 px of scroll, the calm pace the owner chose: the token `scroll.step`. Nine steps were tried. The script adds one button per step.

```html
<section data-scroll="pinned">
  <a class="ds-scroll-skip" href="#after">Skip the animation</a>
  <div class="ds-scroll-stage">
    <div class="ds-scroll-scene" role="img" aria-label="A message goes from the caller to the system, which fails.">
      <svg viewBox="0 0 960 540">
        <path d="M 160 236 H 780" stroke="#3B3834" stroke-width="4" />
        <path data-from="1" data-draw d="M 160 236 H 780" stroke="#F1EEE8" stroke-width="7" />
        <circle data-from="1" data-to="1" data-along="M 160 236 H 780" r="16" fill="#FFFFFF" />
        <rect data-from="1" data-to="1" x="782" y="188" width="108" height="96" rx="10" fill="#1D1C1A" />
        <rect data-from="2" x="782" y="188" width="108" height="96" rx="10" fill="#E04848" />
      </svg>
    </div>
    <ol class="ds-scroll-steps">
      <li>The caller sends a message.</li>
      <li data-look="836">The system fails.</li>
    </ol>
  </div>
</section>
```

## Walking text

Each block inside `.ds-scroll-text` owns the next `data-steps` steps, spread over its height; every block has at least one.

```html
<div data-scroll="walk">
  <div class="ds-scroll-scene" role="img" aria-label="A message waits in the queue and then leaves.">
    <svg viewBox="0 0 960 540">
      <circle data-from="1" data-to="1" cx="180" cy="176" r="16" fill="#FFFFFF" />
      <circle data-from="2" data-to="3" data-along="M 180 176 H 400 V 420" r="16" fill="#FFFFFF" />
      <circle data-from="4" cx="400" cy="420" r="16" fill="#FF8A3D" />
    </svg>
  </div>
  <div class="ds-scroll-text">
    <section data-steps="1" data-look="180"><h3>It waits</h3><p>The message is in the queue.</p></section>
    <section data-steps="3"><h3>It leaves</h3><p>The broker moves it, and it stays there.</p></section>
  </div>
</div>
```

## Question index

Each `li` has a block of text and then a `figure`, with any picture.

```html
<ul data-scroll="index">
  <li><div><h3>What happened?</h3><p>One event per record.</p></div><figure><img src="log.svg" alt="One line of JSON." /></figure></li>
  <li><div><h3>What does the client get?</h3><p>One answer in one format.</p></div><figure><img src="error.svg" alt="504 Upstream timeout." /></figure></li>
</ul>
```

## What the reader gets

- **The scroll is theirs.** The page never changes its speed and never snaps, and the story runs back when they scroll back.
- **On a phone** (760 px wide or narrower) the drawing comes closer and follows the message.
- **With no room** the story is an ordinary block: the final drawing and every step in text. That is a window 520 px high or lower for a pinned scene and a walking text, a page 1000 px wide or narrower and at least as wide as high for a walking text, and 1000 px or narrower for an index. A phone turned in the middle of a story stays at that story, which starts again when it is turned back.
- **With reduced motion** each step shows its end at once.
- **A screen reader** reads the words of every step.

## When a story does not play

A story with a mistake stays an ordinary block and the console says why; the others play. `step "4" is not inside 1 to 3` means an element names a step the story does not have. `scroll.css or tokens.css is missing` means the box has no distance to scroll. A story inside a closed section starts at the first scroll after it opens.
