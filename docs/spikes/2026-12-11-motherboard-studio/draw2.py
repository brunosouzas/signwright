"""Exploration only (art-direction DIV-2): the motherboard studio, round 2.

The mix of round 1's A and C: things are parts (plug, chip, memory stick, port),
the pattern is what happens to the trace (a lever, a gate, a branch). Each scene
is a list of elements with the steps they belong to; the page plays the steps,
and `still` renders one step with no script.
"""
import json

import draw as d
from draw import INK, STATE, THEME, Pen, at, circle, path, rect, sign, text, wire


class Scene:
    def __init__(self, theme, kind, story, label):
        self.t, self.label = THEME[theme], label
        self.els, self.steps = [(d.board(self.t, kind, story), None, "")], []

    def add(self, svg, steps=None, attrs=""):
        self.els.append((svg, set(steps) if steps is not None else None, attrs))

    def lit(self, dd, steps, draw=(), thin=False):
        """A lit trace: shown in `steps`, drawn as the packet moves in `draw`."""
        p = wire(dd, self.t, True, thin).replace("<path ", '<path pathLength="1" ')
        self.add(p, steps, f'data-draw="{" ".join(map(str, draw))}"' if draw else "")

    def turn(self, svg, x, y, angles, steps=None, slow=False):
        """A part that turns round (x, y); `angles` maps the step it starts at to degrees."""
        self.add((x, y, svg, angles), steps, "turn slow" if slow else "turn")

    def slide(self, svg, place, moves, steps=None):
        """A part that slides; `moves` maps the step it starts at to (dx, dy), `place` is its frame."""
        self.add((place, svg, moves), steps, "slide")

    def step(self, caption, move=None, packet=None, hold=900, speed=430):
        self.steps.append(dict(caption=caption, move=move, packet=packet, hold=hold, speed=speed))

    def _angle(self, angles, k):
        return angles[max(s for s in angles if s <= k)]

    def live(self):
        out = ""
        for svg, steps, attrs in self.els:
            s = f' data-s="{" ".join(map(str, sorted(steps)))}"' if steps is not None else ""
            if attrs.startswith("turn"):
                x, y, body, angles = svg
                seq = [self._angle(angles, k) for k in range(1, len(self.steps) + 1)]
                out += f'<g{s}><g transform="translate({x} {y})"><g class="{attrs}" data-a="{" ".join(map(str, seq))}">{body}</g></g></g>'
            elif attrs == "slide":
                place, body, moves = svg
                seq = " ".join("{},{}".format(*self._angle(moves, k)) for k in range(1, len(self.steps) + 1))
                out += f'<g{s}><g transform="{place}"><g class="slide" data-m="{seq}">{body}</g></g></g>'
            else:
                out += f"<g{s} {attrs}>{svg}</g>" if s or attrs else svg
        for i, st in enumerate(self.steps, 1):
            if st["move"]:
                out += f'<path d="{st["move"]}" fill="none" stroke="none" data-path="{i}"/><g data-packet="{i}">{st["packet"]}</g>'
        return d.svg([out], self.label)

    def still(self, k):
        out = ""
        for svg, steps, attrs in self.els:
            if steps is not None and k not in steps:
                continue
            if attrs.startswith("turn"):
                x, y, body, angles = svg
                out += f'<g transform="translate({x} {y}) rotate({self._angle(angles, k)})">{body}</g>'
            elif attrs == "slide":
                place, body, moves = svg
                out += '<g transform="{}"><g transform="translate({} {})">{}</g></g>'.format(place, *self._angle(moves, k), body)
            else:
                out += svg
        st = self.steps[k - 1]
        if st["move"]:
            # the paths used here are straight: the end is the last point
            nums = st["move"].replace("M", "").split(" ")
            x, y = map(float, nums[0].split(","))
            for c in nums[1:]:
                x, y = (float(c[1:]), y) if c[0] == "H" else (x, float(c[1:]))
            out += at(x, y, st["packet"])
        return d.svg([out], self.label)

    def data(self):
        return json.dumps([dict(c=s["caption"], h=s["hold"], v=s["speed"], m=bool(s["move"])) for s in self.steps], ensure_ascii=False)


