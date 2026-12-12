# ADR 0022: One type family, IBM Plex, in the site, the images and the videos

- Status: accepted by the owner's approval of the pull request that adds it; the fonts change in their own change (SW-406, roadmap 13s)
- Date: 2026-12-12
- Supersedes: [ADR 0014](0014-site-chrome-ibm-plex.md), the part that keeps the images and the motion text in Source (`site.font.*` stays IBM Plex)
- Amends: [ADR 0008](0008-type-inside-the-image.md) (the faces; how a face reaches an image does not change)

## Context

Since ADR 0014 the site is set in IBM Plex, and the covers, the diagrams and the videos in Source. The two meet on every page: a Source diagram under Plex text. ADR 0014 refused one family because it would redraw every image. Now every published image is redrawn anyway, once, for the colours ([ADR 0017](0017-colour-roles-orange-is-a-state.md)) and the marks ([ADR 0021](0021-marks-in-two-forms.md)), so the type costs no second round.

The type studio (SW-406, [spike](../spikes/2026-12-12-type-studio/)) set the published images in the candidates, at today's sizes, and measured 2,457 texts in 202 images:

| Type | Mean width | Texts that no longer fit |
|---|---|---|
| IBM Plex Sans | x1.059 | 20, in 14 images |
| IBM Plex Sans at 94% | x0.996 | 0 |
| IBM Plex Sans Condensed | x0.980 | 0 |

In Remotion, four frames of published scenes and ten seconds of video were rendered in IBM Plex, in a copy of `brunosouzas-videos`. `@remotion/google-fonts` has the three families in the weights below, and registers them under the names the tokens use.

## Options considered

1. **Stay split** (ADR 0014). No work, and the page keeps two families that look almost the same.
2. **IBM Plex Sans at today's sizes.** The letter of the page, a little larger in the image; 20 texts need room.
3. **IBM Plex Sans at 94%.** Everything fits, with smaller letters on a phone, where they are already the limit.
4. **IBM Plex Sans Condensed.** Everything fits, with a letter the site does not use.

## Decision

Option 2, chosen by the owner after the boards and the Remotion test.

| Token | Family | Faces shipped |
|---|---|---|
| `font.sans` | IBM Plex Sans | Regular, Bold |
| `font.mono` | IBM Plex Mono | Regular, Bold |
| `font.serif` | IBM Plex Serif | Bold |

1. **The faces are IBM's own static TTF files**, unmodified, from [IBM/plex](https://github.com/IBM/plex), with their licence, and their SHA-256 pinned as ADR 0008 asks. They replace the six Source files.
2. **No weight above 700.** IBM Plex stops at Bold, so what is drawn at 900 today is drawn at 700.
3. **A text that does not fit gets room or a line break in its own spec.** The size of the letters does not go down to make a text fit.
4. **The licence.** IBM Plex is under the SIL Open Font License, with the Reserved Font Name "Plex". ADR 0008's reading holds: the shipped files are unmodified, and a subset inside an image is an embedded document font.

## Consequences

- SW-406 is an OpenSpec change and it is breaking: every written image changes. It also regenerates `src/pieces/flow/advances.ts`, the table the flow format measures its words with.
- `font.weightHeavy` (900) has no face left. Whether it becomes 700 or leaves is the design of SW-406.
- `brunosouzas-videos` loads IBM Plex, and its two workarounds for the name of Source Sans 3 (`svg-fonts.ts` and `circuit-fonts.ts`) go away. The studio looked at one frame of four scenes, so every scene kept is reviewed in stills when it changes.
- The published images are drawn again from their specs after the one release, with the 20 texts fixed. Eight older specs are refused by the current package and are repaired or drawn again then.
- The site accepts both families in its share images until the content has changed, then only IBM Plex.
