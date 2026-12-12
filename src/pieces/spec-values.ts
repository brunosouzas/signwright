// Small checks on a parsed JSON spec, shared by the cover formats and the flow
// format (moved from cover.ts, so that flow/ does not import the module that
// imports it). Internal, but for SAFE_ID, which cover.ts exports.

/** An id of a spec: it goes into the SVG's ids. */
export const SAFE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const isPlainObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** A value as a problem quotes it. */
export const describe = (value: unknown): string => (value === undefined ? "nothing" : JSON.stringify(value));
