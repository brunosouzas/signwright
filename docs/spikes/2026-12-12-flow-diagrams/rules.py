"""Exploration only (DIV-2): the exact layout rules of the flow format (SW-413), tried on the fixtures of the change.

`python3 rules.py <folder of specs> <out.html>` draws every spec, wide and standing, in each language and prints the problems.
Nothing imports it: the format is written in TypeScript in its own change, from design.md D4 to D6, which this file proved.
"""
import itertools, html, flow as f
from flow import INK, MUTED, BG, LANE, STATE, ICON, REG, BOLD, MONO
ICON.update({"decision":"M0,-10 L10,0 L0,10 L-10,0 z",
 "store":"M-8,-6 a8,3.2 0 1 0 16,0 a8,3.2 0 1 0 -16,0 M-8,-6 V6 a8,3.2 0 0 0 16,0 V-6",
 "exchange":"M-10,0 H-2 M-2,0 L8,-7 M-2,0 H8 M-2,0 L8,7 M5,-8.5 l4,.8 l-1.6,3.6 M6,-2.6 l3,2.6 l-3,2.6 M5,8.5 l4,-.8 l-1.6,-3.6"})
ICON["application"]=ICON["chip"]; ICON["done"]=ICON["check"]
NAME,NOTE,LINK=16,14,"#5C5852"
def chars(s):
    out,code=[],False
    for c in s:
        if c=="`": code=not code
        else: out.append((c,code))
    return out
def wid(cs,size,bold): return sum((MONO if k else BOLD if bold else REG).width(c,size) for c,k in cs)
def strip(cs):
    while cs and cs[-1][0]==" ": cs=cs[:-1]
    return cs
def split(s,room,size,bold,after=" -/",rows=None,most=3):
    """Fewest rows that fit; then fewest breaks that are not after a space; then the narrowest widest row; then the first."""
    cs=chars(s); cuts=[i+1 for i,(c,_) in enumerate(cs[:-1]) if c in after]
    for n in ([rows] if rows else range(1,most+1)):
        best=None
        for c in itertools.combinations(cuts,n-1):
            p=[0,*c,len(cs)]; rs=[strip(cs[a:b]) for a,b in zip(p,p[1:])]
            if n>1 and min(map(len,rs))<3: continue
            w=max(wid(r,size,bold) for r in rs)
            if w>room: continue
            key=(sum(cs[i-1][0]!=" " for i in c),w,c)
            if best is None or key<best[0]: best=(key,rs)
        if best: return best[1]
    return None
def put(x,y,cs,size,bold,fill,anchor="start",halo=None):
    runs="".join(f'<tspan{" font-family=\"Source Code Pro\"" if k else ""}>{html.escape("".join(c for c,_ in g))}</tspan>' for k,g in itertools.groupby(cs,lambda t:t[1]))
    h=f' stroke="{halo}" stroke-width="5" paint-order="stroke" stroke-linejoin="round"' if halo else ""
    return f'<text xml:space="preserve" x="{x:.1f}" y="{y:.1f}" font-family="\'Source Sans 3\',sans-serif" font-size="{size}" font-weight="{700 if bold else 400}" fill="{fill}" text-anchor="{anchor}"{h}>{runs}</text>'
ROOM=lambda n:(45 if n.get("icon") else 14)+14
def box_h(base,n,rows,notes): return max(base,(len(rows)*20+len(notes)*18)+ (20 if notes else 36))
def node(n,b,rows,notes,main):
    x,y,w,h=b; out=f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h}" rx="12" fill="#fff" stroke="{INK}" stroke-width="{2.6 if main else 1.8}"/>'
    ic=n.get("icon"); held=n.get("state") and ic=="queue"; cy=y+h/2
    if held: out+=f'<path transform="translate({x+25:.1f} {cy})" d="M3.5,-7 h6.5 v14 h-6.5 z" fill="{STATE[n["state"]][0]}"/>'
    if ic: out+=f'<path transform="translate({x+25:.1f} {cy})" d="{ICON[ic]}" fill="none" stroke="{INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    tall=len(rows)*20+len(notes)*18; t=cy-tall/2
    tx,an=(x+45,"start") if ic else (x+w/2,"middle")
    for i,r in enumerate(rows): out+=put(tx,t+15.5+20*i,r,NAME,True,INK,an)
    for i,r in enumerate(notes): out+=put(tx,t+20*len(rows)+13+18*i,r,NOTE,False,MUTED,an)
    if n.get("state"):
        col,sign=STATE[n["state"]]; half='<path d="M0,-5.5 A5.5,5.5 0 0 1 0,5.5 Z" fill="#121212"/><circle r="5.5" fill="none" stroke="#121212" stroke-width="2"/>'
        pl=f"{x+35:.1f} {cy-14:.1f}) scale(.6" if held else f"{x+w-6:.1f} {y+4:.1f}"
        out+=f'<g transform="translate({pl})"><circle r="13" fill="{"#fff" if held else col}" stroke="{INK}" stroke-width="2"/>'+(f'<path d="{sign}" fill="none" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' if sign else half)+"</g>"
    return out
