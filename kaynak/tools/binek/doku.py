"""Dokular: takım rengine uyarlama, parlayan yerlerin ışık dokusu, harf silme. Renk işlemleri HSV'de, belirli ton aralığında ve yumuşak geçişlidir."""
import numpy as np,cv2;from PIL import Image
RP,NP,OP,IP=2048,2048,512,1024
def hsv(a):
    mx,mn=a.max(2),a.min(2);d=mx-mn;h=np.zeros_like(mx);r,g,b=a[...,0],a[...,1],a[...,2];k=d>1e-5;q=np.where(k,d,1);h=np.where(mx==r,((g-b)/q)%6,np.where(mx==g,(b-r)/q+2,(r-g)/q+4))*60;return h*k,np.where(mx>1e-5,d/np.maximum(mx,1e-5),0),mx
def rgb(h,s,v):
    h=(h%360)/60;c=v*s;x=c*(1-abs(h%2-1));m=v-c;z=0*c;i=h.astype(int)%6;R=np.choose(i,[c,x,z,z,x,c]);G=np.choose(i,[x,c,c,x,z,z]);B=np.choose(i,[z,z,x,c,c,x]);return np.stack([R+m,G+m,B+m],2)
yum=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
fark=lambda h,m:np.abs((h-m+180)%360-180)
def ton(a,m,gen,hedef,s=1,v=1,smin=.12,koru=.25):
    """m çevresindeki tonları hedefe taşır (yerel ton farkının dörtte biri korunur)"""
    h,S,V=hsv(a);k=(1-yum(fark(h,m),gen*.7,gen))*yum(S,smin*.6,smin*1.4);d=((h-m+180)%360-180)*koru;b=rgb(hedef+d,np.clip(S*s,0,1),np.clip(V*v,0,1));return a*(1-k[...,None])+b*k[...,None]
def grad(a,L,mix=1.,gam=1.,k=None):
    l=(a@np.array([.3,.59,.11]))**gam;x=np.linspace(0,1,len(L));b=np.stack([np.interp(l,x,[c[i]/255 for c in L]) for i in range(3)],2);m=mix if k is None else mix*k[...,None];return a*(1-m)+b*m
