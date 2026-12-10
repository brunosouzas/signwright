# Pattern behaviour for the test scenes

The orange packet travels only on traces. It leaves a component at the exit pad and arrives at the next entry pad. It does not cross the body of a card.

Each scene sets its own pace. The Idempotent Receiver uses the home motherboard pace of 4.6 board pixels per frame outside the application and 3.1 inside.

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

1. Payment Producer sends PAY-001 to the Work Queue.
2. MQ Consumer takes the message into Payment Service. The key is not in the store (MISS).
3. The key is stored. Payment Processor calls Payment Gateway. The charge returns. Total is £1.
4. The same PAY-001 arrives again. The key is already stored (HIT).
5. The duplicate stops before Payment Gateway. No second charge. Status is DUPLICATE · NO CHARGE.
