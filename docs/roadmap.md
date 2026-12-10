# Roadmap

Planned changes, in order, as agreed on 2026-10-22 and revised on 2026-10-23 after the inventory of the published covers and a review of all 28 articles, and again the same day to put first what a second site needs (package, banner, diagram pieces, designer skill), and once more on the same day: the diagram pieces before the designer skill, and the ports of covers and body diagrams done by that skill in brunosouzas.com. Each one is a card in Azure Boards (area `site`), a branch and one pull request with its OpenSpec change. Nothing below is implemented until its row says so.

## Foundation

| # | Change | What it delivers | Card | Status |
|---|---|---|---|---|
| 1 | `tokens-and-motion-foundation` | The token source and its CSS, TypeScript and JSON exports; the motion components; the circuit-breaker state machine as the first catalogue scene (16:9 and 4:5, PT and EN); the render script with a web copy | AB#132 | delivered |
| 2 | Variety scenes | Became the per-article video list, which left with the videos (13k) | AB#138 | `publish-subscribe` implemented; owner media approval pending |
| 3 | `illustration-pieces` | New tokens (illustration colours, cover backgrounds with their measured rings, cover measures); pieces as TypeScript functions rendered to SVG and React; the 26 EIP icons as data; the cover command | AB#139 | delivered |
| 4 | Package for both sites | `@brunosouzas/design-system` on npm, with provenance: tokens CSS and JSON, pieces, the React entry and the cover command, no runtime dependency | AB#155 | delivered |
| 5 | Static banner format | The cover spec gains a banner format with its measures in tokens; static SVG | AB#156 | delivered |
| 6 | `metro-and-diagram-pieces` | Surface (light and dark), map and site palette tokens; line badge, station marker, pipe, count badge, node block, pill and hex nodes, message arrow and stackledger's mark, for stackledger's map and diagrams. Decision, store, queue, exchange, lifelines, phase band and alt frame stay with AB#141 | AB#157 | delivered |
| 6a | `stackledger-map-and-link-pieces` | stackledger's remaining requests in one release (0.3.0): renewal ring, suggested halo, licence mark, map zone, UI icons and link icons as pieces; a subtitle on a placeholder node, a line badge without a letter, the mark on a dark surface | AB#167 | delivered |
| 6b | `bend-radius-and-current-colour` | stackledger's last requests before its next release (0.3.1): `map.bendRadius` (32) for its round bends, `uiIcon` with `colour: "currentColor"` for icons in buttons | AB#170 | delivered (0.3.1) |
| 7 | Body diagram pieces | The diagram pieces the body diagrams need and the package lacks: decision, store, queue, exchange, tagged container, lifelines, phase band, alt/else frame, and message arrow variants (reply, failure, fail-fast). Release 0.3.2. Porting the 14 diagrams is not here: brunosouzas.com does it with the `designer` skill (row 9). Also `diagramBox`, code in words (backticks), `messageArrow` `controls` | AB#141 | delivered (0.3.2) |
| 8 | Designer skill on the pieces | The kit's `designer` skill makes covers, banners, icons and diagrams from specs and pieces. It comes before the ports, because the skill does them | AB#151 | planned |
| 8a | `designer-formats` | The designer's requests in one release (0.4.0): the cover command's `diagram` and `icon` formats, per-language text tables with `--lang`, `customAt`, the `stateStart` piece and the `bodyDiagram` tokens. No new background pair: which covers share one is the skill's rule (COV-4) | AB#173 | delivered (0.4.0) |
| 9 | Covers and body diagrams on the pieces | Done in brunosouzas.com by the `designer` skill, not in this repository: port the 21 published covers to cover specs (one first, then batches checked on the site) and the 14 body diagrams to the diagram pieces | AB#140 | planned |
| 10 | Cast and emotes | The mascot cast and emotes on the pieces, and ADR 0005 (neutral videos, optional caption, every action tied to an article line, 4:5 on demand, storyboard gate before the spec). Every new video depends on it. Release 0.5.0 (0.4.0 went to AB#173) | AB#152 | delivered (0.5.0) |
| 10a | `piece-params` | The port's requests (0.5.1): `milestonePin.size`, `countBadge.textSize`, code in backticks in a `pill`, `messageArrow` `heads` and `dashed`, each optional and byte-compatible with 0.5.0 | AB#190 | delivered (0.5.1) |
| 10b | `cast-dark-surface` | `surface` on `mascot` and `emote`: shadow, ground and a light rim on the dark surface, byte-compatible on light | AB#187 | delivered (0.5.2) |
| 10c | `backdrop-tokens` | stackledger's city backdrop (map-backgrounds, AB#134): `surface.*.backdropWater`, `backdropWaterEdge`, `backdropPark`, `backdropCredit`. The neutral dashed arrow asked in the same card already exists (`messageArrow` with `dashed: true`, 0.5.1) | AB#180 | delivered (0.5.3) |
| 11 | Video on the site | Muted looping `<video>` that plays when visible, with a pause button and `prefers-reduced-motion`; first use, the circuit breaker | AB#142 | outside this repository |
| 12 | Designer skill for videos | The `designer` skill decides where a video belongs and writes its script | AB#158 | outside this repository |
| 13 | Site palette | The `site.*` colours become the brand roles (ADR 0006, amended), with `link` and `site.font.mono`; the site's category badges as `categoryIcon` on a track-tone disc, built by the `icon` format (`site-palette-and-category-badges`, 0.8.0). The site's own adoption is its change in brunosouzas.com | AB#302 | delivered (0.8.0) |
| 13a | `stackledger-product-layer` | stackledger's accent as a brand role (`brand.<theme>.stackledgerAccent`), the city backdrop on the v2 neutrals, and the `ledgerMark` as a white page with one outline (0.8.1). stackledger's own adoption is its change in that repository | AB#303 | delivered (0.8.1) |
| 13b | `headline-piece` | A serif title, `headline`, and Source Serif 4 Bold in `fonts/` (ADR 0008 amended), for brunosouzas.com's default share image in English and Portuguese (0.9.0). The site's own change is in brunosouzas.com | AB#307 | in review |
| 13c | `presence-formats` | A LinkedIn profile background, `linkedin-banner` (1584x396), with the profile photo's measured zones exported (`LINKEDIN_PHOTO_ZONES`) and drawn over a render by `npm run png -- … --zones`, a repository script that is not in the package; the avatar takes a cover background as its ground (the release App's icon); and the `stackledger` link icon (0.10.0) | AB#325 | in review |
| 13d | `brand-link-icon` (0.11.0) | The `brunosouzas` link icon: the brand symbol (the favicon's and the avatar's b with the moon) on the link family's white face, light and dark, for every link to brunosouzas.com; `website` stays the generic globe. First consumer: stackledger's home links, its own change after the release | AB#326 | in review |
| 13e | `sdd-scene-pieces` | What the SDD scene of AB#144 needs before its own spec (gate 0, concept A, 2026-11-12): Visor holds a sheet (`holdsSheet`, with a file name label) and faces left or right (`facing`); the `questionToken` piece, the open question as an object in the v2 grammar; the `scene.*` tokens for the stage rings and the dashed motion path, with `Rings` reading them (0.12.0). The scene itself is its own change after the release | AB#333 | in review |
| 13f | `scene-takes-infrastructure` | What scenes after the pilots share, moved out of draft PR #41 (owner, 2026-11-12, q71 A): neutral scenes (one composition per format for both pages, one `en` word table, both sources), the `takes` scene kind and its checks (take order, cited lines, cast timing, reading hold), and `MotionPath`/`motionPathAt`. No scene is registered by it; the SDD scene (#41) and the circuit-breaker topology scene (AB#334) build on it | AB#144 | done (#45) |
| 13g | `supporting-characters` | The supporting cast the SDD scene of AB#144 needs before its storyboard update (identity studio, 2026-11-12, concept C, "the notation"): `balao`, the requester and approver (`speaks`, `holdsStamp`), `chaves`, the developer (`types`, `points`, `holdsSheet`), both with `facing` and the hood tip, and the `keyboard` prop; ADR 0007 amended; a model sheet from the built pieces (0.13.0) | AB#337 | in review |
| 13h | `sdd-scene-1-relay` | Scene 1 of AB#144, redone on `balao`/`chaves`/`visor` after the storyboard update (gate 0 v2, 2026-11-12, the relay concept, q78 A): one request played twice on one stage, without and with `proposal.md`. Built on the `takes` kind and `MotionPath` of `scene-takes-infrastructure` (13f) and the cast of `supporting-characters` (13g); `withSansFamily` moved to `src/brand/svg-fonts.ts`, shared with `circuit-breaker-topology` | AB#144 | in review |
| 13i | `rename-to-signwright` | The product is named `signwright`: unscoped npm package, the command `signwright-cover`, the repository `brunosouzas/signwright` and the release App `brunosouzas-signwright-release`; versions continue at 0.18.0 ([ADR 0010](adr/0010-signwright-name.md)). Nothing drawn changes; consumers move in their own changes | SW-273 | delivered (0.18.0) |
| 13j | `scope-signwright-package` | The npm package moves into the owner's scope as `@brunosouzas/signwright`, with no alias or shim; the unscoped package and `@brunosouzas/design-system` are deprecated; versions continue at 0.19.0 ([ADR 0011](adr/0011-scoped-package-name.md)). Nothing drawn changes; consumers move in their own changes (SW-274) | SW-273 | in review |
| 13k | `remove-video-code` | The scenes, the Remotion root, the scene commands, their tests and evidence leave this repository, which keeps the pieces, the cast, the tokens, the fonts, the image commands and the motion components; the videos live in `brunosouzas/brunosouzas-videos` ([ADR 0012](adr/0012-videos-in-their-own-repository.md)). Nothing in the package's drawing changes, and no release | SW-272 | in review |
| 13l | `brand-family-marks` (0.20.0) | The brand family marks for tenavu and stackledger, tenavu's product signs, product favicon and avatar, the `social` format and the dark banner ground ([ADR 0013](adr/0013-one-brand-family.md)). Consumers move in their own changes (SW-297, SW-304) | SW-282 | in review |
| 13m | `circuit-motion` | The Integration Circuit board as a motion module in `src/brand/circuit/` (palette and trace weights, chrome, layout, camera, traces, the `Builder` timeline engine, the board grammar page), with unit tests; the first `./motion` export; removes `src/spikes/integration-circuit/` and `src/spikes/motherboard-hero/` ([ADR 0015](adr/0015-circuit-board-module.md)). `./motion` holds only the board, without Remotion ([ADR 0016](adr/0016-motion-subpath-starts-with-the-board.md)); one application per board until a video needs more. The scenes then move to `brunosouzas-videos` (SW-389) | SW-388 | in review |
| 14 | Animated site banner | Animated SVG/CSS banner built from the pieces | AB#143 | after the palette |
| 15 | Published catalogue | The Remotion Studio deployed as a static site, so the catalogue can be browsed without a local install | — | outside this repository |

