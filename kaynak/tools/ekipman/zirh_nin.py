"""Ninja zırhları (kademe 0-13): hafif, bedene oturan, her birinin kesimi ayrı.
python3 zirh_nin.py ÇIKTI KAYNAK [nin0 ...]   KAYNAK: b_ninja.json ve nin_armor_lv01.glb (tools/ninja)"""
from zirh4 import *
import boya as B
class KN(K):
    def __init__(s,cls,body,hm):
        C3.__init__(s,'spi',body,hm);t=s.t;y=t.C[:,1];f=lambda Y,v:gaussian_filter1d(np.interp(y,Y,v),1.2,mode='nearest')
        Y=[.90,.95,1.0,1.06,1.12,1.165,1.22,1.28,1.325,1.365,1.40,1.425,1.455,1.50,1.54]
        a=f(Y,[.166,.176,.173,.148,.122,.112,.116,.122,.134,.158,.150,.092,.057,.052,.054]);d=f(Y,[.100,.105,.102,.090,.077,.073,.079,.092,.098,.084,.070,.060,.054,.050,.052]);b=f(Y,[.134,.140,.128,.096,.078,.074,.080,.094,.102,.098,.082,.066,.056,.052,.054])
        t.C[:,2]=f(Y,[.006,.008,.012,.026,.038,.042,.036,.018,.004,-.012,-.026,-.034,-.040,-.036,-.030]);c,k=np.cos(t.th)[None],np.sin(t.th)[None];z=np.where(c>0,d[:,None],b[:,None]);t.R=1/((np.abs(k)/a[:,None])**2.2+(np.abs(c)/z)**2.2)**(1/2.2)
        t.R=t.R+.046*np.exp(-((y[:,None]-1.318)/.038)**2-((np.abs(t.th)[None]-.52)/.27)**2)
        for l in s.L.values():
            g=l['leg'];q=g.t/g.len;kn=g.knee/g.len;g.R=gaussian_filter1d(np.interp(q,[0,.12,kn*.55,kn,kn+(1-kn)*.30,kn+(1-kn)*.70,1],[.100,.096,.077,.0530,.0500,.0370,.0335]),1.3,mode='nearest')[:,None]*(1+.03*np.cos(g.th*2))[None]
            e_=lambda m,w:np.exp(-((q-m)/w)**2)[:,None];on,ar,dis=[np.maximum(v,0)[None] for v in (np.cos(g.th),-np.cos(g.th),np.sin(g.th)*l['sg'])];g.R=g.R+e_(kn+(1-kn)*.30,(1-kn)*.24)*(ar*.0165+dis*.004)+e_(kn*.48,.14)*on*.0085+e_(kn*.42,.17)*dis*.0075+e_(kn*.12,.10)*ar*.012+e_(kn,.045)*(on*.0055-ar*.0035)
            m=l['arm'];e=m.elbow/m.len;m.R=gaussian_filter1d(np.interp(m.t/m.len,[0,.10,e*.55,e,e+(1-e)*.3,1],[.045,.047,.041,.035,.038,.029]),1.2,mode='nearest')[:,None]*np.ones((1,len(m.th)));m.R*=np.sqrt(np.clip(1-(1-np.clip(m.t/.055,0,1))**2,.02,1))[:,None]
        s.zarf()
    def zarf(s):
        """Etek ölçüsü: iki bacağın dış zarfı (kabarık asıl pantolon ölçüyü şişirmesin)."""
        from scipy.spatial import ConvexHull
        s.zy=np.linspace(s.hip-.80,s.hip+.02,42);s.za=np.linspace(-np.pi,np.pi,73);s.zr=np.zeros((42,73));H=np.linspace(-np.pi,np.pi,40);cx=s.t.C[0,0];D_=np.stack([np.sin(s.za),np.cos(s.za)],1);s.zc=np.interp(s.zy,s.t.C[:,1],s.t.C[:,2])
        for i,Y in enumerate(s.zy):
            Q=[]
            for S in LR:
                g=s.L[S]['leg'];P0=g.pos(np.array([0.]),np.array([0.]),np.array([0.]))[0];T=np.full(40,np.clip(P0[1]-Y,0,g.len));P=g.pos(T,H,g.r(T,H));Q.append(P[:,[0,2]]-[cx,s.zc[i]])
            h=ConvexHull(np.concatenate(Q));n=h.equations[:,:2]@D_.T;s.zr[i]=np.where(n>1e-3,-h.equations[:,2:3]/np.maximum(n,1e-3),9).min(0)
    def skirt(s,y0,y1,th0,th1,flare,paint,edge,n=14,m=14,off=.014,er=.004,edges='blr',cut=None,leg=.78,wave=0,shin=.0,mid=False,pile=0):
        """Bedene oturan etek parçası; pile>0 ise pilili."""
        from scipy.ndimage import map_coordinates as mc
        off*=.80;flare*=.72;TH=np.linspace(th0,th1,m)[None]*np.ones((n,1));k=np.linspace(0,1,n)[:,None]*np.ones((1,m));q=np.clip((TH-(th0+th1)/2)/((th1-th0)/2),-1,1);Y=y0+(y1-y0+(cut(q) if cut else 0))*k
        a=(TH+np.pi)%(2*np.pi);R=mc(s.zr,[np.interp(Y,s.zy,np.arange(42)),a/(2*np.pi)*72],order=1,mode='nearest');top=s.t.r(s.ty(np.maximum(Y,s.y0)),TH);R=np.maximum(R,np.where(Y>s.hip-.06,top,0));R=np.maximum.accumulate(R,0);R=gaussian_filter1d(R,1.3,axis=0,mode='nearest')+off+flare*k**1.2+wave*np.sin(TH*9)*k
        if pile: R=R+(np.abs((TH/(2*np.pi)*pile)%1-.5)*4-1)*(.0030+.0090*k)
        d=np.stack([np.sin(TH),0*TH,np.cos(TH)],-1);P=np.stack([np.full_like(Y,s.t.C[0,0]),Y,np.interp(Y,s.zy,s.zc)],-1)+d*R[...,None];sd=.5+.5*np.clip(np.sin(TH)*(1.15 if not mid else .7),-1,1);lw=leg*ss(.0,.75,k);sh=shin*ss(.5,1,k)
        W=s.bone(P,Hips=(1-lw).reshape(-1),LeftUpLeg=(lw*sd*(1-sh)).reshape(-1),RightUpLeg=(lw*(1-sd)*(1-sh)).reshape(-1),LeftLeg=(lw*sd*sh).reshape(-1),RightLeg=(lw*(1-sd)*sh).reshape(-1));return s.plate(P,W,paint,edge,er,out=d,edges=edges),P
    def etek(s,paint,edge,boy=.19,flare=.07,pile=22,ust=.02,off=.012,cut=None,leg=.50,yir=0,er=.0030):
        """Kısa etek; yir>0 ise yanlarda yırtmaç (derece)."""
        y=s.hip
        for c,w in (((0,180),(180,180)) if False else ((0,90-yir),(180,90-yir))): s.skirt(y+ust,y-boy,(c-w)*D,(c+w)*D,flare,paint,edge,11,max(24,pile*2+1),off=off,leg=leg,er=er,edges='blr' if yir else 'b',cut=cut,pile=pile)
    def under(s,body,arm,leg,boot,off=.004,belt=None):
        super().under(body,arm,leg,boot,off,belt)
        # omuz başı: kolla gövdeyi eklem izi bırakmadan birleştirir
        for S in LR:
            g=s.L[S]['sg'];tb=s.L[S]['arm'];z0=np.interp(1.375,s.t.C[:,1],s.t.C[:,2]);h=np.linspace(-np.pi,np.pi,29);P1=tb.pos(np.full(29,.085),h,tb.r(np.full(29,.085),h)+.0012);c1=P1[:-1].mean(0);P2=tb.pos(np.full(29,.045),h,np.full(29,.0465));c2=P2[:-1].mean(0);c0=np.array([s.t.C[0,0]+g*.070,1.372,z0+.004]);a=unit(c1-c0)
            u=(P1-c1);u=u/np.linalg.norm(u,axis=1)[:,None];K_=[];W=[]
            for f in np.linspace(0,1,13):
                c=(1-f)**2*c0+2*f*(1-f)*(c2+[0,.006,0])+f*f*c1;v=u*(1-f*.0);v=v-(v@a)[:,None]*a*(1-f);v=v/np.linalg.norm(v,axis=1)[:,None];r=np.linalg.norm(P1-c1,axis=1)*f+.044*(1-f)+.003*np.sin(np.pi*f);K_.append(c+v*r[:,None]);w=ss(.25,.95,f);W.append(s.bone(K_[-1],Spine2=max(1e-4,(1-w)*.45),**{S+'Shoulder':(1-w)*.55+1e-4,S+'Arm':w+1e-4}))
            Q=np.stack(K_);s.grid(Q,np.stack([(h/np.pi+1)[None]*.15*np.ones((13,1)),np.linspace(0,.13,13)[:,None]*np.ones((1,29))],-1),np.concatenate(W),arm,out=Q-((1-np.linspace(0,1,13))[:,None,None]*c0+np.linspace(0,1,13)[:,None,None]*c1),closed=True)
    def anc(s): return s.hip,s.b.at,1.388
    def greave(s,S,paint,edge,off=.011,ridge=.010,*a,**k): return super().greave(S,paint,edge,max(.0125,off*.95),ridge*.55,*a,**k)
    def knee(s,S,paint,edge,off=.013,h=.05,sp=None): return super().knee(S,paint,edge,off*.62,h*.82,sp)
    def neck(s,paint,edge,h=.075,off=.009): s.collar(s.hm-h+.045,s.hm+.047,0,off+.004,off+.011,paint,edge,7,36,cut=lambda q:-.004*np.exp(-(q/.22)**2))
