/**
 * Trace reveal for Integration Circuit scenes.
 * A line stays idle gray until the packet crosses it, then the crossed part stays coloured.
 */

export type CbTraceId =
  | "clientOrder"
  | "orderPattern"
  | "patternIn"
  | "lever"
  | "patternOut"
  | "patternHttp"
  | "httpErp"
  | "store";

export type IdemTraceId =
  | "producerQueue"
  | "queueAcross"
  | "queueConsumer"
  | "consumerPattern"
  | "patternKey"
  | "keyStore"
  | "keyOut"
  | "patternProcessor"
  | "processorGateway";

export type TraceMap<K extends string> = Record<K, number>;

export function emptyCbTraces(): TraceMap<CbTraceId> {
  return {
    clientOrder: 0,
    orderPattern: 0,
    patternIn: 0,
    lever: 0,
    patternOut: 0,
    patternHttp: 0,
    httpErp: 0,
    store: 0,
  };
}

export function emptyIdemTraces(): TraceMap<IdemTraceId> {
  return {
    producerQueue: 0,
    queueAcross: 0,
    queueConsumer: 0,
    consumerPattern: 0,
    patternKey: 0,
    keyStore: 0,
    keyOut: 0,
    patternProcessor: 0,
    processorGateway: 0,
  };
}

export type Point = { x: number; y: number };

/** Prefix of a polyline, from its start through the revealed fraction. */
export function revealedPath(points: Point[], progress: number): string {
  if (points.length < 2 || progress <= 0) return "";
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const len = Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
    lengths.push(len);
    total += len;
  }
  let left = total * Math.min(1, progress);
  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i]!;
    const a = points[i]!;
    const b = points[i + 1]!;
    if (left >= len) {
      d += ` L ${b.x} ${b.y}`;
      left -= len;
      continue;
    }
    const t = len === 0 ? 0 : left / len;
    d += ` L ${a.x + (b.x - a.x) * t} ${a.y + (b.y - a.y) * t}`;
    break;
  }
  return d;
}
