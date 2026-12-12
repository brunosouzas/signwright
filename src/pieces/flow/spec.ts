// The spec of a flow diagram and its first two checks: keys with their limits,
// then references (spec flow-diagrams, "Flow spec keys", "Flow spec limits",
// "Flow references", "Flow checks in order"). The third, the two drawings, is
// in index.ts.
//
// Why: the author writes lanes, columns and links, never a coordinate (ADR
// 0020), so the program must know every place and every name exists before it
// draws.
//
// What can go wrong: checkReferences and the drawings read the spec as typed,
// so they run only on a spec checkKeys found nothing in.
import { isPlainObject, describe, SAFE_ID } from "../spec-values.ts";
import type { Problem } from "../params.ts";
import { lettersOf } from "./measure.ts";

export const FLOW_ICON_NAMES = ["application", "branch", "decision", "done", "exchange", "person", "queue", "server", "store", "tag"] as const;
export type FlowIconName = (typeof FLOW_ICON_NAMES)[number];
/** The states of ADR 0017 a node can be in: names of `color.state`. */
export const FLOW_STATES = ["healthy", "transitional", "blocked", "failure"] as const;
export type FlowState = (typeof FLOW_STATES)[number];

export type FlowLane = { id: string; name?: string };
export type FlowNode = { id: string; lane: string; col: number; row?: number; name: string; icon?: FlowIconName; note?: string; state?: FlowState };
export type FlowLink = { from: string; to: string; /** The first is bold, the second regular. */ words?: string | string[]; back?: boolean };
export type FlowSpec = {
  id: string;
  format: "flow";
  title: string;
  description: string;
  lanes: FlowLane[];
  nodes: FlowNode[];
  links: FlowLink[];
  /** Ids of the nodes of the main path, in order. */
  main: string[];
  text?: Record<string, Record<string, string | string[]>>;
};

/** The row of a node in its lane. */
export const rowOf = (node: FlowNode): number => node.row ?? 0;
/** A link's words as a list. */
export const wordsOf = (link: FlowLink): string[] => (link.words === undefined ? [] : Array.isArray(link.words) ? link.words : [link.words]);
/** The steps of the main path, as "from>to": a safe slug holds no ">". */
export const mainSteps = (spec: FlowSpec): Set<string> => new Set(spec.main.slice(1).map((to, i) => `${spec.main[i]}>${to}`));
export const stepOf = (link: FlowLink): string => `${link.from}>${link.to}`;

const TOP_LEVEL = ["id", "title", "description", "format", "lanes", "nodes", "links", "main", "text"];
const LIMITS = { lanes: [1, 12], nodes: [2, 40], links: [1, 80] } as const;
const LAST_PLACE = 11;

type Check = (value: unknown) => string | undefined;
const filled = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const slug: Check = (value) => (typeof value === "string" && SAFE_ID.test(value) ? undefined : `expected a safe slug (lowercase letters, digits, single hyphens), found ${describe(value)}`);
/** Whether a text draws anything: paired backticks alone do not. */
const drawn = (value: unknown): value is string => filled(value) && lettersOf(value).some(({ character }) => character.trim() !== "");
const text: Check = (value) => (filled(value) ? undefined : "expected a non-empty string");
const label: Check = (value) => (drawn(value) ? undefined : "expected a non-empty string");
const reference: Check = (value) => (filled(value) ? undefined : `expected an id, found ${describe(value)}`);
const place: Check = (value) => (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= LAST_PLACE ? undefined : `expected an integer from 0 to ${LAST_PLACE}, found ${describe(value)}`);
const oneOf =
  (values: readonly string[]): Check =>
  (value) =>
    (values as readonly unknown[]).includes(value) ? undefined : `expected one of ${values.join(", ")}`;
const words: Check = (value) => {
  const list = Array.isArray(value) ? Array.from(value) : [value];
  return list.length >= 1 && list.length <= 2 && list.every(drawn) ? undefined : "expected one or two non-empty strings";
};
const yesOrNo: Check = (value) => (typeof value === "boolean" ? undefined : `expected true or false, found ${describe(value)}`);

type Keys = Readonly<Record<string, { readonly check: Check; readonly required?: boolean }>>;
const KEYS: Readonly<Record<"lanes" | "nodes" | "links", Keys>> = {
  lanes: { id: { check: slug, required: true }, name: { check: label } },
  nodes: {
    id: { check: slug, required: true },
    lane: { check: reference, required: true },
    col: { check: place, required: true },
    row: { check: place },
    name: { check: label, required: true },
    icon: { check: oneOf(FLOW_ICON_NAMES) },
    note: { check: label },
    state: { check: oneOf(FLOW_STATES) },
  },
  links: { from: { check: reference, required: true }, to: { check: reference, required: true }, words: { check: words }, back: { check: yesOrNo } },
};

