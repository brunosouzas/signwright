/**
 * The home loop (five scenes) remade on the Integration Circuit grammar.
 * Same stories and words as `motherboard-hero`; the board, trace weights, arrival rule
 * and timeline engine come from this spike. The camera stays at L1: the home has no pattern.
 */
import { appFrame, boardLayers, type Box } from "./layout";
import { PIECE, edgeCard, messagingCards } from "./pieces";
import { Builder } from "./sceneMotion";
import type { Point, TraceMap } from "./traces";

export type HomeNode =
  | "order"
  | "payment"
  | "scheduler"
  | "erp"
  | "database"
  | "notification"
  | "workQueue"
  | "eventTopic"
  | "dlq";

export type HomeTone = "idle" | "caller" | "ok" | "warn" | "err";

export type HomeCard = { tone: HomeTone; status: string | null };

export type HomeLive = { engine: boolean } & Record<HomeNode, HomeCard>;

export type HomeBeat = {
  title: string;
  ops: string;
  caption: string;
  captionTone: "muted" | "ok" | "err";
};

export type HomeFrame = {
  beat: HomeBeat;
  packet: Point | null;
  extras: Point[];
  traces: TraceMap<HomeNode>;
  live: HomeLive;
};

export type HomeLane = {
  id: HomeNode;
  label: string;
  group: "ingress" | "system" | "messaging";
  card: Box;
  /** Pad on the card, then pad on the engine: the trace runs between them. */
  cardPad: Point;
  enginePad: Point;
  /** The trace from the card pad to the engine pad, corners included. */
  path: Point[];
};

export const HOME_LAYERS = boardLayers(true);

/**
 * The engine is a chip in the middle of its zone, not a frame that fills it: the traces
 * to Ingress and Systems stay long enough to read as ingress and flow.
 */
export const ENGINE: Box = (() => {
  const app = appFrame(HOME_LAYERS.application, 0, 1);
  const top = HOME_LAYERS.application.y + 48;
  const w = 360;
  return { x: app.x + (app.w - w) / 2, y: top, w, h: app.y + app.h - top };
})();

/** The messaging bus runs in the gap between the engine's zone and Messaging. */
const BUS_Y = (HOME_LAYERS.application.y + HOME_LAYERS.application.h + HOME_LAYERS.messaging!.y) / 2;

/** Three rows, shared by Ingress, the engine's side pads and Systems. */
const ROWS = [ENGINE.y + 26, ENGINE.y + 26 + PIECE.edge.h + 12, ENGINE.y + 26 + 2 * (PIECE.edge.h + 12)] as const;

const MSG_CARDS = messagingCards(HOME_LAYERS.messaging!);

function sideLane(id: HomeNode, label: string, group: "ingress" | "system", row: number): HomeLane {
  const column = group === "ingress" ? HOME_LAYERS.ingress : HOME_LAYERS.systems;
  const card = edgeCard(column, ROWS[row]!);
  const y = ROWS[row]!;
  const cardPad = { x: group === "ingress" ? card.x + card.w : card.x, y };
  const enginePad = { x: group === "ingress" ? ENGINE.x : ENGINE.x + ENGINE.w, y };
  return { id, label, group, card, cardPad, enginePad, path: [cardPad, enginePad] };
}

function msgLane(id: HomeNode, label: string, index: number): HomeLane {
  const card = MSG_CARDS[index]!;
  const x = card.x + card.w / 2;
  const cardPad = { x, y: card.y };
  const enginePad = { x: ENGINE.x + ENGINE.w / 2 + (index - 1) * 100, y: ENGINE.y + ENGINE.h };
  // A queue under the engine's pad runs straight up; drop the corner points that would repeat.
  const corners = x === enginePad.x ? [] : [{ x, y: BUS_Y }, { x: enginePad.x, y: BUS_Y }];
  const path = [cardPad, ...corners, enginePad];
  return { id, label, group: "messaging", card, cardPad, enginePad, path };
}

