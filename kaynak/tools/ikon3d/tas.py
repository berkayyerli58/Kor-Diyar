# Ruh taşları: her türün kendi kesimi, artı yükseldikçe işlenen yuva
from lib import *
T={'avci':('#e8501e','damla'),'kirici':('#e8a01e','sekiz'),'bey':('#8e2ee0','kalkan'),'keskin':('#d81438','mekik'),'delici':('#38b8e8','ucgen'),'yasam':('#e02418','kalp'),'ruh':('#1e58e8','oval'),'siper':('#3e9a28','dortgen'),'ruzgar':('#2ec8a0','yaprak'),'kaya':('#a8803c','alti')}
def sekil(t,n=16):
    A=[(j+.5)/n*2*pi+pi/2 for j in range(n)]
    if t=='damla':return [(cos(a)*(1-.42*max(0,sin(a))),sin(a)*1.12+.08*max(0,sin(a))**3) for a in A]
    if t=='sekiz':return [(cos(a),sin(a)) for a in [(j+.5)/8*2*pi for j in range(8)]]
    if t=='kalkan':return [(-.86,.78),(-.4,.92),(.4,.92),(.86,.78),(.94,.2),(.62,-.48),(0,-1.08),(-.62,-.48),(-.94,.2)][::-1]
    if t=='mekik':return [(cos(a)*.70*(1-.25*sin(a)**4),sin(a)*1.22) for a in A]
    if t=='ucgen':return [(cos(a)*r,sin(a)*r-.10) for a,r in [(pi/2+j/3*2*pi+d,1.14 if d==0 else .98) for j in range(3) for d in(-.22,0,.22)]]
    if t=='kalp':return [(x*1.02,z) for x,z in [(0,.52),(-.22,.84),(-.58,.92),(-.92,.68),(-1.0,.28),(-.82,-.14),(-.44,-.60),(0,-1.04),(.44,-.60),(.82,-.14),(1.0,.28),(.92,.68),(.58,.92),(.22,.84)]]
    if t=='oval':return [(cos(a)*.82,sin(a)*1.08) for a in A]
    if t=='dortgen':return [(-.86,.60),(-.60,.98),(.60,.98),(.86,.60),(.86,-.60),(.60,-.98),(-.60,-.98),(-.86,-.60)][::-1]
    if t=='yaprak':return [(cos(a)*.86*(1-.30*abs(sin(a))**3)+.20*sin(a),sin(a)*1.14) for a in A]
    return [(cos(a)*1.0,sin(a)*1.0) for a in [j/6*2*pi+pi/6 for j in range(6)]]
def tas(k,p):
    c,t=T[k];B=sekil(t);sl=k in('avci','kirici','bey','keskin','delici');mt=(BRONZ if p<3 else ALTIN)() if sl else (CELIK if p<2 else GUMUS)();g=.10+.16*p
    m=.05+.09*p;f=.74 if p else .94
    if p==0:# ham taş: kesimi başlamış, kayanın içinde
        kaya(1.02,TAS('#3e3a3a'),len(k)*7,10,5,.18,(1.0,1.0,.46)).location=(0,0,-.30);tasla(c,.74,.95,m=m,p=(0,0,.10),sekil=B,tabla=.60)
        random.seed(len(k))
        for i in range(6):a=i/6*2*pi+.4;o=kaya(random.uniform(.17,.28),TAS('#46403e'),i+len(k)*3,7,4,.16);o.location=(cos(a)*.80,sin(a)*.86,.06)
        return
    tasla(c,f,.95,m=m,p=(0,0,.06),sekil=B,tabla=.56)
    P=[(x*f*1.04,y*f*1.04,.04) for x,y in B];tup(bez(P+[P[0]],96)[:-1],.060,mt,12,kapali=True,duz=(1,1.5));tup(bez([(x*1.10,y*1.10,-.06) for x,y,_ in P]+[(P[0][0]*1.10,P[0][1]*1.10,-.06)],96)[:-1],.050,mt,12,kapali=True);n=len(B);ek=8
    if p>=1:
        for i in range(4 if p<3 else 8):# tırnaklar
            a=(i+.5)/(4 if p<3 else 8)*2*pi;d=min(B,key=lambda q:-(q[0]*cos(a)+q[1]*sin(a)));e=V((d[0]*f,d[1]*f,0));tup([e*1.12+V((0,0,-.10)),e*1.07+V((0,0,.12)),e*.90+V((0,0,.24))],[.062,.056,.036],mt,10);kure(tuple(e*.90+V((0,0,.24))),.044,mt,alt=2)
    if p>=2:# boncuk dizisi
        Q=bez([(x*1.24,y*1.24,-.05) for x,y,_ in P]+[(P[0][0]*1.24,P[0][1]*1.24,-.05)],44)[:-1]
        for q in Q:kure(tuple(q),.045,mt,alt=2)
        Q=bez([(x*1.24,y*1.24,-.12) for x,y,_ in P]+[(P[0][0]*1.24,P[0][1]*1.24,-.12)],96)[:-1];tup(Q,.055,mt,10,kapali=True)
    if p>=3:# kıvrımlı kol ve dikenler
        for i in range(8):
            a=(i+.5)/8*2*pi;d=min(B,key=lambda q:-(q[0]*cos(a)+q[1]*sin(a)));e=V((d[0]*f,d[1]*f,0));u=e.normalized();w=V((-u.y,u.x,0));b=e*1.30+V((0,0,-.10));L=.34 if p==4 or i%2 else .22;tup(bez([b,b+u*L*.5+w*.05,b+u*L],10),lambda t:.075*(1-t)+.006,mt,10)
            for s in(-1,1):tup(bez([b+w*s*.04,b+u*.12+w*s*.13,b+u*.05+w*s*.20,b+u*.0+w*s*.14],12),lambda t:.026*(1-.5*t),mt,8)
    if p==4:
        for i in range(4):
            a=i/4*2*pi;d=min(B,key=lambda q:-(q[0]*cos(a)+q[1]*sin(a)));e=V((d[0]*f,d[1]*f,0))*1.36;tasla(c,.10,.12,6,m=m,p=(e.x,e.y,.02));tup([(e.x+x*1.15,e.y+y*1.15,0) for x,y in daire(.10,20)],.022,mt,8,kapali=True)
IS={f'gem_{k}_{p}':((lambda k=k,p=p:tas(k,p)),(.10,-.30,1)) for k in T for p in range(5)}
