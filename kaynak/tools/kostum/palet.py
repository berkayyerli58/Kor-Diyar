"""Takım renkleri ve takıma özgü süsler. Aynı dikiş, takımın renk ailesine kit.C üzerinden çevrilir; ten rengi değişmez."""
import colorsys,numpy as np
import kit
from kit import *
TEN_={'dcb9ac'}
def _sinif(h,s,v):
    h*=360
    if s<.24 or v<.16:return 'koyu' if v<.34 else 'acik'
    if h<18 or h>=325:return 'kirmizi'
    if h<62:return 'altin'
    if h<170:return 'yesil'
    if h<245:return 'mavi'
    return 'mor'
def esle(tab):
    """tab: sınıf -> (ton derecesi, doygunluk, değer çarpanı, değer alt sınırı); doygunluk eksi ise çarpandır."""
    def f(hx):
        if not isinstance(hx,str):return hx
        q=hx.lstrip('#').lower()
        if q in TEN_:return hx
        r,g,b=[int(q[i:i+2],16)/255 for i in(0,2,4)];h,s,v=colorsys.rgb_to_hsv(r,g,b);n_=_sinif(h,s,v);k=tab.get(n_+'_k') if v<.5 and n_+'_k' in tab else tab.get(n_)
        if k is None:return hx
        nh,ns,vm,vt=k;s2=ns if ns>=0 else min(1,s*-ns);v2=min(1.,max(v*vm,vt));return '%02x%02x%02x'%tuple(int(round(x*255)) for x in colorsys.hsv_to_rgb(nh/360,min(1,s2),v2))
    return f
# her takım: metal kenar, ana kumaş, ışık tonu tek ailede
P=dict(
 # gümüş-buz: obsidyen buz kristaline döner
 buz_e=dict(koyu=(210,.36,4.6,.46),acik=(205,.16,1.55,.62),mor=(206,.28,2.0,.62),kirmizi=(202,.66,1.7,.62),altin=(204,.18,1.3,.6)),
 buz_k=dict(koyu=(214,.55,1.6,.2),acik=(204,.10,1.05,.8),mor=(204,.52,1.08,.55),altin=(206,.16,1.12,.7),mavi=(204,.5,1.1,.5)),
 gunes_e=dict(mavi=(356,.80,1.05,.26),koyu=(352,.45,1.15,.10),altin=(43,.62,1.24,.42),acik=(42,.30,1.1,.5)),
 gunes_k=dict(mor=(354,.80,.82,.30),acik=(42,.26,1.02,.75),altin=(42,.62,1.12,.6),koyu=(352,.5,1.1,.12)),
 yilan_e=dict(mavi=(158,.74,1.0,.20),koyu=(165,.45,1.2,.10),altin=(74,.36,1.12,.40),acik=(90,.18,1.1,.5)),
 yilan_k=dict(kirmizi=(150,.80,.95,.26),koyu=(168,.42,1.25,.13),acik=(110,.16,1.06,.5),altin=(76,.4,1.1,.4)),
 gok_k=dict(kirmizi=(212,.78,1.05,.30),koyu=(220,.52,1.7,.16),acik=(42,.52,1.02,.5),altin=(42,.6,1.1,.5)),
 bosluk_e=dict(kirmizi=(272,.74,1.12,.22),altin=(34,.52,.98,.42),koyu=(268,.40,1.25,.10),acik=(36,.42,.92,.5),mavi=(270,.6,1.,.3)),
 bosluk_k=dict(kirmizi=(276,.72,1.12,.30),koyu=(264,.40,1.35,.13),acik=(34,.42,.98,.5),altin=(34,.5,1.,.4)),
 goksel_e=dict(kirmizi_k=(42,.09,2.2,.88),kirmizi=(266,.40,1.75,.72),koyu=(262,.30,2.6,.34),acik=(44,.42,1.15,.78),altin=(43,.40,1.2,.72)),
 bicici_k=dict(mor=(352,.84,.80,.34),acik=(36,.16,.96,.7),altin=(36,.36,1.0,.6),koyu=(350,.5,1.,.1)))
