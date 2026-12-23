"""Kısa etekli, pantolonlu ve çizmeli zırhlar. Her sınıfta en çok bir iki uzun parça bulunur.
python3 kisa.py ÇIKTI KAYNAK [war3 mag5 spi8 ...]
Büyücünün t3 (tasarim.py) ve t7 (tasarim2.py) cübbeleri bilerek uzun bırakıldı."""
import re,inspect,celik
from celik import *
TEN='dcb9ac'
def skin(c=TEN):
    b=B.C(c)
    def f(q): n=B.noise(q.h,q.w,q.ppm*.10,q.rng);g=B.noise(q.h,q.w,q.ppm*.004,q.rng,2); return B.flat(q.h,q.w,b)*(.96+.07*n+.02*(g-.5))[...,None],np.full_like(n,.52)+.06*(g-.5),np.zeros_like(n),(g-.5)*.10
    return f
emb=lambda c,p,s=.17:M.cloth(c,'scroll',p,s,.80,.10)
class K(C3):
    def __init__(s,cls,body,hm):
        super().__init__(cls,body,hm)
        if cls!='spi':
            # omuzdan boyuna eğimli iniş: düz bant oluşmasın
            t=s.t;y=t.C[:,1];ay=body.at['LeftArm'][1];h=(hm-ay);Y=[ay-.035,ay-.005,ay+h*.35,ay+h*.7,hm];A,Q=(([.215,.190,.150,.108,.082],[.165,.125,.110,.095,.080]) if cls=='war' else ([.205,.185,.145,.100,.074],[.160,.112,.102,.090,.074]))
            a,b=[gaussian_filter1d(np.interp(y,Y,v),.8,mode='nearest')[:,None] for v in(A,Q)];lim=1/((np.abs(np.sin(t.th))[None]/a)**2.2+(np.abs(np.cos(t.th))[None]/b)**2.2)**(1/2.2);w=ss(ay-.05,ay-.02,y)[:,None]
            t.R=t.R*(1-w)+np.minimum(t.R,lim)*w
            if cls=='mag': # cübbe yerine gerçek bacak ölçüsü
                for l in s.L.values(): g=l['leg'];q=g.t/g.len;kn=g.knee/g.len;g.R=gaussian_filter1d(np.interp(q,[0,.12,kn*.55,kn,kn+(1-kn)*.30,kn+(1-kn)*.70,1],[.112,.104,.084,.064,.067,.050,.044]),1.5,mode='nearest')[:,None]*(1+.05*np.cos(g.th*2))[None]+.010*np.exp(-((q-kn-(1-kn)*.3)/.12)**2)[:,None]*np.maximum(-np.cos(g.th),0)[None]
            # ince ve uzun duruş: bel ve bacak daralır, omuz hafif küçülür
            hy=body.at['Hips'][1];top=hm;f=np.interp(y,[hy-.10,hy,hy+.14,ay-.12,ay-.02,top],[.88,.86,.82,.90,.93,1.] if cls=='war' else [.90,.89,.88,.93,.96,1.]);t.R=t.R*f[:,None]
            for l in s.L.values(): l['leg'].R=l['leg'].R*(.80 if cls=='war' else .84);l['arm'].R=l['arm'].R*(.88 if cls=='war' else .92)
            return
        # sırttaki saç ölçüyü şişiriyordu: kadın bedeni kum saati biçiminde tanımlanır
        t=s.t;y=t.C[:,1];Y=[.927,1.0,1.06,1.12,1.165,1.22,1.28,1.32,1.345,1.362,1.378,1.392]
        f=lambda v:gaussian_filter1d(np.interp(y,Y,v),1.3,mode='nearest')
        a=f([.152,.154,.136,.101,.090,.099,.117,.128,.130,.106,.060,.048]);d=f([.098,.100,.090,.076,.073,.084,.100,.088,.070,.056,.048,.045]);b=f([.120,.116,.090,.070,.068,.076,.086,.088,.080,.066,.052,.047])
        c,k=np.cos(t.th)[None],np.sin(t.th)[None];z=np.where(c>0,d[:,None],b[:,None]);t.R=1/((np.abs(k)/a[:,None])**2.2+(np.abs(c)/z)**2.2)**(1/2.2)
        t.R=t.R+.040*np.exp(-((y[:,None]-1.270)/.034)**2-((np.abs(t.th)[None]-.52)/.27)**2)
        for l in s.L.values():
            g=l['leg'];q=g.t/g.len;kn=g.knee/g.len;r=gaussian_filter1d(np.interp(q,[0,.12,kn*.55,kn,kn+(1-kn)*.30,kn+(1-kn)*.70,1],[.092,.086,.066,.046,.050,.034,.029]),1.5,mode='nearest')[:,None]*(1+.05*np.cos(g.th*2))[None]
            m=l['arm'];e=m.elbow/m.len;m.R=gaussian_filter1d(np.interp(m.t/m.len,[0,.10,e*.55,e,e+(1-e)*.3,1],[.041,.044,.039,.034,.036,.024]),1.2,mode='nearest')[:,None]*np.ones((1,len(m.th)));m.R*=np.sqrt(np.clip(1-(1-np.clip(m.t/.055,0,1))**2,.02,1))[:,None]
            g.R=r+.010*np.exp(-((q-kn-(1-kn)*.3)/.12)**2)[:,None]*np.maximum(-np.cos(g.th),0)[None]
    def greave(s,S,paint,edge,off=.011,ridge=.010,top=.05,bot=.03,span=118,m=22,cut=None):
        """Bileğe doğru daralan baldırlık."""
        off*=s.ince(.62,.70); tb=s.L[S]['leg'];tp=min(.020,off*.55); return s.limb_plate(S,'leg',tb.knee+top,tb.len-bot,-span*D,span*D,off,paint,edge,{'Leg':1.},16,m,shape=lambda q,f:ridge*np.exp(-(q/.16)**2)*(1-.3*f)-tp*f**.8+.006*np.sin(np.pi*np.clip(f*1.5,0,1)),cut=cut or (lambda q:.028*np.abs(q)**1.5,lambda q:-.02*np.abs(q)))
    def knee(s,S,paint,edge,off=.017,h=.075,sp=None): super().knee(S,paint,edge,off*s.ince(.8,.8)+(.006 if s.cls=='war' else 0),h,sp)
    # Metin yazılırken bol tutulan ölçüler burada tek yerden inceltilir.
    ince=lambda s,w,m,p=1.: dict(war=w,mag=m,spi=p)[s.cls]
    def pants(s,paint,bol=.040,alt=.62): super().pants(paint,bol*s.ince(.42,.62),alt)
    def skirt(s,y0,y1,a0,a1,flare,*a,**k):
        if 'off' in k: k['off']*=s.ince(.80,.86)
        return super().skirt(y0,y1,a0,a1,flare*s.ince(.62,.72),*a,**k)
    def lames(s,S,n,paints,edge,t0=-.01,t1=.20,off=.022,flare=.016,*a,**k): return super().lames(S,n,paints,edge,t0,t1,off*s.ince(.70,.80),flare*s.ince(.70,.8),*a,**k)
    def cap(s,S,paint,edge,a1=52,size=1.4,*a,**k): return super().cap(S,paint,edge,a1,size*s.ince(.84,.90),*a,**k)
    def cuisse(s,S,*a,**k):
        if s.cls=='spi': return super().cuisse(S,*a,**k) # bol pantolonun üstünde uyluk levhası yırtık görünüyordu
    def pad(s,S,w,out,up,paint,edge,tip=.06,droop=.06,er=.0062,n=1,inn=-.050,y0=.072,z0=-.005,dy=.050,notch=0.,roll=.0,lift=0.):
        """Boyundan dışa açılan, ucu yukarı kıvrık omuzluk."""
        k_=s.ince(.80,.86);w*=k_;out=inn+(out-inn)*k_;up*=k_;tip*=k_; A_=s.L[S]['A'];g=s.L[S]['sg'];o0=[]
        for j in reversed(range(n)):
            u=np.linspace(0,1,13)[:,None];v=np.linspace(-1,1,25)[None];sc=1-.10*j; X=inn+(out-inn)*sc*u+tip*sc*u**2.2*(1-np.abs(v))**1.2-notch*np.cos(v*np.pi*2.5)*u**3*.5; Y=y0+lift+.020*np.sin(np.pi*u)+up*u**2.4-droop*v**2*(.5+.7*u)-dy*j; Z=z0+w*v*(.70+.34*np.sin(np.pi*np.clip(u*.80+.10,0,1)))*(1-.02*j)
            P=A_+np.stack([g*X*np.ones_like(v),Y,Z],-1); W=s.bone(P,**{S+'Shoulder':(.72-.35*u*np.ones_like(v)).reshape(-1),S+'Arm':(.28+.35*u*np.ones_like(v)).reshape(-1)}); o=np.stack([-g*up*4*u**1.4*np.ones_like(v)+g*.2,np.ones_like(Y),v*.8*np.ones_like(u)],-1); pt=paint[j%len(paint)] if isinstance(paint,list) else paint; s.plate(P,W,pt,edge,er,out=o); s.grid(P-unit(o)*.007,np.stack([(v+1)*w*np.ones_like(u),u*(out-inn)*np.ones_like(v)],-1),W,pt,out=-o); o0=(P,W.reshape(13,25,-1),o)
        return o0
    def wrap(s,S,k,t0,t1,paint,edge=None,off=.006,edges='tb',cut=None,er=.004,flare=0.,bulge=0.,rows=18):
        """Kol ya da bacağı saran dar parça: eldiven, tayt, çizme."""
        tb=s.L[S][k]; a=np.linspace(-np.pi,np.pi,37); f=np.linspace(0,1,rows)[:,None]; q=np.cos(a)[None]; T0=t0+(cut[0](q) if cut else 0); T1=t1+(cut[1](q) if cut else 0); TH=a[None]*np.ones((rows,1)); T=np.clip(T0+(T1-T0)*f,0,tb.len)*np.ones_like(TH); r=gaussian_filter1d(gaussian_filter1d(tb.r(T,TH),2.2,axis=0,mode='nearest'),2.,axis=1,mode='wrap'); P=tb.pos(T,TH,r+off+flare*(f if k=='arm' else (1-f))**3+bulge*np.sin(np.pi*f)); j=tb.elbow if k=='arm' else tb.knee; w=ss(j-.06,j+.06,T).reshape(-1); n1,n2=(('Arm','ForeArm') if k=='arm' else ('UpLeg','Leg')); s.plate(P,s.bone(P,**{S+n1:1-w+1e-4,S+n2:w+1e-4}),paint,edge,er,out=s.outv(tb,T,TH),edges=edges); return P
    def neck(s,paint,edge,h=.040,off=.0075): super().neck(paint,edge,min(h,.017) if s.cls=='spi' else h,off)
    def bare(s,arm=True,leg=True,body=None,boot='2a2226',sh=None):
        sk=skin(); s.under(body or sk,sk if arm else sh,sk if leg else sh,M.leather(boot,False),off=.002)
    def corset(s,y0,y1,paint,edge,off=.012,dip=.050,v=.0,low=.03,back=.10,er=.0046,bust=.010,lace=None):
        """Göğsü kalp biçimli kesimle saran korse; arkası alçak."""
        y,a,top=s.anc(); s.torso_plate(y0,y1,-100*D,100*D,off,paint,edge,34,52,lambda q,k:bust*np.exp(-((np.abs(q)-.27)/.19)**2-((k-.20)/.13)**2)-.004*np.exp(-(q/.05)**2)*(k<.4),er,'tblr',(lambda q:-dip*np.exp(-(q/.10)**2)-.030*np.clip(np.abs(q)-.55,0,1)**1.2,lambda q:-low*np.exp(-(q/.28)**2)))
        s.torso_plate(y0,y1-back,84*D,276*D,off-.001,paint,edge,20,40,None,er,'tblr',(lambda q:-.03*np.exp(-(q/.4)**2)+.055*np.abs(q)**4,lambda q:0*q))
        if lace is not None:
            for k in range(7): t=y0+.02+(y1-back-y0-.05)*k/6; c=[frontpt(s,t+.012*e,180+7*e,off+.008) for e in (-1,1)]; s.trim(np.linspace(c[0],c[1],5),np.repeat(s.wt([t]),5,0),lace,.0028)
    def hipbelt(s,paint,edge,gem=None,h=.045,off=.018,y0=.02,tilt=0.): s.belt(s.hip+y0,h,off,paint,edge,edge,gem,.026)
