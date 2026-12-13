# ADR 0012: Videos live in their own repository

- Status: accepted
- Date: 2026-12-01
- Amended by: [ADR 0015](0015-circuit-board-module.md) (spikes under `src/spikes/` until roadmap 13m, removed by SW-388) and [ADR 0016](0016-motion-subpath-starts-with-the-board.md) (`./motion` starts with the circuit board; the copy of `src/brand/` in `brunosouzas-videos` ended on 2026-12-13, see its update)
- Amended by [ADR 0023](0023-the-first-cast-retires.md): the library no longer keeps the cast
- Amends: [ADR 0001](0001-remotion-for-motion.md), [ADR 0004](0004-scenes-illustrate-published-articles.md), [ADR 0005](0005-neutral-videos-and-the-cast.md) and [ADR 0007](0007-mira-and-the-pillar-cast.md) (where their scene clauses apply)

## Context

The video scenes lived inside this open-source library, so whoever adopted it received the owner's article videos, and the repository grew with every video (SW-272). The private repository `brunosouzas/brunosouzas-videos` already holds the video code, imported from this repository at `ef30ec7`.

## Options considered

1. **Keep the videos here.** Nothing moves, but every consumer clones the owner's videos and their evidence, and the library keeps growing with them.
2. **Move them to a private repository that depends on the published package.** The library holds what others can reuse, and the videos change on their own schedule. A video that needs a new piece waits for a release.
3. **Move them and also rewrite the Git history.** Clones would get smaller, but published commits would change and the links into this history would break.

## Decision

Option 2, chosen by the owner on 2026-12-01. History is not rewritten now.

- The library keeps the pieces, the cast, the tokens, the fonts, the cover command and the other image commands, and the motion components in `src/brand/`, to be published as the package subpath `./motion`.
- The scenes, the Remotion root, the scene catalogue and kinds, the scene commands, their tests and their specs (`scene-catalogue`, `scene-rendering`) live in `brunosouzas-videos`. This repository holds no scene, Remotion root or video file.

## Consequences

- Until `./motion` is published, `brunosouzas-videos` keeps a copy of `src/brand/` from `ef30ec7`, and a change to the folder here is copied there.
- A new piece, token or font needs a release of the package before a video uses it.
- The history of the scenes stays here: the archived OpenSpec changes in `openspec/changes/archive/` stay, and the scene evidence that left `docs/spikes/` remains in the history, at `ef30ec7`. Clones keep their size.
- ADRs 0001, 0004, 0005 and 0007 are amended, not superseded. Remotion still draws `src/brand/` (0001), the approved-source rule still governs pieces (0004), and ADR 0007 still defines the cast.
- Their scene clauses now apply in `brunosouzas-videos`: the scenes of 0001 and 0004; the rules of 0005 that ADR 0007 left unchanged; and in ADR 0007 those under "Unchanged from ADR 0005" (neutral videos, the caption, the gesture vocabulary, 16:9, the storyboard gate) and the consequence that EIP video cards start with a storyboard.