def tul(ip,des='duz',yog=.55,ten_='d9bbb1',par=None):
    """Tül çorap: tenin göründüğü ince dokuma ve üstünde örgü deseni."""
    k=B.C(ip);t=B.C(ten_);pc=k if par is None else B.C(par)
    def f(q):
        n=B.noise(q.h,q.w,q.ppm*.10,q.rng);a=np.full_like(n,min(.93,yog*1.15+.14))+.06*(n-.5);L=np.zeros_like(n);x=q.x;v=q.v
        if des=='file': g=.017;L=np.maximum(ss(.0019,.0007,np.abs((((x+v*.62)/g)%1-.5)*g)),ss(.0019,.0007,np.abs((((x-v*.62)/g)%1-.5)*g)))
        if des=='dal': L=B.scroll(q,.052)
        if des=='benek': j=np.floor(v/.020);L=ss(.0034,.0022,np.hypot((((x/.020+.5*(j%2))%1)-.5)*.020,((v/.020)%1-.5)*.020))
        if des=='pul': j=np.floor(v/.014);r=np.hypot((((x/.022+.5*(j%2))%1)-.5)*.022,((v/.014)%1)*.014);L=ss(.0018,.0006,np.abs(r-.0125))
        if des=='cizgi': L=ss(.0018,.0007,np.abs(((x/.016)%1-.5)*.016))
        if des=='baklava': g=.034;L=np.maximum(ss(.0022,.0008,np.abs((((x+v*.55)/g)%1-.5)*g)),ss(.0022,.0008,np.abs((((x-v*.55)/g)%1-.5)*g)));L=np.maximum(L,ss(.0040,.0026,np.hypot((((x+v*.55)/g)%1-.5)*g,(((x-v*.55)/g)%1-.5)*g)))
        a=np.maximum(a,ss(.0030,.0014,np.minimum(q.u,q.W-q.u))*.95) # arka dikiş
        c=B.mixc(B.flat(q.h,q.w,t)*(.95+.08*n)[...,None],B.flat(q.h,q.w,k),a);c=B.mixc(c,B.flat(q.h,q.w,pc),L*.88);return c,np.clip(.44+.10*(n-.5)+.2*L,.2,.9),np.zeros_like(n),L*.35
    return f
def dantel(ip,ten_='d9bbb1'):
    k=B.C(ip);t=B.C(ten_)
    def f(q):
        n=B.noise(q.h,q.w,q.ppm*.05,q.rng);p=.026;x=((q.x/p)%1-.5)*p;y=q.v-q.H*.5;r=np.hypot(x,y);a=np.arctan2(y,x);L=np.maximum(ss(.0016,.0006,np.abs(r-.0068-.0022*np.cos(a*6))),ss(.0030,.0020,r));L=np.maximum(L,ss(.0065,.0045,np.minimum(q.v,q.H-q.v)-.0015*np.cos(q.x*2*np.pi/.008)));L=np.maximum(L,ss(.0013,.0005,np.abs(np.abs(x)-p*.5)));a=np.maximum(L,.42);return B.mixc(B.flat(q.h,q.w,t),B.flat(q.h,q.w,k)*(.85+.3*n)[...,None],a),np.full_like(n,.62),np.zeros_like(n),L*.8
    return f
def tayt(s,cor,dan,ed=None,t0=.155,jart=None,ic=None,en=.034):
    """Uyluk üstünde biten tül çorap, dantel bant, isteğe göre jartiyer ve kısa iç şort."""
    y=s.hip;ic=ic or Cl('17161b','brocade','2c2a34',.05,.72);s.torso_plate(y-.10,y+.03,-180*D,180*D,.0045,ic,None,10,54,None,.003,'')
    for S in LR:
        tb=s.L[S]['leg'];s.wrap(S,'leg',.0,.050,ic,None,.0045,'');s.wrap(S,'leg',t0,tb.len-.02,cor,None,.0042,'',rows=30);s.wrap(S,'leg',t0-.004,t0+en,dan,ed,.0064,'tb' if ed else '',er=.0020)
        if jart is not None:
            for h in (28,152): h=h*D*s.L[S]['sg'];T=np.linspace(-.02,t0+.012,12);T=np.clip(T,0,1);H=np.full(12,h);P=tb.pos(T,H,tb.r(T,H)+.0068);s.trim(P,s.bone(P,**{S+'UpLeg':1.}),jart,.0044,squash=.4);q=P[-1];s.stud(q,q-tb.pos(T[-1:],H[-1:],np.array([0.]))[0],s.bone(q[None],**{S+'UpLeg':1.}),ed or jart,.0062,.6,8)
def yaprakli(s,L,paint,edge=None):
    """Bele dizili sivri kumaş yapraklar: (açı, yarı genişlik, boy, sivrilik)."""
    for c,w,l,u in L: s.skirt(s.hip+.026,s.hip-l,(c-w)*D,(c+w)*D,.055,paint,edge,11,11,off=.022,leg=.50,er=.0032,cut=lambda q:-u*np.clip(1-np.abs(q),0,1)**1.2)
Lm=M.leather;Mt=M.metal;Cl=M.cloth
def capraz(s,y0,y1,paint,edge,off=.010,yon=1,en=62,kat=0):
    """Kimono gibi çapraz kapanan göğüs."""
    for k,g in enumerate((yon,-yon)):
        s.torso_plate(y0,y1,(g*18-en)*D if g>0 else (-en-18)*D,(en+18)*D if g>0 else (en-18)*D,off+.005*k,paint,edge,24,34,None,.0036,'tblr',(lambda q,g=g:-(y1-y0)*.62*np.clip(.5-g*q*.62,0,1)**1.25 if g>0 else -(y1-y0)*.62*np.clip(.5+q*.62,0,1)**1.25,lambda q:0*q))
    s.torso_plate(y0,y1,78*D,282*D,off-.001,paint,edge,20,40,None,.0036,'tb',(lambda q:-.012*np.exp(-(q/.3)**2),lambda q:0*q))
