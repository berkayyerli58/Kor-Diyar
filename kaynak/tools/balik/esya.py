"""Balıkçılık eşya simgeleri: yemler, inciler, oltalar, malzemeler, çöpler, yemekler, sandıklar."""
from ikon import *
import ikon
t01=lambda n:np.linspace(0,1,n)
AG=lambda c='7a5230',g=.35,**k:mat(c,.7,gur=g,gs=k.pop('gs',6),kabg=.5,**k)
MET=lambda c='9aa0a6',r=.35,g=.0,**k:mat(c,r,.95,gur=g,gs=18,**k)
r=np.random.default_rng(3)
def agac_dok(a,b,S=256,ince=22):
    v,u=np.mgrid[0:S,0:S*2]/S;n=gf(np.random.default_rng(5).normal(0,1,(S,S*2)),(3,40),mode='wrap');n/=n.std();e=.5+.5*np.sin(v*ince+n*1.6);return hx(a)+(hx(b)-hx(a))*np.clip(.2+.6*e+.12*n,0,1)[...,None]
def simge(ad,don=(0,0,0),ol=1.,yer=(0,0,0)): don_hepsi(don,yer,ol);cek(ad);print(ad,flush=True)
E_={}
def e(f): E_[f.__name__]=f;return f
@e
def yem_hamur():
    m=mat('e2c896',.75,gur=.14,gs=9,ince=.2)
    for x,y,z,q in((-.33,0,-.28,.36),(.36,.05,-.30,.33),(.02,-.22,-.36,.28),(.03,.1,.24,.37)): kure(q,m,yer=(x,y,z),ol=(1,1,.9))
    simge('yem_hamur')
@e
def yem_solucan():
    m=mat('b5604e',.28,gur=.25,gs=5,coat=.6,ince=.25);k=mat('d98a72',.3,coat=.6)
    for f,s,o in((0,1,(0,0,.0)),(2.2,.85,(.1,-.2,-.28)),(4.1,.8,(-.12,.1,.30))): t=t01(70);L=np.stack([-.75+1.5*t,.10*np.sin(t*9+f),.24*np.sin(t*7.5+f)],1)*s+np.array(o);boru(L,.075*s*(np.clip(np.sin(np.pi*np.clip(t*1.02,.02,.98)),0,1)**.25)*(1+.07*np.sin(t*230)),m,14);u=(t>.62)&(t<.74);boru(L[u],.092*s,k,14)
    simge('yem_solucan',(0,-.25,0))
def karides_(c,c2,**q):
    m=mat(c,.3,gur=.18,gs=7,coat=.7,ince=.3,**q);t=t01(40);a=2.6-3.7*t;L=np.stack([.46*np.cos(a),0*t,.50*np.sin(a)],1);R=.17*np.interp(t,[0,.12,.35,.8,1],[.35,.95,1,.55,.3])*(1+.10*np.abs(np.sin(t*24)));boru(L,R,m,20)
    for i in range(6): p=L[9+i*4];d=-p/np.linalg.norm(p);u=t01(9)[:,None];boru(p+d*.12+(d*.26+np.array([.06,-.05,0]))*u,.016*(1-.8*u[:,0]),mat(c2,.4),6)
    for g in(-.05,.05): u=t01(24)[:,None];boru(L[0]+np.array([-.02,g,.05])+np.array([.75,0,.42])*u+np.array([.1,g*3,-.62])*u**2,.010*(1-.7*u[:,0]),mat(c2,.4),6);kure(.036,mat('0a0808',.1,coat=1.),yer=tuple(L[1]+np.array([-.03,-.13+(g>0)*.24,.07])))
    for g in(-.5,0,.5): u=t01(8)[:,None];q_=L[-1];boru(q_+np.array([-.22,g*.2,-.05+g*.34])*u,.045*np.sin(np.pi*np.clip(.15+u[:,0]*.85,0,1))+.004,mat(c2,.35,coat=.5),8)
@e
def yem_karides(): karides_('e07a56','f2a884');simge('yem_karides',ol=1.15,yer=(-.05,0,.05))
@e
def yem_ozel():
    for i in range(16): a=i*2.399;q=.10*i**.5;kure(.17,mat(['8a5a2a','a8702f','5f7a2c','9a3f26'][i%4],.6,gur=.3,gs=16),yer=(q*math.cos(a)*1.4,q*math.sin(a)*.8,-.15+.35*(1-q*2)+.04*(i%3)))
    torna([(0,-.62),(.42,-.60),(.60,-.40),(.68,-.10),(.70,-.02),(.64,-.02),(.60,-.12)],AG('6a4526'));torna([(.70,-.12),(.725,-.09),(.725,-.03),(.70,0)],MET('b08040',.4));simge('yem_ozel',(math.radians(12),0,0))
