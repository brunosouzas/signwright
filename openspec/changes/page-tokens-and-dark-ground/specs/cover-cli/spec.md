## MODIFIED Requirements

### Requirement: Invocation problems
The command SHALL exit 1 with the problem and the usage line, writing nothing, when: an option other than `--out`, `--lang`, `--layout` or `--surface` is given, `--out` has no value, is missing or is repeated, the out path does not end in `.svg`, its folder does not exist, it names a folder, an option has a bad value ("Option values"), no spec path or more than one is given, or the spec cannot be read. Only the first is reported, in that order.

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

## ADDED Requirements

### Requirement: Option values
`--lang` SHALL be a problem when it has no value, is repeated or is not a language code; `--layout` and `--surface` when they break "Layout choice" and "Surface choice". These come after the problems of `--out` and before those of the spec path, in the order `--lang`, `--layout`, `--surface`; only the first is reported.

#### Scenario: Order of option problems
- **WHEN** the owner runs the command with a valid `--out`, `--lang PT`, `--layout tall` and `--surface sepia`, then with `--layout tall --surface sepia`
- **THEN** the first prints only `--lang expects a language code such as pt or en, found PT`, the second only `--layout expects wide or standing, found tall`, each with the usage, exits 1 and writes nothing

### Requirement: Surface choice
`--surface` SHALL take `light` or `dark` and choose the ground of a `flow` drawing (flow-diagrams, "Ground of a flow drawing"); without it the light one is. With no value, repeated or with another value it is an invocation problem, after those of `--layout` and before those of the spec path. With a spec of another known format it is a spec problem at `format`: "--surface is for the flow format". The library takes it as `CoverOptions.surface`.

#### Scenario: Dark is deterministic
- **WHEN** the `dead-letter-path` fixture is built with `--lang en --surface dark`, then again with the same options
- **THEN** both files are byte-identical, their first drawn node is the `#121110` rect, and `wrote <file.svg>` is printed

#### Scenario: Surface option problems
- **WHEN** the owner runs the command with a valid `--out` and `--surface` with no value, then with `--surface dark --surface light`, then with `--surface sepia`
- **THEN** it prints `--surface needs a value: light or dark`, then `--surface given more than once`, then `--surface expects light or dark, found sepia`, each with the usage, exits 1 and writes nothing

#### Scenario: Surface on another format
- **WHEN** the `board-circuit-breaker-states` fixture is built with `--lang pt --surface dark`, and a cover spec with `--surface light`
- **THEN** each prints `format: --surface is for the flow format`, exits 1 and writes nothing

#### Scenario: Surface on an unknown format
- **WHEN** a spec with `format: "poster"` is built with `--surface dark`
- **THEN** the only problem at `format` is that of an unknown format
