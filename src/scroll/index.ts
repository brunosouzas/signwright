// The scroll behaviours of ADR 0019, published as `@brunosouzas/signwright/scroll`:
// a pinned scene, text that walks past a drawing, and a question index. The page
// writes each story in HTML (docs/scroll-stories.md) and loads `scroll.css`; the
// script takes a story when the window has room for it and gives it back as it was
// when it has not, so a story that cannot play is an ordinary block of the page.
// It only reads the browser's own scroll, and does nothing until it is called.
import { clamp, keep, readDrawing } from "./drawing.ts";
import { NO_ROOM, REDUCED, STACKED } from "./media.ts";

/** Where a pressed step takes the reader: its movement is done, its words are still there. */
const PRESSED = 0.8;
/** The reading line of the walking text, and the one of the index, down the window. */
const LINE = { walk: 0.55, index: 0.5 } as const;
/** The end of a story is the end of its last step, not the start of one more. */
const END = 0.9999;

type Kind = keyof typeof NO_ROOM;
type Story = {
  box: HTMLElement;
  noRoom: MediaQueryList;
  live: boolean;
  /** Prepare the box to play; throws when it cannot. */
  begin(): void;
  /** Show the moment the scroll is at. */
  play(): void;
  /** Put the box back as the page wrote it. */
  end(): void;
};

/** The boxes an earlier call has and did not stop. */
const taken = new WeakSet<Element>();

const top = (element: Element) => element.getBoundingClientRect().top;
const children = (element: Element, selector: string) => [...element.children].filter((child): child is HTMLElement => child.matches(selector));

function one(parent: Element, selector: string): HTMLElement {
  const [found] = children(parent, selector);
  if (!found) throw new Error(`no ${selector} directly inside ${parent.className || "the story"}`);
  return found;
}

function lookOf(node: HTMLElement): number | undefined {
  const text = node.dataset.look;
  if (text === undefined) return undefined;
  const value = text.trim() === "" ? Number.NaN : Number(text);
  if (!Number.isFinite(value)) throw new RangeError(`data-look must be a number, found ${JSON.stringify(text)}`);
  return value;
}

/** Mark the one being read. */
const mark = (nodes: readonly HTMLElement[], current: HTMLElement) => {
  for (const node of nodes) node.toggleAttribute("data-current", node === current);
};

/** The last whose top has passed `line`, or the first. */
const reached = <T>(all: readonly T[], topOf: (item: T) => number, line: number): T => all.filter((item) => topOf(item) <= line).at(-1) ?? all[0]!;

type Played = Pick<Story, "begin" | "play" | "end">;

/** The box is the timeline: the stage stays in the window while the page scrolls past. */
function pinned(box: HTMLElement): Played {
  const stage = one(box, ".ds-scroll-stage");
  const steps = children(one(stage, ".ds-scroll-steps"), "li");
  if (steps.length === 0) throw new Error(".ds-scroll-steps has no li");
  const drawing = readDrawing(one(stage, ".ds-scroll-scene"), steps.map(lookOf));
  const restore = keep(box, "style");
  const travel = () => box.offsetHeight - stage.offsetHeight;

  const ticks = document.createElement("div");
  ticks.className = "ds-scroll-ticks";
  const buttons = steps.map((step, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", (step.textContent ?? "").trim().replace(/\s+/g, " "));
    button.append(document.createElement("i"));
    button.addEventListener("click", () => {
      const to = scrollY + top(box) + (travel() * (i + PRESSED)) / steps.length;
      scrollTo({ top: to, behavior: matchMedia(REDUCED).matches ? "instant" : "smooth" });
    });
    return button;
  });
  ticks.append(...buttons);

  return {
    begin() {
      stage.append(ticks);
      box.style.setProperty("--steps", String(steps.length));
      if (travel() <= 0) throw new Error("the box has no distance to scroll: scroll.css or tokens.css is missing");
    },
    play() {
      const at = clamp((top(stage) - top(box)) / travel(), 0, END) * steps.length;
      const i = Math.floor(at);
      drawing.paint(i + 1, at - i);
      mark(steps, steps[i]!);
      for (const [j, button] of buttons.entries()) {
        button.style.setProperty("--done", String(j < i ? 1 : j > i ? 0 : Number((at - i).toFixed(3))));
        if (j === i) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      }
    },
    end() {
      ticks.remove();
      restore();
      drawing.clear();
    },
  };
}

