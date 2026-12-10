# Design: circuit-motion

## D1. What `./motion` exports, and its dependencies

Options:

1. **Only `src/brand/circuit/`, with no Remotion import.** `BoardShell` draws a plain `<div>` that fills its parent
   (the styles of Remotion's `AbsoluteFill`), and text uses the `font.sans` and `font.mono` token stacks. The scene
   loads the web fonts with `@remotion/google-fonts`, whose family names are the first entries of those stacks. React
   stays the only peer, optional, as today.
2. **All of `src/brand/`**, with `remotion`, `@remotion/paths` and `@remotion/google-fonts` as optional peers. It
   would end the copy of `src/brand/` in `brunosouzas-videos` at once, but adds three peers (an ADR under
   `AGENTS.md`), publishes components no circuit scene needs, and ships a module (`fonts.ts`) that fetches from the
   network on import.

Choice: option 1 (question 1 at G1). The rest of `src/brand/` gets its own change when a video needs it from the
package.

## D2. Where the trace weights live

A new token group `circuit` with `circuit.trace.idle`, `.ingress`, `.flow`, `.branch` (type `dimension`, board units
of the 960 x 500 board). The `scene` group is in composition pixels, so the weights do not belong there. `STROKE` in
the module is `tokens.circuit.trace`.

## D3. `Builder` without scene types

The spike's `Builder` carried the Circuit Breaker's `leverLift`, `lift` and `cooldown` in every frame. They leave the
engine: a frame is `{ beat, camera, packet, extras, traces, live }`. `animate(frames, step)` merges `step(t)` into
the live state on each of `frames` frames (t from 1/frames to 1), which is what `lift` did for one number; a scene
that needs a value written after the fact (the cooldown clock) writes it into `frames[i].live`. The constructor takes
the application frame and the pattern box that `aim` frames, as in the spike; `aim` accepts `l1`, `l2` and `l3`.

## D4. `Trace`

`<Trace points role progress color? idle? />`: the idle track (`STROKE.idle`, `traceIdle`) under the lit prefix
(`revealedPath(points, progress)`, the role's width, round caps). The lit colour is `caller` for `ingress` and `ice`
for `flow` and `branch`, unless `color` is given (the Circuit Breaker lever takes the state colour). `idle={false}`
leaves the track out (a path drawn over a track another trace already drew).
