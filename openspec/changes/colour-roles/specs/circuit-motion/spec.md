## MODIFIED Requirements

### Requirement: Board palette and frame rate
The module SHALL export `COLORS` with exactly these keys, every value a token: `board`, `cardIdle`, `cardActive`, `border`, `zoneBorder`, `chipBorder`, `chipBg`, `text`, `muted`, `traceIdle`, `lit`, `ok`, `warn`, `blocked`, `err`, `screw`, `pageBoard`, `ink`, `grid`; and `FPS`, equal to `tokens.motion.fps` (30).

#### Scenario: Colours come from the tokens
- **WHEN** `COLORS` is read
- **THEN** it has exactly those keys; `traceIdle` is `surface.dark.grid`, `lit` is `surface.dark.text`, `screw` is `brand.dark.border`, `ok` is `color.state.healthy`, `warn` is `color.state.transitional`, `blocked` is `color.state.blocked`, `err` is `color.state.failure`; and no file of `src/brand/circuit/` holds a colour literal

#### Scenario: Colour only for a state
- **WHEN** the values of `COLORS` are compared with the tokens
- **THEN** only `ok`, `warn`, `blocked` and `err` hold a `color.state` value, and no key holds a product accent, `brand.dark.accent`, `illustration.accent` or a `brand.dark` state role

#### Scenario: Frame rate
- **WHEN** `FPS` is read
- **THEN** it is 30, the value of `tokens.motion.fps`

### Requirement: Trace by role
The `Trace` component SHALL draw the idle track of its points at `STROKE.idle` in `traceIdle`, then the revealed prefix at the width of its role (`ingress`, `flow` or `branch`), round caps and joins, `fill="none"`. The lit colour is `lit` for every role, unless `color` is given; `idle={false}` leaves out the track.

#### Scenario: A flow trace half lit
- **WHEN** a `flow` trace is drawn with progress 0.5
- **THEN** it has an idle path at width 1.75 and a lit path at width 4.5 in `lit` ending half way, both with `fill="none"`

#### Scenario: Ingress is told by its width
- **WHEN** an `ingress` trace is drawn with progress 1
- **THEN** its lit path is at `STROKE.ingress` in `lit`, the colour of a `flow` trace

#### Scenario: Not lit yet
- **WHEN** an `ingress` trace is drawn with progress 0
- **THEN** only the idle path is drawn

#### Scenario: Colour and track overridden
- **WHEN** a `flow` trace is drawn with a colour and `idle={false}`
- **THEN** only the lit path is drawn, at width 4.5 in that colour

### Requirement: Board chrome and legend
The module SHALL export `BoardShell` (props `gridId`, `camera`, `padding`, default `3.5%`: the board with grid and screws in a `div` filling its parent), `Zone` (title, optional subtitle), `LayerZones`, `Pad` and `StatusAndLegend`. `Pad` takes `tone`: `idle`, `lit`, `ok`, `warn` or `err`. `baseLegend(omit)` lists the `ingress` line, the `flow` bar, the `message` dot and `success`, without the labels in `omit`. A layer has no colour, so it has no legend item.

#### Scenario: Legend starts with the trace weights
- **WHEN** `baseLegend()` is read and `StatusAndLegend` is rendered with it
- **THEN** its first two items are the `ingress` line and the `flow` bar, drawn at `STROKE.ingress` and `STROKE.flow`

#### Scenario: Colours of the legend and the mark
- **WHEN** `StatusAndLegend` is rendered with `baseLegend()`
- **THEN** the `ingress` line, the `flow` bar and the `message` dot are in `lit`, only the `success` square holds a `color.state` value, and the `b` is `ink` on a square filled `text`

#### Scenario: A lit pad
- **WHEN** `Pad` is rendered with `tone="lit"`
- **THEN** its stroke is `lit`

#### Scenario: Omitted items
- **WHEN** `baseLegend(["message"])` is read
- **THEN** it lists `ingress`, `flow` and `success`, in that order

#### Scenario: Shell framed by a camera
- **WHEN** `BoardShell` is rendered with the `l3` camera and no padding
- **THEN** its `svg` has that camera's `viewBox` and its `div` has padding `3.5%`