def kusakli(s,paint,edge,h=.085,off=.018,uc=(-14,8),L=(.40,.30),ucp=None):
    """Bele sarılı geniş kuşak ve sarkan iki ucu."""
    y=s.hip+.055;[s.torso_plate(y-h*.5+.006*k,y+h*.5+.006*k-.022*k,-180*D,180*D,off+.004*k,paint,edge,8,54,lambda q,f,k=k:.0035*np.sin(f*np.pi*3+q*5),.0026,'tb') for k in (0,)]
    for c,l in zip(uc,L):s.skirt(y-h*.25,y-l,(c-8)*D,(c+8)*D,.03,ucp or paint,edge,16,7,off=off+.030,leg=.62,mid=True,wave=.010,er=.0030)
def bagcik(s,S,k,t0,t1,n,paint,off=.010):
    """Bacak ve kola çapraz sarılan kayışlar."""
    tb=s.L[S][k]
    for g in (1,-1):
        u=np.linspace(0,1,44);T=t0+(t1-t0)*u;H=g*u*np.pi*n;P=tb.pos(T,H,tb.r(T,H)+off);n1,n2=(('Arm','ForeArm') if k=='arm' else ('UpLeg','Leg'));j=tb.elbow if k=='arm' else tb.knee;w=ss(j-.05,j+.05,T);s.trim(P,s.bone(P,**{S+n1:1-w+1e-4,S+n2:w}),paint,.0042,squash=.6)
def nin0(s):
    """Çırak Ninja Kıyafeti: koyu gri keten, çapraz göğüs, sargılı kol ve bacak."""
    kt=Cl('3b3f46','wave','565c66',.05,.92,.10);kk=Cl('272a30','wave','3c424c',.05,.92,.10);kr=Cl('7a2a26',None,'a84a3a',.05,.88,.12);lt=Lm('2a211b');ip=Cl('8a8272',None,'6a6254',.03,.95,.10);y,a,top=s.anc()
    ten(s,kk,None,None,'2a211b');tayt(s,tul('1c1d22','duz',.62),dantel('17171b'),None,.165);capraz(s,y-.02,s.hm-.030,kt,ip,.012);s.etek(kt,ip,.195,.060,26);kusakli(s,kr,None,.075,.026,ucp=kr);s.neck(kt,ip)
    for S in LR:
        tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.wrap(S,'arm',.030,tb.elbow-.05,kt,ip,.009,'b');s.wrap(S,'arm',tb.elbow+.02,tb.len-.012,lt,ip,.007);bagcik(s,S,'arm',tb.elbow+.03,tb.len-.02,2,ip,.012);cizme(s,S,lt,ip,lg.knee+.10,None,None,.02,.006);bagcik(s,S,'leg',lg.knee+.13,lg.len-.05,3,ip,.010)
TN='d9bbb1'
def ten(s,kol=None,bacak=None,govde=None,ayak='17171a'):
    """Açık yerler ten; istenen bölüm ince kumaş."""
    sk=skin(TN);s.under(govde or sk,kol or sk,bacak or sk,Lm(ayak,False),off=.0005)
def yarim(s,y,paint,off=.007,alt=.100,ust=.10,edge=None): s.torso_plate(y-alt,y+ust,-180*D,180*D,off,paint,edge,14,54,None,.0030,'t' if edge else '')
def seritler(s,L,y0,off,er=.0030,leg=.60,n=16,uc=.05,flare=.02,edges='blr'):
    """Kalçadan sarkan dar kumaş şeritleri: (açı, yarı genişlik, boy, kumaş, kenar)."""
    for c,w,l,p,e in L:s.skirt(y0,y0-l,(c-w)*D,(c+w)*D,flare,p,e,n,max(6,int(w/2.6)),off=off,leg=leg,mid=abs(np.sin(c*D))<.35,er=er,cut=lambda q:-uc*(1-np.abs(q)),wave=.006)
def nin1(s):
    """Gölge Kıyafeti: siyah deri, inik başlık, tek omuzda yarım pelerin, uyluk kayışları."""
    dr=Lm('1d1a20',True,.55);kk=Cl('241f2c','wave','3d3450',.05,.86,.08);mr=Cl('3a2856','scroll','8a6cc8',.07,.80,.06,.02);gm=Mt('8b8796',.28,.7,None,False);y,a,top=s.anc();ten(s,kk,None,kk,'151317');tayt(s,tul('121016','file',.30),dantel('141218'),gm,.150,dr);s.etek(dr,gm,.165,.060,18,cut=lambda q:-.02*np.abs(q));s.etek(mr,None,.205,.055,30,off=.006)
    s.corset(y+.06,top-.045,dr,gm,.012,.045,low=.04,back=.05,lace=gm);s.strap(s.t,s.mt,'t',s.ty(y+.10),.030,.020,dr,gm);s.belt(y+.040,.036,.018,dr,gm,gm,None,.018);s.belt(y+.004,.024,.022,dr,gm,gm,None,.014);seritler(s,[(180,24,.40,mr,gm)],y+.02,.020)
    for h in (0,1,2):s.collar(top-.020-.012*h,s.hm+.012-.026*h,0,.016+.014*h,.016+.034*h,kk,mr if h==0 else None,8,40,cut=lambda q:-.040*np.exp(-(q/.20)**2))
    cape2(s,s.hm-.060,y-.10,128,52,.034,.10,mr,gm,22,18,cut=lambda q:.10*q)
    for S in LR:
        tb=s.L[S]['arm'];lg=s.L[S]['leg']
        if S=='Right':s.pad(S,.075,.070,.028,dr,gm,tip=.030,droop=.03,er=.0040,inn=-.022,y0=.052);s.lames(S,3,(dr,dr),gm,t0=.05,t1=.15)
        eldiven(s,S,dr,gm,tb.elbow*.70);bagcik(s,S,'arm',tb.elbow*.75,tb.len-.02,3,gm,.011);cizme(s,S,dr,gm,lg.knee-.06);bagcik(s,S,'leg',lg.knee-.01,lg.len-.05,4,gm,.009);S=='Left' and [s.wrap(S,'leg',t,t+.014,dr,gm,.007) for t in (.205,.232)]
