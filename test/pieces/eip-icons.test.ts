// Unit tests of the EIP icons as data (spec illustration-pieces, "EIP icons
// as data"; tasks 3.2; and "EIP icons without offset shadows", change
// flat-eip-icons-and-empty-queue, task 2.1).
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { tokens } from "../../tokens/generated/tokens";
import { EIP_ICONS, EIP_ICON_NAMES } from "../../src/pieces/eip-icons";
import { eipIcon, nameTag } from "../../src/pieces/library";
import type { SvgNode } from "../../src/pieces/node";
import { SHADOWS_0_14_1, shadowIndexes } from "./eip-shadows";

const NEW_NAMES = ["control-bus", "file-transfer", "message-history", "message-store", "remote-procedure-invocation", "shared-database", "wire-tap"];
const PUBLISHED_NAMES = [
  "aggregator", "canonical-data-model", "channel-adapter", "claim-check", "competing-consumers", "content-based-router", "content-enricher", "content-filter", "control-bus", "correlation-identifier", "dead-letter-channel", "event-driven-consumer", "file-transfer", "guaranteed-delivery", "idempotent-receiver", "invalid-message-channel", "message-expiration", "message-filter", "message-history", "message-store", "message-translator", "point-to-point-channel", "polling-consumer", "process-manager", "publish-subscribe-channel", "recipient-list", "remote-procedure-invocation", "request-reply", "return-address", "scatter-gather", "shared-database", "splitter", "transactional-client", "wire-tap",
];

/** The box of a shape before its stroke: rects, circles, ellipses, point lists and absolute M, H, V, Q, A and Z paths. */
const bounds = (tag: string, a: Record<string, unknown>): [number, number, number, number] => {
  const num = (key: string) => Number(a[key]);
  if (tag === "rect") return [num("x"), num("y"), num("x") + num("width"), num("y") + num("height")];
  if (tag === "circle") return [num("cx") - num("r"), num("cy") - num("r"), num("cx") + num("r"), num("cy") + num("r")];
  if (tag === "ellipse") return [num("cx") - num("rx"), num("cy") - num("ry"), num("cx") + num("rx"), num("cy") + num("ry")];
  const points: [number, number][] = [];
  if (tag === "polygon" || tag === "polyline") {
    const values = String(a.points).match(/-?[\d.]+/g)!.map(Number);
    for (let i = 0; i < values.length; i += 2) points.push([values[i], values[i + 1]]);
  } else {
    let x = 0;
    let y = 0;
    for (const [, command, args] of String(a.d).matchAll(/([MLHVQAZ])([^MLHVQAZ]*)/g)) {
      const values = (args.match(/-?[\d.]+/g) ?? []).map(Number);
      if (command === "H") x = values[0];
      else if (command === "V") y = values[0];
      else if (command === "A") [x, y] = [values[5], values[6] + values[1]]; // the cylinder's bottom arc dips by ry
      else if (command === "Q") {
        points.push([values[0], values[1]]);
        [x, y] = [values[2], values[3]];
      } else if (command !== "Z") [x, y] = [values[0], values[1]];
      points.push([x, y]);
      if (command === "A") y = values[6];
    }
  }
  return [Math.min(...points.map(([px]) => px)), Math.min(...points.map(([, py]) => py)), Math.max(...points.map(([px]) => px)), Math.max(...points.map(([, py]) => py))];
};

