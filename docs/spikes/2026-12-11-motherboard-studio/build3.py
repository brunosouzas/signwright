"""Exploration only (DIV-2): writes studio-board-r3.html, the piece sheet (SHEET-1) and three gates.

Run from the repository root: python3 docs/spikes/2026-12-11-motherboard-studio/build3.py
"""
import draw as d
import draw2 as e
from build import CSS, fig
from build2 import JS, MORE, player
from draw import THEME, at, path, rect, sign, text

CELL, HIGH = 300, 190
d.MESSAGE_CELLS = True


def strip(cells, theme, scale=1.0):
    """One row of drawings of a part: each cell is (svg, sign or None, width of the part)."""
    t = THEME[theme]
    out = rect(0, 0, CELL * len(cells), HIGH, 14, t["board"])
    for i, (f, mark, name) in enumerate(cells):
        out += at(CELL * i + CELL / 2, 82, f(t), scale)
        if mark:
            out += (e.test_sign if mark == "test" else lambda x, y: sign(mark, x, y))(CELL * i + CELL / 2 + name[1], 82 - name[2])
        out += text(CELL * i + CELL / 2, 172, name[0], t["text"], 20)
    return d.svg([out], "Estados da peça", CELL * len(cells), HIGH)


def states(f, dx, dy, which):
    words = {None: "Normal", "ok": "Deu certo", "test": "Em teste", "blocked": "Bloqueado", "fail": "Falhou"}
    return [((lambda t, s=s: f(t, s)), s, (words[s], dx, dy)) for s in which]


def plain(*items):
    return [(f, None, (name, 0, 0)) for f, name in items]


def latched(t):
    return d.p_stick(t, n=1, hot=4, w=210, latch=True)


def switch(state, angle):
    def f(t):
        return path("M-130,22 H-64 M64,22 H130", t["trace"], 5) + path("M-130,22 H-64" + (" M64,22 H130" if not angle else ""), t["lit"], 7) + \
            at(-64, 22, f'<g transform="rotate({angle})">{e.lever(t, state)}</g>') + e.contact(t, -64, 22, "blocked" if state == "blocked" else None) + e.contact(t, 64, 22)
    return f


ALL = (None, "ok", "test", "blocked", "fail")
SHEET = [
    ("Quem chama", "plugue", plain((d.p_plug, "Normal")),
     "Só o normal. Quem chama não muda de cor: o resultado aparece em quem respondeu.", "nome", "Nunca vira caixa com um ícone de pessoa ou de tela.", "90 × 68, mais o cabo até a borda."),
    ("Aplicação", "chip com pinos nos quatro lados", states(lambda t, s: d.p_chip(t, 150, 104, s, 26), 75, 50, (None, "ok", "fail")),
     "Normal, deu certo e falhou. Quando há um padrão desenhado nela, a cor fica no padrão e o chip continua neutro.", "nome, largura, altura", "Nunca perde os pinos: sem eles é uma caixa comum.", "De 172 × 172, só com o nome, a 440 × 372, com um padrão dentro."),
    ("Fila", "pente de memória, uma célula por mensagem", plain((lambda t: d.p_stick(t, n=0, w=220), "Vazia"), (lambda t: d.p_stick(t, n=3, w=220), "Três mensagens"), (lambda t: d.p_stick(t, n=5, w=220), "Cheia")),
     "A quantidade de células cheias é o estado. O corpo não muda de cor.", "nome, mensagens, largura", "Nunca vira cilindro: cilindro é banco de dados.", "De 204 a 250 de largura, 76 de altura."),
    ("DLQ", "pente preso por duas travas", [(lambda t: d.p_stick(t, n=0, w=210, latch=True), None, ("Vazia", 0, 0)), (latched, "blocked", ("Uma retida", 126, 42))],
     "A mensagem retida fica laranja; o pente não.", "nome, mensagens, qual está retida", "Nunca sem as travas: elas separam a DLQ de uma fila comum.", "O da fila, mais 20 de trava de cada lado."),
    ("Sistema externo", "porta de rede, com o cabo saindo da placa", states(d.p_port, 54, 50, ALL),
     "Todos. É quem mais muda de cor, porque é quem responde. Depois do evento, fica só com o sinal.", "nome, estado, sinal", "Nunca sem o cabo: é ele que diz que o sistema está fora da placa.", "108 × 96, mais o cabo até a borda."),
    ("Memória", "chip pequeno com células", plain((lambda t: e.memory(t, 150, 0), "Vazia"), (lambda t: e.memory(t, 150, 2), "Contando"), (lambda t: e.memory(t, 200, 0, ("42",)), "Guardando um número")),
     "As células cheias são o estado. O corpo não muda de cor.", "células, cheias, números guardados", "Nunca do tamanho da aplicação: é uma parte dela.", "De 112 a 260 de largura, 68 de altura."),
    ("Espera", "bateria do relógio da placa", plain((d.p_cell, "Parado"), (lambda t: at(0, 0, e.coin(t) + path("M0,0 L20,0 M0,0 L-9,13", t["line"], 5)), "Contando")),
     "O ponteiro gira enquanto o tempo corre. Não muda de cor.", "quanto o ponteiro girou", "Nunca com números: a legenda diz o tempo.", "112 × 84."),
    ("Chave do Circuit Breaker", "um trecho da trilha que levanta", [(switch(None, 0), None, ("Fechado", 0, 0)), (switch("blocked", -36), "blocked", ("Aberto", 44, 56)), (switch("test", 0), "test", ("Em teste", 0, 20))],
     "Fechado é neutro, aberto é laranja, em teste é amarelo.", "estado, ângulo", "Nunca vira uma peça com caixa: ela é a própria trilha.", "128 entre os dois contatos, 15 de espessura."),
]