def nin2(s):
    """Gümüş Yaprak: üst üste gümüş yapraklar, zümrüt kumaş, açık bel."""
    sv=Mt('c3ccd2',.20,.7,'ridge',False,'56646c',.03);gd=Mt('8fa39a',.24,.6,None,False);zm=Cl('1f5a48','scroll','8cc8a8',.08,.74,.05,.022);kk=Cl('17332c','brocade','2f6a56',.06,.8);lt=Lm('26302c');gm=M.gem('4ce0a0',.8);y,a,top=s.anc();ten(s,None,None,None,'1e2623');tayt(s,tul('12352a','dal',.42,par='0b241c'),dantel('0f2c23'),sv,.160);s.etek(kk,sv,.150,.050,24,off=.004)
    s.corset(y+.165,top-.040,zm,sv,.011,.040,low=.03,back=.03);k=len(s.parts)
    for r,(yy,n,l) in enumerate(((top-.135,8,.078),(top-.100,7,.074))):
        for i in range(n):h=(-58+116*(i+.5*(r%2)*0)/(n-1));p=frontpt(s,yy+.018*np.cos(h*D*2),h,.018+.004*r);s.leaf(p,[np.sin(h*D)*.20,-1,-.02],[np.sin(h*D),.1,np.cos(h*D)],l,.0255,s.wt([p[1]]),sv,9,curl=-.006)
    s.join(k);yarim(s,y,kk,edge=sv);s.hipbelt(sv,gd,gm,.040,.018);k=len(s.parts)
    for r,(n,l,w) in enumerate(((13,.185,.030),(12,.125,.027))):
        for i in range(n):h=(i+.5*r)*360/n+10;p=frontpt(s,y+.012,h,.018+.010*r);sd=.5+.5*np.sin(h*D);s.leaf(p,[np.sin(h*D)*.30,-1,np.cos(h*D)*.30],[np.sin(h*D),.2,np.cos(h*D)],l,w,s.bone(p[None],Hips=.55,LeftUpLeg=.45*sd,RightUpLeg=.45*(1-sd)),sv if r else zm,9,curl=.010)
    s.join(k);s.neck(zm,sv)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];k=len(s.parts)
        for r in range(4):
            for i in range(5):u=(i-2)/2;s.leaf(A_+[g*(.010+.018*r),.066-.016*r,.045*u],[g*.85,-.55-.12*r,.42*u],[g*.6,.8,.3*u],.082-.004*r,.024,SH(s,S,.3+.12*r),sv,8,curl=-.012)
        s.join(k);s.wrap(S,'arm',tb.elbow*.62,tb.elbow*.62+.022,sv,gd,.006);eldiven(s,S,zm,sv,tb.elbow+.0);s.bracer(S,sv,gd,off=.010,ridge=.010,flare=.012,cut=(LEV(.04),lambda q:0*q));cizme(s,S,lt,sv,lg.knee+.05);s.greave(S,sv,gd,off=.012,ridge=.010,top=.03,cut=(LEV(.05),lambda q:0*q));s.knee(S,sv,gd,.013,.050)
def nin3(s):
    """Rüzgâr Muhafızı: beyaz-turkuaz, arkada iki uzun kuyruk, uçuşan kol kumaşları."""
    wh=Cl('dfe8e8','scroll','6cb4b8',.08,.76,.04,.024);tq=Cl('1f6f7a','wave','8fd8d8',.07,.76,.06,.022);kk=Cl('16363e','brocade','2c6a74',.06,.8);sv=Mt('c8d6da',.20,.6,None,False);gm=M.gem('5cf0e8',.9);lt=Lm('17323a');y,a,top=s.anc();ten(s,kk,None,kk,'122a30');tayt(s,tul('eef4f6','cizgi',.50),dantel('eef4f6'),sv,.160);s.etek(wh,sv,.205,.075,28);s.etek(tq,sv,.150,.080,28,off=.020,yir=14)
    capraz(s,y+.05,s.hm-.034,wh,sv,.012,-1,58);kusakli(s,tq,sv,.080,.022,(26,),(.34,),wh);p=frontpt(s,y+.055,26,.040);gemset(s,p,gm,.014,sv)
    seritler(s,[(158,17,.66,wh,sv),(202,17,.66,wh,sv),(180,15,.50,tq,sv)],y+.02,.020,leg=.45,n=24,uc=.09,flare=.05);s.neck(tq,sv)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.pad(S,.070,.080,.024,wh,sv,tip=.050,droop=.030,er=.0038,inn=-.020,y0=.050);[s.fin(A_+[g*.040,.055-.012*j,-.020],[g*.75,.35-.22*j,-.62],[g*.3,.8,.2],.150-.030*j,.022,SH(s,S,.3),sv,None,.0024,ridge=.004,pw=.5,peak=.35) for j in range(3)]
        s.wrap(S,'arm',tb.elbow*.55,tb.elbow*.55+.020,tq,sv,.007);s.sleeve(S,tb.elbow-.02,tb.len-.05,.060,wh,sv,.10);s.wrap(S,'arm',tb.elbow-.030,tb.elbow-.008,tq,sv,.009);cizme(s,S,lt,sv,lg.knee+.04);s.greave(S,wh,sv,off=.011,ridge=.008,top=.03,cut=(LEV(.05),lambda q:0*q));s.sabaton(S,sv,sv,.006,4,76,.0024)
def nin4(s):
    """Kızıl Gölge: kızıl ipek, altın kenar, derin yırtmaç, dikenli omuz."""
    kz=Cl('8c1620','scroll','f0b858',.10,.62,.04,.030);sy=Cl('1c1214','brocade','4a1c20',.06,.78);gd=Mt('d9a648',.18,.6,None,False);pl=Mt('5a1418',.24,.8,'scroll',True,None,.05,'e8b050');lt=Lm('1c1214',False);gm=M.gem('ff3a3a',.8);y,a,top=s.anc();ten(s,None,None,sy,'191011');tayt(s,tul('140c0e','dal',.45,par='0c0708'),dantel('150c0e'),gd,.170,sy)
    s.torso_plate(y-.02,s.hm-.026,-180*D,180*D,.009,kz,None,34,56,None,.0032,'');u=np.linspace(0,1,34);[s.trim(np.stack([frontpt(s,s.hm-.030-(s.hm-.05-y)*t,4+44*np.sin(t*2.4)**1.3+w,.0145) for t in u]),s.wt([s.hm-.030-(s.hm-.05-y)*t for t in u]),gd,.0034) for w in (0,)];s.hipbelt(pl,gd,gm,.044,.016)
    seritler(s,[(0,36,.40,kz,gd),(180,58,.44,kz,gd)],y+.02,.016,leg=.45,n=26,uc=.05,flare=.0);seritler(s,[(-66,20,.13,pl,gd),(66,20,.13,pl,gd),(-112,20,.15,pl,gd),(112,20,.15,pl,gd)],y+.022,.022,er=.0038,uc=.05);s.neck(kz,gd);p=frontpt(s,s.hm-.022,0,.018);gemset(s,p,gm,.010,gd)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];P,W,o=s.pad(S,.082,.085,.038,pl,gd,tip=.045,droop=.035,er=.0046,inn=-.022,y0=.054);[s.spike(P[4+2*j,12]+o[4+2*j,12]*.002,o[4+2*j,12]+np.array([g*.2,.5,0]),W[4+2*j,12][None],gd,.0105,.046-.006*j,7) for j in range(4)]
        s.wrap(S,'arm',tb.elbow*.72,tb.elbow*.72+.018,gd,None,.006);eldiven(s,S,sy,gd,tb.elbow*.76);s.bracer(S,pl,gd,off=.011,ridge=.010,flare=.014,cut=(LEV(.045),lambda q:0*q));cizme(s,S,lt,gd,lg.knee+.02);s.greave(S,pl,gd,off=.012,ridge=.012,top=.0,cut=(LEV(.06),lambda q:0*q));s.sabaton(S,pl,gd,.006,4,78,.0026)