# ışık: (ton merkezi, genişlik, en az doygunluk, en az parlaklık, güç)
AY=dict(
 kor=dict(isik=[(8,30,.55,.22,1.5)]),bicici=dict(isi=1,on=lambda a:ton(a,300,42,350,1.05,1.1),isik=[(348,16,.55,.55,1.1)]),gunes=dict(sil=[([((.10,.33,-.125),(.2,.455,-.035)),((-.2,.33,-.125),(-.10,.455,-.035)),((.06,.36,-.40),(.2,.50,-.24)),((-.2,.36,-.40),(-.06,.50,-.24))],38,26,.42)],isik=[(46,14,.35,.86,.8),(345,14,.8,.72,.9)]),
 gok=dict(on=lambda a:ton(a,188,30,204,1.05,1.12),isik=[(202,28,.5,.38,1.7)]),melek=dict(isik=[(358,20,.62,.32,1.5)]),
 goksel=dict(on=lambda a:ton(ton(a,95,62,268,.80,1.12,.08),34,26,44,.82,1.18),isik=[(262,40,.16,.62,.55)]),yilan=dict(on=lambda a:ton(a,80,40,112,1.05,1.05),isik=[(108,40,.5,.42,1.5)]),
 buz=dict(isik=[(192,22,.42,.60,.75)]),bosluk=dict(isik=[(258,38,.5,.42,1.4),(190,25,.5,.5,1.3)]),kuzgun=dict(on=lambda a:ton(a,8,26,354,1.45,1.25),isik=[(356,20,.55,.24,1.6)]),
 kurt=dict(isik=[(212,18,.45,.62,1.3),(355,18,.6,.5,1.8)]),geyik=dict(on=lambda a:ton(a,262,45,220,.78,.80),isik=[(222,26,.75,.42,.9),(45,14,.45,.92,.35)]),
 bronz=dict(on=lambda a:ton(ton(a,44,34,28,.95,.95),352,22,14,1.1,1.2),isik=[(14,14,.80,.62,1.5)]),
 anka=dict(on=lambda a:grad(a,[(16,3,3),(92,12,6),(190,42,10),(244,120,24),(255,196,74),(255,236,170)],.88,.92),isik=[(28,24,.55,.80,.55)]),
 sovalye=dict(on=lambda a:soval(a),isik=[(44,20,.40,.80,1.2)]),yarasa=dict(on=lambda a:ton(a,24,26,358,1.08,1.05,.4),isik=[(358,22,.62,.5,1.6)]),seytan=dict(isik=[(10,26,.62,.42,1.5)]),
 zincir=dict(on=lambda a:ton(a,22,26,4,1.05,1.05,.35),isik=[(6,24,.6,.42,1.7)]),firtina=dict(isik=[(208,24,.38,.74,1.1)]),saat=dict(on=lambda a:pirinc(a),orm=lambda o,a:cila(o,a),isik=[(37,12,.52,.885,.55)]),
 tutulma=dict(on=lambda a:ton(a,345,30,352,1.15,1.18),isik=[(352,18,.72,.44,1.0)]),hilal=dict(on=lambda a:ton(a,222,40,254,1.35,1.03,.06),isik=[(195,30,.35,.75,1.5),(254,24,.42,.62,.8)]),
 deniz=dict(on=lambda a:ton(a,205,45,187,1.05,1.05),isik=[(180,24,.42,.66,1.2)]),diken=dict(on=lambda a:ton(ton(a,200,42,354,1.5,.92,.06),20,18,348,1.05,1.12,.4),isik=[(348,14,.80,.58,1.5)]),
 abis=dict(isik=[(180,24,.55,.36,1.5)]),ilahi=dict(isik=[(356,18,.6,.45,1.0),(44,12,.42,.94,.35)]))
def metal(a):
    """pirinç, bakır ve demir yüzeylerin maskesi: deri kayışlar ve derin gölgeler dışarıda kalır"""
    h,S,V=hsv(a);return yum(V,.16,.34)*np.clip((1-yum(fark(h,30),24,44))*yum(S,.10,.24)+(1-yum(S,.10,.24)),0,1)
def pirinc(a):
    # paslı bej pirince, turuncu yele kızıl bakıra, gri iskelet parlak çeliğe döner; parçaların kendi renk ayrımı korunur
    h,S,V=hsv(a);l=a@np.array([.3,.59,.11]);k=cv2.GaussianBlur(l,(0,0),14);c=np.clip((l-k)*1.5,-.16,.22);bk=(1-yum(fark(h,16),7,14))*yum(S,.46,.62);pr=(1-yum(fark(h,34),18,34))*yum(S,.12,.28)*(1-bk)*yum(V,.20,.40);ck=(1-yum(S,.16,.30))*yum(V,.16,.34)*(1-pr)
    v=np.clip(V*1.12+c,0,.90);x=a*1.04;G=rgb(np.full_like(h,37.)+(h-34)*.2,np.clip(S*1.05+.30,0,.80),np.clip(v*1.06,0,.90));B=rgb(np.full_like(h,17.),np.clip(S*1.10,0,.84),np.clip(v*1.34,0,.92));C=rgb(np.full_like(h,208.),np.clip(S*.5+.10,0,.24),np.clip(v*1.42,0,.88))
    for M,r in((G,pr),(B,bk),(C,ck)):x=x*(1-r[...,None])+M*r[...,None]
    return x
