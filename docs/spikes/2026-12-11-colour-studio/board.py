"""Exploration only (art-direction DIV-2): the motherboard colour test, round 2.

Draws the dead-letter story on a sketch of the board: each component is told by
its shape (queue as a memory stick, the application as a chip, the external
system as an edge connector), the message is a white packet, and colour
appears only when a component's state changes, always with a sign. Light and
dark boards. Hand-drawn SVG: a sketch for the studio, never a piece.

Run from the repository root:  python3 -I docs/spikes/2026-12-11-colour-studio/board.py
Needs `npm ci` and Google Chrome (npm run png).
"""

import pathlib
import subprocess

ROOT = pathlib.Path.cwd()
HERE = ROOT / "docs/spikes/2026-12-11-colour-studio"
OUT = HERE / "assets"
TMP = HERE / ".tmp"

STATE = {"ok": "#3DDC84", "test": "#FFD25A", "blocked": "#FF8A3D", "fail": "#E04848"}
THEME = {
    "claro": dict(board="#F6F3EC", body="#FFFFFF", line="#121212", text="#121212", muted="#5C5852",
                  deco="#E4DED2", grid="#EDE8DE", trace="#C9C2B4", lit="#121212", packet="#FFFFFF"),
    "escuro": dict(board="#121110", body="#1D1C1A", line="#ADA79D", text="#F1EEE8", muted="#ADA79D",
                   deco="#2A2825", grid="#1A1917", trace="#3B3834", lit="#F1EEE8", packet="#F1EEE8"),
}
FONT = "'IBM Plex Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif"
MONO = "'IBM Plex Mono', Menlo, monospace"

W, H = 960, 500
Q = dict(x=70, y=140, w=230, h=60)      # invoice queue, a memory stick
DLQ = dict(x=70, y=340, w=230, h=60)    # dead letter queue, another stick
APP = dict(cx=480, cy=170, s=136)       # the consumer, a chip
SYS = dict(x=700, y=135, w=190, h=70)   # Tax service, an edge connector


def text(x, y, s, t, size=15, weight=700, anchor="middle", fam=FONT, fill=None):
    return f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{fill or t["text"]}">{s}</text>'


def sign(kind, cx, cy, t):
    """A sign badge: white disc, ink outline, glyph as paths (no font needed)."""
    out = f'<circle cx="{cx}" cy="{cy}" r="15" fill="#FFFFFF" stroke="#121212" stroke-width="3"/>'
    if kind == "ok":
        out += f'<path d="M{cx-7},{cy} l5,5 l9,-10" fill="none" stroke="#121212" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
    elif kind == "fail":
        out += f'<path d="M{cx-6},{cy-6} l12,12 M{cx+6},{cy-6} l-12,12" stroke="#121212" stroke-width="3.5" stroke-linecap="round"/>'
    elif kind == "blocked":
        out += f'<rect x="{cx-7}" y="{cy-7}" width="5" height="14" rx="1.5" fill="#121212"/><rect x="{cx+2}" y="{cy-7}" width="5" height="14" rx="1.5" fill="#121212"/>'
    elif kind == "back":
        out += f'<path d="M{cx+6},{cy+5} v-4 a5,5 0 0 0 -5,-5 h-8 m4,-4 l-4,4 l4,4" fill="none" stroke="#121212" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
    return out


def fill_of(state, t):
    return STATE[state] if state else t["body"]


def ink_of(state, t):
    return "#121212" if state else t["line"]


def txt_of(state, t):
    return "#121212" if state else t["text"]


