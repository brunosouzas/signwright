// Board geometry (960 x 540 units, the shape of a video frame) and the places
// every scene shares, so two videos put the caller, the system and the path in
// the same spot.

/** `x`, `y` is the top left corner. */
export type Box = { x: number; y: number; w: number; h: number };

export const BOARD = { w: 960, h: 540 } as const;

/** Standard places; a scene leaves one only when its story needs another. */
export const PLACE = {
  /** The message's path. */
  flowY: 236,
  /** Centre of the caller and of the external system. */
  callerX: 110,
  externalX: 836,
  /** Centre and baseline of the status line. */
  statusX: 480,
  statusY: 504,
} as const;

/** Three lanes one above the other, for what one message reaches at once; the middle one is the message's path. */
export const LANES = [PLACE.flowY - 144, PLACE.flowY, PLACE.flowY + 144] as const;
