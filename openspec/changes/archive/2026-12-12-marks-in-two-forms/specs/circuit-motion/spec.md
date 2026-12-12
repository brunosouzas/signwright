## ADDED Requirements

### Requirement: Signature on the board
`StatusAndLegend` SHALL sign its bottom right corner with the Signature of brunosouzas, the same shapes as `symbol`, all in `COLORS.text`, 28 units wide at (892, 458), with no square behind it. A Part is never drawn on the board, where a chip, a stick and a plug are neutral components.

#### Scenario: The corner holds the Signature
- **WHEN** `StatusAndLegend` is rendered
- **THEN** its last group is at `translate(892, 458)` and holds the shapes of `symbol({ x: 0, y: 0, surface: "dark", scale: 0.875 })`, all in `text`, with no square and no text node

#### Scenario: No other mark on the board
- **WHEN** the files of `src/brand/circuit/` are read
- **THEN** none imports or draws a Part or a product's mark

## MODIFIED Requirements

### Requirement: Board palette and frame rate
The module SHALL export `COLORS` with exactly these keys, every value a token: `board`, `cardIdle`, `cardActive`, `border`, `zoneBorder`, `chipBorder`, `chipBg`, `text`, `muted`, `traceIdle`, `lit`, `ok`, `warn`, `blocked`, `err`, `screw`, `pageBoard`, `ink`, `grid`; and `FPS`, equal to `tokens.motion.fps` (30).

#### Scenario: Colours come from the tokens
- **WHEN** `COLORS` is read
- **THEN** it has exactly those keys; `traceIdle` is `surface.dark.grid`, `lit` is `surface.dark.text`, `screw` is `brand.dark.border`, `ok` is `color.state.healthy`, `warn` is `color.state.transitional`, `blocked` is `color.state.blocked`, `err` is `color.state.failure`; and no file of `src/brand/circuit/` holds a colour literal

#### Scenario: Colour only for a state
- **WHEN** the values of `COLORS` are compared with the tokens
- **THEN** only `ok`, `warn`, `blocked` and `err` hold a `color.state` value, and no key holds a product accent or a `brand.dark` state role

#### Scenario: Frame rate
- **WHEN** `FPS` is read
- **THEN** it is 30, the value of `tokens.motion.fps`

### Requirement: Board chrome and legend
The module SHALL export `BoardShell` (props `gridId`, `camera`, `padding`, default `3.5%`: the board with grid and screws in a `div` filling its parent), `Zone` (title, optional subtitle), `LayerZones`, `Pad` and `StatusAndLegend`. `Pad` takes `tone`: `idle`, `lit`, `ok`, `warn` or `err`. `baseLegend(omit)` lists the `ingress` line, the `flow` bar, the `message` dot and `success`, without the labels in `omit`. A layer has no colour, so it has no legend item.

#### Scenario: Legend starts with the trace weights
- **WHEN** `baseLegend()` is read and `StatusAndLegend` is rendered with it
- **THEN** its first two items are the `ingress` line and the `flow` bar, drawn at `STROKE.ingress` and `STROKE.flow`

#### Scenario: Colours of the legend and the mark
- **WHEN** `StatusAndLegend` is rendered with `baseLegend()`
- **THEN** the `ingress` line, the `flow` bar and the `message` dot are in `lit`, only the `success` square holds a `color.state` value, and the corner's mark is in `text`

#### Scenario: A lit pad
- **WHEN** `Pad` is rendered with `tone="lit"`
- **THEN** its stroke is `lit`

#### Scenario: Omitted items
- **WHEN** `baseLegend(["message"])` is read
- **THEN** it lists `ingress`, `flow` and `success`, in that order

#### Scenario: Shell framed by a camera
- **WHEN** `BoardShell` is rendered with the `l3` camera and no padding
- **THEN** its `svg` has that camera's `viewBox` and its `div` has padding `3.5%`
