/**
 * Layered Application-centric geometry (960×500).
 * Layers: Ingress | Application (1+ apps) | Systems. Messaging only when the story needs it.
 */

export type Box = { x: number; y: number; w: number; h: number };

export type BoardLayers = {
  showMessaging: boolean;
  ingress: Box;
  application: Box;
  systems: Box;
  messaging: Box | null;
  statusY: number;
};

const STATUS_Y = 418;

/**
 * When messaging is off, the three top layers grow into that band so the
 * Application (and nested pattern) get the extra height.
 */
export function boardLayers(showMessaging: boolean): BoardLayers {
  const top = 44;
  const gap = 14;
  const colH = showMessaging ? 250 : 358;
  return {
    showMessaging,
    ingress: { x: 36, y: top, w: 118, h: colH },
    application: { x: 168, y: top, w: 624, h: colH },
    systems: { x: 806, y: top, w: 118, h: colH },
    messaging: showMessaging ? { x: 36, y: top + colH + gap, w: 888, h: 96 } : null,
    statusY: STATUS_Y,
  };
}

/** Inner frame of one application inside the Application layer. */
export function appFrame(layer: Box, index: number, count: number): Box {
  const padX = 12;
  const padY = 28;
  const gap = 10;
  const innerH = layer.h - padY - 10;
  const h = count <= 1 ? innerH : (innerH - gap * (count - 1)) / count;
  return {
    x: layer.x + padX,
    y: layer.y + padY + index * (h + gap),
    w: layer.w - padX * 2,
    h,
  };
}

export type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

export type CircuitBreakerBeat = {
  id: string;
  title: string;
  state: CircuitState;
  failures: string;
  erpLabel: string;
  erpTone: "ok" | "err" | "idle";
  statusLeft: string;
  statusCenter: string;
  statusTone: "ok" | "warn" | "err" | "muted";
  packetToErp: boolean;
  switchOpen: boolean;
};

export type IdempotentBeat = {
  id: string;
  title: string;
  messageKey: string;
  keyCheck: string;
  keyCheckTone: "ok" | "warn" | "err" | "muted" | "blocked";
  storeLabel: string;
  storeFilled: boolean;
  gatewayActive: boolean;
  charged: string;
  transactions: string;
  statusLeft: string;
  statusCenter: string;
  statusTone: "ok" | "warn" | "err" | "muted" | "blocked";
  /** "Duplicates rejected" in the payment consumer statement. */
  rejected?: string;
  /** Large status text for the beats that close the story. */
  statusLarge?: boolean;
  packetIn: boolean;
  packetToGateway: boolean;
  queueTag: boolean;
};
