// The circuit timeline engine (spec circuit-motion: "Timeline moves and lit
// traces", "Timeline frames and state", "Parallel packets", "Camera moves in
// the timeline", "Trace back to idle"; changes circuit-motion, motherboard-parts).
import { describe, expect, test } from "vitest";
import { Builder, cameraFor, L1_CAMERA, type Point, type TraceMap } from "../../src/brand/circuit/index.ts";

type Live = { lit: boolean; lift?: number };
type Id = "a" | "b";

const pattern = { x: 292, y: 122, w: 340, h: 260 };
const make = () => new Builder<string, Id, Live>("start", { a: 0, b: 0 }, { lit: false }, pattern);

function onSegment(p: Point, a: Point, b: Point): boolean {
  const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (Math.abs(cross) / len > 1e-6) return false;
  const dot = (p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y);
  return dot >= -1e-6 && dot <= len * len + 1e-6;
}
const onPath = (p: Point, points: Point[]) => points.slice(1).some((b, i) => onSegment(p, points[i]!, b));

const P1 = [
  { x: 0, y: 0 },
  { x: 40, y: 0 },
  { x: 40, y: 40 },
];
const P2 = [
  { x: 40, y: 40 },
  { x: 0, y: 40 },
];

describe("Timeline moves and lit traces", () => {
  test("Packet stays on the path and traces never dim", () => {
    const b = make();
    b.move(P1, 10, "a");
    const first = b.frames.length;
    expect(b.traces.a).toBe(1);
    b.move(P2, 10, "a");
    for (const [i, frame] of b.frames.entries()) {
      expect(onPath(frame.packet!, i < first ? P1 : P2)).toBe(true);
      if (i > 0) expect(frame.traces.a).toBeGreaterThanOrEqual(b.frames[i - 1]!.traces.a);
    }
  });

  test("Reveal by path", () => {
    const b = make();
    b.move(P1, 10, "a", "path");
    const middle = b.frames.findIndex((f) => f.packet!.x === 40 && f.packet!.y === 0);
    expect(b.frames[middle]!.traces.a).toBe(0.5);
  });

  test("Reveal by segment", () => {
    const b = make();
    b.move(P1, 10, "a");
    const middle = b.frames.findIndex((f) => f.packet!.x === 40 && f.packet!.y === 0);
    expect(b.frames[middle]!.traces.a).toBe(1);
  });

  test("Invalid move", () => {
    const b = make();
    expect(() => b.move(P1, 0, "a")).toThrow(RangeError);
    expect(() => b.move(P1, 0, "a")).toThrow(/speed/);
    expect(() => b.moveAll([{ points: P1 }], Number.NaN)).toThrow(/speed/);
    b.move([{ x: 1, y: 1 }], 10, "a");
    expect(b.frames).toHaveLength(0);
    expect(b.traces.a).toBe(0);
  });

  test("Zero-length path by path", () => {
    const b = make();
    b.move([{ x: 5, y: 5 }, { x: 5, y: 5 }], 10, "a", "path");
    expect(b.frames.every((f) => f.traces.a === 1)).toBe(true);
  });

  test("Short segment", () => {
    const b = make();
    b.move([{ x: 0, y: 0 }, { x: 3, y: 0 }], 10);
    expect(b.frames).toHaveLength(4);
  });
});

// Change motherboard-parts (SW-411), task 2.4; ADR 0018, behaviour rule 3.
describe("Trace back to idle", () => {
  test("The trace beyond an open switch", () => {
    const b = make();
    b.move(P1, 10, "a");
    b.move(P2, 10, "b");
    const before = structuredClone(b.frames);
    b.clear("b");
    b.hold(1);
    expect(b.frames.at(-1)!.traces).toEqual({ a: 1, b: 0 });
    expect(b.frames.slice(0, -1)).toEqual(before);
    b.clear("b", "a");
    b.hold(1);
    expect(b.frames.at(-1)!.traces).toEqual({ a: 0, b: 0 });
  });

  test("Lit again", () => {
    const b = make();
    b.move(P2, 10, "b");
    b.clear("b");
    const from = b.frames.length;
    b.move(P2, 10, "b");
    const values = b.frames.slice(from).map((frame) => frame.traces.b);
    expect(values).toEqual([0.25, 0.5, 0.75, 1]);
  });
});