describe("EIP icons as data", () => {
  test("The 26 names", () => {
    expect(EIP_ICON_NAMES).toEqual(PUBLISHED_NAMES);
    for (const icon of EIP_ICONS) {
      expect(icon.title.trim(), icon.name).not.toBe("");
      expect(icon.description, icon.name).toMatch(/Gregor Hohpe and Bobby Woolf/);
      expect(icon.description, icon.name).toMatch(/CC BY 4\.0/);
    }
  });

  test("Icon colours", () => {
    const allowed = new Set<string>([
      tokens.color.ink, tokens.color.white, tokens.color.state.blocked, tokens.illustration.iconLine,
    ]);
    const found = new Set<string>();
    const visit = (node: SvgNode) => {
      for (const [name, value] of Object.entries(node.attrs)) if (typeof value === "string" && value.startsWith("#")) found.add(`${name}=${value}`);
      for (const child of node.children) if (typeof child !== "string") visit(child);
    };
    EIP_ICONS.forEach((icon) => icon.nodes.forEach(visit));
    for (const entry of found) expect(allowed.has(entry.split("=")[1]), entry).toBe(true);
    expect(found.size).toBeGreaterThan(0);
  });

  // Change colour-roles, task 2.3 (ADR 0017, rule 5): the shape tells the role.
  test("Roles are white", () => {
    const fillOf = (name: string, match: (node: SvgNode) => boolean) => EIP_ICONS.find((icon) => icon.name === name)!.nodes.filter(match).map((node) => [node.attrs.fill, node.attrs.stroke]);
    const white = [["#FFFFFF", "#121212"]];
    expect(fillOf("channel-adapter", (node) => String(node.attrs.points).startsWith("14.00,4.00"))).toEqual(white);
    expect(fillOf("message-history", (node) => node.tag === "rect" && node.attrs.y === "31")).toEqual(white);
    expect(fillOf("transactional-client", (node) => node.tag === "ellipse")).toEqual(white);
    expect(fillOf("canonical-data-model", (node) => node.attrs.width === "1.9")).toEqual(Array.from({ length: 3 }, () => ["#D7D1C5", undefined]));
  });

  // Change neutral-pattern-icons (SW-421): a pattern is not healthy or in transition.
  test("Bodies are white", () => {
    const at = (name: string, match: (node: SvgNode) => boolean) => EIP_ICONS.find((icon) => icon.name === name)!.nodes.filter(match).map((node) => [node.attrs.fill, node.attrs.stroke]);
    const { white, ink, state } = tokens.color;
    const faces = EIP_ICONS.filter((icon) => icon.nodes.some((node) => node.attrs.rx === "3"));
    expect(faces).toHaveLength(19);
    for (const { name } of faces) for (const fill of at(name, (node) => node.attrs.rx === "3")) expect(fill, name).toEqual([white, ink]);
    expect(at("file-transfer", (node) => node.attrs.width === "11")).toEqual([[white, ink], [white, ink]]);
    expect(at("invalid-message-channel", (node) => String(node.attrs.points).startsWith("32.00,20.50"))).toEqual([[white, ink]]);
    expect(at("control-bus", (node) => node.tag === "polyline")).toEqual([["none", white]]);
    expect(EIP_ICONS.find((icon) => icon.name === "invalid-message-channel")!.description).toContain("above a warning sign");
    for (const value of [state.healthy, state.transitional, state.failure]) expect(JSON.stringify(EIP_ICONS)).not.toContain(value);
  });

  // A dead letter is blocked (ADR 0017), so its stop sign holds that state's colour, as in the notation.
  test("The stop sign is blocked", () => {
    const { nodes, description } = EIP_ICONS.find((icon) => icon.name === "dead-letter-channel")!;
    expect(nodes.filter((node) => String(node.attrs.points).startsWith("38.93,30.87")).map((node) => [node.attrs.fill, node.attrs.stroke])).toEqual([["#FF8A3D", "#121212"]]);
    expect(description).toContain("an orange stop sign");
    const users = EIP_ICONS.filter((icon) => JSON.stringify(icon.nodes).includes("#FF8A3D")).map((icon) => icon.name);
    expect(users).toEqual(["dead-letter-channel"]);
  });

  test("Unknown icon", () => {
    expect(() => eipIcon({ name: "message-bus", x: 0, y: 0 })).toThrow(RangeError);
    expect(() => eipIcon({ name: "message-bus", x: 0, y: 0 })).toThrow(`eipIcon: name: expected one of ${PUBLISHED_NAMES.join(", ")}, found "message-bus"`);
  });

  test("Recipient List geometry", () => {
    const [group] = eipIcon({ name: "recipient-list", x: 0, y: 0 }).body;
    const nodes = group.children as SvgNode[];
    const shape = nodes.map((node) => [node.tag, node.attrs.points ?? [node.attrs.x, node.attrs.y, node.attrs.width, node.attrs.height].join(" ")]);
    expect(shape).toEqual([
      ["rect", "6 4 52 30"],
      ["rect", "11 9 15 20"],
      ["polyline", "14,14 23,14"],
      ["polyline", "14,19 23,19"],
      ["polyline", "14,24 23,24"],
      ["polyline", "26,19.5 42,10"],
      ["polyline", "26,19.5 42,19.5"],
      ["polyline", "26,19.5 42,29"],
      ["polygon", "42.00,7.40 44.60,10.00 42.00,12.60 39.40,10.00"],
      ["polyline", "42,10 58,10"],
      ["polygon", "42.00,16.90 44.60,19.50 42.00,22.10 39.40,19.50"],
      ["polyline", "42,19.5 58,19.5"],
      ["polygon", "42.00,26.40 44.60,29.00 42.00,31.60 39.40,29.00"],
      ["polyline", "42,29 58,29"],
    ]);
    expect(nodes[0].attrs).toMatchObject({ rx: "3", fill: tokens.color.white, stroke: tokens.color.ink, "stroke-width": "2" });
    expect(nodes[1].attrs).toMatchObject({ fill: tokens.color.white, stroke: tokens.color.ink, "stroke-width": "1.5" });
    for (const node of nodes) expect(node.attrs.transform).toBeUndefined();
  });

  // Change seven-eip-icons (SW-280): the rows of its design, written out independently of the data.
  test("Geometry of the seven new icons", () => {
    const { ink, white } = tokens.color;
    const iconLine = tokens.illustration.iconLine;
    type Shape = [string, Record<string, string>];
    const stroked = (width: string) => ({ stroke: ink, "stroke-width": width });
    const round = { "stroke-linejoin": "round" };
    const rect = (x: number, y: number, w: number, h: number, extra: Record<string, string>): Shape => ["rect", { x: `${x}`, y: `${y}`, width: `${w}`, height: `${h}`, ...extra }];
    const face = rect(6, 4, 52, 30, { rx: "3", fill: white, ...stroked("2"), ...round });
    const app = (x: number, y: number, w: number, h: number) => rect(x, y, w, h, { fill: white, ...stroked("1.75"), ...round });
    const line = (points: string, width: string): Shape => ["polyline", { points, fill: "none", ...stroked(width), "stroke-linecap": "round", ...round }];
    const dot = (cx: string, cy: string, r: string): Shape => ["circle", { cx, cy, r, fill: ink }];
    const cylinder = (cx: number, top: number, bottom: number, rx: number, ry: number): Shape[] => [
      ["path", { d: `M${cx - rx},${top} V${bottom} A${rx},${ry} 0 0 0 ${cx + rx},${bottom} V${top} Z`, fill: iconLine, ...stroked("1.75"), ...round }],
      ["ellipse", { cx: `${cx}`, cy: `${top}`, rx: `${rx}`, ry: `${ry}`, fill: white, ...stroked("1.75") }],
    ];
    const arrow = (d: string, points: string): Shape[] => {
      const shaft = (stroke: string, width: string): Shape => ["path", { d, fill: "none", stroke, "stroke-width": width, "stroke-linecap": "butt", ...round }];
      return [
        ["g", {}],
        shaft(ink, "5.6"),
        ["polygon", { points, fill: ink, ...stroked("3"), ...round }],
        ["g", {}],
        shaft(iconLine, "2.6"),
        ["polygon", { points, fill: iconLine }],
      ];
    };
    const link = (d: string, stroke: string, width: string): Shape => ["path", { d, fill: "none", stroke, "stroke-width": width, "stroke-linecap": "butt", ...round }];
    const expected: Record<string, Shape[]> = {
      "control-bus": [
        rect(14, 5, 36, 29, { rx: "4", fill: iconLine, ...stroked("2"), ...round }),
        rect(18, 9, 23, 21, { rx: "2", fill: ink }),
        ["polyline", { points: "20,23 23,23 26,13 29,26 32,16 34.5,23 39,23", fill: "none", stroke: white, "stroke-width": "1.6", "stroke-linecap": "round", ...round }],
        dot("45.5", "23", "1.7"),
        dot("45.5", "29", "1.7"),
      ],
      "file-transfer": [
        app(2, 6, 11, 28),
        app(51, 6, 11, 28),
        ...arrow("M13,19.5 H17", "22.50,19.50 17.00,22.91 17.00,16.09"),
        ...arrow("M40,19.5 H44.5", "50.00,19.50 44.50,22.91 44.50,16.09"),
        ["path", { d: "M24,9 H40 V30 Q36,27 32,30 Q28,33 24,30 Z", fill: white, ...stroked("1.75"), ...round }],
        line("27,14.5 37,14.5", "1.5"),
        line("27,19.5 37,19.5", "1.5"),
        line("27,24.5 37,24.5", "1.5"),
      ],
      "message-history": [
        line("19.5,10 19.5,34.5", "1.5"),
        line("19.5,13.5 30.5,13.5", "1.5"),
        line("19.5,25 30.5,25", "1.5"),
        line("19.5,34.5 30.5,34.5", "1.5"),
        ["circle", { cx: "19.5", cy: "6", r: "4", fill: iconLine, ...stroked("1.75") }],
        rect(30.5, 8, 18, 11, { fill: white, ...stroked("1.5"), ...round }),
        line("30.5,8 39.5,14.5 48.5,8", "1.5"),
        rect(30.5, 21.5, 7, 7, { fill: white, ...stroked("1.5"), ...round }),
        rect(30.5, 31, 7, 7, { fill: white, ...stroked("1.5"), ...round }),
      ],
      "message-store": [face, ...cylinder(32, 11, 27, 10, 3.6)],
      "remote-procedure-invocation": [
        app(3, 6, 12, 28),
        app(49, 6, 12, 28),
        ...arrow("M15,13 H40", "48.00,13.00 40.00,17.80 40.00,8.20"),
        ...arrow("M24,27 H49", "16.00,27.00 24.00,22.20 24.00,31.80"),
      ],
      "shared-database": [
        link("M11,13 V18 H53 V13", ink, "4.6"),
        link("M32,13 V25", ink, "4.6"),
        link("M11,13 V18 H53 V13", iconLine, "2.4"),
        link("M32,13 V25", iconLine, "2.4"),
        app(3, 2, 16, 11),
        app(24, 2, 16, 11),
        app(45, 2, 16, 11),
        ...cylinder(32, 26, 35, 8, 2.8),
      ],
      "wire-tap": [
        face,
        line("11,16 53,16", "1.75"),
        dot("32", "16", "2.6"),
        line("32,16 32,24", "1.75"),
        ["polygon", { points: "32.00,30.00 29.00,23.50 35.00,23.50", fill: ink }],
      ],
    };
    const shapes = (nodes: readonly SvgNode[]): Shape[] => nodes.flatMap((node) => [[node.tag, node.attrs] as Shape, ...shapes(node.children as SvgNode[])]);
    expect(Object.keys(expected)).toEqual(NEW_NAMES);
    for (const name of NEW_NAMES) {
      const drawn = shapes(eipIcon({ name, x: 0, y: 0 }).body[0].children as SvgNode[]);
      expect(drawn, name).toEqual(expected[name]);
      for (const [tag, attrs] of drawn) {
        if (tag === "g") continue;
        const half = attrs.stroke === undefined ? 0 : Number(attrs["stroke-width"]) / 2;
        const [x0, y0, x1, y1] = bounds(tag, attrs);
        expect(x0 - half >= 0 && y0 - half >= 0 && x1 + half <= 64 && y1 + half <= 40, `${name} ${tag} ${JSON.stringify(attrs)}`).toBe(true);
      }
    }
  });

  test("A new icon on a name tag", () => {
    const drawn = JSON.stringify(nameTag({ hangX: 0, hangY: 0, cx: 0, top: 20, icon: "wire-tap" }));
    expect(drawn).toContain("32.00,30.00 29.00,23.50 35.00,23.50");
  });

  test("Placed without the outline", () => {
    expect(eipIcon({ name: "splitter", x: 10, y: 20, scale: 0.66 }).body[0].attrs).toEqual({ transform: "translate(10 20) scale(0.66)", stroke: "none" });
  });
});