def nin5(s):
    """Kara İpek: dar kara ipek, gümüş dantel korse, kuzgun tüyü yaka, uzun çizme."""
    ip=Cl('121216','scroll','3c3c4a',.07,.46,.0);ko=Cl('1a1a20','brocade','8e94a4',.055,.50,.0,.020);gs=Mt('bcc4ce',.18,.6,None,False);dr=Lm('0f0f12',False,.36);ty_=M.feather('0e0e12','444c60');gm=M.gem('b8c8ff',.8);y,a,top=s.anc();ten(s,None,None,None,'0e0e10');tayt(s,tul('0d0d11','duz',.70),dantel('0c0c10'),gs,.140,dr);s.etek(ip,gs,.150,.075,32);s.etek(dantel('101014','2a2a32'),None,.185,.080,32,off=.006)
    s.corset(y+.030,top-.045,ko,gs,.011,.060,low=.05,back=.12,lace=gs,bust=.012);[s.torso_plate(y+.05,top-.12,(h-3)*D,(h+3)*D,.017,gs,None,18,5,None,.002,'') for h in (-44,-22,22,44)];yarim(s,y,ip,ust=.05);s.hipbelt(dr,gs,gm,.030,.016)
    k=len(s.parts)
    for r in range(3):
        for i in range(21):h=62+236*(i+.5*(r%2))/20;q=np.array([np.sin(h*D),0,np.cos(h*D)]);p=frontpt(s,s.hm-.050-.014*r,h,.012+.005*r);s.leaf(p,[q[0]*.95,.42-.30*r,q[2]*.95],[q[0]*-.3,1,q[2]*-.3],.115-.012*r,.0135,s.wt([p[1]]),ty_,8,curl=-.030)
    s.join(k);s.neck(ko,gs);k=len(s.parts)
    for r in range(3):
        for i in range(15):h=92+176*(i+.5*(r%2))/14;q=np.array([np.sin(h*D),0,np.cos(h*D)]);p=frontpt(s,y+.018,h,.016+.007*r);sd=.5+.5*np.sin(h*D);s.leaf(p,[q[0]*.34,-1,q[2]*.34],q,.40-.10*r,.0215,s.bone(p[None],Hips=.7,LeftUpLeg=.3*sd,RightUpLeg=.3*(1-sd)),ty_,9,curl=.035)
    s.join(k)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];P,W,o=s.pad(S,.060,.060,.020,ko,gs,tip=.025,droop=.030,er=.0034,inn=-.018,y0=.046);k=len(s.parts);[s.leaf(P[8,j],[g*.72,-.62,(j-12)*.055],[g*.6,.6,0],.105,.0150,W[8,j],ty_,7,curl=-.012) for j in range(3,22,2)];s.join(k)
        eldiven(s,S,dr,gs,tb.elbow*.52);cizme(s,S,dr,gs,lg.knee-.075);[s.wrap(S,'leg',t,t+.007,gs,None,.009) for t in (lg.knee+.05,lg.knee+.12,lg.knee+.19)]
def nin6(s):
    """Hayalet Zırhı: kemik beyazı kaburga göğüslük, yırtık solgun şeritler."""
    ke=Mt('d6d4de',.34,.6,'ridge',False,'7c7a92',.04);pr=Mt('8c88b4',.22,.6,None,False);sl=Cl('b4b2cc','wave','e8e6f6',.07,.88,.14);ko=Cl('3a3852','scroll','7a78a8',.07,.84,.08);gm=M.gem('b0a0ff',1.);y,a,top=s.anc();ten(s,ko,None,ko,'2a283c');tayt(s,tul('8f8cae','baklava',.42,par='4a4768'),dantel('5a5778'),pr,.160);s.etek(ko,pr,.165,.060,24)
    s.corset(y+.16,top-.05,ke,pr,.014,.040,low=.05,back=.05,bust=.010)
    for i in range(5):
        yy=y+.045+.028*i
        for g in (-1,1):T=np.linspace(6,82,18);P=np.stack([frontpt(s,yy+.018*np.sin((h-6)/76*np.pi)-.010,g*h,.015) for h in T]);s.trim(P,s.wt(P[:,1]),ke,.0072*np.linspace(1.1,.55,18) if False else .0062)
    p=frontpt(s,top-.150,0,.032);gemset(s,p,gm,.016,pr);s.belt(y+.020,.030,.018,ko,pr,ke,gm,.020);rg=np.random.default_rng(6);seritler(s,[(h,rg.uniform(6,10),rg.uniform(.20,.56),(sl,ko)[i%3==1],None) for i,h in enumerate(np.linspace(-172,172,22))],y+.02,.018,leg=.55,n=18,uc=.07,flare=.04);s.neck(ko,pr)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.cap(S,ke,pr,46,1.3,er=.0042)
        for j in range(4):s.spike(A_+[g*(.045+.010*j),.058-.020*j,-.030+.022*j],[g*.8,.75-.35*j,-.35],SH(s,S,.3),ke,.0110,.085-.012*j,8,bend=np.array([0,.022,0]))
        k=len(s.parts);[s.leaf(A_+[g*(.055),-.010,-.05+.025*j],[g*.30,-1,-.10+.05*j],[g,.2,0],rg.uniform(.14,.24),.0130,SH(s,S,.5),sl,8) for j in range(5)];s.join(k)
        s.bracer(S,ke,pr,off=.011,ridge=.012,flare=.016,cut=(LEV(.05),lambda q:0*q));[s.spike(tb.pos(np.array([tb.elbow+.05+.045*j]),np.array([90*D]),np.array([.050]))[0],[g*.9,.55,0],s.bone(np.zeros((1,3)),**{S+'ForeArm':1.}),ke,.0070,.036,6) for j in range(3)];cizme(s,S,ko,pr,lg.knee+.03);s.greave(S,ke,pr,off=.013,ridge=.014,top=.02,cut=(LEV(.06),lambda q:0*q));s.knee(S,ke,pr,.014,.052);bagcik(s,S,'leg',lg.knee+.10,lg.len-.05,3,pr,.013)
def nin7(s):
    """Sessiz Ölüm: gece çeliği pullar, zincir örgü, uyluk ve göğüste fırlatma bıçakları."""
    cl=Mt('3c424a',.28,.9,'scroll',True,None,.05,'788490');la=M.lamellar('4a525c','7a1c1c',.020,.030);zi=M.chain('6a727a',.007);kn=Mt('8a96a2',.22,.8,None,False);kk=Cl('15171b','wave','2a2e36',.05,.86);lt=Lm('191512');bi=Mt('c4ccd4',.16,.6,None,False);y,a,top=s.anc();ten(s,zi,None,zi,'121113');tayt(s,tul('0f1013','file',.38),dantel('101114'),kn,.165);s.etek(kk,kn,.200,.050,24)
    s.corset(y+.06,top-.060,la,kn,.013,.035,low=.05,back=.03,bust=.008);s.torso_plate(top-.125,top-.012,-70*D,70*D,.021,cl,kn,14,30,lambda q,f:.006*np.exp(-(q/.1)**2),.0042,'tblr',(lambda q:-.020*np.exp(-(q/.3)**2),LEV(.05)));s.belt(y+.045,.036,.020,lt,kn,kn,None,.018)
    u=np.linspace(0,1,30);L=np.stack([frontpt(s,top-.02-(top-y-.08)*t,-48+100*t,.031) for t in u]);s.trim(L,s.wt(L[:,1]),lt,.0105,squash=.35)
    for i in range(5):t=.18+.15*i;p=frontpt(s,top-.02-(top-y-.08)*t,-48+100*t,.038);s.fin(p+[.010,.030,.0],[-.35,-1,.02],[0,.0,1],.085,.0095,s.wt([p[1]]),bi,None,.002,n=8,pw=.6,peak=.3,ridge=.004);s.trim(np.array([p+[.012,.036,0],p+[.024,.070,.002]]),np.repeat(s.wt([p[1]]),2,0),lt,.0050)
    for c in (-82,82,-128,128,180):s.skirt(y+.03,y-.135,(c-25)*D,(c+25)*D,.03,la,kn,11,12,off=.018,leg=.62,er=.0036,cut=LEV(.035))
    seritler(s,[(0,13,.27,kk,kn)],y+.02,.022,leg=.42);s.neck(zi,kn)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];lg=s.L[S]['leg']
        if S=='Left':s.lames(S,4,(cl,la),kn,t0=-.01,t1=.17,off=.018)
        else:s.cap(S,cl,kn,38,1.15,er=.0040)
        s.bracer(S,cl,kn,off=.010,ridge=.010,flare=.008);s.wrap(S,'leg',.150,.200,lt,kn,.0075)
        for j in range(3):h=(90+26*(j-1))*D*g;c=lg.pos(np.array([.150]),np.array([h]),lg.r(np.array([.150]),np.array([h]))+.017)[0];s.fin(c,[0,-1,0],[g,0,.1],.105,.0100,s.bone(c[None],**{S+'UpLeg':1.}),bi,None,.002,n=8,pw=.6,peak=.3,ridge=.004)
        cizme(s,S,lt,kn,lg.knee+.02);s.greave(S,cl,kn,off=.012,ridge=.012,top=.01);s.knee(S,cl,kn,.014,.052);s.sabaton(S,cl,kn,.006,4,80,.0026)
