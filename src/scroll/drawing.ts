// One drawing of a story: an inline SVG whose elements name the steps they
// belong to (`data-from`, `data-to`), the traces a step draws (`data-draw`) and
// the messages that travel (`data-along`). `readDrawing` checks the markup and
// throws an error that says what is wrong; `paint` shows one moment of a story.
import { PHONE, REDUCED } from "./media.ts";

/** The message arrives at 72% of a step; the rest is time to read. */
const ARRIVES = 0.72;
/** How much of the drawing's width a phone shows. */
const CROP = 7 / 12;
/** The camera closes 63% of its distance every 140 ms, and a long pause counts as 400 ms. */
const EASE = { time: 140, longest: 400, done: 0.5 } as const;

const SVG = "http://www.w3.org/2000/svg";

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/** Remember attributes as the page wrote them; the function returned puts them back. */
export function keep(element: Element, ...names: string[]): () => void {
  const before = names.map((name) => [name, element.getAttribute(name)] as const);
  return () => {
    for (const [name, value] of before) {
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }
  };
}

type Styled = SVGElement & { dataset: DOMStringMap };
type Part = {
  node: Styled;
  from: number;
  to: number;
  lines: { path: SVGPathElement; length: number }[];
  way: { path: SVGPathElement; length: number } | null;
};

export type Drawing = {
  /** Show step `step` (from 1) with `done` of it gone by, from 0 to 1. */
  paint(step: number, done: number): void;
  /** Put the drawing back as the page wrote it. */
  clear(): void;
};

function readPart(node: Styled, count: number): Part {
  const { from: first, to: last, along } = node.dataset;
  if (first === undefined) throw new Error("data-to, data-draw and data-along need a data-from");
  if (along !== undefined && last === undefined) throw new Error("data-along needs a data-to: the final drawing has no message on its way");
  const step = (text: string) => {
    const value = text.trim() === "" ? Number.NaN : Number(text);
    if (!Number.isInteger(value) || value < 1 || value > count) throw new RangeError(`step ${JSON.stringify(text)} is not inside 1 to ${count}`);
    return value;
  };
  const from = step(first);
  const to = last === undefined ? count : step(last);
  if (to < from) throw new RangeError(`data-to ${to} comes before data-from ${from}`);
  const drawn = node.dataset.draw === undefined ? [] : node.localName === "path" ? [node as SVGPathElement] : [...node.querySelectorAll("path")];
  let way: Part["way"] = null;
  if (along !== undefined) {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", along);
    way = { path, length: path.getTotalLength() };
    if (!(way.length > 0)) throw new RangeError(`data-along ${JSON.stringify(along)} has no length`);
  }
  return { node, from, to, lines: drawn.map((path) => ({ path, length: path.getTotalLength() })), way };
}

/**
 * Read the drawing in `frame`. `looks` has one entry per step: the x the camera looks at when no
 * message travels in it.
 */
export function readDrawing(frame: HTMLElement, looks: readonly (number | undefined)[]): Drawing {
  const svg = frame.querySelector("svg");
  if (!svg) throw new Error("the scene has no inline svg");
  const box = (svg.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
  const [x = Number.NaN, y = Number.NaN, w = Number.NaN, h = Number.NaN] = box;
  if (box.length !== 4 || !box.every(Number.isFinite) || w <= 0 || h <= 0) throw new Error("the svg has no viewBox of four numbers");
  const parts = [...svg.querySelectorAll<Styled>("[data-from], [data-to], [data-draw], [data-along]")].map((node) => readPart(node, looks.length));

  const reduced = matchMedia(REDUCED);
  const phone = matchMedia(PHONE);

  /** Where each step leaves the camera, so a step with no target looks the same from both sides. */
  const rests: number[] = [];
  for (const [i, look] of looks.entries()) {
    const way = parts.filter((part) => part.way && part.from === i + 1).at(-1)?.way;
    rests.push(way ? way.path.getPointAtLength(way.length).x : (look ?? rests[i - 1] ?? x + w / 2));
  }

  const restore = [
    keep(frame, "style"),
    keep(svg, "viewBox"),
    ...parts.flatMap(({ node, lines }) => [keep(node, "style", "transform"), ...lines.map(({ path }) => keep(path, "style"))]),
  ];
  const whole = restore[1]!;

  let camera: number | null = null;
  let aim = x + w / 2;
  let request = 0;
  let then = 0;
  let last = "";

  const look = (now: number) => {
    request = 0;
    const width = w * CROP;
    const to = clamp(aim - width / 2, x, x + w - width);
    const elapsed = Math.min(then === 0 ? 16 : now - then, EASE.longest);
    camera = camera === null || reduced.matches ? to : camera + (to - camera) * (1 - Math.exp(-elapsed / EASE.time));
    if (Math.abs(to - camera) < EASE.done) camera = to;
    svg.setAttribute("viewBox", `${Number(camera.toFixed(1))} ${y} ${width} ${h}`);
    then = camera === to ? 0 : now;
    if (camera !== to) request = requestAnimationFrame(look);
  };

  const follow = () => {
    if (phone.matches) {
      frame.style.setProperty("--ds-scroll-ratio", `${w * CROP} / ${h}`);
      if (request === 0) request = requestAnimationFrame(look);
      return;
    }
    cancelAnimationFrame(request);
    request = 0;
    then = 0;
    camera = null;
    whole();
    frame.style.removeProperty("--ds-scroll-ratio");
  };

  return {
    paint(step, done) {
      const moved = reduced.matches ? 1 : clamp(done / ARRIVES, 0, 1);
      const key = `${step} ${moved.toFixed(3)} ${phone.matches}`;
      if (key === last) return;
      last = key;
      let traveller: number | null = null;
      for (const { node, from, to, lines, way } of parts) {
        const shown = step >= from && step <= to;
        // "inline", not "", because the stylesheet hides what leaves before the end.
        node.style.display = shown ? "inline" : "none";
        if (!shown) continue;
        const progress = step === from ? moved : 1;
        for (const { path, length } of lines) {
          path.style.strokeDasharray = progress < 1 ? `${length * progress} ${length + 20}` : "";
          // A dash of no length still draws its round ends.
          path.style.visibility = progress === 0 ? "hidden" : "";
        }
        if (way) {
          const at = way.path.getPointAtLength(way.length * progress);
          node.setAttribute("transform", `translate(${at.x} ${at.y})`);
          if (step === from) traveller = at.x;
        }
      }
      aim = traveller ?? rests[step - 1]!;
      follow();
    },
    clear() {
      cancelAnimationFrame(request);
      request = 0;
      then = 0;
      camera = null;
      last = "";
      for (const back of restore) back();
    },
  };
}
