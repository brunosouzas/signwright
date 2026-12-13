# ADR 0016: `./motion` starts with the circuit board, without Remotion

- Status: accepted
- Date: 2026-12-10
- Amends: [ADR 0012](0012-videos-in-their-own-repository.md) and [ADR 0015](0015-circuit-board-module.md), on what the first `./motion` release holds and what `brunosouzas-videos` keeps copying

## Context

ADR 0012 says the motion components of `src/brand/` are published as `./motion`, and that `brunosouzas-videos` keeps a copy of `src/brand/` until then. ADR 0015 step 3 says the videos repository moves to the release that exports `./motion` and drops that copy.

The circuit board (`src/brand/circuit/`) needs only React and the tokens. The rest of `src/brand/` (state blocks, arrows, cast motion, flow components) imports `remotion` and `@remotion/paths`, and `src/brand/fonts.ts` loads web fonts from the network when it is imported.

## Options considered

1. **`./motion` holds only the circuit board.** No new peer; the package keeps `harfbuzzjs` as its one dependency and React as its one optional peer. The scene loads the web fonts; the board names the token font stacks, whose first families are those fonts. `brunosouzas-videos` keeps its copy of the rest of `src/brand/`.
2. **`./motion` holds all of `src/brand/`.** The copy in `brunosouzas-videos` ends at once, but the package gains `remotion`, `@remotion/paths` and `@remotion/google-fonts` as peers, publishes components no circuit scene uses, and ships a module that fetches from the network on import.

## Decision

Option 1, proposed by the agent in SW-388 and approved by the owner at its G1 on 2026-12-10. `./motion` exports `src/brand/circuit/` only, with no import of Remotion or of `src/brand/fonts.ts`.

## Consequences

- ADR 0015 step 3 reads: `brunosouzas-videos` moves to that release and uses the board from the package; it keeps its copy of the rest of `src/brand/` until a later `./motion` release publishes it.
- The rule of `AGENTS.md` "a change to `src/brand/` is copied to `brunosouzas-videos`" holds for `src/brand/` outside `circuit/`; a change to `circuit/` reaches the videos through a release.
- Publishing more of `src/brand/` with Remotion as a peer is a later change, with its own ADR.

## Update, 2026-12-13

`brunosouzas-videos` no longer has a copy of `src/brand/` (its SW-439): the two scenes that used it are gone, and every scene left draws on the board from the package. The consequences above about the copy, and the one of [ADR 0012](0012-videos-in-their-own-repository.md), no longer apply, and the rule left `AGENTS.md`. What the package publishes does not change: `./motion` holds only the circuit board.