def cam(renk,uc,isi=.5):
    """Takım taşı: yontuk kristal, içten ışır."""
    t,u=C(renk),C(uc)
    def f(c):
        k=c.v/c.H;n=nz(c,.02);fa=np.abs(((c.x/(c.W/2)*1.5+.25)%1)-.5)*2;y=np.abs(((c.v*18+c.x*30)%1)-.5)*2;col=B.mixc(flat_(c,t*.7),u,np.clip(.10+.65*k+.35*(fa>.62)+.25*(n-.5),0,1));e=B.ss(.0030,.0010,c.e);col=B.mixc(col,u,e*.8);c.isi=(t*.6+u*.4)*(isi*(.25+.8*(1-k))*(.6+.8*n))[...,None];return col,np.clip(.10+.10*n,.06,.35),np.full_like(n,.25),Hm(c,fa*.0010+(y>.8)*.0002)
    return f
def omuz(s,S):g=1 if S=='Left' else -1;A_=s.L[S]['A'];return g,A_,s.bone(A_[None],**{S+'Shoulder':.60,S+'Arm':.40})
def buz(s):
    """Omuzdan ve kalçadan fışkıran buz kristalleri."""
    KR=cam('7ec4ff','f4fcff',.42);rg=np.random.default_rng(11)
    for S in LR:
        g,A_,W=omuz(s,S)
        for i,(a_,z,l,w) in enumerate(((78,-.03,.25,.024),(58,.02,.215,.022),(38,-.02,.19,.020),(100,.01,.17,.018),(20,.03,.14,.016),(66,.055,.13,.015),(48,-.065,.15,.016))):
            r=a_*D;e=unit(np.array([g*np.cos(r),np.sin(r),z*5]));b=A_+[g*.004,.030,z];l*=1.12 if g>0 else .84;s.kanatcik([b,b+e*l*.45,b+e*l],w,W,KR,unit(np.array([g*-.1,.1,1.])),9,5,.012,.013,None,uc=.55,bel=.72)
    y=s.anc()[0]
    for g in(-1,1):
        for x,l in((62,.13),(82,.17),(102,.14)):q=frontpt(s,y+.040,g*x,.030) if x<90 else s.t.pos(np.array([s.ty(y+.04)]),np.array([g*x*D]),s.t.r(np.array([s.ty(y+.04)]),np.array([g*x*D]))+.03)[0];o=np.array([np.sin(g*x*D),0,np.cos(x*D)]);s.kanatcik([q,q+o*.030-[0,l*.45,0],q+o*.052-[0,l,0]],.0175,s.wt([y]),KR,o,9,5,.008,.010,None,uc=.6,bel=.6)
def gunes(s):
    """Ense arkasında yarım güneş: uzunlu kısalı altın ışınlar ve kızıl taşlar."""
    AL=cizili_metal('e0b04c',.18,koyu=.72,uc='fff0c0');GM=isik(tas('ff3a20'),'ff5a28',.9,lambda c,H:.5+.5*nz(c,.01));n=s.anc()[1]['Neck'];c=n+np.array([0,.015,-.095]);W=s.bone(c[None],Spine2=.92,Neck=.08)
    aa=np.linspace(-18,198,40)*D;L=np.stack([c[0]+np.cos(aa)*.118,c[1]+np.sin(aa)*.118,0*aa+c[2]],1);s.trim(L,np.repeat(W,40,0),AL,.0062,out=np.tile([0,0,1.],(40,1)),sides=6)
    for i,an in enumerate(np.linspace(-14,194,17)):
        r=an*D;e=np.array([np.cos(r),np.sin(r),-.16]);l=(.150 if i%4==0 else .075) if i%2==0 else .100;b=c+e*.114;x=np.array([-np.sin(r),np.cos(r),0]);s.kanatcik([b,b+e*l*.5+x*(.010 if i%2 else 0),b+e*l],.0125 if i%2==0 else .0085,W,AL,[0,0,1],10,5,.004,.006,None,uc=.8,bel=.35)
        if i%4==0:s.stud(b+[0,0,.004],[0,0,1],W,GM,.0092,.9,10)
    for S in LR:
        g,A_,W=omuz(s,S);b=A_+[g*.030,.060,.010]
        for pts in([[0,0,0],[.050,.075,-.02],[.060,.160,-.045],[.115,.235,-.050]],[[.050,.090,-.02],[.100,.120,-.01],[.140,.170,.0]],[[.058,.140,-.04],[.030,.190,-.05],[.036,.235,-.06]]):s.boynuz([b+np.array(q)*[g,1,1] for q in pts],.0118 if len(pts)>3 else .0085,W,AL,.8,8)
