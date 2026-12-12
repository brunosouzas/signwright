"""Exploration only (DIV-2): writes wiki.html and tenavu.html, two page sketches whose drawings follow the scroll.

Run from the repository root: python3 docs/spikes/2026-12-12-scroll-stories/build.py
"""
import json
import pathlib
import re

import scenes as s

HERE = pathlib.Path(__file__).resolve().parent
JS = (HERE / "scroll.js").read_text()

CSS = """
@font-face{font-family:"Source Sans 3";src:url(../../../fonts/SourceSans3-Regular.ttf);font-weight:400}
@font-face{font-family:"Source Sans 3";src:url(../../../fonts/SourceSans3-Bold.ttf);font-weight:700}
@font-face{font-family:"Source Code Pro";src:url(../../../fonts/SourceCodePro-Regular.ttf);font-weight:400}
@font-face{font-family:"Source Code Pro";src:url(../../../fonts/SourceCodePro-Bold.ttf);font-weight:700}
:root{--bg:#F6F3EC;--ink:#121212;--muted:#5C5852;--line:#D7D1C5;--accent:#121212}
*{box-sizing:border-box}html{scroll-padding-top:80px}body{margin:0;background:var(--bg);color:var(--ink);font:400 19px/1.6 "Source Sans 3",sans-serif}
a{color:inherit;text-underline-offset:3px}code{font-family:"Source Code Pro",monospace;font-size:.9em}
:focus-visible{outline:3px solid #3B5BDB;outline-offset:3px}
.note{background:#121212;color:#F1EEE8;font-size:16px;padding:8px 24px;text-align:center}
.top{display:flex;gap:24px;align-items:baseline;padding:20px 24px;max-width:1240px;margin:0 auto;border-bottom:1px solid var(--line)}.top b{font-size:22px}.top span{color:var(--muted);font-size:17px}.top b+span{margin-left:auto}
.col{max-width:720px;margin:0 auto;padding:0 24px}h1{font-size:clamp(34px,5.2vw,58px);line-height:1.08;letter-spacing:-.02em;margin:56px 0 20px;text-wrap:balance}h2{font-size:clamp(26px,3vw,36px);line-height:1.15;margin:72px 0 16px;text-wrap:balance}
.lead{font-size:22px;color:var(--muted);max-width:60ch}
.scene svg{display:block;width:100%;height:auto;border-radius:16px}.slide,.turn{transform-origin:0 0;transition:transform .35s ease-out}
.skip:not(:focus){clip-path:inset(50%);width:1px;height:1px;overflow:hidden;padding:0}.skip{position:absolute;left:24px;top:16px;background:#fff;color:#121212;padding:10px 16px;border-radius:8px;z-index:3}

/* 1. pinned */
.pinned{position:relative;background:#121110;color:#F1EEE8;margin:72px 0}
.js .pinned{height:calc(100svh + var(--n)*240px)}
.pin{position:sticky;top:0;min-height:100svh;display:flex;flex-direction:column;justify-content:center;gap:20px;max-width:1120px;margin:0 auto;padding:24px}
.pin .scene{width:min(100%,calc((100svh - 230px)*16/9));margin:0 auto}
.caps{list-style:none;margin:0;padding:0;display:grid;font-size:clamp(21px,2.3vw,28px);font-weight:700;line-height:1.25;text-align:center}
.js .caps li{grid-area:1/1;opacity:0;transition:opacity .2s}.js .caps li.on{opacity:1}
.ticks{display:flex;gap:6px;justify-content:center}.ticks button{flex:0 1 56px;height:44px;padding:0;border:0;background:none;cursor:pointer;display:grid;align-items:center}
.ticks i{display:block;height:5px;border-radius:3px;background:linear-gradient(#F1EEE8,#F1EEE8) 0/calc(var(--f,0)*100%) 100% no-repeat #3B3834}
html:not(.js) .ticks,html:not(.js) .skip,html:not(.js) [data-packet],html:not(.js) .scene [data-s]:not([data-s~="9"]){display:none}html:not(.js) .pin,html:not(.js) .scene{position:static!important}html:not(.js) .caps{text-align:left;list-style:decimal;padding-left:32px;font-size:20px;font-weight:400}

/* 2. walk */
.walk{display:grid;grid-template-columns:minmax(280px,400px) minmax(0,1fr);gap:56px;max-width:1240px;margin:32px auto;padding:0 24px}
.walk .scene{position:sticky;top:max(24px,calc(50vh - 260px));align-self:start}
.walk section{min-height:78vh;padding:8px 0 8px 22px;border-left:4px solid var(--line);transition:border-color .2s,opacity .2s;display:flex;flex-direction:column;justify-content:center}.walk h3{font-size:25px;line-height:1.2;margin:0 0 8px}.walk p{margin:0 0 12px}
.js .walk section:not(.on){opacity:.6}.walk section.on{border-color:var(--ink)}

/* 3. index */
.index{display:grid;grid-template-columns:minmax(280px,1fr) minmax(0,1.25fr);column-gap:64px;max-width:1240px;margin:32px auto 0;padding:0 24px;list-style:none}
.item{display:contents}.q{grid-column:1;min-height:52vh;display:flex;flex-direction:column;justify-content:center;border-top:2px solid var(--line)}.q button{font:700 clamp(25px,2.8vw,34px)/1.15 "Source Sans 3",sans-serif;letter-spacing:-.01em;text-align:left;background:none;border:0;padding:8px 0;color:inherit;cursor:pointer}.q p{margin:8px 0;max-width:40ch}.q code{color:var(--accent);font-weight:700}
.item figure{grid-column:2;margin:0;align-self:center}.js .item figure{grid-row:1/span 3;position:sticky;top:max(24px,calc(50vh - 220px));align-self:start}.item svg{display:block;width:100%;height:auto;border-radius:16px}
.js .q button,.js .q p{opacity:.6;transition:opacity .2s}.js .on .q button,.js .on .q p{opacity:1}.js .item figure{opacity:0;transition:opacity .25s}.js .item.on figure{opacity:1}

@media(max-width:1000px){
 .walk{display:block;padding:0}.walk .scene{top:0;z-index:2;background:var(--bg);padding-bottom:12px}.walk .scene svg{border-radius:0}.walk section{margin:0 20px;min-height:64vh}
 .index{display:block}.item{display:block}.q{min-height:0;padding:24px 0 12px}.js .q button,.js .q p,.js .item figure{opacity:1}.js .item figure,.item figure{position:static;margin-bottom:24px}
}
@media(max-width:760px){
 body{font-size:18px}.top span{display:none}
 .pin{padding:16px 0}.pin .scene{width:min(100%,calc((100svh - 230px)*560/540))}.pin .scene svg{border-radius:0}.caps{padding:0 20px;min-height:110px}.ticks{padding:0 16px}
}
/* A window too low for the drawing and its words: no pin, the last drawing and every step in a list. */
@media(max-height:520px){.js .pinned{height:auto}.pin{position:static;min-height:0}.pin .scene{width:min(100%,720px)}.js .caps{text-align:left;list-style:decimal;padding-left:32px;font-size:20px;font-weight:400}.js .caps li{grid-area:auto;opacity:1}.ticks,.skip{display:none!important}}
@media(max-height:520px),(max-width:1000px) and (min-aspect-ratio:1/1){.walk .scene{position:static!important}.walk section{min-height:0;margin-top:24px;margin-bottom:24px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
"""