@e
def yem_altin():
    m=MET('ffc436',.18)
    for x,y,z,q in((-.34,0,-.30,.34),(.36,.05,-.32,.32),(.03,.05,.20,.38)): kure(q,m,yer=(x,y,z))
    t=t01(30);boru(np.stack([.52*np.cos(t*4.4+.4),0*t-.3,.62*np.sin(t*4.4+.4)-.02],1),.028,MET('fff0c0',.2),8);simge('yem_altin')
@e
def yem_ejder():
    m=mat('c22a12',.25,.3,coat=.8,em=.10);t=t01(90);a=t*10.5;q=.62-.40*t;L=np.stack([q*np.cos(a),q*.45*np.sin(a),-.45+1.0*t],1);boru(L,.105*(1-.75*t)*(1+.08*np.sin(t*300)),m,14);s=MET('ffc040',.25)
    for i in range(6,84,4): p=L[i];d=np.array([p[0],p[1],0]);d/=np.linalg.norm(d)+1e-9;u=t01(4)[:,None];boru(p+d*.07+(d*.10+np.array([0,0,.05]))*u,.026*(1-u[:,0])+.002,s,6)
    kure(.16,mat('ff8a20',.2,em=1.6),yer=(0,0,.02));simge('yem_ejder')
def kabuk_(ac,ic=None):
    def y(s,don):
        n=26;m=61;f=np.linspace(0.02,1,n);a=np.linspace(-1.25,1.25,m);rib=1+.035*np.cos(a*26);P=np.stack([np.stack([np.sin(a)*q*.78*rib,-np.full(m,1)*0+ -np.cos(a)*q*.80*rib+.40,s*.26*np.sqrt(np.clip(1-q**2,0,1))*(1+.05*np.cos(a*26))],1) for q in f]);V,F=iz(P,False);o=ag(V,F,mat('8b7d6b' if s>0 else '9a8c78',.45,gur=.35,gs=6,coat=.2),kalin=.03);P[...,2]-=s*.03;V,F=iz(P,False);o2=ag(V,F,mat('f0e6ea',.15,.15,coat=1.));o2.scale=(.965,.965,.96);
        for q in(o,o2): q.rotation_euler=don;q.location=(0,.36,0) if don[0] else (0,0,0)
        return o
    y(-1,(0,0,0));y(1,(math.radians(-ac),0,0))
@e
def istiridye(): kabuk_(12);simge('istiridye',(math.radians(38),0,math.radians(14)),1.12,(0,0,.02))
def inci_(ad,c,**q): kabuk_(62);kure(.23,mat(c,.12,q.get('m',.35),coat=1.,em=q.get('em',0)),yer=(0,-.14,.10));simge(ad,(math.radians(30),0,math.radians(8)),1.05,(0,0,-.12))
for k,c,q in(('beyaz','f6f1ea',{}),('mavi','4f9cf0',{}),('kirmizi','d8343c',{}),('siyah','15151c',{}),('altin','ffc23a',dict(m=.9,em=.1))): E_['inci_'+k]=(lambda k=k,c=c,q=q:inci_('inci_'+k,c,**q))
@e
def inci_toz():
    m=mat('f3eef4',.35,.2,gur=.1,gs=30,coat=.5);n=30;P=[(x,.42*(1-x/.62)**.8*(1+.05*math.sin(x*40))-.30) for x in np.linspace(.62,0.001,n)];torna(P,m)
    for i in range(70): a=r.uniform(0,6.28);q=r.uniform(.25,.78);kure(r.uniform(.012,.034),mat('ffffff',.1,.3,coat=1.),yer=(q*math.cos(a),q*math.sin(a)*.6,-.29+max(0,.42*(1-q/.62))*.95 if q<.62 else -.30))
    simge('inci_toz',(math.radians(15),0,0),1.1,(0,0,.08))
@e
def cop_cizme():
    m=mat('4a3422',.55,gur=.45,gs=5,kabg=.8);L=np.array([[.12,0,.78],[.12,0,.40],[.10,0,.0],[.06,0,-.30],[-.10,0,-.47],[-.38,0,-.52],[-.62,0,-.54]]);t=np.linspace(0,6,50);L=np.stack([np.interp(t,range(7),L[:,j]) for j in range(3)],1);L=gf(L,(2.5,0),mode='nearest');R=np.interp(t,range(7),[.26,.235,.21,.22,.20,.17,.10])*(1+.03*np.sin(t*5));o=boru(L,R,m,24);boru(np.array([[.12,0,.80],[.12,0,.70]]),.275,mat('2f2015',.6),24);kutu(.95,.38,.09,mat('1d140d',.7),yer=(-.20,0,-.68));kutu(.26,.36,.14,mat('1d140d',.7),yer=(.16,0,-.70));torna([(.215,.805),(0.001,.803)],mat('0c0806',.9),yer=(.12,0,0));simge('cop_cizme')