def nin8(s):
    """Kuzey Gölgesi: ak kürk yaka ve omuz, buz mavisi yün, kürklü çizme."""
    fu=fur('d8d4ca','ffffff');yn=Cl('2e4a62','wave','6a92b0',.07,.92,.10,.024);dr=Lm('3a2c22');d2_=Lm('54402f');gs=Mt('a8b4bc',.26,.8,'runes',False,'2a3640',.04);bn=Mt('d6cab0',.40,.4,None,False);kk=Cl('22303c','wave','3a4e5e',.06,.92,.1);y,a,top=s.anc();ten(s,kk,None,kk,'2c2119');tayt(s,tul('22303c','benek',.68,par='dfe8ee'),dantel('dfe6ea'),None,.165);s.etek(yn,gs,.200,.065,22)
    s.corset(y+.03,top-.040,yn,gs,.013,.040,low=.02,back=.03,lace=d2_);s.torso_plate(y+.04,y+.155,-180*D,180*D,.018,dr,gs,12,54,None,.0036,'tb',(lambda q:.030*np.cos(q*np.pi*2),lambda q:0*q));[s.strap(s.t,s.mt,'t',s.ty(y+t),.016,.024,d2_,None) for t in (.075,.115)];s.belt(y+.020,.034,.018,d2_,gs,gs,None,.024)
    rg=np.random.default_rng(8)
    def kurk(P0,n,l,w,W,yon):
        k=len(s.parts);[s.leaf(P0(i/n)+rg.normal(0,.004,3),yon(i/n)+rg.normal(0,.12,3),yon(i/n)*.3+np.array([0,1,0]),l*rg.uniform(.75,1.25),w,W(i/n),fu,6,curl=-l*.12) for i in range(n)];s.join(k)
    for r in range(3):kurk(lambda t,r=r:frontpt(s,s.hm-.052-.020*r-.030*np.exp(-((((t*360+180)%360-180))/50)**2),t*360,.022+.014*r),44,.074,.0125,lambda t,r=r:s.wt([s.hm-.06]),lambda t:np.array([np.sin(t*2*np.pi),-.55,np.cos(t*2*np.pi)]))
    for r in range(2):kurk(lambda t,r=r:frontpt(s,y+.012-.020*r,t*360,.024+.012*r),46,.082,.0130,lambda t:s.wt([y]),lambda t:np.array([np.sin(t*2*np.pi)*.5,-1,np.cos(t*2*np.pi)*.5]))
    seritler(s,[(180,26,.36,yn,gs)],y+.0,.018);s.neck(yn,gs)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];kurkomuz(s,S,fu);s.wrap(S,'arm',.10,tb.elbow-.03,yn,gs,.008,'b');eldiven(s,S,dr,gs,tb.elbow+.01);bagcik(s,S,'arm',tb.elbow+.03,tb.len-.02,2.5,d2_,.012);cizme(s,S,dr,None,lg.knee+.05);bagcik(s,S,'leg',lg.knee+.10,lg.len-.04,3.5,d2_,.010)
        for r in range(2):kurk(lambda t,r=r:lg.pos(np.array([lg.knee+.060+.016*r]),np.array([t*2*np.pi]),lg.r(np.array([lg.knee]),np.array([t*2*np.pi]))+.009)[0],22,.050,.0100,lambda t:s.bone(np.zeros((1,3)),**{S+'Leg':1.}),lambda t:lg.pos(np.array([lg.knee]),np.array([t*2*np.pi]),np.array([1.]))[0]-lg.pos(np.array([lg.knee]),np.array([t*2*np.pi]),np.array([0.]))[0]+np.array([0,-.9,0]))
    p=frontpt(s,top-.125,0,.030);[s.spike(p+[.014*q,0,0],[.18*q,-1,.15],s.wt([p[1]]),bn,.0060,.046-.010*abs(q),7) for q in (-2,-1,0,1,2)]
def nin9(s):
    """Buz Çiçeği: kristal taç yaprakları, buz mavisi ipek, açık omuz."""
    bz=Mt('c4e2f2',.14,.5,'scroll',True,'6a9cbc',.05,'ffffff');sv=Mt('eaf3f8',.15,.5,None,False);ma=Cl('3f8cbc','scroll','e2f6ff',.08,.60,.0,.026);ak=Cl('eef6fa','brocade','a8d2e8',.07,.66,.0,.020);cr=M.gem('7ed0fa',.6);gm=M.gem('34a8ff',1.);kk=Cl('2a5f86','brocade','8cc4e4',.05,.6);y,a,top=s.anc();ten(s,None,None,None,'dbe8ef');tayt(s,tul('f2f8fc','dal',.38,par='ffffff'),dantel('f4fafe'),sv,.170,ak,Cl('dce9f2','brocade','a8d2e8',.05,.7));s.etek(ak,sv,.140,.060,28,off=.004)
    s.corset(y+.02,top-.042,ak,sv,.011,.055,low=.03,back=.10,lace=ma,bust=.012);s.corset(y+.09,top-.125,bz,sv,.017,.0,low=.06,back=.02,bust=.0);p=frontpt(s,top-.105,0,.036);k=len(s.parts);[s.leaf(p,[np.cos(h*D),np.sin(h*D),.12],[0,0,1],l,w,s.wt([p[1]]),pt,7) for n0,l,w,pt in ((0,.054,.0140,bz),(30,.036,.0110,ak)) for h in range(n0,360,60)];s.join(k);s.stud(p+[0,0,.007],[0,0,1],s.wt([p[1]]),gm,.0110,.9,10);yarim(s,y,ak,ust=.04);k=len(s.parts)
    for r,(n,l,w,pt,fl) in enumerate(((14,.215,.040,ma,.42),(14,.165,.036,ak,.55),(12,.105,.030,bz,.80))):
        for i in range(n):h=(i+.5*(r%2))*360/n;p=frontpt(s,y+.020+.004*r,h,.014+.008*r);sd=.5+.5*np.sin(h*D);q=np.array([np.sin(h*D),0,np.cos(h*D)]);s.leaf(p,[q[0]*fl,-1,q[2]*fl],q+np.array([0,.3,0]),l,w,s.bone(p[None],Hips=.6,LeftUpLeg=.4*sd,RightUpLeg=.4*(1-sd)),pt,10,curl=.030)
    s.join(k);s.hipbelt(bz,sv,gm,.032,.022);s.neck(ma,sv)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];[kristal(s,A_+[g*(.022+.016*j),.050-.012*j,-.020+.014*j],[g*(.55+.12*j),1.0-.24*j,-.30+.12*j],SH(s,S,.3),cr if j%2 else bz,.0165-.0014*j,.130-.018*j) for j in range(5)];s.cap(S,bz,sv,34,1.12,er=.0036)
        s.wrap(S,'arm',.110,.128,bz,sv,.006);eldiven(s,S,ma,sv,tb.elbow*.70);s.bracer(S,bz,sv,off=.011,ridge=.012,flare=.014,cut=(LEV(.05),lambda q:0*q));cizme(s,S,ak,sv,lg.knee+.03);s.greave(S,bz,sv,off=.012,ridge=.012,top=.03,cut=(LEV(.06),lambda q:0*q));s.sabaton(S,bz,sv,.007,4,80,.0026)