def yilan(s):
    """Kobra başlığı gibi açılan yaka ve sol ön kola dolanan yılan."""
    YE=pul('2c7a52','b8d86a',.018,.22,sivri=.7);KN=levha('123c2c','a8c860',lambda c:[yay([[0,.004],[0,c.H*.94]],.0022,.0006)],'2f8a5c',.26,.005,.9);GM=isik(tas('9aff4a'),'9aff50',1.,None);n=s.anc()[1]['Neck']
    for an in np.linspace(20,160,9):
        r=an*D;h=.150+.095*np.sin(r)**2;b=n+np.array([np.cos(r)*.100,-.050,-.034-.060*np.sin(r)]);d=unit(np.array([np.cos(r)*.85,1.,-.30*np.sin(r)]));s.kanatcik([b,b+d*h*.55-[0,0,.018],b+d*h+[0,0,.012]],.0290,s.bone(b[None],Spine2=.88,Neck=.12),KN,[-np.cos(r)*.6,.1,1],12,7,.004,.007,None,uc=.62,bel=.55)
    for S in LR:
        tb=s.L[S]['arm'];g=1 if S=='Left' else -1;t0,t1=tb.elbow-.085,tb.len-.075;u=np.linspace(0,1,40);T=t0+(t1-t0)*u;H=g*(60*D+u*2*np.pi*1.9);q=tb.pos(T,H,tb.r(T,H)+.024);hz=np.array([1.]);w=np.clip((T-tb.elbow+.03)/.06,0,1)[:,None];W=s.bone(q,**{S+'Arm':1.})*(1-w)+s.bone(q,**{S+'ForeArm':1.})*w
        k=np.linspace(0,1,22);Wi=np.stack([np.interp(k,u,W[:,j]) for j in range(W.shape[1])],1);s.boynuz(q,lambda t:.0125*np.clip(t*3.2+.10,0,1)*(1+.45*np.exp(-((t-.95)/.045)**2)),Wi,YE,.85,9,n=22)
        L=egri(q,22);uc=L[-1];yo=unit(L[-1]-L[-3])
        o=unit(uc-tb.pos(np.array([t1]),np.array([0.]),np.array([0.]))[0]);yan=np.cross(yo,o)
        for z in(-1,1):s.stud(uc-yo*.006+yan*z*.0085+o*.0075,unit(o+yan*z*.6),Wi[-1:],GM,.0040,.9,8);s.boynuz([uc-yo*.010+yan*z*.009+o*.006,uc-yo*.030+yan*z*.014+o*.020],.0042,Wi[-1:],KN,.8,6,n=6)
def bosluk(s):
    """Omuzda ve göğüste mor kristal kümeleri, tunç pençeler."""
    KR=cam('8a3cf0','ecd0ff',.65);TU=cizili_metal('b98a52',.24,koyu=.6,uc='f0d4a0')
    for S in LR:
        g,A_,W=omuz(s,S);b0=A_+[g*.016,.040,.0]
        for a_,z,l,w in((82,-.4,.20,.022),(56,-.1,.255,.025),(30,-.2,.19,.020),(104,.1,.13,.016),(62,.55,.13,.015),(12,.25,.12,.014)):
            r=a_*D;e=unit(np.array([g*np.cos(r),np.sin(r),z]));l*=1.1 if g<0 else .86;s.kanatcik([b0,b0+e*l*.45,b0+e*l],w,W,KR,unit(np.array([g*-.1,.1,1.])),9,5,.012,.014,None,uc=.5,bel=.74)
        for z,h in((.060,.12),(-.062,.13)):s.boynuz([b0+[0,-.01,z],b0+[g*.060,.050,z*1.5],b0+[g*.090,h,z*1.1],b0+[g*.070,h+.050,z*.4]],.0115,W,TU,.8,8)