# ---------------- savaşçı: çelik seti kısaltılır, pantolonlar ayrışır
def _cev(ad,*D_):
    k=inspect.getsource(getattr(celik,ad))
    for a,b in D_:
        assert a in k,(ad,a);k=k.replace(a,b)
    exec(k,globals())
_cev('war1',("s.skirt(y+.03,y-.50,-17*D,17*D","s.skirt(y+.03,y-.25,-17*D,17*D"),("s.skirt(y+.03,y-.46,158*D,202*D","s.skirt(y+.03,y-.20,158*D,202*D"),("s.flaps((-62,62),.24","s.flaps((-62,62),.17"),("s.flaps((-112,112),.19","s.flaps((-112,112),.14"),("off=.024,ridge=.012,top=.10","off=.036,ridge=.012,top=.08"))
_cev('war2',("y-L,(c-7)*D,(c+7)*D,.05,rd,None,16,6,off=.060,leg=.5,wave=.004) for c,L in ((-26,.44),(-13,.36))","y-L,(c-7)*D,(c+7)*D,.05,rd,None,16,6,off=.060,leg=.5,wave=.004) for c,L in ((-26,.30),(-13,.24))"),("s.flaps(range(-165,180,30),.25","s.flaps(range(-165,180,30),.18"),("s.flaps(range(-150,181,30),.18","s.flaps(range(-150,181,30),.12"),("off=.026,ridge=.016,top=.10","off=.036,ridge=.016,top=.06"))
_cev('war3',("s.pants(bez('141816','28332e'))","s.pants(emb('16332b','a9c4b6'),.046)"),("s.flaps((-40,40,-140,140),.54,31,st,ed,.12,.026,pt=.16,leg=.60,n=18,shin=.12); s.flaps((-90,90),.34,20","s.flaps((-46,46),.20,26,st,ed,.06,.026,pt=.34); s.flaps((-136,136),.17,30,st,ed,.05,.026,pt=.3); s.flaps((-92,92),.13,18"),("s.skirt(y+.02,y-.60,-10*D,10*D,.04,cl,ed,20,7,off=.044,leg=.5,shin=.1,mid=True)","s.skirt(y+.02,y-.30,-11*D,11*D,.03,cl,ed,14,7,off=.044,leg=.45,mid=True,cut=lambda q:-.05*(1-np.abs(q)))"),
 ("P,W,d=s.cap(S,st,ed,64,1.7,.006,.026); s.dome(S,[(58,92,.032,dk)],dk,ed,size=1.6,er=.005)","P,W,d=s.cap(S,dk,ed,56,1.2,.005,.010); s.pad(S,.135,.150,.085,[st,dk],ed,tip=.050,n=2,notch=.030); s.lames(S,3,[st,dk],ed,.08,.23,.022,.012)"),("c=P[1,15]; s.fin(P[2,15]-d[2,15]*.006,[g*.42,.9,-.05],[g*.9,-.4,0],.20,.060,W[2,15],st,ed,hook=0,curl=-.02); s.fin(P[3,10]-d[3,10]*.006,[g*.45,.65,.62],[g*.8,-.4,.3],.12,.038,W[3,10],dk,ed); s.fin(P[3,20]-d[3,20]*.006,[g*.45,.65,-.62],[g*.8,-.4,-.3],.12,.038,W[3,20],dk,ed)","pass"),("off=.028,ridge=.022,top=.06","off=.040,ridge=.022,top=.02"))
