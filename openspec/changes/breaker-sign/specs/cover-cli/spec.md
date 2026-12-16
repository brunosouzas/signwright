## MODIFIED Requirements

### Requirement: Product sign on an avatar
An `avatar` spec with `brand: "tenavu"` SHALL accept `sign` (`log`, `errors`, `audit`, `contract`, `breaker`), passed to `symbol`. A `sign` without tenavu is reported as `sign: only the tenavu mark takes a sign`; any other format, `favicon` included, reports `sign: not used by the <format> format`, because a favicon is the Signature, and a sign is drawn only inside the Part. Where a format refuses `brand` or `sign`, that message is the only one for the key.

#### Scenario: Connector icon
- **WHEN** an `avatar` spec has `brand: "tenavu"` and `sign: "log"`
- **THEN** the written SVG holds what `symbol` draws for tenavu with that `sign` at (9, 9): the plug with the three lines, and no `t` and no moon

#### Scenario: Breaker icon
- **WHEN** an `avatar` spec has `brand: "tenavu"` and `sign: "breaker"`
- **THEN** the written SVG holds what `symbol` draws for tenavu with `sign: "breaker"` at (9, 9), and no `t` and no moon

#### Scenario: Sign refused
- **WHEN** a favicon spec has `brand: "tenavu"` and `sign: "log"`, then an avatar spec has `sign: "log"` and no brand, then `sign: "x"` with tenavu
- **THEN** each run reports, in turn, `sign: not used by the favicon format`, `sign: only the tenavu mark takes a sign`, `sign: expected one of log, errors, audit, contract, breaker, found "x"`, and writes nothing

#### Scenario: Format refusal wins
- **WHEN** an `og` spec has `brand: "acme"` and `sign: "log"`, then a cover spec holds a `symbol` piece with `brand: "stackledger"` and `sign: "log"`
- **THEN** only `brand: not used by the og format` and `sign: not used by the og format` are reported for those keys, then `pieces[0].sign: only the tenavu mark takes a sign`, with nothing written
