"""Exploration (DIV-2): round 2 of the symbol studio. Nothing here ships.
Run: python3 -I build2.py   (writes studio-board-r2.html beside it)"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location("r1", os.path.join(HERE, "build.py")); r = importlib.util.module_from_spec(sp); sp.loader.exec_module(r)
T, SIGN, I, W, N = r.T, r.SIGN, r.I, r.W, r.N
BLUE = ("#0019A8", "#5B7BFF")


def s_path(c): return r.letters("stackledger", c)


def dots(c, rad=1.35):
    return "".join(f'<circle cx="{x}" cy="{y}" r="{rad}" fill="{c}"/>' for x, y in ((19.2, 15.4), (14, 20.5), (8.2, 25.4)))


def col(brand, t, own=None):
    if brand == "brunosouzas": return T[t]["ink"]
    if own: return own[0 if t == "light" else 1]
    return T[t][brand] if brand == "tenavu" else BLUE[0 if t == "light" else 1]


def sig(brand, t, sign=None, own=None, stations=False):
    k = T[t]["ink"]
    x = r.letters(brand, k) + r.moon(col(brand, t, own))
    return x + (dots(T[t]["bg"]) if stations and brand == "stackledger" else "")


def slits(xs, y, h, c, w=1.15):
    return "".join(f'<rect x="{x - w / 2}" y="{y}" width="{w}" height="{h}" fill="{c}"/>' for x in xs)


def part(brand, t, sign=None, own=None, stations=False, paper=None):
    f = col(brand, t, own); p = paper or T[t]["bg"]
    if brand == "brunosouzas": return r.c(brand, t)
    if brand == "tenavu":
        body = f'<path d="M5.5 2 H26.5 Q29.5 2 29.5 5 V21.5 Q29.5 24 27 24 H23.5 V27 Q23.5 30 20.5 30 H11.5 Q8.5 30 8.5 27 V24 H5 Q2.5 24 2.5 21.5 V5 Q2.5 2 5.5 2 Z" fill="{f}"/>' + slits((8, 11.2, 14.4, 17.6, 20.8, 24), 2, 3.6, p)
        if sign:
            s = 2.0
            return body + f'<g transform="translate({16 - 27.5 * s} {15.6 - 25.3 * s}) scale({s})">' + r.path(SIGN[sign][0], p, SIGN[sign][1] * .72) + "</g>"
        s = .62
        return body + f'<g transform="translate({16 - 13 * s} {17 - 16.5 * s}) scale({s})">' + r.letters("tenavu", p) + "</g>"
    body = f'<path d="M4 4.5 H28 Q30.5 4.5 30.5 7 V12 A2.4 2.4 0 0 0 30.5 16.8 V27.5 H19 V24.8 H15.4 V27.5 H1.5 V16.8 A2.4 2.4 0 0 0 1.5 12 V7 Q1.5 4.5 4 4.5 Z" fill="{f}"/>' + slits((4.6, 7.6, 10.6, 22.2, 25.2, 28), 24, 3.6, p)
    s = .78
    return body + f'<g transform="translate({16 - 13.9 * s} {14 - 20.5 * s}) scale({s})">' + s_path(p) + (dots(f, 1.45) if stations else "") + "</g>"


def tile(inner, t, size=120, circle=False, pad=.14):
    pd = round(size * pad)
    return f'<span class="tile" style="background:{T[t]["bg"]};padding:{pd}px;border-radius:{"50%" if circle else "14px"}">{r.svg(inner, size - 2 * pd)}</span>'


BR = r.BR
pair = "".join(f'<figure>{tile(sig(b, "light"), "light")}{tile(part(b, "light"), "light")}<br>{tile(sig(b, "dark"), "dark")}{tile(part(b, "dark"), "dark")}<figcaption>{b}</figcaption></figure>' for b in BR)
top = "".join(f'<div class="site" style="background:{q["bg"]};color:{q["ink"]}">{r.svg(sig("brunosouzas", t), 26)}<b>brunosouzas</b><span style="color:{q["muted"]}">Blog</span><span style="color:{q["muted"]}">Wiki</span><span style="color:{q["muted"]}">Projetos</span></div>' for t, q in T.items())
tabs = "".join(f'<span class="tab" style="background:{T[t]["bg"]};color:{T[t]["ink"]}">{r.svg(sig(b, t), 16)}<i>{b}</i></span>' for t in T for b in BR)
av = "".join(tile(part(b, "light"), "light", 72, True, .2) for b in BR) + "".join(tile(part(b, "dark"), "dark", 72, True, .2) for b in BR)
pal = "".join(f'<li>{r.svg(part("tenavu", "light", s, paper="#FFFFFF"), z)}<span><b>tenavu {s}</b></span></li>' for s, z in (("log", 40), ("errors", 40), ("audit", 40), ("contract", 40)))
mini = "".join(f'<li>{r.svg(part("tenavu", "light", s, paper="#FFFFFF"), 24)}<span>{s}</span></li>' for s in SIGN)
signs = tile(part("tenavu", "light"), "light", 104) + "".join(tile(part("tenavu", "light", s), "light", 104) for s in SIGN)

OPT = (("Hoje", ("#3B5BDB", "#7D8CFF"), "Índigo, comum em produto de software.", "separa bem"),
       ("Azul do metrô de Londres", BLUE, "É o azul da barra com o nome das estações e da linha Piccadilly.", "separa melhor que todas"),
       ("Magenta da linha Metropolitan", ("#9B0056", "#F07DB8"), "O primeiro metrô do mundo, de onde vem a palavra.", "parece o vermelho de falha"),
       ("Roxo da linha 7 de Nova York", ("#9A38A1", "#D98AE0"), "Uma das linhas mais conhecidas da cidade.", "com daltonismo, parece o tenavu"))


def line(c, bg):
    return f'<svg viewBox="0 0 250 46" width="250" height="46"><path d="M10 32 H90 L108 14 H240" fill="none" stroke="{c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="6.5" fill="{bg}" stroke="{T["light"]["ink"]}" stroke-width="3"/>' for x, y in ((36, 32), (74, 32), (136, 14), (186, 14))) + "</svg>"


def chip_(txt, c): return f'<span class="pill" style="background:{c}">{txt}</span>'


opts = "".join(f'<figure class="opt">{tile(sig("stackledger", "light", own=o), "light", 92)}{tile(part("stackledger", "light", own=o), "light", 92)}{tile(part("stackledger", "dark", own=o), "dark", 92)}<div>{line(o[0], "#fff")}</div><div class="mix">{chip_("stackledger", o[0])}{chip_("tenavu", "#0B6E75")}{chip_("falha", "#B3261E")}{chip_("bloqueado", "#A34A00")}{chip_("bem", "#2B7A4B")}</div><figcaption><b>{n}</b> <code>{o[0]}</code><br>{d}<br>Medida: {m}.</figcaption></figure>' for n, o, d, m in OPT)
st = "".join(tile(f("stackledger", t, stations=q), t, 150) for q in (False, True) for f, t in ((sig, "light"), (part, "light"), (part, "dark")))

# --- characters: round 1's visor against eyes only; the board's contract kept


def bare(x, y, shut=False, g=11):
    if shut: return "".join(f'<path d="M{x + q * g - 6} {y} q6 6 12 0" fill="none" stroke="{I}" stroke-width="4" stroke-linecap="round"/>' for q in (-1, 1))
    return "".join(f'<rect x="{x + q * g - 3.5}" y="{y - 8}" width="7" height="16" rx="3.5" fill="{I}"/>' for q in (-1, 1))


rr, out, legs, eyes = r.rr, r.out, r.legs, r.eyes
pins = "".join(f'<path d="M{x} 26 V38 M{x} 104 V114" stroke="{I}" stroke-width="5" stroke-linecap="round"/>' for x in (52, 75, 98)) + "".join(f'<path d="M26 {y} H38 M112 {y} H124" stroke="{I}" stroke-width="5" stroke-linecap="round"/>' for y in (52, 71, 90))
chip = lambda e: legs(75, 108, 14) + pins + rr(38, 34, 74, 74) + f'<circle cx="50" cy="46" r="3.5" fill="{I}"/>' + e
def stick(e, full=2, latch=False):
    o = (rr(6, 46, 11, 62, 4, N, 4) + rr(143, 46, 11, 62, 4, N, 4)) if latch else ""
    return legs(80, 100, 24) + out("M20 46 H140 V62 a7 7 0 0 0 0 14 V102 H92 V94 H78 V102 H20 V76 a7 7 0 0 0 0 -14 Z") + "".join(rr(x, 58, 14, 22, 3, N if n >= 3 - full else W, 3) for n, x in enumerate((80, 99, 118))) + f'<path d="M30 102 V95 M40 102 V95 M50 102 V95 M60 102 V95 M104 102 V95 M114 102 V95 M124 102 V95" stroke="{I}" stroke-width="3"/>' + o + e
port = lambda e: legs(75, 108) + '<path d="M112 71 H150" stroke="#121212" stroke-width="9"/>' + rr(38, 34, 74, 74) + out("M48 46 H102 V82 H91 V94 H59 V82 H48 Z", N) + f'<path d="M58 46 V53 M66 46 V53 M75 46 V53 M84 46 V53 M92 46 V53" stroke="{I}" stroke-width="3"/>' + e
plug = lambda e: legs(62, 100) + f'<path d="M28 73 H0" stroke="{I}" stroke-width="9"/>' + rr(28, 44, 66, 58) + rr(94, 54, 30, 38, 3) + f'<rect x="103" y="61" width="9" height="8" fill="{I}"/><rect x="103" y="77" width="9" height="8" fill="{I}"/>' + e
F = [("Pente da fila", "guarda e entrega", lambda v: stick(eyes(50, 70, 42, 24) if v else bare(50, 68)), 160),
     ("Pente com travas", "a fila das que falharam", lambda v: stick(eyes(50, 70, 42, 24) if v else bare(50, 68, True), 3, True), 160),
     ("Chip", "a aplicação", lambda v: chip(eyes(75, 70) if v else bare(75, 68)), 150),
     ("Porta de rede", "o sistema de fora", lambda v: port(eyes(75, 68, 42, 22) if v else bare(75, 69)), 150),
     ("Conector", "quem chama", lambda v: plug(eyes(61, 70, 40, 22) if v else bare(61, 70)), 150)]
fam = lambda v: "".join(r.fig(f(v), n, d, w) for n, d, f, w in F)
sil = "".join(f'<svg viewBox="0 20 {w} 110" height="48" style="filter:brightness(0);margin-right:26px">{f(False)}</svg>' for n, d, f, w in F)

CSS = r.CSS + '''
.opt{width:500px;border:1px solid #D7D1C5;border-radius:14px;padding:18px}.opt figcaption{color:#121212;font-size:15px}.mix{display:flex;gap:6px;margin:6px 0 12px;flex-wrap:wrap}.pill{color:#fff;font-weight:700;font-size:14px;padding:3px 10px;border-radius:6px}
ul.pal{list-style:none;margin:0;padding:12px;border:1px solid #D7D1C5;border-radius:12px;width:260px}ul.pal li{display:flex;gap:12px;align-items:center;padding:6px 4px;font-size:15px}code{font-size:13px}table{border-collapse:collapse;margin-top:10px}td,th{border-bottom:1px solid #D7D1C5;text-align:left;padding:7px 22px 7px 0}'''
html = f'''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Estúdio dos símbolos, rodada 2</title><style>{CSS}</style><main>
<span class="tag">Exploração: nada daqui é publicado</span><h1>Símbolos, rodada 2</h1><p>Você escolheu a A e a C. Aqui elas viram um sistema: a mesma marca em duas formas, cada uma com o seu lugar.</p>
<section><h2>1. Duas formas, uma marca</h2><div class="row">{pair}</div>
<table><tr><th>Forma</th><th>Onde</th></tr><tr><td><b>Assinatura</b> (letra e lua)</td><td>ao lado do nome, topo do site, aba do navegador, assinatura das imagens, tudo até 24 px</td></tr><tr><td><b>Peça</b> (chip, porta, pente)</td><td>sozinha e de 24 px para cima: avatar, ícone de conector, imagem de compartilhamento, página do produto</td></tr></table>
<h3>Assinatura: topo do site e aba</h3>{top}<div class="row tight">{tabs}</div><h3>Peça: avatar redondo</h3><div class="row tight">{av}</div></section>
<section><h2>2. Conectores do tenavu</h2><p class="lead">A porta diz que é tenavu; o que está dentro diz qual conector é. A porta com o t é a marca da família.</p><div class="row tight">{signs}</div>
<div class="cols"><div><h3>Em uma lista, a 40 px</h3><ul class="pal">{pal}</ul></div><div><h3>A 24 px</h3><ul class="pal">{mini}</ul></div></div></section>
<section><h2>3. A cor do stackledger</h2><p class="lead">A cor de hoje e três cores de metrô, cada uma ao lado das cores com que não pode se confundir.</p><div class="row">{opts}</div>
<h3>E se o s fosse uma linha com estações?</h3><p>A cor sozinha não diz metrô; linha com paradas diz. À esquerda o s liso, à direita o s com três estações.</p><div class="row tight">{st}</div></section>
<section><h2>4. Personagens: com visor ou só os olhos</h2><p class="lead">A família é a das peças. A dúvida é o rosto. O visor lembra robôs que já existem e vira uma tela na peça; só com os olhos, a peça continua sendo a peça.</p>
<h3>Com visor (rodada 1)</h3><div class="row">{fam(True)}</div><h3>Só os olhos</h3><div class="row">{fam(False)}</div><h3>Só a silhueta, a 48 px</h3><div>{sil}</div></section></main></html>'''
open(os.path.join(HERE, "studio-board-r2.html"), "w").write(html)