@e
def cop_konserve():
    m=mat('8c5a34',.6,.6,gur=.5,gs=7,kabg=.8);torna([(.001,-.5),(.42,-.5),(.44,-.46)]+[(.42+.018*math.sin(i*.9),-.44+.9*i/40) for i in range(41)]+[(.44,.48),(.40,.50),(.40,.40),(.001,.38)],m);a=np.linspace(0,2*np.pi,40,endpoint=False);P=np.stack([np.stack([q*np.cos(a),q*np.sin(a),0*a],1) for q in(.002,.38,.42)]);V,F=iz(P);ag(V,F,MET('9a7450',.5,.4),kalin=.02,yer=(.30,.12,.80),don=(0,math.radians(-58),0));simge('cop_konserve',(math.radians(22),math.radians(14),0),1.,(-.06,0,-.08))
@e
def cop_olta():
    m=AG('7b6236');[boru(np.array(p),np.linspace(.055,.035,2),m,10) for p in([(-.85,0,-.62),(-.02,0,.02)],[(.10,0,.0),(.80,.0,.28)])]
    for i in range(7): u=t01(5)[:,None];boru(np.array([-.02 if i%2 else .10,0,.01])+np.array([(.13 if i%2 else -.13)*r.uniform(.5,1),r.normal(0,.03),r.normal(0,.05)])*u,.016*(1-u[:,0])+.002,mat('c9ab6e',.8),6)
    t=t01(40);boru(np.stack([.15+.5*t,0*t-.1,.1-.75*t**.7+.12*np.sin(t*14)],1),.009,mat('d8d8d0',.5),6);boru(np.array([[-.70,0,-.50],[-.50,0,-.35]]),.07,mat('4a2f1c',.8),12);simge('cop_olta')
@e
def cop_odun():
    m=AG('4d3a28',.55,gs=4);t=t01(40);boru(np.stack([-.85+1.7*t,.03*np.sin(t*6),-.25+.5*t+.05*np.sin(t*9)],1),.17*(1+.10*np.sin(t*21)+.05*np.sin(t*50)),m,16);boru(np.stack([.1+.32*t01(10),0*t01(10),.05+.42*t01(10)],1),np.linspace(.10,.05,10),m,12)
    for i in range(9): kure(.07*r.uniform(.6,1.3),mat('4a6a2c',.8,gur=.4,gs=20),yer=(-.6+.15*i,-.13,-.12+.075*i+.05*(i%2)))
    simge('cop_odun')
@e
def cop_kumas():
    u,v=np.meshgrid(np.linspace(-1,1,60),np.linspace(-1,1,60));z=.13*np.sin(u*5+v*2)+.10*np.sin(v*6-u*2)+.05*np.sin(u*13);P=np.stack([u*.72+.06*np.sin(v*9),v*.6+.05*np.sin(u*11),z],-1);kes=(np.abs(u)<.93+.07*np.sin(v*31))&(np.abs(v)<.90+.10*np.sin(u*27))&~((np.hypot(u-.35,v+.3)<.20+.04*np.sin(np.arctan2(v+.3,u-.35)*7)));i=np.arange(3600).reshape(60,60);F=[(i[a,b],i[a,b+1],i[a+1,b+1],i[a+1,b]) for a in range(59) for b in range(59) if kes[a,b]];s=agac_dok('6d4a3c','8f6a55',ince=160);ag(P.reshape(-1,3),F,mat('7c5646',.9,gur=.35,gs=5),kalin=.02);simge('cop_kumas',(math.radians(42),0,math.radians(12)))
@e
def cop_anahtar(): anahtar_('cop_anahtar',mat('7a4a2a',.7,.5,gur=.55,gs=9,kabg=.9))
def anahtar_(ad,m,tas=None):
    a=np.linspace(0,2*np.pi,49);
    for q,x,z in((.23,-.55,0),) if not tas else ((.25,-.55,0),(.10,-.55,.30),(.10,-.55,-.30),(.10,-.86,0)): boru(np.stack([x+q*np.cos(a),0*a,z+q*np.sin(a)],1),.058 if q>.2 else .032,m,12)
    boru(np.array([[-.30,0,0],[.80,0,0]]),.062,m,14);[boru(np.array([[x-.04,0,0],[x+.04,0,0]]),.095,m,14) for x in(-.24,-.12)];kutu(.10,.09,.30,m,yer=(.62,0,-.16));kutu(.10,.09,.22,m,yer=(.44,0,-.13));kutu(.07,.09,.10,m,yer=(.53,0,-.25))
    if tas: kure(.13,mat(tas,.08,coat=1.,em=.5),yer=(-.55,-.02,0))
    simge(ad,(0,math.radians(-38),0),1.0)
