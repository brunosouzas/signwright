## MODIFIED Requirements

### Requirement: Signs of the tenavu products
`symbol` with `brand: "tenavu"` SHALL take an optional `sign` (`log`, `errors`, `audit`, `contract`, `breaker`), which draws tenavu's Part with that sign cut out of the plug in place of the letter and the moon (design.md of `marks-in-two-forms` and of `breaker-sign`). A `sign` asks for the Part by itself: `form` may be left out. `sign` with any other brand, or with `form: "signature"`, is refused. Of several refusals only the first is reported: the brand, the form, then the size.

#### Scenario: A sign inside the plug
- **WHEN** `symbol` is called with `brand: "tenavu"` and each of the five signs, with and without `form: "part"`
- **THEN** both calls draw the same tree, one path in `#0B6E75` whose outline is the plug's; the points of the sign's strokes lie outside it, and the points of the `t` and the moon that no sign's stroke covers lie inside it

#### Scenario: A sign without tenavu
- **WHEN** `symbol` is called with `sign: "log"` and no `brand`, or with `brand: "stackledger"`
- **THEN** it throws a `RangeError` naming `sign`

#### Scenario: A sign on the Signature
- **WHEN** `symbol` is called with `brand: "tenavu"`, `sign: "log"` and `form: "signature"`
- **THEN** it throws a `RangeError` naming `sign`: "a sign needs the part"

#### Scenario: Several reasons, one refusal
- **WHEN** `symbol` is called at `scale` 0.5 with `sign: "log"` and `form: "signature"`, for `stackledger`, then for `tenavu`
- **THEN** the first error is "only the tenavu mark takes a sign" and the second "a sign needs the part"

### Requirement: Mark geometry
Every mark SHALL follow the geometry of `marks-in-two-forms` design.md ("Geometry"), and the `breaker` sign that of `breaker-sign` design.md, in the 32 × 32 box. A point more than 0.05 from every edge is in a letter when it is within half the width of its centre line and more than 4.85 from the moon's centre; it is in a Part when it is in the body or a pin, and not in a contact, the letter, the moon or the sign as the tables place them.

#### Scenario: The path is the mark
- **GIVEN** the letters of the three Signatures, and the eight Parts: the three brands, and tenavu with each of its five signs
- **WHEN** a grid of points 0.1 apart over the box is tested against the path and against the tables' shapes (a stroke is every point within half its width of its line), leaving out the points within 0.05 of an edge
- **THEN** both agree on every point, and every path lies inside the 32 × 32 box

#### Scenario: A moved letter is caught
- **WHEN** the same test gets the chip with the letter's offset moved by 0.5
- **THEN** it reports points that disagree

#### Scenario: A notch outside the body is caught
- **WHEN** the same test gets a memory stick whose notches are holes that run to y 26.2, past the body's edge at 26
- **THEN** it reports points under the stick, which such a path fills
