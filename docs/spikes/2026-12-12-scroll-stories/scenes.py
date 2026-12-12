"""Exploration only (art-direction DIV-2): the board's stories, told by the scroll.

Reuses the motherboard studio's parts (ADR 0018). A scene is the same list of
elements and steps as there; here the page plays it, not a button.
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "2026-12-11-motherboard-studio"))
import draw as d  # noqa: E402
import draw2 as e  # noqa: E402
from draw import INK, STATE, THEME, at, path, rect, sign, text, wire  # noqa: E402

d.MESSAGE_CELLS = True


def deadletter(theme):
    """The Dead Letter Channel of the wiki page, with the page's own Portuguese names."""
    sc = e.deadletter(theme, block="shutter")
    for a, b in (("invoice queue", "fila de nota fiscal"), (">Invoice<", ">Consumidor<"), (">consumer<", ">de nota fiscal<"), ("Tax service", "Serviço de impostos")):
        sc.els = [(s.replace(a, b) if isinstance(s, str) else s, k, x) for s, k, x in sc.els]
    sc.els = [(s.replace('font-size="26"', 'font-size="22"') if isinstance(s, str) else s, k, x) for s, k, x in sc.els]
    sc.look = {3: 836, 7: 190, 9: 250}
    sc.told = "Placa de circuito: a mensagem sai da fila, o consumidor chama o serviço de impostos, que está fora do ar, e cada NACK conta uma tentativa; esgotadas, o broker abre o desvio e a mensagem fica guardada na DLQ."
    return sc


def module(t, name, w=300, on=False):
    """A connector on the application's chip: a small chip with its name."""
    n = int(w / 30)
    pins = "".join(f"M{-w/2+18+i*(w-36)/(n-1):.1f},-30 v-9 M{-w/2+18+i*(w-36)/(n-1):.1f},30 v9 " for i in range(n))
    fill, ink = (t["text"], t["board"]) if on else (t["body"], t["text"])
    return path(pins, t["line"], 5) + rect(-w / 2, -30, w, 60, 8, fill, t["line"]) + text(0, 8, name, ink, 23, mono=True)


def doc(lines, w=250, state=None, size=18):
    """What comes out: a sheet with its text."""
    row = size * 1.55
    h = 26 + row * len(lines)
    out = rect(-w / 2, -h / 2, w, h, 8, "#FFFFFF", INK, 3.5)
    if state:
        out += rect(-w / 2, -h / 2, 12, h, 4, STATE[state], INK, 3.5)
    for i, s in enumerate(lines):
        out += text(-w / 2 + 24, -h / 2 + 15 + size + row * i, s, INK, size, "start", 700, True).replace('class="lbl" ', "")
    return out


def answer(tag):
    return rect(-30, -20, 60, 40, 7, "#FFFFFF", INK, 3.5) + text(0, 8, tag, INK, 23, mono=True).replace('class="lbl" ', "")


