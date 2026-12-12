"""Writes flow.html: the published diagram, the same content from the generator, the phone version and the scroll."""
import json
import pathlib

from flow import tall, wide

HERE = pathlib.Path(__file__).resolve().parent
load = lambda n: json.loads((HERE / f"{n}.json").read_text())
orders, dlq = load("orders-api-delivery"), load("dlq-path")
CSS = """
@font-face{font-family:"Source Sans 3";src:url(../../../fonts/SourceSans3-Regular.ttf);font-weight:400}
@font-face{font-family:"Source Sans 3";src:url(../../../fonts/SourceSans3-Bold.ttf);font-weight:700}
@font-face{font-family:"Source Code Pro";src:url(../../../fonts/SourceCodePro-Bold.ttf);font-weight:700}
*{box-sizing:border-box}body{margin:0;background:#F6F3EC;color:#121212;font:400 19px/1.6 "Source Sans 3",sans-serif}
.note{background:#121212;color:#F1EEE8;font-size:16px;padding:8px 24px;text-align:center}
main{max-width:928px;margin:0 auto;padding:0 24px 30vh}h1{font-size:clamp(32px,5vw,48px);line-height:1.1;margin:48px 0 16px}h2{font-size:28px;line-height:1.2;margin:72px 0 8px}p{max-width:66ch;margin:0 0 20px}
svg{display:block;width:100%;height:auto}.tall{display:none}.phones{display:flex;gap:40px;flex-wrap:wrap;justify-content:center}.phones div{width:375px;padding:20px 16px;border:2px solid #D7D1C5;border-radius:28px}.phones .tall{display:block}
.tall{max-width:420px;margin:0 auto}.walk .pic{background:#F6F3EC;padding:16px 0;z-index:1}.walk section{padding-top:24px}/* .run: the script is on and the window holds the drawing and its words */.walk.run .pic{position:sticky;top:0}.walk.run section{min-height:62vh}.walk h3{font-size:24px;margin:0}
.walk [data-n],.walk [data-e]{transition:opacity .25s}.walk .off{opacity:.16}
@media(max-width:860px){.figure .wide,.walk .wide{display:none}.figure .tall,.walk .tall{display:block}main{padding:0 16px 30vh}.phones div{padding:0;border:0;width:100%}.walk .pic{padding:0}.walk.run .pic{height:58vh;overflow:hidden}.walk .tall{transition:transform .25s ease-out}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
"""
JS = """
const story=%s,parts=[...document.querySelectorAll('.walk section')],bits=[...document.querySelectorAll('.walk [data-n],.walk [data-e]')];
const tall=document.querySelector('.walk .tall'),box=document.querySelector('.walk .pic'),limit=(v,a,b)=>Math.min(b,Math.max(a,v));let now=-1;
const walk=document.querySelector('.walk'),big=walk.querySelector('.wide');
const fits=()=>{const h=big.getBoundingClientRect().height;walk.classList.toggle('run',h?h+32<innerHeight*.72:innerHeight>520)};
const run=()=>{
  if(!walk.classList.contains('run')){now=-1;bits.forEach(b=>b.classList.remove('off'));tall.style.transform='';return}
  const edge=box.getBoundingClientRect().bottom,line=edge+(innerHeight-edge)*.6;let k=0;
  parts.forEach((p,i)=>{if(p.getBoundingClientRect().top<=line)k=i});
  if(k!==now){now=k;const on=new Set(story[k]);bits.forEach(b=>b.classList.toggle('off',b.dataset.n?!on.has(b.dataset.n):!b.dataset.e.split(' ').every(v=>on.has(v))))}
  const s=tall.getBoundingClientRect();if(!s.height)return;
  // On a phone the standing drawing slides, so the part being read goes through the window from its first box to its last.
  const at=story[k].map(n=>tall.querySelector(`[data-n="${n}"]`).getBoundingClientRect()),top=Math.min(...at.map(r=>r.top))-s.top-40,low=Math.max(...at.map(r=>r.bottom))-s.top+24-box.clientHeight;
  const r=parts[k].getBoundingClientRect();let p=limit((line-r.top)/r.height*1.8-.4,0,1);if(at[0].top>at[at.length-1].top)p=1-p;
  const y=low>top?top+(low-top)*p:(top+low)/2;
  tall.style.transform=`translateY(${-limit(y,0,Math.max(0,s.height-box.clientHeight))}px)`;
};
let tick=0;const ask=()=>{if(!tick)tick=requestAnimationFrame(()=>{tick=0;run()})};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{fits();ask()});fits();run();
"""
walk = "".join(f'<section><h3>{s["title"]}</h3><p>{s["text"]}</p></section>' for s in orders["story"])
(HERE / "flow.html").write_text(f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Diagramas de fluxo (teste)</title><style>{CSS}</style></head><body><div class="note">Teste: nada daqui está publicado.</div><main>
<h1>Um arquivo, o diagrama inteiro</h1><p>Quem escreve diz as raias, as colunas e as ligações. O programa calcula tamanhos, posições e linhas.</p>
<h2>Entrega do mulesoft-orders-api: hoje</h2><div><img src="today-orders.svg" alt="{orders["title"]}, versão publicada" style="width:100%;max-width:800px"></div>
<h2>A mesma entrega, pelo gerador</h2><div class="figure">{wide(orders)}{tall(orders)}</div>
<h2>Dead Letter Channel: hoje</h2><div><img src="today-dlq.svg" alt="{dlq["title"]}, versão publicada" style="width:100%;max-width:800px"></div>
<h2>O mesmo caminho, pelo gerador</h2><div class="figure">{wide(dlq)}{tall(dlq)}</div>
<h2>No celular</h2><p>O mesmo arquivo, desenhado em pé. Nada encolhe.</p><div class="phones"><div>{tall(orders)}</div><div>{tall(dlq)}</div></div>
<h2>E com a rolagem</h2><p>O texto passa e o diagrama acende a parte que ele explica.</p><div class="walk"><div class="pic">{wide(orders)}{tall(orders)}</div>{walk}</div>
</main><script>{JS % json.dumps([s["nodes"] for s in orders["story"]])}</script></body></html>""")
