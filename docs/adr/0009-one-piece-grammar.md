# ADR 0009: One piece grammar

- Status: accepted
- Amended by [ADR 0013](0013-one-brand-family.md): a product mark draws its own colour and the parent's moon
- Amended by [ADR 0017](0017-colour-roles-orange-is-a-state.md): no parent accent inside a frame (the cast until it is redone); state colour on whoever holds the state
- Amended by [ADR 0021](0021-marks-in-two-forms.md): a mark's Part is a solid body with no outline, and the accent of the cast and the emotes is ink (SW-416)
- Amended by [ADR 0023](0023-the-first-cast-retires.md): the cast leaves the package instead
- Amended by [ADR 0020](0020-flow-diagrams-from-lanes-and-links.md): the line weight, lanes and icons of a flow diagram, and no rings behind it
- Amended by [ADR 0025](0025-covers-on-the-board.md): a board part on a cover has an outline of 10, at any size
- Amended by [ADR 0029](0029-flow-diagrams-on-the-dark-ground.md): a flow diagram on the dark ground has dark boxes
- Amended 2026-12-13 (SW-421): the EIP notation in `eipIcon` and `nameTag` is neutral, and keeps a state colour only on the stop sign of the dead letter
- Date: 2026-11-06
- Amended on 2026-11-06 by the category badge (see the last section)
- Supersedes: the outline and shadow values of ADR 0003 and ADR 0006 ("keep their exact values", "nothing published changes appearance"), and the dark-surface rim of cards 167 and 187

## Context

ADR 0003 made the style "flat shapes, ink outline, hard offset shadow" and ADR 0006 kept those values exact so nothing published would change. The identity studio (epic AB#263) then drew a new cast in a different grammar: flat shapes, one rounded ink outline, no hard shadow, white bodies, one accent, colour only when it means something. With 0.6.1 the package held two grammars: the cast in the new one, the 26 cover pieces and the diagram pieces in the old one (navy ink, blue accent, hard shadows, saturated defaults). The owner asked that every piece go through the grammar of the new cast, and approved the redraws from a preview of every piece on both surfaces (card 301).

## Options considered

1. **Keep two grammars.** The cast in the new one, the other pieces as published. No published image changes, but a cover mixing Mira and a gear reads as two styles.
2. **Tokens only.** Move the colour and shadow values to v2 and leave the drawings. Fast, but the saturated defaults (a green robot, a coral server stack, yellow gears) and the literal shadow offsets in code stay.
3. **One grammar at the token and code layers.** v2 values in the tokens, then each piece redrawn where its defaults or literals break the rules, with a test that checks every piece's colours.

## Decision

Option 3.

- **No hard offset shadow.** `shadow.block`, `shadow.pill`, `shadow.small` and `map.shadow` are 0, and no piece passes a literal offset of its own. `shadowed()` and the sticker draw no shadow copy at offset 0, so an output carries no hidden node.
- **White bodies, one accent.** A piece's default body is `color.white` with neutrals from `brand.light.*`; the one accent is `brand.light.accent` (`#E04E17`, `illustration.accent`). Ink is `#121212`, the diagram panel `#F6F3EC`, the rings `#EDE8DE`.
- **Colour only where it means something.** A state colour stays in a piece's default output only where it means that state: `checkBadge` and the sheet's tail check (done), `stamp`'s default face (approved), the failing light of `serverStack`, the emotes `problem` and `refused` (failure) and `worked` (done), `renewalRing`'s inner band (renewal due), an owned `licenceMark`, and the published EIP notation in `eipIcon` and `nameTag`. A colour a spec passes explicitly is still drawn.
- **The dark ink rule.** On the dark surface, an ink stroke on the dark background or on a dark face takes `surface.dark.muted` instead of ink (the cast's rule: ink vanishes on black); `surface.dark.rimWidth` is 0, so the light rim of cards 167 and 187 is off. Marks drawn over a light or state fill, and marks inside a piece's own ink face, stay ink.
- **The palette check.** `test/pieces/palette.test.ts` walks every piece's default output, on both surfaces where it takes one, against one allowlist compared as hex: every `brand.*` and `surface.*` value of either theme, `color.white`, `color.ink`, `color.ring`, `color.panel`, every `illustration.*` value and `cast.eyes`, plus the named state colours above. A new piece that paints a decorative state colour fails it.

The six state meanings of ADR 0003 and their hex values are unchanged, now only at `color.state.*`.

## Consequences

- Every published image changes appearance when its spec is rebuilt on 0.7.0; the owner reviews the renders before release instead of hashes, and the goldens are regenerated once.
- A cover reads as one family: the cast, the bank objects (now with the cast's idle eyes, ADR 0007 as amended) and the cover pieces share one outline, one accent and white bodies.
- stackledger's map turns to the v2 palette when it adopts 0.7.0 and passes its own line colours (AB#303).
- The palette check makes the grammar a test, not a review comment.

## Amended, 2026-11-06: the category badge's disc is a background (card 302)

The site's category badge (`categoryIcon` since 0.8.0) draws its glyph on a disc in the default tone of the category's track, ringed in that tone's cover ring, as the owner chose from renders (AB#302, Q7). The disc is a background, a cover's own tone and ring, not a body: the white-body and ink-outline rules apply to the glyph on it, which follows them. The palette check admits the four default track rings (`coverBackground.trackIntegration.ring`, `trackDelivery.ring`, `trackAi.ring`, `trackPersonal.ring`); the fills were already `brand.light.track*` values. No other cover tone enters the allowlist.