/** The paragraphs pass and the drawing stays: each owns the next `data-steps` steps. */
function walk(box: HTMLElement): Played {
  const scene = one(box, ".ds-scroll-scene");
  const looks: (number | undefined)[] = [];
  const blocks = children(one(box, ".ds-scroll-text"), "*").map((node) => {
    const count = Number(node.dataset.steps);
    if (!Number.isInteger(count) || count < 1) throw new RangeError(`data-steps must be a whole number from 1, found ${JSON.stringify(node.dataset.steps ?? null)}`);
    const first = looks.length + 1;
    for (let i = 0; i < count; i++) looks.push(lookOf(node));
    return { node, first, count };
  });
  if (blocks.length === 0) throw new Error(".ds-scroll-text has no paragraph");
  const drawing = readDrawing(scene, looks);
  const stacked = matchMedia(STACKED);
  const nodes = blocks.map(({ node }) => node);

  return {
    begin() {},
    play() {
      const under = stacked.matches ? scene.getBoundingClientRect().bottom : 0;
      const line = under + (innerHeight - under) * LINE.walk;
      const { node, first, count } = reached(blocks, (block) => top(block.node), line);
      const place = node.getBoundingClientRect();
      const at = clamp((line - place.top) / (place.height || 1), 0, END) * count;
      const i = Math.floor(at);
      drawing.paint(first + i, at - i);
      mark(nodes, node);
    },
    end: drawing.clear,
  };
}

/** The list passes and the picture answers the question being read. */
function index(box: HTMLElement): Played {
  const items = children(box, "li").map((node) => {
    one(node, "figure");
    return { node, text: node.firstElementChild! };
  });
  if (items.length === 0) throw new Error("the index has no li");
  const nodes = items.map(({ node }) => node);
  return {
    begin() {},
    play: () => mark(nodes, reached(items, ({ text }) => top(text), innerHeight * LINE.index).node),
    end() {},
  };
}

const KINDS: Readonly<Record<Kind, (box: HTMLElement) => Played>> = { pinned, walk, index };

const complain = (box: HTMLElement, error: unknown) => console.error(`scrollStories: this story stays still: ${error instanceof Error ? error.message : String(error)}`, box);

function readStory(box: HTMLElement): Story {
  const kind = box.dataset.scroll ?? "";
  if (!Object.hasOwn(KINDS, kind)) throw new Error(`data-scroll must be ${Object.keys(KINDS).join(", ")}, found ${JSON.stringify(kind)}`);
  const { begin, play, end } = KINDS[kind as Kind](box);
  return {
    box,
    noRoom: matchMedia(NO_ROOM[kind as Kind]),
    live: false,
    begin() {
      box.dataset.live = "";
      begin();
    },
    play,
    end() {
      end();
      delete box.dataset.live;
      for (const node of box.querySelectorAll("[data-current]")) node.removeAttribute("data-current");
    },
  };
}

/** Take the box over or give it back, and keep the reader where they were. */
function change(story: Story, live: boolean): void {
  const { box } = story;
  const before = box.getBoundingClientRect();
  const from = scrollY;
  if (live) {
    story.begin();
    // Its first moment can change its height: a phone's drawing is taller.
    story.play();
  } else story.end();
  story.live = live;
  // In a section the reader closed, nothing on the page changed its height.
  if (!box.checkVisibility()) return;
  // Passed: its end is above the middle of the window, with more of it behind than in the window.
  const passed = before.bottom <= Math.min(innerHeight / 2, -before.top);
  // To a place, not by an amount: a browser that already kept the place is not moved twice.
  if (passed) scrollTo({ top: from + box.getBoundingClientRect().height - before.height, behavior: "instant" });
  else if (!live && before.top < 0) scrollTo({ top: from + before.top, behavior: "instant" });
}

/**
 * Play every story of the page (`data-scroll` `pinned`, `walk` or `index`). A story whose markup is
 * wrong stays still and says why in the console. Returns the function that stops them all and puts
 * their markup back.
 */
export function scrollStories(): () => void {
  let stories: Story[] = [];
  for (const box of document.querySelectorAll<HTMLElement>("[data-scroll]")) {
    if (taken.has(box)) continue;
    try {
      stories.push(readStory(box));
      taken.add(box);
    } catch (error) {
      complain(box, error);
    }
  }

  const run = () => {
    for (const story of stories) {
      try {
        const room = !story.noRoom.matches && story.box.checkVisibility();
        if (room !== story.live) change(story, room);
        if (story.live) story.play();
      } catch (error) {
        story.end();
        stories = stories.filter((other) => other !== story);
        taken.delete(story.box);
        complain(story.box, error);
      }
    }
  };
  let request = 0;
  const ask = () => {
    if (request !== 0) return;
    request = requestAnimationFrame(() => {
      request = 0;
      run();
    });
  };

  const reduced = matchMedia(REDUCED);
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  reduced.addEventListener("change", ask);
  run();

  return () => {
    cancelAnimationFrame(request);
    removeEventListener("scroll", ask);
    removeEventListener("resize", ask);
    reduced.removeEventListener("change", ask);
    for (const story of stories) {
      if (story.live) change(story, false);
      taken.delete(story.box);
    }
    stories = [];
  };
}