@e
def batik_anahtar(): anahtar_('batik_anahtar',MET('d8a53c',.3,.25),'1fd0c0')
@e
def cop_sise():
    c=mat('6fae7c',.05,cam=.85,coat=.6);torna([(.001,-.75),(.27,-.75),(.30,-.70),(.30,-.05),(.27,.10),(.13,.28),(.10,.34)],c,kalin=.03);a=np.linspace(0,2*np.pi,30,endpoint=False);P=np.stack([np.stack([.10*np.cos(a),.10*np.sin(a),np.full(30,.33)],1),np.stack([.10*np.cos(a),.10*np.sin(a),.42+.10*np.sin(a*3)+.05*np.sin(a*7)],1)]);V,F=iz(P);ag(V,F,c,kalin=.02);kutu(.02,.20,.16,c,pah=.002,yer=(.42,-.1,-.68),don=(.3,.6,.2));kutu(.02,.14,.12,c,pah=.002,yer=(-.46,0,-.70),don=(1,.3,.8));simge('cop_sise',(math.radians(10),math.radians(18),0))
@e
def cop_yosun():
    for i in range(16):
        t=t01(36);a=r.uniform(-1.1,1.1);l=r.uniform(.8,1.45);x=a*.35+np.sin(a)*l*.55*t+.09*np.sin(t*8+i);z=-.75+l*t*np.cos(a*.6);w=.075*np.sin(np.pi*np.clip(.1+t*.9,0,1))**.6*(1+.25*np.sin(t*26));y=r.uniform(-.2,.2)+.10*np.sin(t*5+i);P=np.stack([np.stack([x-w,y,z],1),np.stack([x,y-.03,z],1),np.stack([x+w,y,z],1)],1);V,F=iz(P,False);ag(V,F,mat(['3f6a2a','567d2e','2c5530','75863a'][i%4],.3,gur=.3,gs=6,coat=.7),kalin=.008)
    simge('cop_yosun')
def kaya_(ad,c,dam=None,m=0,em=0.,n=5,kris=None,s=1.):
    for i in range(n):
        a=i*2.4;q=.30 if i else 0;x,y,z,b=q*math.cos(a)*1.25,q*math.sin(a)*.6,-.28+.08*(i%2)+(.30 if not i else 0),(.42 if not i else .27)*s;tt=np.linspace(-np.pi/2,np.pi/2,14);aa=np.linspace(0,2*np.pi,18,endpoint=False);rr=np.random.default_rng(i+len(ad)).uniform(.80,1.10,(14,18));P=np.array([[(math.cos(p)*math.cos(w)*b*rr[j,k],math.cos(p)*math.sin(w)*b*rr[j,k],math.sin(p)*b*.85*rr[j,0]) for k,w in enumerate(aa)] for j,p in enumerate(tt)]);V,F=iz(P);o=ag(V,F,mat(c,.7,gur=.45,gs=6,kabg=.8),yer=(x,y,z));o.data.polygons.foreach_set('use_smooth',[False]*len(F))
        if dam:
            for _ in range(7): d=r.normal(0,1,3);d[1]=-abs(d[1]);d/=np.linalg.norm(d);o=kure(b*r.uniform(.14,.26),mat(dam,.2,m,em=em,gur=.15,gs=20),yer=(x+d[0]*b*.80,y+d[1]*b*.80,z+d[2]*b*.70),ol=(1,.7,.8));o.rotation_euler=r.uniform(0,3,3)
    simge(ad,(math.radians(8),0,0),1.08)
@e
def kor_parca(): kaya_('kor_parca','2a1512','ff6a18',0,2.2,4)
@e
def demir_cevher(): kaya_('demir_cevher','5a4a42','a08478',.9)
@e
def gumus_cevher(): kaya_('gumus_cevher','4d5056','eef3f8',1.)
@e
def altin_cevher(): kaya_('altin_cevher','53483a','ffc02c',1.)
def kristal_(ad,c,n=7,em=.25):
    for i in range(n):
        a=i*2.4;l=(1.25 if not i else r.uniform(.55,.95));b=.17 if not i else r.uniform(.09,.13);e_=(math.radians(26 if i else 3)*math.sin(a),math.radians(34 if i else -4)*math.cos(a),a);w=np.linspace(0,2*np.pi,6,endpoint=False);P=np.array([[(q*b*math.cos(x),q*b*math.sin(x),z*l) for x in w] for q,z in((.7,0),(1,.12),(1,.72),(.03,1))]);V,F=iz(P);o=ag(V,F,mat(c,.05,.1,cam=.5,coat=1.,em=em),yer=(.20*math.cos(a)*(i>0),.12*math.sin(a)*(i>0),-.62),don=e_);o.data.polygons.foreach_set('use_smooth',[False]*len(F))
    simge(ad)
