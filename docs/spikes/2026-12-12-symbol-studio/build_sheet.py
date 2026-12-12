"""Exploration (DIV-2): the closed sheet of the marks. Nothing here ships; the contract is piece-sheet.md.
Run: python3 -B -I build_sheet.py   (writes piece-sheet.html beside it)"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location("r3", os.path.join(HERE, "build3.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
q, r, T = m.q, m.r, m.T
BR = r.BR
sg = lambda n: (lambda t, p=None: m.plug(t, lambda c: m.sign(*m.NAMES[n], c), p))
PARTS = {**{b: (lambda t, p=None, b=b: m.final(b, t, p)) for b in BR}, **{f"tenavu {n}": sg(n) for n in m.NAMES}}
two = lambda f, z=112: q.tile(f("light"), "light", z) + q.tile(f("dark"), "dark", z)
sigs = "".join(f'<figure class="v">{two(lambda t, b=b: q.sig(b, t))}<div class="sz">' + "".join(r.svg(q.sig(b, "light"), z) for z in (48, 32, 24, 16)) + f'</div><figcaption><b>{b}</b></figcaption></figure>' for b in BR)
def sizes(f): return "".join(r.svg(f("light", "#FFFFFF"), z) for z in (48, 32, 24)) + q.tile(f("light"), "light", 56, True, .18)
parts = "".join(f'<figure class="v">{two(f)}<div class="sz">{sizes(f)}</div><figcaption><b>{n}</b></figcaption></figure>' for n, f in PARTS.items())
grey = "".join(f'<span style="filter:grayscale(1);margin-right:18px">{r.svg(f("light", "#FFFFFF"), 48)}</span>' for f in PARTS.values())
chars = "".join(f for f in [q.fam(False)])
html = f'''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Folha dos símbolos</title><style>{m.CSS}.row{{row-gap:30px}}</style><main>
<span class="tag">Folha de estúdio: o desenho final é refeito com as peças</span><h1>Folha dos símbolos</h1><p>A mesma marca em duas formas. Embaixo de cada uma, os tamanhos em que ela é usada.</p>
<section><h2>Assinatura</h2><p>Assina: na linha do nome, na aba do navegador, nas imagens e em tudo abaixo de 24 px. A 48, 32, 24 e 16 px.</p><div class="row">{sigs}</div></section>
<section><h2>Peça</h2><p>É o assunto: avatar, imagem de compartilhamento, página do produto e conectores, de 24 px para cima. A 48, 32 e 24 px, e no avatar redondo.</p><div class="row">{parts}</div><h3>Em cinza, a 48 px</h3><div>{grey}</div></section>
<section><h2>Personagens, para um vídeo futuro</h2><p>As peças da placa, só com os olhos. São esboços: cada personagem ganha a sua folha quando um vídeo pedir.</p><div class="row">{chars}</div></section></main></html>'''
open(os.path.join(HERE, "piece-sheet.html"), "w").write(html)
