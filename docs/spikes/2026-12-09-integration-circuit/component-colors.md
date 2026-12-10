# Component colours

> The current rules are in [docs/circuit-board.md](../../circuit-board.md) (SW-388); this page is the spike's record.

Every Integration Circuit video uses the same component colours, so a layer can be recognised across EIP scenes.

A component starts on the idle border. It takes its layer colour only when the packet reaches the connection that activates it. Colour means the component is in use, or it shows a status.

| Role | Colour | Token |
|---|---|---|
| Idle component | border gray | `brand.dark.border` |
| Ingress | blue | `color.state.caller` |
| Application | teal | `brand.dark.tenavuAccent` |
| Pattern | brand orange | `illustration.accent` |
| Systems | periwinkle | `brand.dark.stackledgerAccent` |
| Messaging | gold | `brand.dark.warning` |
| Success status | green | `color.state.healthy` |
| Failure status | red | `color.state.failure` |
| Transition status | yellow | `color.state.transitional` |
| Blocked or ignored (Idempotent Receiver duplicate) | orange | `color.state.blocked` |

The application frame uses the application colour, not the pattern orange. The pattern uses brand orange because it is the subject of the video.

Green and red on a system show the outcome of the call. They replace the system colour while that status is visible.

## Trace weights

A trace's width says what the trace is; its colour and its pads say the state. The weights come from the home loop (`motherboard-hero`), whose legend names `ingress` and `flow`, and are the constant `STROKE` in `tokens.ts`. Approved by Bruno on 2026-12-10 (reuse report, section 2).

| Role | Width (board units) | Colour | Where |
|---|---|---|---|
| `idle` | 1.75 | `traceIdle` | a track not yet lit |
| `ingress` | 2.5 | `caller` | the caller to the application, or to the first queue it publishes to |
| `flow` | 4.5 | `ice` | the message's main path: into the application, through the pattern, to messaging and to systems |
| `branch` | 2.5 | `ice` | a side trip that returns to the main line: a store lookup, a state read |

No board writes a trace width by hand. A dashed guide (the Circuit Breaker's store and cooldown branch before it lights, the Idempotent Receiver's muted guides) and the connector between two chips are not traces, and keep their own thin strokes. The Circuit Breaker lever is part of the main line, so it is `flow` too. The legend starts with the `ingress` and `flow` line samples.
