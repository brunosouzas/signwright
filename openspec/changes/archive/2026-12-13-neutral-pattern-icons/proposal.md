# Pattern icons in neutral colours (SW-421)

## Why

ADR 0017 gave green and yellow one meaning each: healthy and transitional. The 34 pattern icons still paint a component green and an application yellow, because they kept the colours of the published notation. The site now builds its pattern index from these icons, beside drawings where green means healthy. The owner asked for a neutral version on 2026-12-13 ("ja faz essa mudanca").

## What changes

- Every component and application of an icon is white, with the outline it has. Channels stay gray and lines ink.
- The signal on the screen of `control-bus` is white, because ink does not show on it.
- The stop sign of `dead-letter-channel` stays orange: a dead letter is blocked, the state it means (ADR 0017). It is the only state colour left in the icons.
- `invalid-message-channel` says "a warning sign" in its description, without a colour.
- Names, geometry, size and parameters do not change. There is no option to bring the old colours back.

Two other neutrals were drawn and not chosen. A gray body looks like the idle trace of the board, and gray messages in a white body look like a channel.

## Out of scope

The icon files of brunosouzas-content, built again after the release, the book scenes of brunosouzas-videos that draw an `eipIcon`, which change when that repository next moves version, and the brand notation (`brandNotationIcon`), whose only state colour is its dead letter.

## Impact

`src/pieces/eip-icons.ts`; every spec that draws an `eipIcon` or a `nameTag`, whose output changes colour; two goldens (`eip-splitter`, `integration-patterns`); README, ADR 0009, ADR 0017 and the roadmap.
