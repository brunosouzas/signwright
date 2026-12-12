// Unit tests of the keys and the references of a flow spec (spec
// flow-diagrams, "Flow spec keys" to "Flow checks in order"; change
// flow-diagram-format, task 2.1). Each test title is the spec scenario it proves.
import { describe, expect, test } from "vitest";
import { validateCoverSpec } from "../../src/pieces/cover";
import { changed, flowFixture, flowSpec } from "./flow-fixtures";

const problems = (spec: unknown): string[] => validateCoverSpec(spec).map(({ path, message }) => `${path}: ${message}`);
const NODE_KEYS = "id, lane, col, row, name, icon, note, state";
const delivery = flowFixture("orders-api-delivery");
/** The delivery fixture with some of its values replaced, whatever their type. */
const with_ = (change: (spec: any) => void): unknown => changed(delivery as any, change);

describe("Flow spec keys", () => {
  test("A coordinate is refused", () => {
    expect(problems(with_((s) => { s.nodes[0].x = 40; s.height = 300; }))).toEqual([
      "height: unknown key (expected id, title, description, format, lanes, nodes, links, main, text)",
      `nodes[0].x: unknown key (expected ${NODE_KEYS})`,
    ]);
  });

  test("Empty name", () => {
    expect(problems(with_((s) => { s.nodes[0].name = ""; s.links[0].words = []; }))).toEqual([
      "links[0].words: expected one or two non-empty strings",
      "nodes[0].name: expected a non-empty string",
    ]);
  });

  test("Backticks around nothing are an empty name", () => {
    expect(problems(with_((s) => { s.nodes[0].name = "``"; s.nodes[1].note = "` `"; s.lanes[0].name = "````"; s.links[0].words = ["``"]; }))).toEqual([
      "lanes[0].name: expected a non-empty string",
      "links[0].words: expected one or two non-empty strings",
      "nodes[0].name: expected a non-empty string",
      "nodes[1].note: expected a non-empty string",
    ]);
  });

  test("Words of one or two strings", () => {
    expect(problems(with_((s) => { s.links[0].words = "PR"; s.links[3].words = ["PR", "fix"]; }))).toEqual([]);
    expect(problems(with_((s) => { s.links[0].words = ["a", "b", "c"]; s.links[3].words = ["a", 1]; }))).toEqual([
      "links[0].words: expected one or two non-empty strings",
      "links[3].words: expected one or two non-empty strings",
    ]);
  });

  test("A list or an entry of the wrong shape is one problem", () => {
    expect(problems(with_((s) => { s.lanes = { id: "a" }; s.nodes[1] = ["x"]; s.links[2] = null; s.main = "feature"; }))).toEqual([
      "lanes: missing or not an array",
      "links[2]: expected an object with from, to, words, back",
      "main: missing or not an array",
      `nodes[1]: expected an object with ${NODE_KEYS}`,
    ]);
    expect(problems({ format: "flow" })).toEqual([
      "description: expected a non-empty string",
      "id: expected a safe slug (lowercase letters, digits, single hyphens), found nothing",
      "lanes: missing or not an array",
      "links: missing or not an array",
      "main: missing or not an array",
      "nodes: missing or not an array",
      "title: expected a non-empty string",
    ]);
  });
});

describe("Flow spec limits", () => {
  test("Too many nodes", () => {
    const many = Array.from({ length: 41 }, (_, i) => [`n${i}`, i % 10, Math.floor(i / 10)] as const);
    expect(problems(flowSpec(many, ["n0>n1"]))).toEqual(["nodes: expected 2 to 40 nodes, found 41"]);
  });

  test("The other limits name their range", () => {
    expect(problems(with_((s) => { s.nodes[0].col = 12; s.nodes[1].row = 1.5; s.links = []; s.lanes = Array.from({ length: 13 }, (_, i) => ({ id: `l${i}` })); s.main = ["feature"]; }))).toEqual([
      "lanes: expected 1 to 12 lanes, found 13",
      "links: expected 1 to 80 links, found 0",
      "main: expected at least 2 nodes, found 1",
      "nodes[0].col: expected an integer from 0 to 11, found 12",
      "nodes[1].row: expected an integer from 0 to 11, found 1.5",
    ]);
  });
});

