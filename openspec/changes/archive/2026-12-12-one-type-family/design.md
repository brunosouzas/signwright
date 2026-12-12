# Design: one-type-family

The family, its sizes and the five faces are ADR 0022's. This page holds what it left to this change.

## Decisions

**D1. `font.weightHeavy` leaves; it does not become 700.** Two names for one weight would promise a difference the letters
no longer have. A consumer that reads it in TypeScript fails its type check, which is better than a title that gets
lighter with nobody looking. The CSS variable goes in silence, so the README names it. Its users in `src/pieces` (`stamp`,
`questionToken`, the `question` row of `sheet`, the number of `milestonePin`, the tags of `altFrame`) and in
`src/brand/components.tsx` and `flow-components.tsx` take `font.weightBold`. The literal 900 that ADR 0022 names in
`src/brand/circuit/chrome.tsx` left with SW-416.

**D2. Two ranges for the Sans: `100 549` and `550 900`,** as the Mono has. A spec, or a page, that still says 800 or 900
gets the Bold and not a false bold made by the browser.

**D3. The files.** Each at the tag of IBM's own release, from `packages/<name>/fonts/complete/ttf/` of
[IBM/plex](https://github.com/IBM/plex). Each file's Git blob hash was compared with the one GitHub reports for the tag.

| File | Release | SHA-256 |
|---|---|---|
| `IBMPlexSans-Regular.ttf` | `@ibm/plex-sans@1.3.6` | `b47ebd72b5ce53b60f909033ff84d6fc12358cc147e2981f8c321ad3f36246b6` |
| `IBMPlexSans-Bold.ttf` | `@ibm/plex-sans@1.3.6` | `22f59d358e8b9b9fb38ac6ee26a7ea7263ffa1c89a9056c101acff5add91f5d6` |
| `IBMPlexMono-Regular.ttf` | `@ibm/plex-mono@2.5.0` | `7c6fbddca4b700be918f5f6183d9bd4464fa427fe435f0b480d77fe2bb8c5a43` |
| `IBMPlexMono-Bold.ttf` | `@ibm/plex-mono@2.5.0` | `74e5eedcfa4596497d34e19023cabdabd3a8c852b903007a5654a59591a72ffb` |
| `IBMPlexSerif-Bold.ttf` | `@ibm/plex-serif@2.0.0` | `5fa66833dc80adb6252c793adb555716ec10833d2b1e5b0235b68c72cd69adf0` |

The three releases carry the same licence text (OFL 1.1, "with Reserved Font Name \"Plex\""); it becomes `fonts/OFL.txt`, unmodified.

**D4. The widest flow drawing stays 933.** In Portuguese, `orders-api-delivery` is now a little over it, so `release/X.Y.Z`
takes two rows; in English it still fits. The other way out was a higher limit, and 933 is what keeps the small text at
12 px when the page shows the drawing at 800 (ADR 0020).

**D5. The pinned calls change their type by a script, and nothing else.** The old drawing code is gone, so the freeze
scripts cannot write them again. A one-off command, in task 2.3, replaces three values in the fixtures of commit
`6917818` and proves it. The header of `test/pieces/frozen.test.ts` says so, since the freeze scripts say never to edit a
fixture by hand.

## What was tried

In a copy outside the repository, with the five faces, the new stacks and the new width table: every example and the
catalogue sheet are written with no refusal. In the catalogue (106 texts) and the seven covers, banners and
state diagrams measured, no word has under 4 units of room in its shape. Against the lines near them, one word collides:
"problem", in `og-headline`, goes 1.8 over a trace that was 36.6 away. `(resetTimeout)`, in `circuit-breaker-states`, ends
5.8 from the edge of the image, as it did (5.7). The mono of both families is 600 wide per letter, so nothing in the
circuit board moves.
