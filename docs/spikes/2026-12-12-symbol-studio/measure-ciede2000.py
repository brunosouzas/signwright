import math
# Machado 2009 severity 1.0, linear RGB; CIEDE2000
M={'normal':((1,0,0),(0,1,0),(0,0,1)),
'protan':((.152286,1.052583,-.204868),(.114503,.786281,.099216),(-.003882,-.048116,1.051998)),
'deutan':((.367322,.860646,-.227968),(.280085,.672501,.047413),(-.01182,.04294,.968881)),
'tritan':((1.255528,-.076749,-.178779),(-.078411,.930809,.147602),(.004733,.691367,.3039))}
lin=lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4
def lab(h,m):
    l=[lin(int(h[i:i+2],16)/255) for i in(1,3,5)]
    r,g,b=[max(0,min(1,sum(a*x for a,x in zip(w,l)))) for w in M[m]]
    X=(.4124564*r+.3575761*g+.1804375*b)/.95047;Y=.2126729*r+.7151522*g+.072175*b;Z=(.0193339*r+.119192*g+.9503041*b)/1.08883
    f=lambda t:t**(1/3) if t>216/24389 else (24389/27*t+16)/116
    x,y,z=map(f,(X,Y,Z));return 116*y-16,500*(x-y),200*(y-z)
def e2k(a,b):
    L1,a1,b1=a;L2,a2,b2=b;C=(math.hypot(a1,b1)+math.hypot(a2,b2))/2;G=.5*(1-math.sqrt(C**7/(C**7+25**7)))
    a1*=1+G;a2*=1+G;c1=math.hypot(a1,b1);c2=math.hypot(a2,b2);h1=math.degrees(math.atan2(b1,a1))%360;h2=math.degrees(math.atan2(b2,a2))%360
    dL=L2-L1;dC=c2-c1;dh=h2-h1
    if c1*c2==0:dh=0
    elif dh>180:dh-=360
    elif dh<-180:dh+=360
    dH=2*math.sqrt(c1*c2)*math.sin(math.radians(dh/2));Lm=(L1+L2)/2;Cm=(c1+c2)/2
    hm=h1+h2 if c1*c2==0 else (h1+h2)/2 if abs(h1-h2)<=180 else (h1+h2+360)/2 if h1+h2<360 else (h1+h2-360)/2
    R=math.radians;T=1-.17*math.cos(R(hm-30))+.24*math.cos(R(2*hm))+.32*math.cos(R(3*hm+6))-.2*math.cos(R(4*hm-63))
    Sl=1+.015*(Lm-50)**2/math.sqrt(20+(Lm-50)**2);Sc=1+.045*Cm;Sh=1+.015*Cm*T
    Rt=-math.sin(R(60*math.exp(-((hm-275)/25)**2)))*2*math.sqrt(Cm**7/(Cm**7+25**7))
    return math.sqrt((dL/Sl)**2+(dC/Sc)**2+(dH/Sh)**2+Rt*dC/Sc*dH/Sh)
assert abs(e2k((50,2.6772,-79.7751),(50,0,-82.7485))-2.0425)<1e-3
P=({'bem':'#2B7A4B','esperando':'#8F5F00','bloqueado':'#A34A00','falhou':'#B3261E','tenavu':'#0B6E75'},{'bem':'#5BBF86','esperando':'#EBB34B','bloqueado':'#FFA366','falhou':'#FF8080','tenavu':'#55C2C9'})
for n,c in (('atual',('#3B5BDB','#7D8CFF')),('piccadilly',('#0019A8','#5B7BFF')),('metropolitan',('#9B0056','#F07DB8')),('linha7',('#9A38A1','#D98AE0')),('boston',('#003DA5',)),('victoria',('#039BE5',))):
    for t,h,p in zip(('claro','escuro'),c,P): print(n,t,[(round(d,1),k,m) for d,k,m in sorted((e2k(lab(h,m),lab(v,m)),k,m) for k,v in p.items() for m in M)[:2]])
F={'bem':'#3DDC84','esperando':'#FFD25A','bloqueado':'#FF8A3D','falhou':'#E04848'}
for t,h in (('claro','#0019A8'),('escuro','#5B7BFF')): print('piccadilly, preenchimentos,',t,sorted((round(e2k(lab(h,m),lab(v,m)),1),k,m) for k,v in F.items() for m in M)[:2])
print('lua do s contra a tinta',min((round(e2k(lab('#0019A8',m),lab('#121212',m)),1),m) for m in M))
