"""MakeHuman (CC0) taban örgüsü ve hedeflerinden insan kurar."""
import numpy as np,os,json
MH='/tmp/mh/makehuman/makehuman/data/';MP='/tmp/mh/mpfb2/src/mpfb/data/'
_c={}
def hedef(n):
    if n not in _c:
        f=MH+'targets/'+n+'.target';r=[l.split() for l in open(f) if l.strip() and l[0]!='#'];_c[n]=(np.array([int(a[0]) for a in r],int),np.array([[float(x) for x in a[1:4]] for a in r]).reshape(-1,3))
    return _c[n]
def taban():
    V=[];T=[];F=[];FT=[];G=[];g=''
    for l in open(MH+'3dobjs/base.obj'):
        a=l.split()
        if not a: continue
        if a[0]=='v':V.append([float(x) for x in a[1:4]])
        elif a[0]=='vt':T.append([float(x) for x in a[1:3]])
        elif a[0]=='g':g=a[1]
        elif a[0]=='f':
            q=[p.split('/') for p in a[1:]];F.append([int(p[0])-1 for p in q]);FT.append([int(p[1])-1 for p in q]);G.append(g)
    return np.array(V),np.array(T),F,FT,np.array(G)
def lr(d):
    o={}
    for k,v in d.items():
        if '/l-' in k: o[k]=v;o[k.replace('/l-','/r-')]=v
        else:o[k]=v
    return o
def makro(kas=1.,kilo=.5,yas=.35,oran=.6,kadin=False):
    """kas 0-1, kilo 0-1 (0.5 orta), yas 0 genç 1 yaşlı"""
    A={'young':1-yas,'old':yas};K={'maxmuscle':max(0,kas*2-1),'averagemuscle':1-abs(kas*2-1),'minmuscle':max(0,1-kas*2)};W={'maxweight':max(0,kilo*2-1),'averageweight':1-abs(kilo*2-1),'minweight':max(0,1-kilo*2)};o={}
    for a,x in A.items():
        o[f'macrodetails/asian-male-{a}']=x
        for k,y in K.items():
            for w,z in W.items():
                q=x*y*z
                if q>1e-3: o[f'macrodetails/universal-male-{a}-{k}-{w}']=q;o[f'macrodetails/proportions/male-{a}-{k}-{w}-idealproportions']=q*oran
    return {k.replace('-male-','-female-').replace('/male-','/female-'):v for k,v in o.items()} if kadin else o
def kur(mk,ayr={}):
    V,T,F,FT,G=taban();V0=V.copy();d=makro(**mk);d.update(lr(ayr))
    for k,v in d.items():
        if abs(v)<1e-4: continue
        i,x=hedef(k);V[i]+=x*v
    return dict(V=V,V0=V0,T=T,F=F,FT=FT,G=G)
