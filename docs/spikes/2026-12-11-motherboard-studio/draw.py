"""Exploration only (art-direction DIV-2): the motherboard studio, round 1.

Three directions for the shape of a component and of an EIP pattern, on the same
two stories (an open circuit breaker, a message in the dead letter queue):

  pecas      the part is a real electronic part whose job matches the pattern
  icone      one chip for everything, identity is the EIP icon engraved on it
  mecanismo  the pattern is no box: it is what happens to the trace

Colour follows ADR 0017. Hand-drawn SVG: studio sketches, never pieces.
"""
import json
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
ICONS = json.loads((HERE / "eip-icons.json").read_text())
INK = "#121212"
STATE = {"ok": "#3DDC84", "test": "#FFD25A", "blocked": "#FF8A3D", "fail": "#E04848"}
THEME = {
    "claro": dict(board="#F6F3EC", body="#FFFFFF", line=INK, text=INK, soft="#D7D1C5", deco="#E4DED2", grid="#EDE8DE", trace="#C9C2B4", lit=INK),
    "escuro": dict(board="#121110", body="#1D1C1A", line="#ADA79D", text="#F1EEE8", soft="#3B3834", deco="#2A2825", grid="#1A1917", trace="#3B3834", lit="#F1EEE8"),
}
W, H = 960, 540
MESSAGE_CELLS = False  # round 3: a full cell of a queue is drawn as a message


class Pen:
    """The colours of one component: the theme's, or ink on a state fill."""

    def __init__(self, t, state=None):
        self.t = t
        self.fill = STATE[state] if state else t["body"]
        self.line = INK if state else t["line"]
        self.text = INK if state else t["text"]
        self.soft = "#FFFFFF" if state else t["soft"]
        self.board = t["board"]


def at(x, y, body, scale=1):
    s = f" scale({scale})" if scale != 1 else ""
    return f'<g transform="translate({x} {y}){s}">{body}</g>'


def rect(x, y, w, h, r=8, fill="none", line=None, sw=4, extra=""):
    st = f' stroke="{line}" stroke-width="{sw}"' if line else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"{st} {extra}/>'


