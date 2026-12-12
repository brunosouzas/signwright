# cover-cli delta: board-covers

## ADDED Requirements

### Requirement: Covers on the board
The repository SHALL hold three board covers as examples, each with its golden: `board-circuit-breaker` and `board-solid`, with one part on a plain ground, and `board-orders-api`, with a chip on its copper. No part may touch the Signature, and no word may be absent from the published text the cover stands for.

#### Scenario: Board goldens
- **WHEN** the test builds the three specs
- **THEN** each output is byte for byte its golden

#### Scenario: Copper at every pin
- **WHEN** the test reads `board-orders-api`
- **THEN** it has one trace for each of the chip's 18 pins, starting at the pin's end, within 0.01

#### Scenario: A board part with a wrong parameter
- **WHEN** a cover spec has a `boardChip` with a word and a symbol and a `boardTrace` with a bend off the grid
- **THEN** `pieces[0].symbol` and `pieces[1].points[2]` are reported, the command exits 1 and writes nothing

## MODIFIED Requirements

### Requirement: Cover spec format
A spec SHALL be a JSON object with `id` (safe slug), `title` and `description` (non-empty strings), optional `format` (`cover`, `banner`, `diagram`, `icon`, `favicon`, `linkedin-card`, `og`, `avatar`, `linkedin-banner`, `social`, `flow`; default `cover`) and the keys its format allows: `background`, `rings` (`cx`, `cy`, optional `radius`), `traces`, `pieces`, `custom`, `customAt`, `height`, `text`, `signature`, `brand`, `sign`. `flow` has its own ("Flow spec keys"). Any other key is an error.

#### Scenario: Unknown background and piece
- **WHEN** a spec has `background: "pink"` and a piece `{ "piece": "rocket" }`
- **THEN** both are reported, `background` before `pieces[0].piece`, the second listing the 72 piece names, the last `boardMemory`

#### Scenario: Unsafe id
- **WHEN** `id` is `../sdd` or `SDD`
- **THEN** `id` is reported as not a safe slug

#### Scenario: Invalid JSON
- **WHEN** the spec has a trailing comma
- **THEN** the command prints the parser's line and column, exits 1 and writes nothing

#### Scenario: Unknown format
- **WHEN** a spec has `format: "poster"`, or `format: 1`
- **THEN** exactly one problem is printed for `format`: "expected one of cover, banner, diagram, icon, favicon, linkedin-card, og, avatar, linkedin-banner, social, flow", the command exits 1 and writes nothing

#### Scenario: Ring count in a spec
- **WHEN** a cover, banner or diagram spec has `rings.count: 30`
- **THEN** `rings.count` is reported as "unknown parameter: the ring count comes from the format"

#### Scenario: Flow keys in another format
- **WHEN** a diagram spec has `lanes: []`
- **THEN** `lanes` is reported as an unknown key

### Requirement: Emote on a cover
A cover, banner or diagram spec SHALL accept `emote` in `pieces` like any other piece, checked with the same schema and relations, with problems reported at their JSON path. `mascot` is no longer a piece: an entry naming it is an unknown piece.

#### Scenario: Emote drawn
- **WHEN** a cover spec has the piece `{ "piece": "emote", "kind": "idea", "x": 520, "y": 160 }`
- **THEN** the command writes the cover, and its outlined group holds a `g` with `data-emote` `idea`

#### Scenario: Mascot refused
- **WHEN** a cover spec has `{ "piece": "mascot", "who": "dev", "x": 0, "y": 0 }` and `{ "piece": "emote", "kind": "zzz", "x": 0, "y": 0 }`
- **THEN** both are reported, `pieces[0].piece` ("unknown piece \"mascot\"", listing the 72 piece names, the last `boardMemory`) before `pieces[1].kind`, the command exits 1 and writes nothing

### Requirement: Question token and keyboard in a spec
Every format that takes `pieces` but `icon` SHALL accept `questionToken` and `keyboard` like any piece: checked against their parameters, with each problem at its JSON path. Their shapes go in the outlined group, and the token's `?` in the labels group, never stroked.

#### Scenario: Token and keyboard drawn
- **GIVEN** a valid cover spec whose `pieces` are `{ "piece": "questionToken", "cx": 200, "cy": 120, "scale": 1.5 }` and `{ "piece": "keyboard", "x": 300, "y": 300 }`
- **WHEN** the command builds it
- **THEN** the outlined group holds the `questionToken` body group and the `keyboard` group, whose keys each have an ancestor inside that group with `stroke` `none`; the labels group holds one `?`, with no ancestor carrying a `stroke` attribute

#### Scenario: Problems at their paths
- **GIVEN** a cover spec whose `pieces` are a `questionToken` with `scale: 0` and a `keyboard` with `width: 79`
- **WHEN** the command runs
- **THEN** it prints `pieces[0].scale` and `pieces[1].width`, in that order, exits 1 and writes nothing

#### Scenario: A character in a spec
- **WHEN** a cover spec holds `{ "piece": "mira", "x": 100, "y": 300 }`
- **THEN** `pieces[0].piece` is reported as `unknown piece "mira"`, listing the 72 piece names, the command exits 1 and writes nothing

### Requirement: Trace keys
`traces` SHALL be an array of 0 to 60 objects with `points`, 2 to 40 pairs of numbers within ±10000, and an optional boolean `pad`. Each step between two points is horizontal, vertical or at 45°, within 0.01, and has a length. An empty array draws the background alone. Every problem is reported at its JSON path, and a `color` as "unknown parameter: the trace colour comes from the background".

#### Scenario: Plain ground
- **WHEN** a cover spec has `traces: []`
- **THEN** the frame holds the background's fill and no ring, line or pad under the pieces

#### Scenario: Traces that are not traces
- **WHEN** a cover spec has `traces: {}`, then `traces: [1, { "points": [[0, 0]] }, { "points": [[0, 0], [1, "a"]], "pad": 1, "color": "color.ink", "width": 3 }]`
- **THEN** the first run reports `traces` as "expected 0 to 60 traces", and the second reports `traces[0]` as "expected an object with points and an optional pad", `traces[1].points` as "expected 2 to 40 points", `traces[2].color`, `traces[2].pad` as "expected true or false", `traces[2].points[1]` as "expected [x, y], two numbers from -10000 to 10000" and `traces[2].width` as "unknown parameter (expected points, pad)"

#### Scenario: A pin rounded to two decimals
- **WHEN** a trace has `points` `[[100, 0], [100.01, 100]]`, then `[[100, 0], [100.02, 100]]`
- **THEN** the first is drawn, and the second is reported at `points[1]`

#### Scenario: A bend off the grid
- **WHEN** a trace has `points` `[[0, 0], [100, 0], [150, 20], [150, 20]]`
- **THEN** `points[2]` and `points[3]` are reported as "a trace runs straight or at 45 degrees from the point before"