def line(p,e,main):
    return f.link(p,{"from":"a","to":"b","back":e.get("back")},main).replace(f.LINE,LINK)
segs=lambda p:list(zip(p,p[1:]))
def cross(r,s):
    (x,y,w,h),((x1,y1),(x2,y2))=r,s
    return max(x1,x2)>x and min(x1,x2)<x+w and max(y1,y2)>y and min(y1,y2)<y+h
def touch(a,b): return a[0]<b[0]+b[2] and b[0]<a[0]+a[2] and a[1]<b[1]+b[3] and b[1]<a[1]+a[3]
def words_at(e,x,y,anchor,wrap):
    """Rows of a link's words from their first base line; each with its rectangle."""
    out=[]
    for i,s in enumerate(e["words"]):
        rs=split(s,wrap,NOTE,i==0,after=" ") or [chars(s)]
        for r in rs:
            w=wid(r,NOTE,i==0); left=x if anchor=="start" else x-w if anchor=="end" else x-w/2
            out.append((r,i==0,x,y,anchor,(left-2,y-11,w+4,15))); y+=18
    return out
def wide(spec):
    N={n["id"]:n for n in spec["nodes"]}; lanes=spec["lanes"]; on=set(zip(spec["main"],spec["main"][1:])); main=set(spec["main"]); out=[]
    P=lambda n:(n["lane"],n.get("row",0))
    cols=sorted({n["col"] for n in spec["nodes"]}); C={c:i for i,c in enumerate(cols)}; k={i:1 for i in N}
    def names(n): return split(n["name"],1e9,NAME,True,rows=k[n["id"]])
    def need(n): return ROOM(n)+max(max(wid(r,NAME,True) for r in names(n)),wid(chars(n.get("note","")),NOTE,False))
    space=[44]*len(cols); back_out=False
    for e in spec["links"]:
        a,b=N[e["from"]],N[e["to"]]
        if e.get("words") and abs(C[a["col"]]-C[b["col"]])==1 and P(a)==P(b):
            i=min(C[a["col"]],C[b["col"]]); space[i]=max(space[i],34+max(wid(chars(s),NOTE,j==0) for j,s in enumerate(e["words"])))
        if e.get("back") and a["col"]!=b["col"] and P(a)!=P(b): back_out=True
    side=38 if back_out else 4
    while True:
        cw=[max(need(n) for n in spec["nodes"] if C[n["col"]]==c) for c in range(len(cols))]
        right=max([4+44+sum(cw)+sum(space[:-1])]+[48+wid(chars(l["name"]),15,True) for l in lanes if l.get("name")]); W=right+side
        if W<=933: break
        done=False
        for c in sorted(range(len(cols)),key=lambda c:-cw[c]):
            t=[n for n in spec["nodes"] if C[n["col"]]==c and need(n)==cw[c]]
            was=dict(k)
            for n in t: k[n["id"]]+=1
            if all(k[n["id"]]<=3 and names(n) for n in t) and max(need(n) for n in t)<cw[c]-1: done=True; break
            k.update(was)
        if not done: out.append(f"nodes: the wide drawing is {W:.0f} wide, at most 933"); break
    y=4+(34 if back_out else 0 if lanes[0].get("name") else 18); ys={}; bands=""; tags=[]; panel={}
    for l in lanes:
        rows=sorted({n.get("row",0) for n in spec["nodes"] if n["lane"]==l["id"]})
        if not rows: continue
        top=y; y+=46 if l.get("name") else 0
        for r in rows:
            h=max(box_h(60,n,names(n),[1] if n.get("note") else []) for n in spec["nodes"] if P(n)==(l["id"],r)); ys[(l["id"],r)]=(y,h); y+=h+52
        y-=52
        if l.get("name"):
            y+=22; 
            tags.append((l,top)); panel[l["id"]]=(4,top,right-4,y-top)
        y+=60
    H=y-60+(4 if lanes[-1].get("name") else 22); xs=[26+sum(cw[:c])+sum(space[:c]) for c in range(len(cols))]
    B={i:(xs[C[n["col"]]],ys[P(n)][0],cw[C[n["col"]]],ys[P(n)][1]) for i,n in N.items()}
    used=[]; pairs={(e["from"],e["to"]) for e in spec["links"]}
    def bad(p,e):
        for s in segs(p):
            (x1,y1),(x2,y2)=s
            for i,b in B.items():
                m=-2 if i in (e["from"],e["to"]) else 8
                if cross((b[0]-m,b[1]-m,b[2]+2*m,b[3]+2*m),s): return True
            for (u1,v1),(u2,v2) in used:
                if x1==x2 and u1==u2 and abs(x1-u1)<12 and min(max(y1,y2),max(v1,v2))-max(min(y1,y2),min(v1,v2))>2: return True
                if y1==y2 and v1==v2 and abs(y1-v1)<12 and min(max(x1,x2),max(u1,u2))-max(min(x1,x2),min(u1,u2))>2: return True
        return False
    def ways(e):
        (ax,ay,aw,ah),(bx,by,bw,bh)=B[e["from"]],B[e["to"]]; ac,am,bc,bm=ax+aw/2,ay+ah/2,bx+bw/2,by+bh/2
        sx=1 if bx>ax else -1; sy=1 if by>ay else -1; A=ax+aw if sx>0 else ax; Bx=bx if sx>0 else bx+bw; Ay=ay+ah if sy>0 else ay; By=by if sy>0 else by+bh
        row,col=am==bm,ax==bx; c=[]
        if row: c+=[[(A,am),(Bx,bm)]]
        if col: c+=[[(ac+d,Ay),(ac+d,By)] for d in ((-26*sy,26*sy) if (e["to"],e["from"]) in pairs else (0,-28,28))]
        if e.get("back") and not row and not col: c+=[[(ax+aw,am),(right+18,am),(right+18,12),(bc+d,12),(bc+d,by)] for d in (0,-24,24)]
        if not row and not col:
            c+=[[(A,am),(bc+d,am),(bc+d,By)] for d in (0,-24,24)]
            c+=[[(A,am),(Bx-sx*d,am),(Bx-sx*d,bm),(Bx,bm)] for d in (30,42,18)]
            c+=[[(ac+d,Ay),(ac+d,bm),(Bx,bm)] for d in (0,-24,24)]
            c+=[[(ac+a,Ay),(ac+a,By-sy*26),(bc+d,By-sy*26),(bc+d,By)] for a in (0,-24,24) for d in (0,-24,24)]
        if row: c+=[[(ac+d,ay+ah),(ac+d,ay+ah+g),(bc+q,by+bh+g),(bc+q,by+bh)] for g in (34,44) for d in (0,-24,24) for q in (0,-24,24)]
        c+=[[(ax+aw,am),(right+d,am),(right+d,bm),(bx+bw,bm)] for d in (18,32)]
        return c
    al=lambda e:B[e["from"]][0]==B[e["to"]][0] or B[e["from"]][1]==B[e["to"]][1]
    strips=tags
    while True:  # a name that has to move may need a wider panel, and the ways outside the panels move with it
        way={}; used[:]=[]; lost=[]
        for e in sorted(spec["links"],key=lambda e:not al(e)):
            p=next((p for p in ways(e) if not bad(p,e)),None)
            if not p: lost.append(f'links[{spec["links"].index(e)}]: no free way from {e["from"]} to {e["to"]}'); continue
            way[id(e)]=p; used+=segs(p)
        tags=[]; wants=right
        for l,top in strips:
            n=wid(chars(l["name"]),15,True); x=26
            while over:=[max(a[0],b[0]) for p in way.values() for a,b in segs(p) if cross((x-12,top+17,n+24,17),(a,b)) and max(a[0],b[0])<right]: x=max(over)+12.5
            tags.append((l["id"],(x-2,top+17,n+4,17),l["name"],x,top)); wants=max(wants,x+n+22)
        if wants<=right+.1: break
        right=wants
    out+=lost
    for i,(_,t,nm,x,top) in enumerate(tags): bands+=f'<rect x="4" y="{top}" width="{right-4:.1f}" height="{panel[tags[i][0]][3]}" rx="18" fill="{LANE}"/>'+put(x,top+30,chars(nm),15,True,MUTED)
    tags=[t[:2] for t in tags]
    W=max([right+side]+[x+20 for p in way.values() for x,_ in p]); H=max([H]+[y_+20 for p in way.values() for _,y_ in p])
    if W>933 and not out: out.append(f"nodes: the wide drawing is {W:.0f} wide, at most 933")
    said=[]; text=links=""
    for e in spec["links"]:
        p=way.get(id(e))
        if not p: continue
        links+=line(p,e,(e["from"],e["to"]) in on)
        if not e.get("words"): continue
        (x1,y1),(x2,y2)=p[0],p[1]; c=[]
        if y1==y2:
            s=1 if x2>x1 else -1; mid=len(p)==2
            X,an=((x1+x2)/2-4*s,"middle") if mid else (x1+14*s,"start" if s>0 else "end")
            a=words_at({"words":e["words"][:1]},X,y1-10,an,1e9); b=words_at({"words":["",*e["words"][1:]]},X,y1+4,an,abs(x2-x1)-20 if mid else 1e9)[1:] if len(e["words"])>1 else []
            c=[a+b]; c.append(words_at(e,X,y1+20,an,1e9))
        else:
            lo,hi=min(y1,y2),max(y1,y2)
            if len(p)==2:
                for P_ in (panel.get(N[e["from"]]["lane"]),panel.get(N[e["to"]]["lane"])):  # the gap between the two lanes
                    if P_ and N[e["from"]]["lane"]!=N[e["to"]]["lane"]:
                        if P_[1]<=lo<=P_[1]+P_[3]: lo=P_[1]+P_[3]
                        if P_[1]<=hi<=P_[1]+P_[3]: hi=P_[1]
            for wrap in (1e9,220,150):
                for X,an in ((x1+12,"start"),(x1-12,"end")):
                    t=words_at(e,X,0,an,wrap); dy=(lo+hi)/2-(len(t)-1)*9+5
                    c.append([(r,b,x,y+dy,q,(z[0],z[1]+dy,z[2],z[3])) for r,b,x,y,q,z in t])
        if len(p)>2:
            (u1,v1),(u2,v2)=max(segs(p),key=lambda q:abs(q[0][0]-q[1][0])); m=(u1+u2)/2
            for dy in (-10-18*(len(e["words"])-1),19): c.append(words_at(e,m,v1+dy,"middle",1e9))
        def clash(t):
            for *_,z in t:
                if z[0]<4 or z[0]+z[2]>W-4 or z[1]<0 or z[1]+z[3]>H: return "the frame"
                for i,b in B.items():
                    if touch(z,b): return f"the box {i}"
                for i,b in tags:
                    if touch(z,b): return f"the lane {i}"
                for o,b in said:
                    if touch(z,b): return f"the words of {o}"
                for q,p2 in way.items():
                    if q!=id(e) and any(cross(z,s) for s in segs(p2)): return "a link"
            return None
        t=next((t for t in c if not clash(t)),None)
        if t is None: out.append(f'links[{spec["links"].index(e)}]: words touch {clash(c[0])}'); t=c[0]
        for r,b,x,yy,an,z in t: said.append((f'{e["from"]}-{e["to"]}',z)); text+=put(x,yy,r,NOTE,b,INK if b else MUTED,an)
    body="".join(node(n,B[i],names(n),[chars(n["note"])] if n.get("note") else [],i in main) for i,n in N.items())
    F=max(800,W); dx=(F-W)/2
    return out,f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-dx:.1f} 0 {F:.0f} {H:.0f}" width="{F:.0f}" height="{H:.0f}"><rect x="{-dx:.1f}" width="{F:.0f}" height="{H}" fill="{BG}"/>{bands}{links}{body}{text}</svg>',F,H
