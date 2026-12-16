# The circuit breaker's module on product pages (SW-442)

## Why

`tenavu-circuit-breaker` joined the tenavu family, and tenavu.com gives it a product page, docs and a module on the home like the other connectors (the site's restructure plan, step 4). ADR 0028 says a new product needs a sign and a tone to have its module. The sign `breaker` shipped in 0.28.0; `./iso` has no tone or product for it, so `connectorModule` refuses it.

The owner chose the tone from renders on 2026-12-16: slate, face `#8AA0A8`. A violet chosen first sat 9.5 to 12.3 ΔE00 from the lavender board of the skills, and was replaced in the same session (design.md).

## What changes

- `Product` and `PRODUCTS` of `./iso` gain `breaker`, drawn with the sign `breaker` of the mark.
- The tokens gain `iso.breaker.face` `#8AA0A8` and `iso.breaker.edge` `#62808B`.
- The review sheet (`npm run iso:sheet`) shows four modules and one free socket in its catalogue (it already loops over `PRODUCTS`).
- The pull request title is `feat:`, so release-please's release pull request carries it to npm; the owner merges it.

## Out of scope

- The scenes of tenavu.com (its home, its catalogue and the circuit breaker's page), which belong to the site (ADR 0028, rule 5) and bump the package after the release.
- Any other piece: the circuit breaker's page is drawn from the pieces that exist.
- The tones of the other products.

## Implicit requirements

- Errors and invalid input: a product the package does not know is refused as today (scenario "A product with no module").
- Limits: n/a, the module's sizes do not change.
- Repetition and idempotency: n/a, a pure drawing function.
- Concurrency: n/a, no state.
- Security: n/a, no input beyond an enum.
- Logs and observability: n/a, a library with no logs.

## Documentation

`README.md` (the products of `connectorModule` and their tones). No ADR: ADR 0028 already says that a new product needs only a sign and a tone.
