import math
def rgb(h): return [int(h[i:i+2],16)/255 for i in(1,3,5)]
def lin(c): return c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4
def lum(h): r,g,b=map(lin,rgb(h)); return .2126*r+.7152*g+.0722*b
def con(a,b): x,y=sorted((lum(a),lum(b)),reverse=True); return (x+.05)/(y+.05)
M={'normal':((1,0,0),(0,1,0),(0,0,1)),
 'protan':((.152286,1.052583,-.204868),(.114503,.786281,.099216),(-.003882,-.048116,1.051998)),
 'deutan':((.367322,.860646,-.227968),(.280085,.672501,.047413),(-.01182,.04294,.968881))}
def oklab(h,m):
    l=list(map(lin,rgb(h))); r,g,b=[max(0,min(1,sum(a*x for a,x in zip(row,l)))) for row in M[m]]
    a=(.4122214708*r+.5363325363*g+.0514459075*b)**(1/3);c=(.2119034982*r+.6806995451*g+.1073969566*b)**(1/3);d=(.0883024619*r+.2817188376*g+.6299787005*b)**(1/3)
    return (.2104542553*a+.793617785*c-.0040720468*d,1.9779984951*a-2.428592205*c+.4505937099*d,.0259040371*a+.7827717662*c-.808675766*d)
def de(a,b,m): return 100*math.dist(oklab(a,m),oklab(b,m))
L={'ok':'#2B7A4B','wait':'#8F5F00','blocked':'#A34A00','fail':'#B3261E','ok-fill':'#3DDC84','wait-fill':'#FFD25A','blk-fill':'#FF8A3D','fail-fill':'#E04848','tenavu':'#0B6E75','ink':'#121212'}
D={'ok':'#5BBF86','wait':'#EBB34B','blocked':'#FFA366','fail':'#FF8080','ok-fill':'#3DDC84','wait-fill':'#FFD25A','blk-fill':'#FF8A3D','fail-fill':'#E04848','tenavu':'#55C2C9','ink':'#F1EEE8'}
C={'LON a':('#0019A8','#5B7BFF'),'LON b':('#0019A8','#6C86FF'),'LON c':('#0019A8','#4D6BFF'),'LON d':('#0019A8','#7B93FF'),'NYC 7 now':('#9A38A1','#D98AE0'),'ACE now':('#0062CF','#5AA2FF')}
for n,(l,d) in C.items():
    print('\n'+n,l,d,'contrast %.1f %.1f'%(con(l,'#F6F3EC'),con(d,'#121110')), 'white on it %.1f'%con(l,'#F6F3EC'))
    for t,h,P in(('light',l,L),('dark',d,D)):
        r=sorted((min(de(h,v,m) for m in M),k,min(M,key=lambda m:de(h,v,m)),de(h,v,'normal')) for k,v in P.items())
        print('  ',t,' '.join('%s %.0f(%s; normal %.0f)'%(k,x,m,o) for x,k,m,o in r[:4]))
print('tenavu vs ok light', [round(de('#0B6E75','#2B7A4B',m)) for m in M])
