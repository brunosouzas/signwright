"""Exploration only (DIV-2): a flow diagram from lanes, columns and links. No coordinate is written by hand.

`wide(spec)` puts columns side by side; `tall(spec)` stacks every lane for a phone. Same file, two drawings.
"""
import pathlib
import re
import struct

FONTS = pathlib.Path(__file__).resolve().parents[3] / "fonts"
INK, MUTED, BG, LANE, LINE = "#121212", "#5C5852", "#F6F3EC", "#EDE8DE", "#8C867B"
STATE = {"ok": ("#3DDC84", "M-5,0 l4,4 l7,-8"), "test": ("#FFD25A", None), "blocked": ("#FF8A3D", "M-3,-5 v10 M3,-5 v10"), "fail": ("#E04848", "M-4,-4 l8,8 M4,-4 l-8,8")}
ICON = {
    "branch": "M-5,-9 V9 M-5,3 C-5,-3 6,1 6,-5 M-5,-9 m-2.6,0 a2.6,2.6 0 1 0 5.2,0 a2.6,2.6 0 1 0 -5.2,0 M3.4,-7 a2.6,2.6 0 1 0 5.2,0 a2.6,2.6 0 1 0 -5.2,0",
    "server": "M-9,-8 h18 v7 h-18 z M-9,1 h18 v7 h-18 z M-5,-4.5 h.1 M-5,4.5 h.1",
    "tag": "M-9,-8 h8 l10,10 l-8,8 l-10,-10 z M-4.5,-3.5 h.1",
    "person": "M-4,-5 a4,4 0 1 0 8,0 a4,4 0 1 0 -8,0 M-8,9 c0,-9 16,-9 16,0",
    "queue": "M-10,-7 h20 v14 h-20 z M-3.5,-7 v14 M3.5,-7 v14",
    "chip": "M-7,-7 h14 v14 h-14 z M-3,-7 v-3 M3,-7 v-3 M-3,7 v3 M3,7 v3 M-7,-3 h-3 M-7,3 h-3 M7,-3 h3 M7,3 h3",
    "check": "M-9,0 l6,6 l12,-13",
}


class Face:
    """Advance widths of a TrueType face, so a box fits its words."""

    def __init__(self, name):
        b = (FONTS / name).read_bytes()
        t = {b[i:i + 4]: struct.unpack(">II", b[i + 8:i + 16]) for i in range(12, 12 + 16 * struct.unpack(">H", b[4:6])[0], 16)}
        self.em = struct.unpack(">H", b[t[b"head"][0] + 18:][:2])[0]
        n = struct.unpack(">H", b[t[b"hhea"][0] + 34:][:2])[0]
        h = t[b"hmtx"][0]
        self.adv = [struct.unpack(">H", b[h + 4 * i:][:2])[0] for i in range(n)]
        c = t[b"cmap"][0]
        self.map = {}
        for i in range(struct.unpack(">H", b[c + 2:][:2])[0]):
            o = c + struct.unpack(">I", b[c + 8 + 8 * i:][:4])[0]
            if struct.unpack(">H", b[o:][:2])[0] != 4:
                continue
            k = struct.unpack(">H", b[o + 6:][:2])[0] // 2
            u = lambda at, f="H": struct.unpack(f">{k}{f}", b[at:at + 2 * k])
            ends, starts, delta, ro = u(o + 14), u(o + 16 + 2 * k), u(o + 16 + 4 * k, "h"), o + 16 + 6 * k
            for j, r in enumerate(u(ro)):
                for ch in range(starts[j], min(ends[j], 0x2FF) + 1):
                    g = ch if r == 0 else struct.unpack(">H", b[ro + 2 * j + r + 2 * (ch - starts[j]):][:2])[0]
                    self.map[ch] = (g + delta[j]) % 65536 if (r == 0 or g) else 0
            break

    def width(self, s, size):
        return sum(self.adv[min(self.map.get(ord(c), 0), len(self.adv) - 1)] for c in s) * size / self.em


BOLD, REG, MONO = Face("SourceSans3-Bold.ttf"), Face("SourceSans3-Regular.ttf"), Face("SourceCodePro-Bold.ttf")
T, S, R = 17, 14, 10  # title, small text, corner of a link


def words(x, y, s, size, weight=700, fill=INK, anchor="start", mono=False, halo=False):
    fam = "Source Code Pro" if mono else "Source Sans 3"
    h = f' stroke="{halo}" stroke-width="6" paint-order="stroke" stroke-linejoin="round"' if halo else ""
    return f'<text x="{x:.1f}" y="{y:.1f}" font-family="\'{fam}\',sans-serif" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"{h}>{s}</text>'