def timeout(theme):
    """tenavu: the called system does not answer; the client gets one problem, the log one event."""
    sc = e.Scene(theme, "pecas", "cb", "Um timeout numa aplicação com tenavu, passo a passo")
    t, y, cx = sc.t, 176, 470
    L, R = cx - 190, cx + 190
    sc.add(at(cx, 250, d.p_chip(t, 380, 372)))
    sc.add(wire(f"M158,{y} H782", t) + wire(f"M{cx},{y} V376", t) + wire(f"M{cx},376 V470 H782", t))
    sc.lit(f"M158,{y} H{cx}", range(1, 10), (1,))
    sc.lit(f"M{cx},{y} H782", range(2, 10), (2,))
    sc.lit(f"M{cx},{y} V276", range(4, 10), (4,))
    sc.lit(f"M{cx},276 V376", range(7, 10), (7,))
    sc.lit(f"M{cx},376 V470 H782", range(8, 10), (8,))
    sc.add(at(cx, 276, module(t, "tenavu-errors")), {1, 2, 3, 4, 7, 8, 9})
    sc.add(at(cx, 276, module(t, "tenavu-errors", on=True)), {5, 6})
    sc.add(at(cx, 376, module(t, "tenavu-logger")), {1, 2, 3, 4, 5, 6, 7})
    sc.add(at(cx, 376, module(t, "tenavu-logger", on=True)), {8, 9})
    sc.add(at(110, y, d.p_plug(t)))
    e.port_states(sc, 836, y, None, {"fail": {3}}, {"fail": range(3, 10)})
    sc.add(at(836, 318, e.coin(t) + path("M0,0 L13,9", t["line"], 5)), {3})
    sc.add(text(cx, 112, "orders", t["text"], 28) + text(104, y + 84, "Cliente", t["text"], 24) + text(838, y + 84, "Pagamentos", t["text"], 24))
    sc.add(at(142, 360, doc(["504", "Upstream timeout", "id 3f6c2a1e"], 236, "fail")), {7, 8, 9})
    sc.add(at(812, 440, doc(["1 evento: error", "HTTP:TIMEOUT", "id 3f6c2a1e"], 230)), {9})
    sc.step("Um cliente chama a sua API.", f"M182,{y} H{cx}", e.letter())
    sc.step("A aplicação chama o sistema de pagamentos.", f"M{cx},{y} H756", e.letter())
    sc.step("Ele não responde a tempo.")
    sc.step("O erro vai para um lugar só.", f"M{cx},{y} V236", e.letter(back=True))
    sc.step("O tenavu-errors decide: sem resposta é 504, nunca 408.")
    sc.step("O cliente recebe um erro que dá para entender, com o id da chamada.", f"M{cx},{y} H190", answer("504"))
    sc.step("A falha segue para o log.", f"M{cx},276 V340", e.letter())
    sc.step("O tenavu-logger escreve.", f"M{cx},376 V470 H690", e.letter())
    sc.step("Um evento só, com o mesmo id. É por ele que você acha a falha.")
    sc.look = {3: 836, 5: 470, 9: 760}
    sc.told = "Placa de circuito: o cliente chama a aplicação orders, o sistema de pagamentos não responde, o tenavu-errors devolve 504 Upstream timeout ao cliente e o tenavu-logger escreve um evento com o mesmo id."
    return sc


def card(theme, name, left, right, state=None, told=""):
    """One connector: what goes in on the left, what comes out on the right."""
    t = THEME[theme]
    W, H = 880, 480
    out = rect(0, 0, W, H, 22, t["board"])
    for i in range(5):
        out += path(f"M{50+i*14},0 V{20+i*6} L{86+i*14},{56+i*6} H{290-i*10}", t["grid"], 4)
        out += path(f"M{W-50-i*14},{H} V{H-20-i*6} L{W-86-i*14},{H-56-i*6} H{W-290+i*10}", t["grid"], 4)
    out += path("M120,240 H700", t["lit"], 7)
    out += at(420, 240, module(t, name, 250, True), 1.1)
    out += left(t) + at(724, 240, doc(right, 262, state, 25))
    return d.svg([out], f"{name}: {told}", W, H)


CARDS = [
    ("O que aconteceu?", "tenavu-logger", "Um evento por registro, em uma linha de JSON. O dado pessoal é mascarado antes de ser escrito.",
     lambda th: card(th, "tenavu-logger", lambda t: at(138, 240, doc(["orderId A-1", "user.id ana"], 222, None, 24)), ["orderId A-1", "user.id", "[REDACTED]"], told="entram orderId A-1 e user.id ana; saem orderId A-1 e user.id [REDACTED].")),
    ("O que o cliente recebe quando falha?", "tenavu-errors", "Toda falha tratada vira uma resposta no mesmo formato, o RFC 9457. Por padrão, o corpo do sistema que falhou não vai junto.",
     lambda th: card(th, "tenavu-errors", lambda t: at(150, 240, f'<g transform="scale(-1.25 1.25)">{d.p_port(t, "fail")}</g>') + sign("fail", 217, 178), ["504", "Upstream", "timeout"], "fail", "o sistema chamado falha; sai 504 Upstream timeout.")),
    ("Quem fez o quê?", "tenavu-audit", "Quem, qual ação, em qual registro e com que resultado. Um registro de auditoria, separado do log.",
     lambda th: card(th, "tenavu-audit", lambda t: at(168, 240, d.p_plug(t), 1.25), ["update", "order A-1", "success"], "ok", "um cliente age; sai o registro update, order A-1, success.")),
]