def letter(tag=None, state=None, back=False):
    """The message. `tag` prints its number; `back` adds the return sign of a NACK or a refusal."""
    if tag:
        out = rect(-27, -19, 54, 38, 7, STATE[state] if state else "#FFFFFF", INK, 3.5) + text(0, 8, tag, INK, 24, mono=True).replace('class="lbl" ', "")
    else:
        out = d.packet(0, 0, state)
    if back:
        out += at(26, -24, circle(0, 0, 16, "#FFFFFF", INK, 3.5) + path("M7,6 v-4 a5,5 0 0 0 -5,-5 h-8 m4,-5 l-5,5 l5,5", INK, 3))
    return out


def test_sign(x, y):
    return at(x, y, circle(0, 0, 18, "#FFFFFF", INK, 3.5) + circle(0, 0, 8, "none", INK, 3.5) + path("M0,-8 A8,8 0 0 1 0,8 Z", INK, 1, INK))


def lever(t, state=None, length=128):
    """The bar of a switch. On its own it is the trace's colour; with a state it takes the state's."""
    if not state:
        return path(f"M0,0 H{length}", t["lit"], 15)
    return path(f"M0,0 H{length}", t["lit"], 24) + path(f"M0,0 H{length}", STATE[state], 15)


def contact(t, x, y, state=None):
    return at(x, y, circle(0, 0, 17, STATE[state] if state else t["body"], t["line"], 5))


def gate(t, length=84):
    """A barrier across the trace: the whole bar, with a stripe so it never reads as a trace."""
    return path(f"M0,0 V{length}", t["line"], 15) + path(f"M0,{length*0.3} V{length*0.48} M0,{length*0.72} V{length*0.9}", t["body"], 6) + circle(0, 0, 10, t["body"], t["line"], 5)


def barrier(sc, kind, x, y, opens, ground, turn=0, park=-1):
    """Lets the message through or not. `opens` maps the step it starts at to True (passes)."""
    t, place = sc.t, f"translate({x} {y}) rotate({turn})"
    if kind == "jumper":
        pads = path("M-34,0 H34", ground, 14) + "".join(rect(i * 36 - 14, -14, 28, 28, 5, t["body"], t["line"], 4.5) + circle(i * 36, 0, 4.5, t["line"]) for i in (-1, 1))
        sc.add(f'<g transform="{place}">{pads}</g>')
        cap = rect(-58, -23, 116, 46, 10, t["soft"], t["line"], 5) + path("M-34,0 H34", t["line"], 6)
        sc.slide(cap, place, {k: (0, 0) if v else (0, park * 66) for k, v in opens.items()})
    else:
        for side in (-1, 1):
            sc.slide(path(f"M0,{side*7} V{side*44}", t["line"], 17), place, {k: (0, side * 26) if v else (0, 0) for k, v in opens.items()})


def memory(t, w, filled, tags=(), cells=3):
    """A small chip whose cells fill up: it counts or it remembers."""
    p = Pen(t)
    n = int(w / 30)
    pins = "".join(f"M{-w/2+18+i*(w-36)/(n-1):.1f},-34 v-11 M{-w/2+18+i*(w-36)/(n-1):.1f},34 v11 " for i in range(n))
    out = path(pins, t["line"], 5) + rect(-w / 2, -34, w, 68, 8, p.fill, p.line) + path(f"M{-w/2},-9 a9,9 0 0 1 0,18", p.line, 3.5)
    step = (w - 36) / cells
    for i in range(cells):
        x = -w / 2 + 24 + i * step
        tag = tags[i] if i < len(tags) else None
        out += rect(x, -19, step - 8, 38, 4, "#FFFFFF" if tag else (p.line if i < filled else "none"), INK if tag else p.line, 3)
        if tag:
            out += text(x + step / 2 - 4, 8, tag, INK, 22, mono=True).replace('class="lbl" ', "")
    return out


def coin(t):
    p = Pen(t)
    return path("M-44,-14 h-12 v28 h12 M44,-14 h12 v28 h-12", t["line"], 4, t["soft"]) + circle(0, 0, 42, p.fill, p.line) + circle(0, 0, 32, "none", p.line, 2.5)


def port_states(sc, x, y, normal, full, signs):
    """The external system: plain, then at full colour while it is the event, then only its sign."""
    used = {k for ks in full.values() for k in ks}
    sc.add(at(x, y, d.p_port(sc.t)), [k for k in range(1, 20) if k not in used])
    for state, ks in full.items():
        sc.add(at(x, y, d.p_port(sc.t, state)), ks)
    for kind, ks in signs.items():
        sc.add(sign(kind, x + 54, y - 50), ks)


