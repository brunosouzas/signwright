// A page for the scroll stories in jsdom, which has no layout, no path geometry
// and no matchMedia (change scroll-behaviours, design D5). Boxes are placed here
// in px from the top of the page, a path measures its own points, and a media
// query is evaluated against the window's size.
import { expect, vi } from "vitest";

export const page = { width: 1280, height: 800, scroll: 0, reduced: false };
/** Every `scrollTo` the module asked for. */
export const scrolls: ScrollToOptions[] = [];

/** Does `query` hold? Commas are "or", `and` is "and"; a feature this does not know throws. */
export function holds(query: string): boolean {
  return query.split(",").some((list) =>
    list.split(" and ").every((feature) => {
      const [, name, value] = /^\((.+?): (.+?)\)$/.exec(feature.trim()) ?? [];
      if (name === "max-width") return page.width <= Number.parseFloat(value!);
      if (name === "max-height") return page.height <= Number.parseFloat(value!);
      if (name === "min-aspect-ratio" && value === "1/1") return page.width >= page.height;
      if (name === "prefers-reduced-motion" && value === "reduce") return page.reduced;
      throw new Error(`the test page cannot evaluate ${feature}`);
    }),
  );
}

const reducedListeners = new Set<() => void>();
let frames: FrameRequestCallback[] = [];
let clock = 1000;

/** Run the animation frames asked for, and those they ask for, 16 ms apart: all, or only the first `count`. */
export function settle(count = Infinity): void {
  for (let i = 0; frames.length > 0 && i < count; i++) {
    if (i > 500) throw new Error("the page never comes to rest");
    const now = frames;
    frames = [];
    clock += 16;
    for (const frame of now) frame(clock);
  }
}

/** The points of a `d` made of M, L, H and V, which is all a trace uses. */
function pointsOf(d: string): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  for (const [, command, numbers] of d.matchAll(/([MLHV])\s*([^MLHV]*)/g)) {
    const values = numbers!.trim().split(/[\s,]+/).map(Number);
    const { x, y } = points.at(-1) ?? { x: 0, y: 0 };
    points.push(command === "H" ? { x: values[0]!, y } : command === "V" ? { x, y: values[0]! } : { x: values[0]!, y: values[1]! });
  }
  return points;
}

type Place = { top: number; height: number };
const places = new Map<Element, () => Place>();
/** Place an element; `top` is in px from the top of the page. */
export const place = (element: Element, at: () => Place) => places.set(element, at);

export function setUp(): void {
  Object.assign(page, { width: 1280, height: 800, scroll: 0, reduced: false });
  scrolls.length = 0;
  frames = [];
  places.clear();
  reducedListeners.clear();
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return holds(query);
    },
    addEventListener: (_: string, listener: () => void) => reducedListeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => reducedListeners.delete(listener),
  }));
  vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) => frames.push(frame));
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    if (id > 0) frames[id - 1] = () => {};
  });
  vi.stubGlobal("scrollTo", (options: ScrollToOptions) => {
    scrolls.push(options);
    page.scroll = options.top!;
  });
  for (const [name, get] of [["innerWidth", () => page.width], ["innerHeight", () => page.height], ["scrollY", () => page.scroll]] as const) {
    Object.defineProperty(window, name, { configurable: true, get });
    Object.defineProperty(globalThis, name, { configurable: true, get });
  }
  const at = (element: Element): Place => places.get(element)?.() ?? { top: 0, height: 0 };
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const { top, height } = at(this);
    return { top: top - page.scroll, height, bottom: top - page.scroll + height } as DOMRect;
  });
  // Placed, and not in a closed section, whose content keeps a height in Chrome.
  Object.defineProperty(Element.prototype, "checkVisibility", { configurable: true, value(this: Element) { return at(this).height > 0 && this.closest("details:not([open])") === null; } });
  Object.defineProperty(HTMLElement.prototype, "offsetHeight", { configurable: true, get(this: HTMLElement) { return at(this).height; } });
  // On every SVG element, because jsdom gives a `path` no interface of its own.
  Object.assign(SVGElement.prototype, {
    getTotalLength(this: SVGElement) {
      const points = pointsOf(this.getAttribute("d") ?? "");
      return points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i]!.x, p.y - points[i]!.y), 0);
    },
    getPointAtLength(this: SVGElement, length: number) {
      const points = pointsOf(this.getAttribute("d") ?? "");
      let left = length;
      for (const [i, b] of points.slice(1).entries()) {
        const a = points[i]!;
        const size = Math.hypot(b.x - a.x, b.y - a.y);
        if (left <= size) return { x: a.x + ((b.x - a.x) * left) / size, y: a.y + ((b.y - a.y) * left) / size };
        left -= size;
      }
      return points.at(-1)!;
    },
  });
}

/** Scroll the page to `top` and let it settle. */
export function scrollPage(top: number): void {
  page.scroll = top;
  window.dispatchEvent(new Event("scroll"));
  settle();
}

export function resize(width: number, height: number): void {
  page.width = width;
  page.height = height;
  window.dispatchEvent(new Event("resize"));
  settle();
}

export function preferReduced(reduced: boolean): void {
  page.reduced = reduced;
  for (const listener of reducedListeners) listener();
  settle();
}

export const all = (selector: string, root: ParentNode = document) => [...root.querySelectorAll<HTMLElement & SVGElement>(selector)];
export function get(selector: string, root: ParentNode = document) {
  const found = all(selector, root);
  expect(found, selector).toHaveLength(1);
  return found[0]!;
}

export const svg = (inside: string) => `<svg viewBox="0 0 960 540">${inside}</svg>`;
export const scene = (inside: string) => `<div class="ds-scroll-scene" role="img" aria-label="a board">${svg(inside)}</div>`;
export const pinned = (inside: string, steps: string[] | string) =>
  `<section data-scroll="pinned"><a class="ds-scroll-skip" href="#next">Skip</a><div class="ds-scroll-stage">${scene(inside)}<ol class="ds-scroll-steps">${typeof steps === "string" ? steps : steps.map((words) => `<li>${words}</li>`).join("")}</ol></div></section>`;
export const walk = (inside: string, blocks: string) => `<div data-scroll="walk">${scene(inside)}<div class="ds-scroll-text">${blocks}</div></div>`;
export const item = (n: number) => `<li><div>Question ${n}</div><figure>${scene("")}</figure></li>`;
export const index = (items: string) => `<ul data-scroll="index">${items}</ul>`;

export const STEP = 360;
/** Height of a pinned box that does not play. */
export const STILL = 970;

/** Place a pinned box at `top`: high when live, with its stage held in the window as `position: sticky` does. */
export function placePinned(box: HTMLElement, top: number, still = STILL): void {
  const live = () => box.hasAttribute("data-live");
  const height = () => (live() ? page.height + Number(box.style.getPropertyValue("--steps")) * STEP : still);
  const stage = box.querySelector(".ds-scroll-stage")!;
  place(box, () => ({ top, height: height() }));
  place(stage, () => {
    const own = live() ? page.height : still;
    return { top: Math.min(Math.max(page.scroll, top), top + height() - own), height: own };
  });
}