@e
def kristal_parca(): kristal_('kristal_parca','c07cff')
@e
def su_kristali(): kristal_('su_kristali','2fc8ff',6,.35)
@e
def balik_kese(): kese_('balik_kese','3f6d7a')
def kese_(ad,c):
    n=40;m=60;t=np.linspace(0,1,n);R=np.interp(t,[0,.05,.35,.68,.78,.86,1],[.02,.38,.62,.36,.20,.24,.36]);a=np.linspace(0,2*np.pi,m,endpoint=False);P=np.stack([np.stack([q*np.cos(a)*(1+.05*np.sin(a*9)*min(1,max(0,(u-.35)*3))),q*np.sin(a)*.85*(1+.05*np.sin(a*9)*min(1,max(0,(u-.35)*3))),np.full(m,-.68+1.30*u)],1) for q,u in zip(R,t)]);V,F=iz(P);ag(V,F,mat(c,.8,gur=.3,gs=14,kabg=.5));b=np.linspace(0,2*np.pi,40);boru(np.stack([.225*np.cos(b),.20*np.sin(b),np.full(40,.335)],1),.035,MET('d8a53c',.4),8);u=t01(14);[boru(np.stack([.03+g*.22*u,-.22-.05*u,.33-.38*u**1.6],1),.020,mat('d8b070',.7),8) for g in(-1,1)];t2=np.linspace(0,1,20);boru(np.stack([-.16+.30*t2,-.56-.0*t2,-.10+.04*np.sin(t2*3)],1),.055*np.sin(np.pi*np.clip(t2,.08,1))**.8,mat('f0e2b8',.5),10);boru(np.array([[-.14,-.56,-.10],[-.25,-.55,-.03]]),np.array([.02,.055]),mat('f0e2b8',.5),8);boru(np.array([[-.14,-.56,-.10],[-.25,-.55,-.18]]),np.array([.02,.055]),mat('f0e2b8',.5),8);simge(ad,ol=1.1,yer=(0,0,.02))
@e
def yem_nadir(): kese_('yem_nadir','7a3b8a')
@e
def balik_tilsim():
    g=MET('e2b04a',.25);b=np.linspace(0,2*np.pi,49);boru(np.stack([.46*np.cos(b),0*b,.46*np.sin(b)-.15],1),.065,g,12);torna([(.001,-.02),(.43,-.02),(.43,.02),(.001,.02)],mat('0f5f6a',.2,.4,coat=1.),don=(math.pi/2,0,0),yer=(0,0,-.15));t=t01(24);boru(np.stack([-.26+.44*t,0*t-.07,-.15+.03*np.sin(t*3)],1),.10*np.sin(np.pi*np.clip(t,.04,.97))**.7,g,12);[boru(np.array([[-.24,-.07,-.14],[-.36,-.07,-.14+s*.12]]),np.array([.02,.075]),g,8) for s in(-1,1)];kure(.018,mat('101010',.1),yer=(.10,-.17,-.12));boru(np.stack([.10*np.cos(b),0*b,.10*np.sin(b)+.40],1),.028,g,8);t=t01(30);[boru(np.stack([s*(.05+.42*t**.8),0*t,.45+.50*np.sin(t*1.7)],1),.024,mat('a03226',.8),8) for s in(-1,1)];simge('balik_tilsim',ol=1.02,yer=(0,0,-.10))
@e
def balik_yuzuk():
    g=MET('dfe4ea',.18);b=np.linspace(0,2*np.pi,61);boru(np.stack([.48*np.cos(b),0*b,.48*np.sin(b)-.18],1),.085+.02*np.abs(np.sin(b*6)),g,14);torna([(.13,.0),(.24,.06),(.26,.14),(.22,.16)],g,yer=(0,0,.28));kure(.205,mat('1560c8',.04,coat=1.,em=.18),yer=(0,0,.48),ol=(1,1,.85));[kure(.045,mat('f6f2ea',.12,coat=1.),yer=(s*.27,-.02,.33)) for s in(-1,1)];simge('balik_yuzuk',(math.radians(14),0,math.radians(28)),1.02,(0,0,.0))
