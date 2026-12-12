"""Exploration only (DIV-2): writes piece-sheet.html, the closed piece sheet (SHEET-1).

The contract in English is piece-sheet.md. Run from the repository root:
python3 docs/spikes/2026-12-11-motherboard-studio/build_sheet.py
"""
import draw as d
import draw2 as e
from build import CSS, fig
from build2 import JS, MORE, player
from build3 import SHEET, block, plain
from draw import INK, THEME, at, circle, path, rect, sign


def door(t, passes):
    off = 26 if passes else 0
    return path(f"M0,{-7-off} V{-44-off} M0,{7+off} V{44+off}", t["line"], 17)


def door_cell(passes):
    return lambda t: path("M-120,0 H120", t["trace"], 5) + path("M-120,0 H120" if passes else "M-120,0 H-30", t["lit"], 7) + at(0, 0, door(t, passes), .84) + (d.packet(70, 0) if passes else d.packet(-42, 0))


def sieve(t):
    """Message Filter: one fixed plate with a hole the shape of the message."""
    return rect(-24, -72, 48, 144, 10, t["body"], t["line"], 5) + rect(-24, -21, 48, 42, 0, t["board"]) + path("M-24,-21 H24 M-24,21 H24", t["line"], 5)


def q_filter(t):
    ghost = circle(-52, 52, 16, "#FFFFFF", INK, 3.5)
    return path("M-112,0 H112", t["lit"], 7) + at(6, 0, sieve(t)) + path("M-18,0 H30", t["lit"], 7) + d.packet(6, 0) + d.packet(82, 0) + d.packet(-84, 0, tag="round") + path("M-74,20 L-66,32", t["line"], 4, extra='stroke-dasharray="1 8"') + ghost


def q_idem(t):
    return path("M-110,-28 H110", t["trace"], 6) + path("M-110,-28 H24", t["lit"], 7) + path("M-58,-28 V30", t["lit"], 4) + at(-30, 46, e.memory(t, 136, 0, ("42",), 2), .78) + at(58, -28, door(t, False)) + at(14, -28, e.letter("42"), .86)


def q_dlc(t):
    return path("M-110,-46 H104", t["trace"], 6) + path("M-110,-46 H-70 V44 H-36", t["lit"], 7) + at(-70, 0, f'<g transform="rotate(90)">{door(t, True)}</g>', .62) + at(36, 46, d.p_stick(t, n=1, w=150, latch=True), .8)


redrawn = {"Message Filter": ("um furo do formato da mensagem", q_filter), "Idempotent Receiver": ("a memória decide se a porta abre", q_idem), "Dead Letter Channel": ("a porta abre o desvio para o pente com trava", q_dlc)}
PATTERNS = [(n, *redrawn.get(n, (w, f))) for n, w, f in e.PATTERNS]

MESSAGE = ("Mensagem", "cartão branco que anda na trilha", [
    (lambda t: d.packet(0, 0), None, ("Normal", 0, 0)), (lambda t: e.letter("42"), None, ("Com número", 0, 0)),
    (lambda t: d.packet(0, 0, "blocked"), "blocked", ("Bloqueada", 30, 26)), (lambda t: e.letter(back=True), None, ("Voltando", 0, 0))],
    "Branca até o estado dela mudar. Voltando é neutra, com o sinal ↩.", "número, estado, se está voltando", "Nunca leva a cor de quem mandou.", "38 × 30; com número, 54 × 38.")
DOOR = ("Porta", "duas placas na trilha", plain((door_cell(False), "Fechada: não passa"), (door_cell(True), "Aberta: passa")),
        "Aberta ou fechada, sempre neutra. O laranja fica na mensagem que parou.", "aberta ou fechada, direção da trilha", "Nunca tem corpo nem furo: isso é o Message Filter. Nunca gira: isso é a chave do Circuit Breaker.", "105 de altura fechada; cada placa anda 26.")

STORIES = [("breaker", "Circuit Breaker", e.breaker, "escuro", "A trilha é o próprio circuito: ela abre, testa e fecha."),
           ("deadletter", "Dead Letter Channel", lambda th: e.deadletter(th, block="shutter"), "claro", "A porta do desvio só abre quando a memória de entregas enche."),
           ("idempotent", "Idempotent Receiver", lambda th: e.idempotent(th, block="shutter"), "escuro", "A porta só abre para um número que a memória ainda não tem.")]

tiles = "".join(fig(e.pattern_tile(f, "claro"), f"<b>{n}</b>: {what}") for n, what, f in PATTERNS)
dark = "".join(fig(e.pattern_tile(f, "escuro"), n) for n, what, f in PATTERNS)
small = "".join(f'<div style="width:106px" class="gray">{e.pattern_tile(f, "claro")}</div>' for n, what, f in PATTERNS)
phones = "".join(fig(s, c, "gray nolbl") for s, c in ((STORIES[0][2]("escuro").still(7), "Circuito aberto"), (STORIES[1][2]("claro").still(9), "Mensagem na DLQ"), (STORIES[2][2]("escuro").still(10), "Pedido repetido")))
sheet = "".join(block(i, *row) for i, row in enumerate([MESSAGE, *SHEET, DOOR], 1))

html = f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Estúdio da placa, folha das peças (exploração)</title><style>{CSS}{MORE}
.piece{{margin:40px 0 56px}}.strip{{margin:0 0 8px}}.strip svg{{display:block;width:100%;height:auto}}.piece p{{margin:6px 0;max-width:65ch}}.piece .note{{margin-top:12px;font-size:16px;color:#5C5852}}.row{{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0}}.row svg{{display:block;width:100%;height:auto}}</style></head><body><main>
<span class="tag">Exploração: nada daqui é publicado</span>
<h1>Estúdio da placa: a folha das peças</h1>
<p>O que você decidiu: <b>o que existe é uma peça; o que acontece é na trilha</b>, na superfície do chip, e a porta é o que deixa passar ou não. O fundo está cheio, como eu propus; você ainda não disse nada sobre ele.</p>
<h2>As três histórias com a porta</h2>
<p>Os números foram encurtados para caber: aqui duas falhas abrem o circuito, um teste fecha e três entregas enchem a memória.</p>
{"".join(player(*s) for s in STORIES)}
<h3>No celular, sem nomes e sem cor</h3><div class="phones">{phones}</div>
<h2>As peças</h2>
{sheet}
<h2>Os oito padrões</h2>
<p>O Message Filter mudou para não se confundir com a porta: ele é uma placa inteira e fixa, com um furo do formato da mensagem. A porta são duas placas soltas, que se movem.</p>
<div class="tiles">{tiles}</div><div class="tiles">{dark}</div>
<h3>No tamanho do celular, em cinza</h3><div class="row">{small}</div>
</main><script>{JS}</script></body></html>"""
(d.HERE / "piece-sheet.html").write_text(html)