describe("Timeline frames and state", () => {
  test("Handling a call", () => {
    const b = make();
    const exit = { x: 7, y: 8 };
    b.handle(exit);
    expect(b.frames).toHaveLength(6);
    expect(b.frames.slice(0, 5).every((f) => f.packet === null)).toBe(true);
    expect(b.frames[5]!.packet).toEqual(exit);
  });

  test("State is copied per frame", () => {
    const b = make();
    b.hold(2);
    b.live.lit = true;
    b.hold(1);
    expect(b.frames.map((f) => f.live.lit)).toEqual([false, false, true]);
    b.mark({ lit: false });
    b.set("next");
    b.hold(1);
    expect(b.frames.map((f) => f.beat)).toEqual(["start", "start", "start", "next"]);
    b.packet = { x: 1, y: 1 };
    b.hold(1);
    b.packet.x = 9;
    b.camera.x = 99;
    expect(b.frames[4]!.packet).toEqual({ x: 1, y: 1 });
    expect(b.frames[4]!.camera.x).toBe(0);
    expect(L1_CAMERA.x).toBe(0);
  });

  test("Animate", () => {
    const b = make();
    const at = { x: 3, y: 3 };
    b.hold(0, at);
    b.animate(4, (t) => ({ lift: t }));
    expect(b.frames.map((f) => f.live.lift)).toEqual([0.25, 0.5, 0.75, 1]);
    expect(b.frames.every((f) => f.packet!.x === 3 && f.packet!.y === 3)).toBe(true);
  });

  test("Zero frames", () => {
    const b = make();
    b.hold(0);
    b.animate(0, () => ({ lift: 1 }));
    expect(b.frames).toHaveLength(0);
  });
});

describe("Parallel packets", () => {
  test("Fan-out arrives together", () => {
    const b = make();
    b.moveAll(
      [
        { points: P1, id: "a" },
        { points: P2, id: "b" },
      ],
      10,
    );
    const last = b.frames[b.frames.length - 1]!;
    expect(last.packet).toEqual(P1[2]);
    expect(last.extras).toEqual([P2[1]]);
    expect([last.traces.a, last.traces.b]).toEqual([1, 1]);
    b.hold(1);
    expect(b.frames[b.frames.length - 1]!.extras).toEqual([]);
  });

  test("No routes", () => {
    const b = make();
    b.hold(0, { x: 1, y: 2 });
    b.moveAll([], 10);
    expect(b.frames).toHaveLength(0);
    expect(b.packet).toEqual({ x: 1, y: 2 });
    b.moveAll([{ points: P2 }, { points: [] }], 10);
    expect(b.frames.every((f) => f.extras.length === 0)).toBe(true);
    expect(b.packet).toEqual(P2[1]);
  });
});

describe("Camera moves in the timeline", () => {
  test("Zoom while moving", () => {
    const b = make();
    const l3 = cameraFor("l3", pattern);
    b.aim("l3", 10);
    b.move([{ x: 0, y: 0 }, { x: 200, y: 0 }], 10);
    expect(b.frames).toHaveLength(20);
    expect(b.frames[8]!.camera).not.toEqual(l3);
    for (const frame of b.frames.slice(9)) expect(frame.camera).toEqual(l3);
  });

  test("Aim with a bad frame count", () => {
    expect(() => make().aim("l3", Number.NaN)).toThrow(RangeError);
    expect(() => make().aim("l3", -1)).toThrow(/frames/);
  });

  test("A scene with no pattern", () => {
    const b = new Builder<string, Id, Live>("start", { a: 0, b: 0 }, { lit: false });
    b.aim("l1", 0);
    b.hold(1);
    expect(b.frames[0]!.camera).toEqual(L1_CAMERA);
    expect(() => b.aim("l3", 10)).toThrow(/pattern/);
  });

  test("Built twice from the same objects", () => {
    const traces: TraceMap<Id> = { a: 0, b: 0 };
    const live: Live = { lit: false };
    const build = () => {
      const b = new Builder<string, Id, Live>("start", traces, live, pattern);
      b.move(P1, 10, "a");
      b.mark({ lit: true });
      b.hold(1);
      return b.frames;
    };
    expect(build()).toEqual(build());
    expect(traces).toEqual({ a: 0, b: 0 });
    expect(live).toEqual({ lit: false });
  });

  test("Aim over zero frames", () => {
    const b = make();
    b.aim("l3", 3);
    b.hold(3);
    expect(b.frames[2]!.camera).toEqual(cameraFor("l3", pattern));
    b.aim("l1", 0);
    b.hold(1);
    expect(b.frames[3]!.camera).toEqual(L1_CAMERA);
  });
});
