"""Exploration only (DIV-2): writes studio-board.html from draw.py.

Run from the repository root: python3 docs/spikes/2026-12-11-motherboard-studio/build.py
"""
import draw as d

NAMES = {"pecas": ("A", "Peça real"), "icone": ("B", "Ícone no chip"), "mecanismo": ("C", "Mecanismo na trilha")}
ABOUT = {
    "pecas": dict(
        idea="Cada componente é uma peça que existe numa placa, escolhida porque o trabalho dela é parecido com o do padrão. A fila é um pente de memória, o circuit breaker é o disjuntor do quadro de luz, o sistema externo é a porta de rede com o cabo saindo da placa.",
        parts="Client: plugue que entra · aplicação: chip com pinos nos quatro lados · fila: pente de memória, uma célula por mensagem · DLQ: pente preso pelas travas · sistema externo: porta de rede · contador: chip pequeno · espera: bateria do relógio.",
        good="É a que mais parece uma placa. Disjuntor, pente, plugue e porta são objetos do dia a dia.",
        weak="Nem todo padrão tem uma peça conhecida. O filtro (bobina) e o tradutor (transformador) pedem que a pessoa entenda de eletrônica.",
        cost="Uma peça nova desenhada para cada padrão.",
        bg="Placa cheia: cobre gravado, capacitores e resistores, sempre fora do caminho da mensagem.",
        refs=[("Motherboard por dentro (O'Reilly)", "https://www.oreilly.com/library/view/building-the-perfect/0596006632/ch01s05.html"), ("Como identificar componentes de uma placa (Wevolver)", "https://www.wevolver.com/article/circuit-board-components-identification-a-comprehensive-guide")]),
    "icone": dict(
        idea="Tudo é o mesmo chip. O que muda é o ícone gravado nele, e para os padrões EIP são os ícones do livro de Hohpe e Woolf, que o signwright já tem redesenhados.",
        parts="Um módulo só, com pinos dos dois lados. Client: computador · aplicação: janela de código · fila: cano com mensagens · DLQ: cano com fundo fechado · sistema externo: servidor · contador: banco · espera: relógio.",
        good="É a mais consistente e a mais barata: 34 ícones já existem no signwright; aqui eles aparecem sem as cores.",
        weak="A silhueta é sempre a mesma, então de longe tudo parece igual. A pessoa precisa ler o ícone, e o ícone fica pequeno no celular.",
        cost="Só o ícone do Circuit Breaker é novo; ele não está no livro.",
        bg="Placa média: grade, furos e poucos capacitores.",
        refs=[("Enterprise Integration Patterns, catálogo de ícones", "https://www.enterpriseintegrationpatterns.com/patterns/messaging/"), ("Folha de ícones do signwright", "../2026-12-03-seven-eip-icons/icons-sheet.png")]),
    "mecanismo": dict(
        idea="O padrão não é uma caixa: é o que acontece com a trilha. O circuit breaker abre a trilha, o roteador é um desvio, a DLQ é um ramal sem saída. Você vê a mensagem passando, parando ou mudando de forma.",
        parts="Client e sistema externo: bandeiras que entram e saem, como num esquema elétrico · aplicação: só um contorno impresso na placa · fila: a trilha alarga e as mensagens esperam · DLQ: ramal com batente · contador: banco · espera: relógio.",
        good="Mostra o que o padrão faz, e combina com vídeo, porque cada padrão já é um movimento.",
        weak="É a que menos parece uma placa-mãe. Client e sistema externo têm a mesma forma, e o Idempotent Receiver precisa de muitas partes para ser entendido.",
        cost="Cada padrão precisa do desenho e da animação próprios.",
        bg="Placa quieta: só a grade e os furos.",
        refs=[("Símbolos de esquema elétrico", "https://wikiwand.com/en/articles/Schematic_symbol"), ("Flow Marbles: operadores vistos pelo que fazem com cada bolinha", "https://github.com/rougsig/flowmarbles")]),
}

