/**
 * Five-scene motherboard loop.
 * Trace colours stay stable on outbound and return (ingress=caller, system/messaging=ice).
 * Status lives on pads/borders. Colours from design-system tokens (color.state.* / brand.*).
 */
import { interpolate } from "remotion";
import { getLength, getPointAtLength } from "@remotion/paths";
import {
  ALL_LANES,
  COLORS,
  SCENES,
  laneById,
  type NodeId,
  type Scene,
} from "./routes";

const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Constant ball pace — keep five scenes watchable as a loop. */
const PX_PER_FRAME = 4.6;
const HOLD = 5;

export type PadTone = "idle" | "caller" | "ice" | "ok" | "warn" | "err";
export type Point = { x: number; y: number };

export type NodeState = {
  border: PadTone;
  status: string | null;
  padCard: PadTone;
  padEngine: PadTone;
  /** Visual trace family: caller (ingress) or ice (system/messaging) — never flips on return. */
  trace: "idle" | "caller" | "ice";
  traceProgress: number;
  thick: boolean;
};

export type SceneMotion = {
  scene: Scene;
  local: number;
  chipBusy: boolean;
  chipCaption: string;
  nodes: Record<NodeId, NodeState>;
  balls: Point[];
};

function along(path: string, t: number): Point {
  const len = getLength(path);
  const p = getPointAtLength(path, len * Math.min(1, Math.max(0, t)));
  if (!p) return { x: 0, y: 0 };
  return { x: p.x, y: p.y };
}

function travelFrames(path: string): number {
  return Math.max(18, Math.round(getLength(path) / PX_PER_FRAME));
}

function blankNode(): NodeState {
  return {
    border: "idle",
    status: null,
    padCard: "idle",
    padEngine: "idle",
    trace: "idle",
    traceProgress: 0,
    thick: false,
  };
}

function blankNodes(): Record<NodeId, NodeState> {
  const nodes = {} as Record<NodeId, NodeState>;
  for (const lane of ALL_LANES) nodes[lane.id] = blankNode();
  return nodes;
}

function prog(local: number, a: number, b: number): number {
  if (local <= a) return 0;
  if (local >= b) return 1;
  return interpolate(local, [a, b], [0, 1], clamp);
}

/** Ingress: caller trace always; pads/border may become ok/err on settle. */
function lightIngress(
  nodes: Record<NodeId, NodeState>,
  id: NodeId,
  t: number,
  pads: PadTone = "caller",
  border: PadTone = "caller",
  status: string | null = null,
) {
  const n = nodes[id]!;
  n.trace = "caller";
  n.traceProgress = Math.max(n.traceProgress, t);
  n.thick = false;
  n.padCard = t > 0.05 ? pads : "idle";
  n.padEngine = t > 0.9 ? pads : t > 0.05 ? "caller" : "idle";
  n.border = border;
  n.status = status;
}

/** System / messaging: ice thick trace always; pads/border carry outcome. */
function lightIceLane(
  nodes: Record<NodeId, NodeState>,
  id: NodeId,
  t: number,
  pads: PadTone = "ice",
  _border: PadTone = "idle",
  status: string | null = null,
) {
  const n = nodes[id]!;
  n.trace = "ice";
  n.traceProgress = Math.max(n.traceProgress, t);
  n.thick = true;
  n.padEngine = t > 0.9 ? pads : t > 0 ? "ice" : "idle";
  n.padCard = t > 0.9 ? pads : t > 0 ? "ice" : "idle";
  n.border = t > 0.9 ? pads : "idle";
  n.status = t > 0.9 ? status : null;
}

function cursor(...parts: number[]): number[] {
  const ends: number[] = [];
  let c = 0;
  for (const p of parts) {
    c += p;
    ends.push(c);
  }
  return ends;
}