// Written by scripts/freeze-eip-book-pieces.ts from d26f254, before any code (task 1.1).
type FrozenIcon = { name: string; title: string; description: string; nodes: SvgNode[] };
const frozenIcons = JSON.parse(readFileSync(new URL("../fixtures/eip-icons-0.14.1.json", import.meta.url), "utf8")) as FrozenIcon[];
const plain = (nodes: readonly SvgNode[]) => JSON.parse(JSON.stringify(nodes)) as SvgNode[];
const found = (icons: readonly { name: string; nodes: readonly SvgNode[] }[]) =>
  Object.fromEntries(icons.flatMap(({ name, nodes }) => (shadowIndexes(nodes).length ? [[name, shadowIndexes(nodes)]] : [])));

describe("EIP icons without offset shadows", () => {
  test("No offset shadow", () => {
    expect(EIP_ICONS).toHaveLength(34);
    expect(found(EIP_ICONS)).toEqual({});
  });

  test("Every face kept", () => {
    // `recipient-list` and the seven of change seven-eip-icons are newer than the frozen 0.14.1 data.
    const kept = EIP_ICONS.filter(({ name }) => name !== "recipient-list" && !NEW_NAMES.includes(name));
    expect(kept.map(({ name }) => name)).toEqual(frozenIcons.map(({ name }) => name));
    kept.forEach((icon, index) => {
      const before = frozenIcons[index];
      // The stop sign is orange since ADR 0017, the warning sign white since SW-421, and the descriptions say so.
      const description = before.description.replace("a red stop sign", "an orange stop sign").replace("a yellow warning sign", "a warning sign");
      expect({ title: icon.title, description: icon.description }, icon.name).toEqual({ title: before.title, description });
      const kept = before.nodes.filter((_node, i) => !SHADOWS_0_14_1[icon.name].includes(i));
      // The fills repainted since are those of "Roles are white", "Bodies are white" and "The stop sign is blocked"; everything else is the frozen node.
      const bars = (node: SvgNode) => icon.name === "canonical-data-model" && node.attrs.width === "1.9";
      const REPAINTED: Record<string, string> = { "#8FB2FF": "#FFFFFF", "#3DDC84": "#FFFFFF", "#FFD25A": "#FFFFFF", "#FF6B6B": icon.name === "dead-letter-channel" ? "#FF8A3D" : "#FFFFFF" };
      const expected = kept.map((node) => {
        const fill = bars(node) ? "#D7D1C5" : REPAINTED[String(node.attrs.fill)];
        return fill === undefined ? node : { ...node, attrs: { ...node.attrs, fill } };
      });
      expect(plain(icon.nodes), icon.name).toEqual(expected);
    });
  });

  test("A shadow is caught", () => {
    expect(Object.values(SHADOWS_0_14_1).flat()).toHaveLength(46);
    expect(found(frozenIcons)).toEqual(SHADOWS_0_14_1);
    // The frozen splitter without its shadow (node 0), then a copy of its face rect, ink, unstroked, moved by (2.5, 2.5), before the face.
    const [, face, ...rest] = frozenIcons.find(({ name }) => name === "splitter")!.nodes;
    expect(face.tag).toBe("rect");
    const { stroke: _stroke, "stroke-width": _width, ...faceAttrs } = face.attrs;
    const copy: SvgNode = { tag: "rect", attrs: { ...faceAttrs, x: String(Number(face.attrs.x) + 2.5), y: String(Number(face.attrs.y) + 2.5), fill: "#121212" }, children: [] };
    expect(shadowIndexes([face, ...rest])).toEqual([]);
    expect(shadowIndexes([copy, face, ...rest])).toEqual([0]);
    // What the rule leaves alone (code review round 1): moved by unequal amounts or more than 3, stroked, not ink, after
    // its twin, or a circle of another radius.
    const moved = (dx: number, dy: number, attrs: Record<string, string> = {}): SvgNode => ({ ...copy, attrs: { ...copy.attrs, x: String(Number(face.attrs.x) + dx), y: String(Number(face.attrs.y) + dy), ...attrs } });
    for (const other of [moved(2, 3), moved(3.5, 3.5), moved(2.5, 2.5, { stroke: "#121212" }), moved(2.5, 2.5, { fill: "#FFFFFF" })]) {
      expect(shadowIndexes([other, face, ...rest]), JSON.stringify(other.attrs)).toEqual([]);
    }
    expect(shadowIndexes([face, copy, ...rest])).toEqual([]);
    const dot = (cx: number, r: number): SvgNode => ({ tag: "circle", attrs: { cx: String(cx), cy: String(cx), r: String(r), fill: "#121212" }, children: [] });
    expect(shadowIndexes([dot(12, 4), dot(10, 4)])).toEqual([0]);
    expect(shadowIndexes([dot(12, 4), dot(10, 5)])).toEqual([]);
  });
});