describe("Flow references", () => {
  test("Unknown node", () => {
    expect(problems(with_((s) => { s.links[3].to = "relase"; }))).toEqual(["links[3].to: no node has the id relase"]);
  });

  test("Main path without a link", () => {
    expect(problems(with_((s) => { s.main = ["feature", "test"]; }))).toEqual(["main[1]: no link goes from feature to test"]);
  });

  test("Repeated link and link to itself", () => {
    expect(problems(with_((s) => { s.main = ["feature", "main"]; s.links[5] = { from: "main", to: "release" }; s.links[6] = { from: "uat", to: "uat" }; }))).toEqual([
      "links[5]: repeats links[2], from main to release",
      "links[6].to: the link goes to its own node, uat",
    ]);
  });

  test("Two nodes in one place", () => {
    expect(problems(with_((s) => { Object.assign(s.nodes[4], { lane: s.nodes[1].lane, col: s.nodes[1].col, row: 0 }); }))).toEqual(["nodes[4]: in the same place as nodes[1]: give it another row or col"]);
  });

  test("Repeated ids, an unknown lane and the main path", () => {
    expect(problems(with_((s) => { s.lanes[2].id = "main"; s.nodes[3].id = "feature"; s.links[3].from = "feature"; s.main = ["prod", "main", "ghost", "main"]; }))).toEqual([
      "lanes[2].id: lanes[0] has the id main too",
      "main[1]: links[9] goes back, so it is not part of the main path",
      "main[2]: no node has the id ghost",
      "main[3]: main is already in the main path",
      "nodes[3].id: nodes[0] has the id feature too",
      ...[6, 7, 8, 9].map((i) => `nodes[${i}].lane: no lane has the id tag`),
    ]);
  });
});

describe("Flow checks in order", () => {
  test("Several keys at once", () => {
    expect(problems(with_((s) => { delete s.lanes[1].id; s.nodes[2].col = -1; s.links[0].back = "yes"; }))).toEqual([
      "lanes[1].id: missing",
      'links[0].back: expected true or false, found "yes"',
      "nodes[2].col: expected an integer from 0 to 11, found -1",
    ]);
  });

  test("References before drawings", () => {
    const broken = with_((s) => { s.links[3].to = "ghost"; s.nodes[0].name = "m".repeat(90); });
    expect(problems(broken)).toEqual(["links[3].to: no node has the id ghost"]);
    expect(problems(with_((s) => { s.nodes[0].name = "m".repeat(90); }))).not.toEqual([]);
  });

  test("A colour literal and an unknown text key stop the check at the keys", () => {
    expect(problems(with_((s) => { s.nodes[0].note = "#fff"; s.links[3].to = "ghost"; }))).toEqual(["nodes[0].note: colour literals are not allowed; use a token path"]);
    const tables = with_((s) => { s.text = { pt: { a: "x" } }; s.nodes[0].name = "@b"; s.links[3].to = "ghost"; });
    expect(validateCoverSpec(tables, { lang: "pt" })).toEqual([{ path: "nodes[0].name", message: "unknown text key b" }]);
  });
});

describe("Look of a node", () => {
  test("Colour by kind is refused", () => {
    expect(problems(with_((s) => { s.nodes[3].fill = "color.state.healthy"; }))).toEqual([`nodes[3].fill: unknown key (expected ${NODE_KEYS})`]);
  });
  test("Unknown icon", () => {
    expect(problems(with_((s) => { s.nodes[3].icon = "database"; }))).toEqual(["nodes[3].icon: expected one of application, branch, decision, done, exchange, person, queue, server, store, tag"]);
  });
  test("Role is not a state", () => {
    expect(problems(with_((s) => { s.nodes[3].state = "caller"; }))).toEqual(["nodes[3].state: expected one of healthy, transitional, blocked, failure"]);
  });
});
