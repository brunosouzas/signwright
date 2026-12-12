# Proposal: marks-in-two-forms (SW-416, roadmap 13r)

## Why

[ADR 0021](../../../../docs/adr/0021-marks-in-two-forms.md) gave every mark two forms, the Signature and the Part, and took
the last orange out of them. [ADR 0023](../../../../docs/adr/0023-the-first-cast-retires.md) retired the seven characters.
The package still draws one form, an orange moon, orange tenavu signs, stackledger in indigo, and Mira in the corner of
every signed image. Orange now means blocked (ADR 0017), so the ✓ of `audit` is drawn in the colour of a blocked state.

## What Changes

**BREAKING**, released together with 13n, 13o, 13p and 13s.

- **Signature, the default form of `symbol`:** the letter in ink, and only a product's moon in the product's colour. The
  parent is all ink. The letters are redrawn: the moon no longer floats beside the letter, it is the end of its line,
  like a station (ADR 0021, amendment). Favicons, link icons and the corner of a signed image use it.
- **Part, `form: "part"`:** brunosouzas is a chip, tenavu a network plug, stackledger a memory stick, with the letter and
  the moon cut out. From 24 units up; smaller is refused. Avatars use it, on one cream tile for every brand.
- **tenavu's products:** a `sign` draws the plug with the sign inside, in place of the letter. `log` becomes three lines.
- **stackledger in London's metro blue:** `stackledgerAccent` is `#0019A8` and `#5B7BFF`. `ledgerMark` draws its line in it.
- **No mark takes the outline of a frame**, the parent's included.
- **The signature of an image is the mark alone.** `signature: true` keeps its name.
- **The seven characters leave:** `mira`, `visor`, `drone`, `kiu`, `sinal`, `balao`, `chaves`, with `CAST_EXPRESSIONS`,
  `CAST_VIEWS`, `CAST_FACINGS`, `VISOR_FACINGS` and their types. `PIECE_NAMES` has 61 names.
- **The old orange leaves:** the tokens `illustration.accent`, `brand.<theme>.accent` and `brand.<theme>.accentText` are
  removed, and the heart of the emote `liked` is ink.
- **The circuit board is signed by the Signature**, not by a `b` typed on a square.
- **Traces, a second ground for an image:** `traces` in place of `rings` draws the lines of a board behind a Part. The owner
  asked for it on the renders: rings read as radio waves and do not suit a chip. Covers keep their rings.
- The examples follow: `linkedin-banner` has the chip where Mira stood, `og-headline` draws the Part, both on traces, and the
  description of `dead-letter-path` says that the line to the DLQ is solid, as drawn (it said dashed). This last one is a
  correction found while reading the fixtures; no ADR asks for it.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `illustration-pieces`: the marks in two forms, the old orange gone, the cast removed, the catalogue of 61 pieces.
- `cover-cli`: the traces, the signature, the avatar, the favicon, the sign on an avatar, and the specs that named a character.
- `design-tokens`: the parent accent roles leave; stackledger's accent changes; the traces' two measures.
- `circuit-motion`: the mark in the board's corner.

## Out of scope

- New characters: the first comes with the storyboard of the first video that needs it (ADR 0023).
- Type (SW-406) and the board's parts (SW-411).
- The consumers (site, content, stackledger, tenavu's organization, videos, atelier, GitHub profile): each changes once,
  after the release. The owner's LinkedIn banner, GitHub Apps icon and email signature are on SW-405.
- A trademark search for the letters (ADR 0021, not decided).

## Implicit requirements

- **Errors and invalid input:** an unknown `form`, a `sign` on the Signature or on another brand, and a Part under 24
  units are `RangeError`s naming the parameter; in a spec, the same words at the JSON path. A spec that names a character
  or a token that left is refused as an unknown piece or token, and nothing is written.
- **Limits:** 1 to 60 traces of 2 to 40 points, within ±10000. A Part from `scale` 0.75. The upper limit of `scale`, 20, stays.
- **Repetition, idempotency, concurrency:** n/a: pure functions and static data.
- **Security:** n/a: no new input, no new dependency.
- **Logs and observability:** n/a: the commands' messages are the existing ones.
- **Compatibility:** breaking. "Upgrading to 0.24.0" in the README says what replaces each name.

## Open questions

none. What ADR 0021 and ADR 0023 left to this change is decided in `design.md` (D1 to D8), and the owner sees the result
in the renders.

## Documentation

- `README.md`: the cast section, the brand family, the signature, the icon formats, the link icons, and "Upgrading to
  0.24.0". `AGENTS.md`: the rules that say the marks and the cast wait for SW-416. `docs/architecture.md`: the module map.
- `docs/adr/`: the amendment of ADR 0021, with the studio's piece sheet and its fourth critique (done with this
  proposal); the status notes of ADR 0017, 0021 and 0023. `docs/roadmap.md`: rows 13n and 13r.
- `test/fixtures/covers/README.md`: the goldens that change and the baselines that leave.
- Vault, after the merge: `10-personal/projects/signwright/` (`_index.md`, `changelog.md`, `roadmap.md`).