## Videos per article

The videos are no longer planned here ([ADR 0012](adr/0012-videos-in-their-own-repository.md)). The video plan as it stood is in [this roadmap at `ef30ec7`](https://github.com/brunosouzas/signwright/blob/ef30ec7/docs/roadmap.md#videos-per-article); the cards (on Linear) hold what is next.

## Out of scope for now

- Candidate pieces from the blog port (AB#189, closed with the owner's approval on 2026-11-06): each enters only when a new cover or diagram needs it again, or when two covers use it; until then the port draws it with `custom` or existing pieces. Checked against 0.6.1: no candidate has a second use, and none fits a bank object (the six objects of ADR 0007 are scenery with a screen, not these symbols). A candidate becomes a card when its second use appears. The specs are in `brunosouzas-content`, under `writing/<article>/design/`.

  | Candidate | Where it is `custom` today | Uses | State in 0.6.1 |
  |---|---|---|---|
  | Open electrical circuit breaker | `circuit-breaker-in-mulesoft/design/circuit-breaker-card.json` | 1 | still `custom` |
  | Rocket | `obsidian-to-site/design/obsidian-to-site-guide-card.json` | 1 | still `custom` (Astro) |
  | Padlock | `solid-in-mulesoft/design/ocp-card.json` | 1 | still `custom` ("closed for modification") |
  | Shield with a check | `solid-in-mulesoft/design/srp-card.json` | 1 | still `custom` (validation) |
  | Lab flask | `mulesoft-delivery-azure-devops/design/gitflow-card.json` | 1 | still `custom` (test environment) |
  | Git branch sign | `mulesoft-delivery-azure-devops/design/delivery-path-card.json` | 1 | still `custom` |
  | Monitor with a heartbeat | `mulesoft-delivery-azure-devops/design/cloudhub-deploy-card.json` | 1 | still `custom` (health check) |
  | Approval barrier | left `cloudhub-deploy-card.json`, because a cover takes one `custom` | 0 | out of the image; returns only if another cover needs it |
  | Crossed-out pencil (editing forbidden) | `mulesoft-delivery-azure-devops/design/maven-release-card.json` | 1 | still `custom` |
  | Plug and socket | `solid-in-mulesoft/design/lsp-card.json` | 1 | still `custom` (substitution) |
  | Hexagonal port and pin | `solid-in-mulesoft/design/dip-card.json` | 1 | still `custom` (abstraction); a `hexNode` variation could cover it |
  | Filter layer (funnel) | `solid-in-mulesoft/design/isp-card.json` | 1 | still `custom` |
  | Gap / empty slot | `where-the-work-moves/design/where-the-work-moves-card.json` | 1 | still `custom` (replaced the puzzle) |
  | Wavy "partial" seal | `solid-in-mulesoft/design/solid-intro-card.json` | 1 | still `custom` |
  | Filled lens in the magnifier | `integration-patterns-in-mulesoft/design/eip-catalog-in-mulesoft-card.json` | 1 | still `custom`; could become a `magnifier` parameter |
  | X mark (delivery failed) | `integration-patterns-in-mulesoft/design/dead-letter-channel-in-mulesoft-book.json` (arrow segments) | 1 | still drawn with segments; a diagram piece |
  | Robot holding an object | `validate-ai-api-contract-change/design/validate-ai-api-contract-change-card.json` (the 200 became a loose label) | 1 | no `custom` in the spec; could become a `robot` parameter |
- Technology props for the cast (an IDE accent, a cloud, a CI badge) and new roles (writer, reviewer): added with the scene that needs them (ADR 0005).

- Sound and music: added per scene only when its context asks for it (a narrated presentation).
- A site banner as video: a header animation is better as light CSS or SVG generated from the same tokens, because a video in the page header weighs on loading.
- The Remotion Player on the site: it autoplays and loops, but ships React, Remotion and the font to the page; an MP4 in `<video>` does the same with less weight.
- Without a card for now: the Maven release (a git timeline). The retry vs circuit-breaker comparison is the `circuit-breaker-topology` scene (AB#334).
- New `coverBackground` tones: none until a series needs a tone its track family lacks; a new tone joins its family (`<track><Tone>`) only from renders the owner approves (ADR 0006, amended 2026-11-06).
- A dark-surface body diagram, a second layout width and text that wraps by itself (not asked by the designer, AB#173).
- Drawing stackledger's round bends (AB#166): stackledger draws the arcs with `map.bendRadius`; the banner keeps its own `Q` curves.