def stick(b, label, t, state=None, packets=0):
    x, y, w, h = b["x"], b["y"], b["w"], b["h"]
    f, ink = fill_of(state, t), ink_of(state, t)
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="{f}" stroke="{ink}" stroke-width="4"/>'
    # the notch and the gold fingers of a memory stick
    out += f'<rect x="{x+w*0.42}" y="{y+h-7}" width="10" height="9" fill="{t["board"]}"/>'
    for i in range(14):
        out += f'<rect x="{x+12+i*15}" y="{y+h-8}" width="8" height="6" rx="1" fill="{ink}" opacity="0.35"/>'
    # message cells
    for i in range(6):
        cx = x + 22 + i * 32
        out += f'<rect x="{cx}" y="{y+12}" width="24" height="22" rx="4" fill="none" stroke="{ink}" stroke-width="2" opacity="0.45"/>'
        if i < packets:
            out += f'<rect x="{cx+2}" y="{y+14}" width="20" height="18" rx="4" fill="{t["packet"]}" stroke="#121212" stroke-width="2.5"/>'
    out += text(x + w / 2, y - 12, label, t, 15, 700, fill=t["text"])
    return out


def chip(b, label, t, state=None):
    cx, cy, s = b["cx"], b["cy"], b["s"]
    f, ink = fill_of(state, t), ink_of(state, t)
    x, y = cx - s / 2, cy - s / 2
    pins = ""
    for i in range(7):
        o = -s / 2 + 18 + i * (s - 36) / 6
        pins += f'<path d="M{cx+o},{y} v-12 M{cx+o},{y+s} v12 M{x},{cy+o} h-12 M{x+s},{cy+o} h12" stroke="{t["line"]}" stroke-width="3" stroke-linecap="round"/>'
    out = pins + f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="12" fill="{f}" stroke="{ink}" stroke-width="4"/>'
    out += f'<rect x="{x+22}" y="{y+22}" width="{s-44}" height="{s-44}" rx="6" fill="none" stroke="{ink}" stroke-width="2" opacity="0.45"/>'
    out += f'<circle cx="{x+14}" cy="{y+14}" r="3.5" fill="{ink}"/>'
    out += text(cx, cy - 2, label[0], t, 15, 700, fill=txt_of(state, t))
    out += text(cx, cy + 17, label[1], t, 15, 700, fill=txt_of(state, t))
    return out


def connector(b, label, t, state=None):
    x, y, w, h = b["x"], b["y"], b["w"], b["h"]
    f, ink = fill_of(state, t), ink_of(state, t)
    out = ""
    for i in range(5):
        out += f'<rect x="{x-14}" y="{y+9+i*12}" width="18" height="7" rx="2" fill="{t["line"]}"/>'
    out += f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="{f}" stroke="{ink}" stroke-width="4"/>'
    out += f'<path d="M{x+w-26},{y+12} v{h-24}" stroke="{ink}" stroke-width="2" opacity="0.45"/>'
    out += text(x + (w - 26) / 2 + 4, y + h / 2 + 5, label, t, 15, 700, fill=txt_of(state, t))
    return out


def deco(t):
    """Decoration at low contrast, outside every path: holes, capacitors, resistors, silkscreen."""
    d = t["deco"]
    out = ""
    for x in range(0, W + 1, 40):
        out += f'<path d="M{x},0 V{H}" stroke="{t["grid"]}" stroke-width="1"/>'
    for y in range(0, H + 1, 40):
        out += f'<path d="M0,{y} H{W}" stroke="{t["grid"]}" stroke-width="1"/>'
    for cx, cy in [(26, 26), (W - 26, 26), (26, H - 26), (W - 26, H - 26)]:
        out += f'<circle cx="{cx}" cy="{cy}" r="10" fill="none" stroke="{d}" stroke-width="4"/>'
    for cx, cy in [(400, 330), (440, 330), (400, 372), (620, 420), (660, 420), (860, 300)]:
        out += f'<circle cx="{cx}" cy="{cy}" r="14" fill="{d}"/><path d="M{cx-14},{cy+3} h28" stroke="{t["board"]}" stroke-width="3"/>'
    for x, y in [(520, 330), (520, 352), (520, 374), (760, 300), (760, 322)]:
        out += f'<rect x="{x}" y="{y}" width="34" height="12" rx="6" fill="{d}"/>'
    out += text(W - 40, H - 22, "BRD-01 · EIP", t, 11, 600, "end", MONO, fill=d)
    return out