def need(n):
    """The least width of a node: its icon, its words and the padding."""
    return 58 + max((MONO if n.get("code") else BOLD).width(n["label"], T - (1 if n.get("code") else 0)), REG.width(n.get("sub", ""), S))


def fit(n, w):
    """The name in the rows that fit the box: it breaks at a space or after a hyphen, and never shrinks."""
    (face, size), rows = ((MONO, T - 1) if n.get("code") else (BOLD, T)), [""]
    for part in re.findall(r"[^ -]+[ -]?", n["label"]):
        if rows[-1] and face.width((rows[-1] + part).rstrip(), size) > w - 57:
            rows.append("")
        rows[-1] += part
    return [r.rstrip() for r in rows]


def node(n, x, y, w, h, main):
    out = f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h}" rx="12" fill="#FFFFFF" stroke="{INK}" stroke-width="{2.6 if main else 1.8}"/>'
    held = n.get("state") and n["icon"] == "queue"  # ADR 0017, rule 3: the message in the queue has the state, not the queue
    if held:
        out += f'<path transform="translate({x+25:.1f} {y+h/2})" d="M3.5,-7 h6.5 v14 h-6.5 z" fill="{STATE[n["state"]][0]}"/>'
    out += f'<path transform="translate({x+25:.1f} {y+h/2})" d="{ICON[n["icon"]]}" fill="none" stroke="{INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    rows = fit(n, w)
    base = y + h / 2 + 6 - 10 * (len(rows) - 1) - (9 if n.get("sub") else 0)
    for i, row in enumerate(rows):
        out += words(x + 45, base + 20 * i, row, T - (1 if n.get("code") else 0), mono=n.get("code", False))
    if n.get("sub"):
        out += words(x + 45, base + 20 * len(rows) - 1, n["sub"], S, 400, MUTED)
    if n.get("state"):
        colour, sign = STATE[n["state"]]
        half = '<path d="M0,-5.5 A5.5,5.5 0 0 1 0,5.5 Z" fill="#121212"/><circle r="5.5" fill="none" stroke="#121212" stroke-width="2"/>'
        place = f"{x+35:.1f} {y+h/2-14:.1f}) scale(.6" if held else f"{x+w-6:.1f} {y+4:.1f}"
        out += f'<g transform="translate({place})"><circle r="13" fill="{"#FFFFFF" if held else colour}" stroke="{INK}" stroke-width="2"/>' + (f'<path d="{sign}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' if sign else half) + "</g>"
    return f'<g data-n="{n["id"]}">{out}</g>'


def link(points, e, main):
    """An orthogonal line with round corners and a head that stops at the box."""
    d = f"M{points[0][0]:.1f},{points[0][1]:.1f}"
    for a, b, c in zip(points, points[1:], points[2:]):
        u = lambda p, q: ((q[0] > p[0]) - (q[0] < p[0]), (q[1] > p[1]) - (q[1] < p[1]))
        r = min(R, (abs(b[0]-a[0]) + abs(b[1]-a[1])) / 2, (abs(c[0]-b[0]) + abs(c[1]-b[1])) / 2)
        (ix, iy), (ox, oy) = u(a, b), u(b, c)
        d += f" L{b[0]-ix*r:.1f},{b[1]-iy*r:.1f} Q{b[0]:.1f},{b[1]:.1f} {b[0]+ox*r:.1f},{b[1]+oy*r:.1f}"
    (px, py), (x, y) = points[-2:]
    ux, uy = (x > px) - (x < px), (y > py) - (y < py)
    colour, w = (INK, 3) if main else (LINE, 2)
    d += f" L{x-ux*9:.1f},{y-uy*9:.1f}"
    head = f"M{x-ux:.1f},{y-uy:.1f} L{x-ux*11-uy*6:.1f},{y-uy*11-ux*6:.1f} L{x-ux*11+uy*6:.1f},{y-uy*11+ux*6:.1f} Z"
    dash = ' stroke-dasharray="7 6"' if e.get("back") else ""
    return f'<g data-e="{e["from"]} {e["to"]}"><path d="{d}" fill="none" stroke="{colour}" stroke-width="{w}" stroke-linecap="round"{dash}/><path d="{head}" fill="{colour}"/></g>'


def caption(x, y, lines, anchor="start", wrap=None, halo=BG):
    rows = [(lines[0], 700, INK)]
    for s in lines[1:]:
        row = ""
        for w in s.split():
            if wrap and row and REG.width(f"{row} {w}", S) > wrap:
                rows.append((row, 400, MUTED)); row = w
            else:
                row = f"{row} {w}".strip()
        rows.append((row, 400, MUTED))
    return "".join(words(x, y + i * 18, s, S, w, c, anchor, halo=halo) for i, (s, w, c) in enumerate(rows)), len(rows)


