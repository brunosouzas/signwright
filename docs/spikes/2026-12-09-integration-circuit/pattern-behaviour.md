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

Sources: the Idempotent Receiver page of the site and [EIP, Idempotent Receiver](https://www.enterpriseintegrationpatterns.com/patterns/messaging/IdempotentReceiver.html). The scene follows the page's book diagram: the sender sends order 42 once and the channel delivers it twice. The names come from the series scenario (Orders API, payment queue, payment consumer, payment provider), the charge flow (`orderId`, Simulated charge, accepted) and the statement the tests count (Charges, Duplicates rejected). Every on-screen word comes from the page. The one shortened label is `already processed?`, from the decision "Has ID 42 already been processed?".

The scene runs for about 24 seconds and ends on a still frame of more than three seconds (SCN-4). Messaging is asynchronous, so nothing returns to the Orders API. The ingress line is blue only between the Orders API and the payment queue. Inside the queue the packet is hidden, as in any component. It leaves through the exit pad, and the line from the queue to the MQ Subscriber is white.

1. The Orders API sends order 42 once (`sends order 42 once`). The `42` tag appears on the payment queue when the packet arrives.
2. `delivery 1: order 42`. The queue delivers the message to the MQ Subscriber, and the camera zooms to the pattern. The `orderId` chip shows `42` when the packet reaches the receiver.
3. The packet goes down the lookup branch to Processed IDs. On arrival `already processed?` reads `no`. Then the ID is stored: Processed IDs shows `42`, its border turns green, and the status reads `Process and store the ID`. The ID is stored before the charge, as the Idempotent Message Validator does. The camera starts back to the full board as the packet leaves the store, and the packet pauses on Simulated charge, so the phrase is read on the full board.
4. The packet leaves through the right pad, crosses Simulated charge and reaches the Payment provider, and the camera returns to the full board. The provider turns green, Charges becomes `1` (the `0` before it is muted: no charge yet) and the status reads `accepted`. The packet returns to Simulated charge, where the flow ends.
5. `delivery 2: order 42`, in large status text. The queue delivers the same order again; the tag stays on the queue until the flow ends. This route runs faster.
6. The lookup finds the ID: `already processed?` reads `yes`, and the store border and the key node take the blocked colour, as the book diagram paints `Ignore the duplicate`. The status reads `Ignore the duplicate` in large text.
7. The packet returns to the key node and ends there: the duplicate is ignored at the decision and does not go back toward the broker. The camera returns to the full board. The `on-error-continue` records the duplicate: Duplicates rejected becomes `1`. The flow ends as a success, so Anypoint MQ `AUTO` mode acknowledges the message and the `42` tag leaves the queue, with no charge and without going to the DLQ. The Orders API receives nothing: the messaging is asynchronous. The board holds still on `Ignore the duplicate`, the empty queue, the idle Payment provider, Charges `1` and Duplicates rejected `1`.

After delivery 1 the tag stays on the queue on purpose: the scene keeps the book's abstraction, the channel delivers twice, and does not pick one of the page's causes (an error returning the message, a client resend, reprocessing after an incident). The 409 is the answer of the page's HTTP example and is not in this MQ scene.

Review note: renaming `Processed IDs` and `already processed?` to words the page does not use (for example "registered") was proposed and left out, because every on-screen word comes from the page (ADR 0004). `Processed IDs` is the book diagram's own label.

The page's second point, the trap where the ID stays stored when the charge fails, is not in this scene. The page's own Mule video covers it in take 2.
