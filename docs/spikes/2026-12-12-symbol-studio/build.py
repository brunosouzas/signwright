"""Exploration (DIV-2): the symbol studio's board. Nothing here ships.
Run: python3 -I build.py   (writes studio-board.html beside it)"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
T = {
    "light": dict(bg="#F6F3EC", ink="#121212", muted="#5C5852", body="#FFFFFF", tenavu="#0B6E75", stackledger="#3B5BDB", now="#E04E17"),
    "dark": dict(bg="#121110", ink="#F1EEE8", muted="#ADA79D", body="#1D1C1A", tenavu="#55C2C9", stackledger="#7D8CFF", now="#FF7A45"),
}
BR = ("brunosouzas", "tenavu", "stackledger")


def path(d, c, w, join="round", cap="round"):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="{join}"/>'


def moon(c):
    return f'<circle cx="27.5" cy="9" r="2.8" fill="{c}"/>'


def letters(b, c):
    if b == "brunosouzas":
        return f'<rect x="5" y="3" width="5.5" height="26" rx="2.75" fill="{c}"/><circle cx="17.5" cy="20.5" r="7.3" fill="none" stroke="{c}" stroke-width="4.6"/>'
    if b == "tenavu":
        return path("M11.5 5.75 V21.5 Q11.5 27.35 17.4 27.35 H18.6", c, 5.5) + path("M7.5 13.2 H18", c, 4.6)
    return path("M19.2 15.4 C18 13.9 16.1 13.2 13.9 13.2 C10.8 13.2 8.6 14.7 8.6 16.9 C8.6 19.2 10.8 19.9 14 20.5 C17.4 21.2 19.6 21.9 19.6 24.2 C19.6 26.4 17.3 27.8 14.1 27.8 C11.6 27.8 9.5 27 8.2 25.4", c, 4.6)


SIGN = {"log": ("M24.9 22.8 H30.1 M24.9 28.6 H28.3", 2.6), "errors": ("M27.5 21.8 L30.4 28.8 H24.6 Z", 2.2),
        "audit": ("M24.9 25.6 L27 27.7 L30.1 23", 2.6), "contract": ("M24.9 21.4 H28 L30.1 23.5 V28.9 H24.9 Z", 2)}


def now(b, t, sign=None):
    k = T[t]; c = k["ink"] if b == "brunosouzas" else k[b]
    return letters(b, c) + moon(k["now"]) + (path(*[SIGN[sign][0], k["now"], SIGN[sign][1]]) if sign else "")


def a(b, t, sign=None):
    """Ink letter; the moon carries the product's colour, and the parent's is ink."""
    k = T[t]; m = k["ink"] if b == "brunosouzas" else k[b]
    return letters(b, k["ink"]) + moon(m) + (path(SIGN[sign][0], k["ink"], SIGN[sign][1]) if sign else "")


def pad(x, y, c, r=2.9):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{c}" stroke-width="2.6"/>'


def b(b_, t, sign=None):
    """One trace with 45 degree bends that ends in a pad; the pad carries the product's colour."""
    k = T[t]; i = k["ink"]; m = i if b_ == "brunosouzas" else k[b_]
    w = 4.2
    if b_ == "brunosouzas":
        s = path("M7.5 5 V27 H17.5 L22.5 22 V18.5 L17.5 13.5 H7.5", i, w) + pad(26.2, 8, m)
        s = path("M7.5 4.5 V27 H17 L22.5 21.5 V19 L17 13.5 H11.5", i, w) + pad(26.2, 7.2, m)
    elif b_ == "tenavu":
        s = path("M11.5 4.5 V22 L16.5 27 H19", i, w) + path("M6 13.5 H19", i, w) + pad(26.2, 7.2, m)
    else:
        s = path("M21 13.5 H12 L8 17.2 L11.3 20.3 H17.7 L21 23.4 L17 27 H8", i, w) + pad(26.2, 7.2, m)
    return s + (path(SIGN[sign][0], i, SIGN[sign][1]) if sign else "")