export const HOME_LANES: HomeLane[] = [
  sideLane("order", "Order API", "ingress", 0),
  sideLane("payment", "Payment API", "ingress", 1),
  sideLane("scheduler", "Scheduler", "ingress", 2),
  sideLane("erp", "ERP", "system", 0),
  sideLane("database", "Database", "system", 1),
  sideLane("notification", "Notification", "system", 2),
  msgLane("workQueue", "Work Queue", 0),
  msgLane("eventTopic", "Event Topic", 1),
  msgLane("dlq", "Dead Letter Queue", 2),
];

export const lane = (id: HomeNode): HomeLane => HOME_LANES.find((l) => l.id === id)!;

/** The traces are longer than on the old board, so the packet runs faster; the loop lasts about 42 s (the old one about 37 s). */
const SPEED = 9;
const READ = 12;
const END = 30;

function idleLive(): HomeLive {
  const live = { engine: false } as HomeLive;
  for (const l of HOME_LANES) live[l.id] = { tone: "idle", status: null };
  return live;
}

function emptyTraces(): TraceMap<HomeNode> {
  const traces = {} as TraceMap<HomeNode>;
  for (const l of HOME_LANES) traces[l.id] = 0;
  return traces;
}

type Scene = { title: string; ops: string; story: (s: Story) => void };

class Story {
  constructor(readonly b: Builder<HomeBeat, HomeNode, HomeLive>) {}

  caption(caption: string, captionTone: HomeBeat["captionTone"] = "muted") {
    this.b.set({ ...this.b.beat, caption, captionTone });
  }

  card(id: HomeNode, tone: HomeTone, status: string | null = this.b.live[id].status) {
    this.b.mark({ [id]: { tone, status } } as Partial<HomeLive>);
  }

  read(frames = READ) {
    this.b.hold(frames);
  }

  /** The caller sends: the card lights, the packet runs the ingress trace into the engine. */
  enter(id: HomeNode) {
    this.card(id, "caller");
    this.b.hold(6, lane(id).cardPad);
    this.b.move(lane(id).path, SPEED, id, "path");
    this.b.mark({ engine: true });
    this.b.hold(5, null);
  }

  /** Out from the engine to one or more cards, together; each card shows its outcome on arrival. */
  out(targets: Array<[HomeNode, HomeTone, string]>) {
    this.b.handle(lane(targets[0]![0]).enginePad);
    this.b.moveAll(
      targets.map(([id]) => ({ points: [...lane(id).path].reverse(), id })),
      SPEED,
    );
    for (const [id, tone, status] of targets) this.card(id, tone, status);
    this.b.packet = null;
    this.b.hold(1, null);
  }

  /** Back from one or more cards into the engine. */
  back(ids: HomeNode[]) {
    this.b.moveAll(
      ids.map((id) => ({ points: lane(id).path })),
      SPEED,
    );
    this.b.hold(5, null);
  }

  /** The reply returns on the caller's ingress trace; the card shows the result on arrival. */
  reply(id: HomeNode, tone: HomeTone, status: string) {
    this.b.handle(lane(id).enginePad);
    this.b.move([...lane(id).path].reverse(), SPEED);
    this.b.mark({ engine: false });
    this.card(id, tone, status);
    this.caption(status, tone === "ok" ? "ok" : "err");
    this.b.hold(1, null);
  }

  done() {
    this.b.mark({ engine: false });
    // A reply's status stays on the bar; a scene without one returns to the engine's operations.
    if (this.b.beat.captionTone === "muted") this.caption(this.b.beat.ops);
    this.b.hold(END, null);
  }
}