function sceneLocal(scene: Scene, local: number): SceneMotion {
  const nodes = blankNodes();
  const balls: Point[] = [];
  let chipBusy = false;
  let chipCaption = scene.engineOps;

  const fOrder = travelFrames(laneById("order").path);
  const fPay = travelFrames(laneById("payment").path);
  const fSched = travelFrames(laneById("scheduler").path);
  const fErp = travelFrames(laneById("erp").path);
  const fDb = travelFrames(laneById("database").path);
  const fNotif = travelFrames(laneById("notification").path);
  const fWq = travelFrames(laneById("workQueue").path);
  const fTopic = travelFrames(laneById("eventTopic").path);
  const fDlq = travelFrames(laneById("dlq").path);
  const fSys = Math.max(fErp, fDb); // parallel fan-out uses longest

  switch (scene.id) {
    case "sync": {
      // Order → ERP+DB → gather → Notify → Order (caller stays caller)
      const [A, B, C, D, E, F, G] = cursor(fOrder, HOLD, fSys, fSys, fNotif, fNotif, fOrder + HOLD);
      if (local < A) {
        const t = prog(local, 0, A);
        chipBusy = t > 0.1;
        lightIngress(nodes, "order", t);
        balls.push(along(laneById("order").path, t));
        chipCaption = "[Order API]";
      } else if (local < B) {
        chipBusy = true;
        lightIngress(nodes, "order", 1);
        chipCaption = "[scatter-gather · 2]";
      } else if (local < C) {
        const t = prog(local, B, C);
        chipBusy = true;
        lightIngress(nodes, "order", 1);
        lightIceLane(nodes, "erp", t, t > 0.9 ? "ok" : "ice", "idle", "COMMITTED");
        lightIceLane(nodes, "database", t, t > 0.9 ? "ok" : "ice", "idle", "COMMITTED");
        balls.push(along(laneById("erp").path, t), along(laneById("database").path, t));
        chipCaption = "[scatter-gather · 2]";
      } else if (local < D) {
        const t = prog(local, C, D);
        chipBusy = true;
        lightIngress(nodes, "order", 1);
        lightIceLane(nodes, "erp", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "database", 1, "ok", "ok", "COMMITTED");
        balls.push(along(laneById("erp").path, 1 - t), along(laneById("database").path, 1 - t));
        chipCaption = "[aggregate]";
      } else if (local < E) {
        const t = prog(local, D, E);
        chipBusy = true;
        lightIngress(nodes, "order", 1);
        lightIceLane(nodes, "erp", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "database", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "notification", t, t > 0.9 ? "ok" : "ice", "idle", "SENT");
        balls.push(along(laneById("notification").path, t));
        chipCaption = "[notify]";
      } else if (local < F) {
        const t = prog(local, E, F);
        chipBusy = true;
        lightIngress(nodes, "order", 1);
        lightIceLane(nodes, "erp", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "database", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "notification", 1, "ok", "ok", "SENT");
        balls.push(along(laneById("notification").path, 1 - t));
        chipCaption = scene.engineOps;
      } else {
        const t = prog(local, F, G - HOLD);
        chipBusy = t < 0.95;
        lightIceLane(nodes, "erp", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "database", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "notification", 1, "ok", "ok", "SENT");
        // Return on caller ingress — pads go healthy, line stays caller
        lightIngress(nodes, "order", 1, t > 0.85 ? "ok" : "caller", t > 0.85 ? "ok" : "caller", t > 0.85 ? scene.httpOkStatus : null);
        if (t < 1) balls.push(along(laneById("order").path, 1 - t));
        chipCaption = scene.engineOps;
      }
      break;
    }

    case "error": {
      const [A, B, C, D, E, F, G] = cursor(fPay, HOLD, fErp, fErp, fNotif, fNotif, fPay + HOLD);
      if (local < A) {
        const t = prog(local, 0, A);
        chipBusy = t > 0.1;
        lightIngress(nodes, "payment", t);
        balls.push(along(laneById("payment").path, t));
        chipCaption = "[Payment API]";
      } else if (local < B) {
        chipBusy = true;
        lightIngress(nodes, "payment", 1);
        chipCaption = "[call ERP]";
      } else if (local < C) {
        const t = prog(local, B, C);
        chipBusy = true;
        lightIngress(nodes, "payment", 1);
        lightIceLane(nodes, "erp", t, t > 0.9 ? "err" : "ice", "idle", "FAILED");
        balls.push(along(laneById("erp").path, t));
        chipCaption = "[call ERP]";
      } else if (local < D) {
        const t = prog(local, C, D);
        chipBusy = true;
        lightIngress(nodes, "payment", 1);
        lightIceLane(nodes, "erp", 1, "err", "err", "FAILED");
        balls.push(along(laneById("erp").path, 1 - t));
        chipCaption = "[handle failure]";
      } else if (local < E) {
        const t = prog(local, D, E);
        chipBusy = true;
        lightIngress(nodes, "payment", 1);
        lightIceLane(nodes, "erp", 1, "err", "err", "FAILED");
        lightIceLane(nodes, "notification", t, t > 0.9 ? "ok" : "ice", "idle", "SENT");
        balls.push(along(laneById("notification").path, t));
        chipCaption = "[notify]";
      } else if (local < F) {
        const t = prog(local, E, F);
        chipBusy = true;
        lightIngress(nodes, "payment", 1);
        lightIceLane(nodes, "erp", 1, "err", "err", "FAILED");
        lightIceLane(nodes, "notification", 1, "ok", "ok", "SENT");
        balls.push(along(laneById("notification").path, 1 - t));
        chipCaption = scene.engineOps;
      } else {
        const t = prog(local, F, G - HOLD);
        chipBusy = t < 0.95;
        lightIceLane(nodes, "erp", 1, "err", "err", "FAILED");
        lightIceLane(nodes, "notification", 1, "ok", "ok", "SENT");
        lightIngress(nodes, "payment", 1, t > 0.85 ? "err" : "caller", t > 0.85 ? "err" : "caller", t > 0.85 ? scene.httpErrStatus : null);
        if (t < 1) balls.push(along(laneById("payment").path, 1 - t));
        chipCaption = scene.engineOps;
      }
      break;
    }

    case "async": {
      const [A, B, C, D, E, F, G] = cursor(fSched, HOLD, fWq, fWq, fSys, fSys, HOLD * 3);
      if (local < A) {
        const t = prog(local, 0, A);
        chipBusy = t > 0.1;
        lightIngress(nodes, "scheduler", t);
        balls.push(along(laneById("scheduler").path, t));
        chipCaption = "[schedule trigger]";
      } else if (local < B) {
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        chipCaption = "[publish to queue]";
      } else if (local < C) {
        const t = prog(local, B, C);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", t, t > 0.9 ? "ok" : "ice", "idle", "PUBLISHED");
        balls.push(along(laneById("workQueue").path, t));
        chipCaption = "[publish to queue]";
      } else if (local < D) {
        const t = prog(local, C, D);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", 1, "ok", "ok", "CONSUMED");
        balls.push(along(laneById("workQueue").path, 1 - t));
        chipCaption = "[consume]";
      } else if (local < E) {
        const t = prog(local, D, E);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", 1, "ok", "ok", "CONSUMED");
        lightIceLane(nodes, "erp", t, t > 0.9 ? "ok" : "ice", "idle", "COMMITTED");
        lightIceLane(nodes, "database", t, t > 0.9 ? "ok" : "ice", "idle", "COMMITTED");
        balls.push(along(laneById("erp").path, t), along(laneById("database").path, t));
        chipCaption = "[process]";
      } else if (local < F) {
        const t = prog(local, E, F);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", 1, "ok", "ok", "ACK");
        lightIceLane(nodes, "erp", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "database", 1, "ok", "ok", "COMMITTED");
        balls.push(along(laneById("erp").path, 1 - t), along(laneById("database").path, 1 - t));
        chipCaption = "[aggregate]";
      } else {
        chipBusy = false;
        lightIngress(nodes, "scheduler", 1); // caller, no HTTP status
        lightIceLane(nodes, "workQueue", 1, "ok", "ok", "ACK");
        lightIceLane(nodes, "erp", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "database", 1, "ok", "ok", "COMMITTED");
        chipCaption = scene.engineOps;
      }
      break;
    }

    case "retry-dlq": {
      const [A, B, C, D, E, F, G, H, I] = cursor(
        fSched,
        HOLD,
        fWq,
        fWq,
        fErp,
        fErp,
        fErp,
        fErp,
        fDlq + HOLD,
      );
      if (local < A) {
        const t = prog(local, 0, A);
        chipBusy = t > 0.1;
        lightIngress(nodes, "scheduler", t);
        balls.push(along(laneById("scheduler").path, t));
        chipCaption = "[schedule trigger]";
      } else if (local < B) {
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        chipCaption = "[publish]";
      } else if (local < C) {
        const t = prog(local, B, C);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", t, t > 0.9 ? "warn" : "ice", "idle", "PUBLISHED");
        balls.push(along(laneById("workQueue").path, t));
        chipCaption = "[publish]";
      } else if (local < D) {
        const t = prog(local, C, D);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", 1, "warn", "warn", "CONSUMED");
        balls.push(along(laneById("workQueue").path, 1 - t));
        chipCaption = "[consume]";
      } else if (local < E) {
        const t = prog(local, D, E);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", 1, "warn", "warn", "IN FLIGHT");
        lightIceLane(nodes, "erp", t, t > 0.9 ? "err" : "ice", "idle", "FAILED");
        balls.push(along(laneById("erp").path, t));
        chipCaption = "[attempt 1]";
      } else if (local < F) {
        const t = prog(local, E, F);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", 1, "warn", "warn", "RETRY");
        lightIceLane(nodes, "erp", 1, "err", "err", "FAILED");
        balls.push(along(laneById("erp").path, 1 - t));
        chipCaption = "[retry]";
      } else if (local < G) {
        const t = prog(local, F, G);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", 1, "warn", "warn", "RETRY");
        lightIceLane(nodes, "erp", t, t > 0.9 ? "err" : "ice", "idle", "FAILED");
        balls.push(along(laneById("erp").path, t));
        chipCaption = "[attempt 2]";
      } else if (local < H) {
        const t = prog(local, G, H);
        chipBusy = true;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", 1, "err", "err", "EXHAUSTED");
        lightIceLane(nodes, "erp", 1, "err", "err", "FAILED");
        balls.push(along(laneById("erp").path, 1 - t));
        chipCaption = "[recover]";
      } else {
        const t = prog(local, H, I - HOLD);
        chipBusy = t < 1;
        lightIngress(nodes, "scheduler", 1);
        lightIceLane(nodes, "workQueue", 1, "err", "err", "EXHAUSTED");
        lightIceLane(nodes, "erp", 1, "err", "err", "FAILED");
        lightIceLane(nodes, "dlq", Math.max(t, 0.02), t > 0.9 ? "err" : "ice", "idle", "DEAD LETTER");
        if (t < 1) balls.push(along(laneById("dlq").path, t));
        chipCaption = scene.engineOps;
      }
      break;
    }

    case "events": {
      const [A, B, C, D, E, F] = cursor(fOrder, HOLD, fTopic, fSys, HOLD * 2, fOrder + HOLD);
      if (local < A) {
        const t = prog(local, 0, A);
        chipBusy = t > 0.1;
        lightIngress(nodes, "order", t);
        balls.push(along(laneById("order").path, t));
        chipCaption = "[OrderCreated]";
      } else if (local < B) {
        chipBusy = true;
        lightIngress(nodes, "order", 1);
        chipCaption = "[publish event]";
      } else if (local < C) {
        const t = prog(local, B, C);
        chipBusy = true;
        lightIngress(nodes, "order", 1);
        lightIceLane(nodes, "eventTopic", t, t > 0.9 ? "ok" : "ice", "idle", "PUBLISHED");
        balls.push(along(laneById("eventTopic").path, t));
        chipCaption = "[publish event]";
      } else if (local < D) {
        const t = prog(local, C, D);
        chipBusy = true;
        lightIngress(nodes, "order", 1);
        lightIceLane(nodes, "eventTopic", 1, "ok", "ok", "PUBLISHED");
        lightIceLane(nodes, "erp", t, t > 0.9 ? "ok" : "ice", "idle", "CONSUMED");
        lightIceLane(nodes, "database", t, t > 0.9 ? "ok" : "ice", "idle", "CONSUMED");
        lightIceLane(nodes, "notification", t, t > 0.9 ? "ok" : "ice", "idle", "CONSUMED");
        balls.push(
          along(laneById("erp").path, t),
          along(laneById("database").path, t),
          along(laneById("notification").path, t),
        );
        chipCaption = "[subscribe · dispatch]";
      } else if (local < E) {
        chipBusy = true;
        lightIngress(nodes, "order", 1);
        lightIceLane(nodes, "eventTopic", 1, "ok", "ok", "PUBLISHED");
        lightIceLane(nodes, "erp", 1, "ok", "ok", "CONSUMED");
        lightIceLane(nodes, "database", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "notification", 1, "ok", "ok", "SENT");
        chipCaption = scene.engineOps;
      } else {
        const t = prog(local, E, F - HOLD);
        chipBusy = t < 0.95;
        lightIceLane(nodes, "eventTopic", 1, "ok", "ok", "PUBLISHED");
        lightIceLane(nodes, "erp", 1, "ok", "ok", "CONSUMED");
        lightIceLane(nodes, "database", 1, "ok", "ok", "COMMITTED");
        lightIceLane(nodes, "notification", 1, "ok", "ok", "SENT");
        lightIngress(nodes, "order", 1, t > 0.85 ? "ok" : "caller", t > 0.85 ? "ok" : "caller", t > 0.85 ? scene.httpOkStatus : null);
        if (t < 1) balls.push(along(laneById("order").path, 1 - t));
        chipCaption = scene.engineOps;
      }
      break;
    }
  }

  return { scene, local, chipBusy, chipCaption, nodes, balls };
}

