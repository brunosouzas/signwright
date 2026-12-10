// Fixed piece sizes of the board. Scenes assemble these pieces; they do not
// invent card sizes of their own.
import type { Box } from "./layout.ts";

export const PIECE = {
  /** Ingress and Systems cards share one size. */
  edge: { w: 96, h: 44 },
  /** Small cards inside an application share one size. */
  appSmall: { w: 80, h: 44 },
  appSmallCompact: { w: 80, h: 32 },
  /** Pattern module: fixed height, width follows the row. */
  patternH: 160,
  /** Taller pattern, for boards without Messaging when the story needs the space. */
  patternHTall: 220,
  patternHCompact: 64,
  patternGap: 22,
  patternGapCompact: 10,
  /** The narrowest pattern a row keeps. */
  patternMinW: 120,
  /** Messaging cards share one size. */
  msg: { w: 200, h: 36 },
} as const;

/** A card of `PIECE.edge` centred in its column, on the flow line. */
export function edgeCard(column: Box, flowY: number): Box {
  return {
    x: column.x + (column.w - PIECE.edge.w) / 2,
    y: flowY - PIECE.edge.h / 2,
    w: PIECE.edge.w,
    h: PIECE.edge.h,
  };
}

export type AppRow = {
  beforeCards: Box[];
  afterCards: Box[];
  pattern: Box;
  flowY: number;
};

/** `true` is kept as `compact`. */
export type PatternSize = "standard" | "tall" | "compact";

/**
 * Place equal small cards and one pattern in an application frame. The gap before the
 * first card, between pieces and after the last card is the same, so the pattern sits
 * centred, while the pattern is at least `PIECE.patternMinW` wide; it never gets narrower.
 */
export function appRow(app: Box, before: number, after: number, size: PatternSize | boolean = "standard"): AppRow {
  const compact = size === true || size === "compact";
  const tall = size === "tall";
  const small = compact ? PIECE.appSmallCompact : PIECE.appSmall;
  const patternH = compact ? PIECE.patternHCompact : tall ? PIECE.patternHTall : PIECE.patternH;
  const gap = compact ? PIECE.patternGapCompact : PIECE.patternGap;
  const patternW = app.w - (before + after) * small.w - (before + after + 2) * gap;
  const titleBand = compact ? 22 : 30;
  const bodyTop = app.y + titleBand;
  const bodyBottom = app.y + app.h - (compact ? 8 : 12);
  const patternY = bodyTop + Math.max(0, (bodyBottom - bodyTop - patternH) / 2);
  const flowY = compact ? patternY + patternH / 2 : patternY + 62;

  const beforeCards: Box[] = [];
  let x = app.x + gap;
  for (let i = 0; i < before; i++) {
    beforeCards.push({ x, y: flowY - small.h / 2, w: small.w, h: small.h });
    x += small.w + gap;
  }

  const pattern = { x, y: patternY, w: Math.max(PIECE.patternMinW, patternW), h: patternH };
  x += pattern.w + gap;

  const afterCards: Box[] = [];
  for (let i = 0; i < after; i++) {
    afterCards.push({ x, y: flowY - small.h / 2, w: small.w, h: small.h });
    x += small.w + gap;
  }

  return { beforeCards, afterCards, pattern, flowY };
}

/**
 * Place `count` messaging cards inside a 16-unit inset of the Messaging layer, with equal
 * gaps before, between and after them. Throws a RangeError when `count` is below 1 or the
 * cards do not fit.
 */
export function messagingCards(msg: Box, count = 3): Box[] {
  const card = PIECE.msg;
  const innerX = msg.x + 16;
  const innerW = msg.w - 32;
  if (!Number.isInteger(count) || count < 1) {
    throw new RangeError(`messagingCards: count must be a whole number of at least 1, found ${String(count)}`);
  }
  if (count * card.w > innerW) {
    throw new RangeError(`messagingCards: count ${count} does not fit, at most ${Math.floor(innerW / card.w)} cards`);
  }
  const gap = (innerW - count * card.w) / (count + 1);
  const y = msg.y + 44;
  return Array.from({ length: count }, (_, i) => ({
    x: innerX + gap + i * (card.w + gap),
    y,
    w: card.w,
    h: card.h,
  }));
}