def c(b_, t, sign=None):
    """The mark is a board part: body in ink (parent) or in the product's colour, the letter cut out, the moon is pin 1."""
    k = T[t]; f = k["ink"] if b_ == "brunosouzas" else k[b_]; p = k["bg"]
    if b_ == "brunosouzas":  # chip
        pins = "".join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="1" fill="{f}"/>' for v in (9, 14.9, 20.8)
                       for x, y, w, h in ((v, 1, 2.2, 30), (1, v, 30, 2.2)))
        body = pins + f'<rect x="4" y="4" width="24" height="24" rx="4" fill="{f}"/>'
    elif b_ == "tenavu":  # network port: the latch notch below
        body = f'<path d="M6 3 H26 Q29 3 29 6 V21 Q29 23.5 26.5 23.5 H23 V26.5 Q23 29.5 20 29.5 H12 Q9 29.5 9 26.5 V23.5 H5.5 Q3 23.5 3 21 V6 Q3 3 6 3 Z" fill="{f}"/>'
    else:  # memory stick: side notches and the key below
        body = f'<path d="M5 3 H27 Q29.5 3 29.5 5.5 V11 A2.6 2.6 0 0 0 29.5 16.2 V26.5 Q29.5 29 27 29 H18.6 V26 H13.4 V29 H5 Q2.5 29 2.5 26.5 V16.2 A2.6 2.6 0 0 0 2.5 11 V5.5 Q2.5 3 5 3 Z" fill="{f}"/>'
    if sign:  # the sign takes the letter's place: the port is already tenavu's
        inner = f'<g transform="translate({16 - 27.5 * 2.1} {14 - 25.4 * 2.1}) scale(2.1)">' + path(SIGN[sign][0], p, SIGN[sign][1] * .72) + "</g>"
    else:
        dy = {"brunosouzas": 0, "tenavu": -2.2, "stackledger": -3.6}[b_]
        inner = f'<g transform="translate({16 - 15.2 * .62 + (1 if b_ != "brunosouzas" else 0)} {16 - 16 * .62 + dy}) scale(.62)">' + letters(b_, p) + (moon(p) if b_ == "brunosouzas" else "") + "</g>"
    return body + inner


def svg(inner, size, extra=""):
    return f'<svg viewBox="0 0 32 32" width="{size}" height="{size}" {extra}>{inner}</svg>'


def tile(fn, br, t, size=112, sign=None, circle=False):
    k = T[t]; pd = round(size * .16)
    return f'<span class="tile" style="background:{k["bg"]};padding:{pd}px;border-radius:{"50%" if circle else "14px"}">{svg(fn(br, t, sign), size - 2 * pd)}</span>'


def block(fn, title, lead, why, cost):
    big = "".join(f'<figure>{tile(fn, x, "light", 132)}{tile(fn, x, "dark", 132)}<figcaption>{x}</figcaption></figure>' for x in BR)
    small = "".join(f'<span class="tab" style="background:{T[t]["bg"]};color:{T[t]["ink"]}">{svg(fn(x, t), 16)}<i>{x}</i></span>' for t in T for x in BR)
    crop = "".join(tile(fn, x, "light", 56, circle=True) for x in BR) + "".join(tile(fn, x, "light", 32) for x in BR)
    signs = "".join(f'<figure>{tile(fn, "tenavu", "light", 84, s)}<figcaption>{s}</figcaption></figure>' for s in SIGN)
    k = T["light"]; d = T["dark"]
    head = "".join(f'<div class="site" style="background:{q["bg"]};color:{q["ink"]}">{svg(fn("brunosouzas", t), 26)}<b>brunosouzas</b><span style="color:{q["muted"]}">Blog</span><span style="color:{q["muted"]}">Wiki</span><span style="color:{q["muted"]}">Projetos</span></div>' for t, q in T.items())
    return f'''<section><h2>{title}</h2><p class="lead">{lead}</p>
<div class="row">{big}</div><h3>No topo do site</h3>{head}
<h3>Na aba do navegador (16 px)</h3><div class="row tight">{small}</div>
<div class="cols"><div><h3>Corte redondo e 32 px</h3><div class="row tight">{crop}</div></div>
<div><h3>Produtos do tenavu</h3><div class="row tight">{signs}</div></div></div>
{f'<p><b>A favor:</b> {why}</p><p><b>Contra:</b> {cost}</p>' if why else ''}</section>'''


# --- the cast, as quick sketches -------------------------------------------------
I, W, N = "#121212", "#FFFFFF", "#D7D1C5"


def eyes(x, y, w=44, h=24):
    return f'<rect x="{x - w / 2}" y="{y - h / 2}" width="{w}" height="{h}" rx="9" fill="{I}"/><rect x="{x - 10}" y="{y - 6}" width="5" height="12" rx="2.5" fill="{W}"/><rect x="{x + 5}" y="{y - 6}" width="5" height="12" rx="2.5" fill="{W}"/>'


def legs(x, y, s=16):
    return "".join(f'<path d="M{x + q * s} {y} V{y + 20} h{q * 7}" fill="none" stroke="{I}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' for q in (-1, 1))


def out(d, f=W):
    return f'<path d="{d}" fill="{f}" stroke="{I}" stroke-width="5" stroke-linejoin="round"/>'


def rr(x, y, w, h, r=9, f=W, s=5):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" stroke="{I}" stroke-width="{s}"/>'


def fig(inner, name, role, w=150):
    return f'<figure class="who"><svg viewBox="0 0 {w} 150" width="{w}" height="150">{inner}</svg><figcaption><b>{name}</b><br>{role}</figcaption></figure>'