def goksel(s):
    """Omuzdan geriye açılan kristal uçlu fildişi tüyler."""
    TY=levha('fff8f0','e8cf98',lambda c:[yay([[0,.004],[0,c.H*.94]],.0018,.0005)],'d8c4f0',.24,.004,.45);KR=cam('b88cff','fff4ff',.5)
    for S in LR:
        g,A_,W=omuz(s,S)
        for kat,(m_,L0,gn,pt) in enumerate(((6,.270,.0215,TY),(5,.175,.0180,KR))):
            for i,an in enumerate(np.linspace(94,14,m_)):r=an*D;e=unit(np.array([g*(np.cos(r)+.18),np.sin(r)+.06,-.62+.22*kat]));l=L0*(1-.12*i);b=A_+[g*(.004+.012*kat),.036-.004*i,-.030+.024*kat];s.kanatcik([b,b+e*l*.5+[g*.012,.014,0],b+e*l],gn,W,pt,unit(np.array([g*.15,.25,1])),12,7,.004,.006,None,uc=.7,bel=.5)
def gok(s):
    """Ejder boynuzları ve pullu omuz siperi."""
    SC=pul('2a4886','d8b050',.030,.26,sivri=.8,sirt=.8);BY=cizili_metal('5a6478',.24,halka=.010,koyu=.5,uc='f0dca8',uca=.45);AL=cizili_metal('d8b050',.2,koyu=.7);GM=isik(tas('58c8ff'),'58c8ff',.95,lambda c,H:.5+.5*nz(c,.01))
    for S in LR:
        g,A_,W=omuz(s,S);b=A_+[g*.018,.052,.006]
        for pts,r_ in(([[0,0,-.01],[.050,.050,-.06],[.085,.070,-.14],[.100,.135,-.20]],.0165),([[.02,-.005,.01],[.085,.030,-.02],[.135,.035,-.08],[.165,.085,-.12]],.0135),([[-.02,.0,.02],[.0,.065,.0],[.0,.130,-.05]],.0110)):s.boynuz([b+np.array(q)*[g,1,1] for q in pts],r_*(1.1 if g>0 else .9),W,BY,.85,9)
        q=b+[g*.012,.008,.040];s.stud(q,[g*.3,.7,.7],W,GM,.0140,.9,14);s.ringp(q,[g*.3,.7,.7],.0172,AL,W,.0040)
def bicici(s):
    """Kemik pençeler: omuzdan yükselen ve beli saran."""
    KM=cizili_metal('e2d6c0',.34,koyu=.62,met=.12,uc='8a1020',uca=.62);y,a,top=s.anc()
    for S in LR:
        g,A_,W=omuz(s,S)
        for z,h,ac in((.050,.13,.9),(.0,.19,1.),(-.050,.15,.9)):b=A_+[g*-.004,.040,z];s.boynuz([b,b+[g*.034,h*.55,z*.2],b+[g*.092*ac,h*.90,z*.45],b+[g*.160*ac,h*.72,z*.6]],.0135,W,KM,.85,9)
    for g in(-1,1):
        for h,an,r_ in((.215,60,.0082),(.165,62,.0086),(.115,60,.0078)):u=np.linspace(0,1,12);A2=g*(an*(1-u)**1.1+9);L=np.array([frontpt(s,y+h-.030*u[k]**1.5+.014*np.sin(np.pi*u[k]),A2[k],.018+.007*np.sin(np.pi*u[k])) for k in range(12)]);s.boynuz(L,lambda t_,r_=r_:r_*(.6+.55*np.sin(np.pi*np.clip(t_*.9+.08,0,1)))*(1-t_**5),s.wt([y+h]),KM,.8,8,n=20)
SUS=dict(buz=buz,gunes=gunes,yilan=yilan,bosluk=bosluk,goksel=goksel,gok=gok,bicici=bicici)
