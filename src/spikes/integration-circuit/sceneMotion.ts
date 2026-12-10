/**
 * Pattern scenes: the packet travels only on traces. Pacing and reading pauses belong to each scene.
 * The camera zooms while the packet keeps moving. Traces light as the packet crosses them.
 */
import { cameraFor, L1_CAMERA, mixCamera, type CameraRect } from "./camera";
import { appFrame, boardLayers, type CircuitBreakerBeat, type IdempotentBeat } from "./layout";
import { pointOnPath } from "./path";
import { appRow, edgeCard, messagingCards } from "./pieces";
import {
  emptyCbTraces,
  emptyIdemTraces,
  type CbTraceId,
  type IdemTraceId,
  type Point,
  type TraceMap,
} from "./traces";

type Level = "l1" | "l3";

const HANDLE = 5;

export type CbLive = {
  client: boolean;
  clientOutcome: "OK" | "TIMEOUT" | "BLOCKED" | null;
  storeEvent: "failure" | "test-failed" | "success" | null;
  app: boolean;
  order: boolean;
  pattern: boolean;
  http: boolean;
  erp: boolean;
  erpStatus: "idle" | "live" | "ok" | "err";
};

export type IdemLive = {
  producer: boolean;
  app: boolean;
  queue: boolean;
  consumer: boolean;
  pattern: boolean;
  processor: boolean;
  gateway: boolean;
  gatewayStatus: "idle" | "live" | "ok";
  /** The key lookup reached the Object Store: a new key was written, or a known key was found. */
  storeEvent: "write" | "hit" | null;
};

export type CbFrame = {
  beat: CircuitBreakerBeat;
  camera: CameraRect;
  packet: Point | null;
  traces: TraceMap<CbTraceId>;
  leverLift: number;
  cooldown: number;
  live: CbLive;
};

export type IdemFrame = {
  beat: IdempotentBeat;
  camera: CameraRect;
  packet: Point | null;
  traces: TraceMap<IdemTraceId>;
  live: IdemLive;
};

function idleCb(): CbLive {
  return {
    client: false,
    clientOutcome: null,
    storeEvent: null,
    app: false,
    order: false,
    pattern: false,
    http: false,
    erp: false,
    erpStatus: "idle",
  };
}

function idleIdem(): IdemLive {
  return {
    producer: false,
    app: false,
    queue: false,
    consumer: false,
    pattern: false,
    processor: false,
    gateway: false,
    gatewayStatus: "idle",
    storeEvent: null,
  };
}