def path(d, line, sw=4, fill="none", extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{line}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def circle(x, y, r, fill="none", line=None, sw=4):
    st = f' stroke="{line}" stroke-width="{sw}"' if line else ""
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"{st}/>'


def text(x, y, s, fill, size=26, anchor="middle", weight=700, mono=False):
    fam = "Source Code Pro" if mono else "Source Sans 3"
    return f'<text class="lbl" x="{x}" y="{y}" font-family="\'{fam}\', sans-serif" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{fill}">{s}</text>'


def sign(kind, x, y):
    g = {
        "ok": path("M-8,0 l6,6 l10,-12", INK, 4),
        "fail": path("M-7,-7 l14,14 M7,-7 l-14,14", INK, 4),
        "blocked": rect(-8, -8, 6, 16, 1.5, INK) + rect(2, -8, 6, 16, 1.5, INK),
    }[kind]
    return at(x, y, circle(0, 0, 18, "#FFFFFF", INK, 3.5) + g)


def packet(x, y, state=None, tag=None, small=False):
    w, h = (28, 22) if small else (38, 30)
    out = rect(-w / 2, -h / 2, w, h, 6, STATE[state] if state else "#FFFFFF", INK, 3.5)
    if tag == "round":
        out = circle(0, 0, h / 2 + 1, "#FFFFFF", INK, 3.5)
    elif tag == "key":
        out += circle(0, 0, 5, INK)
    else:
        out += path(f"M{-w/2+8},{-h/2+9} h{w-16} M{-w/2+8},{h/2-9} h{(w-16)*0.6}", INK, 3)
    return at(x, y, out)


def wire(d, t, lit=False, thin=False):
    return path(d, t["lit"] if lit else t["trace"], (7 if lit else 5) * (0.55 if thin else 1))


# --- direction 1: the real part -------------------------------------------------

def p_plug(t, state=None):
    """Caller: a plug with its cable, coming in from outside the board."""
    p = Pen(t, state)
    return path("M-110,0 H-40", p.t["line"], 12) + path("M-110,0 H-40", p.fill if not state else p.t["body"], 5) + \
        rect(-42, -34, 56, 68, 10, p.fill, p.line) + rect(14, -22, 34, 44, 4, p.fill, p.line) + \
        rect(24, -13, 10, 8, 1, p.line) + rect(24, 5, 10, 8, 1, p.line)


def p_port(t, state=None):
    """External system: a network port, its cable leaves the board."""
    p = Pen(t, state)
    pins = "".join(path(f"M{-21+i*8.4},-22 v13", p.line, 3) for i in range(6))
    return path("M50,0 H125", p.t["line"], 12) + path("M50,0 H125", p.t["body"], 5) + rect(-54, -48, 108, 96, 10, p.fill, p.line) + \
        path("M-34,-28 H34 V16 H18 V30 H-18 V16 H-34 Z", p.line, 4, p.soft) + pins


def p_stick(t, state=None, n=3, w=250, hot=None, latch=False):
    """Queue: a memory stick; each chip on it holds one message."""
    p = Pen(t, state)
    h = 76
    out = ""
    if latch:
        out += rect(-w / 2 - 20, -h / 2 + 6, 18, h + 8, 5, p.soft, p.line, 3.5) + rect(w / 2 + 2, -h / 2 + 6, 18, h + 8, 5, p.soft, p.line, 3.5)
    out += path(f"M{-w/2},{-h/2+8} a8,8 0 0 1 8,-8 H{w/2-8} a8,8 0 0 1 8,8 V{-6} a7,7 0 0 0 0,14 V{h/2} H22 v-10 h-12 v10 H{-w/2} V8 a7,7 0 0 0 0,-14 Z", p.line, 4, p.fill)
    cells = 5
    step = (w - 40) / cells
    for i in range(cells):
        x = -w / 2 + 20 + step * (i + 0.5)
        full = i >= cells - n
        col = STATE["blocked"] if hot is not None and i == hot else ("#FFFFFF" if full else "none")
        out += rect(x - step / 2 + 5, -h / 2 + 12, step - 10, 34, 4, col, INK if (full or hot == i) else p.line, 3, "" if full or hot == i else 'opacity=".45"')
        if MESSAGE_CELLS and (full or hot == i):
            if hot != i and t is THEME["claro"]:
                out += rect(x - step / 2 + 5, -h / 2 + 12, step - 10, 34, 4, t["soft"], INK, 3)
            out += path(f"M{x-step/2+13},{-h/2+24} h{step-26} M{x-step/2+13},{-h/2+34} h{(step-26)*.6}", INK, 3)
    for i in range(int((w - 20) / 14)):
        x = -w / 2 + 10 + i * 14
        if not 4 < x < 26:
            out += path(f"M{x+3},{h/2-11} v7", p.line, 4, extra='opacity=".6"')
    return out


def p_chip(t, w, h, state=None, pitch=34):
    """Application: a big chip with pins on its four sides."""
    p = Pen(t, state)
    pins = ""
    nx, ny = int((w - 40) / pitch), int((h - 40) / pitch)
    for i in range(nx + 1):
        x = -w / 2 + 20 + i * (w - 40) / nx
        pins += f"M{x:.1f},{-h/2} v-15 M{x:.1f},{h/2} v15 "
    for i in range(ny + 1):
        y = -h / 2 + 20 + i * (h - 40) / ny
        pins += f"M{-w/2},{y:.1f} h-15 M{w/2},{y:.1f} h15 "
    return path(pins, t["line"], 5) + rect(-w / 2, -h / 2, w, h, 14, p.fill, p.line) + circle(-w / 2 + 22, -h / 2 + 22, 6, p.line)


def p_breaker(t, state=None, open_=False):
    """Circuit Breaker: the breaker of a fuse box. Lever up is closed, down is open."""
    p = Pen(t, state)
    out = rect(-96, -16, 26, 32, 5, p.soft, p.line, 3.5) + rect(70, -16, 26, 32, 5, p.soft, p.line, 3.5)
    out += rect(-74, -82, 148, 164, 12, p.fill, p.line) + rect(-34, -54, 68, 108, 8, p.soft, p.line, 3.5)
    y = 4 if open_ else -50
    out += rect(-25, y, 50, 46, 6, "#FFFFFF" if state or t is THEME["claro"] else t["text"], INK if state or t is THEME["claro"] else t["board"], 3.5)
    out += path(f"M-13,{y+16} h26 M-13,{y+28} h26", INK, 3.5)
    out += path("M-54,-50 v20", p.line, 5) + circle(-54, 42, 8, "none", p.line, 4.5)
    return out


def p_eprom(t, state=None, ids=1):
    """Store: a small chip with half-moon notch."""
    p = Pen(t, state)
    pins = "".join(f"M{-36+i*24},-30 v-11 M{-36+i*24},30 v11 " for i in range(4))
    out = path(pins, t["line"], 5) + rect(-54, -30, 108, 60, 7, p.fill, p.line) + path("M-54,-9 a9,9 0 0 1 0,18", p.line, 3.5)
    for i in range(3):
        out += rect(-30 + i * 25, -12, 19, 24, 3, p.line if i < ids else "none", p.line, 3)
    return out


def p_cell(t, state=None):
    """Timer: the coin battery of the board's clock, with its hands."""
    p = Pen(t, state)
    return path("M-44,-14 h-12 v28 h12 M44,-14 h12 v28 h-12", t["line"], 4, t["soft"]) + circle(0, 0, 42, p.fill, p.line) + circle(0, 0, 32, "none", p.line, 2.5) + path("M0,-20 V0 L13,9", p.line, 5)


def pt_idem(t):
    p = Pen(t)
    pins = "".join(f"M{-54+i*27},-44 v-12 M{-54+i*27},44 v12 " for i in range(5))
    return path(pins, t["line"], 5) + rect(-72, -44, 144, 88, 9, p.fill, p.line) + path("M-72,-11 a11,11 0 0 1 0,22", p.line, 3.5) + circle(6, 0, 31, p.soft, p.line) + path("M-3,-9 l10,-8 v34", p.line, 6)


def pt_dlc(t):
    return at(0, -32, p_stick(t, n=2, w=170), .78) + at(0, 40, p_stick(t, n=1, w=120, latch=True), .78) + path("M-84,-32 H-100 V40 H-66", t["line"], 5)


def pt_corr(t):
    p = Pen(t)
    plug = rect(-32, -36, 64, 72, 8, p.fill, p.line) + path("M-14,-14 h28 v28 h-11 v-10 h-6 v10 h-11 Z", p.line, 3.5, p.line)
    return at(-58, 0, plug) + at(58, 0, plug) + path("M-26,-50 C-10,-66 10,-66 26,-50", p.line, 4, extra='stroke-dasharray="1 10"') + path("M-26,0 H26", t["trace"], 5)


def pt_pubsub(t):
    p = Pen(t)
    ports = "".join(rect(38, y - 11, 40, 22, 4, p.soft, p.line, 3.5) + path(f"M50,{y} h16", p.line, 4) for y in (-40, 0, 40))
    return path("M-110,0 H-62", t["lit"], 7) + rect(-62, -62, 110, 124, 14, p.fill, p.line) + ports + path("M-62,0 H-22 M-22,0 L38,-40 M-22,0 H38 M-22,0 L38,40", p.line, 5) + circle(-22, 0, 8, p.line)


def pt_router(t):
    p = Pen(t)
    outs = "".join(path(f"M{x1},{y1} L{x2},{y2} H100", t["trace"], 5) for x1, y1, x2, y2 in ((42, -30, 62, -44), (50, 0, 62, 0), (42, 30, 62, 44)))
    return path("M-100,0 H-50", t["lit"], 7) + outs + path("M42,-30 L62,-44 H100", t["lit"], 7) + circle(0, 0, 54, p.fill, p.line) + circle(0, 0, 25, p.soft, p.line, 3.5) + path("M0,0 L34,-25", p.line, 9) + "".join(circle(x, y, 4.5, p.line) for x, y in ((37, -27), (45, 0), (37, 27)))


def pt_filter(t):
    p = Pen(t)
    import math
    wind = ""
    for k in range(10):
        a = math.radians(36 * k + 18)
        wind += f"M{20*math.cos(a):.1f},{20*math.sin(a):.1f} L{60*math.cos(a):.1f},{60*math.sin(a):.1f} "
    return path("M-105,0 H-56 M56,0 H105", t["line"], 5) + circle(0, 0, 52, p.fill, p.line) + circle(0, 0, 26, t["board"], p.line) + path(wind, p.line, 8)


def pt_trans(t):
    p = Pen(t)
    coil = lambda x, d: "".join(path(f"M{x},{y} a13,13 0 0 {d} 0,26", p.line, 5.5) for y in (-39, -13, 13))
    return rect(-64, -60, 128, 120, 12, p.fill, p.line) + path("M-100,-39 H-28 M-100,39 H-28 M100,-39 H28 M100,39 H28", p.line, 5) + coil(-28, 1) + coil(28, 0) + path("M-5,-42 V42 M5,-42 V42", p.line, 4)


# --- direction 2: the icon on one chip -------------------------------------------

def icon_nodes(name, t, state=None):
    dark = t is THEME["escuro"] and not state
    m = {"#121212": t["text"] if dark else INK, "#FFFFFF": t["body"] if dark else "#FFFFFF", "#D7D1C5": t["soft"] if dark else "#D7D1C5",
         "#3DDC84": "none", "#FF6B6B": t["body"] if dark else "#FFFFFF"}

    def draw(n):
        a = dict(n["attrs"])
        for k in ("fill", "stroke"):
            if k in a:
                a[k] = m.get(a[k], a[k])
        return f'<{n["tag"]} ' + " ".join(f'{k}="{v}"' for k, v in a.items()) + ">" + "".join(draw(c) for c in n.get("children", [])) + f'</{n["tag"]}>'

    return "".join(draw(n) for n in ICONS[name])


def i_chip(t, glyph, state=None, w=150, h=118):
    p = Pen(t, state)
    pins = "".join(f"M{-w/2},{y} h-15 M{w/2},{y} h15 " for y in (-h / 2 + 22, -h / 2 + 22 + (h - 44) / 3, h / 2 - 22 - (h - 44) / 3, h / 2 - 22))
    return path(pins, t["line"], 5) + rect(-w / 2, -h / 2, w, h, 12, p.fill, p.line) + glyph


def i_eip(name, t, state=None, s=1.95):
    return i_chip(t, f'<g transform="translate({-32*s} {-20*s}) scale({s})">{icon_nodes(name, t, state)}</g>', state)


def g_client(p):
    return rect(-40, -34, 80, 52, 7, p.soft, p.line) + path("M-52,30 H52", p.line, 8)


def g_server(p):
    return "".join(rect(-42, y, 84, 24, 5, p.soft, p.line, 3.5) + circle(-28, y + 12, 3.5, p.line) + path(f"M4,{y+12} h24", p.line, 3.5) for y in (-40, -12, 16))


def g_app(p):
    return rect(-46, -36, 92, 72, 7, p.soft, p.line) + path("M-46,-16 H46", p.line, 3.5) + path("M-14,0 l-13,11 l13,11 M14,0 l13,11 l-13,11", p.line, 4.5)


def g_queue(p, n=3, hot=False):
    out = path("M-52,-22 H44 a9,22 0 0 1 0,44 H-52 a9,22 0 0 1 0,-44 Z", p.line, 4, p.soft) + f'<ellipse cx="44" cy="0" rx="9" ry="22" fill="{p.fill}" stroke="{p.line}" stroke-width="4"/>'
    for i in range(n):
        out += rect(12 - i * 25, -9, 18, 18, 3, STATE["blocked"] if hot else "#FFFFFF", INK, 3)
    return out


def g_store(p):
    return path("M-34,-26 V24 a34,12 0 0 0 68,0 V-26", p.line, 4, p.soft) + f'<ellipse cx="0" cy="-26" rx="34" ry="12" fill="{p.fill}" stroke="{p.line}" stroke-width="4"/>'


def g_clock(p):
    return circle(0, 0, 36, p.soft, p.line) + path("M0,-20 V0 L14,9", p.line, 5)


def g_switch(p, open_):
    lever = "M-30,0 L22,-34" if open_ else "M-30,0 H30"
    return path("M-62,0 H-38 M38,0 H62", p.line, 6) + path(lever, p.line, 8) + circle(-30, 0, 9, "#FFFFFF" if p.fill in STATE.values() else p.fill, p.line, 4.5) + circle(30, 0, 9, "#FFFFFF" if p.fill in STATE.values() else p.fill, p.line, 4.5)


# --- direction 3: the mechanism in the trace --------------------------------------

def m_flag(t, out=False, state=None):
    """Ends of the board: the off-page flag of a schematic, pointing in or out."""
    p = Pen(t, state)
    return path("M-62,-36 H24 L60,0 L24,36 H-62 Z", p.line, 4, p.fill)


def m_silk(w, h, t):
    """Application: only a printed outline on the board."""
    c = 26
    d = "".join((f"M{-w/2},{-h/2+c} V{-h/2+10} a10,10 0 0 1 10,-10 H{-w/2+c*2}", f"M{w/2-c*2},{-h/2} H{w/2-10} a10,10 0 0 1 10,10 V{-h/2+c}",
                 f"M{w/2},{h/2-c} V{h/2-10} a10,10 0 0 1 -10,10 H{w/2-c*2}", f"M{-w/2+c*2},{h/2} H{-w/2+10} a10,10 0 0 1 -10,-10 V{h/2-c}"))
    return rect(-w / 2, -h / 2, w, h, 10, t["body"], None, extra='opacity=".55"') + path(d, t["line"], 4)


def m_track(t, n=3, cells=5, hot=None, end=False, w=250):
    """Queue: the trace widens into a lane where messages wait."""
    out = path(f"M{-w/2},-26 H{w/2} M{-w/2},26 H{w/2}", t["line"], 4) + rect(-w / 2, -24, w, 48, 0, t["body"])
    step = w / cells
    for i in range(cells):
        if i >= cells - n:
            out += packet(-w / 2 + step * (i + .5), 0, "blocked" if hot == i else None)
    if end:
        out += path(f"M{w/2},-34 V34", t["line"], 10)
    return out


def m_gap(t, open_=False, state=None):
    """Circuit Breaker: the trace itself opens."""
    c = STATE[state] if state else t["body"]
    line = t["line"]
    lever = "M-64,0 L44,-78" if open_ else "M-64,0 H64"
    col = STATE[state] if state else t["lit"]
    out = ""
    if state:
        out += path(lever, INK if t is THEME["claro"] else t["text"], 24) + path(lever, col, 15)
    else:
        out += path(lever, col, 15)
    return out + circle(-64, 0, 17, c, line, 5) + circle(64, 0, 17, t["body"], line, 5)


def m_drum(t, n=2):
    p = Pen(t)
    out = path("M-42,-26 V24 a42,14 0 0 0 84,0 V-26", p.line, 4, p.fill) + f'<ellipse cx="0" cy="-26" rx="42" ry="14" fill="{p.soft}" stroke="{p.line}" stroke-width="4"/>'
    return out + "".join(path(f"M{-18+i*22},2 v20", p.line, 8) for i in range(n))


def mt_breaker(t): return path("M-110,0 H-64 M64,0 H110", t["trace"], 6) + path("M-110,0 H-80", t["lit"], 7) + m_gap(t, True)


def mt_idem(t):
    return path("M-110,-24 H110", t["lit"], 7) + packet(-72, -24, tag="key") + packet(72, -24, tag="key") + \
        path("M0,-56 V8", t["line"], 10) + path("M-110,42 H-34", t["trace"], 6) + packet(-72, 42, tag="key") + path("M-26,18 V66", t["line"], 10) + \
        rect(12, 22, 92, 42, 6, t["body"], t["line"]) + circle(34, 43, 7, t["line"]) + path("M54,43 h36", t["line"], 4)


def mt_dlc(t):
    return path("M-110,-26 H110", t["trace"], 6) + path("M-110,-26 H-40 C-10,-26 -20,36 12,36 H70", t["lit"], 7) + packet(52, 36) + path("M84,12 V60", t["line"], 11) + path("M98,20 V52", t["line"], 6)


def mt_corr(t):
    return path("M-104,-28 H96 M104,32 H-96", t["lit"], 7) + path("M84,-40 l14,12 l-14,12 M-84,20 l-14,12 l14,12", t["lit"], 6) + packet(-34, -28, tag="key") + packet(34, 32, tag="key") + path("M-18,-10 L18,14", t["line"], 4, extra='stroke-dasharray="1 9"')


def mt_pub(t):
    return path("M-110,0 H-30 M-30,0 C10,0 0,-48 40,-48 H110 M-30,0 H110 M-30,0 C10,0 0,48 40,48 H110", t["lit"], 7) + packet(-76, 0) + "".join(packet(72, y) for y in (-48, 0, 48))


def mt_router(t):
    return path("M20,0 C40,0 30,0 110,0 M20,0 C50,0 30,48 60,48 H110", t["trace"], 6) + path("M-110,0 H-26 L34,-48 H110", t["lit"], 7) + path("M-26,0 L34,-48", t["lit"], 15) + circle(-26, 0, 14, t["body"], t["line"], 5) + packet(-76, 0) + packet(82, -48)


def mt_filter(t):
    return path("M-110,0 H110", t["trace"], 6) + path("M0,0 H110", t["lit"], 7) + "".join(path(f"M0,{y} v14", t["line"], 9) for y in (-64, -38, 24, 50)) + packet(72, 0) + packet(-72, -32, tag="round") + packet(-72, 0) + packet(-72, 34, tag="round")


def mt_trans(t):
    return path("M-110,0 H110", t["lit"], 7) + packet(-76, 0) + path("M-32,-46 L32,-24 V24 L-32,46 Z", t["line"], 4, t["body"]) + path("M-10,0 h18 m-7,-7 l7,7 l-7,7", t["line"], 4.5) + packet(76, 0, tag="round")


# --- the board, from loud to quiet -------------------------------------------------

def board(t, kind, story="cb"):
    d, g = t["deco"], t["grid"]
    out = rect(0, 0, W, H, 22, t["board"])
    if kind != "pecas":
        out += path("".join(f"M{x},0 V{H} " for x in range(40, W, 40)) + "".join(f"M0,{y} H{W} " for y in range(40, H, 40)), g, 1.5)
    for x, y in ((28, 28), (W - 28, 28), (28, H - 28), (W - 28, H - 28)):
        out += circle(x, y, 11, "none", d, 5)
    if kind == "pecas":
        # etched copper in the ground, 45 degree bends
        for i in range(5):
            out += path(f"M{60+i*14},0 V{26+i*6} L{100+i*14},{66+i*6} H{330-i*10}", g, 4)
            out += path(f"M{W-60-i*14},{H} V{H-26-i*6} L{W-100-i*14},{H-66-i*6} H{W-330+i*10}", g, 4)
        for x, y in (((752, 62), (796, 62), (840, 62), (884, 62), (84, 440), (128, 440)) if story == "cb" else ((560, 424), (604, 424), (648, 424), (692, 424), (560, 468), (604, 468))):
            out += circle(x, y, 17, t["board"], d, 4) + path(f"M{x-12},{y+12} A17,17 0 0 0 {x+12},{y+12} Z", d, 2, d)
        for x, y in (((90, 482), (90, 502), (138, 482), (138, 502), (770, 420), (770, 440), (818, 420), (818, 440)) if story == "cb" else ((756, 414), (756, 434), (804, 414), (804, 434), (756, 470), (804, 470))):
            out += rect(x - 16, y - 6, 32, 12, 2, t["board"], d, 3) + rect(x - 16, y - 6, 8, 12, 1, d) + rect(x + 8, y - 6, 8, 12, 1, d)
    if kind == "icone":
        for x, y in (((800, 60), (844, 60), (84, 440), (124, 440)) if story == "cb" else ((560, 440), (604, 440), (648, 440))):
            out += circle(x, y, 14, "none", d, 4)
    return out


def story_cb(kind, theme, is_open):
    """Order Service calls the ERP through a Circuit Breaker."""
    t = THEME[theme]
    y = 236
    sys_state = None if is_open else "ok"
    out = [board(t, kind)]
    app = dict(cx=462, cy=250, w=440, h=372)
    L, R = app["cx"] - app["w"] / 2, app["cx"] + app["w"] / 2
    bx = app["cx"]
    name = lambda x, yy, s, size=26: text(x, yy, s, t["text"], size)
    lit2 = not is_open
    if kind == "pecas":
        out += [at(app["cx"], app["cy"], p_chip(t, app["w"], app["h"])), name(app["cx"], 100, "Order Service", 28)]
        out += [wire(f"M158,{y} H{bx-96}", t, True), wire(f"M{bx+96},{y} H782", t, lit2), wire(f"M{bx-40},{y+82} V352 H{bx-96}", t, is_open, True), wire(f"M{bx+40},{y+82} V352 H{bx+110}", t, is_open, True)]
        out += [at(bx, y, p_breaker(t, "blocked" if is_open else None, is_open)), at(bx - 130, 366, p_eprom(t, ids=2 if is_open else 0)), at(bx + 132, 366, p_cell(t), .92)]
        out += [at(110, y, p_plug(t)), at(836, y, p_port(t, sys_state))]
        bt, sx, sy = y - 82, bx + 74, y - 82
    elif kind == "icone":
        out += [rect(L, 64, app["w"], app["h"], 18, t["body"], t["line"], 4), name(app["cx"], 104, "Order Service", 28)]
        out += [wire(f"M190,{y} H{bx-90}", t, True), wire(f"M{bx+90},{y} H746", t, lit2), wire(f"M{bx-40},{y+60} V330 H{bx-120} V340", t, is_open, True), wire(f"M{bx+40},{y+60} V330 H{bx+120} V340", t, is_open, True)]
        out += [at(bx, y, i_chip(t, g_switch(Pen(t, "blocked" if is_open else None), is_open), "blocked" if is_open else None))]
        out += [at(bx - 120, 378, i_chip(t, at(0, 0, g_store(Pen(t)), .8), w=110, h=84), .86), at(bx + 120, 378, i_chip(t, at(0, 0, g_clock(Pen(t)), .85), w=110, h=84), .86)]
        out += [at(112, y, i_chip(t, g_client(Pen(t)), w=126, h=108)), at(826, y, i_chip(t, g_server(Pen(t, sys_state)), sys_state, w=130, h=108))]
        sx, sy = bx + 75, y - 59
    else:
        out += [at(app["cx"], app["cy"], m_silk(app["w"], app["h"], t)), name(app["cx"], 104, "Order Service", 28)]
        out += [wire(f"M160,{y} H{bx-64}", t, True), wire(f"M{bx+64},{y} H780", t, lit2), wire(f"M{bx-64},{y+17} V368 H{bx-92}", t, is_open, True), wire(f"M{bx+64},{y+17} V368 H{bx+92}", t, is_open, True)]
        out += [at(bx, y, m_gap(t, is_open, "blocked" if is_open else None)), at(bx - 136, 366, m_drum(t, 2 if is_open else 0)), at(bx + 132, 366, circle(0, 0, 40, t["body"], t["line"]) + path("M0,-22 V0 L15,10", t["line"], 5.5))]
        out += [at(104, y, m_flag(t)), at(842, y, m_flag(t, True, sys_state))]
        sx, sy = bx + 72, y - 84
        if not is_open:
            sx = None
    out += [name(104, y + 90, "Client"), name(838, y + 90, "ERP")]
    if kind == "pecas":
        out += [text(bx + 102, y - 30, "OPEN" if is_open else "CLOSED", t["text"], 26, "start", mono=True)]
    elif kind == "icone":
        out += [text(bx, 158, "OPEN" if is_open else "CLOSED", t["text"], 26, mono=True)]
    else:
        out += [text(bx - 100, 172, "OPEN" if is_open else "CLOSED", t["text"], 26, mono=True)]
    if is_open:
        out += [packet({"pecas": 318, "icone": 318, "mecanismo": 340}[kind], y), sign("blocked", sx, sy), sign("fail", 838 + 52, y - 50)]
    else:
        out += [packet(720, y), sign("ok", 838 + 52, y - 50)]
    return svg(out, "Circuit Breaker aberto" if is_open else "Circuit Breaker fechado")


def story_dlq(kind, theme):
    """The invoice went to the dead letter queue after the Tax service failed."""
    t = THEME[theme]
    y, y2 = 180, 420
    name = lambda x, yy, s, size=26: text(x, yy, s, t["text"], size)
    out = [board(t, kind, "dlq")]
    if kind == "pecas":
        out += [wire(f"M308,{y} H412", t), wire(f"M610,{y} H782", t), wire(f"M110,{y+40} V{y2-40}", t, True)]
        out += [at(180, y, p_stick(t, n=2)), at(194, y2, p_stick(t, n=1, hot=4, latch=True)), at(512, y, p_chip(t, 172, 172, pitch=30)), at(836, y, p_port(t))]
        hx, hy = 320, y2 - 40
    elif kind == "icone":
        out += [wire(f"M206,{y} H412", t), wire(f"M600,{y} H746", t), wire(f"M120,{y+60} V{y2-60}", t, True)]
        out += [at(120, y, i_chip(t, g_queue(Pen(t), 2), w=140)), at(120, y2, i_chip(t, g_queue(Pen(t), 1, True) + path("M-58,40 H58", t["line"], 7), w=140)), at(506, y, i_chip(t, g_app(Pen(t)))), at(826, y, i_chip(t, g_server(Pen(t)), w=130, h=108))]
        hx, hy = 190, y2 - 60
    else:
        out += [wire(f"M300,{y} H420", t), wire(f"M620,{y} H780", t), wire(f"M50,{y} H30 V{y2} H50", t, True)]
        out += [at(175, y, m_track(t, 2)), at(175, y2, m_track(t, 1, hot=4, end=True)), at(520, y, m_silk(200, 110, t)), wire(f"M420,{y} H620", t), at(842, y, m_flag(t, True))]
        hx, hy = 290, y2 - 44
    qx = {"pecas": 180, "icone": 120, "mecanismo": 175}[kind]
    top = {"pecas": 58, "icone": 78, "mecanismo": 48}[kind]
    out += [name(max(qx, 130), y - top, "invoice queue"), text(hx + 42, y2 + 9, "DLQ", t["text"], 28, "start")]
    if kind == "pecas":
        out += [name(512, y - 2, "Invoice"), name(512, y + 26, "consumer")]
    elif kind == "icone":
        out += [name(506, y + 96, "Invoice consumer")]
    else:
        out += [name(520, y - 72, "Invoice consumer")]
    out += [name(838, y + 90, "Tax service"), sign("blocked", hx, hy), sign("fail", 890, y - 50)]
    return svg(out, "Mensagem na dead letter queue")


def svg(parts, label, w=W, h=H):
    return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}">' + "".join(parts) + "</svg>"


