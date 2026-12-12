// The timeline engine every circuit scene shares: packets travel only on traces,
// traces light as they are crossed and stay lit, and the camera moves between
// the levels while the packet keeps moving (docs/circuit-board.md). A scene
// calls the builder in story order and renders `frames[frame]`.
import { cameraFor, L1_CAMERA, mixCamera, type CameraLevel, type CameraRect } from "./camera.ts";
import type { Box } from "./layout.ts";
import { pointOnPath, type Point, type TraceMap } from "./path.ts";

/** Frames a component holds the packet out of sight while it handles a call. */
const HANDLE = 5;
/** The fewest frames one segment of a move takes. */
const MIN_STEPS = 4;

export type BuilderFrame<B, K extends string, L extends object> = {
  beat: B;
  camera: CameraRect;
  packet: Point | null;
  /** Packets travelling at the same time as `packet` (a fan-out). */
  extras: Point[];
  traces: TraceMap<K>;
  live: L;
};

function dist(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function lerp(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function pathLength(points: Point[]): number {
  return points.slice(1).reduce((sum, point, index) => sum + dist(points[index]!, point), 0);
}

function checkSpeed(method: string, speed: number): void {
  if (!Number.isFinite(speed) || speed <= 0) {
    throw new RangeError(`Builder.${method}: speed must be a finite number above 0, found ${String(speed)}`);
  }
}

/**
 * Builds a scene's frames. `B` is the scene's beat (stored as given), `K` its trace ids and
 * `L` its live state (what is lit, what each card shows). The fields are public: a scene may
 * set `beat`, `packet` and `live` directly, or write into `frames` after the fact.
 */
export class Builder<B, K extends string, L extends object> {
  frames: Array<BuilderFrame<B, K, L>> = [];
  beat: B;
  packet: Point | null = null;
  extras: Point[] = [];
  traces: TraceMap<K>;
  live: L;
  camera: CameraRect = { ...L1_CAMERA };
  private camFrom: CameraRect = { ...L1_CAMERA };
  private camTo: CameraRect = { ...L1_CAMERA };
  private camSpan = 0;
  private camStep = 0;
  private readonly pattern: Box | undefined;

  /**
   * `pattern` is the box the camera frames at L3; a scene that never goes there gives none. `traces` and `live` are copied, so a scene
   * may build its timeline twice from the same starting objects.
   */
  constructor(beat: B, traces: TraceMap<K>, live: L, pattern?: Box) {
    this.beat = beat;
    this.traces = { ...traces };
    this.live = { ...live };
    this.pattern = pattern;
  }

  /** Merge into the live state for the frames that follow. */
  mark(partial: Partial<L>) {
    this.live = { ...this.live, ...partial };
  }

  /** Replace the beat for the frames that follow. */
  set(beat: B) {
    this.beat = beat;
  }

  /** Start a camera move to `level` that runs across the next `frames` frames, whatever adds them. */
  aim(level: CameraLevel, frames: number) {
    if (!Number.isFinite(frames) || frames < 0) {
      throw new RangeError(`Builder.aim: frames must be a finite number of 0 or more, found ${String(frames)}`);
    }
    this.camFrom = this.camera;
    this.camTo = cameraFor(level, this.pattern);
    this.camSpan = Math.max(1, frames);
    this.camStep = 0;
  }

  private nextCamera(): CameraRect {
    if (this.camSpan <= 0) return this.camera;
    this.camStep += 1;
    const t = Math.min(1, this.camStep / this.camSpan);
    this.camera = mixCamera(this.camFrom, this.camTo, t);
    if (t >= 1) this.camSpan = 0;
    return this.camera;
  }

  private push(packet: Point | null) {
    this.frames.push({
      beat: this.beat,
      camera: { ...this.nextCamera() },
      packet: packet ? { ...packet } : null,
      extras: this.extras.map((p) => ({ ...p })),
      traces: { ...this.traces },
      live: { ...this.live },
    });
  }

  /** Add `frames` frames with the packet at `packet` (default: where it is). */
  hold(frames: number, packet: Point | null = this.packet) {
    this.packet = packet;
    for (let i = 0; i < frames; i++) this.push(this.packet);
  }

  /** Light a trace to at least `value`; only `clear` dims one. */
  light(id: K, value: number) {
    this.traces[id] = Math.max(this.traces[id] ?? 0, value);
  }

  /**
   * Put traces back to idle from the next frame on: the trace beyond an open switch or a closed
   * door, because a lit trace says the message can pass. Every other trace stays lit.
   */
  clear(...ids: K[]) {
    for (const id of ids) this.traces[id] = 0;
  }

  /**
   * Move the packet along `points`, one frame per `speed` units (at least 4 frames a segment),
   * lighting `id` with the fraction of the current segment crossed (`segment`) or of the whole
   * path's length (`path`). Fewer than two points add nothing.
   */
  move(points: Point[], speed: number, id?: K, reveal: "segment" | "path" = "segment") {
    checkSpeed("move", speed);
    if (points.length < 2) return;
    const lengths = points.slice(1).map((point, index) => dist(points[index]!, point));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let covered = 0;
    for (const [index, length] of lengths.entries()) {
      const n = Math.max(MIN_STEPS, Math.round(length / speed));
      for (let i = 1; i <= n; i++) {
        const progress = i / n;
        this.packet = lerp(points[index]!, points[index + 1]!, progress);
        if (id) this.light(id, reveal === "path" ? (total === 0 ? 1 : (covered + progress * length) / total) : progress);
        this.push(this.packet);
      }
      covered += length;
    }
    this.packet = points[points.length - 1]!;
    if (id) this.light(id, 1);
  }

  /**
   * Move several packets at once (a fan-out or a gather): each keeps its own route and all
   * arrive on the same frame. The first route's packet is `packet`, the others are `extras`.
   * Routes of fewer than two points are left out; no routes add nothing.
   */
  moveAll(all: Array<{ points: Point[]; id?: K }>, speed: number) {
    checkSpeed("moveAll", speed);
    const routes = all.filter((route) => route.points.length >= 2);
    if (routes.length === 0) return;
    const n = Math.max(MIN_STEPS, Math.round(Math.max(...routes.map((route) => pathLength(route.points))) / speed));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const at = routes.map((route) => {
        if (route.id) this.light(route.id, t);
        return pointOnPath(route.points, t);
      });
      this.packet = at[0] ?? null;
      this.extras = at.slice(1);
      this.push(this.packet);
    }
    this.extras = [];
  }

  /** Hide the packet for 5 frames while a component handles the call, then show it on `exit`. */
  handle(exit: Point) {
    this.packet = null;
    for (let i = 0; i < HANDLE; i++) this.push(null);
    this.packet = exit;
    this.push(exit);
  }

  /** On each of `frames` frames, merge `step(t)` into the live state, t from 1/frames to 1. */
  animate(frames: number, step: (t: number) => Partial<L>) {
    for (let i = 1; i <= frames; i++) {
      this.mark(step(i / frames));
      this.push(this.packet);
    }
  }
}