def nin10(s):
    """Gece İmparatoriçesi: mor ipek, altın filigran, yelpaze yaka, yerde sürünmeyen uzun paneller."""
    mr=Cl('3c1a5c','scroll','e6bc60',.10,.56,.0,.030);ky=Cl('1a0f2a','brocade','6a4494',.06,.62);gd=Mt('e2b458',.15,.55,'scroll',False,None,.04,'5a3410');pl=Mt('3a2058',.20,.8,'scroll',True,None,.05,'e8c068');gm=M.gem('c46aff',1.);y,a,top=s.anc();ten(s,None,None,None,'170d24');tayt(s,tul('24123a','dal',.52,par='b8904a'),dantel('1c0e2e'),gd,.160,gd);s.etek(mr,gd,.170,.070,30);s.etek(ky,None,.205,.070,30,off=.006)
    s.corset(y+.02,top-.040,mr,gd,.012,.065,low=.03,back=.08,lace=gd,bust=.012);[s.torso_plate(y+.09,top-.10,g*16*D,g*72*D,.019,pl,gd,14,16,None,.0036,'tblr',(lambda q,g=g:.045*q*g,lambda q,g=g:-.03*q*g)) for g in (-1,1)];p=frontpt(s,top-.115,0,.036);gemset(s,p,gm,.016,gd);yarim(s,y,ky,ust=.04);s.hipbelt(gd,gd,gm,.040,.020)
    seritler(s,[(-146,18,.66,mr,gd),(146,18,.66,mr,gd),(180,20,.74,ky,gd),(-74,20,.16,pl,gd),(74,20,.16,pl,gd)],y+.02,.020,leg=.42,n=28,uc=.07,flare=.06);s.collar(top-.055,s.hm+.120,62*D,.030,.115,mr,gd,12,44,cut=lambda q:.040*np.abs(np.cos(q*np.pi*3.5))-.075*np.abs(q)**2);s.neck(mr,gd)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];P,W,o=s.pad(S,.078,.090,.030,pl,gd,tip=.050,droop=.030,er=.0044,inn=-.022,y0=.052);a_=np.linspace(-2.3,.75,22);c=A_+[g*.080,.085,0];s.trim(c+np.stack([g*np.cos(a_)*.062,np.sin(a_)*.062,0*a_],1),np.repeat(SH(s,S,.3),22,0),gd,.0085);s.stud(c+[g*.010,-.010,.0],[g*.4,.5,1],SH(s,S,.3),gm,.0140,.9,12)
        s.wrap(S,'arm',tb.elbow*.58,tb.elbow*.58+.022,gd,None,.006);s.sleeve(S,tb.elbow-.0,tb.len-.05,.055,mr,gd,.10);eldiven(s,S,ky,gd,tb.elbow+.0,.004);cizme(s,S,ky,gd,lg.knee-.05);s.greave(S,pl,gd,off=.012,ridge=.012,top=.03,cut=(LEV(.06),lambda q:0*q));s.sabaton(S,pl,gd,.006,4,80,.0026)
def nin11(s):
    """Ejderha Gölgesi: kızıl-kara ejder pulu, boynuzlu omuz, sırt boyunca dikenler."""
    pu=M.scales('5a1512','d8842e',.020,.30,1.,.35);p2=M.scales('241012','8c2a1c',.016,.34,1.,.3);gd=Mt('c98f3c',.20,.7,'scroll',False,None,.04,'4a1a10');bn=Mt('3a2a26',.34,.5,'ridge',False,'120b0a',.03);kk=Cl('1c0f10','wave','4a1c18',.05,.8);kz=Cl('7a1a16','scroll','f0a848',.08,.72,.05,.024);gm=M.gem('ff6a1e',1.);y,a,top=s.anc();ten(s,p2,None,p2,'190e0e');tayt(s,tul('1a0c0c','pul',.45,par='6a2416'),dantel('1a0c0c'),gd,.165);s.etek(kz,gd,.200,.060,24)
    s.corset(y+.035,top-.040,pu,gd,.014,.050,low=.05,back=.04,bust=.012)
    for i in range(4):s.torso_plate(y+.045+.038*i,y+.100+.038*i,-26*D,26*D,.021+.001*i,bn,gd,8,18,None,.0032,'tblr',(LEV(-.012),LEV(.020)))
    p=frontpt(s,top-.108,0,.038);gemset(s,p,gm,.0165,gd);s.belt(y+.018,.036,.020,kk,gd,gd,gm,.024)
    for c in (-52,52,-98,98,-146,146):s.skirt(y+.03,y-.10,(c-23)*D,(c+23)*D,.035,pu,gd,13,12,off=.020,leg=.60,er=.0040,cut=LEV(.070))
    seritler(s,[(180,20,.52,kz,gd)],y+.02,.020,leg=.42,n=24)
    for i in range(9):yy=s.hm-.055-.052*i;p=bpos(s,yy-s.b.at['Neck'][1],0);q=frontpt(s,yy,180,.016);s.spike(q,[0,.55,-1],s.wt([yy]),bn,.0135-.0006*i,.062-.004*i,8,bend=np.array([0,.014,0]),flat=.6)
    s.neck(p2,gd)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.cap(S,pu,gd,52,1.40,er=.0050);s.lames(S,3,(pu,p2),gd,t0=.05,t1=.16,off=.018)
        s.spike(A_+[g*.040,.070,0],[g*.62,1,-.12],SH(s,S,.25),bn,.0220,.160,10,rows=12,bend=np.array([-g*.050,.020,0]));s.spike(A_+[g*.075,.045,-.030],[g*1,.45,-.45],SH(s,S,.25),bn,.0160,.105,9,bend=np.array([0,.030,0]));s.spike(A_+[g*.075,.045,.030],[g*1,.45,.45],SH(s,S,.25),bn,.0160,.105,9,bend=np.array([0,.030,0]))
        s.bracer(S,pu,gd,off=.012,ridge=.012,flare=.014,cut=(LEV(.05),lambda q:0*q));[s.spike(tb.pos(np.array([tb.elbow+.045+.045*j]),np.array([90*D]),np.array([.050]))[0],[g,.65,0],s.bone(np.zeros((1,3)),**{S+'ForeArm':1.}),bn,.0095,.050-.006*j,7) for j in range(3)];cizme(s,S,kk,gd,lg.knee+.02);s.greave(S,pu,gd,off=.014,ridge=.014,top=.02,cut=(LEV(.06),lambda q:0*q));s.knee(S,bn,gd,.016,.054);s.sabaton(S,pu,gd,.008,5,80,.0028)
