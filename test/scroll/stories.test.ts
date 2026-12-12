// @vitest-environment jsdom
// The three scroll behaviours on a page (spec scroll-stories, change
// scroll-behaviours, task 2.2). Each test title is the spec scenario it proves.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi, type MockInstance } from "vitest";
import { Application, BoardShell } from "../../src/brand/circuit/index.ts";
import { scrollStories } from "../../src/scroll/index.ts";
import { all, get, index, item, page, pinned, place, placePinned, preferReduced, resize, scrollPage, scrolls, setUp, settle, STEP, STILL, walk } from "./page.ts";

let errors: MockInstance<typeof console.error>;
let stop = () => {};

beforeEach(() => {
  setUp();
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  stop();
  stop = () => {};
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const play = () => {
  stop = scrollStories();
  settle();
};
const words = (count: number) => Array.from({ length: count }, (_, i) => `Step ${i + 1}`);
const MESSAGE = `<g id="m" data-from="1" data-to="1" data-along="M 100 0 H 300"/><g id="last" data-from="3" data-to="3" data-along="M 300 0 H 500"/>`;
const live = () => all("[data-scroll]").map((box) => box.hasAttribute("data-live"));
const current = () => all("[data-current]").map((node) => node.textContent!.trim());
const transform = (id: string) => get(id).getAttribute("transform");
const PINNED_TOP = 1000;

/** A pinned story of `steps` steps at 1000 px from the top of the page. */
function onePinned(steps = 9, inside = MESSAGE) {
  document.body.innerHTML = pinned(inside, words(steps));
  const box = get("[data-scroll]");
  placePinned(box, PINNED_TOP);
  return box;
}

/** A walking text at the top of the page: blocks 600 px high under each other, from 1000 px. */
function oneWalk(...steps: number[]) {
  document.body.innerHTML = walk(MESSAGE, steps.map((n, i) => `<section data-steps="${n}">Block ${i + 1}</section>`).join(""));
  place(get("[data-scroll]"), () => ({ top: 1000, height: 600 * steps.length }));
  all("section").forEach((block, i) => place(block, () => ({ top: 1000 + 600 * i, height: 600 })));
}

/** An index whose questions are 400 px apart, from 1000 px. */
function oneIndex(count = 3) {
  document.body.innerHTML = index(Array.from({ length: count }, (_, i) => item(i + 1)).join(""));
  place(get("[data-scroll]"), () => ({ top: 1000, height: 400 * count }));
  all("li > div:first-child").forEach((text, i) => place(text, () => ({ top: 1000 + 400 * i, height: 400 })));
}

const at = (steps: number) => scrollPage(PINNED_TOP + steps * STEP);

describe("Stories of a page", () => {
  const three = () => {
    document.body.innerHTML = pinned(MESSAGE, words(3)) + walk(MESSAGE, `<section data-steps="3">Block</section>`) + index(item(1) + item(2));
    const [a, b, c] = all("[data-scroll]");
    placePinned(a!, 0);
    place(b!, () => ({ top: 4000, height: 600 }));
    place(get("section[data-steps]"), () => ({ top: 4000, height: 600 }));
    place(c!, () => ({ top: 5000, height: 800 }));
    all("li > div:first-child").forEach((text, i) => place(text, () => ({ top: 5000 + 400 * i, height: 400 })));
  };

  test("Three stories", () => {
    three();
    play();
    expect(live()).toEqual([true, true, true]);
    expect(errors).not.toHaveBeenCalled();
  });

  test("A page with no story", () => {
    document.body.innerHTML = "<p>Text</p>";
    play();
    stop();
    expect(document.body.innerHTML).toBe("<p>Text</p>");
  });

  test("Stopped", () => {
    three();
    // Attributes of the page's own, which the script also writes.
    get("[data-scroll=pinned]").setAttribute("style", "margin: 0");
    get("#m", get("[data-scroll=walk]")).setAttribute("style", "opacity: 1");
    const before = all("[data-scroll]").map((box) => box.outerHTML);
    // The index plays only on a wide page, and the camera only on a phone.
    for (const [width, height] of [[1280, 800], [390, 844]] as const) {
      for (const top of [500, 4100, 5300]) {
        Object.assign(page, { width, height, scroll: 0 });
        play();
        page.scroll = top;
        window.dispatchEvent(new Event("scroll"));
        // The camera is still on its way.
        settle(2);
        expect(all("[data-scroll]").map((box) => box.outerHTML)).not.toEqual(before);
        stop();
        settle();
        expect(all("[data-scroll]").map((box) => box.outerHTML), `${width}, ${top}`).toEqual(before);
        scrollPage(600);
        resize(width + 1, height);
        expect(all("[data-scroll]").map((box) => box.outerHTML)).toEqual(before);
      }
    }
  });

  test("Called twice", () => {
    onePinned();
    Object.assign(page, { width: 844, height: 390 });
    play();
    const second = scrollStories();
    resize(390, 844);
    expect(live()).toEqual([true]);
    expect(all(".ds-scroll-ticks")).toHaveLength(1);
    second();
    expect(live(), "the second call took nothing, so it stops nothing").toEqual([true]);
  });

  test("Played again", () => {
    three();
    play();
    stop();
    expect(live()).toEqual([false, false, false]);
    play();
    expect(live()).toEqual([true, true, true]);
  });
});

describe("Markup", () => {
  test("The board as a drawing", () => {
    const board = renderToStaticMarkup(createElement(BoardShell, null, createElement("g", { "data-from": 2 }, createElement(Application, { x: 480, y: 250 }))));
    document.body.innerHTML = pinned("", words(2)).replace(/<svg.*<\/svg>/, board);
    placePinned(get("[data-scroll]"), PINNED_TOP);
    play();
    expect(live()).toEqual([true]);
    expect(get("[data-from]").style.display).toBe("none");
    at(1.5);
    expect(get("[data-from]").style.display).toBe("inline");
  });

  test("The example of each behaviour", () => {
    const guide = readFileSync(join(import.meta.dirname, "../../docs/scroll-stories.md"), "utf8");
    const examples = [...guide.matchAll(/```html\n(.*?)```/gs)].map(([, html]) => html!);
    expect(examples).toHaveLength(3);
    document.body.innerHTML = examples.join("");
    const [a, b, c] = all("[data-scroll]");
    expect([a, b, c].map((box) => box!.dataset.scroll)).toEqual(["pinned", "walk", "index"]);
    placePinned(a!, 0);
    for (const box of [b!, c!]) place(box, () => ({ top: 4000, height: 600 }));
    play();
    expect(live()).toEqual([true, true, true]);
    expect(errors).not.toHaveBeenCalled();
  });
});

describe("Pinned scene", () => {
  test("Forward and back", () => {
    onePinned();
    play();
    at(3.5);
    expect(current()).toEqual(["Step 4"]);
    at(1.5);
    expect(current()).toEqual(["Step 2"]);
    expect(get("[data-scroll]").style.getPropertyValue("--steps")).toBe("9");
  });

  test("Before and after the story", () => {
    onePinned(3);
    play();
    expect(current()).toEqual(["Step 1"]);
    expect(transform("#m")).toBe("translate(100 0)");
    scrollPage(9000);
    expect(current()).toEqual(["Step 3"]);
    expect(transform("#last")).toBe("translate(500 0)");
  });
});

describe("Steps the reader can choose", () => {
  test("Pressing a step", () => {
    onePinned();
    play();
    at(1);
    all("button")[4]!.click();
    expect(scrolls).toEqual([{ top: PINNED_TOP + 4.8 * STEP, behavior: "smooth" }]);
    preferReduced(true);
    all("button")[0]!.click();
    expect(scrolls[1]!.top).toBeCloseTo(PINNED_TOP + 0.8 * STEP);
    expect(scrolls[1]!.behavior).toBe("instant");
  });

  test("Named by its words", () => {
    document.body.innerHTML = pinned("", `<li>One</li><li>Two</li><li>\n  Ele não\n  <b>responde</b> a tempo.</li>`);
    placePinned(get("[data-scroll]"), PINNED_TOP);
    play();
    expect(all("button").map((button) => button.getAttribute("aria-label"))).toEqual(["One", "Two", "Ele não responde a tempo."]);
    expect(all("button").every((button) => button.getAttribute("type") === "button")).toBe(true);
  });

  test("The current step fills", () => {
    onePinned(3);
    play();
    at(1.5);
    expect(all("button").map((button) => [button.getAttribute("aria-current"), button.style.getPropertyValue("--done")])).toEqual([[null, "1"], ["step", "0.5"], [null, "0"]]);
  });
});

describe("Walking text", () => {
  // The line is 440 px down a window of 800.
  test("A paragraph with three steps", () => {
    oneWalk(3, 1);
    play();
    scrollPage(1000 + 300 - 440);
    expect(current()).toEqual(["Block 1"]);
    expect([get("#m").style.display, get("#last").style.display], "step 2").toEqual(["none", "none"]);
    scrollPage(1000 + 500 - 440);
    expect(transform("#last"), "half of step 3, so 50 of its 72%").toMatch(/^translate\(438\.8/);
  });

  test("The next paragraph", () => {
    document.body.innerHTML = "";
    oneWalk(3, 1);
    get("svg").innerHTML += `<g id="four" data-from="4"/>`;
    play();
    scrollPage(1600 - 441);
    expect([current(), get("#four").style.display]).toEqual([["Block 1"], "none"]);
    scrollPage(1600 - 440);
    expect([current(), get("#four").style.display]).toEqual([["Block 2"], "inline"]);
  });

  test("Before and after the text", () => {
    oneWalk(1, 2);
    play();
    expect([current(), transform("#m")]).toEqual([["Block 1"], "translate(100 0)"]);
    scrollPage(3000);
    expect([current(), transform("#last")]).toEqual([["Block 2"], "translate(500 0)"]);
  });

  test("Under the drawing on a narrow page", () => {
    oneWalk(1, 2);
    Object.assign(page, { width: 1000, height: 1200 });
    place(get(".ds-scroll-scene"), () => ({ top: page.scroll, height: 400 }));
    play();
    // 400 + 55% of the 800 px under it.
    scrollPage(1600 - 841);
    expect(current()).toEqual(["Block 1"]);
    scrollPage(1600 - 840);
    expect(current()).toEqual(["Block 2"]);
  });

  test("The paragraph says where a phone looks", () => {
    oneWalk(1, 1, 1);
    all("section")[1]!.dataset.look = "900";
    Object.assign(page, { width: 390, height: 844 });
    place(get(".ds-scroll-scene"), () => ({ top: page.scroll, height: 376 }));
    play();
    scrollPage(1000);
    expect(get("svg").getAttribute("viewBox")).toBe("400 0 560 540");
  });
});

describe("Question index", () => {
  test("The second question", () => {
    oneIndex();
    play();
    scrollPage(1400 - 401);
    expect(current()[0]).toMatch(/^Question 1/);
    scrollPage(1400 - 400);
    expect(current()).toHaveLength(1);
    expect(current()[0]).toMatch(/^Question 2/);
  });

  test("Before the list", () => {
    oneIndex();
    play();
    expect(current()).toHaveLength(1);
    expect(current()[0]).toMatch(/^Question 1/);
  });
});

describe("Window with no room", () => {
  test("A phone turned on its side", () => {
    const box = onePinned();
    Object.assign(page, { width: 390, height: 844 });
    const before = box.outerHTML;
    play();
    expect(live()).toEqual([true]);
    resize(844, 390);
    expect(box.outerHTML).toBe(before);
    resize(390, 844);
    expect(live()).toEqual([true]);
  });

  test("At the limits", () => {
    const sizes = (make: () => void, ...list: [number, number][]) => {
      make();
      play();
      const seen = list.map(([width, height]) => {
        resize(width, height);
        return live()[0];
      });
      stop();
      return seen;
    };
    expect(sizes(() => onePinned(), [1280, 520], [1280, 521], [320, 521])).toEqual([false, true, true]);
    expect(sizes(() => oneWalk(3), [1280, 520], [1280, 521], [1000, 1000], [1001, 1000], [1000, 1001])).toEqual([false, true, false, true, true]);
    expect(sizes(() => oneIndex(), [1000, 1400], [1001, 400])).toEqual([false, true]);
  });

  test("A closed section", () => {
    document.body.innerHTML = pinned(MESSAGE, words(3));
    play();
    expect(live()).toEqual([false]);
    placePinned(get("[data-scroll]"), 0);
    scrollPage(1);
    expect(live()).toEqual([true]);
    expect(errors).not.toHaveBeenCalled();
  });

  test("A closed section that keeps its height", () => {
    document.body.innerHTML = `<details>${pinned(MESSAGE, words(3))}</details>`;
    placePinned(get("[data-scroll]"), 0);
    page.scroll = 3000;
    play();
    expect([live(), scrolls]).toEqual([[false], []]);
    get("details").toggleAttribute("open", true);
    scrollPage(1);
    expect(live()).toEqual([true]);
    get("details").toggleAttribute("open", false);
    for (const top of [301, 3127]) {
      scrollPage(top);
      expect([live(), page.scroll, scrolls]).toEqual([[false], top, []]);
    }
  });
});

describe("Reader's place", () => {
  test("The script arrives late", () => {
    onePinned();
    page.scroll = 2000;
    play();
    expect(page.scroll).toBe(2000 + 800 + 9 * STEP - STILL);
    expect(page.scroll).toBe(5070);
    expect(scrolls).toEqual([{ top: 5070, behavior: "instant" }]);
  });

  test("The end of the story still in the window", () => {
    const box = onePinned();
    const end = () => box.getBoundingClientRect().bottom;
    page.scroll = PINNED_TOP + STILL - 90;
    play();
    expect([live(), end()]).toEqual([[true], 90]);
    stop();
    expect([live(), end()]).toEqual([[false], 90]);
    // At the middle it is the text under the story that is being read; below it, the story.
    for (const [bottom, moves] of [[400, 1], [401, 0]] as const) {
      page.scroll = PINNED_TOP + STILL - bottom;
      scrolls.length = 0;
      play();
      expect(scrolls, `${bottom} px`).toHaveLength(moves);
      stop();
    }
  });

  test("Back to still above the window", () => {
    onePinned();
    page.scroll = 2000;
    play();
    stop();
    expect(page.scroll).toBe(2000);
  });

  test("A short story at the top of the page", () => {
    document.body.innerHTML = pinned(MESSAGE, words(4));
    placePinned(get("[data-scroll]"), 0, 369);
    Object.assign(page, { width: 390, height: 844 });
    play();
    expect([live(), current(), page.scroll, scrolls]).toEqual([[true], ["Step 1"], 0, []]);
  });

  test("A drawing that grows on a phone", () => {
    oneWalk(1, 2);
    const box = get("[data-scroll]");
    const scene = get(".ds-scroll-scene");
    place(box, () => ({ top: 1000, height: scene.style.getPropertyValue("--ds-scroll-ratio") ? 1357 : 1200 }));
    Object.assign(page, { width: 390, height: 844, scroll: 2300 });
    const end = () => box.getBoundingClientRect().bottom;
    const before = end();
    play();
    expect([live(), page.scroll, end()]).toEqual([[true], 2457, before]);
    stop();
    expect([page.scroll, end()]).toEqual([2300, before]);
  });

  test.each([970, 369])("Turned in the middle of a story (%i px high when still)", (still) => {
    onePinned();
    // The text above wraps otherwise on its side, so the story comes back a little above the window's top.
    placePinned(get("[data-scroll]"), PINNED_TOP, still);
    Object.assign(page, { width: 390, height: 844 });
    play();
    at(4.5);
    expect(current()).toEqual(["Step 5"]);
    resize(844, 390);
    expect(page.scroll).toBe(PINNED_TOP);
    expect(scrolls).toEqual([{ top: PINNED_TOP, behavior: "instant" }]);
    page.scroll += 13;
    resize(390, 844);
    expect([page.scroll, live(), current()]).toEqual([PINNED_TOP + 13, [true], ["Step 1"]]);
    expect([get("#m").style.display, get("#last").style.display]).toEqual(["inline", "none"]);
  });

  test("Still and back at the same step", () => {
    onePinned();
    play();
    resize(1280, 500);
    resize(1280, 800);
    expect([transform("#m"), get("#last").style.display]).toEqual(["translate(100 0)", "none"]);
  });

  test("A story still to come", () => {
    onePinned();
    play();
    // Below the window, then with its top still inside it, then exactly at its top.
    for (const top of [0, PINNED_TOP - 200, PINNED_TOP]) {
      scrollPage(top);
      resize(1280, 500);
      expect(live()).toEqual([false]);
      resize(1280, 800);
      expect(live()).toEqual([true]);
      expect(scrolls, `at ${top}`).toEqual([]);
    }
  });
});

describe("Reduced motion", () => {
  test("Turned on while a step plays", () => {
    onePinned(3);
    play();
    expect(transform("#m")).toBe("translate(100 0)");
    preferReduced(true);
    expect(transform("#m")).toBe("translate(300 0)");
  });
});

describe("Story that cannot play", () => {
  const good = `<g data-from="1"/>`;

  test("A step past the end", () => {
    document.body.innerHTML = pinned(`<g data-from="4"/>`, words(3)) + pinned(good, words(3));
    for (const box of all("[data-scroll]")) placePinned(box, 0);
    play();
    expect(live()).toEqual([false, true]);
    expect(errors).toHaveBeenCalledTimes(1);
    expect(errors.mock.calls[0]).toEqual([expect.stringMatching(/stays still: step "4" is not inside 1 to 3/), all("[data-scroll]")[0]]);
  });

  test("Markup that is not a story", () => {
    const cases: [string, RegExp][] = [
      [`<div data-scroll="spin"></div>`, /data-scroll must be pinned, walk, index, found "spin"/],
      [`<div data-scroll="toString"></div>`, /found "toString"/],
      [pinned(`<g data-from="0"/>`, words(3)), /step "0" is not inside 1 to 3/],
      [pinned(`<g data-from="1.5"/>`, words(3)), /step "1.5"/],
      [pinned(`<g data-from=""/>`, words(3)), /step ""/],
      [pinned(`<g data-from="1" data-to="4"/>`, words(3)), /step "4"/],
      [pinned(`<g data-from="3" data-to="2"/>`, words(3)), /data-to 2 comes before data-from 3/],
      [pinned(`<g data-to="2"/>`, words(3)), /need a data-from/],
      [pinned(`<g data-draw=""/>`, words(3)), /need a data-from/],
      [pinned(`<g data-along="M 0 0 H 9"/>`, words(3)), /need a data-from/],
      [pinned(`<g data-from="1" data-along="M 0 0 H 9"/>`, words(3)), /data-along needs a data-to/],
      [pinned(`<g data-from="1" data-to="1" data-along="M 0 0"/>`, words(3)), /data-along "M 0 0" has no length/],
      [pinned(good, `<li data-look="left">One</li>`), /data-look must be a number, found "left"/],
      [pinned(good, `<li data-look="">One</li>`), /data-look must be a number, found ""/],
      [pinned(good, ""), /\.ds-scroll-steps has no li/],
      [pinned(good, words(3)).replace(/<ol.*<\/ol>/, ""), /no \.ds-scroll-steps directly inside ds-scroll-stage/],
      [pinned(good, words(3)).replace("ds-scroll-stage", "stage"), /no \.ds-scroll-stage directly inside the story/],
      [pinned(good, words(3)).replace("ds-scroll-scene", "scene"), /no \.ds-scroll-scene/],
      [pinned(good, words(3)).replace(/<svg.*<\/svg>/, `<img src="a.svg">`), /no inline svg/],
      [pinned(good, words(3)).replace(`viewBox="0 0 960 540"`, ""), /no viewBox/],
      [pinned(good, words(3)).replace(`0 0 960 540`, "0 0 0 540"), /no viewBox/],
      [walk(good, `<section data-steps="0"></section>`), /data-steps must be a whole number from 1, found "0"/],
      [walk(good, `<section data-steps="x"></section>`), /found "x"/],
      [walk(good, `<section data-steps="1"></section><p></p>`), /found null/],
      [walk(good, ""), /\.ds-scroll-text has no paragraph/],
      [index(`<li><div>One</div></li>`), /no figure/],
      [index(""), /the index has no li/],
    ];
    document.body.innerHTML = cases.map(([html]) => html).join("");
    const before = document.body.innerHTML;
    for (const box of all("[data-scroll]")) placePinnedOrBlock(box);
    play();
    expect(errors).toHaveBeenCalledTimes(cases.length);
    for (const [i, [, reason]] of cases.entries()) {
      expect(errors.mock.calls[i]![0], `case ${i}`).toMatch(reason);
      expect(errors.mock.calls[i]![1]).toBe(all("[data-scroll]")[i]);
    }
    expect(document.body.innerHTML).toBe(before);
  });

  const placePinnedOrBlock = (box: HTMLElement) => place(box, () => ({ top: 0, height: 100 }));

  test("No stylesheet", () => {
    const box = onePinned();
    const before = box.outerHTML;
    place(box, () => ({ top: 0, height: 800 }));
    place(get(".ds-scroll-stage"), () => ({ top: 0, height: 800 }));
    play();
    scrollPage(10);
    expect(box.outerHTML).toBe(before);
    expect(errors.mock.calls).toEqual([[expect.stringMatching(/scroll\.css or tokens\.css is missing/), box]]);
  });
});