def cila(o,a):
    # ORM: metal parlatılır (pürüz .20-.38), deri mat kalır
    p=np.asarray(o).astype(np.float32);m=cv2.resize(metal(a),(p.shape[1],p.shape[0]),interpolation=cv2.INTER_AREA);r=p[...,1]/255;p[...,1]=255*(r*(1-m)+(.20+.18*r)*m);p[...,2]=255*np.maximum(p[...,2]/255*(1-m),.86*m);return Image.fromarray(np.clip(p,0,255).astype(np.uint8))
def soval(a):
    h,S,V=hsv(a);mv=1-yum(fark(h,215),40,60);par=yum(V,.62,.8)*yum(S,.42,.6)*(1-yum(fark(h,192),14,28));der=mv*yum(S,.50,.66)*(1-par)
    kr=rgb(np.full_like(h,40.),S*.10,np.clip(V*1.10,0,1));al=rgb(np.full_like(h,36.),np.clip(S*.78,0,1),np.clip(V*1.25+.03,0,1));is_=rgb(np.full_like(h,45.),np.clip(S*.85,0,1),np.clip(V*1.1,0,1))
    m=mv[...,None];o=a*(1-m)+kr*m;o=o*(1-der[...,None])+al*der[...,None];return o*(1-par[...,None])+is_*par[...,None]
def kutu(d,kutular,px):
    """verilen 3B kutuların içine düşen texel maskesi"""
    import glb;S,_,U,_=glb.ornek(d['P'],d['I'],d['N'],d['U'],3000000,5);k=np.zeros(len(S),bool)
    for lo,hi in kutular:k|=((S>=lo)&(S<=hi)).all(1)
    m=np.zeros((px,px),np.uint8);u=U[k];m[(u[:,1]%1*(px-1)).astype(int),(u[:,0]%1*(px-1)).astype(int)]=255;return cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)))
def yap(ad,d):
    s=AY[ad];F=lambda i,p:i.convert('RGB').resize((p,p),Image.LANCZOS);a=np.asarray(F(d['renk'],RP)).astype(np.float32)/255;nor=F(d['nor'],NP) if d['nor'] else Image.new('RGB',(8,8),(128,128,255))
    if d['orm']:o=F(d['orm'],OP)
    else:# dokusuz ORM: parlaklıktan pürüz
        l=np.asarray(F(d['renk'],OP)).astype(float)@[.3,.59,.11]/255;o=Image.fromarray(np.stack([np.full_like(l,255),np.clip(210-l*70,0,255),np.full_like(l,14)],2).astype(np.uint8))
    if s.get('sil'):
        for kt,h0,gen,v0 in s['sil']:
            m=kutu(d,kt,RP);h,S,V=hsv(a);q=((m>0)&(fark(h,h0)<gen)&(V>v0)).astype(np.uint8)*255;q=cv2.dilate(q,np.ones((9,9)));a=cv2.inpaint((a*255).astype(np.uint8),q,7,cv2.INPAINT_TELEA).astype(np.float32)/255
            n=np.asarray(nor).copy();qn=cv2.resize(q,(NP,NP));nor=Image.fromarray(cv2.inpaint(n,cv2.dilate(qn,np.ones((5,5))),7,cv2.INPAINT_TELEA))
    if 'orm' in s:o=s['orm'](o,a)
    if 'on' in s:a=np.clip(s['on'](a),0,1)
    h,S,V=hsv(a);E=np.zeros_like(a)
    for m,g,smin,vmin,guc in s['isik']:
        k=(1-yum(fark(h,m),g*.7,g*1.15))*yum(S,smin*.8,smin*1.15)*yum(V,vmin*.8,vmin*1.25);E+=a*(k*guc)[...,None]
    E=np.clip(E,0,1);E=cv2.resize(E,(IP,IP),interpolation=cv2.INTER_AREA);g=cv2.GaussianBlur(E,(0,0),4);E=np.clip(E+g*.35,0,1);E[E<.02]=0
    im=lambda x:Image.fromarray((np.clip(x,0,1)*255+.5).astype(np.uint8));return dict(renk=im(a),nor=nor,orm=o,isik=im(E))
