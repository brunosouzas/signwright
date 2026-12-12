# ADR 0013: One brand family of marks

- Status: accepted
- Date: 2026-12-03
- Amended by [ADR 0017](0017-colour-roles-orange-is-a-state.md): outside the marks the parent signs in ink; the marks keep this construction until the symbol studio replaces them
- Amended by [ADR 0021](0021-marks-in-two-forms.md): two forms of each mark, the letter and the parent's moon in ink, the products' signs inside tenavu's part; this page describes what is published until SW-416
- Amends: [ADR 0006](0006-three-layer-tokens-and-brand-colour.md) (the `tenavuAccent` role), [ADR 0007](0007-mira-and-the-pillar-cast.md) (stackledger has no parent reference), for marks only, and [ADR 0009](0009-one-piece-grammar.md) (one accent)

## Context

tenavu and stackledger had no mark of their own in the package, and stackledger's identity was kept apart from the parent brand. The owner decided on 2026-12-02 that the marks under brunosouzas are one family (SW-282, SW-304).

## Options considered

1. **Separate identities.** Each product draws its own logo. Free, but nothing says they come from the same author, and every product repeats the work of favicon, avatar and dark variants.
2. **The parent mark on every product.** Cheap, but the products cannot be told apart.
3. **One construction, one thing in common.** A cream tile, the product's lowercase initial in its own colour built like the parent `b`, and the parent's moon in the parent accent.

## Decision

Option 3.

- The tile is cream, `brand.light.bg` (`#F6F3EC`). The initial sits on the `b`'s baseline and x-height with its weights. The moon is the parent's own circle, same place and size, always kept.
- Colours: `t` of tenavu in `brand.<theme>.tenavuAccent` (`#0B6E75` / `#55C2C9`), `s` of stackledger in `brand.<theme>.stackledgerAccent`; the moon in `brand.<theme>.accent`.
- A tenavu product adds a sign under the moon, in the moon's colour (`log`, `errors`, `audit`, `contract`). The favicon takes no sign: at 16 px only the initial and the moon read.
- A product's favicon and avatar are the cream tile in both themes.
- The parent `b` does not change.
- `neutralDark`, the dark cover background added for a dark README banner, is for a `banner` without `signature` only: an avatar and the signature draw the light symbol, which would be black on black.

## Consequences

- stackledger's link icon is its `s`. `ledgerMark` stays for maps and diagrams, and the character Sinal does not change (ADR 0007 still holds for the cast).
- A product mark draws two accents, its own colour and the moon. Everywhere else ADR 0009's one accent holds, and no piece draws a product's colour unless a call or a spec names the product.
- A product mark carries no frame outline. In a framed image's signature the parent's moon keeps the ink outline it has always had while a product mark's moon has none: accepted, because the parent cannot change.
- The signs reach the corner of the tile: where a platform crops a circle (a GitHub App's logo), use the mark without a sign.
- A new product needs its initial drawn in the same construction and, if its colour is new, a product accent token with the same contrast floor.