def trace(d, t, lit=False, dashed=False):
    colour = t["lit"] if lit else t["trace"]
    width = 6 if lit else 4
    dash = ' stroke-dasharray="2 12"' if dashed else ""
    return f'<path d="{d}" fill="none" stroke="{colour}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round"{dash}/>'


def packet(x, y, t, sign_kind=None):
    out = f'<rect x="{x-16}" y="{y-13}" width="32" height="26" rx="6" fill="{t["packet"]}" stroke="#121212" stroke-width="3"/>'
    out += f'<path d="M{x-9},{y-5} h18 M{x-9},{y+1} h12" stroke="#121212" stroke-width="2.5" stroke-linecap="round"/>'
    if sign_kind:
        out += sign(sign_kind, x + 22, y - 18, t)
    return out


T_Q_APP = f"M{Q['x']+Q['w']},{Q['y']+30} H{APP['cx']-APP['s']/2-14}"
T_APP_SYS = f"M{APP['cx']+APP['s']/2+14},{SYS['y']+35} H{SYS['x']-14}"
T_Q_DLQ = f"M{Q['x']+40},{Q['y']+Q['h']+4} V{DLQ['y']-28}"


def frame(t, step):
    s = {"q": None, "app": None, "sys": None, "dlq": None}
    lit = {"qa": False, "as": False, "qd": False}
    parts, qp, dp, signs = [], 3, 0, []
    if step == 1:    # the message leaves the queue
        lit["qa"] = True; qp = 2
        parts.append(packet(340, Q["y"] + 30, t))
    elif step == 2:  # it worked: the system answered
        lit["as"] = True; qp = 2; s["sys"] = "ok"; s["app"] = "ok"
        signs += [("ok", SYS["x"] + SYS["w"] - 6, SYS["y"] - 4), ("ok", APP["cx"] + APP["s"] / 2 - 4, APP["cy"] - APP["s"] / 2 - 4)]
    elif step == 3:  # Tax service did not answer
        lit["as"] = True; qp = 2; s["sys"] = "fail"
        parts.append(packet(620, SYS["y"] + 35, t))
        signs.append(("fail", SYS["x"] + SYS["w"] - 6, SYS["y"] - 4))
    elif step == 4:  # NACK: the message goes back, a movement with a sign, no colour
        lit["qa"] = True; qp = 2; s["sys"] = "fail"
        parts.append(packet(340, Q["y"] + 30, t, "back"))
        signs.append(("fail", SYS["x"] + SYS["w"] - 6, SYS["y"] - 4))
    elif step == 5:  # parked in the dead letter queue
        lit["qd"] = True; qp = 2; dp = 1; s["dlq"] = "blocked"; s["sys"] = "fail"
        signs += [("blocked", DLQ["x"] + DLQ["w"] - 6, DLQ["y"] - 4), ("fail", SYS["x"] + SYS["w"] - 6, SYS["y"] - 4)]
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">',
           f'<rect width="{W}" height="{H}" rx="22" fill="{t["board"]}"/>', deco(t),
           trace(T_Q_APP, t, lit["qa"]), trace(T_APP_SYS, t, lit["as"]), trace(T_Q_DLQ, t, lit["qd"], dashed=not lit["qd"]),
           stick(Q, "invoice queue", t, s["q"], qp), stick(DLQ, "DLQ", t, s["dlq"], dp),
           chip(APP, ("Invoice", "consumer"), t, s["app"]), connector(SYS, "Tax service", t, s["sys"]),
           *parts, *[sign(k, x, y, t) for k, x, y in signs], "</svg>"]
    return "\n".join(svg)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    TMP.mkdir(exist_ok=True)
    for theme, t in THEME.items():
        for step in range(1, 6):
            raw = TMP / f"board-{theme}-{step}.svg"
            raw.write_text(frame(t, step))
            subprocess.run(["npm", "run", "-s", "png", "--", str(raw), "--out", str(OUT / f"board-{theme}-{step}.png"), "--width", "640"], check=True, cwd=ROOT)
    for f in TMP.iterdir():
        f.unlink()
    TMP.rmdir()


if __name__ == "__main__":
    main()
