"""Exploration (DIV-2): how the words of every published image fit in another family.
For each text: the smallest shape that holds it in Source must still hold it in the candidate; a text with no shape
must not run into another text or leave the image. Chrome loads the candidate's web font from Google Fonts.
Usage: python3 -I measure.py <images.json> <out.json>"""
import json, re, subprocess, sys, os, html as H
imgs = json.load(open(sys.argv[1])); here = os.path.dirname(os.path.abspath(__file__)); fonts = os.path.normpath(os.path.join(here, "../../../fonts"))
W = os.path.dirname(os.path.abspath(sys.argv[2]))
face = lambda f, w, n: f"@font-face{{font-family:'{f}';font-weight:{w};src:url('file://{fonts}/{n}')}}"
css = face("Source Sans 3", "100 549", "SourceSans3-Regular.ttf") + face("Source Sans 3", "550 799", "SourceSans3-Bold.ttf") + face("Source Sans 3", "800 900", "SourceSans3-Black.ttf") + face("Source Code Pro", "100 549", "SourceCodePro-Regular.ttf") + face("Source Code Pro", "550 900", "SourceCodePro-Bold.ttf") + face("Source Serif 4", "100 900", "SourceSerif4-Bold.ttf")
LINK = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600;700&family=IBM+Plex+Sans+Condensed:wght@400;600;700&family=IBM+Plex+Mono:wght@400;600;700&family=IBM+Plex+Serif:wght@600;700&display=block"
JS = r"""
const C={plex:{sans:'IBM Plex Sans',k:1},plex94:{sans:'IBM Plex Sans',k:.94},cond:{sans:'IBM Plex Sans Condensed',k:1}};
const box=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]};
const inside=(a,b,t=0)=>a[0]>=b[0]-t&&a[2]<=b[2]+t&&a[1]>=b[1]-t&&a[3]<=b[3]+t;
const hit=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>4;
const area=b=>(b[2]-b[0])*(b[3]-b[1]);
(async()=>{
 const loads=[];for(const f of ['IBM Plex Sans','IBM Plex Sans Condensed','IBM Plex Mono'])for(const w of [400,700])loads.push(document.fonts.load(w+' 20px "'+f+'"'));loads.push(document.fonts.load('700 20px "IBM Plex Serif"'));
 for(const f of ['Source Sans 3','Source Code Pro'])for(const w of [400,700,900])loads.push(document.fonts.load(w+' 20px "'+f+'"'));loads.push(document.fonts.load('700 20px "Source Serif 4"'));
 const got=await Promise.all(loads);const out={faces:got.map(g=>g.length),rows:[]};
 for(const d of document.querySelectorAll('.im')){const svg=d.querySelector('svg');const T=[...svg.querySelectorAll('text')];if(!T.length)continue;
  const S=[...svg.querySelectorAll('rect,circle,ellipse,path,polygon')].filter(e=>!e.closest('defs,clipPath')).map(box);const frame=box(svg);
  const src=T.map(box);const hold=src.map(b=>{const c=S.filter(s=>inside(b,s)&&area(s)<area(frame)*.6).sort((x,y)=>area(x)-area(y));return c[0]});
  const orig=[svg,...svg.querySelectorAll('[font-family],[font-size]')].map(e=>[e,e.getAttribute('font-family'),e.getAttribute('font-size')]);
  const r={name:d.dataset.n,format:d.dataset.f,n:T.length,res:{}};
  for(const [k,c] of Object.entries(C)){
   for(const [e,f,z] of orig){if(f)e.setAttribute('font-family',f.includes('Code')?"'IBM Plex Mono'":f.includes('Serif')?"'IBM Plex Serif'":"'"+c.sans+"'");if(z&&c.k!==1)e.setAttribute('font-size',z*c.k)}
   const now=T.map(box);const bad=[];now.forEach((b,i)=>{if(b[2]-b[0]<1)return;const w=T[i].textContent;
    if(hold[i]?!inside(b,hold[i],.5):!inside(b,frame,.5))bad.push(w);
    else if(!hold[i]&&now.some((o,j)=>j!==i&&hit(b,o)&&!hit(src[i],src[j])))bad.push(w+' (toca outro texto)')});
   const sw=(a)=>a.reduce((s,b)=>s+b[2]-b[0],0);r.res[k]={ratio:+(sw(now)/sw(src)).toFixed(3),bad};
   for(const [e,f,z] of orig){if(f)e.setAttribute('font-family',f);if(z)e.setAttribute('font-size',z)}}
  out.rows.push(r)}
 const p=document.createElement('pre');p.id='o';p.textContent=JSON.stringify(out);document.body.replaceChildren(p);})();
"""
page = f'<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="{LINK}"><style>{css}</style>' + "".join(f'<div class="im" data-n="{i["name"]}" data-f="{i["format"]}">{re.sub(r"<[?]xml[^>]*>", "", i["svg"])}</div>' for i in imgs) + f"<script>{JS}</script>"
open(f"{W}/measure.html", "w").write(page)
dom = subprocess.run(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "--headless=new", "--allow-file-access-from-files", "--virtual-time-budget=30000", "--window-size=1600,1200", "--dump-dom", f"file://{W}/measure.html"], capture_output=True, text=True, timeout=200).stdout
m = re.search(r'<pre id="o">(.*?)</pre>', dom, re.S)
o = json.loads(H.unescape(m.group(1))); json.dump(o, open(sys.argv[2], "w"), ensure_ascii=False)
print("faces", o["faces"]); rows = o["rows"]
for k in ("plex", "plex94", "cond"):
    b = [r for r in rows if r["res"][k]["bad"]]
    print(k, "images with text", len(rows), "| with a word that no longer fits", len(b), "| words", sum(len(r["res"][k]["bad"]) for r in b), "of", sum(r["n"] for r in rows), "| mean width x%.3f" % (sum(r["res"][k]["ratio"] for r in rows) / len(rows)))
