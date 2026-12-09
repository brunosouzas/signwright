import { describe, expect, it } from "vitest";
import { SCENES } from "../../src/spikes/motherboard-hero/routes.ts";
import { sceneAt, sceneAtId, sceneDuration, TOTAL_FRAMES } from "../../src/spikes/motherboard-hero/motion.ts";

describe("motherboard-hero motion", () => {
  it("TOTAL_FRAMES is the sum of scene durations", () => {
    const sum = SCENES.reduce((n, s) => n + sceneDuration(s.id), 0);
    expect(TOTAL_FRAMES).toBe(sum);
    expect(TOTAL_FRAMES).toBeGreaterThan(30);
  });

  it("sceneAt(0) returns the first scene with idle-ready nodes", () => {
    const m = sceneAt(0);
    expect(m.scene.id).toBe(SCENES[0]!.id);
    expect(Object.keys(m.nodes).length).toBeGreaterThan(0);
  });

  it("each single-scene composition has a stable duration and mid-frame state", () => {
    for (const s of SCENES) {
      const dur = sceneDuration(s.id);
      expect(dur).toBeGreaterThan(10);
      const mid = sceneAtId(s.id, Math.floor(dur / 2));
      expect(mid.scene.id).toBe(s.id);
      expect(mid.chipCaption.length).toBeGreaterThan(0);
    }
  });

  it("sceneAt wraps within the full reel", () => {
    const a = sceneAt(0);
    const b = sceneAt(TOTAL_FRAMES);
    expect(b.scene.id).toBe(a.scene.id);
  });
});