def standing(spec,W=343):
    N={n["id"]:n for n in spec["nodes"]}; lanes=[l["id"] for l in spec["lanes"]]; name={l["id"]:l.get("name") for l in spec["lanes"]}; out=[]
    on=set(zip(spec["main"],spec["main"][1:])); main=set(spec["main"])
    order=sorted(spec["nodes"],key=lambda n:lanes.index(n["lane"])); rank={n["id"]:i for i,n in enumerate(order)}; rails={"left":[],"right":[]}; way={}
    for e in sorted(spec["links"],key=lambda e:abs(rank[e["to"]]-rank[e["from"]])):
        la,lb=N[e["from"]]["lane"],N[e["to"]]["lane"]
        if rank[e["to"]]==rank[e["from"]]+1 and (la==lb or not(name[la] or name[lb])): way[id(e)]=None; continue
        s="left" if (e["from"],e["to"]) in on else "right"; a,b=sorted((rank[e["from"]],rank[e["to"]]))
        for k,u in enumerate(rails[s]):
            if all(b<p or a>q or e["to"]==t or e["from"]==g for p,q,g,t in u): break
        else: k=len(rails[s]); rails[s].append([])
        rails[s][k].append((a,b,e["from"],e["to"])); way[id(e)]=(s,k)
    if len(rails["left"])+len(rails["right"])>6: out.append("links: too many rails")
    gl,gr=14+16*len(rails["left"]),14+16*len(rails["right"]); x=gl+10; w=W-gl-gr-20; room=w-60
    labelled=[e for e in spec["links"] if e.get("words")]
    many=lambda i:sum(way[id(e)] is not None and way[id(e)][0]=="right" and e["from"]==i for e in labelled)>1
    above={i:[] for i in N}; under={i:[] for i in N}; first={}
    for n in order: first.setdefault(n["lane"],n["id"])
    for e in labelled:
        r=way[id(e)]
        la,lb=N[e["from"]]["lane"],N[e["to"]]["lane"]; enter=first[lb] if la!=lb and name[lb] and rank[e["from"]]<rank[first[lb]] else e["to"]
        (above[enter] if r is None or r[0]=="left" or many(e["from"]) else under[e["from"]]).append(e)
    y=4 if name[lanes[0]] else 22; B={}; bands=heads=text=links=""; last=None; top=None; said=[]
    def close(y):
        nonlocal bands
        bands+=f'<rect x="{gl-2}" y="{top}" width="{W-gl-gr+4}" height="{y-top}" rx="16" fill="{LANE}"/>'
    for n in order:
        new=n["lane"]!=last; prev=order[rank[n["id"]]-1]["id"] if B else None
        if new and top is not None: y+=16; close(y); top=None
        if B:
            L=[e for e in above[n["id"]] if way[id(e)] is None or way[id(e)][0]=="left"]; R=under[prev]+[e for e in above[n["id"]] if e not in L]
            g=0
            yl=yr=y+20
            for e in L:
                t=words_at(e,x+(45 if way[id(e)] is None else 0),yl,"start",w-45)
                for q in t: text+=put(q[2],q[3],q[0],NOTE,q[1],INK if q[1] else MUTED); said.append((e,q[5]))
                yl=t[-1][3]+18
            for e in R:
                t=words_at(e,x+w,yr,"end",w)
                # beside the left words when both fit, else under them
                if any(touch(q[5],z) for q in t for _,z in said): yr=max(yl,yr); t=words_at(e,x+w,yr,"end",w-30)
                for q in t: text+=put(q[2],q[3],q[0],NOTE,q[1],INK if q[1] else MUTED,"end"); said.append((e,q[5]))
                yr=t[-1][3]+18
            y=max(y+30,yl-6 if L else 0,yr-6 if R else 0)
        if new and name[n["lane"]]:
            if wid(chars(name[n["lane"]]),15,True)>w: out.append(f'lanes[{lanes.index(n["lane"])}].name: does not fit the standing drawing')
            top=y; heads+=put(x,y+27,chars(name[n["lane"]]),15,True,MUTED); y+=42
        last=n["lane"]; rs=split(n["name"],w-ROOM(n),NAME,True); ns=split(n["note"],w-ROOM(n),NOTE,False,after=" ") if n.get("note") else []
        if rs is None or ns is None: out.append(f'{n["id"]}: does not fit'); rs=rs or [chars(n["name"])]; ns=ns or []
        h=box_h(56,n,rs,ns); B[n["id"]]=(x,y,w,h); n["_"]=(rs,ns); y+=h
    last_under=under[order[-1]["id"]]
    if top is not None: y+=16; close(y)
    yr=y+20; end=4 if top is not None or last_under else 22
    for e in last_under:
        t=words_at(e,x+w,yr,"end",w)
        for q in t: text+=put(q[2],q[3],q[0],NOTE,q[1],INK if q[1] else MUTED,"end"); said.append((e,q[5]))
        yr=t[-1][3]+18; y=yr-10
    for e in spec["links"]:
        (ax,ay,aw,ah),(bx,by,bw,bh)=B[e["from"]],B[e["to"]]; r=way[id(e)]; m=(e["from"],e["to"]) in on
        if r is None: p=[(x+25,ay+ah),(x+25,by)]
        else:
            s,k=r; rx=gl-12-16*k if s=="left" else W-gr+12+16*k; q=(ax,bx) if s=="left" else (ax+aw,bx+bw)
            sh=lambda end,i:any(way[id(o)] and way[id(o)][0]==s and o[end]==i for o in spec["links"])
            ya=ay+ah/2+(10 if sh("to",e["from"]) else 0); yb=by+bh/2-(10 if sh("from",e["to"]) else 0); p=[(q[0],ya),(rx,ya),(rx,yb),(q[1],yb)]
        links+=line(p,e,m)
        for o,z in said:
            if any(cross(z,s_) for s_ in segs(p)): out.append(f'words of {o["from"]}-{o["to"]} touch link {e["from"]}-{e["to"]}')
    for (i,(o,z)) in enumerate(said):
        if z[0]<0 or z[0]+z[2]>W: out.append(f'words of {o["from"]}-{o["to"]} leave the frame')
        for o2,z2 in said[:i]:
            if touch(z,z2) and o is not o2: out.append(f'words {o["from"]}-{o["to"]} touch {o2["from"]}-{o2["to"]}')
        for j,b in B.items():
            if touch(z,b): out.append(f'words {o["from"]}-{o["to"]} touch box {j}')
    body="".join(node(n,B[i],*n["_"],i in main) for i,n in N.items())
    return out,f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {y+end:.0f}" width="{W}" height="{y+end:.0f}"><rect width="{W}" height="{y+end}" fill="{BG}"/>{bands}{heads}{links}{body}{text}</svg>',W,y+end