def page(name, title, style, body):
    (HERE / name).write_text(f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{title}</title><style>{CSS}{style}</style></head><body>
<div class="note">Protótipo: nada daqui está publicado. Role a página.</div>{body}<script>{JS}</script></body></html>""")


def live(sc):
    """The scene, resting on its last step: what a reader without JavaScript sees."""
    def rest(m):
        kind, last = m.group(1), m.group(2).split()[-1]
        move = "translate({}px,{}px)".format(*last.split(",")) if kind == "m" else f"rotate({last}deg)"
        return f'{m.group(0)} style="transform:{move}"'
    return re.sub(r'data-([ma])="([^"]*)"', rest, sc.live()).replace('aria-label="', f'aria-label="{sc.told} ', 1)


def data(sc):
    return f'<script type="application/json">{json.dumps(dict(n=len(sc.steps), look=sc.look))}</script>'


def pinned(sc, after):
    caps = "".join(f'<li>{x["caption"]}</li>' for x in sc.steps)
    ticks = "".join(f'<button type="button" aria-label="Passo {i}: {x["caption"]}"><i></i></button>' for i, x in enumerate(sc.steps, 1))
    return f"""<div class="pinned" data-pin style="--n:{len(sc.steps)}"><a class="skip" href="#{after}">Pular a animação</a><div class="pin"><div class="scene">{live(sc)}</div><ol class="caps">{caps}</ol><div class="ticks">{ticks}</div></div>{data(sc)}</div>"""


def walk(sc, parts):
    text = "".join(f'<section data-from="{a}" data-to="{b}"><h3>{h}</h3>{"".join(f"<p>{p}</p>" for p in ps)}</section>' for a, b, h, ps in parts)
    return f'<div class="walk" data-walk><div class="scene" style="grid-column:2;grid-row:1">{live(sc)}</div><div style="grid-column:1;grid-row:1">{text}</div>{data(sc)}</div>'


# --- the wiki page: the published text, shortened ------------------------------------

PARTS = [
    (1, 3, "A entrega falha", ["O consumidor lê o evento de pedido criado da fila de nota fiscal e chama o serviço de impostos.", "O serviço está fora do ar. A mensagem não pode sumir nem voltar para a fila para sempre."]),
    (4, 4, "O NACK devolve a mensagem", ["Se o flow terminar com um erro propagado, a mensagem recebe um NACK e volta para a fila.", "O flow só decide isto: se confirma ou não cada mensagem."]),
    (5, 6, "O broker conta", ["Um NACK conta como uma tentativa de entrega sem sucesso. O limite é configurado na fila.", "No desenho são três tentativas, para caber. No Anypoint MQ o padrão é 10."]),
    (7, 8, "O desvio abre", ["Esgotadas as tentativas, quem move a mensagem é o broker.", "A aplicação Mule não escreve na DLQ."]),
    (9, 9, "Guardada, fora do caminho", ["A mensagem saiu do caminho e continua guardada na DLQ. Quem cuida dela analisa e reprocessa."]),
]

page("wiki.html", "Dead Letter Channel no Mule (protótipo)", "", f"""
<header class="top"><b>brunosouzas</b><span>Blog</span><span>Wiki</span><span>Projetos</span></header>
<main><div class="col"><h1>Dead Letter Channel no Mule: tirar da fila a nota que não sai</h1>
<p>O consumidor de nota fiscal lê o evento de pedido criado de uma fila do Anypoint MQ e, com o serviço de impostos fora do ar, não consegue processar a mensagem. Ela não pode sumir nem voltar para a fila para sempre.</p>
<p>O padrão Dead Letter Channel tira a mensagem do caminho e a guarda. No Mule 4, quem faz isso é a dead letter queue (DLQ) do Anypoint MQ, configurada na fila.</p>
<h2>O caminho da mensagem</h2></div>
{walk(s.deadletter("claro"), PARTS)}
<div class="col"><h2>No Mule</h2>
<p>No Anypoint MQ, uma DLQ é uma fila comum que só recebe mensagens não entregues. Ela é atribuída na configuração da fila de origem, e quem move a mensagem é o broker.</p>
<p>O Subscriber do conector usa por padrão o modo de confirmação <code>AUTO</code>: só faz o ACK, que remove a mensagem da fila, se o flow terminar sem erro.</p>
<p style="margin-bottom:30vh">Aqui o artigo segue como texto comum.</p></div></main>""")

items = "".join(f'<li class="item"><div class="q"><button type="button">{q}</button><code>{n}</code><p>{p}</p></div><figure>{f("escuro")}</figure></li>' for q, n, p, f in s.CARDS)

page("tenavu.html", "tenavu (protótipo)", ":root{--accent:#0B6E75}", f"""
<header class="top"><b>tenavu</b><span>Conectores</span><span>Exemplos</span><span>GitHub</span></header>
<main><div class="col"><h1>O sistema de baixo falhou. E agora, o que o seu cliente vê?</h1>
<p class="lead">Conectores abertos de erro, log e auditoria para Mule 4. Veja o que acontece com um timeout.</p></div>
{pinned(s.timeout("escuro"), "familia")}
<div class="col" id="familia"><h2>Um conector para cada pergunta</h2><p class="lead">Eles funcionam sozinhos e seguem o mesmo contrato.</p></div>
<ul class="index" data-index>{items}</ul>
<div class="col"><h2>Comece pelo exemplo</h2><p style="margin-bottom:30vh">Uma aplicação Mule 4 completa, com pagamentos fictícios, que roda sem licença Enterprise.</p></div></main>""")
