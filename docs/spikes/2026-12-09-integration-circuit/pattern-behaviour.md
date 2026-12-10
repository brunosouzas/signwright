# Pattern behaviour for the test scenes

The orange packet travels only on traces. It leaves a component at the exit pad and arrives at the next entry pad. It does not cross the body of a card.

Each scene sets its own pace and reading pauses. Both test scenes use a slower first route and a faster repeat.

A trace stays the idle gray until the packet passes over it. The part the packet has crossed takes the line colour and stays coloured until the end of the video.

Components start idle. A component takes its layer colour when the packet reaches the connection that activates it. See `component-colors.md`.

The camera zooms into the application only while the packet is travelling inside it. When the packet goes to Systems or Ingress, the camera returns to the full board so the external response can be read. The zoom happens while the packet keeps moving.

## Circuit Breaker

Sources: [Martin Fowler, Circuit Breaker](https://martinfowler.com/bliki/CircuitBreaker.html) and the Circuit Breaker article.

The scene runs for about 65 seconds. The first request establishes the route. Repeated requests travel faster, with pauses at the ERP result, the State Store write and the Client response.

1. The circuit starts CLOSED with `FAILURES 0/2`. The Client sends a request through Order API, the closed switch and HTTP Request. The ERP turns periwinkle when the call arrives and green when it answers `OK`. The response returns to the Client.
2. The next request reaches the ERP and gets a `TIMEOUT`. The ERP turns red before the error returns into the application.
3. The switch stays closed as the packet follows the branch to the State Store. The store changes to `FAILURES 1/2` at arrival, then the error continues back to the Client.
4. The second timeout follows the same path. The store records `FAILURES 2/2` and the Client receives the timeout. The switch then opens and the five-second cooldown starts. The status line pairs OPEN with the result that triggered it.
5. During the cooldown, the next request stops at the open switch. A short reading pause and the `FAIL FAST` label mark the rejection before the packet returns as `BLOCKED`. HTTP Request stays idle and the ERP reads `NOT CALLED`.
6. When the clock finishes, the circuit enters HALF_OPEN. A trial reaches the ERP and fails. The State Store shows `TEST FAILED` on arrival and keeps the two failure blocks visible. After the Client receives the error, the switch reopens and the clock restarts.
7. The first successful trial records `SUCCESS 1/2` and the switch stays in HALF_OPEN. The second records `SUCCESS 2/2` and the switch returns to CLOSED. The response returns to the Client and the scene ends on `RECOVERED` with `FAILURES 0/2`.

The camera starts returning to the full board inside the application so the outer card is fully visible by the time the packet arrives. The lever follows the circuit state. The State Store branch and its border show the write.

## Idempotent Receiver

Sources: the Idempotent Receiver page of the site (Idempotent Message Validator, Anypoint MQ `AUTO` mode) and [EIP, Idempotent Receiver](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html).

The scene runs for about 22 seconds. Messaging is asynchronous, so no response returns to the Payment Producer. Each delivery ends when the message is acknowledged and leaves the Work Queue.

1. Payment Producer sends PAY-001. The `PAY-001` tag appears on the Work Queue when the packet arrives.
2. MQ Consumer takes the message into Payment Service. The camera zooms to the pattern. MESSAGE KEY shows `PAY-001` when the packet reaches the receiver.
3. The packet goes down the lookup branch to the Object Store. On arrival KEY CHECK shows `MISS` and the status `KEY NOT FOUND`. Then the key is written: the store shows `PAY-001`, its border turns green, and KEY CHECK shows `STORE`. The key is stored before the charge, as the Idempotent Message Validator does.
4. The packet returns to the pattern line, leaves through the right pad, crosses Payment Processor and reaches Payment Gateway, and the camera returns to the full board. The gateway turns green and the total becomes `£1 · 1 TRANSACTION`.
5. The packet returns through the Processor and the pattern line to the MQ Consumer and the Work Queue. On arrival the tag leaves the queue: the message is acknowledged.
6. Payment Producer sends the same PAY-001 again (a retry), faster. The lookup finds the key: KEY CHECK shows `HIT`, the store border and the key node turn yellow, and the status reads `DUPLICATE · NO CHARGE`.
7. The packet goes back the way it came, never to the right pad. The message is acknowledged and leaves the queue. Payment Gateway stays idle and the total stays `£1 · 1 TRANSACTION`.
