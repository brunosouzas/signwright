// The sizes of the parts (ADR 0018, from the piece sheet of the board's studio), and
// from `compactChip` on those of the parts and the objects of a story that videos
// proved (SW-438, ADR 0027); and the check of the values a scene gives. Sizes are in board units, on the
// centre line of the outline; a part never shrinks below them, because they were
// the smallest that read at 390 px wide.

export const PART = {
  message: { w: 38, h: 30 },
  numbered: { w: 54, h: 38 },
  caller: { w: 90, h: 68 },
  application: { minW: 172, minH: 172, pin: 15 },
  external: { w: 108, h: 96 },
  queue: { minW: 204, maxW: 250, h: 76 },
  latch: { w: 18, h: 84 },
  memory: { minW: 112, maxW: 260, h: 68 },
  wait: { w: 112, h: 84 },
  /** `length` between the contacts' centres, `contact` their radius, `angle` the open bar in degrees. */
  switch: { length: 128, bar: 15, contact: 17, angle: 36 },
  /** `length` of the two plates when closed; each slides `slide`, or `wideSlide` for a numbered message on a vertical trace. */
  door: { length: 105, plate: 17, slide: 26, wideSlide: 34 },
  /** `narrow` with a name alone, `w` with cells under it. */
  compactChip: { w: 176, narrow: 140, h: 104, pin: 11 },
  slot: { w: 42, h: 352 },
  /** The middle of the first row, from the sheet's top, and the step between two rows. */
  questionSheet: { top: 40, step: 46 },
  /** How many lines of code it has. */
  codeScreen: { lines: 6 },
  folder: { w: 118, h: 86 },
} as const;

/** Throw a RangeError that names the prop and the value unless `min <= value <= max`. */
export function checkRange(part: string, prop: string, value: number, min: number, max = Number.MAX_VALUE): void {
  if (Number.isFinite(value) && value >= min && value <= max) return;
  const range = max === Number.MAX_VALUE ? `a number of at least ${min}` : `a number from ${min} to ${max}`;
  throw new RangeError(`${part}: ${prop} must be ${range}, found ${String(value)}`);
}

/** The same for a whole number from 0. */
export function checkCount(part: string, prop: string, value: number): void {
  if (!Number.isInteger(value) || value < 0) throw new RangeError(`${part}: ${prop} must be a whole number from 0, found ${String(value)}`);
}
