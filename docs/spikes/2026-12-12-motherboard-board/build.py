"""Exploration only (SW-411): the studio's parts on the board, with and without the zones, the band and the legend.

Run from this folder: python3 build.py (needs Google Chrome). Nothing here ships.
"""
import sys, base64, pathlib, subprocess
WT = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(WT / "docs/spikes/2026-12-11-motherboard-studio"))
import draw as d, draw2 as e, build_sheet as bs
from draw import at, circle, path, rect, sign, THEME, STATE, INK
FACES = "".join(f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/ttf;base64,{base64.b64encode((WT/'fonts'/f).read_bytes()).decode()})}}"
    for f, fam, w in [(p.name, "IBM Plex Mono" if "Mono" in p.name else "IBM Plex Sans", 700 if "Bold" in p.name else 400) for p in (WT/"fonts").glob("IBMPlex[SM][ao]n[so]-*.ttf")])
t = THEME["escuro"]
SIZES = {"studio": dict(idle=5, flow=7, ingress=7, branch=3.85), "today": dict(idle=1.75, flow=4.5, ingress=2.5, branch=2.5), "mid": dict(idle=4, flow=7, ingress=7, branch=4), "ing": dict(idle=4, flow=7, ingress=4.5, branch=4)}

def text(x, y, s, fill=t["text"], size=26, anchor="middle", weight=700, mono=False):
    return f'<text x="{x}" y="{y}" font-family="\'IBM Plex {"Mono" if mono else "Sans"}\'" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{fill}">{s}</text>'
d.text = e.text = text

def tr(dd, w, lit=None, role="flow"):
    return path(dd, t["trace"], w["idle"]) + (path(lit, t["lit"], w[role]) if lit else "")

def zones(h, msg=False):
    out = ""
    col = 250 if msg else h
    for x, w, n in ((36, 118, "INGRESS"), (168, 624, "APPLICATION"), (806, 118, "SYSTEMS")):
        out += rect(x, 40, w, col, 10, "none", "#3B3834", 1.2) + text(x + 12, 60, n, size=11, anchor="start", mono=True)
    if msg: out += rect(36, 304, 888, h - 264, 10, "none", "#3B3834", 1.2) + text(48, 324, "MESSAGING", size=11, anchor="start", mono=True)
    return out

def band(left, center, color, y=456):
    out = rect(36, y, 888, 36, 6, t["body"], "#3B3834", 1.2) + text(52, y + 22, left, t["line"], 11, "start", 400, True) + text(200, y + 28, center, color, 28, "start", mono=True)
    x = 52
    for k, c, n in (("l", t["lit"], "ingress"), ("b", t["lit"], "flow"), ("d", t["lit"], "message"), ("s", STATE["ok"], "success"), ("s", STATE["test"], "transition"), ("s", STATE["blocked"], "blocked"), ("s", STATE["fail"], "failure")):
        out += path(f"M{x},512 h14", c, 2.5 if k == "l" else 4.5) if k in "lb" else circle(x + 5, 512, 4, c) if k == "d" else rect(x, 508, 8, 8, 1, "none", c, 1.5)
        out += text(x + 20, 516, n, t["line"], 9, "start", 400, True); x += 32 + len(n) * 5.4
    return out

def wrap(body, ground="pecas", story="cb"):
    s = d.svg([d.board(t, ground, story), *body], "x")
    return s.replace(">", f"><style>{FACES}</style>", 1)

def cb(chrome, w, state="open"):
    """Circuit Breaker. chrome: none | line | full."""
    full = chrome == "full"
    y, cx, ch = (222, 462, 330) if full else (236, 462, 372)
    cy = 236 if full else 250
    low = cy + ch / 2 - 70
    a, b = cx - 64, cx + 64
    o = [zones(392)] if full else []
    o += [at(cx, cy, d.p_chip(t, 440, ch))]
    op = state == "open"
    o += [tr(f"M158,{y} H{a}", w, f"M158,{y} H{a}", "ingress"), tr(f"M{b},{y} H782", w, None if op else f"M{b},{y} H782"),
          tr(f"M{a},{y+17} V{low} H{cx-102}", w, f"M{a},{y+17} V{low} H{cx-102}" if op else None, "branch"), tr(f"M{b},{y+17} V{low} H{cx+92}", w, f"M{b},{y+17} V{low} H{cx+92}" if op else None, "branch")]
    o += [at(cx - 130, low, e.memory(t, 112, 2 if op else 0, cells=2)), at(cx + 132, low, e.coin(t) + path("M0,0 V-20 M0,0 L13,9", t["line"], 5))]
    if op:
        o += [at(a, y, f'<g transform="rotate(-36)">{e.lever(t, "blocked")}</g>'), e.contact(t, a, y, "blocked"), e.contact(t, b, y), sign("blocked", b - 4, y - 84), at(a - 52, y, e.letter(back=True))]
    else:
        o += [at(a, y, e.lever(t)), e.contact(t, a, y), e.contact(t, b, y), at(320, y, e.letter())]
    o += [at(110, y, d.p_plug(t)), at(836, y, d.p_port(t)), sign("fail", 890, y - 50) if op else ""]
    o += [text(cx, cy - ch / 2 + 38, "Order Service", size=28), text(104, y + 80, "Client"), text(838, y + 80, "ERP"), text(cx - 190, cy - ch / 2 + (84 if full else 108), "OPEN" if op else "CLOSED", anchor="start", mono=True, fill=STATE["blocked"] if op else t["text"])]
    if full: o.append(band("RESILIENCE", "FAIL FAST" if op else "READY", STATE["blocked"] if op else t["text"]))
    if chrome == "line": o.append(text(cx, 504, "FAIL FAST" if op else "READY", STATE["blocked"] if op else t["text"], 30, mono=True))
    return wrap(o)