def breaker(theme, kind="pecas", window=False):
    sc = Scene(theme, kind, "cb", "Circuit Breaker, passo a passo")
    t, y, cx = sc.t, 236, 462
    a, b = cx - 64, cx + 64
    everything = range(1, 12)
    sc.add(at(cx, 250, d.p_chip(t, 440, 372)))
    if window:
        sc.add(rect(cx - 206, 122, 412, 300, 12, t["board"], t["line"], 4))
    sc.add(wire(f"M158,{y} H{a}", t) + wire(f"M{b},{y} H782", t) + wire(f"M{a},{y+17} V366 H{cx-102}", t, thin=True) + wire(f"M{b},{y+17} V366 H{cx+92}", t, thin=True))
    sc.lit(f"M158,{y} H{a}", everything, (1,))
    sc.lit(f"M{b},{y} H782", {1, 2, 3, 4, 5, 10, 11}, (1, 10))
    sc.lit(f"M{a},{y+17} V366 H{cx-102}", {4, 5, 6}, thin=True)
    sc.lit(f"M{b},{y+17} V366 H{cx+92}", {9}, thin=True)
    for n, ks in ((0, {1, 2, 3, 11}), (1, {4, 5}), (2, {6, 7, 8, 9, 10})):
        sc.add(at(cx - 130, 366, memory(t, 112, n, cells=2)), ks)
    sc.add(at(cx + 132, 366, coin(t)))
    sc.turn(path("M0,0 V-20", t["line"], 5), cx + 132, 366, {1: 0, 9: 360}, slow=True)
    sc.add(at(cx + 132, 366, path("M0,0 L13,9", t["line"], 5)))
    ang = {1: 0, 6: -36, 10: 0}
    sc.turn(lever(t), a, y, ang, {1, 2, 3, 4, 5, 11})
    sc.turn(lever(t, "blocked"), a, y, ang, {6, 7, 8, 9})
    sc.turn(lever(t, "test"), a, y, ang, {10})
    sc.add(contact(t, a, y) + contact(t, b, y), {1, 2, 3, 4, 5, 10, 11})
    sc.add(contact(t, a, y, "blocked") + contact(t, b, y), {6, 7, 8, 9})
    sc.add(sign("blocked", b - 4, y - 84), {6, 7, 8, 9})
    sc.add(test_sign(cx, y - 36), {10})
    sc.add(at(110, y, d.p_plug(t)))
    port_states(sc, 836, y, None, {"ok": {2, 11}, "fail": {4}}, {"ok": {2, 3, 11}, "fail": {4, 5, 6, 7, 8, 9, 10}})
    sc.add(text(cx, 102, "Order Service", t["text"], 28) + text(104, y + 90, "Client", t["text"]) + text(838, y + 90, "ERP", t["text"]))
    for word, ks in (("CLOSED", {1, 2, 3, 4, 5, 11}), ("OPEN", {6, 7, 8, 9}), ("HALF_OPEN", {10})):
        sc.add(text(cx - 196 + 14, 172, word, t["text"], 26, "start", mono=True), ks)
    full = f"M182,{y} H756"
    sc.step("O circuito está fechado. O pedido passa.", full, letter())
    sc.step("O ERP respondeu. Só ele fica verde.", hold=1500)
    sc.step("Vem outro pedido.", full, letter(), hold=300)
    sc.step("O ERP falhou: ele fica vermelho, e a memória conta uma falha.", hold=1900)
    sc.step("Mais um pedido, mais uma falha.", full, letter(), hold=500)
    sc.step("Segunda falha: o circuito abre. O laranja vai para quem bloqueia; o ERP fica só com o sinal.", hold=2300)
    sc.step("O próximo pedido para no circuito aberto…", f"M182,{y} H{a-44}", letter(), hold=500)
    sc.step("…e volta na hora, sem chamar o ERP.", f"M{a-44},{y} H182", letter(back=True), hold=600)
    sc.step("O relógio conta o tempo de espera.", hold=2000)
    sc.step("Amarelo: um pedido de teste passa.", full, letter(), hold=400)
    sc.step("O teste deu certo. O circuito fecha e a conta volta a zero.", hold=2200)
    return sc


