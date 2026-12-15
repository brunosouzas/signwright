// @vitest-environment jsdom
// Change add-product-page-pieces: product-page-pieces "The iso subpath", "Scene and links", "Projection and planes".
import { describe, expect, test } from "vitest";
import { isoLink, isoScene, planeText, project } from "../../src/iso/index.ts";
import { EVERY_PIECE, parse } from "./svg.ts";

describe("The iso subpath", () => {
  test("Output of every piece", () => {
    for (const [name, body] of Object.entries(EVERY_PIECE)) {
      const root = parse(body);
      expect(root.querySelectorAll("script").length, name).toBe(0);
      for (const element of root.querySelectorAll("*")) {
        for (const attribute of element.getAttributeNames()) {
          expect(attribute.startsWith("on"), `${name}: ${attribute}`).toBe(false);
          expect(["href", "xlink:href"], `${name}: ${attribute}`).not.toContain(attribute);
        }
      }
    }
  });

  test("Values a caller passes into attributes", () => {
    const hostile = '"/><script>alert(1)</script><x a="';
    const root = parse(planeText({ text: "a", x: 0, y: 0, colour: hostile }));
    expect(root.querySelector("script")).toBeNull();
    // @ts-expect-error: an anchor the pieces do not take
    expect(() => planeText({ text: "a", x: 0, y: 0, anchor: '" onclick="x' })).toThrow(/anchor/);
    // @ts-expect-error: a weight the pieces do not take
    expect(() => planeText({ text: "a", x: 0, y: 0, weight: '" onload="x' })).toThrow(/weight/);
    for (const href of ["javascript:alert(1)", "java\tscript:alert(1)", "\x01javascript:alert(1)", "  javascript:alert(1)", "data:text/html,x"]) expect(() => isoLink({ href, label: "a", body: "" }), href).toThrow(/href/);
    expect(isoLink({ href: "logger.html", label: "a", body: "" })).toContain('href="logger.html"');
    expect(isoLink({ href: "https://tenavu.com/pt/", label: "a", body: "" })).toContain('href="https://tenavu.com/pt/"');
  });

  test("Text that looks like markup", () => {
    const out = planeText({ text: "<b>&", x: 0, y: 0 });
    expect(out).toContain("&lt;b&gt;&amp;");
    expect(parse(out).querySelector("b")).toBeNull();
  });
});

describe("Scene and links", () => {
  test("A board of links", () => {
    const links = ["logger", "errors", "audit"].map((name) => isoLink({ href: `/${name}/`, label: `tenavu-${name}`, body: "<g/>" }));
    const svg = parse(isoScene({ viewBox: "0 0 10 10", label: "Os conectores", role: "group", body: links.join("") })).firstElementChild!;
    expect(svg.getAttribute("role")).toBe("group");
    expect(svg.getAttribute("viewBox")).toBe("0 0 10 10");
    const anchors = [...svg.querySelectorAll("a")];
    expect(anchors.map((a) => [a.getAttribute("href"), a.getAttribute("aria-label")])).toEqual([
      ["/logger/", "tenavu-logger"],
      ["/errors/", "tenavu-errors"],
      ["/audit/", "tenavu-audit"],
    ]);
  });

  test("A scene with no label", () => {
    const svg = parse(isoScene({ viewBox: "0 0 10 10", body: "" })).firstElementChild!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.hasAttribute("role")).toBe(false);
  });

  test("A link with no label", () => {
    expect(() => isoLink({ href: "/", label: " ", body: "" })).toThrow(RangeError);
    expect(() => isoLink({ href: "/", label: "", body: "" })).toThrow(/label/);
  });
});

describe("Projection and planes", () => {
  const round = ([a, b]: readonly [number, number]) => [Number(a.toFixed(2)), Number(b.toFixed(2))];

  test("One step on each axis", () => {
    expect(round(project(10, 0, 0))).toEqual([8.66, 5]);
    expect(round(project(0, 10, 0))).toEqual([-8.66, 5]);
    expect(round(project(0, 0, 10))).toEqual([0, -10]);
  });

  test("A text on the top plane", () => {
    const text = parse(planeText({ text: "Logger", x: 50, y: 132, plane: "top" })).querySelector("text")!;
    const [a, b] = project(50, 132, 0);
    expect(text.getAttribute("transform")).toBe(`matrix(0.8660 .5 -0.8660 .5 ${Math.round(a * 10) / 10} ${Math.round(b * 10) / 10})`);
    expect(text.hasAttribute("font-family")).toBe(false);
    expect(text.textContent).toBe("Logger");
    expect(text.hasAttribute("stroke")).toBe(false);
    const haloed = parse(planeText({ text: "Logger", x: 50, y: 132, halo: "#0B6E75" })).querySelector("text")!;
    expect([haloed.getAttribute("stroke"), haloed.getAttribute("paint-order")]).toEqual(["#0B6E75", "stroke"]);
  });

  test("Values that are not usable", () => {
    expect(() => project(Number.NaN, 0)).toThrow(/x/);
    expect(() => project(0, Number.POSITIVE_INFINITY)).toThrow(/y/);
    expect(() => project(0, 0, Number.NaN)).toThrow(RangeError);
    // @ts-expect-error: a plane the pieces do not have
    expect(() => planeText({ text: "a", x: 0, y: 0, plane: "side" })).toThrow(/plane/);
  });
});
