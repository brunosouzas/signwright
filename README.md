# signwright

[![CI](https://github.com/brunosouzas/signwright/actions/workflows/ci.yml/badge.svg)](https://github.com/brunosouzas/signwright/actions/workflows/ci.yml)
[![OpenSpec](https://github.com/brunosouzas/signwright/actions/workflows/openspec.yml/badge.svg)](https://github.com/brunosouzas/signwright/actions/workflows/openspec.yml)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

The visual identity of [brunosouzas.com](https://brunosouzas.com): design tokens, illustration pieces and motion components, all made with code.

![A cover built from the pieces: a one-line request becomes a reviewed spec before any code.](test/fixtures/covers/spec-driven-development.svg)

## Contents

- [Status](#status)
- [What it is](#what-it-is)
- [How it works](#how-it-works)
- [Install](#install)
- [Commands](#commands)
- [Motion components](#motion-components)
- [Illustration pieces and covers](#illustration-pieces-and-covers)
- [Product page pieces](#product-page-pieces)
- [Decisions](#decisions)
- [How this project is built](#how-this-project-is-built)
- [Security](#security)
- [Contributing](#contributing)
- [Licence](#licence)

## Status

Early. The first change of the [roadmap](docs/roadmap.md) is implemented: the token source and its CSS, TypeScript and JSON exports, and the motion components. The video scenes are not here: since 2026-12-01 they live in the author's private repository `brunosouzas/brunosouzas-videos` ([ADR 0012](docs/adr/0012-videos-in-their-own-repository.md)). The illustration pieces (roadmap item 3), the metro and diagram pieces (item 6) stackledger's map markers, zones and icons (AB#167, 0.3.0) and the body diagram pieces (AB#141, 0.3.2) are implemented: the static drawing library that covers, banners, diagrams and videos share, with a command that builds a blog cover from a JSON spec. The published covers are not ported to it yet (item 5). The bank objects and the emotes are pieces too; the first cast of characters left in 0.24.0 ([ADR 0023](docs/adr/0023-the-first-cast-retires.md)). New videos are language-neutral by default ([ADR 0005](docs/adr/0005-neutral-videos-and-the-cast.md), applied in the videos repository). Since 0.7.0 every piece follows one grammar ([ADR 0009](docs/adr/0009-one-piece-grammar.md)) and every written SVG carries its own faces ([ADR 0008](docs/adr/0008-type-inside-the-image.md)); see [Upgrading to 0.7.0](#upgrading-to-070). 0.8.0 maps the site palette onto the brand roles and adds the category badges; see [Upgrading to 0.8.0](#upgrading-to-080). 0.8.1 adds stackledger's accent, retunes the city backdrop to the v2 neutrals and redraws `ledgerMark` as a white page; see [Upgrading to 0.8.1](#upgrading-to-081). 0.24.0 gives orange one meaning, blocked, draws every mark again in two forms, sets every image in IBM Plex, the type of the site, and draws the circuit board with parts of a motherboard; see [Upgrading to 0.24.0](#upgrading-to-0240).

## What it is

The blog's articles explain how systems behave: a circuit breaker opening, a pipeline promoting a build, a message being retried. Static diagrams show the states; an animation shows the change. This repository keeps the one visual language both are drawn in, so a reader recognises the site in an article, on LinkedIn and on a slide.

- **Design tokens, one source.** Colours with fixed meanings (green healthy, yellow transitional, orange blocked, red failure, under `color.state.*`; [ADR 0017](docs/adr/0017-colour-roles-orange-is-a-state.md)), the brand palette, one type family, IBM Plex (Sans, Mono and Serif), for the pages (`site.font.*`) and for the written SVGs and the videos (`font.*`; [ADR 0022](docs/adr/0022-one-type-family-ibm-plex.md)), the thick ink outline, radii, and motion timings. Exported as CSS variables for the site, TypeScript for the animations and JSON for anything else (the SVG generators of the static diagrams).
- **Motion components.** React components for [Remotion](https://www.remotion.dev): an ink block, a pill label, an arrow that draws itself, a token travelling along a transition, call-result squares, a countdown ring. Flow primitives in `src/brand/flow-components.tsx` add a white hexagonal `Exchange`, rail-ended `Queue`, white-tab `TaggedContainer` and persistent `PositionedToken` (stationary or path-positioned; an optional `radius`, 17 by default). `FailureRateBar` (`src/brand/rate-bar.tsx`, its pure shapes in `rate-bar-shape.ts`) draws a failure rate against a threshold: a white track, a `color.state.failure` fill at least as wide as its height and never wider than the track, and an ink tick; a rate outside [0, 1], a threshold outside (0, 1) or a size that is not a positive finite number throws a `RangeError` naming the prop. Copy identities, splits and ACK/NACK rules belong to scenes, not to a generic message engine.
- **Illustration pieces.** The objects the blog's covers and diagrams draw again and again (pill label, sheet, code panel, robot, server stack, gear, road, the 34 EIP icons and more), each a pure TypeScript function that returns an SVG node tree from the tokens. The same tree becomes an SVG file for a cover and React elements for a scene, and a scene animates a piece by recomputing its parameters every frame. See [Illustration pieces and covers](#illustration-pieces-and-covers).
- **Emotes and scenery.** Eight reaction symbols with a fixed meaning, and objects with two small eyes: a robot and six bank objects. No character: the first cast left the package in 0.24.0 ([ADR 0023](docs/adr/0023-the-first-cast-retires.md)). See [Emotes and objects](#emotes-and-objects).

The style started from the illustration covers of the [Spotify Engineering blog](https://engineering.atspotify.com/) and, since 0.7.0, follows the brand's own grammar: flat shapes, one rounded ink outline, no hard shadow, white bodies on a warm page, and colour only where it means a state ([ADR 0009](docs/adr/0009-one-piece-grammar.md), [ADR 0017](docs/adr/0017-colour-roles-orange-is-a-state.md)).

## How it works

The context, the flows and the module map are in [docs/architecture.md](docs/architecture.md).

```text
tokens/source.json ──► tokens/generated/tokens.css  ──► brunosouzas.com (site repository)
                   ├─► tokens/generated/tokens.ts   ──► src/brand (motion components, circuit board) ──► video scenes (brunosouzas-videos)
                   └─► tokens/generated/tokens.json ──► other scripts

src/pieces (pure functions → SVG node tree) ──► toSvg   ──► covers (npm run cover), diagrams
                                            └─► toReact ──► React and Remotion consumers
```

The generated files are committed, so a consumer can read them without running Node. CSS custom properties carry the prefix `--ds-` (for example `--ds-color-ink`, `--ds-motion-pop-damping`) so they do not clash with the site's own theme names.

## Install

The tokens and the illustration pieces are published on npm as [`@brunosouzas/signwright`](https://www.npmjs.com/package/@brunosouzas/signwright), with provenance; releases follow [docs/release.md](docs/release.md). Its one runtime dependency is `harfbuzzjs`, pinned exactly, which subsets the fonts it ships in `fonts/` (IBM Plex Sans, Mono and Serif, under the [SIL Open Font License](fonts/OFL.txt)); the circuit board of the EIP videos is published as `./motion` (React only); Remotion and the other motion components stay in this repository, outside the package, and the video scenes live in the private repository `brunosouzas/brunosouzas-videos` ([ADR 0012](docs/adr/0012-videos-in-their-own-repository.md)).

```bash
npm install @brunosouzas/signwright
```

| Import | What it gives |
|---|---|
| `@brunosouzas/signwright` | the pieces, `toSvg`, `pose`, the cover spec helpers and `tokens` |
| `@brunosouzas/signwright/react` | `toReact`, for React and Remotion (needs `react` 19) |
| `@brunosouzas/signwright/fonts` | `embedFonts`, for Node: embeds the IBM Plex faces a tree's text uses (reads `fonts/`, loads WebAssembly) |
| `@brunosouzas/signwright/motion` | the circuit board of the EIP videos: its parts (`Message`, `Caller`, `Application`, `ExternalSystem`, `Queue`, `DeadLetterQueue`, `Memory`, `Wait`, `CompactChip`, `ExpansionSlot`), its mechanisms (`Switch`, `Door`), the objects of a story (`RequestBubble`, `QuestionSheet`, `QuestionMark`, `CodeScreen`, `Folder`, `Lens`, `GoStamp`), the lanes (`LANES`), `BoardShell`, `StatusLine`, `Trace`, the camera and the `Builder` timeline engine (needs `react` 19, not Remotion; [grammar](docs/circuit-board.md)) |
| `@brunosouzas/signwright/scroll` | `scrollStories()`, for the browser: a drawing that tells its story as the reader scrolls, in three behaviours (no React; [guide](docs/scroll-stories.md)) |
| `@brunosouzas/signwright/scroll.css` | its layout, with the `--ds-*` properties of `tokens.css` |
| `@brunosouzas/signwright/iso` | the isometric pieces of a product page ([ADR 0028](docs/adr/0028-product-pages-in-isometric-view.md)): SVG text for a page's build, no script, no React ([below](#product-page-pieces)) |
| `@brunosouzas/signwright/tokens` | the typed `tokens` object |
| `@brunosouzas/signwright/tokens.css` | the `--ds-*` custom properties |
| `@brunosouzas/signwright/tokens.json` | the plain values |

```ts
import { pill, toSvg, tokens } from "@brunosouzas/signwright";
const label = pill({ x: 60, y: 30, text: "main" });
```

The package also installs the cover command as `signwright-cover <spec.json> --out <file.svg>`.

### Type in a written image

An SVG shown through `<img>` cannot load web fonts, so a written image carries its own: `embedFonts(tree)` adds one `<style>` after the `<desc>` with a `@font-face` per shipped face the tree's text uses (IBM Plex Sans Regular and Bold, IBM Plex Mono Regular and Bold, and IBM Plex Serif Bold for `headline`; no weight above 700, [ADR 0022](docs/adr/0022-one-type-family-ibm-plex.md)), each a subset holding only the glyphs drawn ([ADR 0008](docs/adr/0008-type-inside-the-image.md)). The cover command and `npm run pieces:sheet` call it before they write; a tree whose text names none of these families is returned unchanged. It is async, reads only the faces it needs, and rejects naming the font file or `harfbuzzjs` when one fails to load. It lives in its own entry so the root entry stays importable in a browser. Its output is for written files and `<img>`: when you inline a piece's SVG in an HTML page, skip `embedFonts` and let the page's fonts apply, because an inline `<style>` with `@font-face` applies to the whole document and would replace the page's own IBM Plex with a subset.

```ts
import { coverTree, toSvg } from "@brunosouzas/signwright";
import { embedFonts } from "@brunosouzas/signwright/fonts";
const svg = toSvg(await embedFonts(coverTree(spec)));
```

## Commands

Requirements: Node.js 22.12 or later.

```bash
npm ci                                            # install the pinned dependencies
npm run tokens                                    # validate tokens/source.json and write tokens/generated/
npm run tokens:check                              # fail if tokens/generated/ is stale (CI runs this)
npm run typecheck                                 # tsc over src/, scripts/ and test/
npm test                                          # unit and integration tests (no rendering, no network)
npm run build                                     # compile the package into dist/ (the package test needs it)
npm run cover -- cover.json --out card.svg        # build a blog cover (or a banner, diagram or icon) from its spec
npm run cover -- flow.json --out flow.svg --layout standing  # a flow diagram's drawing for a phone (default: wide)
npm run cover -- states.json --out states.svg --lang pt --layout standing  # the same for a board diagram
npm run cover -- flow.json --out flow-dark.svg --surface dark  # a flow diagram on the dark ground (default: light)
npm run pieces:sheet -- --out out/pieces.svg      # every piece once, labelled, for review
npm run pieces:sheet -- --out out/dark.svg --surface dark  # the same on the dark surface
npm run iso:sheet -- --out out/iso.svg            # every product page piece once, and a catalogue board, for review
npm run png -- card.svg --out card.png            # a written SVG as PNG, through Chrome (repository only)
npm run advances                                  # rewrite the flow diagrams' letter widths after a font in fonts/ changes
```

- Change a token value in `tokens/source.json` and run `npm run tokens`; never edit `tokens/generated/` by hand. An invalid source prints every problem and writes nothing.
- `out/`, which the examples above write to, is ignored by Git.
- `npm run png -- <file.svg> --out <file.png> [--width <px>] [--ground <#rrggbb>] [--zones]` shows a written SVG through one `<img>` in headless Chrome (the renderer that honours the embedded faces, [ADR 0008](docs/adr/0008-type-inside-the-image.md)) and saves the screenshot at the SVG's own size, device scale 1. `--width` shows it smaller (the height follows), `--ground` puts it on a page of that colour with a 24 px margin, `--zones` draws LinkedIn's profile photo zones over a LinkedIn banner (in the page, never in the image). It is a repository script, not part of the package or of `signwright-cover`, and needs Google Chrome or Chromium: the macOS applications, `google-chrome` or `chromium` on `PATH`, or `SIGNWRIGHT_CHROME` set to the executable. A browser that fails, takes over 60 s or writes the wrong size exits 1 and leaves the target as it was.

## Motion components

`src/brand/` holds React components for [Remotion](https://www.remotion.dev) and their frame logic. The circuit board (`src/brand/circuit/`) is published as `./motion`; its grammar (parts, trace weights, colour roles, behaviour rules) is [docs/circuit-board.md](docs/circuit-board.md). The rest of the folder is not in the npm package, and no video uses it: the videos repository takes the board from the package, and its copy of the rest is gone since 2026-12-13 ([ADR 0012](docs/adr/0012-videos-in-their-own-repository.md), [ADR 0016](docs/adr/0016-motion-subpath-starts-with-the-board.md)).

The components take every colour and size from the tokens, and what is visible at a frame (arrow progress, travelling tokens, focus and dimming, captions, countdown, call results) comes from pure functions in `src/brand/motion.ts`, which the tests check without rendering.

The stage a video scene is drawn on is in the `scene.*` tokens (0.12.0), in composition pixels (the 16:9 composition is 1920 x 1080) and the same in every format:

| Token | Value | What |
|---|---|---|
| `scene.ringRadius`, `scene.ringStep`, `scene.ringWidth` | 100, 34, 2.5 | the stage rings: first radius, gap, stroke width |
| `scene.ringReach` | 1.2 | the rings reach the frame's larger side times this ratio |
| `scene.pathDash`, `scene.pathGap`, `scene.pathWidth` | 4, 18, 6 | the dashed motion path a travelling object follows, drawn with round caps, so each dash reads as a dot |
| `scene.pathColor` | `#5C5852` | the path's colour on the light stage, equal to `brand.light.textMuted` (a test keeps the two equal) |

`stageRingRadii(width, height, values = tokens.scene)` in `src/brand/motion.ts` gives the ring radii for a frame (65 for 1920 x 1080, 45 for 1080 x 1350), and the `Rings` component draws them; it refuses a size that is not a positive finite number and more than 1000 rings.

`MotionPath` (`src/brand/components.tsx`) draws the dashed motion path: a scene-supplied SVG path `d`, in composition pixels, with no fill, stroked `scene.pathColor` at `scene.pathWidth`, dashed `scene.pathDash` / `scene.pathGap` with round caps, at the `opacity` the scene gives. It reads no frame of its own, so a scene can draw it at any frame (a rewind feeds its object frame). `motionPathAt(frame, fadeIn, fadeOut?)` in `src/brand/motion.ts` gives that opacity: 0 before `fadeIn`, rising linearly to 1 over it, falling linearly to 0 over the optional `fadeOut`; at opacity 0 nothing is drawn. It throws a `RangeError` naming `frame`, `fadeIn` or `fadeOut` when one is not finite or not in order.

## Illustration pieces and covers

`src/pieces/` holds the drawing library. A piece is a function from plain parameters to `{ body, text }`: `body` holds the shapes, drawn inside the outlined group, and `text` the words and glyphs, drawn after every shape so the outline never strokes a letter. Pieces read only the generated tokens and never a file, so a Remotion scene can import them.

- `toSvg(node)` writes a tree as SVG text; `toReact(node)` turns the same tree into React elements. Both describe the same elements, attributes and text, which the tests check.
- `pose(node, { x, y, tilt, squash, hop, scale, shake, opacity })` animates any piece around its base point; a scene recomputes the numbers every frame.
- Every colour parameter is a token path (`"color.state.healthy"`, `"color.ink"`), never a hex value, except the three data fills of the map pieces below. Each piece checks its parameters before drawing and names the first wrong one. Positions and points take any finite number, because a map has no edge; sizes stay within 10000. A drawing that would hold a non-finite number throws `<piece>: the drawing overflows`.
- The 75 pieces, with their anchors, parameters and defaults, are listed in [design §4](openspec/changes/archive/2026-10-23-illustration-pieces/design.md) (the 26 cover pieces), in [design §3](openspec/changes/archive/2026-10-23-metro-and-diagram-pieces/design.md) of `metro-and-diagram-pieces` (the nine map and diagram pieces) and in [design §3, §5 and §6](openspec/changes/archive/2026-10-23-stackledger-map-and-link-pieces/design.md) of `stackledger-map-and-link-pieces` (the six markers, zones and icons) and in [design §3 to §5](openspec/changes/archive/2026-10-23-body-diagram-pieces/design.md) of `body-diagram-pieces` (the ten body diagram pieces), plus `stateStart` ([design §4](openspec/changes/archive/2026-10-24-designer-formats/design.md) of `designer-formats`), `headline`, `questionToken`, `keyboard`, `stateSign`, the parts of the board and the three pieces of a board diagram (below); the rules are in [`openspec/specs/illustration-pieces/`](openspec/specs/illustration-pieces/spec.md). `npm run pieces:sheet -- --out <file.svg>` draws them all, and `--surface dark` draws every piece that takes `surface` on the dark surface.

### The signs of a state

`stateSign({ kind, cx, cy, r })` draws a white disc with an ink sign, `r` 18 by default and 8 to 200, the same on both surfaces: `healthy` (a tick), `transitional` (a half-filled circle), `blocked` (two bars), `failure` (a cross) and `nack` (an arrow back). The part that holds the state takes the fill `color.state.<state>`; the sign sits next to it, so a reader who cannot tell the colours apart still reads the state. `nack` is a movement, so it has a sign and no colour. The flow diagrams draw the same paths on their badges. Names in `STATE_SIGN_KINDS`.

### Maps and diagrams

Thirteen pieces draw a metro map and its page diagrams, for [stackledger](https://github.com/brunosouzas/stackledger) and any other map in this style: `lineBadge`, `stationMarker` (stop, interchange as a capsule, deprecated), `pipe`, `countBadge`, `nodeBlock`, `pillNode`, `hexNode` (normal, focus, placeholder), `messageArrow` (curved, straight or through two `controls` points, with a head and an optional label; `kind` `reply`, `failure` or `failFast` dashes it and paints a failure red and a fail-fast `brand.<surface>.blocked`; `heads: "start"` or `"both"` puts heads at `from`, `dashed` overrides the kind's dash), `ledgerMark` (stackledger's mark: a white page with one outline, ink on light and `surface.dark.muted` on `surface: "dark"`, with the bent line and two stations), `renewalRing` (orange bands round a station), `suggestedHalo` (a dashed muted circle), `licenceMark` (a 10-unit disc, green when held, white to buy) and `zone` (the outline the caller gives, widened by a round 32-unit stroke at the surface's zone opacity, with an optional title). They paint what the caller lays out: positions, hulls, text measurement and truncation stay with the map engine.

- A `placeholder` node may have a `subtitle` (drawn like a normal node's, all muted), and `lineBadge` may have no `text` (the pill alone, 30 wide by default).
- The licence's disc is small, so it has its own room rule: `size` at least three outlines (9 at ink scale 1).

- `surface: "light" | "dark"` picks the background they sit on (`surface.*` tokens); every map and diagram piece takes it; `pipe` and `ledgerMark` take only `surface`, not `inkScale`. On dark, `pipe`'s casing is `surface.dark.muted` and its colour is drawn as given. On dark, ink strokes on the background or on a dark face take `surface.dark.muted`, since ink vanishes on black; marks over a light or state fill stay ink ([ADR 0009](docs/adr/0009-one-piece-grammar.md)).
- `inkScale` (0.25 to 8) thickens the outline without changing the geometry, on `lineBadge`, `stationMarker`, `countBadge` and the three nodes; the map uses 1, the page diagrams 1.6. A shape's height (a marker's diameter) must be at least four outlines; a placeholder node, which draws no ink, is exempt.
- `countBadge` takes `textSize` (6 to 48, default 11): without `height`, the height, width and baseline grow with it.
- A line's colour comes from the map's data, so `pipe.fill`, `lineBadge.fill` and `zone.fill` also accept `#RRGGBB`. Every other colour is a token path, and a cover spec rejects any hex.
- `map.bendRadius` (32) is the radius of a bundle's centre line at a 45° or 90° bend; no piece reads it, the map engine draws the arcs (`pipe.d` takes `A`).
- The `map.*` tokens hold the measures (outline 3, shadow 0, line 12, casing 6, badge 20, node 46, ring 3, halo 1.5, licence 10, zone padding 32, bend radius 32…), `surface.*.zoneOpacity` the zone's opacity (0.12, dark 0.22), `surface.*.backdropWater`, `backdropWaterEdge`, `backdropPark` and `backdropCredit` the colours of a city backdrop behind a map and its OpenStreetMap credit (no piece draws it; stackledger does): since 0.8.1 the v2 neutrals, water `#C7DAEA` / `#1C2733`, its edge `#A9C4DA` / `#2A3846`, parks `#D6E4CF` / `#1A241D`, and the credit the muted text role, `brand.<theme>.textMuted` (`#5C5852` / `#ADA79D`), checked equal by a test. `site.*` holds the page palette of brunosouzas.com and the other sites in light and dark, and their fonts, type scale, spacing and grid. `site.space` is the spacing scale of a page, in px: `xxs` 4, `xs` 8, `sm` 12, `md` 16, `lg` 24, `xl` 32, `xxl` 48, `xxxl` 64 (`--ds-site-space-md: 16px`); `site.grid` holds `container` 1320 (the widest content), `gutter` 24 (the gap between a grid's columns or modules) and `margin` 16 (a page's side padding on a phone). A site moves a value off the scale to its nearest step. There are no breakpoint tokens: a CSS variable cannot be read inside `@media`, and each site keeps its own. Since 0.8.0 each `site` colour is the brand role it stands for (ADR 0006, amended): `primary`, `dark`, `text` and `textDark` are `brand.<theme>.text`, `body` is `bg`, `light` is `cardBg`, `border` is `border`, `textLight` is `textMuted` and `link` is `text` (ADR 0017); `site.font` names IBM Plex Sans (`primary`, chrome UI and body), IBM Plex Serif (`secondary`, headings / long-form) and IBM Plex Mono (`mono`) since [ADR 0014](docs/adr/0014-site-chrome-ibm-plex.md); illustration `font.*` stays Source. A link has the colour of the text, so its underline is the only thing that marks it, and a page must keep it (WCAG 1.4.1). `brand.<theme>.stackledgerAccent` (`#0019A8` / `#5B7BFF`, `--ds-brand-<theme>-stackledger-accent`) is stackledger's product accent, the blue of London's Metropolitan line and, on dark, New York's line 7 ([ADR 0021](docs/adr/0021-marks-in-two-forms.md)), at least 4.5:1 on `site.<theme>.body` and `site.<theme>.light` (ADR 0006, amended 2026-11-07); only its marks and the line of `ledgerMark` draw it by default, and a spec names it where the product's line is meant (`pipe` `fill: "brand.light.stackledgerAccent"`).

```ts
import { lineBadge, pipe, stationMarker, toSvg } from "@brunosouzas/signwright";
const line = pipe({ d: "M20,40 L220,40", fill: "#7B3FE4" });
const stop = stationMarker({ cx: 120, cy: 40, surface: "dark" });
const badge = lineBadge({ x: 250, y: 40, text: "SH", fill: "#7B3FE4", surface: "dark" });
```

### Body diagrams

Ten pieces draw what the blog's body diagrams need beyond the map pieces: `diagramBox` (a box or pill with a fill and centred lines), `decisionNode` (diamond), `storeNode` (cylinder), `queueNode` (box with two rails), `exchangeNode` (hexagon), `taggedContainer` (a frame with its name on a tab), `lifeline` (dashed, or sparse dots once nothing calls it), `phaseBand` (a pill across a sequence in its state's colour), `altFrame` (alt/else frame with a tag and condition per part) and `edgeLabel` (words next to an arrow, optionally on a backdrop). They take `surface` and, the stickers, `inkScale`, like the map pieces, and paint what the caller lays out. The words of `storeNode` and `queueNode` are optional, so a store or a queue can be drawn empty: the same body with no text, and `subtitle` or `textSize` without `text` is an error.

- The shapes take one to three centred lines (`text`), an optional `subtitle` and `textSize`. Without `fill` the face is the surface's panel; with a fill, every word is ink.
- Backticks mark code: `` "adopts a `correlationId`" `` draws `correlationId` in the monospace stack, as a `tspan`. An odd number of backticks is drawn as is. The cover `pill` follows the same rule (`` "`main`" ``).
- `milestonePin` takes `size`, the head's radius (6 to 48, default 18); the head, its outline and the label scale with it.
- Widths the piece estimates (`tagWidth`, `conditionWidth`, a label's `width`) can be passed by a caller that measures its text.
- A body diagram is 800 wide. Lay it out in 560 units and show it 800 wide: the pieces then come out at the sizes of the published diagrams (text about 18, outline about 4). The cover command does this for you with `"format": "diagram"` (below).
- `stateStart({ cx, cy, r, surface })` draws the filled start dot of a state machine (7.7 units, 11 at 800), in the surface's text colour, with no outline and no shadow.

### Emotes and objects

`bankObject({ name, x, y, scale, surface })` draws six objects for scenery, `courier`, `lume`, `carga`, `anel`, `modulo`, `hub`: a white body, an ink outline and two idle eyes (`cast.eyes`) on a near-black screen, with no expression.

`questionToken({ cx, cy, scale, surface })` is the open question as an object: the white disc and `?` of a sheet's question row (radius 13, outline `outline.small`, ink on light and `surface.dark.muted` on dark), sized with `scale` (above 0, at most 10). It takes no colour and no text. `countBadge` stays the map's number sticker.

`keyboard({ x, y, width, surface })` is the laptop's base: a white slab (`width` 80 to 300, default 150, 16 high, top-left corner at `x`, `y`) with ink key marks, outlined on both surfaces. It takes no colour and no text; a cover can draw it under a `codePanel`.

`emote({ kind, x, y, scale, burst, surface })` draws a reaction beside the object that has it, never over its face. Each kind keeps one meaning in every video, like the colours:

| `kind` | Shape | Meaning |
|---|---|---|
| `idea` | amber bulb with rays | an idea |
| `doubt` | ? | doubt, not understood |
| `problem` | ! in a red triangle | a problem appears |
| `worked` | green check | it worked |
| `refused` | red cross | refused |
| `pressure` | white sweat drops | under pressure |
| `liked` | ink heart | liked |
| `waiting` | white Z Z Z | waiting |

In a scene, an emote pops in (`emotePop` in `src/brand/cast-motion.ts`, with `leave`, `blinking`, `breathe`, `squashAfter` and `hop`), one at a time, and the body acts through `pose`. On a dark page pass `surface: "dark"`: the outlines, rays and Z casings take `surface.dark.muted`, the marks over a fill stay ink.

### A cover

A cover is a JSON spec kept with its article, outside this repository: drafts are private, and only the pieces are public. `npm run cover -- <spec.json> --out <file.svg>` validates it, reports every problem with its JSON path, and writes an 800x420 SVG; the same spec always gives the same bytes. With `"format": "banner"` the same command writes a site banner instead (see below).

```json
{
  "id": "sdd",
  "title": "A one-line request becomes a reviewed spec before any code",
  "description": "Illustration. On the left, a small slip …",
  "background": "trackAi",
  "rings": { "cx": 400, "cy": 220, "radius": 96 },
  "pieces": [
    { "piece": "speechBubble", "x": 52, "y": 174, "width": 160, "height": 74 },
    { "piece": "pill", "x": 132, "y": 174, "text": "request", "width": 104 }
  ]
}
```

- `background` names one pair in `coverBackground` (a background and its ring colour). Since 0.7.0 the pairs are track families (ADR 0006, amended 2026-11-06): each track has a default `track<Name>` and named tones `<track><Tone>`, and each article picks one tone of its track, so a series varies and the track stays recognisable; `neutral` (the brand background) is for a cover with no track. `neutralDark` (`brand.dark.bg`, since 0.20.0) is for a dark banner only, without `signature`. These thirteen are the only pairs. Which cover takes which tone is the `illustration` skill's rule, not the package's.

  | Track | Name | Tone | Fill | Ring |
  |---|---|---|---|---|
  | Integration | `trackIntegration` | peach, default | `#F7C6A1` | `#E3AB84` |
  | Integration | `integrationClay` | clay | `#E9CDBE` | `#D3B3A3` |
  | Integration | `integrationSand` | sand | `#EED7A8` | `#D8BF8C` |
  | Delivery | `trackDelivery` | sage, default | `#B9DEC3` | `#98C6A5` |
  | Delivery | `deliveryMint` | mint | `#A9DCD6` | `#88C4BD` |
  | Delivery | `deliveryOlive` | olive | `#D3DFA8` | `#B9C78A` |
  | AI | `trackAi` | periwinkle, default | `#C5CDF2` | `#A5AEDA` |
  | AI | `aiSky` | sky | `#B5D5F2` | `#94BBDE` |
  | AI | `aiLilac` | lilac | `#DCC7F0` | `#C3A9DC` |
  | Personal tools | `trackPersonal` | butter, default (new) | `#F4DD8E` | `#DDC46C` |
  | Personal tools | `personalRose` | rose | `#F5C9DA` | `#E0ABC0` |
  | no track | `neutral` | cream (unchanged) | `#F6F3EC` | `#D8D6D0` |

- `pieces` are drawn in order; their words go on top.
- `traces` takes the place of `rings` behind a Part, in a cover, banner, LinkedIn card, og, social or `linkedin-banner` spec: the copper of a board, so a chip stands on a circuit and not on radio waves. Each is `{ "points": [[x, y], …], "pad": true }`, up to 60 of them with 2 to 40 points; a step runs straight or at 45 degrees, and `pad` ends the line in a pad. The colour is the background's ring colour, the line `cover.traceWidth` (5) and the pad `cover.tracePadRadius` (8). Start one at the end of each pin of the chip: in the mark's 32-unit box the pins end at 1 and 31, at 10.1, 16 and 21.9 along each side, so the middle pin on the right ends at `x + scale × 31`, `y + scale × 16`. The plug and the memory stick have no pins: start at their contact edge (y 2 of the plug, y 26 of the stick). Keep the lines off the title and the pieces. `"traces": []` draws the background alone, for a [board cover](#covers-on-the-board). `test/fixtures/covers/og-headline.json` is an example.
- The `rings` centre stays within ±10000 in a cover spec, and a piece that overflows is reported at its entry (`pieces[1]: the drawing overflows`).
- `custom` (optional) is the cover's one free-form object, a JSON node tree limited to drawing tags and a fixed list of attributes, with no external references. An object that repeats becomes a piece instead. It is painted after every piece's shapes; `customAt: <i>` paints it before `pieces[i]` instead, so a pill can sit on top of it (words always stay on top).
- The three published covers that proved the pieces are the test fixtures in `test/fixtures/covers/`.

### Covers on the board

The covers of the site are drawn with the parts of the circuit board, large and on the colour of their track ([ADR 0025](docs/adr/0025-covers-on-the-board.md)). An article takes one idea in one or two parts, on a plain ground (`"traces": []`). A project takes one chip with its symbol, on copper that runs from each pin to an edge or to a small pad.

```json
{
  "id": "breaker",
  "title": "An open circuit breaker on the path of a call",
  "description": "Illustration. A thick line stops at a contact …",
  "background": "trackIntegration",
  "traces": [],
  "pieces": [
    { "piece": "boardTrace", "points": [[-20, 285], [208, 285]] },
    { "piece": "boardTrace", "points": [[568, 285], [820, 285]] },
    { "piece": "boardSwitch", "x": 208, "y": 285 }
  ],
  "signature": true
}
```

| Piece | What it is | Parameters |
|---|---|---|
| `boardChip` | an application: a chip with a word or a symbol | `cx`, `cy`, `width`, `height` (from 120), `pins` (the sides that have them), `pinStep` (52, the distance between pins), `word` with `wordSize` (60), or `symbol` with `symbolSize` (160) |
| `boardTrace` | the path of a message, 22 wide | `points`, each step straight or at 45 degrees; `state`, or `idle: true` for a way nothing takes |
| `boardPad` | a stop on the path | `cx`, `cy`, `r` (36), `text` with `textSize`, `state` |
| `boardDoor` | what may let a message through | `x`, `top`, `bottom`, `gaps` (the y of each opening), `gap` (92) |
| `boardSwitch` | a circuit breaker | `x`, `y` of its first contact; the second is `length` (`SWITCH_LENGTH`, 360; from 120) to the right; `position` `open` (blocked), `test` (transitional) or `closed` (neutral, or healthy with `state`) |
| `boardCard` | a message | `cx`, `cy`, `height` (100), `text`, `state`, or `returning: true` for one on its way back |
| `boardPlug` | who calls | `cx`, `cy`, `to` (`right`, `down`, `left`, `up`), `height` (170) |
| `boardPort` | a system outside | `cx`, `cy`, `height` (240), `state` |
| `boardSocket` | an opening on another part | `cx`, `cy`, `width`, `height` |
| `boardStick` | a queue, or five things in a row: a memory stick of 680 x 206 | `cx`, `cy`, five `cells` of `kind` `message`, `letter`, `empty` or `gap` (the missing one), with `text` (one character) and `state` |
| `boardMemory` | a small memory of 640 x 180 | `cx`, `cy`, two or three short texts in `cells` |

- Every part has the same outline, `cover.boardOutline` (10), whatever its size. Only a line inside a part is thinner.
- A `state` (`healthy`, `transitional`, `blocked`, `failure`) fills the part and draws its sign. A `boardTrace` cannot draw one: end it in a `boardPad` of the same state.
- Let the frame cut a part, with the pins only on the sides that show. Keep the bottom right corner free for the signature: it takes 24 units, 24 from both edges.
- The parts are for the light grounds: on `neutralDark` their ink lines vanish.
- The symbols are `BOARD_SYMBOL_NAMES`, a closed set of 26. A new one enters with a drawing the owner approved.
- A project's chip is 250 x 234 at the centre. `chipPins(length, pinStep)` gives the places of the pins of a side from its centre (with the chip's `pinStep`, when it has one), and `CHIP_PIN` (22) how far they reach, so a trace can start at each. Copy the `traces` of `test/fixtures/covers/board-orders-api.json`.
- `board-circuit-breaker`, `board-solid` and `board-orders-api` in `test/fixtures/covers/` are the examples. Look at a cover at 800 and at 160 wide: a list shows it that small.

### Banners

A spec with `"format": "banner"` (the default is `"cover"`) builds a home banner for a site: `banner.width` x `banner.height` (1200x420) with corners rounded at `banner.radius` (20), the measures of brunosouzas.com's published banner. Same pieces, validation and command. Two things differ from a cover:

- the rings go on until they reach the frame's farthest corner (22 rings for a centre at 600, 225 with radius 60), where a cover draws 14;
- pieces and labels are clipped to the rounded frame too, so nothing pokes past a corner.

The banner is one image that scales down as a whole. Words in it become small on a phone (a 19px label is about 6px at 375px wide), so keep them few or none. `test/fixtures/covers/home-banner.json` is the brunosouzas.com home banner redrawn from the pieces.

### Signature lockup

A cover, banner, LinkedIn card, og or social spec takes an optional `"signature": true`: the Signature of brunosouzas ([The brand family](#the-brand-family)), 24 units wide, in the frame's bottom-right corner, `cover.signatureMargin` from both edges. Omit it and nothing is added. A diagram, favicon, avatar, icon or `linkedin-banner` spec refuses the key (an icon accepted it and drew nothing before 0.7.0; on a LinkedIn banner the profile's own photo and name sign the page).

### Social and platform formats

Six more formats hold a mark or a cover frame, fixed size, no `height`:

- `"format": "linkedin-card"` — 1080x1080, cover frame conventions (`background`, `rings` or `traces`, `pieces`, `custom`, `signature`). The "new piece" announcement card.
- `"format": "og"` — 1200x630, cover frame conventions. The site's generic social-preview image (not an article's own cover, which already serves as its og:image).
- `"format": "social"` — 1280x640, the og frame at the size GitHub recommends for a repository's social preview.
- `"format": "favicon"` — 32x32, no `pieces`: the Signature drawn twice, a light-theme group and a dark-theme group switched by a `prefers-color-scheme` media query. This command writes the SVG only; the PNGs of 16, 32 and 48 px are the consuming site's own build step, and icons of 180 px and up (`apple-touch-icon`, a web app's icon) come from `avatar`. With `"brand": "tenavu"` or `"stackledger"` it is the product's Signature on a cream tile, the same in both themes (see [The brand family](#the-brand-family)).
- `"format": "avatar"` — 500x500, no `pieces`, `rings` or `traces`: the brand's Part on a cream square (`brand.light.bg`), with a margin that clears a round crop. With no product `"brand"`, an optional `"background"` naming a cover background puts it on that pair's fill. One static image (GitHub profile, a GitHub App's logo), not theme-switching; `npm run png` makes its PNG. With `"brand": "tenavu"` it also takes `"sign"`, the connector drawn inside the plug.
- `"format": "linkedin-banner"` — 1584x396, a LinkedIn profile background; see the next section.

### LinkedIn banner

A spec with `"format": "linkedin-banner"` builds the background of a LinkedIn personal profile: 1584x396 (`viewBox="0 0 1584 396"`, LinkedIn's recommended upload, 4:1), square corners (LinkedIn rounds its own card), with cover frame conventions: `background` (required), `rings` or `traces`, `pieces`, `custom` and `customAt`; pieces and labels are not clipped, as on a cover. The rings go on to the farthest corner, as on a banner (42 rings for a centre at 1188, 198 with radius 60). `height` and `signature` are refused. `test/fixtures/covers/linkedin-banner.json` is the fixture, a banner with no words, with the Part of brunosouzas on traces, above the photo's place.

**The profile photo covers part of it.** LinkedIn publishes the upload size, not the layout around it. The zones were measured by the owner on 2026-11-11 from screenshots of his own profile, converted to banner units, the photo's white ring included, about ±2 units. Each safe radius adds `LINKEDIN_PHOTO_MARGIN` (16) for the measuring error and small drift:

| Zone | How the banner is shown | Photo centre | Photo radius | Safe radius | Safe area covers (x, y) |
|---|---|---|---|---|---|
| `desktop` | the 792 px profile card, the banner at 0.5 | (207, 362) | 160 | 176 | 31 to 383, 186 to 396 |
| `ios` | full phone width, not cropped, about 0.28 on a 440-pt phone; the centre lies below the image's bottom edge | (244, 409) | 187 | 203 | 41 to 447, 206 to 396 |

**Not measured:** the Android app, and desktop windows narrow enough to change the card's width. The numbers are exported, frozen, as `LINKEDIN_PHOTO_ZONES` (`{ name, cx, cy, r, safeRadius }`) and `LINKEDIN_PHOTO_MARGIN`. The command does not check a spec against them: keep every piece right of x 447 or above y 186, and check it on a render with the zones drawn:

```sh
npm run cover -- linkedin.json --out out/linkedin.svg
npm run png -- out/linkedin.svg --out out/linkedin-zones.png --width 792 --zones   # review, zones drawn over it
npm run png -- out/linkedin.svg --out out/linkedin.png                              # the 1584x396 upload
```

![The LinkedIn banner fixture at 792 wide with the photo zones drawn over it](docs/images/linkedin-banner-zones.png)

**Words: few, large, in English.** On a phone the banner shows at about 0.28 scale: a cover label (19 units) at about 5 pt, a 44-unit `headline` at about 12 pt, a 64-unit one at about 18 pt (at 0.5 on desktop, a label is about 9.5 px). So words, if any, come from `headline` at 44 units or more, in English (STY-8), from an approved source (ADR 0004). A `text` table is accepted for `en` only: any other language is reported at `text.<lang>` as "a LinkedIn banner's words are English".

### Body diagrams and icons from a spec

The same command draws the blog's body diagrams and icons, so a consumer needs no script and no local install:

```sh
npx --yes --package @brunosouzas/signwright@<version> signwright-cover design/<topic>.json --lang pt --out images/<topic>-pt.svg
```

- `"format": "diagram"` takes a `height` in layout units (1 to 10000) and no `background`: the spec is laid out 560 wide and written 800 wide, on the `color.panel` panel with rounded corners (`bodyDiagram.radius`, 14 at 800) and rings in `color.ring` that show at step 28 and width 2, out to the farthest corner. Pieces get the map outline (3) and label size (13), which show at 4.3 and 18.6. `test/fixtures/covers/circuit-breaker-states.json` is the circuit breaker article's state diagram.
- `"format": "icon"` holds one `eipIcon`, `uiIcon`, `linkIcon` or `categoryIcon` at 0,0 and writes it in a box of its own size (64x40 for an EIP icon, 42 × `scale` for a category badge). An EIP icon takes its title and description, with the CC BY 4.0 credit, from the icon's data, so its spec has neither; a UI, link or category icon spec needs both. No `background`, `rings`, `traces`, `custom` or `signature`.
- **Text tables.** `"text": { "pt": { "open": ["taxa de falha", "> limite"] }, "en": { ... } }` holds one table per language with the same keys; any string `"@open"` elsewhere in the spec (pieces, `title`, `description`, even `id`) is replaced by that key's value for the language passed with `--lang <code>`. Every language must define every key, and the ids in the output gain the language (`<id>-pt`). Without `text`, strings are drawn as written, so `"@home"` stays a label.
- `"format": "flow"` draws a flow diagram from lanes, columns and links, with no coordinate: see [Flow diagrams](#flow-diagrams).
- `"format": "board"` draws a state diagram or a sequence with the parts of the circuit board: see [Board diagrams](#board-diagrams).
- Like a cover, a diagram or icon is a standalone image: `uiIcon` `colour: "currentColor"` is refused in every format.

### Flow diagrams

Who does what, in which order: the author writes the lanes, the column of each node, the links and the main path, and the command places, sizes and checks the drawing ([ADR 0020](docs/adr/0020-flow-diagrams-from-lanes-and-links.md)). One spec gives two drawings: `--layout wide` (the default, 800 to 933 wide) and `--layout standing` (343 wide, one column, for a phone), with text of the same size. Each is drawn on the light ground (the default) or, with `--surface dark` (`CoverOptions.surface` in the library), on the dark one, for a dark page: the same layout in `surface.dark.*` colours, dark boxes with muted outlines and light words, the main path in `surface.dark.text` ([ADR 0029](docs/adr/0029-flow-diagrams-on-the-dark-ground.md)). The ids end in `-standing` and `-dark`, so a page holds any of the four files; it picks one per layout and theme with `<picture>`, or with its theme switch.

| `--layout wide` | `--layout standing` |
|---|---|
| ![The message's path with the DLQ, wide](test/fixtures/covers/dead-letter-path-en-wide.svg) | ![The same diagram, standing](test/fixtures/covers/dead-letter-path-en-standing.svg) |

```json
{
  "id": "two-steps", "format": "flow", "title": "An order is stored", "description": "The API stores the order.",
  "lanes": [{ "id": "app" }, { "id": "data", "name": "Data" }],
  "nodes": [
    { "id": "api", "lane": "app", "col": 0, "name": "Orders API", "icon": "application" },
    { "id": "db", "lane": "data", "col": 0, "name": "`orders`", "icon": "store", "note": "table", "state": "healthy" }
  ],
  "links": [{ "from": "api", "to": "db", "words": ["insert", "one row"] }],
  "main": ["api", "db"]
}
```

- **Lanes** (1 to 12) go top to bottom; one with a `name` is a panel, one without has none.
- **Nodes** (2 to 40) have `lane`, `col` (0 to 11), a `name` and, when they need it, `row` (the line of boxes inside the lane, default 0), `note` (a second line), `icon` (`application`, `branch`, `decision`, `done`, `exchange`, `person`, `queue`, `server`, `store`, `tag`) and `state` (`healthy`, `transitional`, `blocked`, `failure`: the only colour of the drawing, for whoever holds the state; on a queue, its message). A decision is a box with the `decision` icon and a question as its name.
- **Links** (1 to 80) have `from`, `to` and, when they need it, `words` (one or two strings, the first in bold) and `back: true` (dashed: the flow goes back). `main` is the path drawn heavier.
- Text between backticks is code, and text tables work as in the other formats. A name breaks into at most three rows; text never shrinks.
- **Both drawings are checked on every run**, whichever is written: words that do not fit or touch something, a link with no free way, a drawing over 933 wide. Nothing is written until the spec is fixed, usually with another column or row, or shorter words. The standing drawing ignores columns and rows: there, write the nodes in another order, or the lanes when the nodes are in different ones.
- `test/fixtures/covers/` has four real ones: `orders-api-delivery`, `dead-letter-path`, `invalid-message-channel` and `publish-subscribe`.

### Board diagrams

Who calls whom over time, or which states a thing goes through: the author places the parts of the circuit board by hand, each state with the mechanism inside, a sequence as a few scenes ([ADR 0026](docs/adr/0026-states-and-sequences-on-the-board.md)). One spec holds the two drawings, and `--layout wide` (the default, 930 wide) or `--layout standing` (342 wide, for a phone) chooses which one is written.

| `--layout wide` | `--layout standing` |
|---|---|
| ![The states of a circuit breaker, wide](test/fixtures/covers/board-circuit-breaker-states-en-wide.svg) | ![The same states, standing](test/fixtures/covers/board-circuit-breaker-states-en-standing.svg) |

`test/fixtures/covers/board-circuit-breaker-states.json` is that spec, and `board-circuit-breaker-sequence.json` a sequence. An excerpt of the first (its `text` and most of its pieces left out):

```json
{
  "id": "board-circuit-breaker-states", "format": "board", "title": "@title", "description": "@description",
  "drawings": {
    "wide": {
      "height": 1000,
      "pieces": [
        { "piece": "boardPanel", "x": 53, "y": 113, "width": 700, "height": 500 },
        { "piece": "boardSwitch", "x": 280, "y": 420, "length": 246, "position": "closed", "state": "healthy" },
        { "piece": "boardArrow", "points": [[753, 363], [1200, 363]] },
        { "piece": "boardLabel", "x": 968.5, "y": 173, "lines": "@trip", "room": 400, "anchor": "middle" }
      ]
    },
    "standing": { "height": 2090, "pieces": [] }
  }
}
```

| Piece | What it is | Parameters |
|---|---|---|
| `boardPanel` | the body of a state | `x`, `y`, `width`, `height` (from 120) |
| `boardArrow` | from one state to the next, with round bends and a head at its end | `points` (2 to 20), each step along one axis, the last at least 40 long |
| `boardLabel` | words | `x`, `y` (the base line of the first), one to six `lines` with code between backticks, `room`; `size` (47), `bold`, `anchor` (`start`, `middle`, `end`), `tone` (`ink`, `muted`, `blocked`, `failure`), `turn: "up"`, `backdrop: true` on an arrow |

- `drawings` has `wide` and `standing`, each with a `height` (1 to 20000) and 1 to 200 `pieces`: the parts of [Covers on the board](#covers-on-the-board) and the three above, in their units. The wide drawing is 3100 units across, the standing one 1140, and a unit shows at 0.3 px. A height that is a multiple of 10 shows as whole pixels, which `npm run png` needs.
- Shapes are drawn in the order of `pieces`, and every word over them. An arrow that runs under its words takes a label with `backdrop: true` after it.
- **`room`** is the width a label's lines may take, measured with the letters of the font. Give every label the room it really has: the two languages of a text table differ, and this is what finds the one that does not fit.
- **Both drawings are checked on every run**, in two steps. First the keys, the parameters and the room. Then the size of the words (12 px on a page: 47 units in the wide drawing, 40 in the standing one) and the lines that leave the frame. It does not see two parts that overlap, or a label on a part: look at the drawing.
- Only the part that holds a state has its colour, with its sign. The `tone` `blocked` or `failure` is for the words that name it, beside that part.

A diagram of another kind, with no flow, state or call in it, stays in `"format": "diagram"`.

### The brand family

The marks under brunosouzas are one family ([ADR 0013](docs/adr/0013-one-brand-family.md), [ADR 0021](docs/adr/0021-marks-in-two-forms.md)), each in two forms. `symbol({ x, y, brand, form })` draws `brunosouzas` (the default), `tenavu` or `stackledger` in a 32-unit box:

| `form` | What | Where |
|---|---|---|
| `signature` (the default) | the lowercase initial and its moon, the end of the letter's own line. The letter takes the text colour; the moon is ink for the parent and the accent for a product | a name beside it, a page header, a favicon, an image's corner, anything under 24 units |
| `part` | a part of the motherboard in one colour with the letter cut out: brunosouzas is a chip, stackledger a memory stick, tenavu a plug | an avatar, a large mark, 24 units or more (`scale` 0.75) |

The package checks the size in the image only. The size on the screen is the page's choice: below 24 px a page shows the Signature, also for an avatar's file, and for a product of tenavu that is tenavu's own, with no sign.

`brand: "tenavu"` takes a `sign` (`log`, `errors`, `audit`, `contract`, `breaker`) for a product of tenavu: it is cut out of the plug in the letter's place, so it always draws the Part. A mark has no outline and takes none from a cover. A Part is an identity, never a component: on the circuit board a chip, a stick and a plug are neutral, and the board is signed with the Signature. A tenavu avatar for GitHub is `{ "id": "tenavu", "title": "tenavu", "description": "tenavu's mark: a plug with a t cut out.", "format": "avatar", "brand": "tenavu" }`.

### Titles

`headline({ x, y, lines, size, anchor, surface })` writes a title of one to four `lines` in IBM Plex Serif Bold (`font.serif`), the first baseline at (`x`, `y`), the next ones 1.1 × `size` lower; `size` is an integer from 24 to 160 (default 64), `anchor` is `start` (default), `middle` or `end`, and the colour is `brand.<surface>.text`. It draws only words (`text`), so a cover, banner, LinkedIn card, og, social or diagram spec writes it outside the outlined group, and the written image embeds the serif subset. With `text` tables, `"lines": "@slogan"` takes a line array per language. `test/fixtures/covers/og-headline.json` is brunosouzas.com's default share image.

### A new piece

Add it to `src/pieces/library.ts` (or `src/pieces/metro.ts` for a map or diagram piece) with `definePiece(name, schema, draw)`, take its colours and sizes from the tokens (a new colour goes to `tokens/source.json` first), register it in `PIECES`, and give it a sample in `scripts/pieces-sheet.ts`. The catalogue test then checks that it draws with only its required parameters and uses token colours only.

### UI and link icons

- `uiIcon({ name, x, y, size, colour })` draws one of seven glyphs of the sites' chrome in a 24-unit box and one token colour: `sun`, `moon`, `zoomIn`, `zoomOut`, `reset`, `calendar`, `download` (data in `UI_ICONS`). `colour: "currentColor"` makes the icon follow its element's text colour (a button that inverts on hover, say); it only works when the SVG is inline in the page, since an `<img>` does not inherit the page's colour, and a cover spec refuses it.
- `linkIcon({ icon, x, y, size, surface })` draws a link sticker in a 46-unit box, a white face with its outline and no frame (on dark the outline takes `surface.dark.muted`): `github`, `linkedin`, `email`, `website`, `stackledger`, `brunosouzas` and `tenavu` (data in `LINK_ICONS`, names in `LINK_ICON_NAMES`). `brunosouzas`, `stackledger` and `tenavu` are the Signatures (`symbol`'s own shapes, at 0.875 and centred on the face), in their light colours on both surfaces, because the face is white on both. The title of `brunosouzas` is `brunosouzas.com`. Use it for every link to brunosouzas.com, so the link needs no words; `website` stays the generic globe for any other site. Every link icon is its own piece and its own file (an icon spec with one `linkIcon` writes it alone); the package has no combined icon or row, so a consumer lays out the separate icons itself. The GitHub mark is from [Font Awesome](https://fontawesome.com/), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- `categoryIcon({ category, x, y, scale })` draws the site's category badge in a 42-unit box: a disc in the default tone of the category's track (`coverBackground.<track>.fill`, ringed in its `.ring`) with a glyph on it, the same on light and dark pages. `integration` (`trackIntegration`, the notation's `pointToPointChannel`), `delivery` (`trackDelivery`, `gateToProduction`), `aiEngineering` (`trackAi`, `contextWindow`), `personalTools` (`trackPersonal`, its own wrench and screwdriver), and the projects page's `mulesoft` (`trackIntegration`, its own systems joined by an API) and `contributions` (`trackDelivery`, its own pull request); names in `CATEGORY_ICON_NAMES`. At `scale` 4 it is the 168-pixel badge the site shows.
- None holds a link, a style, a script or a URL, so a consumer can write one with `toSvg` inside its own `<svg xmlns=…>` and ship it as a static file.

```ts
import { el, linkIcon, toSvg } from "@brunosouzas/signwright";
const github = toSvg(el("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 46 46", width: 28, height: 28 }, ...linkIcon({ icon: "github", x: 0, y: 0, surface: "dark" }).body));
```

### EIP icons

`src/pieces/eip-icons.ts` holds 34 Enterprise Integration Patterns icons as data. They are redrawn from the icons by Gregor Hohpe and Bobby Woolf ([enterpriseintegrationpatterns.com](https://www.enterpriseintegrationpatterns.com/)), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); each icon keeps that credit in its description. Like every other piece, they draw no hard offset shadow (ADR 0009): the 46 ink copies the published notation drew under its faces were removed in change `flat-eip-icons-and-empty-queue`, so `eipIcon`, `nameTag` and any cover or scene that draws an icon look flat from the next release. The tests in `test/pieces/eip-icons.test.ts` and "Every cover piece is flat" in `test/pieces/node.test.ts` apply the rule in `test/pieces/eip-shadows.ts` and find any such copy again.

Their colours are neutral since 0.26.0: a component or an application is white, a channel gray, and only the stop sign of `dead-letter-channel` has a colour, because a dead letter is blocked.

Two patterns have no published icon, so theirs is drawn from the pattern's sketch: `canonical-data-model` and `message-history`.

## Product page pieces

`./iso` draws the pages of a product family (today tenavu.com) as one circuit board seen at an angle, with the connectors standing in sockets ([ADR 0028](docs/adr/0028-product-pages-in-isometric-view.md)). It is a second language for product pages only: articles, covers, diagrams and videos keep the flat one. Each piece is a pure function that returns SVG text; a page's build joins them, from the back to the front, and wraps them with `isoScene`.

```ts
import { board, connectorModule, isoLink, isoScene, planeText, socket, trace } from "@brunosouzas/signwright/iso";
import { tokens } from "@brunosouzas/signwright/tokens";
const body =
  board({ width: 320, depth: 250 }) +
  trace([[150, 230], [150, 120]], { lit: true }) +
  socket({ x: 96, y: 96, width: 150 }) +
  isoLink({ href: "/pt/logger/", label: "tenavu-logger", body: connectorModule({ product: "logger", x: 104, y: 102 }) + planeText({ text: "Logger", x: 170, y: 170, halo: tokens.iso.boardTeal.top }) });
const svg = isoScene({ viewBox: "-300 -60 600 380", label: "O Logger no seu soquete", role: "group", body });
```

- Coordinates are the board's: x to the right and down, y to the left and down, z up; `project(x, y, z)` gives the drawing's point.
- The pieces: `board` (five tones), `screw`, `pad`, `trace`, `bundle`; `socket`, `ic`, `resistor`, `capacitor`, `processor` (`mark: true` puts tenavu's Signature on its lid, once per scene); `connectorModule` (`logger`, `errors`, `audit`, `breaker`), `freeSocket`; `outsideSystem` and `stateWire` (`healthy` or `failure`, a white disc with its sign); `laptop`, `ruleCard`, `toolbox`, `safe`, `papers`; `apiChip`, `queue`, `phone`. A value a piece cannot draw throws a `RangeError` naming it.
- Text is set in the page's font: the page styles `.iso-sans` and `.iso-mono` (with `tokens.css`, `font-family: var(--ds-font-sans)` and `var(--ds-font-mono)`).
- A lit trace's pulse is hidden until the page shows it; for example `@media (prefers-reduced-motion: no-preference) { .iso-pulse { opacity: 1; stroke-dasharray: 5 95; animation: run 3.2s calc(var(--i) * .45s) infinite linear } }` with `@keyframes run { to { stroke-dashoffset: -100 } }`.
- Colours come from `iso.*` in the tokens; the products' tones (Logger blue, Errors magenta, Audit cyan, Breaker slate) sit at least 31 ΔE00 from every state fill.

## Upgrading to 0.30.0

0.30.0 (SW-446, change `page-tokens-and-dark-ground`, [ADR 0029](docs/adr/0029-flow-diagrams-on-the-dark-ground.md)) adds page spacing tokens and the dark ground to `pipe` and to the flow format. Nothing is removed or renamed, and every 0.29.0 call and spec draws the same.

| New or changed | What it does |
|---|---|
| `site.space.*`, `site.grid.*` (`--ds-site-space-*`, `--ds-site-grid-*`) | the spacing scale and the grid values of a page, in px; a check of the exact list of `site` tokens must add them |
| `pipe` `surface` | `"dark"` draws the casing in `surface.dark.muted`; without it, as before |
| `--surface light\|dark`, `CoverOptions.surface`, `FLOW_GROUNDS`, `FlowGround` | the ground of a flow drawing; with another format, `format: --surface is for the flow format` |
| `COVER_USAGE` | names `[--surface light\|dark]`; a check of its exact text must change |

## Upgrading to 0.27.0

0.27.0 (SW-438, change `shared-board-objects`, [ADR 0027](docs/adr/0027-objects-of-a-story-on-the-board.md)) adds to `./motion` the objects that more than one video draws ([grammar](docs/circuit-board.md)). Nothing is removed or renamed, and every 0.26.0 call draws the same.

| New or changed in `./motion` | What it does |
|---|---|
| `CompactChip`, `ExpansionSlot`, `LANES` | an application low enough for three, a channel that copies to three, and the heights they share |
| `RequestBubble`, `QuestionSheet`, `QuestionMark`, `CodeScreen`, `Folder`, `Lens`, `GoStamp` | the objects of a story: what people write, read and approve |
| `PART` | five more keys: `compactChip`, `slot`, `questionSheet`, `codeScreen` and `folder`; a check of its exact keys must add them |

## Upgrading to 0.26.0

0.26.0 (SW-418, change `board-diagrams`, [ADR 0026](docs/adr/0026-states-and-sequences-on-the-board.md)) adds the `board` format (see [Board diagrams](#board-diagrams)), and the pattern icons are neutral (SW-421, change `neutral-pattern-icons`). Nothing is removed or renamed, and every 0.25.0 call and spec without a pattern icon draws the same.

| New or changed | What it does |
|---|---|
| `PIECE_NAMES` | 75 names, ending with `boardPanel`, `boardArrow` and `boardLabel`: a check of the exact list or an exhaustive `switch` over `PieceName` must add them |
| `FORMATS`, `CoverSpec` | one more format, `board`, whose spec has `drawings` and no `pieces` |
| `--layout` | also for a `board` spec; with another format its message names both |
| `boardSwitch` | `position`, `length` and `state`; without them it is the open switch of before |
| `boardChip` `pinStep`, `boardTrace` `idle`, `boardCard` `returning`, `boardPort` `state` | new, optional |
| `eipIcon`, `nameTag` | the icon's green and yellow parts are white; the stop sign of `dead-letter-channel` stays `color.state.blocked`. Build the images that draw an icon again, and correct a description that names its green or yellow |
| `bodyDiagram.board` (`--ds-body-diagram-board-scale`, `-wide-width`, `-standing-width`) | 0.3, 3100 and 1140; a check of the exact list of `bodyDiagram` tokens must add them |

## Upgrading to 0.25.0

0.25.0 (SW-417, change `board-covers`, [ADR 0025](docs/adr/0025-covers-on-the-board.md)) adds the parts of the circuit board for a cover (see Covers on the board, above). Nothing is removed or renamed, and every 0.24.0 call and spec draws the same.

| New or changed | What it does |
|---|---|
| `PIECE_NAMES` | 72 names, ending with the eleven `board…` pieces: a check of the exact list or an exhaustive `switch` over `PieceName` must add them |
| `cover.boardOutline`, `cover.boardTrace` (`--ds-cover-board-outline`, `--ds-cover-board-trace`) | 10 and 22; a check of the exact list of `cover` tokens must add them |
| `"traces": []` in a spec | a plain ground, with no rings; it was refused |

## Upgrading to 0.24.0

0.24.0 is a breaking release. The colour roles change (SW-409, change `colour-roles`, [ADR 0017](docs/adr/0017-colour-roles-orange-is-a-state.md)): orange means blocked and nothing else, and only a state has a colour. The marks change (SW-416, change `marks-in-two-forms`, [ADR 0021](docs/adr/0021-marks-in-two-forms.md)) and the first cast leaves ([ADR 0023](docs/adr/0023-the-first-cast-retires.md)): every mark, avatar, favicon and signed image is drawn again. The type changes (SW-406, change `one-type-family`, [ADR 0022](docs/adr/0022-one-type-family-ibm-plex.md)): every image with words is set in IBM Plex, at the same sizes. The circuit board changes (SW-411, change `motherboard-parts`, [ADR 0018](docs/adr/0018-motherboard-parts-and-patterns.md)): `./motion` draws parts of a motherboard instead of boxes, so a scene of the board is written again; see [The circuit board in 0.24.0](#the-circuit-board-in-0240). New, and nothing to change for it: `./scroll`, `./scroll.css` and the token `scroll.step` (SW-414, change `scroll-behaviours`, [ADR 0019](docs/adr/0019-scroll-behaviours.md)).

**Mandatory for a site that draws text with the files of `fonts/`** (a share image made with a renderer that takes font files): the Source files are gone, so a cover still set in Source is written without its words. In one change, move the list of font files, the default family and every cover to IBM Plex; or keep your own copy of the Source files, listed next to the new ones, until every cover is drawn again.

An SVG already written carries its own letters and does not change.

| Gone | Use instead |
|---|---|
| `color.state.caller`, `color.state.backend` | `color.white`: the piece's shape tells the role |
| `color.state.failFast` | `color.state.blocked` as a fill, `brand.<theme>.blocked` as text or a line; the arrow `kind: "failFast"` stays and takes that orange |
| `brand.<theme>.onAccent` | nothing: no text sits on the accent |
| `illustration.accent`, `brand.<theme>.accent`, `brand.<theme>.accentText` | `color.ink` for an arrow, `color.white` for a pipe or an object with its own outline, or a state's colour where the object holds that state; on a page, `brand.<theme>.text` |
| `mira`, `visor`, `drone`, `kiu`, `sinal`, `balao`, `chaves` | nothing yet: a spec that names one is refused; the next characters are parts of the motherboard, drawn when a video needs one |
| `CAST_EXPRESSIONS`, `CAST_VIEWS`, `CAST_FACINGS`, `VISOR_FACINGS`, and the types `CastExpression`, `CastView`, `CastFacing`, `HeldSheet`, `VisorHeldSheet`, `VisorFacing`, `MiraParams`, `VisorParams`, `DroneParams`, `KiuParams`, `SinalParams`, `BalaoParams`, `ChavesParams` | nothing: they left with the characters |
| `LinkIcon.face` | nothing: every face is white since 0.7.0 |
| `font.weightHeavy` | `font.weightBold`: IBM Plex stops at 700 |
| `fonts/SourceSans3-Regular.ttf`, `SourceSans3-Bold.ttf`, `SourceSans3-Black.ttf`, `SourceCodePro-Regular.ttf`, `SourceCodePro-Bold.ttf`, `SourceSerif4-Bold.ttf` | `fonts/IBMPlexSans-Regular.ttf`, `IBMPlexSans-Bold.ttf`, `IBMPlexMono-Regular.ttf`, `IBMPlexMono-Bold.ttf`, `IBMPlexSerif-Bold.ttf` |

In `tokens.css`, `--ds-color-state-caller`, `--ds-color-state-backend`, `--ds-color-state-fail-fast`, `--ds-brand-<theme>-on-accent`, `--ds-brand-<theme>-accent`, `--ds-brand-<theme>-accent-text`, `--ds-illustration-accent` and `--ds-font-weight-heavy` are gone with their tokens.

| New or changed | What it does |
|---|---|
| `font.sans`, `font.mono`, `font.serif` | IBM Plex Sans, Mono and Serif first, as in `site.font.*`. A page or a scene that draws a piece in its own document loads these families; IBM Plex Sans and the titles of `headline` are about 6% wider, so check the words that were tight |
| `embedFonts` | embeds IBM Plex; a tree whose text names a Source family gets no face, and its words fall back to the reader's fonts |
| format `flow` | the boxes and the line breaks follow the widths of IBM Plex. A spec near the limits can now be refused (a wide drawing over 933, or a text that does not fit the standing one): shorten the word or use fewer columns |
| `brand.<theme>.blocked` | `#A34A00`, `#FFA366`: text or a line in the blocked state; a check of the exact list of brand roles must add it |
| `brand.<theme>.failure` | `#B3261E`, `#FF8080` (was `#A1124B`, `#FF6696`) |
| `site.<theme>.link` | the text colour: the page must underline its links |
| `stateSign`, `STATE_SIGN_KINDS` | the five signs |
| `PIECE_NAMES` | 61 names, ending with `questionToken`, `keyboard`, `stateSign`: a check of the exact list or an exhaustive `switch` over `PieceName` must change |
| `symbol` `form`, `MARK_FORMS`, `MarkForm` | `signature` (the default) or `part`; the letters are drawn again and the parent has no orange. A `sign` draws the Part; a Part below `scale` 0.75 is refused |
| `brand.<theme>.stackledgerAccent` | `#0019A8`, `#5B7BFF` (was `#3B5BDB`, `#7D8CFF`) |
| `favicon`, `avatar` | a favicon is the Signature; an avatar is the Part on a cream square with a wider margin (it was the symbol on the old orange). Icons of 180 px and up come from the avatar now, and a page that shows a mark below 24 px takes the Signature |
| `traces` | new: the lines of a board behind a Part, in place of `rings`. In TypeScript `CoverSpec` has `rings` or `traces`, so code that reads `spec.rings` of a frame must allow for its absence |
| `"signature": true` | the Signature alone, 24 units wide, with no character |
| `linkIcon` `brunosouzas`, `stackledger`, `tenavu` | the new Signatures |
| `ledgerMark` without `line` | its line is stackledger's accent |
| `emote` `liked` | an ink heart |
| `nodeBlock`, `pillNode`, `hexNode` with `state: "focus"` | a white face and an outline 1.5 times as thick, no longer light blue |
| `magnifier` | white between its ink outlines |
| `blockArrow`, `robot`, `codePanel`, `categoryIcon`, `brandNotationIcon`, `bankObject` | their orange parts are ink (on dark, the surface's light text or outline); `deadLetterChannel` of the notation takes `brand.<theme>.blocked` |
| `eipIcon` | the adapter, the last square of the history and the transaction are white, the bars of the canonical data model are gray, and the dead letter's stop sign is `color.state.blocked`; a spec's description that names their colour needs the same change |

### The circuit board in 0.24.0

`./motion` draws a motherboard of 960 x 540 units ([grammar](docs/circuit-board.md)). Read it before you move a scene: the places change, so a scene is laid out again.

| Gone from `./motion` | Use instead |
|---|---|
| `boardLayers`, `appFrame`, `appRow`, `edgeCard`, `messagingCards`, and the types `BoardLayers`, `AppRow`, `PatternSize` | `PLACE` for the caller, the system, the path and the status line; the scene places the application, the queues and the pattern |
| `PIECE` | `PART`, the size of each part |
| `Zone`, `LayerZones` | nothing: a part's shape and name tell what it is |
| `Pad`, and the type `PadTone` | nothing: a trace ends at the part |
| `StatusAndLegend`, `baseLegend`, and the type `LegendItem` | `StatusLine` for the main text (its `color` was `centerColor`); the text on the left and the legend have no place; `BoardShell` draws the Signature |
| `gridId`, `padding` of `BoardShell` | nothing: the board fills its parent, and `ground` sets its background |
| the cards a scene drew for a caller, an application, a system, a queue, a store, a wait, a lever | `Caller`, `Application`, `ExternalSystem`, `Queue` and `DeadLetterQueue`, `Memory`, `Wait`, `Switch` |
| the packet a scene drew | `Message` |
| `TraceRole` `"ingress"`, `STROKE.ingress`, the token `circuit.trace.ingress` (`--ds-circuit-trace-ingress`) | `flow`: the caller's trace is part of the path |
| `CameraLevel` `"l2"` | `l1` |
| `cameraFor(level, app, pattern)` | `cameraFor(level, pattern)`; `l3` without a pattern, or with one that does not fit, throws a `RangeError` |
| `new Builder(beat, traces, live, app, pattern)` | `new Builder(beat, traces, live, pattern)`, the pattern only for a scene that uses `l3`. In JavaScript an old call still runs, with `app` taken as the pattern: remove the argument |
| `COLORS.caller`, `ice`, `brand`, `ingress`, `application`, `pattern`, `system`, `messaging` | `COLORS.lit`; a part has no colour of its own |
| `COLORS.cardIdle`, `cardActive`, `chipBg` | `COLORS.body` |
| `COLORS.border`, `zoneBorder` | `COLORS.line`, the outline of a part, which is brighter; `COLORS.soft` keeps the old `#3B3834` |
| `COLORS.chipBorder` | `COLORS.line`, the same value |
| `COLORS.screw`, `grid`, `pageBoard` | `COLORS.fitting` and `COLORS.copper`, which are darker, and `COLORS.board` |

| New or changed in `./motion` | What it does |
|---|---|
| `BOARD` | 960 x 540 (was 960 x 500), so `viewBoxOf()` is `0 0 960 540` |
| `circuit.trace.idle`, `flow`, `branch` | 4, 7 and 4 (were 1.75, 4.5 and 2.5) |
| `circuit.board.copper`, `circuit.board.fitting` | new tokens: the two tones of the background |
| `l3` of `cameraFor` | 608 x 342 units, from x 164 to 772 |
| `Builder.clear(...ids)` | new: puts a trace back to idle, beyond an open switch or a closed door |
| `StateSign` | new: the signs of `stateSign` on the board |

## Upgrading to 0.20.0

0.20.0 (SW-282, change `brand-family-marks`) adds the brand family ([ADR 0013](docs/adr/0013-one-brand-family.md)). The parent `b` is unchanged byte for byte; one published drawing changes, `linkIcon` `stackledger`.

| New or changed | What it does |
|---|---|
| `symbol` `brand`, `sign` | the product marks `tenavu` and `stackledger`, and tenavu's product signs |
| `favicon`, `avatar` `brand` (`avatar` also `sign`) | a product's mark on its cream tile |
| `social` format | 1280x640, a repository's social preview; `FORMATS` has ten names |
| `neutralDark` background | a dark banner; a background error message now lists it |
| `brand.<theme>.tenavuAccent` | `#0B6E75`, `#55C2C9`; a check of the exact list of brand roles or of cover backgrounds must add the new names |
| `linkIcon` `tenavu` | new; `LINK_ICON_NAMES` ends with it |
| `linkIcon` `stackledger` | now the family `s` with the moon, with a new description; `ledgerMark` is unchanged |

## Upgrading to 0.19.0

0.19.0 is a breaking release: the package is `@brunosouzas/signwright` ([ADR 0011](docs/adr/0011-scoped-package-name.md)). The drawn output does not change.

| From | Change |
|---|---|
| `@brunosouzas/design-system` (0.17.0 and earlier) | depend on `@brunosouzas/signwright`, change every import (the subpaths are the same), run `signwright-cover` instead of `brunosouzas-cover` |
| `signwright` (0.18.0) | depend on `@brunosouzas/signwright` and change every import and `npx --package`; the command stays `signwright-cover` |

## Upgrading to 0.13.0

0.13.0 (card 337, change `supporting-characters`) adds the supporting cast. Nothing is removed or renamed, and every 0.12.0 call, spec and scene draws the same: the five cast pieces stay pinned against their 0.11.0 drawings, `stamp` against its 0.12.0 drawings (`test/fixtures/stamp-0.12.0.json`), and every other fixture and golden is unchanged.

| Added | What |
|---|---|
| `balao`, `chaves` | the supporting characters (gone in 0.24.0), with `BalaoParams`, `ChavesParams`, `CAST_FACINGS` and `CastFacing` from the root entry |
| `keyboard` | the laptop's base, a prop piece, with `KeyboardParams` |
| `HeldSheet` | the held-sheet object of Visor and Chaves; `VisorHeldSheet` stays as its alias, and `VISOR_FACINGS` and `VisorFacing` stay |
| `PIECE_NAMES` | 67 names, ending with `headline`, `questionToken`, `balao`, `chaves`, `keyboard`: a check of the exact list or an exhaustive `switch` over `PieceName` must add them; every other name keeps its index |

`stamp` moved from `src/pieces/library.ts` to `src/pieces/stamp.ts` unchanged; the root entry exports it as before.

## Upgrading to 0.12.0

0.12.0 (card 333, change `sdd-scene-pieces`) adds what the SDD scene of AB#144 needs. Nothing is removed or renamed, and every 0.11.0 call, spec and scene draws the same: the five cast pieces are pinned against their 0.11.0 drawings and the circuit-breaker and publish-subscribe stills are byte-identical.

| Added | What |
|---|---|
| `visor` `holdsSheet`, `facing` | Visor holds a sheet and faces left or right (gone in 0.24.0); `VISOR_FACINGS`, `VisorFacing` and `VisorHeldSheet` from the root entry |
| `questionToken` | the open question as an object; `PIECE_NAMES` has 64 names, ending with `headline`, `questionToken`, so a check of the exact list or an exhaustive `switch` over `PieceName` must add it |
| `scene.*` tokens | the stage rings and the dashed motion path (see Motion components), the seventeenth token group: `tokens.scene` and `--ds-scene-*` in `tokens.css` |

`pill` and `sheet` moved from `src/pieces/library.ts` to `src/pieces/paper.ts` unchanged; the root entry exports them as before.

## Upgrading to 0.10.0

0.10.0 (card 325, change `presence-formats`) adds a LinkedIn banner format and the stackledger link icon. Nothing is removed or renamed, and every 0.9.1 spec builds byte-identical.

| Added | What |
|---|---|
| `"format": "linkedin-banner"` | a 1584x396 LinkedIn profile background (see LinkedIn banner, above); `FORMATS` has nine names, so a check of the exact list must add it |
| `LINKEDIN_PHOTO_ZONES`, `LINKEDIN_PHOTO_MARGIN` | the profile photo's measured zones and the 16-unit margin of their safe areas, frozen, from the root entry |
| avatar `background` | an optional cover background name for the avatar's ground; without it the avatar is unchanged |
| `bannerRingCount(cx, cy, radius, width, height)` | the frame size as two optional parameters after `radius`, defaulting to the banner's 1200x420; every existing call keeps its result |
| `stackledger` link icon | the product's mark as a link sticker; `LINK_ICON_NAMES` has five names (`github`, `linkedin`, `email`, `website`, `stackledger`) |

`npm run png` is new too, but as a repository script: it is not in the package.

## Upgrading to 0.9.0

0.9.0 (card 307) adds a serif title. Nothing is removed or renamed, and every 0.8.1 spec builds byte-identical.

| Added | What |
|---|---|
| `headline` | a title in Source Serif 4 Bold, one to four lines (see Titles, above); `PIECES` has 63 names, so a check of the exact list must add it |
| `fonts/SourceSerif4-Bold.ttf` | Adobe's Source Serif 4 4.005R Bold, unmodified, its SHA-256 pinned; an image embeds only the glyphs it draws ([ADR 0008](docs/adr/0008-type-inside-the-image.md), amended) |

## Upgrading to 0.8.1

0.8.1 (card 303) adds stackledger's product layer. Nothing is removed or renamed; images and pages that use the backdrop tokens or `ledgerMark` change appearance on rebuild.

| Changed | Before | Now |
|---|---|---|
| `brand.light.stackledgerAccent`, `brand.dark.stackledgerAccent` (`--ds-brand-<theme>-stackledger-accent`) | absent | `#3B5BDB`, `#7D8CFF`; a check of the exact list of brand roles must add it |
| `surface.light.backdropWater`, `backdropWaterEdge`, `backdropPark`, `backdropCredit` | `#C9D8FF`, `#B5C7F5`, `#D4F2DF`, `#5A6385` | `#C7DAEA`, `#A9C4DA`, `#D6E4CF`, `#5C5852` |
| `surface.dark.backdropWater`, `backdropWaterEdge`, `backdropPark`, `backdropCredit` | `#1E3175`, `#2A3F8A`, `#183F52`, `#9AA6D6` | `#1C2733`, `#2A3846`, `#1A241D`, `#ADA79D` |
| `ledgerMark` | an ink square (on dark, lined by a band in `surface.dark.muted`) | a white page with one outline, ink on light and `surface.dark.muted` on dark |

## Upgrading to 0.8.0

0.8.0 (card 302) changes what the site palette holds and the category icon's call.

| Changed | Before | Now |
|---|---|---|
| `site.light.*`, `site.dark.*` colours (`--ds-site-*`) | the Astroplate palette (`body` `#FFFFFF` / `#1C1C1C`, `text` `#444444` / `#B4AFB6`…) | the brand roles above (`body` `#F6F3EC` / `#121110`, `text` `#121212` / `#F1EEE8`…); same names |
| `site.light.link`, `site.dark.link`, `site.font.mono` | absent | `#B83A0C`, `#FF7A45`, `'Source Code Pro', monospace` |
| `categoryIcon` | `personalTools` only, a glyph with `surface` | four category badges on a track-tone disc; `surface` is refused |
| `icon` format | `eipIcon`, `uiIcon`, `linkIcon` | also `categoryIcon` |

A page that reads `--ds-site-*` changes colour when it moves to 0.8.0. With `primary` equal to `text`, a hover that turns text-coloured links `primary` no longer shows: move it to `link`.

## Upgrading to 0.7.0

0.7.0 is a breaking release (cards 300 and 301). Rebuild every image once on it; the output changes appearance (ADR 0009) and carries its fonts (ADR 0008).

| Removed | Use instead |
|---|---|
| `color.healthy`, `color.blocked`, `color.transitional`, `color.caller`, `color.backend`, `color.failure`, `color.failFast` (and their `--ds-color-*` variables) | the same values at `color.state.*` (`--ds-color-state-*`); a spec that passes `"color.healthy"` is refused, pass `"color.state.healthy"` |
| the 21 `coverBackground` pairs from before 0.6.0 (`blush`, `peach`, `lavender`, `navy`, `mustard`, …) | a tone of the cover's track family (`trackIntegration`, `integrationClay`, `deliveryMint`, `aiSky`, `trackPersonal`, … see "Cover spec") or `neutral` |
| `mascot`, `MASCOTS`, `MASCOT_ACTIONS`, `MASCOT_FACES`, the types `MascotName`, `MascotFace`, `MascotAction`, `MascotParams` and the seven-role `cast.*` colours | Mira, the pillar characters or a bank object (ADR 0007); `emote` and `EMOTE_KINDS` stay |
| `illustration.healthyShade`, `illustration.transitionalShade` | nothing reads them; pass a token path if a drawing needs a shade |
| `"signature"` in an icon spec | remove it (it drew nothing) |
| the `cast-motion-test` composition | none; the cast timing helpers in `src/brand/cast-motion.ts` stay |

Other changes a consumer sees: `font.sans` and `font.mono` name Source Sans 3 and Source Code Pro first, and the new `font.serif` names Source Serif 4; `cover.labelWeight` is 700 (Source Sans 3 has no static 800); the `shadow` tokens and `map.shadow` are 0; `color.ink`, `color.panel`, `color.ring`, `illustration.*` and `surface.*` take the v2 values; several pieces have new defaults (a white `taggedContainer` tab, an ink `arcArrow`, white bodies), listed in [ADR 0009](docs/adr/0009-one-piece-grammar.md) and the change's design.

## Decisions

Project-wide decisions are recorded as ADRs in [`docs/adr/`](docs/adr/README.md).

- **Animations are code, made with Remotion.** A scene is React components and data, so a correction is a re-render and every format and language comes from one composition. AI video generators were rejected because their outputs are not consistent between clips. [ADR 0001](docs/adr/0001-remotion-for-motion.md)
- **One token source.** Colours, type, outline, shadow and motion timings live in one file; the site, the animations and the SVG scripts read generated exports instead of keeping their own copies. [ADR 0002](docs/adr/0002-one-token-source.md)
- **One visual language, fixed colour meanings.** Green is always healthy, orange always blocked, red always the failure path, so a reader learns the code once. Rotated text is allowed since the 2026-10-23 amendment. [ADR 0003](docs/adr/0003-visual-language-and-colour-meaning.md)
- **Scenes illustrate an approved source.** Every string on screen comes from a published article, or from a post or page the owner approved, so a scene or piece never says more than the reviewed text. Video scenes still come from published articles. [ADR 0004](docs/adr/0004-scenes-illustrate-published-articles.md)
- **Neutral videos.** One video for both languages, no words on screen, a caption only when the motion cannot explain itself, and every gesture tied to an article line. [ADR 0005](docs/adr/0005-neutral-videos-and-the-cast.md)
- **Three token layers.** Primitive, semantic and component tokens, with the brand palette measured for AA contrast in both themes and the states under `color.state.*`. [ADR 0006](docs/adr/0006-three-layer-tokens-and-brand-colour.md)
- **No cast.** The first characters left the package; the next ones are parts of the motherboard with two ink eyes, drawn when a video needs one. [ADR 0023](docs/adr/0023-the-first-cast-retires.md)
- **Marks in two forms.** A signature (a letter and its moon) and a part of the motherboard with the letter cut out, with no orange. [ADR 0021](docs/adr/0021-marks-in-two-forms.md)
- **Type inside the image.** Every written SVG embeds a subset of the faces its text uses, so readers see IBM Plex through `<img>`. [ADR 0008](docs/adr/0008-type-inside-the-image.md)
- **One type family.** IBM Plex in the site, the images and the videos, at the same sizes; a text that does not fit gets room or a line break, never a smaller letter. [ADR 0022](docs/adr/0022-one-type-family-ibm-plex.md)
- **One piece grammar.** No hard shadow, white bodies, colour only where it means a state, ink muted on dark; a test checks every piece. [ADR 0009](docs/adr/0009-one-piece-grammar.md)
- **Orange is a state.** Four states, each with a fill, a text colour and a sign; the part that holds the state takes the colour; a role is told by shape. [ADR 0017](docs/adr/0017-colour-roles-orange-is-a-state.md)
- **A board of parts.** On the circuit board what exists is a part (a plug, a chip, a memory stick, a port) and what happens is on the trace. [ADR 0018](docs/adr/0018-motherboard-parts-and-patterns.md)
- **Objects of a story.** A request, a file or an approval is drawn on the same board and never stands for a system. [ADR 0027](docs/adr/0027-objects-of-a-story-on-the-board.md)
- **Covers on the board.** A cover is one part of the board, as large as the frame; a project is a chip with its symbol. [ADR 0025](docs/adr/0025-covers-on-the-board.md)
- **States and sequences on the board.** A state is a panel with the mechanism inside, in that state; a sequence is a few scenes; one spec holds the wide and the phone drawing. [ADR 0026](docs/adr/0026-states-and-sequences-on-the-board.md)
- **The scroll is the reader's.** Three behaviours play a drawing with the page's own scroll, for the pages that earn them; a story that cannot play is its final drawing and its text. [ADR 0019](docs/adr/0019-scroll-behaviours.md)
- **Videos in their own repository.** This library keeps the pieces, the tokens, the fonts, the cover command and the motion components; the scenes live in the private repository `brunosouzas/brunosouzas-videos`, where the scene rules of ADRs 0001, 0004 and 0005 apply. [ADR 0012](docs/adr/0012-videos-in-their-own-repository.md)

## How this project is built

- Changes are specified first with [OpenSpec](https://github.com/Fission-AI/OpenSpec): active changes in [`openspec/changes/`](openspec/changes/), the current behaviour in [`openspec/specs/`](openspec/specs/).
- Decisions: [`docs/adr/`](docs/adr/README.md).
- Order of work: [`docs/roadmap.md`](docs/roadmap.md).
- Evidence from experiments: [`docs/spikes/`](docs/spikes/). The evidence of the video scenes stays in this history, at commit [`ef30ec7`](https://github.com/brunosouzas/signwright/tree/ef30ec7/docs/spikes).

## Security

No secrets, credentials or telemetry belong in this repository. Report a vulnerability privately: see [SECURITY.md](SECURITY.md).

## Contributing

Issues and pull requests are welcome, especially corrections and ideas for the components. Video scenes are not made here: they illustrate the author's own articles and live in the private repository `brunosouzas/brunosouzas-videos` ([ADR 0012](docs/adr/0012-videos-in-their-own-repository.md)).

## Licence

Code and tokens: [Apache-2.0](LICENSE). The identity (the look of brunosouzas.com) is also the look of the author's other products, such as [stackledger](https://github.com/brunosouzas/stackledger), whose generated sites carry it. The licence does not grant use of the name or of the brunosouzas.com identity as someone else's brand: to build your own, fork it and change the token values.

The motion components in `src/brand/`, and the videos made with them in `brunosouzas/brunosouzas-videos`, use [Remotion](https://www.remotion.dev), which has its own licence: free for individuals and for companies of up to three people, a company licence above that ([terms](https://www.remotion.dev/docs/license)). Check it before you render with this code at work.
