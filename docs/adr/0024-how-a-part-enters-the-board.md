# ADR 0024: A part enters the circuit board when a second video reuses it, or with a sheet the owner approved

- Status: accepted by the owner, who accepted it with the proposal of `motherboard-parts` (SW-411, pull request #92)
- Date: 2026-12-12
- Supersedes: the entry rule of [ADR 0015](0015-circuit-board-module.md) (a pattern piece moves into the module when a second scene needs it), repeated in [ADR 0018](0018-motherboard-parts-and-patterns.md). The rest of both stays

## Context

ADR 0015 let a piece into `src/brand/circuit/` only when a second video reused it, so that the module held only proved drawings. The motherboard studio (SW-410) then drew ten parts and mechanisms, played them as three stories, and ended in a [piece sheet](../spikes/2026-12-11-motherboard-studio/piece-sheet.md) the owner approved. The sheet gives seven of them to two videos. The switch, the clock battery and the latched stick would each wait in one scene.

The owner asked for parts that are standard, easy to reuse and always drawn the same way, and every published video is redone on them (SW-407).

## Options considered

1. **Keep the rule.** Three drawings stay outside the module, and the second scene that needs one copies it or draws it again.
2. **Any part a scene wants enters.** The module fills with drawings nobody reuses, each a visual change and a release.
3. **A second way in: a sheet the owner approved.** Chosen.

## Decision

A part or a mechanism enters `src/brand/circuit/` in one of two ways:

1. a second video reuses it; or
2. a piece sheet the owner approved defines it: its drawing, its states, its limits and what it must never be.

Until then the scene that needs it draws it. The ten of the first sheet enter together with SW-411.

## Consequences

- No scene draws its own plug, stick or switch.
- A sheet is made for a scene that is coming, not to fill a catalogue: the home loop's scheduler, database, topic and notification service get theirs before that video moves.
- The module may hold a part that only one video draws. Its unit tests and the sheet cover it.
