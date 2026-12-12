"""Two neutral pages for the outside review: the round 2 board without our verdicts. Writes briefing-*.html here (fonts are relative); render, then delete them."""
import os, re
HERE = os.path.dirname(os.path.abspath(__file__))
html = open(os.path.join(HERE, "studio-board-r2.html")).read()
head = html[:html.index("<main>") + 6]
sec = re.findall(r"<section>.*?</section>", html, re.S)
assert len(sec) == 4


def sub(t, a, b, n=1):
    assert t.count(a) == n, (a, t.count(a))
    return t.replace(a, b)


marks = sec[0] + sec[1]
col = re.sub(r"<br>Medida: [^<]*", "", sec[2])
assert "Medida" not in col
col = sub(col, "3. A cor do stackledger", "3. Opções de cor do stackledger")
col = sub(col, "A cor sozinha não diz metrô; linha com paradas diz. À esquerda o s liso, à direita o s com três estações.", "À esquerda, o s liso. À direita, o s com três estações.")
col = sub(col, "E se o s fosse uma linha com estações?", "Duas versões do s")
col = sub(col, "Índigo, comum em produto de software.", "A cor usada até agora.")
col = sub(col, "Uma das linhas mais conhecidas da cidade.", "A linha que liga Manhattan ao Queens.")
marks = sub(marks, "A porta diz que é tenavu; o que está dentro diz qual conector é. A porta com o t é a marca da família.", "A porta com o t é a marca da família. As outras são os membros dela.")
for a, b in (("#3B5BDB", "#7D8CFF"), ("#0019A8", "#5B7BFF"), ("#9B0056", "#F07DB8"), ("#9A38A1", "#D98AE0")):
    col = sub(col, f"<code>{a}</code>", f"<code>{a}</code>, no escuro <code>{b}</code>")
for n, body in (("marcas", marks), ("cor", col)):
    open(os.path.join(HERE, f"briefing-{n}.html"), "w").write(head + body + "</main></html>")
