"""Exploration (DIV-2): the type studio's board. Real published images in three types. Nothing here ships.
Chrome takes IBM Plex from Google Fonts. Usage: python3 -I build.py <images.json>   (writes studio-board.html beside it)"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); img = {i["name"]: i["svg"] for i in json.load(open(sys.argv[1]))}
F = "../../../fonts/"
face = lambda f, w, n: f"@font-face{{font-family:'{f}';font-weight:{w};src:url('{F}{n}')}}"
CSS = face("Source Sans 3", "100 549", "SourceSans3-Regular.ttf") + face("Source Sans 3", "550 799", "SourceSans3-Bold.ttf") + face("Source Sans 3", "800 900", "SourceSans3-Black.ttf") + face("Source Code Pro", "100 549", "SourceCodePro-Regular.ttf") + face("Source Code Pro", "550 900", "SourceCodePro-Bold.ttf") + face("Source Serif 4", "100 900", "SourceSerif4-Bold.ttf") + """
*{box-sizing:border-box}body{margin:0;background:#fff;color:#121212;font:17px/1.55 'IBM Plex Sans',sans-serif}main{width:1360px;margin:0 auto;padding:36px 30px 60px}
h1{font:700 38px/1.15 'IBM Plex Serif';margin:12px 0 6px}h2{font:700 25px/1.2 'IBM Plex Serif';margin:0 0 4px}p{margin:6px 0 14px;max-width:76ch}section{border-top:2px solid #121212;margin-top:40px;padding-top:22px}
.tag{border:2px solid #121212;border-radius:6px;padding:3px 10px;font-weight:700;font-size:14px}.row{display:flex;gap:26px;align-items:flex-start;flex-wrap:wrap}.c>b{display:block;margin:0 0 8px}.page{background:#F6F3EC;border:1px solid #D7D1C5;border-radius:12px;padding:22px 24px;width:637px}.page h3{font:700 29px/1.2 'IBM Plex Serif';margin:0 0 10px}.page p{font-size:16px;margin:0 0 14px}.page li{font-size:16px}.page ul{margin:0 0 14px;padding-left:20px}
svg{display:block;max-width:100%;height:auto}code{font-family:'IBM Plex Mono'}"""
O = {"hoje": None, "plex": "IBM Plex Sans", "cond": "IBM Plex Sans Condensed"}
n = 0


def pic(name, o, w):
    """The image with ids of its own, in the type `o`, `w` px wide."""
    global n; n += 1; s = re.sub(r"<[?]xml[^>]*>", "", img[name])
    for i in set(re.findall(r'id="([^"]+)"', s)): s = re.sub(rf'(id="|#|labelledby="|\s){re.escape(i)}(?=["\s)])', rf"\g<1>{i}-{n}", s)
    if O[o]:
        s = re.sub(r"font-family=\"[^\"]*Code[^\"]*\"", "font-family=\"'IBM Plex Mono'\"", s); s = re.sub(r"font-family=\"[^\"]*Serif 4[^\"]*\"", "font-family=\"'IBM Plex Serif'\"", s)
        s = re.sub(r"font-family=\"[^\"]*Source Sans[^\"]*\"", f"font-family=\"'{O[o]}'\"", s)
    return re.sub(r'(<svg[^>]*?) width="[^"]+" height="[^"]+"', rf'\1 width="{w}"', s, count=1)


NAME = {"hoje": "Hoje: Source", "plex": "A. IBM Plex Sans", "cond": "B. IBM Plex Sans Condensed"}
row = lambda name, w, opts=("hoje", "plex", "cond"): '<div class="row">' + "".join(f'<div class="c" style="width:{w}px"><b>{NAME[o]}</b>{pic(name, o, w)}</div>' for o in opts) + "</div>"
page = lambda o: f'''<div class="c"><b>{NAME[o]}</b><div class="page"><h3>O padrão: três estados</h3><ul><li><strong>CLOSED</strong>: chamadas passam normalmente; o circuito observa os resultados.</li><li><strong>OPEN</strong>: chamadas são bloqueadas na hora, sem tocar o backend, depois que a taxa de falha ultrapassa um limite.</li><li><strong>HALF_OPEN</strong>: depois de um tempo de espera, um número limitado de chamadas de teste decide se o circuito fecha de novo ou volta a abrir.</li></ul>{pic("circuit-breaker-states-pt", o, 587)}</div></div>'''
html = f'''<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Estúdio da fonte</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600;700&family=IBM+Plex+Sans+Condensed:wght@400;600;700&family=IBM+Plex+Mono:wght@400;600;700&family=IBM+Plex+Serif:wght@600;700&display=block"><style>{CSS}</style><main>
<span class="tag">Exploração: nada daqui é publicado</span><h1>A fonte das imagens</h1><p>O site já usa IBM Plex. As imagens e os vídeos ainda usam Source. São imagens reais do blog, com as mesmas medidas; só a fonte muda.</p>
<section><h2>1. Na página, junto do texto do site</h2><div class="row">{page("hoje")}{page("plex")}</div></section>
<section><h2>2. Capa</h2>{row("circuit-breaker-card", 416)}<div style="height:22px"></div>{row("solid-path-card", 416)}</section>
<section><h2>3. Diagrama com código</h2>{row("circuit-breaker-sequence-pt", 416)}</section>
<section><h2>4. Diagrama de fluxo no celular, no tamanho real</h2>{row("dead-letter-path-pt-standing", 343)}</section>
<section><h2>5. Imagem de compartilhamento</h2>{row("og-headline", 637, ("hoje", "plex"))}</section></main></html>'''
open(os.path.join(HERE, "studio-board.html"), "w").write(html)
