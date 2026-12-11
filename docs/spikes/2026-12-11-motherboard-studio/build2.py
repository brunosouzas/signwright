"""Exploration only (DIV-2): writes studio-board-r2.html from draw2.py.

Run from the repository root: python3 docs/spikes/2026-12-11-motherboard-studio/build2.py
"""
import draw as d
import draw2 as e
from build import CSS, fig

STORIES = [("breaker", "Circuit Breaker", e.breaker, "escuro", "A trilha é o próprio circuito: ela abre, testa e fecha."),
           ("deadletter", "Dead Letter Channel", e.deadletter, "claro", "O desvio para a DLQ só abre quando a memória de entregas enche."),
           ("idempotent", "Idempotent Receiver", e.idempotent, "escuro", "Uma memória e uma cancela: o número já guardado não passa de novo.")]

MORE = """
.player{margin:16px 0 8px;max-width:960px}.stage svg{display:block;width:100%;height:auto}.player[data-theme=claro] .escuro,.player[data-theme=escuro] .claro{display:none}
.cap{font-size:20px;font-weight:700;min-height:62px;margin:12px 0 8px;max-width:60ch}.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
button{font:700 16px "Source Sans 3",sans-serif;background:#fff;color:#121212;border:2px solid #121212;border-radius:8px;padding:10px 16px;min-height:44px;cursor:pointer}button.main{background:#121212;color:#fff;min-width:104px}button:focus-visible,summary:focus-visible,a:focus-visible{outline:3px solid #3B5BDB;outline-offset:2px}
.count{font-size:16px;color:#5C5852;margin-left:4px}.turn{transform-origin:0 0}.ready .turn{transition:transform .4s ease-in-out}.ready .slide{transition:transform .4s ease-in-out}.ready .turn.slow{transition-duration:1.8s}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:20px 16px;margin:16px 0}.tiles b{color:#121212}
@media(prefers-reduced-motion:reduce){.ready .turn,.ready .slide,.ready .turn.slow{transition:none}}
"""

JS = """
document.querySelectorAll('.player').forEach(el=>{
  const steps=JSON.parse(el.querySelector('script').textContent), svgs=[...el.querySelectorAll('svg')], cap=el.querySelector('.cap'), count=el.querySelector('.count'), play=el.querySelector('.main');
  let k=0,p=1,on=false,last=0,hold=0;
  const has=(n,a,v)=>n.getAttribute(a).split(' ').includes(String(v));
  const len=svgs.map(s=>Object.fromEntries([...s.querySelectorAll('[data-path]')].map(n=>[n.dataset.path,n])));
  const paint=()=>{const s=k+1;svgs.forEach((v,i)=>{
    v.querySelectorAll('[data-s]').forEach(n=>{n.style.display=has(n,'data-s',s)?'':'none'});
    v.querySelectorAll('[data-draw]').forEach(n=>{const l=n.firstElementChild,d=has(n,'data-draw',s)&&p<1;l.style.strokeDasharray=d?'1 1':'';l.style.strokeDashoffset=d?1-p:'';l.style.visibility=d&&p<0.01?'hidden':''});
    v.querySelectorAll('.turn').forEach(n=>{n.style.transform='rotate('+n.dataset.a.split(' ')[k]+'deg)'});
    v.querySelectorAll('.slide').forEach(n=>{n.style.transform='translate('+n.dataset.m.split(' ')[k].split(',').map(x=>x+'px').join(',')+')'});
    v.querySelectorAll('[data-packet]').forEach(n=>{const me=n.dataset.packet==s;n.style.display=me?'':'none';if(me){const t=len[i][s],q=t.getPointAtLength(t.getTotalLength()*p);n.setAttribute('transform','translate('+q.x+' '+q.y+')')}});
  })};
  const text=()=>{cap.textContent=steps[k].c;count.textContent='Passo '+(k+1)+' de '+steps.length};
  const go=(n,q)=>{k=(n+steps.length)%steps.length;p=steps[k].m?q:1;hold=0;text();paint()};
  const total=()=>{const n=len[0][k+1];return n?n.getTotalLength()/steps[k].v*1000:1};
  const tick=now=>{if(!on)return;const dt=Math.min(60,now-last);last=now;if(p<1){p=Math.min(1,p+dt/total());paint()}else{hold+=dt;if(hold>steps[k].h+350)go(k+1,0)}requestAnimationFrame(tick)};
  const set=v=>{on=v;play.textContent=v?'Pausar':'Tocar';if(v){last=performance.now();requestAnimationFrame(tick)}};
  play.onclick=()=>{if(!on)go(k,0);set(!on)};
  el.querySelector('.prev').onclick=()=>{set(false);go(k-1,1)};
  el.querySelector('.next').onclick=()=>{set(false);go(k+1,1)};
  el.querySelector('.theme').onclick=()=>{el.dataset.theme=el.dataset.theme=='claro'?'escuro':'claro'};
  const h=location.hash.match(/^#passo=(\\d+)$/);go(h?Math.min(+h[1],steps.length)-1:0,h?1:0);requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('ready')));
});
"""


