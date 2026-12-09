/**
 * Application-centric board geometry (960×500) — fork of motherboard-hero layout.
 * Application ~60% center; Ingress / Systems are thin context columns.
 */

/** Outer zone boxes */
export const INGRESS_ZONE = { x: 36, y: 44, w: 118, h: 250 } as const;
export const APP_ZONE = { x: 168, y: 44, w: 624, h: 250 } as const;
export const SYSTEMS_ZONE = { x: 806, y: 44, w: 118, h: 250 } as const;
export const MESSAGING_ZONE = { x: 36, y: 310, w: 888, h: 96 } as const;

/** Application inner frame (orange highlight) */
export const APP = { x: 184, y: 72, w: 592, h: 204 } as const;

/** Circuit Breaker pattern module inside the Application */
export const PATTERN = { x: 320, y: 96, w: 300, h: 160 } as const;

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