chip = "".join(f'<path d="M{x} 28 V40 M{x} 104 V116" stroke="{I}" stroke-width="5" stroke-linecap="round"/>' for x in (52, 75, 98)) + "".join(f'<path d="M26 {y} H38 M112 {y} H124" stroke="{I}" stroke-width="5" stroke-linecap="round"/>' for y in (55, 88)) + legs(75, 106) + rr(38, 34, 74, 74) + f'<circle cx="49" cy="45" r="3.5" fill="{I}"/>' + eyes(75, 70)
stick = legs(75, 100, 24) + out("M20 50 H130 V66 a7 7 0 0 0 0 14 V102 H84 V94 H70 V102 H20 V80 a7 7 0 0 0 0 -14 Z") + eyes(47, 72, 38, 22) + "".join(rr(x, 61, 13, 20, 3, N if x > 90 else W, 3) for x in (74, 92, 110))
port = legs(75, 106) + rr(38, 34, 74, 74) + out("M50 48 H100 V84 H90 V94 H60 V84 H50 Z", N) + eyes(75, 68, 42, 22)
batt = legs(75, 108) + rr(28, 62, 94, 18, 4, N) + f'<circle cx="75" cy="71" r="38" fill="{W}" stroke="{I}" stroke-width="5"/><circle cx="75" cy="71" r="30" fill="none" stroke="{I}" stroke-width="2"/>' + eyes(75, 66, 40, 22) + f'<path d="M75 92 V84 M75 92 L82 95" stroke="{I}" stroke-width="3.5" stroke-linecap="round"/>'
plug = legs(62, 100) + rr(28, 44, 66, 58) + rr(94, 54, 30, 38, 3) + f'<rect x="103" y="61" width="9" height="8" fill="{I}"/><rect x="103" y="77" width="9" height="8" fill="{I}"/><path d="M28 73 H6" stroke="{I}" stroke-width="7"/>' + eyes(61, 70, 40, 22)

meter = legs(75, 116) + rr(44, 22, 62, 96) + eyes(75, 44, 46, 24) + f'<circle cx="75" cy="86" r="17" fill="{N}" stroke="{I}" stroke-width="4"/><path d="M75 86 L84 76" stroke="{I}" stroke-width="4" stroke-linecap="round"/><path d="M44 100 C20 104 22 70 30 56 M106 100 C130 104 128 70 120 56" fill="none" stroke="{I}" stroke-width="4"/><path d="M30 56 L34 34 M120 56 L116 34" stroke="{I}" stroke-width="7" stroke-linecap="round"/>'
loupe = legs(68, 108, 12) + f'<path d="M96 88 L122 114" stroke="{I}" stroke-width="10" stroke-linecap="round"/><circle cx="70" cy="66" r="40" fill="{W}" stroke="{I}" stroke-width="5"/>' + eyes(70, 64, 46, 26)
driver = legs(75, 108, 10) + out("M60 18 H90 V70 H60 Z") + out("M54 70 H96 V108 H54 Z", N) + f'<path d="M69 30 V60 M81 30 V60" stroke="{I}" stroke-width="3"/>' + eyes(75, 88, 36, 20)


def tiny(x, y, hat="", hold=""):
    return f'<g transform="translate({x} {y})">{hold}<path d="M-6 34 V48 M6 34 V48" stroke="{I}" stroke-width="5" stroke-linecap="round"/><path d="M-9 36 V20 Q-9 11 0 11 Q9 11 9 20 V36 Z" fill="{W}" stroke="{I}" stroke-width="4"/><circle cx="0" cy="3" r="8" fill="{W}" stroke="{I}" stroke-width="4"/>{hat}</g>'


helmet = f'<path d="M-11 2 Q-10 -9 0 -9 Q10 -9 11 2 Z" fill="{I}"/>'
board = f'<path d="M10 128 H310" stroke="{I}" stroke-width="5" stroke-linecap="round"/>'
people = f'<svg viewBox="0 0 320 150" width="420" height="197">{board}<g transform="translate(96 4) scale(1.05)">{"".join(f"<path d=\'M{x} 30 V118\' stroke=\'{I}\' stroke-width=\'5\' stroke-linecap=\'round\'/>" for x in (30, 50, 70, 90))}{rr(16, 40, 90, 68)}<circle cx="29" cy="53" r="3.5" fill="{I}"/></g>' \
    + tiny(50, 78, helmet, f'<path d="M9 22 L30 10" stroke="{I}" stroke-width="5" stroke-linecap="round"/><circle cx="33" cy="8" r="5" fill="{W}" stroke="{I}" stroke-width="3"/>') \
    + tiny(246, 78, "", rr(8, 14, 26, 18, 4, W, 3.5) + f'<path d="M14 21 H26 M14 26 H21" stroke="{I}" stroke-width="2.5"/>') + tiny(286, 78, f'<path d="M-8 0 Q-14 -10 0 -9 Q14 -10 8 0" fill="{I}"/>') + "</svg>"