TILES = {
    "pecas": [("Content-Based Router", pt_router), ("Dead Letter Channel", pt_dlc), ("Circuit Breaker", lambda t: at(0, 0, p_breaker(t, None, True), .8)), ("Message Translator", pt_trans),
              ("Idempotent Receiver", pt_idem), ("Message Filter", pt_filter), ("Correlation Identifier", pt_corr), ("Publish-Subscribe", pt_pubsub)],
    "icone": [("Message Filter", lambda t: i_eip("message-filter", t)), ("Idempotent Receiver", lambda t: i_eip("idempotent-receiver", t)), ("Publish-Subscribe", lambda t: i_eip("publish-subscribe-channel", t)), ("Correlation Identifier", lambda t: i_eip("correlation-identifier", t)),
              ("Circuit Breaker", lambda t: i_chip(t, g_switch(Pen(t), True))), ("Content-Based Router", lambda t: i_eip("content-based-router", t)), ("Message Translator", lambda t: i_eip("message-translator", t)), ("Dead Letter Channel", lambda t: i_eip("dead-letter-channel", t))],
    "mecanismo": [("Publish-Subscribe", mt_pub), ("Message Translator", mt_trans), ("Content-Based Router", mt_router), ("Idempotent Receiver", mt_idem),
                  ("Dead Letter Channel", mt_dlc), ("Correlation Identifier", mt_corr), ("Message Filter", mt_filter), ("Circuit Breaker", mt_breaker)],
}


def tiles(kind, theme):
    t = THEME[theme]
    out = [rect(0, 0, 1000, 400, 22, t["board"])]
    for i, (_, f) in enumerate(TILES[kind]):
        x, y = 125 + 250 * (i % 4), 108 + 190 * (i // 4)
        out += [at(x, y, f(t), .9), text(x - 104, y - 62, str(i + 1), t["line"], 20, mono=True).replace('class="lbl" ', "")]
    return svg(out, "Oito padrões sem nome", 1000, 400)