def deadletter(theme, kind="pecas", block="gate"):
    sc = Scene(theme, kind, "dlq", "Dead Letter Channel, passo a passo")
    t, y, y2, bx = sc.t, 176, 440, 110
    sc.add(wire(f"M305,{y} H412", t) + wire(f"M612,{y} H782", t) + wire(f"M{bx},{y+40} V{y2-40}", t) + wire(f"M{bx+18},308 H236", t, thin=True))
    sc.lit(f"M305,{y} H412", range(1, 10), (1,))
    sc.lit(f"M612,{y} H782", range(2, 10), (2,))
    sc.lit(f"M{bx+18},308 H236", {7, 8, 9}, thin=True)
    sc.lit(f"M{bx},{y+40} V{y2-40}", {8, 9}, (8,))
    for n, ks in ((2, {1, 2, 3, 4, 5, 6, 8, 9}), (3, {7})):
        sc.add(at(180, y, d.p_stick(t, n=n)), ks)
    sc.add(at(194, y2, d.p_stick(t, n=0, latch=True)), range(1, 9))
    sc.add(at(194, y2, d.p_stick(t, n=1, hot=4, latch=True)) + sign("blocked", 322, y2 - 42), {9})
    if block == "gate":
        sc.turn(gate(t, 56), bx - 28, 308, {1: -90, 7: 0})
    else:
        barrier(sc, block, bx, 308, {1: False, 7: True}, t["board"], 90, 1)
    for n, ks in ((1, {1, 2, 3, 4}), (2, {5}), (3, {6, 7, 8, 9})):
        sc.add(at(304, 308, memory(t, 136, n)), ks)
    sc.add(at(512, y, d.p_chip(t, 172, 172, pitch=30)))
    port_states(sc, 836, y, None, {"fail": {3}}, {"fail": range(3, 10)})
    sc.add(text(180, y - 58, "invoice queue", t["text"]) + text(512, y - 2, "Invoice", t["text"]) + text(512, y + 26, "consumer", t["text"]) + text(838, y + 90, "Tax service", t["text"]) + text(362, y2 + 9, "DLQ", t["text"], 28, "start"))
    sc.step("A fila entrega a mensagem. A memória conta uma entrega.", f"M332,{y} H388", letter(), speed=170)
    sc.step("O consumer chama o Tax service.", f"M628,{y} H764", letter(), speed=240)
    sc.step("O Tax service falhou.", hold=1500)
    sc.step("A mensagem volta para a fila. Sem cor: é só um movimento.", f"M388,{y} H332", letter(back=True), hold=1000, speed=120)
    sc.step("Segunda entrega, segunda falha.", f"M332,{y} H388 H332", letter(), hold=500, speed=110)
    sc.step("Terceira entrega, terceira falha. A memória encheu.", f"M332,{y} H388 H332", letter(), hold=700, speed=110)
    name = {"gate": "cancela", "jumper": "ponte", "shutter": "porta"}[block]
    sc.step(f"Limite de entregas atingido: a {name} {'encaixa' if block == 'jumper' else 'abre'}.", hold=1700)
    sc.step("A mensagem sai da fila para a DLQ.", f"M{bx},{y+40} V{y2-50}", letter(), hold=200, speed=170)
    sc.step("Retida. O laranja está na mensagem, não na fila.", hold=2400)
    return sc


