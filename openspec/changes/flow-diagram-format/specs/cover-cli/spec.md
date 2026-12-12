## ADDED Requirements

### Requirement: Layout choice
`--layout` SHALL take `wide` or `standing` and choose which drawing of a `flow` spec is written; without it the wide one is. With no value, repeated or with another value it is an invocation problem, after those of `--lang` and before those of the spec path. With a spec of another known format it is a spec problem at `format`: "--layout is for the flow format"; an unknown format is reported as that alone.

#### Scenario: The two drawings
- **WHEN** the `orders-api-delivery` fixture is built with `--lang pt`, then with `--lang pt --layout wide`, then with `--lang pt --layout standing`
- **THEN** the first two files are byte-identical and equal the wide golden, and the third equals the standing golden

#### Scenario: Layout option problems
- **WHEN** the owner runs the command with a valid `--out` and `--layout` with no value, then with `--layout wide --layout standing`, then with `--layout tall`
- **THEN** it prints `--layout needs a value: wide or standing`, then `--layout given more than once`, then `--layout expects wide or standing, found tall`, each with the usage, exits 1 and writes nothing

#### Scenario: Layout on a cover
- **WHEN** a cover spec is built with `--layout standing`
- **THEN** `format: --layout is for the flow format` is printed, the command exits 1 and writes nothing

#### Scenario: Layout on an unknown format
- **WHEN** a spec with `format: "poster"` is built with `--layout standing`
- **THEN** the only problem at `format` is that of an unknown format

## MODIFIED Requirements

### Requirement: Invocation problems
The command SHALL exit 1 with the problem and the usage line, writing nothing, when: an option other than `--out`, `--lang` or `--layout` is given, `--out` has no value, is missing or is repeated, the out path does not end in `.svg`, its folder does not exist, it names a folder, `--lang` has no value, is repeated or is not a language code, `--layout` has a problem ("Layout choice"), no spec path or more than one is given, or the spec cannot be read. Only the first is reported, in that order.

#### Scenario: Missing out
- **WHEN** the owner runs `npm run cover -- cover.json`
- **THEN** it prints `--out <file.svg> is required` and the usage, exits 1, and writes nothing

#### Scenario: Wrong extension and two specs
- **WHEN** the owner runs `npm run cover -- a.json b.json --out cover.png`
- **THEN** only the out-path problem is printed, because it comes first in the order, and the command exits 1

#### Scenario: Missing folder
- **WHEN** `--out` names `missing/cover.svg` and `missing/` does not exist
- **THEN** it prints that the folder does not exist and exits 1

#### Scenario: Out names a folder
- **WHEN** `--out` names `covers.svg` and `covers.svg/` is a folder
- **THEN** it prints that the output is a folder and exits 1

#### Scenario: Language option problems
- **WHEN** the owner runs the command with a valid `--out` and `--lang` with no value, then with `--lang pt --lang en`, then with `--lang PT`
- **THEN** it prints `--lang needs a value: <code>`, then `--lang given more than once`, then `--lang expects a language code such as pt or en, found PT`, each with the usage, exits 1 and writes nothing

### Requirement: Cover spec format
A spec SHALL be a JSON object with `id` (safe slug), `title` and `description` (non-empty strings), optional `format` (`cover`, `banner`, `diagram`, `icon`, `favicon`, `linkedin-card`, `og`, `avatar`, `linkedin-banner`, `social`, `flow`; default `cover`) and the keys its format allows: `background`, `rings` (`cx`, `cy`, optional `radius`), `pieces`, `custom`, `customAt`, `height`, `text`, `signature`, `brand`, `sign`. Each format says which it refuses or needs; `flow` has its own keys ("Flow spec keys"). Another top-level key is an error.

#### Scenario: Unknown background and piece
- **WHEN** a spec has `background: "pink"` and a piece `{ "piece": "rocket" }`
- **THEN** both are reported, `background` before `pieces[0].piece`, the second listing the 67 piece names, the last `keyboard`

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

### Requirement: Every spec problem at once
When a readable spec breaks several rules, the command SHALL print every problem as `<json path>: <message>`, sorted by path (indexes as numbers, names by code point), then by message, exit 1 and write nothing. Exceptions: a wrong container (`pieces` not an array, an entry not an object, an unknown `piece`) is one problem, children unchecked; a colour literal is reported once and replaces any other problem at its path, format refusals included; text problems stop the check ("Language choice"); a flow spec has steps ("Flow checks in order").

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
