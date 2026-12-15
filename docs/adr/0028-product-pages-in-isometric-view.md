# ADR 0028: Product pages are drawn in an isometric view, a second language for them only

- Status: accepted (owner, G1 of SW-440, 2026-12-15), implemented by SW-440 (roadmap 13x)
- Date: 2026-12-15
- Amends, on product pages only: [ADR 0008](0008-type-inside-the-image.md) (the page's font in a scene), [ADR 0009](0009-one-piece-grammar.md) (flat shapes and white bodies), [ADR 0017](0017-colour-roles-orange-is-a-state.md) (rule 1: a lit trace; rule 5: a product's colour) and [ADR 0021](0021-marks-in-two-forms.md) (a Part and a Signature on a board)

## Context

The pages of tenavu.com sell and explain products: connectors, skills, tools. In the studio of December 2026 the owner approved a home and nine page models drawn as one circuit board seen from above at an angle: the connectors stand in sockets, a free socket says a product can join, and a trace runs from a piece to the code it writes. The same pieces come back on every page, in three sizes: the whole scene on the home, one large piece at the top of a product's page, and a small piece with its colour in the docs. The models are in the studio folder `tenavu-site-estudio-2026-12/paginas`, rendered at 390 and 1360 px.

That drawing breaks four records.

- Its faces are shaded in three tones, not flat (ADR 0009).
- Each product has its own tone, near a state's fill (ADR 0017), measured in CIEDE2000: the Logger's `#F4DD8E` is 7.8 from the transitional `#FFD25A`, and the Audit's `#B9DEC3` is 17.0 from the healthy `#3DDC84`. ADR 0021 dropped a colour at 6.5. The Audit's sign is a check mark, the shape of the healthy ✓, drawn on its green.
- The connector is tenavu's plug with the product's sign, which ADR 0021 calls a Part, standing on a board; the board's processor carries tenavu's Signature. ADR 0021 keeps marks off the board.
- A lit trace is copper with a white pulse; ADR 0017 makes a lit trace ink.

The owner chose new product tones, measured away from every state fill, before the tokens are written.

Covers, body diagrams, flow diagrams and videos explain a mechanism. A reader learns there that colour is a state, and that a part on the board is a component, not a brand. Those pages need the rules as they are.

## Options considered

1. **Draw the product pages in the current language.** Flat white parts on the motherboard. The models lose what the owner approved: the pieces read as objects you can pick up and plug in, and each product is told by its colour.
2. **Change the language everywhere.** Every cover, diagram and video is redrawn, and the state colours lose their meaning there.
3. **A second language, for product pages only.** Chosen.

## Decision

1. **Where.** The isometric language is used only on the pages of a product family's site: a home, a catalogue, a product's page, its docs, a tools or skills page, a start page. Covers, body diagrams, flow diagrams, social images, marks and videos keep the current language. A page never mixes the two in one drawing; a cover shown in a list on a product page stays a cover.
2. **How it is drawn.** Isometric, the x axis to the right and down, y to the left and down, z up, at 30°. Each solid has a top, a left and a right face in three tones of one colour, and one ink outline. No gradient, no blur, no drop shadow.
3. **Colour says whose it is, and a state is a disc.** A product's tone fills its own module and its band of the page. The family's tones may also tint objects and small parts of a page (a tool, a paper's cover, a resistor's band, a laptop's lines). A state is drawn only as a white disc holding its sign (✓, ✕, ◐, ❚❚) in the state's text colour, on the part that holds it; the trace that ends in that part may take the state's fill. A module never carries a disc, so its tone and its sign are not read as a state.
4. **The connector is a module, not a mark.** On these pages tenavu's plug with the product's sign stands in a socket on the page's board, as a piece the reader can pick up. A free socket is a dashed outline of the same plug. The board's processor comes with tenavu's Signature on its lid or without it; with it, it appears once per scene, as the board's maker. The marks in the site's header and in share images keep ADR 0021.
5. **Where it lives.** The pieces are a module of this package, published as `./iso`. They return SVG text with no script, for a page's build. A page's scene, the composition of pieces, belongs to the site that shows it, as a video's scene belongs to the videos repository (ADR 0012).
6. **Text.** A text in a scene is set in the page's font, since the scene is part of the page, not a file (ADR 0008 holds for written files). Its words come from the page's approved text (ADR 0004); the package checks only that a text fits its piece.
7. **A lit trace** on a product page is copper with a white pulse that the page may animate.
8. **What enters.** A piece enters `./iso` with the approval of the page model that uses it, the way a part enters the circuit board with an approved piece sheet (ADR 0024). The first set is the one the approved models use.

## Consequences

- The package has two drawing languages. The palette check has a second allowlist, for `./iso`, from new `iso.*` tokens.
- A new product needs a sign and a tone, and nothing else, to have its module.
- A product page can show a cover in a list. The two languages then sit on one page, in separate frames.