CSS = """
@font-face{font-family:"Source Sans 3";src:url(../../../fonts/SourceSans3-Regular.ttf);font-weight:400}
@font-face{font-family:"Source Sans 3";src:url(../../../fonts/SourceSans3-Bold.ttf);font-weight:700}
@font-face{font-family:"Source Code Pro";src:url(../../../fonts/SourceCodePro-Bold.ttf);font-weight:700}
*{box-sizing:border-box}body{margin:0;background:#fff;color:#121212;font:400 18px/1.55 "Source Sans 3",sans-serif}
main{max-width:1240px;margin:0 auto;padding:40px 24px 80px}h1{font-size:40px;line-height:1.1;margin:8px 0 12px}h2{font-size:28px;line-height:1.2;margin:64px 0 8px}h3{font-size:20px;margin:24px 0 8px}
p,ul,ol{max-width:72ch;margin:8px 0}li{margin:4px 0}.tag{display:inline-block;border:2px solid #121212;border-radius:6px;padding:2px 10px;font-weight:700;font-size:15px}
.g2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:16px;margin:16px 0}
figure{margin:0}figure svg,figure img{display:block;width:100%;height:auto}figcaption{font-size:16px;color:#5C5852;margin-top:6px}
.today{max-width:640px;margin:16px 0}.phones{display:flex;flex-wrap:wrap;gap:20px;margin:16px 0}.phones figure{width:min(100%,390px)}.gray svg{filter:grayscale(1)}.nolbl .lbl{display:none}
details{border:2px solid #121212;border-radius:8px;padding:10px 16px;margin:12px 0}summary{cursor:pointer;font-weight:700}
dl{display:grid;grid-template-columns:150px 1fr;gap:6px 16px;max-width:90ch;margin:12px 0}dt{font-weight:700}dd{margin:0}a{color:#121212}
.scroll{overflow-x:auto}table{border-collapse:collapse;margin:16px 0;min-width:760px}td,th{text-align:left;vertical-align:top;border-bottom:1px solid #D7D1C5;padding:10px 14px 10px 0}
@media(max-width:560px){dl{grid-template-columns:1fr}dd{margin-bottom:8px}}
"""


def fig(svg, cap, cls=""):
    return f'<figure class="{cls}">{svg}<figcaption>{cap}</figcaption></figure>'


def blind(k):
    letter, _ = NAMES[k]
    ans = "".join(f"<li>{n}</li>" for n, _f in d.TILES[k])
    return f"<h3>Direção {letter}</h3>" + fig(d.tiles(k, "claro"), "Oito padrões, sem nome.") + f"<details><summary>Ver as respostas da {letter}</summary><ol>{ans}</ol></details>"


def direction(k):
    letter, name = NAMES[k]
    a = ABOUT[k]
    refs = " · ".join(f'<a href="{u}">{t}</a>' for t, u in a["refs"])
    return f"""<h2>{letter}. {name}</h2><p>{a['idea']}</p>
<div class="g2">{fig(d.story_cb(k, 'claro', False), 'O ERP respondeu. Só ele fica verde.')}{fig(d.story_cb(k, 'escuro', True), 'O circuito abriu. O bloqueio está no disjuntor; o ERP guarda só o sinal da falha anterior.')}{fig(d.story_dlq(k, 'claro'), 'A mensagem foi para a DLQ: o laranja está nela, não na fila.')}{fig(d.story_dlq(k, 'escuro'), 'A mesma cena no escuro.')}</div>
<dl><dt>Componentes</dt><dd>{a['parts']}</dd><dt>Fundo</dt><dd>{a['bg']}</dd><dt>Ponto forte</dt><dd>{a['good']}</dd><dt>Ponto fraco</dt><dd>{a['weak']}</dd><dt>Custo</dt><dd>{a['cost']}</dd><dt>Referências</dt><dd>{refs}</dd></dl>"""