def player(key, name, make, theme, idea):
    a, b = make("claro"), make("escuro")
    return f"""<h3>{name}</h3><p>{idea}</p><div class="player" id="{key}" data-theme="{theme}"><div class="stage"><div class="claro">{a.live()}</div><div class="escuro">{b.live()}</div></div>
<p class="cap" aria-live="polite"></p><div class="bar"><button class="main">Tocar</button><button class="prev">Anterior</button><button class="next">Próximo</button><button class="theme">Claro ou escuro</button><span class="count"></span></div><script type="application/json">{a.data()}</script></div>"""


tiles = "".join(fig(e.pattern_tile(f, "claro"), f"<b>{n}</b>: {what}") for n, what, f in e.PATTERNS)
phones = "".join(fig(s, c, "gray nolbl") for s, c in ((e.breaker("escuro").still(7), "Circuito aberto"), (e.deadletter("claro").still(9), "Mensagem na DLQ"), (e.idempotent("escuro").still(10), "Pedido repetido")))

html = f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Estúdio da placa, rodada 2 (exploração)</title><style>{CSS}{MORE}</style></head><body><main>
<span class="tag">Exploração: nada daqui é publicado</span>
<h1>Estúdio da placa, rodada 2</h1>
<p>Você escolheu misturar A e C. A regra da mistura ficou assim: <b>o que existe é uma peça; o que acontece é na trilha.</b> Fila, aplicação e sistema externo são peças. O padrão é a trilha que abre, desvia ou fecha.</p>
<h2>As três histórias, em movimento</h2>
<p>Toque cada uma sem ler a legenda na primeira vez. Os números foram encurtados para caber: aqui duas falhas abrem o circuito, um teste fecha e três entregas enchem a memória. Nos artigos, o circuito abre pela taxa de falha e a DLQ recebe a mensagem depois de 10 tentativas.</p>
{"".join(player(*s) for s in STORIES)}
<h2>Onde o padrão mora</h2>
<p>O mesmo passo, de dois jeitos. Na superfície, a trilha passa por cima do chip. Na janela, o chip abre um recorte e você vê a placa por dentro.</p>
<div class="g2">{fig(e.breaker('claro').still(7), '1. Na superfície do chip')}{fig(e.breaker('claro', window=True).still(7), '2. Numa janela do chip')}{fig(e.breaker('escuro').still(7), '1. Na superfície, no escuro')}{fig(e.breaker('escuro', window=True).still(7), '2. Na janela, no escuro')}</div>
<h2>Quanto de placa no fundo</h2>
<div class="g2">{fig(e.deadletter('escuro', 'pecas').still(9), 'Cheio: cobre gravado, capacitores e resistores')}{fig(e.deadletter('escuro', 'icone').still(9), 'Quieto: grade, furos e poucos capacitores')}</div>
<h2>Os oito padrões</h2>
<p>Refiz cinco: o filtro, o Idempotent Receiver, a DLQ, o Correlation Identifier e o Circuit Breaker. Os outros três vieram da C.</p>
<div class="tiles">{tiles}</div>
<h2>No celular, sem nomes e sem cor</h2>
<div class="phones">{phones}</div>
<h2>O que eu preciso ouvir de você</h2>
<ol><li>Tocando sem ler a legenda, você entendeu as três histórias? Em qual se perdeu?</li><li>O padrão fica na superfície do chip ou na janela?</li><li>Fundo cheio ou quieto?</li><li>Algum dos oito padrões não diz nada para você?</li></ol>
</main><script>{JS}</script></body></html>"""
(d.HERE / "studio-board-r2.html").write_text(html)
