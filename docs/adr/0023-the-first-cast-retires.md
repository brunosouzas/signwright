# ADR 0023: The first cast retires, and the next characters come from the board

- Status: accepted by the owner's approval of the pull request that adds it; the pieces leave in SW-416 (roadmap 13r)
- Date: 2026-12-12
- Supersedes: [ADR 0007](0007-mira-and-the-pillar-cast.md), the cast (Mira, Visor, Drone, Kiu, Sinal, Balão and Chaves); its bank objects and emotes stay
- Amends: [ADR 0021](0021-marks-in-two-forms.md) (the cast is no longer redrawn in ink; the signature of an image is the mark alone)

## Context

ADR 0021 kept the cast and only took the orange out of it, and said that new characters come from the parts of the motherboard. The owner then decided (2026-12-12): "sobre os personagens atuais, vamos parar de usar e qdo precisar ja temos os novos que definimos agora".

Where the cast is drawn today:

| Place | What |
|---|---|
| 42 cover specs | a small Mira beside the mark, in the signature |
| brunosouzas.com | the two home banners and the 404 page |
| the project page of signwright | the picture and the text about the seven characters |
| the published videos made before the board | the scenes' actors |

No other image spec names a character.

## Options considered

1. **Stop using the cast, and keep its pieces in the package.** Nothing breaks, and seven unused pieces still have to be recoloured, tested and documented.
2. **The cast leaves the package in the next breaking release.** Chosen: every consumer already changes once for it.
3. **Draw the new characters now, to replace them.** Refused: ADR 0007 already learned that a character is built for a scene that needs it.

## Decision

1. **Nothing new uses the cast**, from now on.
2. **The seven characters leave the package** in SW-416: `mira`, `visor`, `drone`, `kiu`, `sinal`, `balao` and `chaves`, with what only they use. Git and the earlier npm versions keep them.
3. **The signature of an image is the Signature of brunosouzas alone**, at today's size and in today's corner. `signature: true` keeps its name.
4. **What is not a character stays**: the emotes, the robot, the bank objects, the keyboard, the question token and the stamp. ADR 0021 and SW-409 still take the orange out of them.
5. **The next characters are the parts of the motherboard with two ink eyes**, as ADR 0021 says. None is built now: the first comes with the storyboard of the first video that needs it, after its own model sheet. Until then a page, an image or a video has no character.

The owner decided that the cast stops and that the board's parts follow it. Approving this record also confirms what the agent proposed: the signature without Mira, the pieces leaving the package, and the list of what stays.

## Consequences

- SW-416 gets smaller: rule 6 of ADR 0021 no longer applies to the cast, only to the emotes.
- The 42 covers lose Mira when they are drawn again after the release, with no change in their specs.
- The site draws its home banners and its 404 page again without her, in the change that takes the release; the banner's motion names her needle and changes with it.
- The project page of signwright loses its cast picture and the text about it, in the content change.
- A video already published stays as it is until it is redone (SW-407 has the Enterprise Integration Patterns ones). The older scenes in `brunosouzas-videos` need these pieces: that repository either retires a scene's source or keeps its own copy, decided when it takes the release.
- The skills of the `atelier` plugin name the cast in their rules, and change with the release.