_cev('war4',("s.pants(bez('14151b','2b2f3e'))","s.pants(emb('9aa3b2','4c5a78',.20),.050)"),("s.skirt(y+.02,y-.60,60*D,196*D,.17,bl,ed,24,20,off=.030,leg=.60,shin=.25,wave=.010); s.flaps((-30,28),.30,25","s.skirt(y+.02,y-.26,64*D,112*D,.05,bl,ed,14,10,off=.034,leg=.60,wave=.004); s.flaps((-30,28),.18,25"),("s.flaps((-80,-128),.36,24","s.flaps((-80,-128,128,172),.19,22"),("s.flaps((-55,),.20,18","s.flaps((-55,),.11,16"),("t=np.linspace(-1.05,1.15,15)[None]","t=np.linspace(-.80,.80,15)[None]"),(".075+.155*u*(1-.25*t**2),.150*np.sin(t)*(1+.15*u)",".075+.105*u*(1-.55*t**2),.165*np.sin(t)*(1+.10*u)"),("off=.028,ridge=.018,top=.05","off=.044,ridge=.018,top=.08"))
_cev('war5',("s.pants(bez('121118','272338'))","s.pants(emb('1a1526','7a66b0'),.034)"),("s.flaps((-66,66),.30,30,sm,ed,.07,.028,pt=.30)","s.flaps((-50,50),.17,24,sm,ed,.06,.028,pt=.45)"),("s.skirt(y+.04,y-.70,(c-33)*D,(c+33)*D,.17,sc,ed,26,15,off=.030,leg=.52,shin=.22,wave=.004,er=.0060,cut=lambda q,s_=np.sign(c):-.14*np.clip(.5+q*s_*-.5,0,1))","s.skirt(y+.04,y-.20,(c-33)*D,(c+33)*D,.07,sc,ed,14,15,off=.028,leg=.6,er=.0055,cut=lambda q,s_=np.sign(c):-.13*np.clip(.5+q*s_*.5,0,1))"),("s.skirt(y+.045,y-.34,(c-22)*D,(c+22)*D,.12,st,ed,13,11,off=.044,leg=.5,cut=lambda q:-.12*(1-np.abs(q)))","s.skirt(y+.045,y-.10,(c-22)*D,(c+22)*D,.05,st,ed,9,11,off=.040,leg=.5,cut=lambda q:-.09*(1-np.abs(q)))"),("s.skirt(y+.03,y-.40,-9*D,9*D","s.skirt(y+.03,y-.24,-9*D,9*D"),("off=.027,ridge=.026,top=.04","off=.040,ridge=.026,top=.00"))
_cev('war6',("s.pants(bez('17150f','3a3222'))","s.pants(emb('e0d6bf','b98a42'),.052)"),("s.skirt(y+.03,y-.37,a0*D,a1*D,.155,pl","s.skirt(y+.03,y-.21,a0*D,a1*D,.115,pl"),("s.skirt(y+.035,y-.10,a0*D","s.skirt(y+.035,y-.055,a0*D"),("s.skirt(y+.02,y-.48,-8*D,8*D","s.skirt(y+.02,y-.30,-8*D,8*D"),("off=.027,ridge=.012,top=.10","off=.036,ridge=.012,top=.06"))
_cev('war7',("s.pants(bez('10141d','26304a'))","s.pants(emb('17274a','a8c4e4'),.046)"),("((-34,.46,17),(34,.46,17),(-70,.40,16),(70,.40,16),(-105,.34,16),(105,.34,16))","((-34,.17,16),(34,.17,16),(-68,.13,16),(68,.13,16),(-104,.16,16),(104,.16,16),(-150,.13,20),(150,.13,20))"),("s.cape(top-.03,.16,54,.085,.17,nv,ed,30,26,er=.005,wave=.015)","s.skirt(y+.03,y-.30,-10*D,10*D,.03,nv,ed,14,7,off=.042,leg=.45,mid=True,cut=lambda q:-.05*(1-np.abs(q)))"),("off=.028,ridge=.030,top=.02","off=.040,ridge=.030,top=.00"))
_cev('war8',("s.pants(bez('100f11','2b1719'),.030)","s.pants(bez('17090b','5c1518'),.036)"),("for j in range(4): [s.skirt(y+.03-.085*j","for j in range(2): [s.skirt(y+.03-.085*j"),("s.skirt(y+.0,y-.50,-9*D,9*D","s.skirt(y+.0,y-.27,-9*D,9*D"),("s.skirt(y+.0,y-.56,168*D,192*D","s.skirt(y+.0,y-.24,168*D,192*D"),("off=.034,ridge=.026,top=.03","off=.044,ridge=.026,top=.02"))
_cev('war9',("s.cape(top-.03,.075,60,.095,.20,cr,gd,34,28,er=.006,wave=.016)","s.cape(top-.03,.17,56,.085,.15,cr,gd,36,30,er=.006,wave=.014,shin=.0)"),("s.pants(bez('110f10','33261a'))","s.pants(emb('4a0c1c','e8b858',.19),.050)"),("s.skirt(y+.02,y-.66,(c-24)*D,(c+24)*D,.17,bk,gd,24,13,off=.026,er=.0070,leg=.60,shin=.25","s.skirt(y+.02,y-.24,(c-24)*D,(c+24)*D,.085,bk,gd,14,13,off=.026,er=.0065,leg=.60"),("s.skirt(y+.03,y-.40,(c-19)*D,(c+19)*D,.12","s.skirt(y+.03,y-.13,(c-19)*D,(c+19)*D,.065"),("s.skirt(y+.035,y-.18,(c-14)*D,(c+14)*D,.06","s.skirt(y+.035,y-.055,(c-14)*D,(c+14)*D,.045"),("cut=lambda q:-.08*(1-np.abs(q))","cut=lambda q:-.07*(1-np.abs(q))"),("s.skirt(y+.01,y-.62,-13*D,13*D","s.skirt(y+.01,y-.34,-13*D,13*D"),("(.0,.40,.044),(.085,.24,.030),(-.085,.27,.032)","(.0,.29,.038),(.085,.17,.026),(-.085,.20,.028)"),("off=.030,ridge=.026,top=.02","off=.042,ridge=.026,top=.00"),("s.cuisse(S,st,gd,off=.026); ",""))
# ---------------- kara büyücü: pantolonlu büyülü zırhlar
def fit(s,S,paint,edge,ridge=.018,top=.02,off=.030,knee=None,ink=None): s.greave(S,paint,edge,off=off,ridge=ridge,top=top,cut=(lambda q:-.06*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,ink or paint,edge,.010,4); knee and s.knee(S,knee,edge,off+.012,.07)
def mag4(s):
    """Ak Kurt: kısa kürklü yelek, çapraz kayış, bol şalvar, sargılı çizme."""
    le,lk,bn=M.leather('5e4230'),M.leather('2a1d16'),M.metal('d9cdb2',.5,.5,None,False);fu=fur('8d867c','f4f0e8');sh=M.cloth('3a3f4a','wave','7d8798',.08,.86);gm=M.gem('7fd0e8',.6); y,a,top=s.anc(); s.under(sh,sh,M.cloth('1d1a18'),M.leather('33241a',False)); s.pants(emb('2b2a30','8f9ab0',.20),.045,.60)
    s.torso_plate(y+.02,top-.03,24*D,336*D,.018,le,bn,20,50,None,.0046); s.torso_plate(y+.02,top-.03,-20*D,34*D,.024,le,bn,20,14,None,.0046,'tblr',(lambda q:-.07*np.clip(.5-q*.5,0,1),lambda q:0*q)); s.crossbelt(lk,bn,1,.022,.09,.044); s.crossbelt(lk,bn,-1,.014,.09,.040)
    s.belt(y+.055,.085,.036,lk,bn,bn,gm,.042); s.flaps((-60,60,-116,116),.17,25,le,bn,.05,.026,pt=.3); s.skirt(y+.03,y-.26,-13*D,13*D,.03,emb('7a2a22','d8b070',.12),bn,12,8,off=.044,leg=.45,mid=True); k=len(s.parts)
    for i in range(26): s.leaf(s.t.pos(np.array([s.ty(y+.02)]),np.array([(30+300*i/25)*D]),s.t.r(np.array([s.ty(y+.02)]),np.array([(30+300*i/25)*D]))+.034)[0],[np.sin((30+300*i/25)*D)*.3,-1,np.cos((30+300*i/25)*D)*.3],[np.sin((30+300*i/25)*D),.2,np.cos((30+300*i/25)*D)],.11,.024,s.bone(np.zeros((1,3)),Hips=1.),fu,6)
    s.join(k); s.neck(lk,None); s.ruff(top+.02,top-.05,34,326,fu,.13,.028,3,30,.022,.9)
    for S in LR:
        s.shfur(S,fu,2,62,4,.13,.028,.024); tb=s.L[S]['arm']; s.bracer(S,le,bn,off=.012,t0=.02,t1=.03); [s.strap(tb,s.L[S]['ma'],S+'arm',tb.elbow+u,.016,.024,lk,None) for u in (.06,.12,.18)]; s.greave(S,le,bn,off=.042,ridge=.008,top=.08); s.sabaton(S,le,bn,.010,4); [s.strap(s.L[S]['leg'],s.L[S]['ml'],S+'leg',s.L[S]['leg'].knee+u,.018,.046-.05*u,lk,None) for u in (.13,.21,.29)]
    p=frontpt(s,top-.09,0,.062); gemset(s,p,gm,.018,bn); [s.spike(p+[x,-.022-.4*abs(x)*0,0],[x*3,-1,.1],s.wt([p[1]]),bn,.009,.050) for x in (-.034,-.012,.012,.034)]
def mag5(s):
    """Ağ Dokuyan: dar dikenli kabuk zırh, dik yaka, dar pantolon, diz üstü çizme."""
    dk=M.metal('1b1622',.24,.9,'scroll',True,None,.09,'9b78d8');sh=M.metal('2a2138',.24,.9,None);vi=M.metal('8f72c8',.24,.7,None,False);sc=M.scales('231c30','7a5cb8',.022,.28,1.,.4);cl=M.cloth('17121f','brocade','5e4690',.09);gm=M.gem('c04cff',.8); y,a,top=s.anc(); s.under(sc,sc,cl,M.leather('15101c',False)); s.chest(y+.11,dk,vi,.020,92,.016,.018,.07,.0052,.010,low=.06)
    p=frontpt(s,top-.13,0,.052); [s.arcs(V(p,p+[g*.030,dy*.4+.018,.010],p+[g*.075,dy*1.3,-.014]),s.wt([p[1]]),vi,.0070,10) for g in (-1,1) for dy in (.055,.020,-.020,-.060)]; gemset(s,p,gm,.019,vi); s.waist(3,[sh,dk],vi,.02,.034,.020,.030); s.belt(y+.02,.045,.032,sh,vi,vi,gm,.030)
    for c,L,w in ((-38,.13,20),(38,.13,20),(-82,.18,20),(82,.18,20),(-128,.13,22),(128,.13,22),(180,.17,22)): s.skirt(y+.02,y-L,(c-w)*D,(c+w)*D,.06,sh if abs(c) in (82,180) else dk,vi,10,10,off=.026+.008*(abs(c)==82),er=.005,leg=.6,cut=lambda q:-.10*np.clip(1-np.abs(q),0,1)); 
    s.neck(cl,vi); s.collar(top-.05,s.hm+.055,52*D,.018,.050,dk,vi,cut=lambda q:.04*np.abs(np.cos(q*np.pi*2))-.02)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A']; P,W,o=s.pad(S,.120,.130,.070,[dk,sh],vi,tip=.060,n=2,notch=.05); [s.arcs(V(A_+[g*(-.01+.03*k),.085,-.05-.01*k],A_+[g*(.04+.06*k),.20-.03*k,-.09],A_+[g*(.15+.05*k),.22-.05*k,-.03],A_+[g*(.22+.03*k),.10-.06*k,.03]),s.bone(A_[None],**{S+'Shoulder':1.}),sh,.015,18) for k in range(3)]
        s.lames(S,3,[sh,dk],vi,.07,.21,.018,.010); s.bracer(S,dk,vi,off=.013,ridge=.016,flare=.014,cut=(lambda q:-.06*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); [s.spike(s.at(S,u,95,.020),[g,.75,-.1],s.bone(np.zeros((1,3)),**{S+'ForeArm':1.}),vi,.009,.055) for u in (.06,.11,.16)]
        s.wrap(S,'leg',.05,s.L[S]['leg'].knee-.02,cl,None,.012,''); s.cuisse(S,sh,vi,off=.020,span=80); fit(s,S,dk,vi,.026,-.01,.022,sh)
def mag6(s):
    """Çöl Yıldızı: önü açık kısa ceket, geniş kollar, bol işlemeli şalvar, altın gerdanlık."""
    wh,tq=M.cloth('efe6d2','scroll','c79a4c',.12,.80,.05,.05),emb('135f68','e6be68',.18);gd=M.metal('d9a648',.22,.7,None,False);rw=M.metal('d3a044',.24,.7,'scroll',dark='6b4517',scale=.06);ink=M.cloth('1c4a52','brocade','d8b060',.08);rd=M.cloth('a03a1e','scroll','f0c868',.07,.78,.1,.03);gm=M.gem('1fd0d0',.7); y,a,top=s.anc(); s.under(ink,ink,M.cloth('123f46'),M.leather('7a5230',False)); s.pants(tq,.066,.66)
    s.torso_plate(y-.0,top,26*D,334*D,.022,wh,gd,20,52,None,.0052,'tblr',(lambda q:0*q,lambda q:.05*np.abs(q)**6),.7); s.torso_plate(y+.0,y+.125,-np.pi,np.pi,.034,rd,gd,10,56,lambda q,k:.007*np.abs(np.sin(k*np.pi*3)),.004,'tb'); s.skirt(y+.0,y-.13,30*D,330*D,.075,wh,gd,9,46,off=.030,leg=.55,er=.0050); [s.skirt(y+.04,y-L,(c-6)*D,(c+6)*D,.05,rd,gd,14,6,off=.058,leg=.45,wave=.004) for c,L in ((38,.34),(50,.28))]
    p=frontpt(s,y+.06,0,.052); s.disc(p,[0,0,1],.036,rw,gd,s.wt([p[1]]),.4,.005); s.stud(p+[0,0,.008],[0,0,1],s.wt([p[1]]),gm,.018,.8,12); s.neck(gd,None)
    for r in range(3): y1=top+.028-.036*r; s.torso_plate(y1-.046,y1,-180*D,180*D,.030+.007*r,rw if r%2==0 else M.metal('1b7f88',.28,.6,None,False),gd,5,60,lambda q,f:.010*f,.0042,'b')
    for S in LR: tb=s.L[S]['arm']; s.sleeve(S,.03,tb.elbow+.08,.090,wh,gd,.09,off=.014); s.bracer(S,rw,gd,off=.012,t0=.04,t1=.03); s.strap(tb,s.L[S]['ma'],S+'arm',tb.elbow+.10,.020,.024,M.metal('1b7f88',.28,.6,None,False),gd); s.greave(S,rw,gd,off=.026,ridge=.006,top=.14); s.sabaton(S,rw,gd,.010,3)
def mag8(s):
    """Kan Ayı: kırmızı pul zırh, pençe omuzluklar, işlemeli kara pantolon."""
    rd=M.metal('8e1418',.22,.9,'scroll',dark='2a0406',scale=.08);rs=M.scales('8a1a1c','f08a5a',.032,.26,1.,.45);dk=M.metal('2a0c10',.26,.9,None);gd=M.metal('c98a4a',.24,.7,None,False);cl=M.cloth('140d10','scroll','6a1a20',.13,.82);gm=M.gem('40d8c0',.7); y,a,top=s.anc(); s.under(M.scales('3a0c10','8a3a30',.020,.32),M.scales('3a0c10','8a3a30',.020,.32),cl,M.leather('1a0f10',False)); s.pants(emb('140d10','a03a34',.18),.030,.60)
    s.chest(y+.13,rs,gd,.022,94,.020,.016,.06,.0056,.0,low=.06)
    for g in (-1,1): [s.torso_plate(top-.075-.055*k,top-.010-.048*k,g*6*D,g*(82-14*k)*D,.040-.003*k,rd if k%2==0 else dk,gd,8,18,lambda q,f:.008*(1-q**2),.0050,'tblr',(lambda q,g=g:-.03*np.clip(-q*g,0,1),lambda q,g=g:.045*q*g-.02)) for k in range(3)]
    p=frontpt(s,top-.155,0,.058); gemset(s,p,gm,.021,gd); s.waist(3,[dk,rd],gd,.02,.036,.022,.030); s.belt(y+.02,.050,.034,dk,gd,gd,gm,.030)
    for c,L,w in ((-44,.20,27),(44,.20,27),(-100,.22,26),(100,.22,26),(-156,.18,28),(156,.18,28)): s.skirt(y+.02,y-L,(c-w)*D,(c+w)*D,.07,rs,gd,11,13,off=.026,er=.0052,leg=.6,cut=lambda q:-.075*(1-np.abs(q))); s.skirt(y+.03,y-L*.45,(c-w*.7)*D,(c+w*.7)*D,.05,rd,gd,7,10,off=.036,er=.0048,leg=.5,cut=lambda q:-.055*(1-np.abs(q)))
    s.neck(cl,gd); s.collar(top-.05,s.hm+.075,46*D,.020,.070,rd,gd,cut=lambda q:.05*np.abs(q)**2-.01)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A']; P,W,o=s.pad(S,.150,.155,.065,[rd,rs,rd],gd,tip=.050,n=3,notch=.04,dy=.046); [s.arcs(V(A_+[g*.10,.095,z],A_+[g*.20,.14,z*1.1],A_+[g*.245,.24+.03*(z==0),z*1.0]),s.bone(A_[None],**{S+'Shoulder':.6,S+'Arm':.4}),rd,.030 if z==0 else .022,18) for z in (-.085,0,.085)]
        s.lames(S,2,[rs,dk],gd,.13,.24,.018,.010); s.bracer(S,rd,gd,off=.016,ridge=.016,flare=.020,cut=(lambda q:-.07*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); c=s.at(S,.02,120,.014); s.fin(c,[g*.5,.7,-.7],[g*.8,-.2,.4],.15,.030,s.bone(c[None],**{S+'ForeArm':1.}),rd,gd,.0036); fit(s,S,rd,gd,.026,.02,.032,dk)
def mag9(s):
    """Güneş Kâhini: kara altın zırh, kıvrık altın omuzluklar, krem şalvar, yalnız arkada kısa kuyruk."""
    bk=M.metal('19181d',.24,.9,'scroll',True,None,.09,'ecb850');gd=M.metal('ecb94e',.18,.6,None,False);orn=M.metal('d9a038',.20,.8,'scroll',dark='5f3a0c',scale=.07);wh=M.cloth('f0e8d6','brocade','dba43c',.13,.78,.08,.06);gm=M.gem('ff6a1e',.9);ink=M.cloth('1a171b','brocade','a87a34',.08); y,a,top=s.anc(); s.under(ink,ink,M.cloth('d8cdb4'),M.leather('2a2018',False)); s.pants(emb('efe6d2','d09a38',.20),.056,.62)
    s.chest(y+.12,bk,gd,.026,94,.018,.020,.06,.0066,.010,low=.06); p=frontpt(s,top-.14,0,.062);W_=s.wt([p[1]]); [s.spike(p+np.array([np.cos(h),np.sin(h),0])*.020,[np.cos(h),np.sin(h),-.30],W_,gd,.0085,.085 if i%2==0 else .05,6,flat=.5) for i,h in enumerate(np.arange(14)*2*np.pi/14)]; s.disc(p,[0,0,1],.030,orn,gd,W_,.5,.005); s.stud(p+[0,0,.010],[0,0,1],W_,gm,.018,.85,14)
    s.waist(3,[orn,bk],gd,.03,.036,.024,.030,.0046); s.belt(y+.025,.062,.038,orn,gd,gd,gm,.044)
    for c,L,w in ((-42,.17,24),(42,.17,24),(-92,.20,24),(92,.20,24)): s.skirt(y+.02,y-L,(c-w)*D,(c+w)*D,.07,bk,gd,10,12,off=.028,er=.0062,leg=.6,cut=lambda q:-.07*(1-np.abs(q))); s.skirt(y+.03,y-L*.42,(c-w*.65)*D,(c+w*.65)*D,.05,orn,gd,7,9,off=.040,er=.0052,leg=.5,cut=lambda q:-.055*(1-np.abs(q)))
    [s.skirt(y+.03,y-.52,(c-17)*D,(c+17)*D,.13,wh,gd,20,10,off=.030,leg=.5,shin=.1,wave=.004,er=.0055,cut=lambda q:-.08*(1-np.abs(q))) for c in (158,202)]; s.skirt(y+.02,y-.27,-10*D,10*D,.03,wh,gd,12,7,off=.050,leg=.45,mid=True); s.neck(ink,gd); s.collar(top-.06,s.hm+.085,50*D,.022,.070,bk,gd,cut=lambda q:.05*np.abs(np.cos(q*np.pi*2.5))-.03)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A']; s.cap(S,bk,gd,50,1.2); P,W,o=s.pad(S,.150,.175,.120,[orn,bk],gd,tip=.075,n=2,notch=.05,er=.0070,dy=.060); c=P[5,12]; s.stud(c,o[5,12],W[5,12][None],gm,.024,.9,14); s.ringp(c,o[5,12],.030,gd,W[5,12],.0050)
        s.lames(S,2,[bk,orn],gd,.11,.23,.022,.012); s.bracer(S,bk,gd,off=.018,ridge=.014,flare=.024,cut=(lambda q:-.07*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.greave(S,bk,gd,off=.040,ridge=.024,top=.07,cut=(lambda q:-.05*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,orn,gd,.010,4)
# ---------------- ay ışığı: vücuda oturan zarif zırhlar
def cizme(s,S,paint,edge,t0,knee=None,fin=None,top_cut=.05,off=.007,g=0): 
    tb=s.L[S]['leg']; s.wrap(S,'leg',t0,tb.len-.03,paint,edge,off,'t',(lambda q:-top_cut*np.clip(q,0,1)**1.5,lambda q:0*q),.0046,.010); knee and s.knee(S,knee,edge,off+.008,.06); fin and s.fin(tb.pos(np.array([tb.knee+.03]),np.array([90*D]),tb.r(np.array([tb.knee+.03]),np.array([90*D]))+off+.004)[0],[s.L[S]['sg']*.45,.8,-.35],[s.L[S]['sg'],-.3,.1],.12,.024,s.bone(np.zeros((1,3)),**{S+'Leg':1.}),fin,edge,.0030)
def eldiven(s,S,paint,edge,t0,off=.005,cut=.05): tb=s.L[S]['arm']; s.wrap(S,'arm',t0,tb.len-.01,paint,edge,off,'t',(lambda q:-cut*np.clip(q,0,1),lambda q:0*q),.0040,0.)
def spi4(s):
    """Kiraz Çiçeği: korse, kısa yaprak etek, uzun beyaz çizme, açık omuz."""
    pk=M.cloth('e58ea8','scroll','fff0f4',.09,.72,.0,.026);wh=M.cloth('fbf3f0','brocade','eab0c0',.07,.74,.0,.026);pl=M.metal('f3dcd8',.26,.5,'scroll',True,'b06a80',.10,'d8708f');gd=M.metal('dcb47a',.22,.6,None,False);ml=M.cloth('b84a70','brocade','f4c0d0',.06,.72);gm=M.gem('ff6f9a',.6); y,a,top=s.anc(); s.bare(boot='f0e2dc')
    s.corset(y+.02,top-.045,pk,gd,.012,.05,low=.03,lace=wh); s.corset(y+.045,top-.115,pl,gd,.020,.0,low=.05,back=.03,bust=.004); p=frontpt(s,top-.085,0,.034); gemset(s,p,gm,.012,gd); s.hipbelt(ml,gd,gm,.035,.024)
    [s.skirt(y+.025,y-.17,(c-27)*D,(c+27)*D,.090,wh,gd,11,11,off=.016,leg=.62,er=.0036,cut=lambda q:-.045*(1-np.abs(q)**1.7)+.02) for c in range(-150,181,60)]; [s.skirt(y+.03,y-.11,(c-25)*D,(c+25)*D,.090,pk,gd,9,11,off=.026,leg=.6,er=.0036,cut=lambda q:-.045*(1-np.abs(q)**1.7)+.02) for c in range(-180,180,60)]; [s.skirt(y+.05,y-.52,(c-7)*D,(c+7)*D,.08,pk,gd,18,6,off=.040,leg=.45,mid=True,wave=.008) for c in (170,190)]
    s.neck(pk,gd,.028); p=frontpt(s,s.hm-.012,0,.012); gemset(s,p,gm,.009,gd)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']; P,W,o=s.pad(S,.080,.075,.035,pl,gd,tip=.030,droop=.03,er=.0038,inn=-.020,y0=.050); k=len(s.parts); c=P[6,12]; [s.leaf(c+o[6,12]*.004,[np.cos(h)*.8*g+.0,.35*np.sin(h)+.25,np.sin(h)],[0,1,0],.050,.022,W[6,12],M.cloth('f0a4b8','wave','fff2f5',.05,.7),6,cup=-.3) for h in np.arange(6)*np.pi/3]; s.join(k); s.stud(c+[0,.012,0],[0,1,0],W[6,12][None],gd,.010,.9,10)
        s.wrap(S,'arm',tb.elbow*.60,tb.elbow*.60+.022,ml,gd,.006); s.sleeve(S,tb.elbow-.01,tb.len-.03,.075,wh,gd,.09); cizme(s,S,wh,gd,s.L[S]['leg'].knee-.085); s.greave(S,pl,gd,off=.012,ridge=.006,top=.02,cut=(lambda q:-.04*(1-np.abs(q)),lambda q:0*q))
        h_=s.hip-.015
def spi5(s):
    """Gece Kelebeği: gece moru korse, dar desenli tayt, küçük kelebek kanatlı omuzlar, uzun eldiven."""
    vi=M.metal('2d2a5a',.24,.7,'scroll',True,None,.055,'c4c8f8');nv=M.cloth('1c1a38','scroll','7f86d8',.10,.70);sv=M.metal('c2c7e6',.20,.6,None,False);ty=M.cloth('17152c','brocade','5a5fb0',.07,.66);gm=M.gem('8fa0ff',.9);mg=M.cloth('6a3fa0','scroll','d8c4f8',.08,.7,.0,.026); y,a,top=s.anc(); s.bare(leg=False,sh=ty,boot='17152c')
    s.corset(y+.04,top-.040,nv,sv,.012,.07,low=.0,lace=sv); s.torso_plate(y+.10,top-.10,-34*D,34*D,.022,vi,sv,18,20,lambda q,k:.008*np.exp(-(q/.12)**2),.0042,'tblr',(lambda q:-.03*np.exp(-(q/.3)**2),lambda q:-.07*(1-np.abs(q)))); [s.torso_plate(y+.09,top-.13,g*40*D,g*86*D,.020,vi,sv,14,14,None,.0040,'tblr',(lambda q,g=g:.05*q*g,lambda q,g=g:.05*q*g)) for g in (-1,1)]; p=frontpt(s,top-.115,0,.036); gemset(s,p,gm,.013,sv)
    s.torso_plate(y-.088,y+.06,-180*D,180*D,.007,ty,sv,8,54,None,.0030,''); s.hipbelt(vi,sv,gm,.036,.018); [s.skirt(y+.02,y-L,(c-w)*D,(c+w)*D,.05,vi,sv,9,11,off=.018,er=.0042,leg=.6,cut=lambda q:-.075*(1-np.abs(q))) for c,L,w in ((-62,.09,26),(62,.09,26),(-122,.10,24),(122,.10,24))]; s.skirt(y+.02,y-.36,-12*D,12*D,.02,mg,sv,14,7,off=.026,leg=.42,mid=True,cut=lambda q:-.07*(1-np.abs(q))); s.skirt(y+.02,y-.32,164*D,196*D,.05,mg,sv,14,9,off=.022,leg=.42,mid=True,cut=lambda q:-.07*(1-np.abs(q)))
    s.neck(nv,sv,.045); halt=[frontpt(s,s.hm-.03,g*30,.008) for g in (-1,1)]
    def kan(c):
        n=B.noise(c.h,c.w,c.ppm*.02,c.rng);u=c.x/c.W;v=c.v/c.H;b=B.mixc(B.flat(c.h,c.w,B.C('2a2550')),B.C('7a5fb8'),B.ss(.1,.8,v));e=np.hypot(u*1.25,(v-.60))
        for r0,r1,cc in ((.30,.27,'e8d9a8'),(.24,.21,'15122c'),(.17,.14,'86a8ff')): b=B.mixc(b,B.C(cc),B.ss(r0,r1,e))
        ve=B.ss(.010,.003,np.abs(((np.arctan2(u,v+.12)*5.5)%1)-.5)*(v+.12)*.18);b=B.mixc(b,B.C('d8cff5'),ve*.6);return b*(.75+.4*n)[...,None],.5-.2*ve+0*n,.15+.3*ve,ve*1.2
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A']; P,W,o=s.pad(S,.075,.070,.030,vi,sv,tip=.030,droop=.03,er=.0040,inn=-.020,y0=.050); [s.fin(A_+[g*.045,.060,-.02],[g*np.cos(h),np.sin(h),-.30],[-g*.3,.5,1.],l,w,W[8,12],kan,sv,.0032,ridge=.003,pw=.42,peak=.55) for h,l,w in ((1.0,.19,.060),(.25,.15,.048))]
        eldiven(s,S,nv,sv,s.L[S]['arm'].elbow*.55); s.bracer(S,vi,sv,off=.012,ridge=.008,flare=.010,cut=(lambda q:-.05*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); cizme(s,S,nv,sv,s.L[S]['leg'].knee-.10,None,vi); s.greave(S,vi,sv,off=.013,ridge=.010,top=.0,cut=(lambda q:-.055*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,vi,sv,.007,4,80,.0026)
def spi6(s):
    """Turna: kısa ceket, yüksek belli şort, jartiyer kayışlı uzun kara çizme, kalçada tüyler."""
    wh=M.cloth('f4f1ea','brocade','c8b890',.09,.74,.0,.028);bk=M.metal('1b1c20',.24,.7,'scroll',True,None,.06,'e0b85e');lk=M.leather('17171a',False,.42);gd=M.metal('d9b05a',.20,.6,None,False);rd=M.cloth('a8121f','scroll','f0c776',.07,.72,.05,.03);fw,fb=M.feather('e4e1da','ffffff'),M.feather('efece6','121216');gm=M.gem('e8202a',.7);so=M.cloth('1a1a1e','brocade','4a4438',.07,.7); y,a,top=s.anc(); s.bare(boot='17171a')
    s.torso_plate(y-.088,y+.10,-180*D,180*D,.008,so,gd,10,54,None,.0034,'t',(lambda q:-.02*np.exp(-(q/.2)**2),lambda q:0*q)); [s.wrap(S,'leg',.0,.115,so,gd,.012,'b',(lambda q:0*q,lambda q:.03*q),.0036) for S in LR]
    s.corset(y+.085,top-.050,bk,gd,.014,.055,low=.05,back=.08); s.torso_plate(top-.16,top+.0,58*D,302*D,.024,wh,gd,12,46,None,.0046,'tblr',(lambda q:0*q,lambda q:-.02*np.abs(q)**2)); s.belt(y+.075,.030,.020,rd,gd,gd,gm,.022); s.belt(y+.020,.026,.018,lk,gd,gd,None,.016)
    [s.skirt(y+.07,y-L,(c-6)*D,(c+6)*D,.04,rd,gd,14,6,off=.034,leg=.42,mid=True) for c,L in ((-24,.30),(-36,.24))]
    for r,(L,pt_) in enumerate(((.26,fb),(.18,fw))):
        k=len(s.parts); 
        for i in range(17-2*r): th=(118+124*(i+.5*(r%2))/16)*D;t=np.array([s.ty(y+.02)]);h=np.array([th]);q=s.t.pos(t,h,s.t.r(t,h)+.022+.010*r)[0];o=np.array([np.sin(th),0,np.cos(th)]);sd=.5+.5*np.sin(th); s.leaf(q,[o[0]*.42,-1,o[2]*.42],o,L,.024,s.bone(q[None],Hips=.75,LeftUpLeg=.25*sd,RightUpLeg=.25*(1-sd)),pt_,8,curl=.03)
        s.join(k)
    s.neck(bk,gd,.040); s.collar(top-.02,s.hm+.030,62*D,.014,.040,wh,gd,cut=lambda q:.02*np.abs(q)**2)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];lg=s.L[S]['leg']; P,W,o=s.pad(S,.085,.090,.020,bk,gd,tip=.035,droop=.035,er=.0042,inn=-.030,y0=.054); k=len(s.parts); [s.leaf(P[10,j]-o[10,j]*.0,[g*.75,-.55,(j-12)*.05],[g*.6,.6,0],.12,.019,W[10,j],fb,7,curl=-.015) for j in range(3,22,2)]; s.join(k)
        s.wrap(S,'arm',.05,tb.elbow-.03,wh,gd,.010,'b',None,.0040,.008); eldiven(s,S,lk,gd,tb.elbow+.03); s.bracer(S,bk,gd,off=.011,ridge=.006); cizme(s,S,lk,gd,lg.knee-.12,bk); s.wrap(S,'leg',.165,.180,lk,gd,.006,'tb',None,.0024); [s.trim(np.stack([lg.pos(np.array([t_]),np.array([th*D]),lg.r(np.array([t_]),np.array([th*D]))+.008)[0] for t_ in np.linspace(.10,lg.knee-.12,8)]),np.repeat(s.bone(np.zeros((1,3)),**{S+'UpLeg':1.}),8,0),lk,.0042) for th in (25,95)]; s.greave(S,bk,gd,off=.013,ridge=.010,top=.03)
def spi7(s):
    """Buz Nilüferi: ince buz mavisi plaka, kristal omuzluk, zırhlı bacak, kısa sivri levhalar."""
    ic=M.metal('b9dbee',.18,.6,'scroll',True,'5a94ba',.055,'ffffff');sv=M.metal('e8f2f8',.16,.5,None,False);dp=M.cloth('24608e','scroll','c4e8fc',.09,.68);dk=M.metal('5f9cc4',.20,.7,None);cr=M.gem('b4eaff',.6);gm=M.gem('3fb0ff',.9); y,a,top=s.anc(); s.bare(leg=False,sh=dp,boot='cfe0ea')
    s.torso_plate(y-.088,y+.15,-180*D,180*D,.007,dp,sv,12,54,None,.0030,''); s.corset(y+.12,top-.040,ic,sv,.014,.055,low=.05,back=.08,bust=.014); s.waist(3,[dk,ic],sv,.015,.036,.014,.030,.0036); p=frontpt(s,top-.095,0,.040); [s.spike(p,[np.cos(h),np.sin(h),.05],s.wt([p[1]]),cr,.010,l,6,flat=.6) for h,l in ((-1.57,.07),(1.57,.03),(.5,.045),(2.64,.045),(-.4,.04),(3.54,.04))]; s.stud(p+[0,0,.004],[0,0,1],s.wt([p[1]]),gm,.012,.9,6); s.hipbelt(dk,sv,gm,.034,.020)
    for c,L,w in ((-30,.07,17),(30,.07,17),(-64,.12,17),(64,.12,17),(-98,.15,17),(98,.15,17),(-134,.12,18),(134,.12,18),(180,.10,26)): s.skirt(y+.02,y-L,(c-w)*D,(c+w)*D,.06,ic if abs(c)!=64 else dk,sv,10,9,off=.018+.007*(abs(c)==64),er=.0042,leg=.6,cut=lambda q:-.095*np.clip(1-np.abs(q),0,1))
    s.neck(dp,sv,.045)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A']; P,W,o=s.pad(S,.100,.105,.050,[ic,dk],sv,tip=.045,droop=.045,er=.0046,n=2,inn=-.030,y0=.056,dy=.036); [s.spike(A_+[g*.05,.060,z],[g*(.55+abs(z)),1.,z*4],W[8,12][None],cr,r,l,6,rows=5) for z,r,l in ((0,.019,.16),(.045,.014,.11),(-.045,.014,.12))]
        s.lames(S,2,[ic],sv,.07,.15,.012,.008,80,.0036); eldiven(s,S,dp,sv,s.L[S]['arm'].elbow+.0); s.bracer(S,ic,sv,off=.012,ridge=.014,flare=.018,cut=(lambda q:-.07*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.cuisse(S,ic,sv,off=.012,span=84,t0=.13,t1=.07); cizme(s,S,dp,sv,s.L[S]['leg'].knee-.02); s.knee(S,dk,sv,.018,.06,(cr,.011,.050)); s.greave(S,ic,sv,off=.014,ridge=.018,top=.02,cut=(lambda q:-.05*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,ic,sv,.008,4,80,.0028)
def spi8(s):
    """Zümrüt Yılan: vücuda oturan pul zırh, tek yana bağlı şal, kola dolanan altın yılan."""
    sc=M.scales('0f6242','8ff0b4',.017,.20,1.,.2);dk=M.metal('123a2b',.24,.8,'scroll',True,None,.055,'e4be5e');gd=M.metal('deb452',.19,.6,None,False);cl=M.cloth('0d4a34','scroll','e4be5e',.10,.68,.05,.034);lk=M.leather('10261c',False,.42);gm=M.gem('ff4a2a',.8);ge=M.gem('3dffa0',.7);ys=M.scales('d2b244','fff6c0',.011,.18); y,a,top=s.anc(); s.bare(boot='10261c')
    s.corset(y+.13,top-.035,sc,gd,.010,.085,low=-.02,back=.06,bust=.012); s.torso_plate(y-.05,y+.045,-180*D,180*D,.008,sc,gd,8,54,None,.0036,'t',(lambda q:.030*np.abs(q)-.035*np.exp(-(q/.16)**2),lambda q:0*q)); [s.trim(np.stack([frontpt(s,y+.045+(.10)*u,g*(8+46*u),.010) for u in np.linspace(0,1,10)]),s.wt(np.linspace(y+.045,y+.145,10)),gd,.0042) for g in (-1,1)]; p=frontpt(s,y+.030,0,.016); gemset(s,p,ge,.014,gd); p=frontpt(s,top-.125,0,.026); gemset(s,p,ge,.012,gd)
    s.skirt(y+.045,y-.50,38*D,172*D,.10,cl,gd,22,20,off=.016,leg=.62,shin=.15,wave=.006,er=.0040,cut=lambda q:.26*(1-q)*.5); s.skirt(y+.045,y-.08,-120*D,-30*D,.05,dk,gd,8,18,off=.018,leg=.55,er=.0042,cut=lambda q:-.05*np.abs(np.cos(q*np.pi*1.5))); s.neck(dk,gd,.040)
    def yilan(L,W,r):
        L=gaussian_filter1d(np.asarray(L),2.,axis=0,mode='nearest');n=len(L);t=np.linspace(0,1,n);T=unit(np.gradient(L,axis=0));x=unit(np.cross(T,[.2,.3,.93]));z=np.cross(T,x);b=np.linspace(0,2*np.pi,11);rr=r*np.clip(t*3.2,.10,1)**.7;Q=L[:,None]+(np.cos(b)[None,:,None]*x[:,None]+np.sin(b)[None,:,None]*z[:,None])*rr[:,None,None];ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; s.grid(Q,np.stack(np.broadcast_arrays(b[None]*r,ln[:,None]),-1),np.repeat(W,11,0),ys,out=Q-L[:,None],closed=True)
        c=L[-1];d=T[-1];u=unit(np.array([0,1.,0])-d*d[1]);v=np.cross(d,u);k=np.linspace(0,1,8)[:,None];b=np.linspace(0,2*np.pi,13)[None];wd=r*np.interp(k,[0,.3,.6,.85,1],[.9,1.6,1.3,.75,.1]);hh=r*np.interp(k,[0,.3,.6,.85,1],[.9,1.1,.8,.45,.08]);H=c+d*(k*r*4.2)[...,None]+v*(np.cos(b)*wd)[...,None]+u*(np.sin(b)*hh)[...,None]; s.grid(H,np.stack(np.broadcast_arrays(b*r,k*r*4.2),-1),np.repeat(W[-1:],104,0),ys,out=H-(c+d*(k*r*4.2)[...,None]),closed=True); [s.stud(c+d*r*2.1+v*g*r*.95+u*r*.62,v*g+u*.6,W[-1:],gm,r*.32,.9,8) for g in (-1,1)]
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];lg=s.L[S]['leg']
        if S=='Left': P,W,o=s.pad(S,.100,.105,.045,[dk,sc,dk],gd,tip=.045,droop=.045,er=.0046,n=3,inn=-.030,y0=.056,dy=.034)
        n=64;u=np.linspace(0,1,n);k0,k1=((.93,.55) if S=='Left' else (.90,.12));t=tb.len*k0-(tb.len*(k0-k1))*u;h=(u*2*np.pi*(1.8 if S=='Left' else 3.2)*g+.6);L=tb.pos(t,h,tb.r(np.clip(t,0,tb.len),(h+np.pi)%(2*np.pi)-np.pi)+.012);w=ss(tb.elbow-.05,tb.elbow+.05,t); S=='Right' and yilan(L,s.bone(L,**{S+'ForeArm':w+1e-4,S+'Arm':1-w+1e-4}),.0115)
        S=='Left' and (eldiven(s,S,sc,gd,tb.elbow*.7),s.bracer(S,dk,gd,off=.012,ridge=.008,flare=.012)); S=='Right' and s.wrap(S,'arm',tb.len-.07,tb.len-.012,dk,gd,.005)
        cizme(s,S,lk,gd,lg.knee-.13); s.greave(S,sc,gd,off=.012,ridge=.012,top=-.02,cut=(lambda q:-.06*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,dk,gd,.008,5,80,.0028)
    s.wrap('Right','leg',.13,.150,dk,gd,.005,'tb',None,.0028)
def spi9(s):
    """Güneş Ankası: altın kırmızı korse, önü açık alev kuyruk, kanat omuzlar, uzun altın çizme."""
    gd=M.metal('f0be50',.18,.6,None,False);orn=M.metal('e0a53a',.18,.7,'scroll',dark='7a2412',scale=.055);cr=M.metal('b01c1c',.20,.7,'scroll',True,None,.060,'ffd878');cl=M.cloth('b81f20','scroll','ffcf66',.12,.68,.10,.04);f1,f2,f3=M.feather('ffd060','c21e12',met=.2),M.feather('b81a14','ffc04a',met=.2),M.feather('e89a28','fff0b8',met=.55);gm=M.gem('ffb020',1.); y,a,top=s.anc(); s.bare(boot='7a1c16')
    s.corset(y+.03,top-.040,cr,gd,.014,.060,low=.05,back=.09,bust=.012,lace=gd,er=.0054); p=frontpt(s,top-.115,0,.036);W_=s.wt([p[1]]); k=len(s.parts); [s.leaf(p+[g*.008,0,-.004],[g*np.cos((64-92*u)*D),np.sin((64-92*u)*D),-.30*np.cos((64-92*u)*D)],[0,0,1],.100-.040*u,.014,W_,f3,8) for g in (-1,1) for u in np.linspace(0,1,6)]; s.join(k); gemset(s,p,gm,.016,gd); s.hipbelt(orn,gd,gm,.042,.024)
    for r,(L,pt_,n_) in enumerate(((.16,f1,15),(.10,f3,14))):
        k=len(s.parts)
        for i in range(n_*2): th=(-172+344*(i+.5*(r%2))/(n_*2-1))*D;t=np.array([s.ty(y+.01)]);h=np.array([th]);q=s.t.pos(t,h,s.t.r(t,h)+.018+.010*r)[0];o=np.array([np.sin(th),0,np.cos(th)]);sd=.5+.5*np.sin(th); s.leaf(q,[o[0]*.45,-1,o[2]*.45],o,L,.022,s.bone(q[None],Hips=.7,LeftUpLeg=.3*sd,RightUpLeg=.3*(1-sd)),pt_,7,curl=.02)
        s.join(k)
    s.skirt(y+.03,y-.70,104*D,256*D,.17,cl,gd,26,28,off=.014,leg=.50,shin=.22,wave=.010,er=.0050,cut=lambda q:.30*np.abs(q)**2.2)
    for m_,L0,pt_,z in ((7,.66,f1,-.110),(5,.46,f2,-.125)):
        k=len(s.parts); [s.leaf(np.array([s.t.C[0,0]+u*.06,y+.03,s.t.C[0,2]+z+.02*abs(u)]),[u*.42,-1,-.38],[0,.3,-1],L0*(1-.16*abs(u)),.036,s.bone(np.zeros((1,3)),Hips=1.),pt_,16,curl=.12) for u in np.linspace(-1,1,m_)]; s.join(k)
    s.neck(cl,gd,.040); s.collar(top-.045,s.hm+.035,58*D,.014,.040,orn,gd,cut=lambda q:.03*np.abs(np.cos(q*np.pi*2.5))-.015)
    for S in LR:
        g=s.L[S]['sg'];lg=s.L[S]['leg']; P,W,o=s.pad(S,.105,.110,.055,[orn,cr],gd,tip=.050,droop=.045,er=.0052,n=2,inn=-.030,y0=.058,dy=.038)
        for lay,(n_,L0,pt_,wd) in enumerate(((8,.24,f1,.022),(7,.16,f2,.020),(6,.10,f3,.017))):
            k=len(s.parts); [s.leaf(P[9,int(5+14*u)]+[0,.004*lay,0],[g*np.cos((70-74*u)*D),np.sin((70-74*u)*D),-.40],[g*.35,.35,1.],L0*(1-.30*u),wd,W[9,12],pt_,10,curl=.025) for u in np.linspace(0,1,n_)]; s.join(k)
        c=P[6,12]; s.stud(c,o[6,12],W[6,12][None],gm,.016,.9,14); s.ringp(c,o[6,12],.020,gd,W[6,12],.0042)
        eldiven(s,S,cl,gd,s.L[S]['arm'].elbow*.60); s.bracer(S,cr,gd,off=.013,ridge=.010,flare=.018,cut=(lambda q:-.06*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); cizme(s,S,cl,gd,lg.knee-.11); s.knee(S,orn,gd,.018,.06); s.greave(S,cr,gd,off=.014,ridge=.014,top=.0,cut=(lambda q:-.055*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,cr,gd,.009,5,80,.0030)
def mag1(s):
    """Gece Rünü: çapraz kapanan kısa lacivert ceket, tek omuz şalı, gri pantolon, diz altı çizme."""
    nv=M.cloth('1f2c5c','brocade','6f86c8',.08,.8,.05,.035);sv=M.metal('b9c0d0',.26,.6,None,False);wh=M.cloth('e4e4ea','wave','b4b8c8',.06,.85);lk=M.leather('231f2a');gm=M.gem('58b8ff',.7);y,a,top=s.anc(); s.under(wh,nv,M.cloth('22242c'),M.leather('1c1a22',False)); s.pants(emb('30333e','8790a8',.24),.036,.60)
    s.torso_plate(y-.0,top,34*D,330*D,.018,nv,sv,20,50,None,.0046); s.torso_plate(y-.0,top,-46*D,38*D,.025,nv,sv,20,20,None,.0050,'tblr',(lambda q:-.16*np.clip(.5+q*.5,0,1)**1.2,lambda q:0*q)); [s.stud(frontpt(s,top-.21-.045*k,26,.032),[.4,0,1],s.wt([top-.21-.045*k]),sv,.010,.7,10) for k in range(3)]
    s.belt(y+.05,.055,.036,lk,sv,sv,gm,.034); s.skirt(y+.03,y-.17,20*D,340*D,.075,nv,sv,10,44,off=.026,leg=.6,er=.0046,cut=lambda q:-.05*np.abs(np.cos(q*np.pi*1.5))); s.neck(wh,None); s.collar(top-.03,s.hm+.02,36*D,.016,.026,nv,sv)
    s.torso_plate(top-.20,top+.02,40*D,215*D,.036,emb('2d3f80','a8b8e8',.12),sv,14,30,lambda q,k:.012*np.sin(q*9)*k,.0046,'tblr',(lambda q:0*q,lambda q:-.10*np.cos(q*1.4)))
    for S in LR:
        S=='Left' and s.pad(S,.120,.120,.020,[nv,lk],sv,tip=.02,droop=.07,n=2); S=='Right' and s.cap(S,lk,sv,50,1.1)
        s.bracer(S,lk,sv,off=.012); s.greave(S,lk,sv,off=.036,ridge=.008,top=.05); s.sabaton(S,lk,sv,.010,4)
def mag2(s):
    """Zümrüt Kuzgun: tüylü omuzlar, dar kara deri yelek, zümrüt pullu bel, dar pantolon."""
    lk,gr=M.leather('1a1d1b',False,.45),M.scales('0f4a34','4fc08a',.024,.26,1.,.5);ed=M.metal('a8905a',.28,.6,None,False);fe=M.feather('0c1f18','2f9a6c');cl=M.cloth('12261d','brocade','2f7a58',.10);gm=M.gem('38e8a0',.8);y,a,top=s.anc(); s.under(cl,cl,cl,M.leather('151715',False)); s.pants(M.cloth('14211b','brocade','2d6e50',.10),.020,.60)
    s.chest(y+.08,lk,ed,.020,96,.014,.010,.10,.0046,.0,low=.03); [s.belt(top-.10-.07*k,.018,.034,M.leather('3a2a1c'),ed,ed,None,.014) for k in range(3)]; s.torso_plate(y+.02,y+.13,-np.pi,np.pi,.026,gr,ed,9,54,None,.0040,'tb',(lambda q:.02*np.cos(q*np.pi*4),lambda q:0*q)); s.belt(y+.02,.040,.034,lk,ed,ed,gm,.028)
    for r,(L,w) in enumerate(((.24,.030),(.16,.026))):
        k=len(s.parts)
        for i in range(22): th=(46+268*(i+.5*(r%2))/21)*D;t=np.array([s.ty(y+.02)]);h=np.array([th]);q=s.t.pos(t,h,s.t.r(t,h)+.028+.010*r)[0];o=np.array([np.sin(th),0,np.cos(th)]);sd=.5+.5*np.sin(th);s.leaf(q,[o[0]*.35,-1,o[2]*.35],o,L,w,s.bone(q[None],Hips=.7,LeftUpLeg=.3*sd,RightUpLeg=.3*(1-sd)),fe,7,curl=.02)
        s.join(k)
    s.neck(lk,ed); s.collar(top-.05,s.hm+.045,50*D,.018,.044,lk,ed); p=frontpt(s,top-.07,0,.044);gemset(s,p,gm,.016,ed)
    for S in LR:
        s.shfur(S,fe,0,60,4,.17,.026,.024); s.bracer(S,gr,ed,off=.012,flare=.014,cut=(lambda q:-.05*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); tb=s.L[S]['arm'];k=len(s.parts);[s.leaf(s.at(S,.03+.03*i,95,.012),[s.L[S]['sg']*.7,.5,-.5],[0,.4,1],.10,.018,s.bone(np.zeros((1,3)),**{S+'ForeArm':1.}),fe,6) for i in range(4)];s.join(k); fit(s,S,gr,ed,.012,.02,.026,lk)
def spi1(s):
    """Yeşim Lotus: yeşim göğüslük, açık bel, yandan bağlı kısa beyaz etek, bağcıklı çizme."""
    jd=M.metal('4f9a7c',.24,.6,'scroll',True,None,.09,'d8f4e4');wh=M.cloth('f2f2ea','wave','c4d4c4',.08,.74,.0,.028);sv=M.metal('d8dccf',.24,.5,None,False);dg=M.cloth('1e5a44','scroll','a8d8bc',.08,.7);gm=M.gem('70f0c0',.6);y,a,top=s.anc(); s.bare(boot='e6e2d6')
    s.corset(y+.15,top-.045,jd,sv,.012,.045,low=-.03,back=.05,bust=.012); s.hipbelt(jd,sv,gm,.034,.020); s.torso_plate(y-.088,y+.04,-180*D,180*D,.006,dg,sv,8,54,None,.0030,'t')
    s.skirt(y+.025,y-.21,-170*D,20*D,.10,wh,sv,12,26,off=.014,leg=.62,er=.0036,cut=lambda q:.10*np.clip(q,0,1)); s.skirt(y+.03,y-.30,14*D,190*D,.11,dg,sv,14,24,off=.018,leg=.62,er=.0036,cut=lambda q:.20*np.clip(-q,0,1)); s.neck(jd,sv)
    for S in LR: tb=s.L[S]['arm'];lg=s.L[S]['leg']; s.pad(S,.090,.092,.012,[jd,wh],sv,tip=.026,droop=.055,er=.0040,n=2,inn=-.030,y0=.052,dy=.026); s.wrap(S,'arm',tb.elbow*.62,tb.len-.05,wh,sv,.007,'tb',None,.0032,.010); s.bracer(S,jd,sv,off=.014,t0=.09); cizme(s,S,wh,sv,lg.knee+.05,None,None,.03); [s.strap(lg,s.L[S]['ml'],S+'leg',lg.knee+.09+.07*k,.014,.012,dg,None) for k in range(3)]
def spi2(s):
    """Mor Hilal: vücuda oturan mor deri takım, hilal omuzluk, kalça levhaları."""
    vi=M.metal('5a4aa0',.22,.8,'scroll',True,None,.09,'dcd4ff');lk=M.leather('231d38',False,.40);sv=M.metal('c8c6e0',.20,.6,None,False);ty=M.leather('2c2546',True,.44);gm=M.gem('c8b0ff',.8);y,a,top=s.anc(); s.bare(leg=False,sh=ty,boot='1c1830'); s.torso_plate(y-.088,y+.12,-180*D,180*D,.006,ty,sv,12,54,None,.003,'')
    s.corset(y+.05,top-.030,lk,sv,.013,.10,low=.04,back=.02,bust=.012); [s.torso_plate(top-.15,top-.04,g*10*D,g*88*D,.022,vi,sv,12,16,None,.0040,'tblr',(lambda q,g=g:.02*q*g,lambda q,g=g:.05*q*g)) for g in (-1,1)]; [s.belt(y+.02+.05*k,.020,.018,M.leather('171328'),sv,sv,gm if k==0 else None,.018) for k in range(2)]
    for g in (-1,1): s.skirt(y+.03,y-.19,g*44*D,g*122*D,.05,vi,sv,11,14,off=.022,er=.0044,leg=.7,cut=lambda q:-.05*(1-np.abs(q))); s.skirt(y+.03,y-.09,g*52*D,g*114*D,.05,lk,sv,7,12,off=.032,er=.0040,leg=.6,cut=lambda q:-.04*(1-np.abs(q)))
    s.neck(lk,sv); s.collar(top-.02,s.hm+.028,60*D,.012,.030,lk,sv)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];s.pad(S,.095,.085,.030,[vi,lk],sv,tip=.030,droop=.04,er=.0042,n=2,inn=-.025,y0=.052,dy=.034); s.arcs(V(A_+[g*.02,.075,-.07],A_+[g*.13,.10,-.06],A_+[g*.17,.19,-.02],A_+[g*.10,.26,.03]),s.bone(A_[None],**{S+'Shoulder':1.}),sv,.015,20)
        eldiven(s,S,lk,sv,.06); s.bracer(S,vi,sv,off=.012,ridge=.010,flare=.012); cizme(s,S,lk,sv,s.L[S]['leg'].knee-.05,vi); s.greave(S,vi,sv,off=.013,ridge=.012,top=.03); s.sabaton(S,vi,sv,.007,4,80,.0026)
def spi3(s):
    """Altın Kanat: beyaz altın korse, kısa altın pullu etek, kanat omuzlar, beyaz uzun çizme."""
    gd=M.metal('e2b550',.18,.6,None,False);orn=M.metal('d9a840',.20,.7,'scroll',dark='6b4517',scale=.09);wh=M.cloth('f6f1e4','brocade','dcb45c',.09,.70,.0,.03);gs=M.scales('cf9c3c','fff0b8',.022,.20);fe=M.feather('e8bf62','fff6d8',met=.5);rd=M.cloth('a01a22','scroll','f0c870',.08,.7,.05,.03);gm=M.gem('ff5a30',.8);y,a,top=s.anc(); s.bare(boot='e9e2d2')
    s.corset(y+.06,top-.045,wh,gd,.012,.05,low=.05,back=.08,bust=.012,lace=gd); s.torso_plate(top-.17,top-.075,-62*D,62*D,.024,orn,gd,12,30,lambda q,k:.012*np.exp(-((np.abs(q)-.42)/.24)**2),.0046,'tblr',(lambda q:-.02*np.exp(-(q/.15)**2),lambda q:-.04*(1-np.abs(q)))); p=frontpt(s,top-.115,0,.036);gemset(s,p,gm,.013,gd); s.hipbelt(orn,gd,gm,.040,.022)
    [s.skirt(y+.025,y-.17,(c-19)*D,(c+19)*D,.085,gs if i%2 else wh,gd,10,10,off=.016+.007*(i%2),leg=.62,er=.0040,cut=lambda q:-.045*(1-np.abs(q))) for i,c in enumerate(range(-162,181,36))]; s.skirt(y+.03,y-.30,-8*D,8*D,.03,rd,gd,12,6,off=.040,leg=.45,mid=True); s.neck(orn,gd)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];P,W,o=s.pad(S,.090,.090,.030,orn,gd,tip=.030,droop=.04,er=.0044,inn=-.025,y0=.054)
        for lay,(n_,L0) in enumerate(((6,.17),(5,.11))): k=len(s.parts);[s.leaf(P[9,int(6+12*u)]+[0,.004*lay,0],[g*np.cos((58-60*u)*D),np.sin((58-60*u)*D),-.5],[g*.35,.35,1.],L0*(1-.3*u),.020,W[9,12],fe,8,curl=.02) for u in np.linspace(0,1,n_)];s.join(k)
        eldiven(s,S,wh,gd,tb.elbow*.7); s.bracer(S,orn,gd,off=.012,ridge=.010,flare=.014,cut=(lambda q:-.05*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); cizme(s,S,wh,gd,lg.knee-.10,orn); s.greave(S,orn,gd,off=.013,ridge=.012,top=.03,cut=(lambda q:-.04*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,orn,gd,.008,4,80,.0028)
# ---------------- 1. seviye: sade ama eli yüzü düzgün başlangıç takımları
def war0(s):
    """Bronz Muhafız: deri yelek üstüne dövme bronz göğüslük, çapraz kayış, bol şalvar, bronz baldırlık."""
    le=M.leather('6a4329',True,.55);lk=M.leather('2a1d16');bz=M.metal('a8743f',.32,.7,'scroll',dark='2f1b0d',scale=.10);ed=M.metal('c79a5e',.28,.6,None,False);rd=M.cloth('7a241b','brocade','b8763a',.10,.82);sh=M.cloth('8f8676','wave','b3a992',.07,.9); y,a,top=s.anc()
    s.under(sh,sh,M.cloth('211d1a'),M.leather('2e2018',False)); s.pants(M.cloth('38322c','wave','5b5246',.09,.88),.046)
    s.torso_plate(y+.0,top-.008,-180*D,180*D,.017,le,ed,20,56,None,.0044); s.chest(y+.165,bz,ed,.031,86,.020,.013,.055,.0054,.0,low=.05)
    [s.stud(frontpt(s,y+.075+.045*r,h,.022),[np.sin(h*D),0,np.cos(h*D)],s.wt([y+.075+.045*r]),ed,.0072,.7,10) for r in range(2) for h in (-62,-38,-14,14,38,62)]; s.crossbelt(lk,ed,1,.020,.10,.050)
    s.belt(y+.035,.060,.034,lk,ed,ed,None,.036); s.flaps((-46,46),.19,24,le,ed,.05,.026,pt=.30); s.flaps((-100,100),.20,24,bz,ed,.05,.030,pt=.30); s.flaps((-150,150),.17,24,le,ed,.05,.026,pt=.30); s.skirt(y+.03,y-.25,-12*D,12*D,.03,rd,ed,12,8,off=.046,leg=.45,mid=True)
    s.neck(rd,None); s.collar(top-.03,s.hm+.012,44*D,.016,.022,le,ed)
    for S in LR:
        tb=s.L[S]['arm']; s.cap(S,bz,ed,56,1.30); s.lames(S,2,[le,bz],ed,.085,.19,.020,.012); s.wrap(S,'arm',.17,tb.elbow+.02,sh,None,.010,''); s.bracer(S,le,ed,off=.012,t0=.03,t1=.03); [s.strap(tb,s.L[S]['ma'],S+'arm',tb.elbow+u,.014,.022,bz,None) for u in (.08,.16)]
        s.greave(S,bz,ed,off=.034,ridge=.014,top=.05); s.knee(S,bz,ed,.040,.070); s.sabaton(S,le,ed,.010,4)
def mag0(s):
    """Kara Çırak: çapraz kapanan kısa kömür rengi ceket, mor astar, sargılı kollar, dar pantolon, uzun çizme."""
    bk=M.cloth('1d1c22','brocade','4b4658',.09,.82,.05,.035);vi=M.cloth('4a2350','scroll','9a6cb0',.10,.78);sv=M.metal('9d96a4',.30,.6,None,False);lk=M.leather('241d1c');gr=M.cloth('57535a','wave','77727c',.05,.9);gm=M.gem('a558e8',.6); y,a,top=s.anc()
    s.under(gr,gr,M.cloth('19181c'),M.leather('17141a',False)); s.pants(M.cloth('26242b','wave','3d3a46',.09,.86),.030,.60)
    s.torso_plate(y-.0,top,30*D,332*D,.018,bk,sv,20,50,None,.0044); s.torso_plate(y-.0,top,-50*D,36*D,.026,bk,sv,20,22,None,.0046,'tblr',(lambda q:-.19*np.clip(.5+q*.5,0,1)**1.1,lambda q:0*q)); s.torso_plate(y+.02,top+.004,-46*D,40*D,.021,vi,None,18,20,None,.0040,'',(lambda q:-.11*np.clip(.5+q*.5,0,1)**1.1,lambda q:0*q))
    s.belt(y+.055,.075,.036,lk,sv,sv,None,.032); s.belt(y+.030,.022,.044,vi,sv,sv,gm,.030); s.crossbelt(lk,sv,-1,.015,.10,.044)
    s.skirt(y+.03,y-.20,26*D,334*D,.085,bk,sv,11,44,off=.026,leg=.6,er=.0044,cut=lambda q:-.045*np.abs(np.cos(q*np.pi*1.5))); s.skirt(y+.03,y-.30,-13*D,11*D,.03,vi,sv,14,7,off=.048,leg=.45,mid=True,cut=lambda q:-.05*(1-np.abs(q)))
    s.neck(gr,None); s.collar(top-.035,s.hm+.030,40*D,.017,.034,bk,sv)
    for S in LR:
        tb=s.L[S]['arm'];lg=s.L[S]['leg']; s.pad(S,.105,.095,.012,[bk,vi],sv,tip=.018,droop=.070,er=.0044,n=2,dy=.036); [s.wrap(S,'arm',tb.elbow+.02+.045*k,tb.elbow+.062+.045*k,gr,None,.008+.002*(k%2),'') for k in range(3)]; s.bracer(S,lk,sv,off=.012,t0=.12,t1=.02); s.greave(S,lk,sv,off=.030,ridge=.008,top=.02); [s.strap(lg,s.L[S]['ml'],S+'leg',lg.knee+.08+.08*k,.016,.034,vi,None) for k in range(2)]; s.sabaton(S,lk,sv,.010,4)
def spi0(s):
    """Ay Işığı: süt beyazı ve gece mavisi korse, kısa kat kat etek, ay tokası, diz üstü yumuşak çizme."""
    bl=M.cloth('33507e','scroll','b4c8ea',.09,.72,.0,.028);wh=M.cloth('efeef2','brocade','c2cbe0',.08,.76,.0,.026);sv=M.metal('cfd4e2',.24,.6,None,False);pl=M.metal('8ea2c6',.28,.6,'scroll',True,'2e4468',.08,'eef3ff');lk=M.leather('24324e',False,.44);gm=M.gem('a8d0ff',.7); y,a,top=s.anc(); s.bare(boot='24324e')
    s.corset(y+.045,top-.045,wh,sv,.012,.050,low=.03,back=.09,bust=.010,lace=bl); s.torso_plate(y+.06,top-.135,-50*D,50*D,.020,bl,sv,14,26,lambda q,k:.006*np.exp(-(q/.2)**2),.0038,'tblr',(lambda q:-.05*np.exp(-(q/.35)**2),lambda q:-.03*(1-np.abs(q)))); s.hipbelt(bl,sv,None,.036,.020)
    p=frontpt(s,y+.030,0,.030);W_=s.wt([p[1]]); s.arcs(V(p+[-.020,.020,.004],p+[-.032,-.010,.006],p+[0,-.034,.008],p+[.032,-.010,.006],p+[.020,.020,.004]),W_,sv,.0062,22); s.stud(p+[0,-.002,.004],[0,0,1],W_,gm,.010,.9,14)
    [s.skirt(y+.025,y-.19,(c-34)*D,(c+34)*D,.095,wh,sv,11,13,off=.014,leg=.62,er=.0034,cut=lambda q:-.035*(1-np.abs(q)**1.6)) for c in range(-144,181,72)]; [s.skirt(y+.03,y-.12,(c-32)*D,(c+32)*D,.095,bl,sv,9,13,off=.024,leg=.6,er=.0034,cut=lambda q:-.035*(1-np.abs(q)**1.6)) for c in range(-180,180,72)]
    s.neck(bl,sv,.036)
    for S in LR:
        tb=s.L[S]['arm'];lg=s.L[S]['leg']; s.pad(S,.080,.080,.022,[pl,wh],sv,tip=.026,droop=.045,er=.0040,n=2,inn=-.025,y0=.050,dy=.026); s.wrap(S,'arm',tb.elbow*.55,tb.elbow*.55+.024,bl,sv,.006); eldiven(s,S,wh,sv,tb.elbow+.03); s.bracer(S,pl,sv,off=.011,ridge=.006,t0=.06); cizme(s,S,lk,sv,lg.knee-.06); s.greave(S,pl,sv,off=.012,ridge=.008,top=.04,cut=(lambda q:-.035*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,lk,sv,.007,4,80,.0026)
if __name__=='__main__':
    for c,(f,hm) in DEF.items():
        body=None
        for t in range(0,10):
            k=c+str(t)
            if k not in globals() or ONLY and k not in ONLY: continue
            body=body or Body(f'{SRC}/b_{f}.json',c)
            try:
                s=K(c,body,hm);globals()[k](s);maps=B.bake(s.parts,2048,t);print(k,len(s.parts),write(f'{O}/{c}_armor_t{t}.glb',s.parts,maps,f'KDArmor_{c}_{t}',f'{SRC}/{c}_armor_lv01.glb'),flush=True)
            except Exception: import traceback;print(k,'HATA',traceback.format_exc()[-800:],flush=True)