@e
def olta_tas(): 
    a=np.linspace(0,2*np.pi,8,endpoint=False)+.39;P=np.array([[(q*math.cos(x),q*math.sin(x)*.55,z) for x in a] for q,z in((.02,-.62),(.40,-.42),(.56,.0),(.40,.42),(.02,.62))]);V,F=iz(P);o=ag(V,F,mat('1f7f86',.12,.3,coat=1.,em=.12));o.data.polygons.foreach_set('use_smooth',[False]*len(F));t=np.linspace(0,1,40);boru(np.stack([.13*np.cos(1.9+t*4.6)+.02,np.full(40,-.36),-.10+.15*np.sin(1.9+t*4.6)],1),.028,mat('ffd878',.2,.6,em=.9),8);boru(np.array([[.13,-.36,-.06],[.13,-.34,.27]]),.028,mat('ffd878',.2,.6,em=.9),8);simge('olta_tas',(0,0,0),1.15)
@e
def harita_parca():
    u,v=np.meshgrid(np.linspace(-1,1,50),np.linspace(-1,1,50));S=256;V_,U_=np.mgrid[0:S,0:S]/S;n=gf(np.random.default_rng(8).normal(0,1,(S,S)),9);n/=n.std();A=hx('d8bc84')*(1+.10*n[...,None]);ka=np.minimum.reduce([U_,1-U_,V_,1-V_]);A=A*np.clip(.45+ka*6,0,1)[...,None]
    x=U_*2-1;y=V_*2-1;yol=np.exp(-((y-.35*np.sin(x*3.2)-.05)/.035)**2)*(np.sin(x*28)>-.1);A=A*(1-.8*yol[...,None])+hx('7a2a18')*.8*yol[...,None];X=np.minimum(np.abs((x-.55)-(y-.30)),np.abs((x-.55)+(y-.30)));xx=((X<.05)&(np.hypot(x-.55,y-.30)<.20)).astype(float)[...,None];A=A*(1-xx)+hx('b01c14')*xx;kiy=np.exp(-((n*.25+y+.55)/.02)**2)[...,None]*.6;A=A*(1-kiy)+hx('3a5a6a')*kiy
    P=np.stack([u*.72,v*.60,.07*np.sin(u*3)+.05*np.sin(v*4)],-1);kes=(u<.80+.16*np.sin(v*7)+.05*np.sin(v*23))&(v>-.92+.06*np.sin(u*19));i=np.arange(2500).reshape(50,50);F=[(i[a,b],i[a,b+1],i[a+1,b+1],i[a+1,b]) for a in range(49) for b in range(49) if kes[a,b]];ag(P.reshape(-1,3),F,mat(dok=np.clip(A,0,1),r=.85),np.stack([(u+1)/2,(v+1)/2],-1).reshape(-1,2),kalin=.015);simge('harita_parca',(math.radians(52),0,math.radians(-12)),1.05)
def sandik_(ad,a,b,g,tas,yos=False):
    m=mat(dok=agac_dok(a,b),r=.6);g=MET(g,.32,.2);kutu(1.25,.80,.52,AG(a,.4),yer=(0,0,-.32));t=np.linspace(0,np.pi,21);P=np.array([[(x,-.40*math.cos(q),-.05+.36*math.sin(q)) for q in t] for x in np.linspace(-.625,.625,12)]);V,F=iz(P,False);ag(V,F,AG(a,.4));[ag([(s*.625,-.40*math.cos(q),-.05+.36*math.sin(q)) for q in t]+[(s*.625,0,-.05)],[(i,i+1,21) for i in range(20)],AG(a,.4)) for s in(-1,1)]
    for x in(-.50,0,.50): boru(np.array([(x,-.415*math.cos(q),-.05+.375*math.sin(q)) for q in t]),.045,g,8);kutu(.10,.84,.54,g,yer=(x,0,-.32))
    kutu(1.30,.84,.07,g,yer=(0,0,-.07));kutu(.24,.10,.28,g,yer=(0,-.42,-.12));kure(.06,mat(tas,.08,coat=1.,em=.8),yer=(0,-.49,-.08))
    if yos:
        for i in range(12): kure(.09*r.uniform(.6,1.4),mat(['3f6a3a','2f5a44','8a8a6a'][i%3],.7,gur=.5,gs=22),yer=(r.uniform(-.6,.6),-.40*r.uniform(.6,1),r.choice([.12,-.5,-.30])+r.normal(0,.05)),ol=(1.4,.6,.6))
    simge(ad,(math.radians(10),0,math.radians(-26)),1.12,(0,0,.06))
