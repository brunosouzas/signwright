// The flow format of the image command (spec flow-diagrams; ADR 0020): a flow
// diagram from lanes, columns and links, as a wide drawing and a standing one
// for a phone. cover.ts dispatches to it.
//
// What can go wrong: flowTree needs a spec flowProblems found nothing in.
import type { SvgNode } from "../node.ts";
import type { Problem } from "../params.ts";
import { drawFlow, type FlowGround } from "./draw.ts";
import { layoutStanding, layoutWide, type FlowLayout, type FlowLayoutName } from "./layout.ts";
import { checkKeys, checkReferences, type FlowSpec } from "./spec.ts";

export { FLOW_GROUNDS, type FlowGround } from "./draw.ts";
export { FLOW_LAYOUTS, type FlowLayoutName } from "./layout.ts";
export { FLOW_ICON_NAMES, FLOW_STATES, type FlowIconName, type FlowLane, type FlowLink, type FlowNode, type FlowSpec, type FlowState } from "./spec.ts";

const LAYOUTS: Readonly<Record<FlowLayoutName, (spec: FlowSpec) => FlowLayout>> = { wide: layoutWide, standing: layoutStanding };

/**
 * Every problem of the first step that finds one: the keys, the references, then both drawings ("Flow checks in
 * order"). `keysOnly` stops after the first, for a spec whose words could not be read.
 */
export const flowProblems = (spec: Record<string, unknown>, keysOnly = false): { problems: Problem[]; blocked: string[] } => {
  const keys = checkKeys(spec);
  if (keysOnly || keys.problems.length > 0) return keys;
  const flow = spec as unknown as FlowSpec;
  const references = checkReferences(flow);
  if (references.length > 0) return { problems: references, blocked: [] };
  return { problems: Object.values(LAYOUTS).flatMap((layout) => layout(flow).problems), blocked: [] };
};

/** The frame and the drawing of a valid spec, on the light ground unless `ground` says dark (the layout is the same on both). */
export const flowTree = (spec: FlowSpec, layout: FlowLayoutName, ground: FlowGround = "light"): { width: number; height: number; children: SvgNode[] } => {
  const placed = LAYOUTS[layout](spec);
  return { width: placed.width, height: placed.height, children: drawFlow(placed, ground) };
};
