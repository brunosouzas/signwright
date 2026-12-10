/**
 * Fixed piece sizes for Integration Circuit boards.
 * Videos assemble these pieces; they do not invent new card sizes per scene.
 */
import type { Box } from "./layout";

export const PIECE = {
  /** Ingress and Systems cards share one size. */
  edge: { w: 96, h: 44 },
  /** Small cards inside an application share one size. */
  appSmall: { w: 80, h: 44 },
  appSmallCompact: { w: 80, h: 32 },
  /** Large pattern module: fixed height, width follows the row. */
  patternH: 160,
  /** Taller pattern, height only, for boards without Messaging when the story needs the space. */
  patternHTall: 220,
  patternHCompact: 64,
  patternGap: 22,
  patternGapCompact: 10,
  /** Messaging cards share one size. */
  msg: { w: 200, h: 36 },
} as const;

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

/**
 * Place equal small cards and one pattern in an application frame.
 * Left pad, gaps between pieces, and right pad are equal, so the pattern sits centered.
 */
export type PatternSize = "standard" | "tall" | "compact";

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

  const pattern = { x, y: patternY, w: Math.max(120, patternW), h: patternH };
  x += pattern.w + gap;

  const afterCards: Box[] = [];
  for (let i = 0; i < after; i++) {
    afterCards.push({ x, y: flowY - small.h / 2, w: small.w, h: small.h });
    x += small.w + gap;
  }

  return { beforeCards, afterCards, pattern, flowY };
}

export function messagingCards(msg: Box, count = 3): Box[] {
  const card = PIECE.msg;
  const innerX = msg.x + 16;
  const innerW = msg.w - 32;
  const gap = (innerW - count * card.w) / (count + 1);
  const y = msg.y + 44;
  return Array.from({ length: count }, (_, i) => ({
    x: innerX + gap + i * (card.w + gap),
    y,
    w: card.w,
    h: card.h,
  }));
}
