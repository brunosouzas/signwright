# The breaker sign of tenavu (SW-442)

## Why

The circuit breaker connector joined the tenavu family as `tenavu-circuit-breaker`. Its Studio icon and its social preview are built from `symbol`, like those of `tenavu-logger`, `tenavu-errors` and `tenavu-audit`, but `SIGNS` has no sign for it, so its plugin ships a generic icon. The owner chose the sign from renders of three candidates on 2026-12-16 ("A, interruptor aberto"): an open switch, the electrical symbol of a breaker that has tripped.

## What changes

- `SIGNS` gains `breaker`, cut out of the plug in place of the letter and the moon like the other four: a lead with its lever lifted away from the other lead, strokes with round caps and joins (design.md).
- An `avatar` spec with `brand: "tenavu"` accepts `sign: "breaker"`, and the refusal of an unknown sign lists it.
- The four signs that exist do not change.
- The review sheet (`npm run pieces:sheet`) fits five signs in its `symbol` cell.
- The pull request title is `feat:`, so release-please's release pull request carries the sign to npm; the owner merges it.

## Out of scope

- A connector module for the circuit breaker on the product pages (`./iso`, `PRODUCTS`): it joins the product pages last, in a change of its own.
- The brand files of `tenavu/.github` and the connector's `icon/icon.svg`, which bump the package after the release.
- ADR 0013's list of signs, which records the decision of its day.

## Implicit requirements

- Errors and invalid input: an unknown sign is refused as today; the message lists `breaker` (scenario "Sign refused").
- Limits: the sign stays inside the plug and leaves no part of the `t` or the moon (scenario "A sign inside the plug"); the Part's 24-unit minimum is unchanged.
- Repetition and idempotency: n/a, a pure drawing function.
- Concurrency: n/a, no state.
- Security: n/a, no input beyond an enum.
- Logs and observability: n/a, a library with no logs.

## Documentation

`README.md` (the list of signs). No ADR: a new sign follows ADR 0021 and changes no rule of the visual language.
