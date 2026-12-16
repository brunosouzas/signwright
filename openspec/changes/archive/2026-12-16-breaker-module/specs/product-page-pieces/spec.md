## MODIFIED Requirements

### Requirement: Connector module
`connectorModule({ product, x, y, scale })` SHALL draw tenavu's plug standing upright, extruded, its face in `iso.<product>.face` and its depth in `.edge`, with the product's sign in ink from `SIGN_OUTLINES` of the mark. `freeSocket({ x, y, scale, tone })` SHALL draw the same plug as a dashed outline, filled at 8% opacity, in ink or `paper`.

#### Scenario: The three products
- **WHEN** it is drawn for `logger`, `errors` and `audit`
- **THEN** each face takes its product's token and carries that product's sign path

#### Scenario: The circuit breaker's module
- **WHEN** it is drawn for `breaker`
- **THEN** its face is `iso.breaker.face`, its depth `iso.breaker.edge`, and its sign path is the `breaker` sign of the mark

#### Scenario: A free socket
- **WHEN** `freeSocket` is drawn with `tone: "paper"`
- **THEN** its path is dashed, its stroke is `color.panel` and its `fill-opacity` is 0.08

#### Scenario: A product with no module
- **WHEN** `product` is `contract` or a name the package does not know
- **THEN** it throws a `RangeError` naming `product`