def table(v, t):
    if isinstance(v, dict):
        return {k: table(x, t) for k, x in v.items() if k != "text"}
    if isinstance(v, list):
        return [table(x, t) for x in v]
    return t.get(v[1:], v) if isinstance(v, str) and v[:1] == "@" else v


if __name__ == "__main__":
    import json, pathlib, sys
    page = "<meta charset=utf-8><style>" + "".join(f"@font-face{{font-family:'{a}';font-weight:{w};src:url(file://{f.FONTS.resolve()}/{b})}}" for a, w, b in (("Source Sans 3", 400, "SourceSans3-Regular.ttf"), ("Source Sans 3", 700, "SourceSans3-Bold.ttf"), ("Source Code Pro", 700, "SourceCodePro-Bold.ttf"))) + "body{margin:16px;background:#fff}div{display:inline-block;vertical-align:top;margin:0 20px 20px 0}</style>"
    for path in sorted(pathlib.Path(sys.argv[1]).glob("*.json")):
        spec = json.loads(path.read_text())
        for lang, words_ in spec["text"].items():
            s = table(spec, words_)
            for n in s["nodes"]:
                if "state" in n:
                    n["state"] = {"healthy": "ok", "transitional": "test", "blocked": "blocked", "failure": "fail"}[n["state"]]
            a, b = wide(s), standing(s)
            print(lang, path.stem, f"wide {a[2]:.0f}x{a[3]:.0f}", a[0], f"standing {b[2]}x{b[3]:.0f}", b[0])
            page += f"<div>{a[1]}</div><div>{b[1]}</div><br>"
    pathlib.Path(sys.argv[2]).write_text(page)