def phones():
    out = ""
    for k, (letter, name) in NAMES.items():
        out += f'<h3>{letter}. {name}</h3><div class="phones">' + fig(d.story_cb(k, "escuro", True), "Circuito aberto", "gray nolbl") + fig(d.story_dlq(k, "claro"), "Mensagem na DLQ", "gray nolbl") + "</div>"
    return out


html = f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Estúdio da placa, rodada 1 (exploração)</title><style>{CSS}</style></head><body><main>
<span class="tag">Exploração: nada daqui é publicado</span>
<h1>Estúdio da placa, rodada 1</h1>
<p>O laranja deixou de marcar o padrão na placa (ADR 0017). Agora é a forma que precisa dizer o que cada coisa é. São três direções, com as mesmas duas histórias, as mesmas cores e os mesmos nomes.</p>
<h3>O que os vídeos precisam</h3>
<ul><li>Componentes: quem chama, aplicação, fila, DLQ, sistema externo, contador e espera.</li><li>Padrões dos vídeos feitos e dos próximos: Circuit Breaker, Idempotent Receiver, Dead Letter Channel, Correlation Identifier, Publish-Subscribe, roteador, filtro e tradutor.</li><li>Entender sem prestar atenção ao detalhe, num celular, com o fundo de placa sem poluir.</li></ul>
<div class="today">{fig('<img src="../2026-12-09-integration-circuit/evidence/cb-scene-open.png" alt="Quadro atual do vídeo do Circuit Breaker">', 'Hoje: quase tudo é uma caixa arredondada, e a cor da borda diz o que cada uma é.')}</div>
<h2>Primeiro, um teste sem nomes</h2>
<p>Antes de ler o resto, tente dizer o que cada desenho faz. Não precisa acertar o nome do padrão; vale "esse separa", "esse bloqueia". Depois abra as respostas. A ordem muda em cada direção.</p>
{blind('pecas')}{blind('icone')}{blind('mecanismo')}
{direction('pecas')}{direction('icone')}{direction('mecanismo')}
<h2>No celular, sem nomes e sem cor</h2>
<p>As cenas a 390 px de largura, em cinza e sem rótulos. A pergunta é se você ainda vê onde a mensagem parou e quem é a fila. Com rótulo, os nomes ficam com 10,6 px nessa largura; no estúdio anterior eram 6 px.</p>
{phones()}
<h2>Lado a lado</h2>
<div class="scroll"><table><tr><th></th><th>A. Peça real</th><th>B. Ícone no chip</th><th>C. Mecanismo na trilha</th></tr>
<tr><th>A forma responde</th><td>que peça é esta?</td><td>que padrão é este?</td><td>o que acontece com a mensagem?</td></tr>
<tr><th>Cara de placa</th><td>muita</td><td>média</td><td>pouca</td></tr>
<tr><th>Silhuetas diferentes</th><td>sim</td><td>não, só o ícone muda</td><td>sim</td></tr>
<tr><th>Desenho novo por padrão</th><td>uma peça</td><td>quase nenhum</td><td>desenho e animação</td></tr>
<tr><th>Precisa saber antes</th><td>eletrônica, em alguns</td><td>os ícones do livro</td><td>nada, se o movimento for claro</td></tr></table></div>
<h2>O que eu preciso ouvir de você</h2>
<ol><li>No teste sem nomes, em qual direção você acertou mais, e quais desenhos não disseram nada?</li><li>Qual das três tem a cara que você imaginou para a placa?</li><li>O fundo cheio da A está na medida, ou prefere o da B ou o da C?</li><li>Dá para misturar. Por exemplo, os componentes da A com os padrões da C: pente, chip e porta são peças, e o padrão é o que acontece na trilha. Isso te atrai ou confunde?</li></ol>
</main></body></html>"""
(d.HERE / "studio-board.html").write_text(html)