drawn = 0


def svg(w, h, body, spec, kind):
    global drawn
    drawn += 1
    return f'<svg class="{kind}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" role="img" aria-labelledby="t{drawn} d{drawn}"><title id="t{drawn}">{spec["title"]}</title><desc id="d{drawn}">{spec["description"]}</desc>{body}</svg>'


def prepare(spec):
    nodes, lanes = {n["id"]: n for n in spec["nodes"]}, [l["id"] for l in spec["lanes"]]
    on = set(zip(spec["mainPath"], spec["mainPath"][1:]))
    return nodes, lanes, lambda e: (e["from"], e["to"]) in on


def wide(spec):
    nodes, lanes, is_main = prepare(spec)
    cols = range(max(n["col"] for n in nodes.values()) + 1)
    h, pad, top, gap = 60, 22, 46, 64
    cw = [max(need(n) for n in nodes.values() if n["col"] == c) for c in cols]
    space = [44] * len(cw)
    for e in spec["edges"]:
        a, b = nodes[e["from"]], nodes[e["to"]]
        if a["lane"] == b["lane"] and e.get("label") and b["col"] == a["col"] + 1:
            space[a["col"]] = max(space[a["col"]], 34 + max(BOLD.width(s, S) for s in e["label"]))
    back = [e for e in spec["edges"] if e.get("back") and abs(lanes.index(nodes[e["from"]]["lane"]) - lanes.index(nodes[e["to"]]["lane"])) > 1]
    x0, y0 = 4, 4 + (34 if back else 0)
    xs = [x0 + pad + sum(cw[:c]) + sum(space[:c]) for c in cols]
    lane_h = top + h + pad
    ys = {l: y0 + i * (lane_h + gap) for i, l in enumerate(lanes)}
    right = xs[-1] + cw[-1] + pad
    W, H = right + (34 if back else 4), ys[lanes[-1]] + lane_h + 4
    box = {i: (xs[n["col"]], ys[n["lane"]] + top, cw[n["col"]], h) for i, n in nodes.items()}
    out = "".join(f'<rect x="{x0}" y="{ys[l["id"]]}" width="{right-x0:.1f}" height="{lane_h}" rx="18" fill="{LANE}"/>' + words(x0 + pad, ys[l["id"]] + 30, l["label"], 15, 700, MUTED) for l in spec["lanes"])
    links = text = ""
    pairs = {(e["from"], e["to"]) for e in spec["edges"]}
    for e in spec["edges"]:
        a, b = nodes[e["from"]], nodes[e["to"]]
        (ax, ay, aw, ah), (bx, by, bw, bh) = box[a["id"]], box[b["id"]]
        la, lb = lanes.index(a["lane"]), lanes.index(b["lane"])
        twin = 26 if (b["id"], a["id"]) in pairs else 0
        if la == lb:
            p = [(ax + aw, ay + ah / 2), (bx, by + bh / 2)]
            t = ((ax + aw + bx) / 2 - 5, ay + ah / 2 - (14 if len(e.get("label", [])) < 2 else 14), "middle")
            if e.get("label"):
                g, _ = caption(t[0], t[1], e["label"][:1], "middle", halo=LANE)
                text += f'<g data-e="{a["id"]} {b["id"]}">{g}' + (words(t[0], ay + ah / 2 + 24, e["label"][1], S, 400, MUTED, "middle", halo=LANE) if len(e["label"]) > 1 else "") + "</g>"
            links += link(p, e, is_main(e))
            continue
        if e in back:
            p = [(ax + aw, ay + ah / 2), (right + 18, ay + ah / 2), (right + 18, 18), (bx + bw / 2, 18), (bx + bw / 2, by)]
            g, _ = caption(bx + bw / 2 + 16, 23, e["label"])
        else:
            down = lb > la
            cx = min(ax + aw / 2, bx + bw / 2) if a["col"] == b["col"] else ax + aw / 2
            cx += twin * (-1 if down else 1)
            p = [(cx, ay + ah if down else ay), (cx, by if down else by + bh)] if a["col"] == b["col"] else [(cx, ay + ah), (cx, by + bh / 2), (bx, by + bh / 2)]
            mid = (ys[lanes[min(la, lb)]] + lane_h) + gap / 2
            side = -1 if twin and down else 1
            room = len(e.get("label", []))
            g = caption(cx + 16 * side, mid + (5 if room < 2 else -4), e["label"], "end" if side < 0 else "start")[0] if room else ""
        links += link(p, e, is_main(e))
        text += f'<g data-e="{a["id"]} {b["id"]}">{g}</g>'
    main = set(spec["mainPath"])
    return svg(W, H, out + links + "".join(node(n, *box[i], i in main) for i, n in nodes.items()) + text, spec, "wide")


