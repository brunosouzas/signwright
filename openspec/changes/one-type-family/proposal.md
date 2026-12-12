# Proposal: one-type-family (SW-406, roadmap 13s)

## Why

[ADR 0022](../../../docs/adr/0022-one-type-family-ibm-plex.md) chose IBM Plex for the images and the videos, the type the
site has had since ADR 0014. The package still ships, embeds and measures with the Source faces, so a page shows two
families that look almost the same: a Source diagram under IBM Plex text.

## What Changes

**BREAKING**, released together with 13n, 13o, 13p and 13r.

- **The faces.** IBM Plex Sans and Mono (Regular, Bold) and Serif (Bold), IBM's own files, replace the six Source files
  in `fonts/`. `font.sans`, `font.mono` and `font.serif` name them, at today's sizes.
- **No weight above 700.** `font.weightHeavy` (900) leaves. The `?`, the stamp's word, the number on a pin and the tag
  of a frame are drawn at `font.weightBold`.
- **Every image with words changes.** The embedded subset, the width table of the flow format and the examples follow.
- **A flow diagram measures IBM Plex.** Its boxes and line breaks follow the new widths; its rules and limits stay.
- **The videos need no name mapping.** `@remotion/google-fonts` registers IBM Plex under the name the tokens use. The
  circuit board and the pieces draw in the loaded face as they are, which is what SW-402 asked for, so `withSansFamily` leaves.
- **The share image example gets room.** In `og-headline` the title now touches a trace; the trace moves at least 24 units clear, the title does not.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `design-tokens`: the stacks; `font.weightHeavy` leaves.
- `illustration-pieces`: the shipped faces, the weights, the pieces that drew at 900, the pinned calls.
- `cover-cli`: the faces a written image carries.
- `flow-diagrams`: the width table, and the one example whose name now breaks.
- `motion-components`: the families loaded; the mapping leaves.
- `npm-package`: the family its scenario names.

## Out of scope

- The images already published and their 19 texts that no longer fit: drawn again from their specs after the release.
- The consumers (site, content, stackledger, tenavu, videos, GitHub profile): each changes once, after the release.
- The site's own type (`site.font.*`): its values do not change.
- IBM Plex Sans Condensed, italics, other weights, and a serif in the motion components: nothing draws them.

## Implicit requirements

- **Errors and invalid input:** n/a: the failures of the embedding keep their rules; only the names of the files change.
- **Limits:** the widest flow drawing stays 933. A text that does not fit is still a problem at its path, never a smaller letter.
- **Repetition, idempotency, concurrency:** n/a: pure functions; the same spec still gives the same bytes.
- **Security:** the five files come from IBM's release tags and their SHA-256 sums are pinned and tested. No new dependency.
- **Logs and observability:** n/a: the messages are the existing ones.
- **Compatibility:** breaking. An image already written carries its own letters and does not change. A site that draws text
  with the font files of this package loses the Source files, so "Upgrading to 0.24.0" has a mandatory step for it: in one
  change, its list of families, its default family and its covers move to IBM Plex, or it keeps its own copy of the Source
  files until they do (ADR 0022). Without it, a share image is written without its words.

## Open questions

none. What ADR 0022 left to this change is decided in `design.md` (D1 to D5); the owner sees the result in the renders.

## Documentation

- `README.md` (type, fonts, titles, the upgrade table), `AGENTS.md` if it names a face, `docs/architecture.md`,
  `docs/circuit-board.md`, `docs/roadmap.md` (13r, 13s), `test/fixtures/covers/README.md`, `NOTICE`, `fonts/OFL.txt`.
- `docs/adr/`: the index (`README.md`, rows 0008 and 0022), the status of ADR 0022, and the notes of ADR 0008 and ADR 0014 that point to it.
- Vault, after the merge: `10-personal/projects/signwright/` (`_index.md`, `changelog.md`, `roadmap.md`).
