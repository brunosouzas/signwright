import { describe, expect, it } from "vitest";
import { HOME_LANES, HOME_SCENE, type HomeFrame } from "../../src/spikes/integration-circuit/homeLoop.ts";
import { baseLegend } from "../../src/spikes/integration-circuit/BoardChrome.tsx";
import type { Point } from "../../src/spikes/integration-circuit/traces.ts";

function onSegment(p: Point, a: Point, b: Point): boolean {
  const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len === 0) return Math.hypot(p.x - a.x, p.y - a.y) < 0.5;
  if (Math.abs(cross) / len > 0.5) return false;
  const dot = (p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y);
  return dot >= -0.5 && dot <= len * len + 0.5;
}

function onTrace(p: Point): boolean {
  return HOME_LANES.some((lane) => lane.path.slice(1).some((b, i) => onSegment(p, lane.path[i]!, b)));
}

function firstFrame(test: (frame: HomeFrame) => boolean): number {
  return HOME_SCENE.findIndex(test);
}

describe("integration-circuit home loop", () => {
  it("plays the five home scenes in order", () => {
    const titles = [...new Set(HOME_SCENE.map((f) => f.beat.title))];
    expect(titles).toEqual([
      "Synchronous Integration",
      "Error Handling",
      "Asynchronous Processing",
      "Retry & Dead Letter",
      "Event-Driven Integration",
    ]);
  });

  it("lasts about 42 seconds at 30 fps", () => {
    expect(HOME_SCENE.length / 30).toBeGreaterThan(38);
    expect(HOME_SCENE.length / 30).toBeLessThan(46);
  });

  it("keeps every packet on a trace, parallel packets included", () => {
    for (const frame of HOME_SCENE) {
      for (const p of [frame.packet, ...frame.extras]) if (p) expect(onTrace(p)).toBe(true);
    }
  });

  it("never dims a lit trace within a scene", () => {
    for (let i = 1; i < HOME_SCENE.length; i++) {
      const prev = HOME_SCENE[i - 1]!;
      const next = HOME_SCENE[i]!;
      if (prev.beat.title !== next.beat.title) continue;
      for (const lane of HOME_LANES) expect(next.traces[lane.id]).toBeGreaterThanOrEqual(prev.traces[lane.id]);
    }
  });

  it("answers 202 before the subscribers consume the event", () => {
    const accepted = firstFrame((f) => f.live.order.status === "✓ 202 Accepted");
    const consumed = firstFrame((f) => f.beat.title === "Event-Driven Integration" && f.live.erp.status === "CONSUMED");
    expect(accepted).toBeGreaterThan(0);
    expect(consumed).toBeGreaterThan(accepted);
  });

  it("shows a caller's result only when the reply reaches its card", () => {
    for (const id of ["order", "payment"] as const) {
      const lane = HOME_LANES.find((l) => l.id === id)!;
      for (let i = 1; i < HOME_SCENE.length; i++) {
        const prev = HOME_SCENE[i - 1]!.live[id].status;
        const next = HOME_SCENE[i]!;
        if (prev === null && next.live[id].status !== null) {
          const p = HOME_SCENE[i - 1]!.packet;
          expect(p && Math.hypot(p.x - lane.cardPad.x, p.y - lane.cardPad.y) < 0.5).toBe(true);
        }
      }
    }
  });

  it("starts every legend with the ingress line and the flow bar", () => {
    const legend = baseLegend(["pattern", "system", "messaging"]);
    expect(legend.slice(0, 2).map((item) => [item.kind, item.label])).toEqual([
      ["line", "ingress"],
      ["bar", "flow"],
    ]);
    expect(legend.map((item) => item.label)).not.toContain("pattern");
  });
});