const SCENES: Scene[] = [
  {
    title: "Synchronous Integration",
    ops: "route · transform · aggregate",
    story: (s) => {
      s.caption("[Order API]");
      s.enter("order");
      s.caption("[scatter-gather · 2]");
      s.read();
      s.out([
        ["erp", "ok", "COMMITTED"],
        ["database", "ok", "COMMITTED"],
      ]);
      s.read();
      s.caption("[aggregate]");
      s.back(["erp", "database"]);
      s.read();
      s.caption("[notify]");
      s.out([["notification", "ok", "SENT"]]);
      s.read();
      s.back(["notification"]);
      s.reply("order", "ok", "✓ 200 OK");
      s.done();
    },
  },
  {
    title: "Error Handling",
    ops: "route · handle · notify",
    story: (s) => {
      s.caption("[Payment API]");
      s.enter("payment");
      s.caption("[call ERP]");
      s.read();
      s.out([["erp", "err", "FAILED"]]);
      s.read();
      s.caption("[handle failure]");
      s.back(["erp"]);
      s.read();
      s.caption("[notify]");
      s.out([["notification", "ok", "SENT"]]);
      s.read();
      s.back(["notification"]);
      s.reply("payment", "err", "✕ 502 Bad Gateway");
      s.done();
    },
  },
  {
    title: "Asynchronous Processing",
    ops: "publish · consume · process",
    story: (s) => {
      s.caption("[schedule trigger]");
      s.enter("scheduler");
      s.caption("[publish to queue]");
      s.read();
      s.out([["workQueue", "ok", "PUBLISHED"]]);
      s.read();
      s.caption("[consume]");
      s.card("workQueue", "ok", "CONSUMED");
      s.back(["workQueue"]);
      s.read();
      s.caption("[process]");
      s.out([
        ["erp", "ok", "COMMITTED"],
        ["database", "ok", "COMMITTED"],
      ]);
      s.read();
      s.caption("[aggregate]");
      s.back(["erp", "database"]);
      s.card("workQueue", "ok", "ACK");
      s.done();
    },
  },
  {
    title: "Retry & Dead Letter",
    ops: "consume · retry · recover",
    story: (s) => {
      s.caption("[schedule trigger]");
      s.enter("scheduler");
      s.caption("[publish]");
      s.read();
      s.out([["workQueue", "warn", "PUBLISHED"]]);
      s.read();
      s.caption("[consume]");
      s.card("workQueue", "warn", "CONSUMED");
      s.back(["workQueue"]);
      s.card("workQueue", "warn", "IN FLIGHT");
      s.caption("[attempt 1]");
      s.read();
      s.out([["erp", "err", "FAILED"]]);
      s.read();
      s.caption("[retry]");
      s.back(["erp"]);
      s.card("workQueue", "warn", "RETRY");
      s.read();
      s.caption("[attempt 2]");
      s.out([["erp", "err", "FAILED"]]);
      s.read();
      s.caption("[recover]");
      s.back(["erp"]);
      s.card("workQueue", "err", "EXHAUSTED");
      s.read();
      s.out([["dlq", "err", "DEAD LETTER"]]);
      s.done();
    },
  },
  {
    title: "Event-Driven Integration",
    ops: "publish · subscribe · dispatch",
    story: (s) => {
      s.caption("[OrderCreated]");
      s.enter("order");
      s.caption("[publish event]");
      s.read();
      s.out([["eventTopic", "ok", "PUBLISHED"]]);
      s.read();
      // The publisher does not wait for subscribers: 202 goes back as soon as the event is published.
      s.back(["eventTopic"]);
      s.reply("order", "ok", "✓ 202 Accepted");
      s.read(READ * 2);
      // Then the topic delivers the event, and the engine dispatches it to each subscriber.
      s.caption("[subscribe · dispatch]");
      s.b.move(lane("eventTopic").path, SPEED);
      s.b.mark({ engine: true });
      s.b.hold(5, null);
      s.out([
        ["erp", "ok", "CONSUMED"],
        ["database", "ok", "COMMITTED"],
        ["notification", "ok", "SENT"],
      ]);
      s.read();
      s.done();
    },
  },
];

function buildScene(scene: Scene): HomeFrame[] {
  const beat: HomeBeat = { title: scene.title, ops: scene.ops, caption: scene.ops, captionTone: "muted" };
  const b = new Builder<HomeBeat, HomeNode, HomeLive>(beat, emptyTraces(), idleLive(), ENGINE, ENGINE);
  b.hold(12, null);
  scene.story(new Story(b));
  return b.frames.map((frame) => ({
    beat: frame.beat,
    packet: frame.packet,
    extras: frame.extras,
    traces: frame.traces,
    live: frame.live,
  }));
}

/** The five scenes back to back; each starts on a clean board, so the loop has no seam. */
export const HOME_SCENE: HomeFrame[] = SCENES.flatMap(buildScene);
