// The parts and the mechanisms of the circuit board (spec circuit-motion; change
// motherboard-parts, tasks 2.2 and 2.3; ADR 0018). Each is rendered to static
// markup, without Remotion or fonts, and read back as shapes.
import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import {
  Application,
  BoardShell,
  Caller,
  COLORS,
  CompactChip,
  DeadLetterQueue,
  Door,
  ExpansionSlot,
  ExternalSystem,
  LANES,
  Memory,
  Message,
  PART,
  PLACE,
  Queue,
  StateSign,
  StatusLine,
  Switch,
  Wait,
  type ApplicationProps,
  type CompactChipProps,
  type PartState,
} from "../../src/brand/circuit/index.ts";
import type { SvgNode } from "../../src/pieces/node.ts";
import { STATE_SIGN_KINDS, stateSign } from "../../src/pieces/state-sign.ts";
import { tokens } from "../../tokens/generated/tokens.ts";

const at = { x: 400, y: 200 };
const html = <P extends object>(type: FunctionComponent<P>, props: P) => renderToStaticMarkup(createElement(type, props));

type Shape = { tag: string; attrs: Record<string, string> };
const shapes = (markup: string): Shape[] =>
  [...markup.matchAll(/<(rect|circle|path|text|g)\b([^>]*)>/g)].map((m) => ({ tag: m[1]!, attrs: Object.fromEntries([...m[2]!.matchAll(/([a-z-]+)="([^"]*)"/gi)].map((a) => [a[1]!, a[2]!])) }));
const role = (markup: string, name: string) => shapes(markup).filter((shape) => shape.attrs["data-role"] === name);
const colours = (markup: string) => new Set([...markup.matchAll(/(?:fill|stroke)="(#[^"]+)"/g)].map((m) => m[1]!));
const words = (markup: string) => [...markup.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)].map((m) => ({ text: m[2]!, ...Object.fromEntries([...m[1]!.matchAll(/([a-z-]+)="([^"]*)"/gi)].map((a) => [a[1]!, a[2]!])) }) as Record<string, string> & { text: string });
const cells = (markup: string) => [...markup.matchAll(/data-cell="(\w+)"[^>]*><rect [^>]*?fill="([^"]+)"/g)].map((m) => [m[1], m[2]]);
/** Centre and scale of each sign drawn inside a part, and which sign it is. */
const signs = (markup: string) => {
  const inner = (kind: (typeof STATE_SIGN_KINDS)[number]) => /scale\([^)]*\)"[^>]*>(.*)<\/g>$/.exec(html(StateSign, { kind, x: 0, y: 0 }))![1]!;
  return [...markup.matchAll(/<g transform="translate\((-?[\d.]+) (-?[\d.]+)\) scale\([\d.]+\)" stroke="none">(.*?)<\/g>/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), kind: STATE_SIGN_KINDS.find((kind) => inner(kind) === m[3]) }));
};

/** The box of the points a path names; its arcs stay inside their ends in these drawings. */
function pathPoints(d: string): [number, number][] {
  const out: [number, number][] = [];
  let [x, y] = [0, 0];
  for (const [, command, rest] of d.matchAll(/([MLHVhvaA])([^MLHVhvaAZz]*)/g)) {
    const n = (rest!.match(/-?[\d.]+(?:e-?\d+)?/g) ?? []).map(Number);
    if (command === "M" || command === "L") [x, y] = [n[0]!, n[1]!];
    else if (command === "H") x = n[0]!;
    else if (command === "V") y = n[0]!;
    else if (command === "h") x += n[0]!;
    else if (command === "v") y += n[0]!;
    else if (command === "a") [x, y] = [x + n[5]!, y + n[6]!];
    out.push([x, y]);
  }
  return out;
}

/** The box of some shapes on the centre line of their outlines. */
function boxOf(list: Shape[]) {
  const points = list.flatMap(({ tag, attrs }): [number, number][] => {
    const n = (name: string) => Number(attrs[name] ?? 0);
    if (tag === "rect") return [[n("x"), n("y")], [n("x") + n("width"), n("y") + n("height")]];
    if (tag === "circle") return [[n("cx") - n("r"), n("cy") - n("r")], [n("cx") + n("r"), n("cy") + n("r")]];
    return pathPoints(attrs.d!);
  });
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}

describe("Sizes of the parts", () => {
  test("Sizes of the sheet", () => {
    expect(PART).toEqual({
      message: { w: 38, h: 30 },
      numbered: { w: 54, h: 38 },
      caller: { w: 90, h: 68 },
      application: { minW: 172, minH: 172, pin: 15 },
      external: { w: 108, h: 96 },
      queue: { minW: 204, maxW: 250, h: 76 },
      latch: { w: 18, h: 84 },
      memory: { minW: 112, maxW: 260, h: 68 },
      wait: { w: 112, h: 84 },
      switch: { length: 128, bar: 15, contact: 17, angle: 36 },
      door: { length: 105, plate: 17, slide: 26, wideSlide: 34 },
      compactChip: { w: 176, narrow: 140, h: 104, pin: 11 },
      slot: { w: 42, h: 352 },
      questionSheet: { top: 40, step: 46 },
      codeScreen: { lines: 6 },
      folder: { w: 118, h: 86 },
    });
  });

  test.each([
    ["message", html(Message, at), 38, 30],
    ["numbered message", html(Message, { ...at, number: "42" }), 54, 38],
    ["caller", html(Caller, at), 90, 68],
    ["application", html(Application, at), 172, 172],
    ["large application", html(Application, { ...at, w: 440, h: 372 }), 440, 372],
    ["external system", html(ExternalSystem, at), 108, 96],
    ["narrow queue", html(Queue, { ...at, w: 204 }), 204, 76],
    ["wide queue", html(Queue, { ...at, w: 250 }), 250, 76],
    ["dead letter queue", html(DeadLetterQueue, at), 250, 76],
    ["narrow memory", html(Memory, { ...at, cells: [false, false], w: 112 }), 112, 68],
    ["wide memory", html(Memory, { ...at, cells: [false, false, false], w: 260 }), 260, 68],
    ["wait", html(Wait, at), 112, 84],
    ["compact chip", html(CompactChip, at), 140, 104],
    ["compact chip with cells", html(CompactChip, { ...at, kept: [null] }), 176, 104],
  ])("Each part at its size: %s", (_, markup, w, h) => {
    const box = boxOf(role(markup, "body"));
    expect(box.w).toBeCloseTo(w, 6);
    expect(box.h).toBeCloseTo(h, 6);
    expect(box.x + box.w / 2).toBeCloseTo(0, 6);
    expect(box.y + box.h / 2).toBeCloseTo(0, 6);
    expect(markup).toMatch(/data-part="[\w-]+" transform="translate\(400 200\)"/);
  });

  test("Each part at its size: expansion slot", () => {
    const markup = html(ExpansionSlot, { x: 400 });
    expect(boxOf(role(markup, "body"))).toEqual({ x: -21, y: -176, w: 42, h: 352 });
    expect(markup).toContain(`data-part="expansion-slot" transform="translate(400 ${PLACE.flowY})"`);
  });

  test("Each mechanism at its size", () => {
    const closed = html(Switch, { ...at, state: "closed" });
    const contacts = role(closed, "contact").map(({ attrs }) => [Number(attrs.cx), Number(attrs.r)]);
    expect(contacts).toEqual([[0, 17], [128, 17]]);
    expect(closed).toMatch(/<path d="M 0 0 H 128"[^>]*stroke-width="15"/);
    const plates = role(html(Door, { ...at, open: 0 }), "plate");
    expect(plates.map(({ attrs }) => attrs["stroke-width"])).toEqual(["17", "17"]);
    expect(boxOf(plates).h + 17).toBe(105);
  });
});

describe("How a part is drawn", () => {
  test("A part at rest", () => {
    const states = new Set<string>(Object.values(tokens.color.state));
    const all = [
      html(Message, at),
      html(Message, { ...at, number: "42", state: "returning" }),
      html(Caller, { ...at, name: "Client" }),
      html(Application, { ...at, name: "Order Service" }),
      html(ExternalSystem, { ...at, name: "ERP" }),
      html(Queue, { ...at, messages: 2 }),
      html(DeadLetterQueue, at),
      html(Memory, { ...at, cells: [true, "42", false] }),
      html(Wait, at),
      html(CompactChip, { ...at, name: "Payment", kept: ["1", null] }),
      html(ExpansionSlot, { x: 400, name: "order-created" }),
      html(Switch, { ...at, state: "closed" }),
      html(Door, { ...at, open: 0.5 }),
    ];
    for (const markup of all) {
      for (const colour of colours(markup)) expect(states.has(colour), markup).toBe(false);
      expect(markup).not.toMatch(/filter|[gG]radient/);
    }
  });
});

/** One tag per line, so a changed drawing shows as a small diff. */
const drawing = (markup: string) => markup.replace(/></g, ">\n<");

describe("How a part is drawn", () => {
  const origin = { x: 0, y: 0 };
  const given: Record<string, string> = {
    board: html(BoardShell, { ground: { capacitors: [{ x: 700, y: 60, count: 2 }], resistors: [{ x: 700, y: 420, count: 4 }] } }),
    "status line": html(StatusLine, { text: "READY" }),
    message: html(Message, origin),
    "message, numbered": html(Message, { ...origin, number: "42" }),
    "message, blocked": html(Message, { ...origin, number: "42", state: "blocked" }),
    "message, returning": html(Message, { ...origin, state: "returning" }),
    caller: html(Caller, { x: 110, y: 236, name: "Client" }),
    application: html(Application, { ...origin, name: ["Invoice", "consumer"] }),
    "application, large": html<ApplicationProps>(Application, { x: 462, y: 250, w: 440, h: 372, name: "Order Service", namePlace: "top" }),
    "application, healthy event": html<ApplicationProps>(Application, { ...origin, name: "Orders", state: "healthy", event: true }),
    "application, after a failure": html<ApplicationProps>(Application, { ...origin, name: "Orders", state: "failure" }),
    "application, failure event": html<ApplicationProps>(Application, { ...origin, name: "Orders", state: "failure", event: true }),
    "application, after a success": html<ApplicationProps>(Application, { ...origin, name: "Orders", state: "healthy" }),
    system: html(ExternalSystem, { x: 836, y: 236, name: "ERP" }),
    "system, failure event": html(ExternalSystem, { x: 836, y: 236, name: "ERP", state: "failure", event: true }),
    "system, healthy event": html(ExternalSystem, { x: 836, y: 236, state: "healthy", event: true }),
    "system, transitional event": html(ExternalSystem, { x: 836, y: 236, state: "transitional", event: true }),
    "system, blocked event": html(ExternalSystem, { x: 836, y: 236, state: "blocked", event: true }),
    "system, after a failure": html(ExternalSystem, { x: 836, y: 236, state: "failure" }),
    queue: html(Queue, { ...origin, messages: 2, name: "invoice queue" }),
    "queue, narrow": html(Queue, { ...origin, w: 204, messages: 1 }),
    "dead letter queue": html(DeadLetterQueue, { ...origin, name: "DLQ" }),
    "dead letter queue, held": html(DeadLetterQueue, { ...origin, messages: 1 }),
    "memory, counting": html(Memory, { ...origin, cells: [true, false] }),
    "memory, keeping": html(Memory, { ...origin, cells: ["42", false, false], name: "Processed IDs" }),
    wait: html(Wait, origin),
    "compact chip": html(CompactChip, { ...origin, name: "Payment" }),
    "compact chip, keeping": html(CompactChip, { ...origin, name: "Subscriber A", kept: ["1", "2", null] }),
    "compact chip, healthy event": html(CompactChip, { ...origin, name: "Payment", state: "healthy", event: true }),
    "compact chip, after a success": html(CompactChip, { ...origin, name: "Payment", state: "healthy" }),
    "compact chip, failure event": html(CompactChip, { ...origin, name: "Payment", state: "failure", event: true }),
    "compact chip, after a failure": html(CompactChip, { ...origin, name: "Payment", state: "failure" }),
    "expansion slot": html(ExpansionSlot, { x: 286, name: ["Publish-Subscribe", "Channel"] }),
    "switch, closed": html(Switch, { ...origin, state: "closed" }),
    "switch, open": html(Switch, { ...origin, state: "open" }),
    "switch, test": html(Switch, { ...origin, state: "test" }),
    "door, closed": html(Door, { ...origin, open: 0 }),
    "door, open": html(Door, { ...origin, open: 1 }),
    "door, vertical and wide": html(Door, { ...origin, open: 1, trace: "vertical", wide: true }),
  };

  // A change here is a change the owner approves from renders (AGENTS.md); then `vitest -u`.
  test.each(Object.entries(given))("The approved drawing: %s", (_, markup) => {
    expect(drawing(markup)).toMatchSnapshot();
  });

  test("The same outside the board", () => {
    // With no fill of its own a shape would take black from a plain `svg`.
    for (const [name, markup] of Object.entries(given)) if (markup.includes("data-part")) expect(markup, name).toMatch(/data-part="[\w-]+"[^>]* fill="none"/);
  });
});

describe("Name of a part", () => {
  test("A name in two lines", () => {
    const drawn = words(html(ExternalSystem, { x: 836, y: 236, name: ["Payment", "provider"] }));
    expect(drawn.map((w) => [w.text, w.x, w.y, w["text-anchor"], w["font-size"], w["font-weight"], w.fill])).toEqual([
      ["Payment", "836", "316", "middle", "26", "700", COLORS.text],
      ["provider", "836", "344", "middle", "26", "700", COLORS.text],
    ]);
  });

  test("Faces of the words", () => {
    const face = (markup: string) => /font-family:([^,"]+)/.exec(markup.replaceAll("&#x27;", "'"))![1]!.trim();
    const first = (stack: string) => stack.split(",")[0]!.trim();
    expect(face(html(Caller, { ...at, name: "Client" }))).toBe(first(tokens.font.sans));
    expect(face(html(Message, { ...at, number: "42" }))).toBe(first(tokens.font.mono));
    expect(face(html(Memory, { ...at, cells: ["42", false, false] }))).toBe(first(tokens.font.mono));
    expect(face(html(StatusLine, { text: "READY" }))).toBe(first(tokens.font.mono));
    expect(words(html(Caller, { x: 110, y: 236, name: "Client" })).map((w) => [w.x, w.y])).toEqual([["110", "316"]]);
  });

  test("Names of the sticks", () => {
    const [queue] = words(html(Queue, { x: 180, y: 176, name: "invoice queue" }));
    expect([queue!.x, queue!.y, queue!["text-anchor"]]).toEqual(["180", "118", "middle"]);
    const [dead] = words(html(DeadLetterQueue, { x: 194, y: 420, name: "DLQ" }));
    expect([dead!.x, dead!.y, dead!["text-anchor"]]).toEqual(["362", "429", "start"]);
    // Two lines end where one does, above the stick.
    expect(words(html(Queue, { x: 180, y: 176, name: ["a", "b"] })).map((w) => w.y)).toEqual(["90", "118"]);
    expect(words(html(Memory, { ...at, cells: [false, false], name: "IDs" })).map((w) => [w.x, w.y])).toEqual([["400", "270"]]);
  });

  test("Two lines inside an application", () => {
    expect(words(html(Application, { x: 512, y: 176, name: ["Invoice", "consumer"] })).map((w) => w.y)).toEqual(["171", "199"]);
    expect(words(html(Application, { x: 512, y: 176, name: "Invoice" })).map((w) => w.y)).toEqual(["185"]);
  });

  test("No name", () => {
    const { x, y } = at;
    for (const markup of [html(Caller, { x, y }), html(ExternalSystem, { x, y }), html(Queue, { x, y }), html(DeadLetterQueue, { x, y }), html(Application, { x, y }), html(Memory, { x, y, cells: [true, false] })]) {
      expect(words(markup)).toEqual([]);
    }
  });
});

describe("State of an application and a system", () => {
  const body = (markup: string) => role(markup, "body")[0]!.attrs;

  test("The current event", () => {
    const markup = html(ExternalSystem, { ...at, name: "ERP", state: "failure", event: true });
    expect([body(markup).fill, body(markup).stroke]).toEqual([COLORS.err, COLORS.line]);
    const [socket] = role(markup, "socket");
    expect([socket!.attrs.stroke, socket!.attrs.fill]).toEqual([COLORS.ink, COLORS.white]);
    expect(words(markup)[0]!.fill).toBe(COLORS.text);
    expect(signs(markup)).toEqual([{ x: 54, y: -48, kind: "failure" }]);
  });

  test("The event on an application", () => {
    for (const [state, fill] of [["healthy", COLORS.ok], ["failure", COLORS.err]] as const) {
      const markup = html<ApplicationProps>(Application, { ...at, name: "Orders", state, event: true });
      expect([body(markup).fill, words(markup)[0]!.fill]).toEqual([fill, COLORS.ink]);
      expect(signs(markup)).toEqual([{ x: 86, y: -86, kind: state }]);
    }
  });

  test("After the event", () => {
    const markup = html(ExternalSystem, { ...at, state: "failure" });
    expect(body(markup).fill).toBe(COLORS.body);
    expect(signs(markup)).toEqual([{ x: 54, y: -48, kind: "failure" }]);
  });

  test("An event with no state", () => {
    expect(html(ExternalSystem, { ...at, event: true })).toBe(html(ExternalSystem, at));
    expect(html<ApplicationProps>(Application, { ...at, event: true })).toBe(html<ApplicationProps>(Application, at));
  });
});

describe("Signs of the board", () => {
  test("Same signs as the pieces", () => {
    const toMarkup = (node: SvgNode | string): string =>
      typeof node === "string" ? node : `<${node.tag}${Object.entries(node.attrs).map(([key, value]) => ` ${key}="${value}"`).join("")}>${node.children.map(toMarkup).join("")}</${node.tag}>`;
    // The same shapes in the same order, whatever the order of the attributes.
    const normal = (markup: string) => shapes(markup).map(({ tag, attrs }) => [tag, Object.entries(attrs).sort(([a], [b]) => a.localeCompare(b))]);
    for (const kind of STATE_SIGN_KINDS) {
      const [piece] = stateSign({ kind, cx: 30, cy: 40, r: 18 }).body;
      expect(normal(html(StateSign, { kind, x: 30, y: 40 })), kind).toEqual(normal(toMarkup(piece!)));
    }
  });
});

describe("Message", () => {
  const card = (markup: string) => role(markup, "body")[0]!.attrs;

  test("A message and a numbered one", () => {
    const plain = html(Message, at);
    expect([card(plain).width, card(plain).height, card(plain).fill]).toEqual(["38", "30", COLORS.white]);
    expect(plain).toMatch(/<path d="M -11 -6 h 22 M -11 6 h 13"/);
    const numbered = html(Message, { ...at, number: "42" });
    expect([card(numbered).width, card(numbered).height]).toEqual(["54", "38"]);
    expect(words(numbered).map((w) => [w.text, w.fill, w["font-size"]])).toEqual([["42", COLORS.ink, "24"]]);
  });

  test("Blocked and returning", () => {
    const blocked = html(Message, { ...at, number: "42", state: "blocked" });
    expect(card(blocked).fill).toBe(COLORS.blocked);
    expect(signs(blocked)).toEqual([{ x: 33, y: -26, kind: "blocked" }]);
    const returning = html(Message, { ...at, state: "returning" });
    expect(card(returning).fill).toBe(COLORS.white);
    expect(signs(returning)).toEqual([{ x: 25, y: -22, kind: "nack" }]);
  });

  test("A number that does not fit", () => {
    for (const number of ["", "1234"]) {
      expect(() => html(Message, { ...at, number })).toThrow(RangeError);
      expect(() => html(Message, { ...at, number })).toThrow(`number must have 1 to 3 characters, found "${number}"`);
    }
  });
});

describe("Caller and external system", () => {
  test("Cables reach the edges", () => {
    expect(html(Caller, { x: 110, y: 236 })).toContain('d="M 0 236 H 65"');
    expect(html(ExternalSystem, { x: 836, y: 236 })).toContain('d="M 890 236 H 960"');
  });

  test("Each state of a system", () => {
    const fills: Record<PartState, string> = { healthy: COLORS.ok, transitional: COLORS.warn, blocked: COLORS.blocked, failure: COLORS.err };
    for (const [state, fill] of Object.entries(fills) as [PartState, string][]) {
      const markup = html(ExternalSystem, { ...at, state, event: true });
      expect([role(markup, "body")[0]!.attrs.fill, signs(markup)[0]!.kind]).toEqual([fill, state]);
    }
  });
});

describe("Application", () => {
  const pins = (w: number, h: number) =>
    [...role(html(Application, { ...at, w, h }), "pins")[0]!.attrs.d!.matchAll(/M (-?[\d.]+) (-?[\d.]+) ([hv]) (-?\d+)/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), way: `${m[3]}${m[4]}` }));

  test("Pins on four sides", () => {
    const counts = [[172, 172], [440, 372]].map(([w, h]) => {
      const all = pins(w!, h!);
      const sides = ["v-15", "v15", "h-15", "h15"].map((way) => all.filter((pin) => pin.way === way).map((pin) => (way[0] === "v" ? pin.x : pin.y)));
      for (const [i, side] of sides.entries()) {
        const length = i < 2 ? w! : h!;
        expect([side[0], side.at(-1)]).toEqual([20 - length / 2, length / 2 - 20]);
        const gaps = side.slice(1).map((value, k) => value - side[k]!);
        for (const gap of gaps) expect(gap).toBeCloseTo(gaps[0]!, 6);
      }
      return all.length;
    });
    expect(counts[1]).toBeGreaterThan(counts[0]!);
  });

  test("Name at the top", () => {
    const [name] = words(html<ApplicationProps>(Application, { x: 462, y: 250, w: 440, h: 372, name: "Order Service", namePlace: "top" }));
    expect([name!.x, name!.y, name!["text-anchor"]]).toEqual(["462", "102", "middle"]);
  });

  test("A chip with a pattern has no state", () => {
    const rest: ApplicationProps = { ...at, w: 440, h: 372, name: "Order Service", namePlace: "top" };
    // @ts-expect-error a chip with a pattern on it takes no state
    const held: ApplicationProps = { ...rest, namePlace: "top", state: "failure", event: true };
    expect(html(Application, held)).toBe(html(Application, rest));
  });
});

describe("Queue and dead letter queue", () => {
  const empty = ["empty", "none"];

  test("Cells fill from the exit", () => {
    const full = ["full", COLORS.white];
    expect(cells(html(Queue, { ...at, messages: 2 }))).toEqual([empty, empty, empty, full, full]);
    expect(cells(html(Queue, { ...at, messages: 7 }))).toEqual([full, full, full, full, full]);
    expect(cells(html(Queue, at))).toEqual([empty, empty, empty, empty, empty]);
  });

  test("A message held", () => {
    const held = ["full", COLORS.blocked];
    const draw = (messages: number) => html(DeadLetterQueue, { ...at, messages });
    for (const messages of [0, 1, 7]) {
      const latches = role(draw(messages), "latch").map(({ attrs }) => [attrs.x, attrs.y, attrs.width, attrs.height].map(Number));
      expect(latches).toEqual([[-145, -32, 18, 84], [127, -32, 18, 84]]);
    }
    expect([cells(draw(0)), signs(draw(0))]).toEqual([[empty, empty, empty, empty, empty], []]);
    expect([cells(draw(1)), signs(draw(1))]).toEqual([[empty, empty, empty, empty, held], [{ x: 125, y: -38, kind: "blocked" }]]);
    expect([cells(draw(7)), signs(draw(7)).length]).toEqual([[held, held, held, held, held], 1]);
  });
});

describe("Lanes of the board", () => {
  test("Three parts on the lanes", () => {
    expect(LANES).toEqual([92, 236, 380]);
    expect(LANES[1]).toBe(PLACE.flowY);
    const half = PART.compactChip.h / 2;
    expect(LANES[0] - half).toBeGreaterThan(0);
    expect(LANES[2] + half).toBeLessThan(540);
    for (const i of [0, 1] as const) expect(LANES[i + 1]! - half - (LANES[i] + half)).toBeGreaterThanOrEqual(40);
  });
});

describe("Compact chip", () => {
  const draw = (props: Partial<CompactChipProps>) => html(CompactChip, { ...at, name: "Invoicing", ...props });
  const body = (markup: string) => role(markup, "body")[0]!.attrs;

  test("A name alone, and with cells", () => {
    const alone = draw({});
    expect([body(alone).width, cells(alone), words(alone).map((w) => [w.text, w.y, w["font-size"]])]).toEqual(["140", [], [["Invoicing", "9", "26"]]]);
    expect(role(alone, "pins")[0]!.attrs.d!.match(/M /g)).toHaveLength(10);
    const kept = draw({ kept: ["1", null, null] });
    expect(body(kept).width).toBe("176");
    expect(cells(kept)).toEqual([["kept", COLORS.white], ["empty", "none"], ["empty", "none"]]);
    expect(words(kept).map((w) => [w.text, w.y, w["font-size"], w.fill])).toEqual([["Invoicing", "-14", "26", COLORS.text], ["1", "8", "24", COLORS.ink]]);
  });

  test("State of a compact chip", () => {
    const sign = [{ x: 70, y: -52, kind: "failure" }];
    const now = draw({ state: "failure", event: true });
    expect([body(now).fill, body(now).stroke, words(now)[0]!.fill, signs(now)]).toEqual([COLORS.err, COLORS.line, COLORS.ink, sign]);
    const after = draw({ state: "failure" });
    expect([body(after).fill, words(after)[0]!.fill, signs(after)]).toEqual([COLORS.body, COLORS.text, sign]);
    expect(draw({ event: true })).toBe(draw({}));
    expect(body(draw({ state: "healthy", event: true })).fill).toBe(COLORS.ok);
  });

  test("A chip with cells has no state", () => {
    const rest: CompactChipProps = { ...at, name: "Invoicing", kept: ["1", null] };
    // @ts-expect-error a chip with cells takes no state
    const held: CompactChipProps = { ...rest, kept: ["1", null], state: "failure", event: true };
    expect(html(CompactChip, held)).toBe(html(CompactChip, rest));
  });

  test("Cells that do not fit", () => {
    for (const [kept, found] of [[[], "0"], [["1", "2", "3", "4"], "4"], [[""], '""'], [[null, "123"], '"123"']] as const) {
      expect(() => draw({ kept })).toThrow(RangeError);
      expect(() => draw({ kept })).toThrow(new RegExp(`kept.*found ${found}$`));
    }
    expect(words(draw({ kept: ["42"] }))).toHaveLength(2);
  });
});

describe("Expansion slot", () => {
  test("One contact in and three out", () => {
    const markup = html(ExpansionSlot, { x: 286 });
    const on = (name: string) => role(markup, name).map(({ attrs }) => [286 + Number(attrs.cx), PLACE.flowY + Number(attrs.cy)]);
    expect(on("input")).toEqual([[265, 236]]);
    expect(on("output")).toEqual([[307, 92], [307, 236], [307, 380]]);
  });

  test("Name of the slot", () => {
    expect(words(html(ExpansionSlot, { x: 286, name: ["Publish-Subscribe", "Channel"] })).map((w) => [w.x, w.y, w["text-anchor"]])).toEqual([["250", "372", "end"], ["250", "400", "end"]]);
  });

  test("No name on the slot", () => {
    expect(words(html(ExpansionSlot, { x: 286 }))).toEqual([]);
  });
});

describe("Memory", () => {
  test("Counting and keeping", () => {
    expect(cells(html(Memory, { ...at, cells: [true, false] }))).toEqual([["full", COLORS.line], ["empty", "none"]]);
    const kept = html(Memory, { ...at, cells: ["42", false, false] });
    expect(cells(kept)).toEqual([["kept", COLORS.white], ["empty", "none"], ["empty", "none"]]);
    expect(words(kept).map((w) => [w.text, w.fill, w["font-size"]])).toEqual([["42", COLORS.ink, "22"]]);
  });

  test("A text that does not fit", () => {
    for (const [text, rest] of [["42", { w: 112 }], ["12345", { w: 260 }], ["", {}]] as const) {
      const draw = () => html(Memory, { ...at, cells: [text, false, false], ...rest });
      expect(draw).toThrow(RangeError);
      expect(draw).toThrow(new RegExp(`cells.*found "${text}"`));
    }
    expect(words(html(Memory, { ...at, cells: ["42", false], w: 112 }))).toHaveLength(1);
    expect(words(html(Memory, { ...at, cells: ["1234", false, false], w: 260 }))).toHaveLength(1);
  });
});

describe("Wait", () => {
  test("The hand turns", () => {
    const draw = (turn: number) => html(Wait, { ...at, turn });
    const turned = [0, 0.25, 1].map((turn) => role(draw(turn), "minute")[0]!.attrs.transform);
    expect(turned).toEqual(["rotate(0)", "rotate(90)", "rotate(360)"]);
    expect(draw(0.25).replace("rotate(90)", "rotate(0)")).toBe(draw(0));
  });
});

describe("Switch", () => {
  const bar = (markup: string) => {
    const [, rotated, inner] = /data-role="bar" transform="rotate\((-?[\d.]+)\)">(.*?)<\/g>/.exec(markup)!;
    return { angle: Number(rotated), strokes: shapes(inner!).map(({ attrs }) => [attrs.stroke, attrs["stroke-width"]]) };
  };

  test("The three states", () => {
    const [closed, open, inTest] = (["closed", "open", "test"] as const).map((state) => html(Switch, { ...at, state }));
    expect(bar(closed!)).toEqual({ angle: 0, strokes: [[COLORS.lit, "15"]] });
    expect(signs(closed!)).toEqual([]);
    expect(bar(open!)).toEqual({ angle: -36, strokes: [[COLORS.lit, "24"], [COLORS.blocked, "15"]] });
    expect(signs(open!).map((s) => s.kind)).toEqual(["blocked"]);
    expect(role(open!, "contact").map(({ attrs }) => attrs.fill)).toEqual([COLORS.blocked, COLORS.body]);
    expect(bar(inTest!)).toEqual({ angle: 0, strokes: [[COLORS.lit, "24"], [COLORS.warn, "15"]] });
    expect(signs(inTest!)).toEqual([{ x: 64, y: -36, kind: "transitional" }]);
  });

  test("Half way up", () => {
    const markup = html(Switch, { ...at, state: "open", lift: 0.5 });
    expect(bar(markup).angle).toBe(-18);
    const [sign] = signs(markup);
    expect(sign!.x).toBeCloseTo(128 * Math.cos(Math.PI / 10), 6);
    expect(sign!.y).toBeCloseTo(-128 * Math.sin(Math.PI / 10), 6);
  });
});

describe("Door", () => {
  /** Distance between the round ends of the two plates; below 0 they overlap. */
  const gap = (markup: string) => {
    const [a, b] = role(markup, "plate").map((plate) => boxOf([plate]));
    return b!.y - (a!.y + a!.h) - 17;
  };

  test("Closed and open", () => {
    expect(gap(html(Door, { ...at, open: 0 }))).toBeLessThanOrEqual(0);
    const open = gap(html(Door, { ...at, open: 1 }));
    expect(open).toBe(49);
    expect(open).toBeGreaterThanOrEqual(PART.message.w + 10);
    expect(gap(html(Door, { ...at, open: 0.5 }))).toBe(23);
    expect(gap(html(Door, { ...at, open: 1, trace: "vertical" }))).toBe(49);
  });

  test("A numbered message on a vertical trace", () => {
    const markup = html(Door, { ...at, trace: "vertical", wide: true, open: 1 });
    expect(markup).toContain('transform="translate(400 200) rotate(90)"');
    expect(gap(markup)).toBe(65);
    expect(gap(markup)).toBeGreaterThanOrEqual(PART.numbered.w + 10);
  });
});

describe("Values a part refuses", () => {
  const two = [false, false];
  const given: [string, (value: number) => string, number[], number[]][] = [
    ["w", (w) => html(Application, { ...at, w }), [171], [172]],
    ["h", (h) => html(Application, { ...at, h }), [171], [172]],
    ["w", (w) => html(Queue, { ...at, w }), [203, 251], [204, 250]],
    ["w", (w) => html(DeadLetterQueue, { ...at, w }), [203, 251], [204, 250]],
    ["w", (w) => html(Memory, { ...at, cells: two, w }), [111, 261], [112, 260]],
    ["messages", (messages) => html(Queue, { ...at, messages }), [-1, 1.5], [0]],
    ["messages", (messages) => html(DeadLetterQueue, { ...at, messages }), [-1, 1.5], [0]],
    ["turn", (turn) => html(Wait, { ...at, turn }), [-0.1], [0]],
    ["open", (open) => html(Door, { ...at, open }), [-0.1, 1.1], [0, 1]],
    ["lift", (lift) => html(Switch, { ...at, state: "open", lift }), [-0.1, 1.1], [0, 1]],
  ];

  test("Out of range", () => {
    for (const [prop, draw, refused] of given) {
      for (const value of [...refused, Number.NaN, Number.POSITIVE_INFINITY]) {
        expect(() => draw(value), `${prop} ${value}`).toThrow(RangeError);
        expect(() => draw(value)).toThrow(new RegExp(`${prop} must be .*found ${value}`));
      }
    }
    for (const cells of [[], [true], [true, true, true, true], [true, true, true, true, true]]) expect(() => html(Memory, { ...at, cells })).toThrow(`cells must be 2 or 3, found ${cells.length}`);
  });

  test("At the limits", () => {
    for (const [prop, draw, , drawn] of given) for (const value of drawn) expect(draw(value), `${prop} ${value}`).toContain("data-part");
  });
});
