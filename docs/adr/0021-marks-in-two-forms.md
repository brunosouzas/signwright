# ADR 0021: Every mark has two forms, a signature and a part, and no orange

- Status: accepted by the owner's approval of the pull request that adds it (SW-415); implemented by the change `marks-in-two-forms` (SW-416, roadmap 13r)
- Date: 2026-12-12
- Amended by [ADR 0023](0023-the-first-cast-retires.md): the cast leaves the package instead of going to ink, and an image is signed by the Signature alone, without Mira
- Amended on 2026-12-12 (SW-416): the moon is the end of the letter's line, and a Part stands on traces, not on rings ([below](#amendment-2026-12-12-sw-416))
- Amends: [ADR 0013](0013-one-brand-family.md) (the construction and colours of the marks), [ADR 0017](0017-colour-roles-orange-is-a-state.md) (its exception for the marks and the cast ends), [ADR 0006](0006-three-layer-tokens-and-brand-colour.md) (`stackledgerAccent`, and the parent accent leaves), [ADR 0007](0007-mira-and-the-pillar-cast.md) (the cast's orange, and where new characters come from) and [ADR 0009](0009-one-piece-grammar.md) (a mark's Part is a solid body with no outline; the one accent of a piece is ink)

## Context

[ADR 0017](0017-colour-roles-orange-is-a-state.md) made orange mean one thing, blocked, and left one exception: the marks and the cast, until this studio. Today the moon of every mark is orange, and so are the tenavu product signs, so the ✓ of `audit` is drawn in the colour of a blocked state.

The symbol studio (SW-415, [spike](../spikes/2026-12-12-symbol-studio/)) ran three rounds. The owner took a brief to two other models, GPT and Grok, after each of the first two; the choices are the owner's.

## Options considered

1. **A: the moon says whose it is.** Today's drawing with the letter in ink and only the moon in colour. The smallest change, and it works at 16 px; alone in an avatar it says little.
2. **B: the letter is a trace**, with the bends of the circuit board. Not chosen: the letters turn hard and generic, and the `b` loses its round form.
3. **C: the mark is a part** of the motherboard, with the letter cut out. Its own silhouette per product; its contacts are lost at 16 px.
4. **A and C as one system.** Chosen by the owner.

For stackledger's colour the owner asked for the colour of a famous metro. Three metro colours and today's indigo were drawn beside the state colours, and the smallest distance to tenavu or to the text colour of any state was measured (CIEDE2000, normal vision and simulated protanopia, deuteranopia and tritanopia; Machado et al. 2009, severity 1; [script](../spikes/2026-12-12-symbol-studio/measure-ciede2000.py)):

| Colour | Light | Smallest distance | Dark | Smallest distance |
|---|---|---|---|---|
| Today's indigo | `#3B5BDB` | 11.4, tenavu | `#7D8CFF` | 14.3, tenavu |
| **London, the Piccadilly line and corporate blue** | `#0019A8` | **20.0, tenavu** | `#5B7BFF` | **16.7, tenavu** |
| London, the Metropolitan line | `#9B0056` | 6.5, blocked | `#F07DB8` | 3.9, failure |
| New York, line 7 | `#9A38A1` | 9.9, tenavu | `#D98AE0` | 6.2, tenavu |

The London blue also keeps its distance from the state fills (`color.state.*`): 47.5 in light and 22.7 in dark. Its weak point is ink: `#0019A8` on `#121212` is 1.52:1, so at 16 px the moon of stackledger may read as black. The hue still separates them (22.3 at worst), and the letter tells the product; SW-416 renders `s` beside `b` at 16 px so the owner sees it. The line 7 value comes from the MTA's open data; the Metropolitan one is the value most often published and was not confirmed in TfL's current standard. Both were set aside.

## Decision

Option 4, in six rules. The geometry, the colours and what each mark must never do are in the [piece sheet](../spikes/2026-12-12-symbol-studio/piece-sheet.md).

