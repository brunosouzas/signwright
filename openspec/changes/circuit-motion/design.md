# Design: circuit-motion

## D1. What `./motion` exports, and its dependencies

Options:

1. **Only `src/brand/circuit/`, with no Remotion import.** `BoardShell` draws a plain `<div>` that fills its parent
   (the styles of Remotion's `AbsoluteFill`), and text uses the `font.sans` and `font.mono` token stacks. The scene
   loads the web fonts with `@remotion/google-fonts`, whose family names are the first entries of those stacks. React
   stays the only peer, optional, as today.
2. **All of `src/brand/`**, with `remotion`, `@remotion/paths` and `@remotion/google-fonts` as optional peers. It
   would end the copy of `src/brand/` in `brunosouzas-videos` at once, but adds three peers, publishes components no
   circuit scene needs, and ships a module (`fonts.ts`) that fetches from the network on import.

Choice: option 1 (question 1 at G1). It amends ADR 0015 step 3, so it is recorded as ADR 0016 (proposed in this
change, accepted with G1).

## D2. Where the trace weights live

Options: the existing `scene` group (rejected: its values are composition pixels of a 1920 x 1080 frame, the weights
are units of the 960 x 500 board); a key under `motion` (rejected: `motion` holds timings); a new group `circuit` with
`circuit.trace.idle`, `.ingress`, `.flow`, `.branch` (type `dimension`). Choice: the new group. `STROKE` is
`tokens.circuit.trace`.

## D3. `Builder` without scene types

The spike's `Builder` carried the Circuit Breaker's `leverLift`, `lift` and `cooldown` in every frame. Options: keep
them as generic "lift" fields (rejected: a scene concept in the engine); let scenes subclass the engine (rejected: the
frame push would become a protected API to keep stable); a generic `animate(frames, step)` that merges `step(t)` into
the live state each frame. Choice: `animate`. A frame is `{ beat, camera, packet, extras, traces, live }`; a scene
that writes a value after the fact (the cooldown clock) writes it into `frames[i].live`. The public fields stay public,
as the spike's scenes set them (`b.live = …`, `b.packet = …`). The constructor takes the application frame and the
pattern box that `aim` frames, as in the spike; `aim` accepts `l1`, `l2` and `l3`.

## D4. `Trace`

Options: one component per role (rejected: three copies of the same drawing); a width prop (rejected: a board would
write a width again); one component with a `role`. Choice:
`<Trace points role progress color? idle? />`: the idle track (`STROKE.idle`, `traceIdle`) under the lit prefix
(`revealedPath(points, progress)`, the role's width, round caps and joins, `fill="none"`; the spike drew round joins on the home board and miter joins on two corner traces of one test scene, so round joins are a small change at those corners, which the owner sees in the SW-389 renders). The lit colour is `caller` for
`ingress` and `ice` for `flow` and `branch`, unless `color` is given (a lever that takes the state colour).
`idle={false}` leaves the track out.

## D5. Imports

The module's relative imports name the `.ts` / `.tsx` file (`./layout.ts`), as `src/pieces/` does, so
`rewriteRelativeImportExtensions` writes working `.js` specifiers into `dist/`.
