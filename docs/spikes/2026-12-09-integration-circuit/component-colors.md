# Component colours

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
