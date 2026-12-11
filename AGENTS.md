# signwright: project context

The public visual identity of the blog brunosouzas.com: one source of design tokens (exported to CSS, TypeScript and JSON), illustration pieces and Remotion motion components. The video scenes live in the private repository `brunosouzas/brunosouzas-videos` (ADR 0012). Owner: Bruno Souza. Technical documentation lives in this repository: [README.md](README.md) and [docs/architecture.md](docs/architecture.md) (update its module map when a module is added, moved or removed).

## Technology

Stack: TypeScript, Node.js, React, Remotion, vitest, GitHub Actions, OpenSpec, npm package
Delivery: B package (npm `@brunosouzas/signwright`)
Model: 2 release PR
Integration branch: `main`
Deliver and verify: a merge into `main` publishes nothing; release-please keeps the release pull request, Bruno merges it, and `release.yml` publishes after he approves the `npm` environment (`docs/release.md`); verify with `npm view @brunosouzas/signwright version`
Docs: `README.md` (brunosouzas), `AGENTS.md` (brunosouzas), `docs/` (brunosouzas), `openspec/` (brunosouzas); external: brain vault `10-personal/projects/brunosouzas-design-system/` (brunosouzas)

Layout: `tokens/source.json` (the only place token values are written) generates `tokens/generated/` (committed; never edit by hand); `src/brand/` holds the motion components and their frame logic (`motion.ts`), and `src/brand/circuit/` the circuit board published as `./motion` ([docs/circuit-board.md](docs/circuit-board.md)); `src/pieces/` the illustration pieces and `src/fonts/` with `fonts/` the embedded faces; `scripts/` holds the token build and the image commands; `test/` the vitest suites. Node.js 22.12 or later.

- Build: `npm ci`, then `npm run tokens` after any change to `tokens/source.json` (`npm run tokens:check` fails on stale output)
- Test: `npm run typecheck && npm run tokens:check && npm run build && npm test` (what CI runs; no rendering, no network; the package test installs the packed build offline)
- Run locally: `npm run cover -- <spec.json> --out <file.svg>` (an image from its spec), `npm run pieces:sheet -- --out <file.svg>` (every piece, for review), `npm run png -- <file.svg> --out <file.png>` (needs Google Chrome or Chromium).

## Rules for this repository

- Integration branch: `main`.
- Releases to npm (`@brunosouzas/signwright`) only through `release.yml`: the merge of release-please's release pull request, which changes `version` in `package.json` (or a version tag pushed by the owner), then the owner-approved environment `npm`; see `docs/release.md`. Never set the version by hand in a change, and never publish from a local agent session.
- Pull request titles are Conventional Commits (`feat:`, `fix:`, `feat!:` …; the `Title` check): the squash merge makes the title the commit release-please reads. `feat`, `fix`, `perf` and `revert` release (or a `Release-As:` footer); `docs`, `ci`, `chore`, `test`, `refactor`, `build`, `style` do not.
- The package ships `dist/`, `tokens/generated/` and `fonts/` (with `OFL.txt`).
- The package's one runtime dependency is `harfbuzzjs`, pinned exactly: it subsets the `fonts/` faces embedded in every written SVG (ADR 0008). Another runtime dependency needs an ADR.
- Tracker: Linear brunosouzas, team SW, label `site`.
- OpenSpec: yes, see `openspec/`. The order of the planned changes is in `docs/roadmap.md`.
- Project-wide decisions are ADRs in `docs/adr/` (index in `docs/adr/README.md`). Read them before a design; a change that contradicts one needs a new ADR that supersedes it.
- Every on-screen string of a piece comes from an approved source: a published article of the blog (or its diagram labels), or a post or page the owner approved for publication (ADR 0004, amended 2026-10-30). A piece never adds a claim its source does not make. Reason: the image illustrates an approved text; it must not say more than the text.
- Colours keep their meaning across every scene and diagram: green healthy or normal, orange blocked or fail-fast, yellow transitional, light blue caller, coral backend, red the failure path, read from `color.state.*` only. A piece uses a state colour only where it means that state (ADR 0009). ADR 0017 replaces this code (orange only for blocked, no parent accent inside a frame); the tokens change in SW-409, and a new piece follows ADR 0017 where the existing tokens allow. Reason: the reader learns the code once.
- The v2 piece grammar (ADR 0009): flat shapes, one rounded ink outline, no hard offset shadow, white bodies and neutrals, one accent, and on the dark surface ink strokes in `surface.dark.muted`; never blur or gradients. `test/pieces/palette.test.ts` checks every piece's colours. Reason: the cast, the objects and the cover pieces read as one family.
- No scene, Remotion root or video file in this repository (ADR 0012, ADR 0015); the video scenes live in `brunosouzas/brunosouzas-videos`.
- The owner approves visual changes from renders; no model scores or chooses them.
- A change to `src/brand/` outside `circuit/` must be copied to `brunosouzas-videos` until the package publishes it. Reason: that repository keeps its own copy of that part of the folder; `circuit/` reaches it through releases (ADR 0016).
- A piece enters `src/brand/circuit/` only when a second video reuses it; until then the scene that needs it draws it (ADR 0015, SW-388 G1). Reason: the module changes through releases, so it holds only what is proved.
- Public text (README, docs, specs, commit messages) is in English.
