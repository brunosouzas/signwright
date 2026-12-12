# ADR 0023: The first cast retires, and the next characters come from the board

- Status: accepted by the owner's approval of the pull request that adds it; the pieces left in the change `marks-in-two-forms` (SW-416, roadmap 13r)
- Date: 2026-12-12
- Supersedes: [ADR 0007](0007-mira-and-the-pillar-cast.md), the cast (Mira, Visor, Drone, Kiu, Sinal, Balão and Chaves); its bank objects and emotes stay
- Amends: [ADR 0021](0021-marks-in-two-forms.md) (the cast is no longer redrawn in ink; the signature of an image is the mark alone)

## Context

ADR 0021 kept the cast and only took the orange out of it, and said that new characters come from the parts of the motherboard. The owner then decided (2026-12-12): "sobre os personagens atuais, vamos parar de usar e qdo precisar ja temos os novos que definimos agora".

Where the cast is drawn today:

| Place | What |
|---|---|
| 42 cover specs | a small Mira beside the mark, in the signature |
| brunosouzas.com | the 404 page and the default share image, signed with Mira; the two home banners, which the home no longer shows (SW-396) |
| stackledger's home page | its banner, with a full-size Sinal |
| the owner's LinkedIn profile | the banner, from this repository's `linkedin-banner` fixture, with a full-size Mira |
| the GitHub profile repository | the header, a share image and four article images |
| the project page of signwright | the picture and the text about the seven characters |
| three scenes of the spec-driven development article and the Idempotent Receiver in Mule | the scenes' actors |

Every image except stackledger's banner, the LinkedIn banner, the 404 page, the home banners and the cast picture has Mira only in the signature.

## Options considered

1. **Stop using the cast, and keep its pieces in the package.** Nothing breaks, and seven unused pieces still have to be recoloured, tested and documented.
2. **The cast leaves the package in the next breaking release.** Chosen: every consumer already changes once for it.
3. **Draw the new characters now, to replace them.** Refused: ADR 0007 already learned that a character is built for a scene that needs it.

## Decision

1. **No new image or scene names a character**, from now on. Until the release, `signature: true` still draws Mira, and a new cover keeps it: it loses her with the others.
2. **The seven characters leave the package** in SW-416: `mira`, `visor`, `drone`, `kiu`, `sinal`, `balao` and `chaves`, with what only they use, public names included (`CAST_EXPRESSIONS`, `CAST_VIEWS`, `CAST_FACINGS`, `VISOR_FACINGS`, the held sheet and the parameter types). The shared skin, `cast.eyes` and `cast.emotePop` stay, since the pieces of rule 4 use them; which helpers of `src/brand/cast-motion.ts` stay is the design of SW-416. Git and the earlier npm versions keep the cast.
3. **The signature of an image is the Signature of brunosouzas alone**, at today's size and in today's corner. `signature: true` keeps its name.
4. **What is not a character stays**: the emotes, the robot, the bank objects, the keyboard, the question token and the stamp. ADR 0021 and SW-409 still take the orange out of them.
5. **The next characters are the parts of the motherboard with two ink eyes**, as ADR 0021 says. None is built now: the first comes with the storyboard of the first video that needs it, after its own model sheet. Until then a page, an image or a video has no character.

The owner decided that the cast stops and that the board's parts follow it. Approving this record also confirms what the agent proposed: the signature without Mira, the pieces leaving the package, and the list of what stays.

**What it costs.** Mira beside the mark was there to tell the reader whose image it is when the name is not shown, and the mark loses its orange in the same release. The `b` alone, in ink, says it more quietly. It is accepted because the image always sits on the site, on a profile or in a share card that shows the name, and because a character nothing else uses no longer identifies the brand.

## Consequences

- SW-416 gets smaller: rule 6 of ADR 0021 no longer applies to the cast. The rest of that rule stands: the emotes, `ledgerMark`, and no old orange anywhere.
- The 42 covers lose Mira when they are drawn again after the release, with no change in their specs.
- The site draws its 404 page and its default share image again in the change that takes the release. The home banners are not shown any more, so they and their motion are removed, not redrawn.
- The `linkedin-banner` fixture and its README picture need a new drawing in SW-416. The owner's own banner is one of the three personal pieces remade after the release (SW-405).
- stackledger draws its home banner again without Sinal, and changes the spec and the test that ask for it, in the change that takes the release.
- The GitHub profile's images are drawn again after the release.
- The project page of signwright loses its cast picture and the text about it, in the content change.
- A video already published stays as it is until it is redone (SW-407 has the Enterprise Integration Patterns ones). In `brunosouzas-videos`, `sdd-request-relay`, `sdd-scene-2-files`, `sdd-scene-3-archive` and `idempotent-receiver-mule` draw the characters, and the shared scene code uses their types: that repository either retires a scene's source or keeps its own copy, decided when it takes the release.
- The skills of the `atelier` plugin name the cast in their rules, and change with the release. Until then this record holds over them: no new scene is planned with these characters.
