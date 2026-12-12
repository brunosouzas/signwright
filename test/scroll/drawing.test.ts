// @vitest-environment jsdom
// One drawing of a scroll story (spec scroll-stories, change scroll-behaviours,
// task 2.1). Each test title is the spec scenario it proves.
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { readDrawing } from "../../src/scroll/drawing.ts";
import { get, page, scene, setUp, settle } from "./page.ts";

beforeEach(setUp);
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function draw(inside: string, looks: (number | undefined)[]) {
  document.body.innerHTML = scene(inside);
  return readDrawing(get(".ds-scroll-scene"), looks);
}
const steps = (count: number) => Array.from({ length: count }, () => undefined);
const viewBox = () => get("svg").getAttribute("viewBox");

describe("Steps of a drawing", () => {
  test("A part that changes", () => {
    const { paint } = draw(`<g id="a" data-from="1" data-to="2"/><g id="b" data-from="3"/>`, steps(4));
    const shown = () => [get("#a").style.display, get("#b").style.display];
    paint(2, 0.5);
    expect(shown()).toEqual(["inline", "none"]);
    paint(3, 0.5);
    expect(shown()).toEqual(["none", "inline"]);
    paint(4, 0.5);
    expect(shown()).toEqual(["none", "inline"]);
    paint(2, 0.5);
    expect(shown()).toEqual(["inline", "none"]);
  });
});

describe("Trace drawn by the scroll", () => {
  const inside = `<g data-from="2" data-draw><path id="a" d="M 0 0 L 200 0"/></g><path id="b" data-from="2" data-draw d="M 0 0 L 200 0"/>`;
  const dashes = () => ["#a", "#b"].map((id) => get(id).style.strokeDasharray);

  test("Half drawn", () => {
    const { paint } = draw(inside, steps(3));
    paint(2, 0.36);
    expect(dashes()).toEqual(["100 220", "100 220"]);
    expect(get("#a").style.visibility).toBe("");
    paint(2, 0);
    expect(["#a", "#b"].map((id) => get(id).style.visibility)).toEqual(["hidden", "hidden"]);
  });

  test("Drawn", () => {
    const { paint } = draw(inside, steps(3));
    for (const [step, done] of [[2, 0.72], [2, 0.9], [3, 0]] as const) {
      paint(2, 0.71999);
      paint(step, done);
      expect(dashes(), `step ${step}, ${done}`).toEqual(["", ""]);
      expect(get("#a").style.visibility).toBe("");
    }
  });
});

describe("Message that travels", () => {
  const inside = `<g id="m" data-from="1" data-to="2" data-along="M 100 50 H 300"/>`;
  const at = () => get("#m").getAttribute("transform");

  test("On the way and arrived", () => {
    const { paint } = draw(inside, steps(3));
    paint(1, 0);
    expect(at()).toBe("translate(100 50)");
    paint(1, 0.36);
    expect(at()).toBe("translate(200 50)");
    paint(1, 0.9);
    expect(at()).toBe("translate(300 50)");
  });

  test("Waiting in the next step", () => {
    const { paint } = draw(inside, steps(3));
    paint(2, 0);
    expect(at()).toBe("translate(300 50)");
    expect(get("#m").style.display).toBe("inline");
    paint(3, 0);
    expect(get("#m").style.display).toBe("none");
  });
});

describe("Camera on a phone", () => {
  beforeEach(() => {
    page.width = 390;
  });

  test("Following the message", () => {
    const { paint } = draw(`<g data-from="1" data-to="1" data-along="M 100 0 H 480"/>`, steps(2));
    paint(1, 0);
    settle();
    expect(viewBox()).toBe("0 0 560 540");
    expect(get(".ds-scroll-scene").style.getPropertyValue("--ds-scroll-ratio")).toBe("560 / 540");
    paint(1, 0.9);
    settle();
    expect(viewBox()).toBe("200 0 560 540");
  });

  test("Following the last of several messages, and not one that waits", () => {
    const go = (to: number, x: number) => `<g data-from="1" data-to="${to}" data-along="M 0 0 H ${x}"/>`;
    const { paint } = draw(go(2, 400) + go(1, 480) + `<g data-from="2" data-to="2" data-along="M 480 0 H 500"/>` + go(2, 450), steps(2));
    paint(1, 1);
    settle();
    expect(viewBox()).toBe("170 0 560 540");
    paint(2, 1);
    settle();
    expect(viewBox()).toBe("220 0 560 540");
  });

  test("At the edge", () => {
    const { paint } = draw("", [900, 20]);
    paint(1, 0);
    settle();
    expect(viewBox()).toBe("400 0 560 540");
    paint(2, 0);
    settle();
    expect(viewBox()).toBe("0 0 560 540");
  });

  test("A step with no target", () => {
    const { paint } = draw(`<g data-from="2" data-to="2" data-along="M 300 0 H 752"/>`, [undefined, undefined, undefined, 20]);
    paint(1, 0);
    settle();
    expect(viewBox(), "no target yet: the centre").toBe("200 0 560 540");
    for (const before of [2, 4]) {
      paint(before, 1);
      settle();
      paint(3, 0);
      settle();
      expect(viewBox(), `from step ${before}`).toBe("400 0 560 540");
    }
  });

  test("The camera eases", () => {
    const { paint } = draw("", [280, 680]);
    paint(1, 0);
    settle();
    const set = vi.spyOn(get("svg"), "setAttribute");
    paint(2, 0);
    settle();
    const way = set.mock.calls.map(([, value]) => Number.parseFloat(value));
    expect(way.length).toBeGreaterThan(10);
    expect(way).toEqual([...way].sort((a, b) => a - b));
    expect(viewBox()).toBe("400 0 560 540");
  });

  test("Wider than a phone", () => {
    const { paint } = draw("", [900]);
    paint(1, 0);
    settle();
    page.width = 1280;
    paint(1, 0);
    settle();
    expect(viewBox()).toBe("0 0 960 540");
    expect(get(".ds-scroll-scene").style.getPropertyValue("--ds-scroll-ratio")).toBe("");
  });
});

describe("Reduced motion", () => {
  test("A step begins", () => {
    Object.assign(page, { reduced: true, width: 390 });
    const { paint } = draw(`<g id="m" data-from="2" data-to="2" data-along="M 100 50 H 900"/><path id="t" data-from="2" data-draw d="M 0 0 H 200"/>`, [20, undefined]);
    paint(1, 0);
    settle();
    paint(2, 0.01);
    const set = vi.spyOn(get("svg"), "setAttribute");
    settle();
    expect(get("#m").getAttribute("transform")).toBe("translate(900 50)");
    expect(get("#t").style.strokeDasharray).toBe("");
    expect(set.mock.calls, "the camera is in place in one frame").toEqual([["viewBox", "400 0 560 540"]]);
  });
});
