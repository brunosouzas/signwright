// The windows in which a story changes (change scroll-behaviours, design D3).
// A media query cannot read a token, so `scroll.css` writes 1000 and 760 again;
// `test/scroll/style.test.ts` compares the two.

/** No room for the drawing and its words. */
const LOW = "(max-height: 520px)";
/** The columns become one. */
export const STACKED = "(max-width: 1000px)";
/** The camera comes closer and follows the message. */
export const PHONE = "(max-width: 760px)";
export const REDUCED = "(prefers-reduced-motion: reduce)";

/** The windows with no room for each story. */
export const NO_ROOM = {
  pinned: LOW,
  walk: `${LOW}, ${STACKED} and (min-aspect-ratio: 1/1)`,
  index: STACKED,
} as const;