def nin12(s):
    """Karanlık Hükümdar: kırık kara çelik, bıçak omuzlar, zümrüt çatlaklar, lime lime pelerin."""
    ce=Mt('23282c',.20,.95,'scroll',True,None,.05,'4ae0a8');kn=Mt('7d8a90',.18,.8,None,False);ka=Cl('12181a','wave','24403a',.07,.82,.10);ky=Cl('0e1314','brocade','1e3a34',.06,.72);gm=M.gem('3affb0',1.2);bl=Mt('9aa8ac',.14,.7,'ridge',False,'2a3236',.03);y,a,top=s.anc();ten(s,ky,None,ky,'0c1011');tayt(s,tul('0a0f10','baklava',.55,par='1d7a5c'),dantel('0a0f10'),kn,.160,ky);s.etek(ka,kn,.190,.070,26)
    s.corset(y+.07,top-.050,ce,kn,.014,.040,low=.07,back=.03,bust=.012)
    for g in (-1,1):
        for j in range(3):s.torso_plate(y+.05+.045*j,y+.115+.045*j,g*12*D,g*78*D,.021+.003*j,ce,kn,9,18,None,.0034,'tblr',(lambda q,g=g:.045*q*g,lambda q,g=g:.045*q*g))
    p=frontpt(s,top-.135,0,.042);gemset(s,p,gm,.0190,kn);[s.fin(p+[0,.0,-.004],[np.cos(h*D),np.sin(h*D),.05],[0,0,1],.066,.0095,s.wt([p[1]]),bl,None,.002,n=8,ridge=.004) for h in (35,145,-90,-35,-145,90)];s.belt(y+.030,.034,.020,ky,kn,kn,gm,.022);rg=np.random.default_rng(12)
    for c in (-70,70,-120,120):s.skirt(y+.03,y-.10,(c-22)*D,(c+22)*D,.05,ce,kn,13,13,off=.024,leg=.50,er=.0040,cut=lambda q:-.10*np.clip(1-np.abs(q),0,1)**1.3)
    for i,h in enumerate(np.linspace(118,242,9)):cape2(s,s.hm-.055,y-.34-rg.uniform(0,.26),h,9.5,.030+.004*(i%2),.16,ka,None,24,6,cut=lambda q:-.09*(1-np.abs(q)),wave=.016)
    seritler(s,[(0,10,.24,ka,kn)],y+.02,.022,leg=.42);s.neck(ce,kn)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.cap(S,ce,kn,50,1.35,er=.0048)
        for j,(l,u,z) in enumerate(((.215,1.05,-.25),(.180,.55,-.10),(.140,.10,.08),(.150,1.30,.20))):s.fin(A_+[g*(.036+.012*j),.066-.012*j,z*.10],[g*1.0,u,z],[g*-.2,.4,1],l,.027-.002*j,SH(s,S,.25),bl,kn,.0028,n=14,curl=.0,hook=.030,ridge=.007,pw=.55,peak=.25)
        s.bracer(S,ce,kn,off=.012,ridge=.014,flare=.018,cut=(LEV(.06),lambda q:0*q));[s.fin(tb.pos(np.array([tb.elbow+.06+.05*j]),np.array([90*D]),np.array([.046]))[0],[g*.8,.9,0],[0,0,1],.080-.014*j,.0125,s.bone(np.zeros((1,3)),**{S+'ForeArm':1.}),bl,None,.002,n=8,ridge=.004) for j in range(3)];cizme(s,S,ky,kn,lg.knee-.03);s.greave(S,ce,kn,off=.014,ridge=.018,top=.02,cut=(LEV(.08),lambda q:0*q));s.knee(S,ce,kn,.016,.056);s.sabaton(S,ce,kn,.008,5,80,.0028)
def nin13(s):
    """EBEDİ GECE ZIRHI: altın damarlı kara gövde, sırtta altı orak kanat, mor yıldız çekirdek."""
    ka=Mt('17151f',.16,.95,'scroll',True,None,.045,'f0c868');gd=Mt('f0c868',.12,.5,'scroll',False,None,.035,'6a4414');ky=Cl('100e18','scroll','8a6a34',.08,.50,.0,.022);mr=Cl('2e1a52','scroll','f0c868',.09,.52,.0,.030);gm=M.gem('b05aff',1.3);bl=Mt('5a5478',.14,.8,'runes',False,'d8a8ff',.03);y,a,top=s.anc();ten(s,None,None,ky,'0e0c14');tayt(s,tul('0e0c14','dal',.55,par='c89a48'),dantel('0e0c14'),gd,.165,gd);s.etek(mr,gd,.185,.075,30);s.etek(ky,None,.215,.075,30,off=.006)
    s.corset(y+.03,top-.042,ka,gd,.013,.055,low=.05,back=.05,bust=.013);[s.torso_plate(y+.06,top-.085,g*10*D,g*66*D,.020,ka,gd,18,18,None,.0036,'tblr',(lambda q,g=g:.060*q*g,lambda q,g=g:.050*q*g)) for g in (-1,1)];p=frontpt(s,top-.112,0,.040);gemset(s,p,gm,.0200,gd);k=len(s.parts);[s.fin(p+[0,0,-.003],[np.cos(h*D),np.sin(h*D),.06],[0,0,1],l,.0085,s.wt([p[1]]),gd,None,.002,n=8,ridge=.004) for h,l in zip(range(0,360,45),(.058,.034)*4)];s.join(k);p=frontpt(s,y+.085,0,.030);gemset(s,p,gm,.0105,gd);s.hipbelt(gd,gd,gm,.044,.022)
    seritler(s,[(-150,18,.66,mr,gd),(150,18,.66,mr,gd),(180,18,.74,ky,gd)],y+.02,.020,leg=.42,n=28,uc=.08,flare=.05)
    for c,l in ((-50,.09),(50,.09),(-94,.13),(94,.13)):s.skirt(y+.03,y-l,(c-22)*D,(c+22)*D,.045,ka,gd,13,12,off=.024,leg=.60,er=.0042,cut=LEV(.085));q=frontpt(s,y-l*.45,c,.060);s.stud(q,[np.sin(c*D),.1,np.cos(c*D)],s.bone(q[None],Hips=.5,**{('LeftUpLeg' if c>0 else 'RightUpLeg'):.5}),gm,.0095,.9,10)
    C=bpos(s,-.105,.082);W2=s.bone(C[None],Spine2=1.);s.disc(C,[0,0,-1],.052,ka,gd,W2,.30,.0050);s.stud(C-[0,0,.018],[0,0,-1],W2,gm,.026,.9,14)
    for g in (-1,1):
        for h,l,w,z in ((56,.52,.040,-.42),(26,.46,.036,-.46),(-8,.36,.032,-.42)):d=np.array([g*np.cos(h*D),np.sin(h*D),z]);s.fin(C+unit(d)*.045,d,[0,.2,-1],l,w,W2,bl,gd,.0036,n=20,hook=.085*g,ridge=.010,pw=.50,peak=.35);q=C+unit(d)*(.10);s.stud(q-[0,0,.010],[0,0,-1],W2,gm,.0100,.9,10)
    s.neck(ka,gd)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];P,W,o=s.pad(S,.086,.100,.036,ka,gd,tip=.055,droop=.032,er=.0050,inn=-.024,y0=.056);s.lames(S,2,(ka,ka),gd,t0=.06,t1=.14,off=.018);c=P[6,12];s.stud(c+o[6,12]*.004,o[6,12],W[6,12][None],gm,.0170,.9,12);s.ringp(c+o[6,12]*.002,o[6,12],.0225,gd,W[6,12],.0044)
        for j in range(3):s.fin(P[2+3*j,12]+o[2+3*j,12]*.002,[g*.55,1.,-.30+.25*j],[g*.6,.1,.6],.105-.018*j,.0150,W[2+3*j,12],gd,None,.002,n=10,hook=.012,ridge=.005)
        s.wrap(S,'arm',tb.elbow*.74,tb.elbow*.74+.020,gd,None,.006);eldiven(s,S,ky,gd,tb.elbow*.80);s.bracer(S,ka,gd,off=.012,ridge=.014,flare=.018,cut=(LEV(.06),lambda q:0*q));q=tb.pos(np.array([tb.elbow+.09]),np.array([90*D]),np.array([.058]))[0];s.stud(q,[g,.3,0],s.bone(q[None],**{S+'ForeArm':1.}),gm,.0105,.9,10);cizme(s,S,ky,gd,lg.knee-.05);s.greave(S,ka,gd,off=.014,ridge=.016,top=.03,cut=(LEV(.07),lambda q:0*q));s.knee(S,ka,gd,.016,.056);s.sabaton(S,ka,gd,.008,5,80,.0028)
if __name__=='__main__':
    body=Body(f'{SRC}/b_ninja.json','spi')
    for t in range(14):
        k='nin'+str(t)
        if ONLY and k not in ONLY or k not in globals():continue
        try:s=KN('spi',body,1.482);globals()[k](s);maps=B.bake(s.parts,2048,t);print(k,len(s.parts),write(f'{O}/nin_armor_t{t}.glb',s.parts,maps,f'KDArmor_nin_{t}',f'{SRC}/nin_armor_lv01.glb'),flush=True)
        except Exception:import traceback;print(k,'HATA',traceback.format_exc()[-900:],flush=True)
