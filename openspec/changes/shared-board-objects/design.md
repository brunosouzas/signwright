# Design: shared-board-objects

The drawings are those of `brunosouzas-videos` at `1b58f31`; the spec's numbers are read from them.

## Decisions

**D1. Two parts and a family of objects.** The compact chip and the slot are components: they follow the parts (outline 4,
placed by their centre, neutral until a state) and go to `parts.tsx`. The bubble, the sheet, the screen, the folder, the
lens and the stamp are documents and acts. They go to a new file, `objects.tsx`, and keep their outline of 5. ADR 0018 says
how a component and a pattern are drawn and stays as it is.

**D2. The same props as in the videos.** A scene then moves by changing an import. So an object with a size takes a `Box`
from its top left corner, as scenes lay it out, and a folder its top left corner; a lens, a question mark and a stamp
take their centre. Alternative: the centre for all, as the parts; every layout of three approved videos would be computed
again for no change on screen.

**D3. `RequestBubble`, not `Request`.** `Request` is a global of the browser and of Node: without its import, the name
would still exist and mean something else.

**D4. A stamp's word is its sign.** ADR 0017 gives each state a colour and a sign. The GO stamp is green because it is the
approval, and the word on it says so without colour, as on the cover piece `stamp`, which ADR 0009 allows. The owner
approved it this way in the three videos. It is the only object that has a state's colour.

**D5. The helpers stay out.** `Words` draws any text at any size and colour; published, it would be a way around the
grammar's faces and sizes. The objects use a private copy.

**D6. Proof that the drawing is the same.** The five scenes are drawn twice, with the objects of the videos and with these,
and the markup of every frame is compared (task 3.2). It is a check of this change and not a test of the repository:
the scenes are private (ADR 0012). Stored drawings hold the result from then on, as for the parts.

## Risks

- A scene that gives a value the objects now refuse would stop. Checked by task 3.2 on every frame of the five videos.