1. **Two forms of one mark.** The **Signature** is the letter and the moon; the **Part** is a piece of the motherboard with the same letter and moon cut out, the moon in the same place beside the letter. brunosouzas is a chip, tenavu a network plug, stackledger a memory stick.
2. **The job chooses the form.** The Signature signs: in a line with the brand's name (a site's navigation, footer or a list), in the signature of an image beside Mira, in a link icon, in a favicon, and anywhere below 24 px. The Part is the subject: an avatar, a share image, the head of a product's page, from 24 px up, with or without the name beside it. The size is the one shown to the reader. The sheet has the form of every output of the package.
3. **The colour says whose it is.** In the Signature the letter is ink (the text colour on dark) and only a product's moon takes the product's colour; the parent's moon is ink. In the Part the body takes the colour: ink for brunosouzas, the accent for a product. The parent brand has no colour of its own.
4. **A tenavu product is the plug with its own sign inside**, in place of the letter and the moon: the plug says tenavu, the sign says which product. It is used from 24 px up, in a line with the name too; below that the product shows tenavu's Signature. The `log` sign becomes three lines, the last one shorter: two bars read as an equals sign.
5. **stackledger is London's metro blue**, `#0019A8` in light and `#5B7BFF` in dark. The dark one is ours: the official blue is too dark for a dark page. Only the colour is borrowed, never the roundel, the name or the typeface. The `s` stays plain: stations drawn on it are noise at 16 px.
6. **The old orange leaves the package.** With the exception of ADR 0017 over, nothing draws `#E04E17`, `#FF7A45` or `#B83A0C`. The accent of the existing cast and the emotes (the hood tip, a cursor, a heart) becomes ink, with the muted outline of the bodies where it touches a dark page; their shapes do not change. The robot and the bank objects already go to ink in SW-409 (ADR 0017). `ledgerMark` stays for maps and diagrams, with its line in stackledger's light accent on both surfaces, since its page is always white.

### The cast

The existing cast stays as it is, apart from rule 6. New characters are for videos, and come from the parts of the motherboard (the stick, the latched stick, the chip, the port, the USB plug): the part gets two ink eyes and short legs, with no visor and no screen, so it stays the part. No character is a human (ADR 0007 holds). None is built now: the first is chosen with the storyboard of the first video that needs it, and its own model sheet comes before the piece.

### Who decided what

The owner chose the two forms together, the signs inside the tenavu part, the London blue, the corrected set of round 3 (the longer stick, the moon in every part, the plug, the new `log`), and the board's parts as characters, with eyes only. The boards also showed the uses he approved: the Signature in the site's header, the browser tab and the signature of images; the Part in avatars, connector icons, share images and product pages; 24 px between them.

Approving this record also confirms what the agent proposed:

- the existing cast and emotes in ink (on 2026-12-11 the owner had said the cast would be replaced, not repainted; nothing replaces it now, and it would be the only decorative orange left);
- the Signature inside a link icon, at any size;
- a tenavu product below 24 px showing tenavu's Signature, with no sign;
- the avatar of brunosouzas on the cream tile, where it is orange today, and one margin for every avatar;
- a tenavu avatar with its sign in a round crop, which ADR 0013 advised against;
- no frame outline on the parent's mark;
- icons of 180 px and up made from the avatar, not from the favicon;
- the line of `ledgerMark`.

## Not decided here