/** Duration of each scene from path-length timing (must match sceneLocal). */
export function sceneDuration(id: Scene["id"]): number {
  const fOrder = travelFrames(laneById("order").path);
  const fPay = travelFrames(laneById("payment").path);
  const fSched = travelFrames(laneById("scheduler").path);
  const fErp = travelFrames(laneById("erp").path);
  const fDb = travelFrames(laneById("database").path);
  const fNotif = travelFrames(laneById("notification").path);
  const fWq = travelFrames(laneById("workQueue").path);
  const fTopic = travelFrames(laneById("eventTopic").path);
  const fDlq = travelFrames(laneById("dlq").path);
  const fSys = Math.max(fErp, fDb);
  switch (id) {
    case "sync":
      return fOrder + HOLD + fSys + fSys + fNotif + fNotif + fOrder + HOLD;
    case "error":
      return fPay + HOLD + fErp + fErp + fNotif + fNotif + fPay + HOLD;
    case "async":
      return fSched + HOLD + fWq + fWq + fSys + fSys + HOLD * 3;
    case "retry-dlq":
      return fSched + HOLD + fWq + fWq + fErp + fErp + fErp + fErp + fDlq + HOLD;
    case "events":
      return fOrder + HOLD + fTopic + fSys + HOLD * 2 + fOrder + HOLD;
  }
}