def idempotent(theme, kind="pecas", block="gate"):
    sc = Scene(theme, kind, "cb", "Idempotent Receiver, passo a passo")
    t, y, cx = sc.t, 236, 496
    r, g = 390, 560 if block == "gate" else 620
    stop = g - {"gate": 52, "jumper": 92, "shutter": 48}[block]
    sc.add(at(cx, 250, d.p_chip(t, 400, 372)))
    sc.add(wire(f"M232,{y} H782", t) + wire(f"M{r},{y} V304", t, thin=True))
    sc.lit(f"M232,{y} H{r}", range(1, 11), (1,))
    sc.lit(f"M{r},{y} V304", range(2, 11), (2,), True)
    sc.lit(f"M{r},{y} H{stop+27}", {9, 10}, (9,))
    sc.lit(f"M{r},{y} H782", {4, 5}, (4,))
    for n, ks in ((2, {1, 2, 3, 4, 5}), (1, range(6, 11))):
        sc.add(at(128, y, d.p_stick(t, n=n, w=204)), ks)
    sc.add(at(r, y, circle(0, 0, 12, t["body"], t["line"], 5)))
    sc.add(at(cx - 34, 344, memory(t, 260, 0, cells=3)), {1, 2})
    sc.add(at(cx - 34, 344, memory(t, 260, 0, ("42",), cells=3)), range(3, 11))
    if block == "gate":
        sc.turn(gate(t, 92), g, y - 46, {1: 0, 3: -90, 6: 0})
    else:
        barrier(sc, block, g, y, {1: False, 3: True, 6: False}, t["body"])
    port_states(sc, 836, y, None, {"ok": {5}}, {"ok": range(5, 11)})
    sc.add(at(stop, y, letter("42", "blocked")) + sign("blocked", stop + 30, y - 26), {10})
    sc.add(text(cx, 102, "Payment consumer", t["text"], 28) + text(128, y - 58, "payment queue", t["text"]) + text(834, y + 90, "Payment provider", t["text"], 24) + text(cx - 34, 414, "Processed IDs", t["text"], 22, mono=True))
    name = {"gate": "cancela", "jumper": "ponte", "shutter": "porta"}[block]
    sc.step("Chega o pedido 42.", f"M264,{y} H{r}", letter("42"), speed=190)
    sc.step("Este número já foi processado?", f"M{r},{y} V292", letter("42"), speed=130, hold=700)
    sc.step(f"Não. O número fica guardado e a {name} {'encaixa' if block == 'jumper' else 'abre'}.", f"M{r},292 V{y}", letter("42"), speed=110, hold=900)
    sc.step("O pedido segue.", f"M{r},{y} H756", letter("42"), speed=300, hold=200)
    sc.step("O pagamento foi cobrado.", hold=1600)
    sc.step("O mesmo pedido 42 chega de novo.", f"M264,{y} H{r}", letter("42"), speed=190)
    sc.step("Já foi processado?", f"M{r},{y} V292", letter("42"), speed=130, hold=700)
    sc.step(f"Sim, está na memória. A {name} {'não encaixa' if block == 'jumper' else 'continua fechada'}.", f"M{r},292 V{y}", letter("42"), speed=110, hold=700)
    sc.step("A repetição tenta seguir…", f"M{r},{y} H{stop}", letter("42"), speed=170, hold=100)
    sc.step("…e para aqui. O pagamento não é cobrado outra vez.", hold=2400)
    return sc


# --- the eight patterns, as what happens to the trace ------------------------------

def q_breaker(t):
    return path("M-110,10 H-64 M64,10 H110", t["trace"], 6) + path("M-110,10 H-64", t["lit"], 7) + at(-64, 10, f'<g transform="rotate(-36)">{lever(t)}</g>') + contact(t, -64, 10) + contact(t, 64, 10)


def q_dlc(t):
    return path("M-110,-38 H104", t["trace"], 6) + path("M-110,-38 H-70 V36 H-40", t["lit"], 7) + at(30, 38, d.p_stick(t, n=1, w=150, latch=True), .84)


def q_idem(t):
    return path("M-110,-28 H110", t["trace"], 6) + path("M-110,-28 H10", t["lit"], 7) + path("M-58,-28 V30", t["lit"], 4) + at(-14, 44, memory(t, 136, 0, ("42",), 2), .78) + at(34, -62, gate(t, 70)) + at(-14, -28, letter("42"), .86)


def q_corr(t):
    return path("M-104,-32 H98 M104,34 H-96", t["lit"], 7) + path("M86,-44 l14,12 l-14,12 M-86,22 l-14,12 l14,12", t["lit"], 6) + at(-30, -32, letter("42"), .9) + at(30, 34, letter("42"), .9)


def q_filter(t):
    plate = path("M20,-66 V-22 M20,22 V66", t["line"], 15)
    ghost = circle(-12, 48, 15, "none", t["line"], 3) .replace("/>", ' stroke-dasharray="4 6"/>')
    return path("M-110,0 H110", t["lit"], 7) + d.packet(-84, 0) + d.packet(-38, 0, tag="round") + plate + d.packet(70, 0) + ghost + path("M-32,16 L-22,32", t["line"], 3.5, extra='stroke-dasharray="1 8"')


PATTERNS = [("Circuit Breaker", "a trilha abre", q_breaker), ("Dead Letter Channel", "o desvio termina num pente com trava", q_dlc), ("Idempotent Receiver", "a memória decide se a cancela abre", q_idem), ("Correlation Identifier", "ida e volta com o mesmo número", q_corr),
            ("Publish-Subscribe", "uma mensagem vira três iguais", d.mt_pub), ("Content-Based Router", "a chave escolhe uma saída", d.mt_router), ("Message Filter", "só uma forma passa", q_filter), ("Message Translator", "entra uma forma, sai outra", d.mt_trans)]


def pattern_tile(f, theme):
    t = THEME[theme]
    return d.svg([rect(0, 0, 260, 180, 16, t["board"]), at(130, 90, f(t), .96)], "Padrão", 260, 180)
