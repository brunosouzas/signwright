"""Exploration (DIV-2): round 3 of the symbol studio, what the outside reviews asked for. Nothing here ships.
Run: python3 -I build3.py   (writes studio-board-r3.html beside it)"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location("r2", os.path.join(HERE, "build2.py")); q = importlib.util.module_from_spec(sp); sp.loader.exec_module(q)
r, T = q.r, q.T
LOG = {"duas linhas (antes)": ("M24.9 22.8 H30.1 M24.9 28.6 H28.3", 2.6 * .72),
       "três linhas": ("M24.6 21.9 H30.4 M24.6 25.3 H30.4 M24.6 28.7 H27.6", 1.7),
       "ponto e linha": ("M24.6 21.9 H24.7 M27.7 21.9 H30.6 M24.6 25.3 H24.7 M27.7 25.3 H30.6 M24.6 28.7 H24.7 M27.7 28.7 H29.2", 1.7)}
PLUG = "M5.5 2 H26.5 Q29.5 2 29.5 5 V21.5 Q29.5 24 27 24 H23.5 V27 Q23.5 30 20.5 30 H11.5 Q8.5 30 8.5 27 V24 H5 Q2.5 24 2.5 21.5 V5 Q2.5 2 5.5 2 Z"


def mark(b, c, s, x, y, moon=True):
    """Letter and moon, cut out, with the box of both centred on x, y."""
    cx, cy = {"tenavu": (17.8, 16.6), "stackledger": (18.1, 18.2)}[b]
    return f'<g transform="translate({x - cx * s} {y - cy * s}) scale({s})">' + r.letters(b, c) + (r.moon(c) if moon else "") + "</g>"


def sign(d, w, p, s=2.0, y=15.6):
    return f'<g transform="translate({16 - 27.5 * s} {y - 25.3 * s}) scale({s})">' + r.path(d, p, w) + "</g>"


def plug(t, inner, paper=None):
    p = paper or T[t]["bg"]
    return f'<path d="{PLUG}" fill="{T[t]["tenavu"]}"/>' + q.slits((8, 11.2, 14.4, 17.6, 20.8, 24), 2, 3.6, p) + inner(p)


def jack(t, inner, paper=None):
    """The port seen from the front: the frame is solid, the hole is cut, the letter is in the hole."""
    f = T[t]["tenavu"]; p = paper or T[t]["bg"]
    return (f'<rect x="1" y="1" width="30" height="30" rx="4.5" fill="{f}"/><path d="M4.5 4.5 H27.5 V23.5 H22.5 V28 H9.5 V23.5 H4.5 Z" fill="{p}" stroke="{p}" stroke-linejoin="round"/>'
            + q.slits((8, 12, 16, 20, 24), 4, 2.6, f) + inner(f))


def stick(t, h, inner, paper=None, chips=False):
    f = q.BLUE[0 if t == "light" else 1]; p = paper or T[t]["bg"]
    a, b = 16 - h / 2, 16 + h / 2; m = a + h * .42
    s = (f'<path d="M2.5 {a} H29.5 Q31.5 {a} 31.5 {a + 2} V{m - 2} A2 2 0 0 0 31.5 {m + 2} V{b} H20.5 V{b - 2.4} H17.4 V{b} H.5 V{m + 2} A2 2 0 0 0 .5 {m - 2} V{a + 2} Q.5 {a} 2.5 {a} Z" fill="{f}"/>'
         + q.slits((3.6, 6.6, 9.6, 12.6, 23.4, 26.4, 29), b - 2.8, 3, p))
    if chips: s += "".join(f'<rect x="{x}" y="{a + 3}" width="5" height="{h - 8.6}" rx="1" fill="{p}"/>' for x in (16.6, 23.2))
    return s + inner(p, a, b)


tn = {"antes": lambda t, p=None: q.part("tenavu", t, paper=p),
      "com a lua": lambda t, p=None: plug(t, lambda c: mark("tenavu", c, .65, 16, 16.8), p),
      "porta vista de frente": lambda t, p=None: jack(t, lambda c: mark("tenavu", c, .58, 16, 17.6), p)}
st = {"antes": lambda t, p=None: q.part("stackledger", t, paper=p),
      "comprido, com a lua": lambda t, p=None: stick(t, 20, lambda c, a, b: mark("stackledger", c, .58, 16, a + 8.6), p),
      "bem comprido, com a lua": lambda t, p=None: stick(t, 17, lambda c, a, b: mark("stackledger", c, .47, 16, a + 7.1), p),
      "comprido, com os chips": lambda t, p=None: stick(t, 18, lambda c, a, b: mark("stackledger", c, .5, 8.6, a + 7.6), p, True)}


def show(d, z=(104, 104)):
    return '<div class="row">' + "".join(f'<figure class="v">{q.tile(f("light"), "light", z[0])}{q.tile(f("dark"), "dark", z[0])}<div class="sz">{r.svg(f("light", "#FFFFFF"), 40)}{r.svg(f("light", "#FFFFFF"), 24)}{q.tile(f("light"), "light", 56, True, .2)}</div><figcaption><b>{n}</b></figcaption></figure>' for n, f in d.items()) + "</div>"


logs = '<div class="row">' + "".join(f'<figure class="v">{q.tile(plug("light", lambda c, d=d, w=w: sign(d, w, c)), "light", 104)}<div class="sz">{r.svg(plug("light", lambda c, d=d, w=w: sign(d, w, c), "#FFFFFF"), 40)}{r.svg(plug("light", lambda c, d=d, w=w: sign(d, w, c), "#FFFFFF"), 24)}</div><figcaption><b>{n}</b></figcaption></figure>' for n, (d, w) in LOG.items()) + "</div>"
PICK = os.environ.get("PICK", "comprido, com a lua")


def final(b, t, p=None):
    return r.c(b, t) if b == "brunosouzas" else (tn["com a lua"] if b == "tenavu" else st[PICK])(t, p)


fam = "".join('<div class="row tight" style="margin-bottom:10px">' + "".join(f'<figure style="margin-right:18px">{q.tile(q.sig(b, t), t, 112)}{q.tile(final(b, t), t, 112)}</figure>' for b in r.BR) + "</div>" for t in T)
av = "".join(q.tile(final(b, t), t, 72, True, .18) for t in T for b in r.BR)
NAMES = {"log": LOG["três linhas"], **{k: (v[0], v[1] * .72) for k, v in r.SIGN.items() if k != "log"}}
conn = q.tile(tn["com a lua"]("light"), "light", 96) + "".join(q.tile(plug("light", lambda c, v=v: sign(v[0], v[1], c)), "light", 96) for v in NAMES.values())
lst = lambda z: "".join(f'<li>{r.svg(plug("light", lambda c, v=v: sign(v[0], v[1], c), "#FFFFFF"), z)}<span>{n}</span></li>' for n, v in NAMES.items())
CSS = q.CSS + ".v{margin-right:26px}.sz{display:flex;gap:14px;align-items:center;margin:10px 0 4px}.v figcaption{color:#121212;font-size:15px}"
html = f'''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Estúdio dos símbolos, rodada 3</title><style>{CSS}</style><main>
<span class="tag">Exploração: nada daqui é publicado</span><h1>Símbolos, rodada 3</h1><p>O que o GPT e o Grok pediram, desenhado. Embaixo de cada opção: a 40 px, a 24 px e no avatar redondo.</p>
<section><h2>1. O conjunto, com as correções</h2>{fam}<h3>No avatar redondo</h3><div class="row tight">{av}</div></section>
<section><h2>2. stackledger: o pente</h2><p>O corpo quase quadrado lembrava um cartucho de videogame.</p>{show(st)}</section>
<section><h2>3. tenavu: a lua e o objeto</h2><p>A silhueta é a do plugue que entra na porta. O tenavu é uma família de conectores, e plugue é conector.</p>{show(tn)}</section>
<section><h2>4. O sinal do log</h2><p>As duas barras pareciam um sinal de igual.</p>{logs}<h3>A família com o log novo</h3><div class="row tight">{conn}</div><div class="cols" style="margin-top:14px"><ul class="pal">{lst(40)}</ul><ul class="pal">{lst(24)}</ul></div></section></main></html>'''
open(os.path.join(HERE, "studio-board-r3.html"), "w").write(html)
