## MODIFIED Requirements

### Requirement: Cover spec format
A spec SHALL be a JSON object with `id` (safe slug), `title` and `description` (non-empty strings), optional `format` (one of the twelve of "Unknown format"; default `cover`) and the keys its format allows: `background`, `rings` (`cx`, `cy`, optional `radius`), `traces`, `pieces`, `custom`, `customAt`, `height`, `text`, `signature`, `brand`, `sign`. `flow` and `board` have their own. Any other key is an error.

#### Scenario: Unknown background and piece
- **WHEN** a spec has `background: "pink"` and a piece `{ "piece": "rocket" }`
- **THEN** both are reported, `background` before `pieces[0].piece`, the second listing the 75 piece names, the last `boardLabel`

#### Scenario: Unsafe id
- **WHEN** `id` is `../sdd` or `SDD`
- **THEN** `id` is reported as not a safe slug

#### Scenario: Invalid JSON
- **WHEN** the spec has a trailing comma
- **THEN** the command prints the parser's line and column, exits 1 and writes nothing

#### Scenario: Unknown format
- **WHEN** a spec has `format: "poster"`, or `format: 1`
- **THEN** exactly one problem is printed for `format`: "expected one of cover, banner, diagram, icon, favicon, linkedin-card, og, avatar, linkedin-banner, social, flow, board", the command exits 1 and writes nothing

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
- **THEN** both are reported, `pieces[0].piece` ("unknown piece \"mascot\"", listing the 75 piece names, the last `boardLabel`) before `pieces[1].kind`, the command exits 1 and writes nothing

### Requirement: Question token and keyboard in a spec
Every format that takes `pieces` at its top level but `icon` SHALL accept `questionToken` and `keyboard` like any piece: checked against their parameters, with each problem at its JSON path. Their shapes go in the outlined group, and the token's `?` in the labels group, never stroked.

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
- **THEN** `pieces[0].piece` is reported as `unknown piece "mira"`, listing the 75 piece names, the command exits 1 and writes nothing

### Requirement: Layout choice
`--layout` SHALL take `wide` or `standing` and choose which drawing of a `flow` or `board` spec is written; without it the wide one is. With no value, repeated or with another value it is an invocation problem, after those of `--lang` and before those of the spec path. With a spec of another known format it is a spec problem at `format`: "--layout is for the flow and board formats"; an unknown format is reported as that alone.

#### Scenario: The two drawings
- **WHEN** the `orders-api-delivery` fixture is built with `--lang pt`, then with `--lang pt --layout wide`, then with `--lang pt --layout standing`
- **THEN** the first two files are byte-identical and equal the wide golden, and the third equals the standing golden

#### Scenario: Layout option problems
- **WHEN** the owner runs the command with a valid `--out` and `--layout` with no value, then with `--layout wide --layout standing`, then with `--layout tall`
- **THEN** it prints `--layout needs a value: wide or standing`, then `--layout given more than once`, then `--layout expects wide or standing, found tall`, each with the usage, exits 1 and writes nothing

#### Scenario: Layout on a cover
- **WHEN** a cover spec is built with `--layout standing`
- **THEN** `format: --layout is for the flow and board formats` is printed, the command exits 1 and writes nothing

#### Scenario: Layout on an unknown format
- **WHEN** a spec with `format: "poster"` is built with `--layout standing`
- **THEN** the only problem at `format` is that of an unknown format

#### Scenario: Layout of a board diagram
- **WHEN** the `board-circuit-breaker-states` fixture is built with `--lang pt`, then with `--lang pt --layout wide`, then with `--lang pt --layout standing`
- **THEN** the first two files are byte-identical and equal the wide golden, and the third equals the standing golden

### Requirement: Every spec problem at once
The command SHALL print every problem of a readable spec as `<json path>: <message>`, sorted by path (indexes as numbers, names by code point), then message, exit 1 and write nothing. But a wrong container (`pieces` not an array, an entry no object, an unknown `piece`) is one problem, children unchecked; a colour literal replaces any other problem at its path; text problems stop the check ("Language choice"); `flow` and `board` have steps ("Flow checks in order", "Board checks in order").

#### Scenario: Problems sorted
- **WHEN** a spec has a bad `title`, a bad `pieces[10]` and a bad `pieces[2]`
- **THEN** the order is `pieces[2]`, `pieces[10]`, `title`

#### Scenario: One problem per path
- **WHEN** `pieces[0]` is a `pill` with `fill: "#fff"`
- **THEN** exactly one problem is printed for `pieces[0].fill`: "colour literals are not allowed; use a token path"

#### Scenario: Wrong container
- **WHEN** `pieces` is an object holding `fill: "#fff"`, or an entry has an unknown `piece` and a colour literal
- **THEN** one problem is printed for `pieces` (or for that entry's `piece`) and nothing inside it is reported

#### Scenario: Paths in code-point order
- **WHEN** two problem paths differ only in a character above U+FFFF and one in the private-use area U+E000
- **THEN** the U+E000 path comes first

#### Scenario: Colour literal in a refused key
- **WHEN** a diagram spec has `background: "#fff"`
- **THEN** exactly one problem is printed for `background`: "colour literals are not allowed; use a token path"

#### Scenario: Table problems stop the check
- **WHEN** a spec has `text.en.open: 5` and `title: ""`
- **THEN** only `text.en.open` is reported; after the table is fixed, a second run reports `title`

#### Scenario: Steps of a board diagram
- **WHEN** a board spec has a label wider than its room and another with `size: 39`
- **THEN** only the first is printed, because the size of the words is checked in the second step