@e
def batik_sandik(): sandik_('batik_sandik','2f3a30','4d5a48','8a7a4a','20e0d0',True)
@e
def balik_sandik(): sandik_('balik_sandik','6b3d1c','8f5a2c','e0ac48','3a9cff')
@e
def balik_bicak(): t=t01(30);w=.10*np.interp(t,[0,.1,.6,1],[.9,1,.95,.02]);x=-.05+.92*t;P=np.stack([np.stack([x,0*t-.012,-w*.6],1),np.stack([x,0*t,w+.05*t**2],1),np.stack([x,0*t+.012,-w*.6],1)],1);V,F=iz(P);ag(V,F,MET('dfe6ec',.16));boru(np.array([[-.06,0,.02],[-.02,0,.02]]),.12,MET('c89a48',.3),14,ol=(1,.5,1));t=t01(20);boru(np.stack([-.82+.78*t,0*t,-.02+.03*np.sin(t*3)],1),.085*(1+.10*np.sin(t*9)),AG('6a3f20',.4),14);[kure(.022,MET('e0b860',.3),yer=(x,-.085,0)) for x in(-.62,-.40,-.20)];simge('balik_bicak',(0,math.radians(-35),0),1.06)
@e
def balik_ates():
    for i in range(6): a=i*np.pi/3;boru(np.array([[.62*math.cos(a),.62*math.sin(a)*.7,-.62],[.02*math.cos(a),0,-.22]]),.075,AG('4d3018',.5),10)
    for i in range(11): a=i*2*np.pi/11;kure(.13,mat('6a6660',.8,gur=.4,gs=7),yer=(.74*math.cos(a),.50*math.sin(a),-.66),ol=(1,1,.75))
    for i,(c,s,em) in enumerate((('ff4a10',1.,2.4),('ff8a1c',.74,3.6),('ffd860',.46,5.))):
        for k,(x,l) in enumerate(((0,1.),(-.20,.62),(.21,.70))): t=t01(26);boru(np.stack([x*s+.07*np.sin(t*5+k*2),np.full(26,-.10*i-.05),-.48+(1.18*l*s)*t],1),np.maximum(.003,.23*s*np.sin(np.pi*np.clip(.14+t*.86,0,1))**1.1*(1-.55*t)*(.8 if k else 1)),mat(c,.5,em=em),12)
    simge('balik_ates',ol=1.0,yer=(0,0,.02))
def yemek_(ad,b,ek=None):
    t=np.linspace(0,1,2);torna([(.001,-.05),(.92,-.05),(.95,0.),(.92,.04),(.001,.04)],mat(dok=agac_dok('6e4322','9a6a3a'),r=.6),ol=(1,.62,1),yer=(0,.12,-.42),don=(math.radians(14),0,0)) if False else kutu(1.72,.95,.09,AG('8a5a30',.35,gs=5),pah=.05,yer=(0,.15,-.40))
    f=len(bpy.context.scene.objects);balik(b,b not in('altin_koi','ejder_sazani','somon'));yeni=list(bpy.context.scene.objects)[f:];e_=bpy.data.objects.new('e2',None);bpy.context.scene.collection.objects.link(e_)
    for o in yeni: o.parent=e_
    e_.rotation_euler=(math.radians(-24),math.radians(-4),0);e_.location=(-.02,-.02,-.10);e_.scale=(1.0,)*3
    for i in range(3): torna([(.001,-.018),(.13,-.018),(.13,.018),(.001,.018)],mat('ffd83a',.35,gur=.1,gs=20,coat=.4),yer=(.40+.13*i,-.36,-.33),don=(math.radians(28),.1*i,0))
    for i in range(12): kure(.05,mat('4f8a2a',.5),yer=(-.62+r.normal(0,.09),-.36+r.normal(0,.04),-.30+r.normal(0,.03)),ol=(1.4,.5,.7),don=tuple(r.uniform(0,3,3)))
    if ek: [kure(.03,mat(ek,.2,.7,em=.8),yer=(r.uniform(-.6,.6),-.35,r.uniform(-.2,.35))) for _ in range(9)]
    simge(ad,(math.radians(22),0,math.radians(-6)),1.0,(0,0,.06))
