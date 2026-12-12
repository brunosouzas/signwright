// @vitest-environment jsdom
// What the stylesheet of the scroll stories promises, read from its text
// (spec scroll-stories, change scroll-behaviours, task 2.3). jsdom applies its
// rules outside a media query; the rest is measured in a browser (task 3.3).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { NO_ROOM, PHONE, STACKED } from "../../src/scroll/media.ts";
import { all, index, item, pinned, walk } from "./page.ts";

const folder = join(import.meta.dirname, "../../src/scroll");
const css = readFileSync(join(folder, "scroll.css"), "utf8");
const rules = css.replace(/\/\*.*?\*\//gs, "");

const show = (html: string) => {
  document.head.innerHTML = `<style>${css}</style>`;
  document.body.innerHTML = html;
};
const display = (selector: string) => all(selector).map((node) => getComputedStyle(node).display);

afterEach(() => {
  document.head.innerHTML = document.body.innerHTML = "";
});

describe("The stylesheet", () => {
  test("The distance of nine steps", () => {
    expect(rules).toContain("[data-scroll=pinned][data-live]{height:calc(100svh + var(--steps)*var(--ds-scroll-step))}");
    expect(rules).toMatch(/\[data-live\]>\.ds-scroll-stage\{position:sticky;top:0;min-height:100svh;/);
  });

  test("Words not on screen", () => {
    show((pinned("", ["One", "Two"]) + index(item(1) + item(2))).replaceAll(`data-scroll="`, `data-live data-scroll="`));
    for (const first of all("li:first-child")) first.toggleAttribute("data-current", true);
    const words = all("li, figure, .ds-scroll-scene");
    expect(words.length).toBeGreaterThan(7);
    for (const node of words) {
      for (let up: Element | null = node; up; up = up.parentElement) {
        const { display: shown, visibility } = getComputedStyle(up);
        expect([shown === "none", visibility === "hidden"]).toEqual([false, false]);
      }
    }
    for (const layer of [".ds-scroll-steps > li", "figure"]) {
      const styles = all(layer).map((node) => getComputedStyle(node));
      expect(styles.map(({ opacity, pointerEvents }) => [opacity, pointerEvents]), layer).toEqual([["1", "auto"], ["0", "none"]]);
    }
    // The script hides nothing but the parts of a drawing.
    expect(readFileSync(join(folder, "index.ts"), "utf8")).not.toMatch(/aria-hidden|\.hidden|inert|display|visibility/);
  });

  test("The style without the script", () => {
    show(pinned(`<g data-from="1" data-to="2"/><g data-from="2"/><g/>`, ["One", "Two"]) + walk(`<g data-from="1" data-to="1"/>`, `<section data-steps="1">Text</section>`));
    expect(display("g[data-to]")).toEqual(["none", "none"]);
    expect(display("g:not([data-to])")).not.toContain("none");
    expect(display(".ds-scroll-skip")).toEqual(["none"]);
    expect(display(".ds-scroll-steps > li, section[data-steps]")).not.toContain("none");
    expect(all(".ds-scroll-steps > li").map((step) => getComputedStyle(step).opacity)).not.toContain("0");
  });

  test("The same widths as the script", () => {
    const widths = [...rules.matchAll(/@media(\([^{]*?\))\{/g)].map(([, query]) => query!.replace(":", ": "));
    expect(widths).toEqual([STACKED, PHONE, "(prefers-reduced-motion: reduce)"]);
    expect(NO_ROOM.index).toBe(STACKED);
  });
});

describe("The reader's own scroll", () => {
  test("Nothing held back", () => {
    for (const name of readdirSync(folder)) {
      const text = readFileSync(join(folder, name), "utf8");
      expect(text, name).not.toMatch(/wheel|touch|keydown|preventDefault|scroll-snap|@import/i);
      for (const [, from] of text.matchAll(/^(?:import|export) .*from "(.*)";$/gm)) expect(from, name).toMatch(/^\.\//);
    }
  });
});