CAST = f'''<section><h2>Personagens: três famílias para conversar</h2>
<p class="lead">Rascunhos rápidos, só para comparar a ideia. Nada disso entra na versão do design system.</p>
<h3>1. A peça ganha rosto</h3><p>O personagem é a própria peça da placa, com a mesma silhueta. Quem aprende a peça na imagem já conhece o personagem no vídeo.</p>
<div class="row">{fig(chip, "Chip", "a aplicação; o anfitrião")}{fig(stick, "Pente", "a fila, que guarda")}{fig(port, "Porta de rede", "o sistema de fora")}{fig(batt, "Bateria", "o tempo e a espera")}{fig(plug, "Conector", "quem chama")}</div>
<h3>2. As ferramentas da bancada</h3><p>Quem conserta e mede a placa. Representam o trabalho (testar, investigar, ajustar), não o sistema.</p>
<div class="row">{fig(meter, "Multímetro", "testa e mede")}{fig(loupe, "Lupa", "investiga a falha")}{fig(driver, "Chave", "ajusta e configura")}</div>
<h3>3. Gente miúda na placa</h3><p>A placa é uma cidade, e pessoas pequenas, sem rosto e sem cor de pele, trabalham nela.</p>
<div class="row">{people}</div></section>'''

F = "../../../fonts/"
CSS = f'''@font-face{{font-family:S;src:url({F}SourceSans3-Regular.ttf)}}@font-face{{font-family:S;font-weight:700;src:url({F}SourceSans3-Bold.ttf)}}
*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#121212;font:17px/1.55 S,sans-serif}}main{{max-width:1080px;margin:0 auto;padding:40px 24px 80px}}
h1{{font-size:38px;line-height:1.15;margin:14px 0 8px}}h2{{font-size:26px;margin:0 0 6px}}h3{{font-size:16px;margin:26px 0 8px}}p{{max-width:68ch;margin:8px 0}}
section{{border-top:2px solid #121212;margin-top:52px;padding-top:26px}}.tag{{border:2px solid #121212;border-radius:6px;padding:3px 10px;font-weight:700;font-size:14px}}
.row{{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-end}}.tight{{gap:10px;align-items:center}}figure{{margin:0}}figcaption{{font-size:14px;margin-top:6px;color:#5C5852}}
.tile{{display:inline-block;line-height:0;margin-right:8px;border:1px solid #D7D1C5}}.tab{{display:inline-flex;gap:8px;align-items:center;padding:7px 14px;border-radius:9px;border:1px solid #D7D1C5;font-size:13px}}.tab i{{font-style:normal}}
.site{{display:flex;gap:20px;align-items:center;padding:14px 20px;border:1px solid #D7D1C5;border-radius:10px;margin-bottom:8px}}.site b{{margin:0 auto 0 -10px;font-size:18px}}
.cols{{display:flex;flex-wrap:wrap;gap:40px}}.who{{width:170px}}.who figcaption{{color:#121212;line-height:1.35}}'''
html = f'''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Estúdio dos símbolos</title><style>{CSS}</style><main>
<span class="tag">Exploração: nada daqui é publicado</span><h1>Estúdio dos símbolos</h1>
<p>No ADR 0017, laranja passou a dizer uma coisa só: bloqueado. As marcas e o elenco são o único lugar onde ele ainda é enfeite. Este estúdio fecha isso.</p>
{block(now, "Hoje", "A lua e os sinais são laranja. No tenavu, até o ✓ de audit usa a cor de bloqueado.", "", "")}
{block(a, "A. A lua diz de quem é", "O desenho fica. A letra vira tinta, e a lua leva a cor do produto. A marca-mãe é só tinta.", "ninguém precisa reaprender a marca, e a regra cabe em uma frase: lua colorida é produto, lua preta é brunosouzas.", "é a mudança mais discreta; a cor do produto fica pequena na aba do navegador.")}
{block(b, "B. A letra é uma trilha", "Um traço só, com dobras de 45 graus, como a trilha da placa. A lua vira o ponto de solda.", "liga a marca à placa sem desenhar uma placa.", "a letra fica mais dura e mais genérica, e o b perde o redondo que você já usa.")}
{block(c, "C. A marca é uma peça", "brunosouzas é o chip, tenavu é a porta de rede, stackledger é o pente de memória. A letra é recortada, e a lua é o ponto do pino 1.", "cada marca tem silhueta própria e combina com a placa, as imagens e os personagens.", "troca a marca que já está no ar, e os pinos quase somem a 16 px.")}
{CAST}</main></html>'''
open(os.path.join(HERE, "studio-board.html"), "w").write(html)