for k,b,q in(('sazan','sazan',None),('levrek','levrek',None),('somon','somon',None),('sudak','sudak',None),('alabalik','alabalik',None),('altinkoi','altin_koi','ffd23a'),('ejder','ejder_sazani','ff6a20')): E_['ye_'+k]=(lambda k=k,b=b,q=q:yemek_('ye_'+k,b,q))
# oltalar: oyundaki renklerle aynı tablo
OLTA=[('b8924e','b8924e','8a6a3a','b0a080',0),('a87a3c','5a3620','8a6238','a88a50',0),('5e3a20','6a4426','c0703a','c0703a',0),('6e4522','3a2416','b8863a','b8863a',1),('c09a58','4a4a54','dfe6ee','dfe6ee',1),('4a2a18','1f4fa0','d8dfe8','c8a050',1),('22345e','14305a','bcd4ea','3fb0e8',2),('dfe6f4','6a8ad0','f2f6ff','8fc8ff',2),('7a2410','b03018','ffc840','ffc840',3),('15131a','1a1a22','ffc23a','20e0cc',4)]
for i,q in enumerate(OLTA):
    def f(i=i,q=q):
        g,s,h,k,su=q;t=t01(60);bam=i in(0,1,4);L=np.stack([-.80+1.55*t,0*t,-.80+1.50*t+.10*t**3],1);bog=1+(.16*np.exp(-((t*7%1-.5)/.06)**2) if bam else 0);par=dict(em=.25) if i==7 else {};boru(L,(.062-.045*t)*bog,mat(g,.35 if i>5 else .55,.15 if i>5 else 0,gur=.25,gs=9,coat=.6 if i>4 else .1,**par),14)
        hm=MET(h,.22);u=t<.24;v=t[u];boru(L[u],.082*(1+.05*np.sign(np.sin(v*420))),mat(s,.7,gur=.2,gs=30),14)
        for x in(0,.245,.40,.56,.72,.86,.985): p=L[int(x*59)];d=(L[-1]-L[0])/np.linalg.norm(L[-1]-L[0]);b=(.10 if x<.3 else .068-.03*x);boru(np.array([p-d*.022,p+d*.022]),b,hm,14)
        a=np.linspace(0,2*np.pi,25);n=np.array([.70,0,-.72])
        for x in(.40,.56,.72,.86): p=L[int(x*59)]+n*.105;boru(np.stack([p[0]+.045*np.cos(a),0*a,p[2]+.045*np.sin(a)],1),.012,hm,8)
        if su>=1: b=np.linspace(0,1,120);y=L[(14+b*30).astype(int)];w=b*(16 if su<3 else 24);n2=np.stack([np.cos(w)*.72,np.sin(w),-np.cos(w)*.70],1);boru(gf(y,(2,0),mode='nearest')+n2*(.055 if su<3 else .078),(.012 if su<3 else .030*(1-.6*b)) ,mat(k,.2,.9,em=.35 if su in(2,4) else .05),8)
        if su>=3:
            p=L[44]+np.array([.02,-.10,.0]);kure(.10,hm,yer=tuple(p),ol=(1.25,.8,.9));[boru(p+np.array([-.02,g*.04,.05])+np.array([-.16,g*.03,.12])*t01(8)[:,None],.022*(1-.9*t01(8)),hm,8) for g in(-1,1)];boru(p+np.array([.09,0,-.01])+np.array([.10,0,-.03])*t01(6)[:,None],.055*(1-.4*t01(6)),hm,10);kure(.022,mat(k if su==4 else 'ff3020',.1,em=3.),yer=(p[0]+.05,p[1]-.075,p[2]+.03))
        t=t01(50);B0=L[-1];M=np.stack([B0[0]+.10*np.sin(t*3),0*t-.05,B0[2]-1.12*t],1);boru(M,.0085,mat('f4f4ee',.4,em=.3),6);p=M[-1];kure(.085,mat('d8301c',.25,coat=.8),yer=(p[0],p[1],p[2]-.02),ol=(1,1,1.25));kure(.080,mat('f6f2e6',.25,coat=.8),yer=(p[0],p[1],p[2]-.075),ol=(1,1,1.2));boru(np.array([p+[0,0,.05],p+[0,0,.18]]),.014,mat('f0c020',.4),8)
        simge(f'olta_{i}',ol=.98,yer=(-.04,0,-.02))
    E_[f'olta_{i}']=f
@e
def vurdu():  # baş üstü simgesi: kancadaki balık
    balik('sazan');don_hepsi((0,math.radians(-58),0),(-.06,0,-.16),.80);h=MET('5a6470',.3);t=np.linspace(0,1,40);a=t*4.1;boru(np.stack([.42-.13*(1-np.cos(a))*1.,0*t-.25,.62-.15*np.sin(a)-.12],1),.026,h,10);boru(np.array([[.42,-.25,.52],[.42,-.25,1.02]]),.022,h,8);cek('vurdu');print('vurdu')
if __name__=='__main__':
    for a in sys.argv[1:] or list(E_):
        try: sah();E_[a]()
        except Exception: import traceback;traceback.print_exc();print('HATA',a)