def block(n, part, what, cells, st, par, never, dim):
    size = f"min(100%,{len(cells) * 210}px)"
    small = f"width:{len(cells) * CELL * 390 / 960:.0f}px"
    return f"""<section class="piece"><h3>{n}. {part}: {what}</h3><div class="strip" style="width:{size}">{strip(cells, 'claro')}</div><div class="strip" style="width:{size}">{strip(cells, 'escuro')}</div>
<p class="note">No tamanho do celular, em cinza:</p><div class="strip gray nolbl" style="{small};max-width:100%">{strip(cells, 'claro')}</div>
<p><b>Estados.</b> {st}</p><p><b>Tamanho</b> (num quadro de 960 × 540). {dim}</p><p><b>Parâmetros.</b> {par[0].upper() + par[1:]}.</p><p><b>O que nunca pode ser.</b> {never}</p></section>"""


GATES = [("gate", "1. Cancela", "A de hoje. Gira e sai da frente.", "É pequena na DLQ e não existe numa placa.", "escuro"),
         ("jumper", "2. Ponte (jumper)", "A trilha tem um vão entre dois pinos. Uma ponte encaixa e fecha o contato.", "Quem nunca viu um jumper entende pelo vão, não pela peça.", "escuro"),
         ("shutter", "3. Porta", "Duas placas fecham a passagem e se afastam para abrir.", "Fica parecida com o desenho do Message Filter.", "escuro")]

gates = ""
for key, name, idea, weak, theme in GATES:
    gates += player(f"g-{key}", name, lambda th, key=key: e.idempotent(th, block=key), theme, f"{idea} <b>Ponto fraco:</b> {weak}")
    gates += f'<div class="g2">{fig(e.deadletter("claro", block=key).still(5), "Na DLQ, antes do limite: não passa")}{fig(e.deadletter("claro", block=key).still(8), "Limite atingido: passa")}</div>'

phones = "".join(fig(e.idempotent("escuro", block=k).still(10), n, "gray nolbl") for k, n, *_ in GATES)
sheet = "".join(block(i, *row) for i, row in enumerate(SHEET, 1))

html = f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Estúdio da placa, rodada 3 (exploração)</title><style>{CSS}{MORE}
.piece{{margin:40px 0 56px}}.strip{{margin:0 0 8px}}.strip svg{{display:block;width:100%;height:auto}}.piece p{{margin:6px 0;max-width:65ch}}.piece .note{{margin-top:12px;font-size:16px;color:#5C5852}}</style></head><body><main>
<span class="tag">Exploração: nada daqui é publicado</span>
<h1>Estúdio da placa, rodada 3</h1>
<p>Você decidiu: o padrão fica na superfície do chip. Aqui estão a folha das peças definidas e uma dúvida minha, a cancela.</p>
<h2>O que deixa passar ou não</h2>
<p>A mesma história, com três desenhos para o mesmo papel.</p>
{gates}
<h3>As três no celular, sem nomes e sem cor</h3><div class="phones">{phones}</div>
<h2>A folha das peças</h2>
<p>Esta folha vira o contrato do signwright. O que estiver errado aqui sai errado em todos os vídeos. Cada peça aparece no claro, no escuro e no tamanho real de um celular.</p>
{sheet}
<h2>O que eu preciso ouvir de você</h2>
<ol><li>Cancela, ponte ou porta?</li><li>Alguma peça da folha não parece o que ela é?</li><li>O fundo fica cheio, como está aqui, ou quieto, como na rodada 2?</li></ol>
</main><script>{JS}</script></body></html>"""
(d.HERE / "studio-board-r3.html").write_text(html)