export const TOTAL_FRAMES = SCENES.reduce((n, s) => n + sceneDuration(s.id), 0);

export function sceneAt(frame: number): SceneMotion {
  const total = TOTAL_FRAMES;
  const f = ((frame % total) + total) % total;
  let cursor = 0;
  for (const scene of SCENES) {
    const dur = sceneDuration(scene.id);
    if (f < cursor + dur) return sceneLocal(scene, f - cursor);
    cursor += dur;
  }
  return sceneLocal(SCENES[0]!, 0);
}

/** Play one scene only (for per-pattern compositions). */
export function sceneAtId(id: Scene["id"], frame: number): SceneMotion {
  const scene = SCENES.find((s) => s.id === id) ?? SCENES[0]!;
  const dur = sceneDuration(scene.id);
  const local = ((frame % dur) + dur) % dur;
  return sceneLocal(scene, local);
}

export function dashOffset(progress: number): number {
  return 100 * (1 - progress);
}

export function padStroke(tone: PadTone): string {
  switch (tone) {
    case "caller":
      return COLORS.caller;
    case "warn":
      return COLORS.warn;
    case "ice":
      return COLORS.ice;
    case "ok":
      return COLORS.ok;
    case "err":
      return COLORS.err;
    default:
      return COLORS.traceIdle;
  }
}

export { COLORS };