def tall(spec, W=343):
    """One column: the lanes stack, the links between lanes run on rails at the sides."""
    nodes, lanes, is_main = prepare(spec)
    order = sorted(nodes.values(), key=lambda n: (lanes.index(n["lane"]), n["col"]))
    h, rank = 56, {n["id"]: i for i, n in enumerate(order)}
    rails = {"left": [], "right": []}

    def rail(e):
        side = "right" if e.get("back") else "left"
        a, b = sorted((rank[e["from"]], rank[e["to"]]))
        for k, used in enumerate(rails[side]):
            if all(b <= p or a >= q for p, q in used):
                used.append((a, b)); return side, k
        rails[side].append([(a, b)]); return side, len(rails[side]) - 1

    plan = []
    for e in spec["edges"]:
        near = rank[e["to"]] == rank[e["from"]] + 1 and nodes[e["from"]]["lane"] == nodes[e["to"]]["lane"]
        plan.append((e, None if near else rail(e)))
    gl, gr = 12 + 16 * len(rails["left"]), 12 + 16 * len(rails["right"])
    x, w = gl + 10, W - gl - gr - 20
    box, y, bands, text = {}, 0, [], ""
    width = lambda ls: max(BOLD.width(ls[0], S), *(REG.width(q, S) for q in ls[1:]), 0)
    for l in spec["lanes"]:
        # A link between lanes says its words in the gap it crosses: on the left its way there, on the right its way back.
        into = [e for e, r in plan if r and not e.get("back") and nodes[e["to"]]["lane"] == l["id"] and e.get("label")]
        home = [e for e, r in plan if r and e.get("back") and nodes[e["from"]]["lane"] == l["id"] and e.get("label")]
        if y:
            at = y + 26
            for e in into:
                g, k = caption(x, at, e["label"], wrap=w)
                text += f'<g data-e="{e["from"]} {e["to"]}">{g}</g>'
                at += 18 * k + 8
            for e in home:
                beside = into and width(into[-1]["label"]) + width(e["label"]) + 16 < w
                top = y + 26 if beside else at
                g, k = caption(x + w, top, e["label"], "end", wrap=w)
                text += f'<g data-e="{e["from"]} {e["to"]}">{g}</g>'
                at = max(at, top + 18 * k + 8)
            y = at - 8 if into or home else y + 22
        start, first = y, True
        inner = y + 42
        for n in [n for n in order if n["lane"] == l["id"]]:
            near = next((e for e, r in plan if r is None and e["to"] == n["id"]), None)
            if not first:
                inner += 30 if not (near and near.get("label")) else 16 + 18 * len(near["label"])
            first = False
            tall_h = h + 20 * (len(fit(n, w)) - 1)
            box[n["id"]] = (x, inner, w, tall_h)
            inner += tall_h
        y = inner + 16
        bands.append(f'<rect x="{gl-2}" y="{start}" width="{W-gl-gr+4}" height="{y-start}" rx="16" fill="{LANE}"/>' + words(x, start + 27, l["label"], 15, 700, MUTED))
    links = ""
    for e, r in plan:
        (ax, ay, aw, ah), (bx, by, bw, bh) = box[e["from"]], box[e["to"]]
        if r is None:
            links += link([(ax + 25, ay + ah), (ax + 25, by)], e, is_main(e))
            if e.get("label"):
                text += f'<g data-e="{e["from"]} {e["to"]}">{caption(ax + 45, (ay + ah + by) / 2 + 5 - 9 * (len(e["label"]) - 1), e["label"], halo=LANE)[0]}</g>'
            continue
        side, k = r
        rx = gl - 12 - 16 * k if side == "left" else W - gr + 12 + 16 * k
        ea, eb = (ax, bx) if side == "left" else (ax + aw, bx + bw)
        share = lambda end, node: any(q is not e and s and s[0] == side and q[end] == node for q, s in plan)
        ya, yb = ay + ah / 2 + (10 if share("to", e["from"]) else 0), by + bh / 2 - (10 if share("from", e["to"]) else 0)
        links += link([(ea, ya), (rx, ya), (rx, yb), (eb, yb)], e, is_main(e))
    main = set(spec["mainPath"])
    return svg(W, y, "".join(bands) + links + "".join(node(n, *box[i], i in main) for i, n in nodes.items()) + text, spec, "tall")