function dist(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function lerp(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

function cam(level: Level, app: ReturnType<typeof appFrame>, pattern: { x: number; y: number; w: number; h: number }): CameraRect {
  if (level === "l1") return L1_CAMERA;
  return cameraFor("l3", app, pattern);
}

/**
 * The timeline engine every circuit scene shares: one or more packets travel on traces,
 * traces light as they are crossed, and the camera moves between L1 and L3.
 */
export class Builder<B, K extends string, L extends object = CbLive | IdemLive> {
  frames: Array<{
    beat: B;
    camera: CameraRect;
    packet: Point | null;
    traces: TraceMap<K>;
    leverLift: number;
    cooldown: number;
    live: L;
    /** Packets travelling at the same time as `packet` (a fan-out). */
    extras: Point[];
  }> = [];
  beat: B;
  packet: Point | null = null;
  traces: TraceMap<K>;
  live: L;
  extras: Point[] = [];
  leverLift = 0;
  camera: CameraRect = L1_CAMERA;
  private camFrom: CameraRect = L1_CAMERA;
  private camTo: CameraRect = L1_CAMERA;
  private camSpan = 0;
  private camStep = 0;
  private app: ReturnType<typeof appFrame>;
  private pattern: { x: number; y: number; w: number; h: number };

  constructor(
    beat: B,
    traces: TraceMap<K>,
    live: L,
    app: ReturnType<typeof appFrame>,
    pattern: { x: number; y: number; w: number; h: number },
  ) {
    this.beat = beat;
    this.traces = traces;
    this.live = live;
    this.app = app;
    this.pattern = pattern;
  }

  mark(partial: Partial<L>) {
    this.live = { ...this.live, ...partial } as L;
  }

  set(beat: B) {
    this.beat = beat;
  }

  /** Start a camera move that continues across the following frames. */
  aim(level: Level, frames: number) {
    this.camFrom = this.camera;
    this.camTo = cam(level, this.app, this.pattern);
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
      camera: this.nextCamera(),
      packet,
      traces: { ...this.traces },
      leverLift: this.leverLift,
      cooldown: 0,
      live: { ...this.live },
      extras: [...this.extras],
    });
  }

  hold(frames: number, packet: Point | null = this.packet) {
    this.packet = packet;
    for (let i = 0; i < frames; i++) this.push(this.packet);
  }

  light(id: K, value: number) {
    this.traces[id] = Math.max(this.traces[id] ?? 0, value);
  }

  move(points: Point[], speed: number, id?: K, reveal: "segment" | "path" = "segment") {
    const lengths = points.slice(1).map((point, index) => dist(points[index]!, point));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    let covered = 0;
    for (const [index, length] of lengths.entries()) {
      const n = Math.max(4, Math.round(length / speed));
      for (let i = 1; i <= n; i++) {
        const progress = i / n;
        this.packet = lerp(points[index]!, points[index + 1]!, progress);
        if (id) this.light(id, reveal === "path" ? (covered + progress * length) / total : progress);
        this.push(this.packet);
      }
      covered += length;
    }
    this.packet = points[points.length - 1] ?? this.packet;
    if (id) this.light(id, 1);
  }

  /**
   * Move several packets at once (a fan-out or a gather). Each keeps its own path and they
   * arrive together; the first route is `packet`, the others are `extras`.
   */
  moveAll(routes: Array<{ points: Point[]; id?: K }>, speed: number) {
    const length = (points: Point[]) => points.slice(1).reduce((sum, point, index) => sum + dist(points[index]!, point), 0);
    const n = Math.max(4, Math.round(Math.max(...routes.map((route) => length(route.points))) / speed));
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

  /** Hide the packet while a component handles the call, then place it on the exit pad. */
  handle(exit: Point) {
    this.packet = null;
    for (let i = 0; i < HANDLE; i++) this.push(null);
    this.packet = exit;
    this.push(exit);
  }

  lift(to: number, frames: number) {
    const from = this.leverLift;
    for (let i = 1; i <= frames; i++) {
      this.leverLift = from + (to - from) * (i / frames);
      this.push(this.packet);
    }
  }
}

function cbBeat(over: Partial<CircuitBreakerBeat> & Pick<CircuitBreakerBeat, "id" | "state">): CircuitBreakerBeat {
  return {
    title: over.state,
    failures: failures(0),
    erpLabel: "IDLE",
    erpTone: "idle",
    statusLeft: "RESILIENCE",
    statusCenter: "CALLING",
    statusTone: "muted",
    packetToErp: false,
    switchOpen: false,
    ...over,
  };
}

const CB_TIMING = {
  intro: 34,
  switch: 10,
  openSwitch: 16,
  openCue: 32,
  rejectContact: 21,
  rejectZoomIn: 14,
  rejectZoomOut: 12,
  zoom: 24,
  revealErp: 12,
  readErp: 23,
  readStore: 22,
  readClient: 18,
  readState: 19,
  cooldown: 150,
  final: 45,
} as const;

const CB_PACE = {
  first: { outside: 9, inside: 6.4, store: 5.7 },
  repeat: { outside: 14, inside: 10.7, store: 8.4 },
  blocked: { outside: 11, inside: 8 },
} as const;

type RoutePace = { outside: number; inside: number };
type CbPace = RoutePace & { store: number };

const FAILURE_LIMIT = 2;
const SUCCESS_LIMIT = 2;

function failures(count: number): string {
  return `FAILURES ${count}/${FAILURE_LIMIT}`;
}

function successes(count: number): string {
  return `SUCCESS ${count}/${SUCCESS_LIMIT}`;
}

export function buildCircuitBreakerScene(): CbFrame[] {
  const layers = boardLayers(false);
  const app = appFrame(layers.application, 0, 1);
  const row = appRow(app, 1, 1);
  const flowY = row.flowY;
  const pattern = row.pattern;
  const client = edgeCard(layers.ingress, flowY);
  const order = row.beforeCards[0]!;
  const http = row.afterCards[0]!;
  const erp = edgeCard(layers.systems, flowY);
  const left = pattern.x + 42;
  const right = left + Math.min(156, pattern.w - 96);
  const storeW = Math.min(128, pattern.w * 0.38);
  const storeMid = pattern.x + 18 + storeW / 2;

  const clientOut = { x: client.x + client.w, y: flowY };
  const orderIn = { x: order.x, y: flowY };
  const orderOut = { x: order.x + order.w, y: flowY };
  const patternIn = { x: pattern.x, y: flowY };
  const leftContact = { x: left, y: flowY };
  const rightContact = { x: right, y: flowY };
  const patternOut = { x: pattern.x + pattern.w, y: flowY };
  const httpIn = { x: http.x, y: flowY };
  const httpOut = { x: http.x + http.w, y: flowY };
  const erpIn = { x: erp.x, y: flowY };
  const storePad = { x: storeMid, y: pattern.y + 96 };
  const storePath = [rightContact, { x: right, y: flowY + 22 }, { x: storeMid, y: flowY + 22 }, storePad];

  const b = new Builder<CircuitBreakerBeat, CbTraceId>(
    cbBeat({ id: "closed", state: "CLOSED", statusCenter: "READY" }),
    emptyCbTraces(),
    idleCb(),
    app,
    pattern,
  );

  const enter = (beat: CircuitBreakerBeat, pace: RoutePace, zoomFrames: number = CB_TIMING.zoom) => {
    b.set(beat);
    b.live = { ...idleCb(), client: true };
    b.move([clientOut, orderIn], pace.outside, "clientOrder");
    b.mark({ app: true, order: true });
    b.aim("l3", zoomFrames);
    b.handle(orderOut);
    b.move([orderOut, patternIn], pace.inside, "orderPattern");
    b.mark({ pattern: true });
    b.move([patternIn, leftContact], pace.inside, "patternIn");
  };

  const callErp = (pace: CbPace) => {
    b.move([leftContact, rightContact], pace.inside, "lever");
    b.aim("l1", CB_TIMING.zoom);
    b.move([rightContact, patternOut], pace.inside, "patternOut");
    b.move([patternOut, httpIn], pace.inside, "patternHttp");
    b.mark({ http: true });
    b.handle(httpOut);
    b.move([httpOut, erpIn], pace.outside, "httpErp");
    b.mark({ erp: true, erpStatus: "live" });
    b.set({ ...b.beat, erpLabel: "CALLING" });
    b.hold(CB_TIMING.revealErp, erpIn);
  };

  const receiveErp = (ok: boolean, pace: CbPace) => {
    const probe = b.beat.state === "HALF_OPEN";
    b.mark({ erpStatus: ok ? "ok" : "err" });
    b.set({
      ...b.beat,
      statusCenter: probe ? (ok ? "TEST OK" : "TEST FAILED") : (ok ? "OK" : "TIMEOUT"),
      statusTone: ok ? "ok" : "err",
      erpLabel: ok ? "OK" : "TIMEOUT",
      erpTone: ok ? "ok" : "err",
    });
    b.hold(CB_TIMING.readErp, erpIn);
    b.move([erpIn, httpOut], pace.outside);
    b.aim("l3", CB_TIMING.zoom);
    b.handle(httpIn);
    b.move([httpIn, patternOut, rightContact], pace.inside);
  };

  const record = (counter: string, event: NonNullable<CbLive["storeEvent"]>, pace: CbPace) => {
    b.move(storePath, pace.store, "store", "path");
    b.mark({ storeEvent: event });
    b.set({
      ...b.beat,
      failures: counter,
      statusCenter: event === "test-failed" ? "TEST FAILED" : counter,
      statusTone: event === "success" ? "ok" : "err",
    });
    b.hold(CB_TIMING.readStore, storePad);
    b.move([...storePath].reverse(), pace.inside);
  };

  const returnToClient = (
    outcome: NonNullable<CbLive["clientOutcome"]>,
    pace: RoutePace,
    blocked = false,
  ) => {
    if (blocked) {
      b.move([leftContact, patternIn], pace.inside);
      b.aim("l1", CB_TIMING.rejectZoomOut);
    } else {
      b.aim("l1", CB_TIMING.zoom);
      b.move([rightContact, leftContact, patternIn], pace.inside);
    }
    b.move([patternIn, orderOut], pace.inside);
    b.handle(orderIn);
    b.move([orderIn, clientOut], pace.outside);
    b.mark({ clientOutcome: outcome });
    b.hold(CB_TIMING.readClient, clientOut);
  };

  const openAndCoolDown = (rejectNextCall: boolean) => {
    const openedAt = b.frames.length;
    const reason = rejectNextCall ? b.beat.failures : "TEST FAILED";
    b.set({
      ...b.beat,
      id: "open",
      state: "OPEN",
      statusCenter: `OPEN · ${reason}`,
      statusTone: "err",
      switchOpen: true,
    });
    b.packet = null;
    b.lift(1, CB_TIMING.openSwitch);
    b.hold(CB_TIMING.openCue, null);

    if (rejectNextCall) {
      enter({
        ...b.beat,
        id: "reject",
        erpLabel: "NOT CALLED",
        erpTone: "idle",
        statusCenter: "OPEN · COOLDOWN",
        statusTone: "warn",
      }, CB_PACE.blocked, CB_TIMING.rejectZoomIn);
      b.set({ ...b.beat, statusCenter: "FAIL FAST", statusTone: "err" });
      b.hold(CB_TIMING.rejectContact, leftContact);
      returnToClient("BLOCKED", CB_PACE.blocked, true);
    }

    const completedAt = openedAt + CB_TIMING.cooldown;
    if (b.frames.length > completedAt) {
      throw new Error("The blocked call must fit inside the illustrated cooldown.");
    }
    b.set({ ...b.beat, statusCenter: "OPEN · COOLDOWN", statusTone: "warn" });
    b.hold(completedAt - b.frames.length, null);
    for (let frame = openedAt; frame < completedAt; frame++) {
      b.frames[frame]!.cooldown = (frame - openedAt + 1) / CB_TIMING.cooldown;
    }

    b.mark({ storeEvent: null, http: false, erp: false, erpStatus: "idle" });
    b.set(cbBeat({
      id: "half",
      state: "HALF_OPEN",
      failures: failures(FAILURE_LIMIT),
      statusCenter: "HALF OPEN",
      statusTone: "warn",
    }));
    b.lift(0, CB_TIMING.switch);
    b.hold(CB_TIMING.readState, null);
  };

  b.hold(CB_TIMING.intro, null);

  enter(cbBeat({ id: "normal", state: "CLOSED" }), CB_PACE.first);
  callErp(CB_PACE.first);
  receiveErp(true, CB_PACE.first);
  returnToClient("OK", CB_PACE.first);

  for (let count = 1; count <= FAILURE_LIMIT; count++) {
    const pace = count === 1 ? CB_PACE.first : CB_PACE.repeat;
    enter(cbBeat({ id: `failure-${count}`, state: "CLOSED", failures: failures(count - 1) }), pace);
    callErp(pace);
    receiveErp(false, pace);
    record(failures(count), "failure", pace);
    returnToClient("TIMEOUT", pace);
  }
  openAndCoolDown(true);

  const enterProbe = (id: string, count: string) => {
    enter(cbBeat({
      id,
      state: "HALF_OPEN",
      failures: count,
      statusCenter: "TEST CALL",
      statusTone: "warn",
    }), CB_PACE.repeat);
    callErp(CB_PACE.repeat);
  };

  enterProbe("probe-fail", failures(FAILURE_LIMIT));
  receiveErp(false, CB_PACE.repeat);
  record(failures(FAILURE_LIMIT), "test-failed", CB_PACE.repeat);
  returnToClient("TIMEOUT", CB_PACE.repeat);
  openAndCoolDown(false);

  for (let count = 1; count <= SUCCESS_LIMIT; count++) {
    enterProbe(`probe-${count}`, count === 1 ? failures(FAILURE_LIMIT) : successes(count - 1));
    receiveErp(true, CB_PACE.repeat);
    record(successes(count), "success", CB_PACE.repeat);

    if (count === SUCCESS_LIMIT) {
      b.set({ ...b.beat, id: "closed-again", state: "CLOSED" });
      b.hold(CB_TIMING.readState, rightContact);
    }

    returnToClient("OK", CB_PACE.repeat);
  }

  b.mark({ storeEvent: null });
  b.set({ ...b.beat, failures: failures(0), statusCenter: "RECOVERED" });
  b.hold(CB_TIMING.final, null);

  return b.frames as CbFrame[];
}

function idemBeat(over: Partial<IdempotentBeat> & Pick<IdempotentBeat, "id">): IdempotentBeat {
  return {
    title: over.id,
    messageKey: "—",
    keyCheck: "—",
    keyCheckTone: "muted",
    storeLabel: "—",
    storeFilled: false,
    gatewayActive: false,
    charged: "0",
    rejected: "0",
    transactions: "",
    statusLeft: "IDEMPOTENT RECEIVER",
    statusCenter: "",
    statusTone: "muted",
    packetIn: false,
    packetToGateway: false,
    queueTag: false,
    ...over,
  };
}

/**
 * Every word comes from the Idempotent Receiver page: the book diagram (sends order 42 once,
 * delivery 1 and 2, processed IDs, process and store the ID, ignore the duplicate), the series
 * scenario (Orders API, payment queue, payment consumer, payment provider) and the charge flow
 * (`orderId`, Simulated charge, accepted, Charges).
 */
const IDEM_TIMING = {
  intro: 30,
  zoom: 24,
  readSend: 34,
  readDelivery: 26,
  readLookup: 30,
  readStore: 34,
  revealProvider: 12,
  readProvider: 34,
  readProcess: 30,
  readEnd: 26,
  readAck: 24,
  between: 20,
  readDuplicate: 48,
  readRecord: 24,
  /** SCN-4: the last 90 frames are identical; a few more for safety. */
  final: 96,
} as const;

const IDEM_PACE = {
  first: { outside: 9, inside: 6.4, store: 5.7 },
  repeat: { outside: 14, inside: 10.7, store: 5.7 },
} as const;

type IdemPace = (typeof IDEM_PACE)[keyof typeof IDEM_PACE];

/** Key node on the pattern line: under the KEY CHECK chip. Shared with the board. */
export function idemKeyNode(pattern: { x: number; y: number; w: number; h: number }, flowY: number) {
  const keyW = Math.min(128, (pattern.w - 48) / 2);
  const keyGap = 16;
  const keysX = pattern.x + (pattern.w - keyW * 2 - keyGap) / 2;
  const x = keysX + keyW + keyGap + keyW / 2;
  return { node: { x, y: flowY }, storePad: { x, y: pattern.y + 80 }, keyW, keyGap, keysX };
}

export function buildIdempotentScene(): IdemFrame[] {
  const layers = boardLayers(true);
  const app = appFrame(layers.application, 0, 1);
  const row = appRow(app, 1, 1);
  const flowY = row.flowY;
  const pattern = row.pattern;
  const producer = edgeCard(layers.ingress, flowY);
  const consumer = row.beforeCards[0]!;
  const processor = row.afterCards[0]!;
  const gateway = edgeCard(layers.systems, flowY - 28);
  const [queue] = messagingCards(layers.messaging!);
  const queueInX = producer.x + producer.w + 14;
  const queueOutX = consumer.x + consumer.w / 2;
  const { node: keyNode, storePad } = idemKeyNode(pattern, flowY);

  const producerOut = { x: producer.x + producer.w, y: flowY };
  const queueIn = { x: queueInX, y: queue!.y };
  const queueOut = { x: queueOutX, y: queue!.y };
  const consumerIn = { x: consumer.x + consumer.w / 2, y: consumer.y + consumer.h };
  const consumerOut = { x: consumer.x + consumer.w, y: flowY };
  const patternIn = { x: pattern.x, y: flowY };
  const patternOut = { x: pattern.x + pattern.w, y: flowY };
  const processorIn = { x: processor.x, y: flowY };
  const processorOut = { x: processor.x + processor.w, y: flowY };
  const gatewayIn = { x: gateway.x, y: gateway.y + gateway.h / 2 };
  const gatewayElbow = { x: gateway.x - 20, y: gateway.y + gateway.h / 2 };
  const gatewayJoin = { x: gateway.x - 20, y: flowY };

  const b = new Builder<IdempotentBeat, IdemTraceId>(idemBeat({ id: "ready" }), emptyIdemTraces(), idleIdem(), app, pattern);
  b.hold(IDEM_TIMING.intro, null);

  /** The Orders API publishes order 42. The payment queue holds it until a flow acknowledges it. */
  const send = (id: string, status: string, pace: IdemPace) => {
    b.live = { ...idleIdem(), producer: true };
    b.set({ ...b.beat, id, messageKey: "—", keyCheck: "—", keyCheckTone: "muted", statusCenter: status, statusTone: "muted", statusLarge: false });
    b.packet = producerOut;
    b.move([producerOut, { x: queueInX, y: flowY }, queueIn], pace.outside, "producerQueue", "path");
    b.mark({ queue: true });
    b.set({ ...b.beat, queueTag: true });
    b.hold(IDEM_TIMING.readSend, queueIn);
  };

  /** The flow ended as a success: AUTO mode acknowledges the message and it leaves the queue. */
  const acknowledge = (id: string) => {
    b.set({ ...b.beat, id, queueTag: false });
    b.hold(IDEM_TIMING.readAck, null);
  };

  send("send-1", "order 42", IDEM_PACE.first);

  /** The queue delivers order 42: out of its exit pad, into the MQ Subscriber, through the receiver to the processed IDs. */
  const deliver = (n: 1 | 2, pace: IdemPace) => {
    b.live = { ...idleIdem(), producer: true, queue: true };
    b.set({ ...b.beat, id: `delivery-${n}`, messageKey: "—", keyCheck: "—", keyCheckTone: "muted", statusCenter: `delivery ${n}: order 42`, statusTone: "muted", statusLarge: n === 2 });
    b.handle(queueOut);
    b.hold(IDEM_TIMING.readDelivery, queueOut);
    b.move([queueOut, consumerIn], pace.outside, "queueConsumer");
    b.mark({ consumer: true, app: true });
    b.aim("l3", IDEM_TIMING.zoom);
    b.handle(consumerOut);
    b.move([consumerOut, patternIn], pace.inside, "consumerPattern");
    b.mark({ pattern: true });
    b.set({ ...b.beat, messageKey: "42" });
    b.move([patternIn, keyNode], pace.inside, "patternKey");
    b.move([keyNode, storePad], pace.store, "keyStore");
  };

  // Delivery 1: ID 42 was not processed, so the receiver processes it and stores the ID.
  deliver(1, IDEM_PACE.first);
  b.set({ ...b.beat, id: "lookup-no", keyCheck: "no", keyCheckTone: "ok" });
  b.hold(IDEM_TIMING.readLookup, storePad);
  b.mark({ storeEvent: "write" });
  b.set({ ...b.beat, id: "stored", storeLabel: "42", storeFilled: true, statusCenter: "Process and store the ID", statusTone: "ok" });
  b.hold(IDEM_TIMING.readStore, storePad);
  b.aim("l1", IDEM_TIMING.zoom);
  b.move([storePad, keyNode], IDEM_PACE.first.store);
  b.move([keyNode, patternOut], IDEM_PACE.first.inside, "keyOut");
  b.move([patternOut, processorIn], IDEM_PACE.first.inside, "patternProcessor");
  b.mark({ processor: true });
  b.handle(processorOut);
  b.hold(IDEM_TIMING.readProcess, processorOut);
  b.move([processorOut, gatewayJoin, gatewayElbow, gatewayIn], IDEM_PACE.first.outside, "processorGateway", "path");
  b.mark({ gateway: true, gatewayStatus: "live" });
  b.hold(IDEM_TIMING.revealProvider, gatewayIn);
  b.mark({ gatewayStatus: "ok" });
  b.set({ ...b.beat, id: "accepted", gatewayActive: true, charged: "1", statusCenter: "accepted", statusLarge: false });
  b.hold(IDEM_TIMING.readProvider, gatewayIn);
  // The provider answers the charge; the flow ends in the payment consumer. Nothing returns to the Orders API.
  b.move([gatewayIn, gatewayElbow, gatewayJoin, processorOut], IDEM_PACE.first.outside);
  b.packet = null;
  b.hold(IDEM_TIMING.readEnd, null);
  acknowledge("acknowledged-1");
  b.hold(IDEM_TIMING.between, null);

  // A client that gets no response tries again: the Orders API publishes the same order 42.
  send("send-2", "tries again", IDEM_PACE.repeat);

  // Delivery 2: the same order 42 again. ID 42 is in the processed IDs, so the duplicate is ignored.
  b.mark({ storeEvent: null });
  b.set({ ...b.beat, gatewayActive: false });
  deliver(2, IDEM_PACE.repeat);
  b.mark({ storeEvent: "hit" });
  b.set({ ...b.beat, id: "duplicate", keyCheck: "yes", keyCheckTone: "blocked", statusCenter: "Ignore the duplicate", statusTone: "blocked", statusLarge: true });
  b.hold(IDEM_TIMING.readDuplicate, storePad);
  // The duplicate ends at the decision: back to the key node, where it is ignored. It does not return to the broker.
  b.move([storePad, keyNode], IDEM_PACE.repeat.store);
  b.packet = null;
  b.aim("l1", IDEM_TIMING.zoom);
  b.hold(IDEM_TIMING.zoom, null);
  // On error continue records the duplicate; the flow ends as a success, AUTO mode acknowledges it and the message leaves the queue.
  b.set({ ...b.beat, id: "recorded", rejected: "1" });
  b.hold(IDEM_TIMING.readRecord, null);
  acknowledge("acknowledged-2");
  b.hold(IDEM_TIMING.final - IDEM_TIMING.readAck, null);

  return b.frames.map((frame) => ({
    beat: frame.beat,
    camera: frame.camera,
    packet: frame.packet,
    traces: frame.traces,
    live: frame.live as IdemLive,
  }));
}

export const CB_SCENE = buildCircuitBreakerScene();
export const IDEM_SCENE = buildIdempotentScene();

export function frameOf<T>(frames: T[], frame: number): T {
  return frames[Math.max(0, Math.min(frames.length - 1, frame))]!;
}

export { L1_CAMERA };