/** Problems of the keys, and the paths of the containers of the wrong shape (one problem each, nothing inside reported). */
export const checkKeys = (spec: Record<string, unknown>): { problems: Problem[]; blocked: string[] } => {
  const problems: Problem[] = [];
  const blocked: string[] = [];
  const wrongShape = (path: string, message: string) => {
    problems.push({ path, message });
    blocked.push(path);
  };
  for (const key of Object.keys(spec)) if (!TOP_LEVEL.includes(key)) problems.push({ path: key, message: `unknown key (expected ${TOP_LEVEL.join(", ")})` });
  for (const [key, check] of [["id", slug], ["title", text], ["description", text]] as const) {
    const message = check(spec[key]);
    if (message !== undefined) problems.push({ path: key, message });
  }
  for (const list of ["lanes", "nodes", "links"] as const) {
    const entries = spec[list];
    const [least, most] = LIMITS[list];
    if (!Array.isArray(entries)) {
      wrongShape(list, "missing or not an array");
      continue;
    }
    if (entries.length < least || entries.length > most) problems.push({ path: list, message: `expected ${least} to ${most} ${list}, found ${entries.length}` });
    const keys = KEYS[list];
    Array.from(entries).forEach((entry: unknown, index) => {
      const at = `${list}[${index}]`;
      if (!isPlainObject(entry)) return wrongShape(at, `expected an object with ${Object.keys(keys).join(", ")}`);
      for (const key of Object.keys(entry)) if (!Object.hasOwn(keys, key)) problems.push({ path: `${at}.${key}`, message: `unknown key (expected ${Object.keys(keys).join(", ")})` });
      for (const [key, { check, required }] of Object.entries(keys)) {
        if (entry[key] === undefined && !required) continue;
        const message = entry[key] === undefined ? "missing" : check(entry[key]);
        if (message !== undefined) problems.push({ path: `${at}.${key}`, message });
      }
    });
  }
  if (!Array.isArray(spec.main)) wrongShape("main", "missing or not an array");
  else {
    if (spec.main.length < 2) problems.push({ path: "main", message: `expected at least 2 nodes, found ${spec.main.length}` });
    Array.from(spec.main).forEach((id: unknown, index) => {
      const message = reference(id);
      if (message !== undefined) problems.push({ path: `main[${index}]`, message });
    });
  }
  return { problems, blocked };
};

/** Problems of the names and places a spec with good keys gives. */
export const checkReferences = (spec: FlowSpec): Problem[] => {
  const problems: Problem[] = [];
  const lanes = new Map<string, number>();
  spec.lanes.forEach(({ id }, i) => {
    if (lanes.has(id)) problems.push({ path: `lanes[${i}].id`, message: `lanes[${lanes.get(id)}] has the id ${id} too` });
    else lanes.set(id, i);
  });
  const nodes = new Map<string, number>();
  const places = new Map<string, number>();
  spec.nodes.forEach((node, i) => {
    if (nodes.has(node.id)) problems.push({ path: `nodes[${i}].id`, message: `nodes[${nodes.get(node.id)}] has the id ${node.id} too` });
    else nodes.set(node.id, i);
    if (!lanes.has(node.lane)) problems.push({ path: `nodes[${i}].lane`, message: `no lane has the id ${node.lane}` });
    const at = `${node.lane} ${node.col} ${rowOf(node)}`;
    if (places.has(at)) problems.push({ path: `nodes[${i}]`, message: `in the same place as nodes[${places.get(at)}]: give it another row or col` });
    else places.set(at, i);
  });
  const steps = new Map<string, number>();
  spec.links.forEach((link, i) => {
    for (const end of ["from", "to"] as const) if (!nodes.has(link[end])) problems.push({ path: `links[${i}].${end}`, message: `no node has the id ${link[end]}` });
    if (link.from === link.to) problems.push({ path: `links[${i}].to`, message: `the link goes to its own node, ${link.to}` });
    else if (steps.has(stepOf(link))) problems.push({ path: `links[${i}]`, message: `repeats links[${steps.get(stepOf(link))}], from ${link.from} to ${link.to}` });
    else steps.set(stepOf(link), i);
  });
  spec.main.forEach((id, i) => {
    if (!nodes.has(id)) return void problems.push({ path: `main[${i}]`, message: `no node has the id ${id}` });
    if (spec.main.indexOf(id) < i) return void problems.push({ path: `main[${i}]`, message: `${id} is already in the main path` });
    if (i === 0 || !nodes.has(spec.main[i - 1])) return;
    const step = steps.get(`${spec.main[i - 1]}>${id}`);
    if (step === undefined) problems.push({ path: `main[${i}]`, message: `no link goes from ${spec.main[i - 1]} to ${id}` });
    else if (spec.links[step].back) problems.push({ path: `main[${i}]`, message: `links[${step}] goes back, so it is not part of the main path` });
  });
  return problems;
};