if __name__ == "__main__":
    CH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    def shot(name, html, w, h):
        p = pathlib.Path(f"{name}.html"); p.write_text(f'<meta charset="utf-8"><body style="margin:0;background:#fff;font:700 16px sans-serif">{html}</body>')
        subprocess.run([CH, "--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", f"--window-size={w},{h}", "--virtual-time-budget=4000", f"--screenshot={name}.png", p.resolve().as_uri()], stderr=subprocess.DEVNULL); p.unlink()
    box = lambda s, w: f'<div style="width:{w}px;margin:8px;display:inline-block">{s}</div>'
    W = SIZES
    def idem(w, dup):
        y, cx, r, g = 236, 496, 390, 620
        o = [at(cx, 250, d.p_chip(t, 400, 372)), tr(f"M232,{y} H782", w, f"M232,{y} H{g-21}" if dup else f"M232,{y} H782"), tr(f"M{r},{y} V304", w, f"M{r},{y} V304", "branch")]
        o += [at(128, y, d.p_stick(t, n=1, w=204)), at(r, y, circle(0, 0, 12, t["body"], t["line"], 5)), at(cx - 34, 344, e.memory(t, 260, 0, ("42",), cells=3)), at(g, y, bs.door(t, not dup))]
        o += [at(836, y, d.p_port(t)), sign("ok", 890, y - 50), at(g - 48, y, e.letter("42", "blocked")) + sign("blocked", g - 18, y - 26) if dup else at(720, y, e.letter("42"))]
        o += [text(cx, 102, "Payment consumer", size=28), text(128, y - 58, "payment queue"), text(834, y + 80, "Payment", size=24), text(834, y + 108, "provider", size=24), text(cx - 34, 414, "Processed IDs", size=22, mono=True), text(cx, 504, "DUPLICATE IGNORED" if dup else "FIRST DELIVERY", STATE["blocked"] if dup else t["text"], 30, mono=True)]
        return wrap(o)
    lab = lambda s, w, c: f'<figure style="width:{w}px;margin:8px;display:inline-block;vertical-align:top">{s}<figcaption style="padding:4px 2px 10px">{c}</figcaption></figure>'
    M = W["mid"]
    import re
    SIG = '<g transform="translate(52 498) scale(.875)"><path fill-rule="evenodd" fill="#F1EEE8" d="M5.5 8.556 V20.8 A9.9 9.9 0 1 0 10.5 12.198 V8.556 A4.85 4.85 0 0 1 5.5 8.556 Z M10.5 20.8 A4.9 4.9 0 1 1 20.3 20.8 A4.9 4.9 0 1 1 10.5 20.8 Z"/><circle cx="8" cy="4.4" r="3.35" fill="#F1EEE8"/></g>'
    signed = lambda svg: svg[:svg.rindex("</svg>")] + SIG + "</svg>"
    big = lab(cb("full", M), 760, "A. Com zonas, faixa e legenda, como hoje") + lab(signed(cb("line", M)), 760, "B. Só as peças e uma linha de estado (minha sugestão)")
    phone = lab(cb("full", M), 390, "A no celular") + '<span style="display:inline-block;width:370px"></span>' + lab(signed(cb("line", M)), 390, "B no celular")
    shot("zones-and-legend", big + phone, 1570, 800)
    shot("stories", "".join(lab(signed(s), 760, n) for s, n in ((cb("line", M, "closed"), "Circuit Breaker fechado"), (cb("line", M), "Circuit Breaker aberto"), (idem(M, False), "Idempotent Receiver, primeira entrega"), (idem(M, True), "Idempotent Receiver, pedido repetido"))), 1570, 960)
    shot("trace-weights", "".join(lab(cb("line", W[k], s), 390, n) for s in ("closed", "open") for k, n in (("today", "Trilhas de hoje"), ("mid", "Duas grossuras (minha sugestão)"), ("ing", "Entrada mais fina que o caminho"))), 1250, 540)