- **Whether the parent accent roles leave or point to ink.** `brand.<theme>.accent`, `accentText` and `illustration.accent` lose their orange value; which names stay is the design of SW-409 and SW-416.
- **How the cut-out is drawn** (a mask, or a path that takes the ground's colour). The result must hold on any ground a mark is used on.
- **A trademark search.** A reviewer found the bare `t` near Tumblr's and the bare `b` near Beats'. The moon and the parts set them apart to the eye; nobody has searched the registers.

## Consequences

- Until SW-416 ships, the published marks keep ADR 0013's drawing, and the README describes what is published.
- SW-416 is an OpenSpec change, built after or together with SW-409 (the colours). It is breaking: the `symbol` piece and the `favicon`, `avatar`, `social`, banner and signature outputs change. The owner approves the renders at 16, 24, 32 and 48 px in both themes.
- **The avatar of brunosouzas** leaves its orange ground for the cream tile the products already use. An avatar on a cover background stays possible. The parent's favicon keeps its two themes; a product's favicon and avatar keep the cream tile in both (ADR 0013). A tenavu avatar may carry its sign in a round crop, which ADR 0013 advised against: the sign is now inside the plug.
- **No mark takes the outline of a frame.** ADR 0013 let the parent's symbol inherit the ink outline of a cover, because the orange moon stayed apart. With an ink moon that outline all but closes the gap to the letter, so it ends.
- **The site changes the file its header shows.** It loads `avatar.svg` at 28 px beside the name; the avatar becomes the Part, so the header takes the Signature (the parent's `favicon` output is that drawing). Icons of 180 px and up (`apple-touch-icon`, a web app's icon) come from the avatar, no longer from the favicon.
- **stackledger's links need their underline.** ADR 0006 gives this accent to its links and small text. Against the light text colour it goes from 3.31:1 to 1.52:1, so the underline is what marks a link there (ADR 0017 already asks for it).
- **A mark is not a board part.** A chip, a stick, a USB plug and a network port also exist on the circuit board, where they are an application, a queue, a caller and an external system (ADR 0018). There they are neutral and carry no letter, so a mark never appears on the board as a part.
- The owner wants one release for everything still open in the design system: SW-409, SW-416, SW-406, SW-411 with SW-402, and SW-414. The release pull request waits until they are all merged; then each consumer (stackledger, tenavu, the videos, the site, the published images) changes once.
- A new product needs a letter in the same construction, a part that no other mark uses, and an accent measured like the table above.

## Amendment, 2026-12-12 (SW-416)

Before the build, the owner took the three marks to an image generator (Recraft) and brought back one idea that is better than the drawing this record chose. He approved it from a board that compares both ([board](../spikes/2026-12-12-symbol-studio/studio-board-r4.png), [critique](../spikes/2026-12-12-symbol-studio/critique-2026-12-12-r4.md)).

**The moon is the end of the letter's line, like a station**, and no longer floats beside the letter. It sits on top of the stem of the `b`, at the right end of the bar of the `t` and at the upper end of the `s`, with a thin gap that shows the ground. It grows from 2.8 to 3.35 of radius.

- **Why:** the floating dot said nothing and read as an apostrophe before the name. As the end of a line it says what the three brands share, things that connect, and its colour is easier to see at 16 px.
- **Rule 1** changes: the Signature and the Part use the same letter with its station, not "the moon in the same place beside the letter".
- **Rule 5** said that stations drawn on the `s` are noise at 16 px. That holds for stations added to the letter; here the moon is the only one.
- **The letters are redrawn** in arcs and straight lines, so each has an exact outline. The letter is larger inside its Part. The geometry is in the [piece sheet](../spikes/2026-12-12-symbol-studio/piece-sheet.md).
- **Accepted limits:** at 16 px on a common screen the gap of the `b` almost closes and it reads as a plain `b`; at 24 px the moon of the `t` almost touches its bar inside the plug.
- Unchanged: the two forms and where each goes, the colours, the board's parts, the tenavu signs, and 24 units as the smallest Part.

### A Part stands on traces, not on rings

On the renders of SW-416 the owner found that a chip does not suit the rings behind it, and he is right: rings read as radio waves, and a part belongs on a board. He chose from four drawings of the share image: the chip on rings, the chip on traces, the Signature on rings, and the chip with no ground.

- **An image whose subject is a Part stands it on traces:** one line from the end of each pin of the chip, or from the contact edge of the plug or the stick, straight or at 45 degrees, some ending in a pad, in the background's ring colour. It is the ground of [ADR 0018](0018-motherboard-parts-and-patterns.md), copper in a tone close to the board's. It is never a message's trace: it has no state and no packet.
- **Covers keep their rings**, with the Signature in the corner, and so do diagrams. An avatar keeps its plain tile.

Nothing generated ships: the marks are our own drawing. The trademark search is still not done.
