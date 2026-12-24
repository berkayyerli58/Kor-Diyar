"""Ninja silahları: çift hançer (h0..h13) ve yay (y0..y13). python3 silah_nin.py ÇIKTI [h0 y3 ...]
Kabza merkezi y=0; hançer ağzı +y. Yay kolları +-y, ok -x yönüne uçar, uçlar +x tarafındadır."""
from silah3 import *
D=np.pi/180
def _g(s,w,r=.0135,a=-.052,b=.052): s.lathe([(r*.94,a),(r*1.06,0),(r*.94,b)],w,16,sx=1.14,sz=.88)
def _uc(k,a=.24,p=.62): return np.clip((1-k)/a,0,1)**p
def _agiz(s,y0,y1,w,t,cx,paint,uc=.24,fuller=0,tek=False,n=34,col=17,p=.62):
    y=np.linspace(y0,y1,n);k=(y-y0)/(y1-y0);w=np.asarray(w(k) if callable(w) else w*np.ones(n));c=cx(k) if callable(cx) else 0*k;tp=_uc(k,uc,p);s.blade(y,w*tp+.0003,t*(1-.35*k)*np.maximum(tp,.10),c,paint,fuller,.3,col,tek);return y,k,w*tp,c
KK=1.70  # kol kalınlığı
def _kol(s,g,P,r0,paint,flat=.62,n=46,sides=13):
    r=lambda u:r0(u)*(1+(KK-1)*np.clip((u-.0)/.10,0,1))
    """Yay kolu: P denetim noktaları (x,y), r kalınlık (t->r)."""
    from scipy.interpolate import PchipInterpolator as I
    P=np.array(P,float);t=np.linspace(0,1,len(P));u=np.linspace(0,1,n);x,y=I(t,P[:,0])(u),I(t,P[:,1])(u);L=np.stack([x,g*y,0*u],1);T=unit(np.gradient(L,axis=0));o=np.stack([T[:,1],-T[:,0],0*u],1);b=np.array([0,0,1.]);a=np.linspace(0,2*np.pi,sides+1);rr=r(u)[:,None,None]
    Q=L[:,None]+(np.cos(a)[None,:,None]*o[:,None]*flat+np.sin(a)[None,:,None]*b)*rr;l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];s.grid(Q,np.stack(np.broadcast_arrays(a[None]*r(u).max(),l[:,None]),-1),s.A(n*(sides+1)),paint,out=Q-L[:,None],closed=True);return L,T,o
def _kabza(s,w,r=.0150,a=-.060,b=.060): s.lathe([(r*.92,a),(r*1.08,0),(r*.92,b)],w,16,sx=1.10,sz=.86)
def _sar(s,L,i,paint,r,n=3,pitch=.006,flat=.62):
    """Kol üstünde ip sargı halkaları."""
    for q in range(n):
        j=min(len(L)-2,i+q);c=L[j]+(L[j+1]-L[j])*0;T=unit(L[j+1]-L[j]);o=np.array([T[1],-T[0],0]);h=np.linspace(0,2*np.pi,18)[:-1];s.tube(c+np.cos(h)[:,None]*o*r*flat*1.10+np.sin(h)[:,None]*np.array([0,0,1.])*r*1.10,.0022,paint,6,True)
def ahsap(a,b):
    """Damarlı ahşap: koyu-açık yıllık halkalar kol boyunca akar."""
    A_,B_=C(a),C(b)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.02,c.rng,3);d=.5+.5*np.sin(c.u*900+n*9+np.sin(c.v*30)*1.2);g=noise(c.h,c.w,2,c.rng);col=mixc(flat(c.h,c.w,A_),B_,d*.75)*(.78+.36*n+.16*(g-.5))[...,None];return col,.62-.14*d,0*n,d*.35
    return f
_S=lambda s,p,g,pt,r,h=.8:s.stud([p[0],p[1],g*p[2]],[0,0,g],s.A(1),pt,r,h,12)
def _mil(s,pts,ed,r=.0095,uc=.0022):
    """Kıvrık siperlik kolu, iki yana."""
    for g in (-1,1):
        t=np.linspace(0,1,14);q=np.array(pts,float);u=np.linspace(0,1,len(q));s.tube(np.stack([g*np.interp(t,u,q[:,0]),np.interp(t,u,q[:,1]),0*t],1),r*(1-t)**.55+uc,ed,8,flat=.75)
def _tepe(s,ed,tas=None,y=-.052,r=.0175):
    s.lathe([(0,y-.030),(r*.72,y-.025),(r,y-.013),(r*.80,y),(0,y+.003)],ed,14,sz=.85)
    if tas is not None:s.gemc((0,y-.034,0),.0095,tas,1.5,8)
def _bilezik(s,ed,ys=(.050,-.050),r=.0175):
    for y in ys:s.lathe([(r*.86,y-.005),(r*1.05,y),(r*.86,y+.005)],ed,16,sx=1.12,sz=.90)
def _yay(s,P,r,paint,flat=.62,n=46,sap=None,kr=.0162):
    o=[_kol(s,g,P,r,paint,flat,n) for g in (-1,1)]
    if sap is not None:_kabza(s,sap,kr)
    return o
def _nokta(o,q):j=int(q*(len(o[0])-1));return o[0][j],o[1][j],o[2][j]
def _halka(s,o,q,ed,r,h=.010,k=1.12):
    r=r*(1+(KK-1)*min(1,q/.10));h=h*1.25
    c,T,n=_nokta(o,q);a=np.linspace(0,2*np.pi,17);L=[]
    P=np.stack([c+T*v+(np.cos(a)[:,None]*n*.72+np.sin(a)[:,None]*np.array([0,0,1.]))*r*w for v,w in ((-h,.96),(-h*.6,k),(h*.6,k),(h,.96))]);s.grid(P,np.stack(np.broadcast_arrays(a[None]*r,np.arange(4)[:,None]*h),-1),s.A(68),ed,out=P-c,closed=True)

# ================= kalıplar =================
from scipy.interpolate import PchipInterpolator as _I
Z_=np.array([0,0,1.])
def egri(P,n=48):
    P=np.array(P,float);t=np.linspace(0,1,len(P));u=np.linspace(0,1,n);return np.stack([_I(t,P[:,0])(u),_I(t,P[:,1])(u),0*u],1)
def _w(w,u): return np.asarray(w(u) if callable(w) else np.interp(u,np.linspace(0,1,len(w)),w) if np.ndim(w) else w*np.ones_like(u),float)
def serit(s,P,a,b,th,paint,edge=None,er=.0032,n=48,cols=13,yon=None,prof='mercek',zc=0.,damar=None,dr=.003,smooth=True):
    """Eğri boyunca geniş, kalın gövde. a: ön/dış yan genişliği, b: arka/iç yan genişliği; prof 'agiz' keskin kenar verir."""
    L=egri(P,n) if smooth else np.stack([np.interp(np.linspace(0,1,n),np.linspace(0,1,len(P)),np.array(P,float)[:,k]) for k in (0,1)]+[np.zeros(n)],1)
    u=np.linspace(0,1,n);T=unit(np.gradient(L,axis=0));g=yon if yon is not None else (1 if L[-1,1]>=L[0,1] else -1);N=np.stack([-T[:,1],T[:,0],0*u],1)*g;A_,B_=_w(a,u)+.0004,_w(b,u)+.0004;v=np.linspace(-1,1,cols)[None]
    X=L[:,None]+N[:,None]*(np.where(v<0,-v*A_[:,None],-v*B_[:,None]))[...,None];h=_w(th,u)[:,None]*(np.sqrt(np.clip(1-v**4,0,1)) if prof=='levha' else np.sqrt(np.clip(1-v**2,0,1)) if prof=='mercek' else np.where(np.abs(v)>.60,(1-np.abs(v))/.40*.62,.62+.38*(1-(np.abs(v)/.60)**2)))
    l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];W_=np.where(v<0,v*A_[:,None],v*B_[:,None]);U=np.stack([W_-W_.min(),(l.max()-l)[:,None]*np.ones((1,cols))],-1)
    for q in (1,-1):s.grid(X+Z_*(zc+q*h)[...,None],U,s.A(n*cols),paint,out=np.tile([0,0,float(q)],(n,cols,1)))
    if edge is not None:
        for K in (X[:,0],X[:,-1]):s.tube(K+Z_*zc,er*np.clip(np.linspace(1.15,.55,n),.3,2),edge,7)
    if damar is not None:
        for q in (1,-1):s.tube(L[2:-3]+Z_*(zc+q*(_w(th,u)[2:-3]*.96))[:,None],dr*np.linspace(1,.4,n-5),damar,7)
    return L,T,N,X
def cerceve(s,D,I_,th,paint,edge=None,er=.003,n=72):
    """Ortası delik levha: dış ve iç çizgi (kapalı)."""
    def orn(P):
        P=np.array(P,float);P=np.r_[P,P[:1]];l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,l[-1],n+1);return np.stack([np.interp(t,l,P[:,k]) for k in (0,1)],1)
    a=orn(D);c=np.mean(I_,0);b=orn(I_);an=lambda q:np.unwrap(np.arctan2(q[:,1]-c[1],q[:,0]-c[0]));aa,ab=an(a[:-1]),an(b[:-1]);sg=1 if aa[-1]>aa[0] else -1;ic=[]
    ob=np.argsort((ab*sg)%(2*np.pi));Q=((ab*sg)%(2*np.pi))[ob];R_=np.linalg.norm(b[:-1]-c,axis=1)[ob]
    for t in (aa*sg)%(2*np.pi):r=np.interp(t,np.r_[Q[-1]-2*np.pi,Q,Q[0]+2*np.pi],np.r_[R_[-1],R_,R_[0]]);ic.append(c+r*np.array([np.cos(t),sg*np.sin(t)]))
    ic=np.array(ic+[ic[0]]);k=np.array([0,.12,.45,.72,.90,1.])[:,None,None];h=np.array([.45,.9,1,.80,.40,.04])[:,None]*th;G=ic[None]*(1-k)+a[None]*k;lo=a.min(0);UV=np.stack([G[...,0]-lo[0],np.ptp(a[:,1])-(G[...,1]-lo[1])],-1)
    for q in (1,-1):s.grid(np.concatenate([G,(q*h*np.ones((1,n+1)))[...,None]],-1),UV,s.A(6*(n+1)),paint,out=np.tile([0,0,float(q)],(6,n+1,1)),closed=True)
    if edge is not None:
        s.tube(np.c_[ic[:-1],np.zeros(n)],er*1.25,edge,7,True);s.tube(np.c_[a[:-1],np.zeros(n)],er,edge,6,True)
def tuy(s,c,d,l,w,paint,z=0.,egim=.0,th=.0034,damar=None):
    c=np.asarray(c,float);d=unit(np.asarray(d,float));n=np.array([-d[1],d[0],0]);P=np.stack([c+d*l*t+n*egim*l*t**2 for t in np.linspace(0,1,5)])[:,:2];serit(s,P,lambda u:w*np.sin(np.pi*np.clip(u*.86+.12,0,1))**.7,lambda u:w*.8*np.sin(np.pi*np.clip(u*.86+.12,0,1))**.7,th,paint,None,n=14,cols=7,yon=1,zc=z,damar=damar,dr=.0016)
def kanat(s,o,q0,q1,N_,l0,l1,w,paint,a0,a1,g,z=0.,egim=.0,damar=None,yan=-1,kay=.006):
    """Kol üstünde yelpaze: açı a0->a1 (derece, 0 = ok yönü, 90 = kol ucu)."""
    for i in range(N_):
        k=i/(N_-1);j=int((q0+(q1-q0)*k)*(len(o[0])-1));a=(a0+(a1-a0)*k)*D;tuy(s,o[0][j]+np.array([yan*kay,0,0]),[yan*np.cos(a),g*np.sin(a),0],l0+(l1-l0)*k,w*(1.05-.25*k),paint,z*(1 if i%2 else -1)*.6,egim*g*(-yan),damar=damar)
def ejderbas(s,c,d,r,pul,boy,gz,dis,up=None):
    """Ağzı açık ejder başı; d: bakış yönü (XY düzleminde)."""
    c=np.asarray(c,float);d=unit(np.asarray(d,float));u=np.asarray(up,float) if up is not None else np.array([-d[1],d[0],0]);u=unit(u-d*(u@d));P=lambda a,b:tuple((c+d*a*r+u*b*r)[:2])
    serit(s,[P(-1.6,.2),P(-.4,.42),P(1.0,.55),P(2.2,.62),P(3.1,.30)],lambda t:r*(.75-.30*t-.35*t**4),lambda t:r*(.62-.30*t-.2*t**4),lambda t:r*(1.0-.62*t),pul,boy,r*.10,24,11,yon=1)
    serit(s,[P(-.8,-.55),P(.5,-.95),P(1.6,-1.22),P(2.5,-1.02)],lambda t:r*.30*(1-t*.6),lambda t:r*.34*(1-t*.6),lambda t:r*(.62-.40*t),pul,None,n=18,cols=9,yon=1)
    for q in (1,-1):
        z=Z_*q;s.stud(c+d*r*.95+u*r*.62+z*r*.62,z+u*.3,s.A(1),gz,r*.24,.9,9);s.spike(c-d*r*.5+u*r*.7+z*r*.45,-d*1.3+u*.75+z*.35,s.A(1),boy,r*.32,r*3.2,8,bend=u*r*.9);s.spike(c-d*r*.9+u*r*.0+z*r*.5,-d*1.2-u*.1+z*.5,s.A(1),boy,r*.22,r*1.7,7);s.spike(c-d*r*.6-u*r*.5+z*r*.4,-d-u*.7+z*.4,s.A(1),boy,r*.17,r*1.2,7)
        for k in range(4):s.spike(c+d*r*(1.25+.45*k)+u*r*(.16-.02*k)+z*r*(.42-.09*k),-u+d*.12,s.A(1),dis,r*.10,r*(.55 if k==3 else .36),5);s.spike(c+d*r*(1.1+.40*k)-u*r*(.92+.05*k)+z*r*(.36-.07*k),u,s.A(1),dis,r*.09,r*.32,5)
        s.stud(c+d*r*2.75+u*r*.62+z*r*.22,z+u,s.A(1),boy,r*.13,.8,7)
UC={}
# ================= hançerler =================
def h0(s):
    """Çırak Hançeri: geniş yaprak ağız, kaba deri kabza."""
    st=m('8a9097',.40,.8,None,False);serit(s,[(0,.066),(0,.18),(0,.30),(0,.39)],[.020,.026,.031,.026,.0],[.020,.026,.031,.026,.0],[.0062,.0060,.0050,.0010],steel('aab2ba','e8edf1',0,None,True,False,'5f666d'),None,prof='agiz',cols=17);_g(s,wrap('4a3020','8a6a45',.015));s.lathe([(0,.048),(.026,.052),(.030,.061),(.024,.070),(0,.074)],st,16,sz=.55);_tepe(s,st)
def h1(s):
    """Demir Hançer: köşesi kırık ağır satır, perçinli sırt."""
    st,bz=m('767e86',.40,.9,None,False),m('8d6a3c',.36,.8,None,False);s.flat([(-.020,.066),(-.026,.12),(-.027,.36),(.006,.405),(.046,.350),(.052,.22),(.046,.115),(.022,.066)],.0072,steel('a2aab2','eef2f5',0,None,True,False,'4c5258'),None,inset=.72);serit(s,[(-.020,.070),(-.0255,.2),(-.026,.355)],.0060,.0060,.0098,st,None,n=16,cols=9,prof='levha')
    for y in (.10,.17,.24,.31):[_S(s,(-.0235,y,.0092),g,bz,.0058,.7) for g in (1,-1)]
    _g(s,wrap('2f2a26','a08a68',.014));_bilezik(s,bz);s.lathe([(0,.046),(.027,.052),(.030,.062),(0,.072)],st,8,sz=.62);s.tube(arc((0,-.080),.019,0,2*np.pi,22)[:-1],.0050,st,8,True)
def h2(s):
    """Gümüş Pençe: şahin pençesi gibi öne kıvrılan ağız, parmak halkası."""
    sv,dk,cr=m('d2dae1',.18,.6,'scroll',False,None,.03,'5f7486'),m('4a5662',.30,.8,None,False),crystal('7fc8ff','ffffff');serit(s,[(0,.070),(-.030,.16),(-.020,.26),(.050,.345),(.140,.345)],[.026,.036,.036,.026,.0],[.018,.022,.022,.016,.0],[.0070,.0074,.0062,.0010],steel('bcc7d0','ffffff',0,None,True,False,'7f8d99'),sv,.0026,prof='agiz',cols=17)
    for i,(x,y) in enumerate(((-.044,.13),(-.066,.20),(-.056,.275))):s.flat([(x+.012,y-.026),(x-.040,y+.026),(x+.016,y+.018)],.0050,sv,None,inset=.5)
    serit(s,[(.016,.075),(.050,.110),(.052,.165),(.030,.205)],[.010,.012,.008,.0],[.006,.007,.005,.0],[.0060,.0050,.0010],sv,None,n=20,cols=9);_g(s,wrap('22303c','b4c4d0',.014));_bilezik(s,sv);[_S(s,(.0,.076,.0150),g,cr,.0095) for g in (1,-1)];s.lathe([(0,.048),(.026,.056),(.030,.070),(0,.086)],dk,16,sz=.6);s.tube(arc((0,-.084),.024,0,2*np.pi,26)[:-1],.0056,sv,8,True)
def h3(s):
    """Gece Bıçağı: ortası oyuk, basamaklı kara satır; mor damar."""
    bk,vi,ed=m('2a2438',.26,.9,'scroll',False,None,.035,'8f6ae0'),crystal('9a5cff','f6eeff'),m('b9a4e0',.20,.6,None,False)
    cerceve(s,[(-.030,.078),(-.040,.13),(-.030,.15),(-.046,.215),(-.036,.235),(-.050,.32),(-.020,.42),(.030,.445),(.064,.385),(.046,.33),(.066,.27),(.048,.225),(.062,.165),(.044,.12),(.030,.078)],[(-.010,.150),(-.020,.20),(-.018,.27),(.004,.320),(.026,.285),(.022,.21),(.012,.150)],.0088,bk,ed,.0024)
    t=np.linspace(0,1,24);s.tube(np.stack([.002+.006*np.sin(t*12),.158+.150*t,0*t],1),.0046*(1-abs(2*t-1)**3*.7),vi,8);_g(s,wrap('17131f','7f60c4',.013));_bilezik(s,ed);serit(s,[(-.052,.052),(-.026,.070),(0,.074),(.026,.070),(.052,.052)],[.003,.012,.014,.012,.003],[.002,.008,.012,.008,.002],[.004,.011,.013,.011,.004],bk,None,n=24,cols=9,yon=1);[_S(s,(0,.072,.0135),g,vi,.0085) for g in (1,-1)];_tepe(s,bk,vi)
def h4(s):
    """Zehirli Diş: sırtı dikenli yılan; başı siperlik, gövdesi topuz."""
    pu,sv,gz,bn=B.scales('1f5a38','9ac45c',.011),m('b8c4b8',.22,.7,None,False),crystal('8cff4a','f8ffe0'),m('e8dfc8',.3,.3,None,False);L,T,N,X=serit(s,[(0,.095),(-.028,.17),(-.022,.27),(.030,.36),(.110,.43)],[.030,.044,.040,.024,.0],[.018,.022,.020,.014,.0],[.0085,.0085,.0070,.0010],steel('9dbba4','f4fff0',0,'9dff6a',False,True,'24402e'),sv,.0024,prof='agiz',cols=17)
    for i in range(7):j=6+i*5;c=X[j,0];s.flat([tuple((c-T[j]*.013-N[j]*.008)[:2]),tuple((c+N[j]*(.034-.0030*i)+T[j]*.016)[:2]),tuple((c+T[j]*.013-N[j]*.008)[:2])],.0052,sv,None,inset=.5)
    ejderbas(s,(-.004,.070,0),(.92,.40,0),.0185,pu,bn,gz,bn);t=np.linspace(0,1,60);s.snake(np.stack([.0185*np.cos(t*15),-.056+.104*t,.0165*np.sin(t*15)],1)[::-1],.0066,pu,gz);_g(s,B.leather('14261a',False,.7));t=np.linspace(0,1,24);s.tube(np.stack([.030*np.sin(t*3.2),-.056-.050*t,0*t],1),.0085*(1-t)**.6+.0008,pu,9)
def h5(s):
    """Kara Yaprak: kat kat açılan kara yaprak demeti, gümüş damarlı (özgün tasarım)."""
    lf,sv,cr=m('1f2227',.22,.95,'ridge',False,'08090a',.02),m('c4ced6',.18,.55,None,False),crystal('e8f2fa','ffffff')
    for z,L_ in ((0,[(0,1.0,.355,.034)]),(.006,[(-24,.86,.27,.030),(24,.86,.27,.030)]),(.011,[(-52,.6,.18,.026),(52,.6,.18,.026)])):
        for a,_,l,w in L_:
            for q in ((1,-1) if z else (0,)):c=np.array([0,.082,0]);d=np.array([np.sin(a*D),np.cos(a*D),0]);tuy(s,c,d,l,w,lf,z*q,-.12*np.sign(a),.0055,sv)
    _g(s,wrap('101114','8a96a0',.013));_bilezik(s,sv);s.lathe([(0,.048),(.028,.058),(.033,.074),(.022,.094),(0,.104)],lf,12,sz=.72);[_S(s,(0,.076,.0235),g,cr,.0095) for g in (1,-1)]
    for g in (-1,1):t=np.linspace(0,1,16);s.tube(np.stack([g*(.014+.030*np.sin(t*2.4)),-.052-.040*t,0*t],1),.0052*(1-t)**.5+.0006,sv,7)
def h6(s):
    """Hayalet Pençesi: el üstünden çıkan üç uzun pençe, kemik tarak siperlik."""
    pl,cr,bn=m('b6c4e6',.18,.6,'scroll',False,None,.03,'4e62a6'),crystal('8fb4ff','ffffff'),m('dfe4ee',.34,.4,None,False)
    for x,l,k in ((-.044,.29,-.7),(0,.37,.25),(.044,.33,1.2)):serit(s,[(x,.080),(x*1.35,.080+l*.4),(x*1.30+.012*k,.080+l*.75),(x*1.0+.060*k,.080+l)],[.0145,.0165,.0125,.0],[.0145,.0165,.0125,.0],[.0085,.0080,.0055,.0010],cr if x==0 else steel('c8d6f2','ffffff',0,None,False,False),pl if x else None,.0018,prof='agiz',n=36,cols=13)
    serit(s,[(-.082,.050),(-.050,.082),(0,.092),(.050,.082),(.082,.050)],[.004,.018,.022,.018,.004],[.003,.014,.018,.014,.003],[.004,.013,.016,.013,.004],pl,bn,.0024,28,11,yon=1);[_S(s,(x,.090,.0150 if x==0 else .0125),g,cr,.0085 if x==0 else .006) for g in (1,-1) for x in (-.044,0,.044)];_g(s,wrap('232c46','b8c8ee',.013));_bilezik(s,pl);_tepe(s,pl,cr)
def h7(s):
    """Kanlı Hilal: kabzayı saran iki uçlu hilal ağız."""
    rd,gd,rb=m('7a1a1e',.24,.8,'scroll',False,None,.03,'e0ac50'),m('dcae52',.18,.6,None,False),crystal('ff2a34','ffe8e0');t=np.linspace(-1.05,1.30,11);P=np.stack([-.040+.0*t+.165*np.cos(t*1.12)-.165+.105*0,.115+.200*np.sin(t*1.05)],1);P[:,0]=-P[:,0]-.110
    L,T,N,X=serit(s,P,lambda u:.050*np.sin(np.pi*np.clip(u,.0,1))**.75,lambda u:.018*np.sin(np.pi*np.clip(u,.0,1))**.75,lambda u:.0085*np.sin(np.pi*np.clip(u*.94+.03,0,1))**.5,steel('c4b0ae','fff6f2',0,'ff4a40',True,True,'5a1a1c'),gd,.0026,54,17,prof='agiz')
    for y in (.062,.150):serit(s,[(.0,y),(-.034,y+.004),(-.066,y+.006)],.0085,.0085,[.0100,.0085,.0070],rd,gd,.0020,14,9,yon=1)
    serit(s,[(0,.062),(0,.10),(0,.150)],[.0135,.009,.0135],[.0135,.009,.0135],[.012,.009,.012],rd,gd,.0020,16,9);[_S(s,(0,.106,.0095),g,rb,.0115) for g in (1,-1)];serit(s,[(.004,.150),(.020,.20),(.062,.225)],[.013,.012,.0],[.008,.007,.0],[.009,.006,.001],gd,None,n=18,cols=9);_g(s,wrap('38100f','e0ac50',.013));_bilezik(s,gd);_tepe(s,gd,rb)
def h8(s):
    """Kuzey Hançeri: kısa saplı, sakallı balta ağzı; kürk ve kemik."""
    st,bn,wd=m('76858f',.28,.9,'runes',False,'1c262e',.03),m('dccfb2',.40,.4,'ridge',False,'9a8660',.04),B.leather('4a3626',False,.8);s.lathe([(.0145,.05),(.0165,.12),(.0185,.24),(.0155,.33),(0,.345)],wd,12,sx=1.15,sz=.90);[s.lathe([(.017,y-.012),(.0225,y),(.017,y+.012)],st,12,sx=1.15) for y in (.105,.315)]
    s.flat([(-.012,.300),(-.060,.330),(-.120,.375),(-.142,.300),(-.146,.215),(-.128,.130),(-.098,.085),(-.090,.150),(-.062,.185),(-.012,.190)],.0125,steel('97a6b2','f6fbff',0,'9adcff',True,False,'4a5a66'),None,inset=.70);s.flat([(-.018,.285),(-.070,.300),(-.100,.270),(-.098,.215),(-.066,.205),(-.018,.205)],.0165,st,m('a88c58',.3,.7,None,False),.0026,inset=.80)
    s.spike([.012,.245,0],[1,.25,0],s.A(1),bn,.0165,.085,9,bend=np.array([0,-.030,0]));s.spike([0,.340,0],[.1,1,0],s.A(1),bn,.0120,.075,9);[_S(s,(-.004,.245,.0190),g,m('a88c58',.3,.7,None,False),.0120,.6) for g in (1,-1)];_g(s,B.leather('33261c',True,.8));_bilezik(s,st);fu=B.feather('cfc8ba','ffffff')
    for i in range(14):h=i*2*np.pi/14;s.leaf([np.cos(h)*.016,.112,np.sin(h)*.013],[np.cos(h)*.6,-.9,np.sin(h)*.5],[np.cos(h),.3,np.sin(h)],.046+.010*(i%3),.0085,fu,6)
    _tepe(s,st)
def h9(s):
    """Buz Dişi: kök kristalden fışkıran buz kümesi."""
    ic,sv,cr=crystal('86d4fa','ffffff'),m('cfdde8',.18,.6,'scroll',False,None,.035,'5c8cae'),crystal('38b4ff','f0fdff')
    for x,a,l,r in ((0,2,.370,.034),(-.022,-15,.250,.025),(.022,18,.275,.026),(-.034,-36,.150,.020),(.034,40,.165,.020),(-.010,-8,.190,.022),(.012,9,.215,.021)):
        d=np.array([np.sin(a*D),np.cos(a*D),0]);z=(.010 if x in(-.010,.012) else 0);c=np.array([x,.078,z]);h=np.linspace(0,2*np.pi,7);e1=np.array([d[1],-d[0],0]);rr=np.array([.62,.92,1.,.78,.0])[:,None];tt=np.array([0,.18,.42,.76,1.])[:,None];P=c+d*(tt*l)[...,None]+(e1*np.cos(h)[None,:,None]+Z_*np.sin(h)[None,:,None]*.62)*(rr*r)[...,None];s.grid(P,np.stack(np.broadcast_arrays(h[None]*r,tt*l),-1),s.A(35),ic,out=P-(c+d*(tt*l)[...,None]),closed=True)
    s.lathe([(0,.046),(.032,.056),(.044,.076),(.030,.098),(0,.108)],sv,6,sz=.74);[_S(s,(0,.076,.0300),g,cr,.0125) for g in (1,-1)]
    for g in (-1,1):serit(s,[(g*.022,.066),(g*.056,.060),(g*.082,.090),(g*.080,.135)],[.012,.011,.008,.0],[.009,.009,.006,.0],[.010,.008,.005,.001],sv,None,n=20,cols=9,yon=1)
    _g(s,wrap('1c3a50','c4e8f8',.013));_bilezik(s,sv);_tepe(s,sv,cr)
def h10(s):
    """Gölge Yırtanı: yarasa kanadı biçimli perdeli ağız."""
    bk,vi,ed=m('241e30',.24,.95,'scroll',False,None,.035,'8f6ae0'),crystal('a24dff','ffffff'),m('a596c8',.20,.6,None,False);pr=B.leather('2c1a40',False,.55)
    s.flat([(-.014,.085),(-.050,.150),(-.128,.170),(-.090,.215),(-.128,.290),(-.070,.300),(-.070,.385),(-.020,.350),(.050,.470),(.040,.340),(.030,.200),(.016,.085)],.0066,pr,ed,.0022,inset=.55)
    for P,w in (([(0,.08),(-.050,.135),(-.128,.170)],.0085),([(0,.09),(-.060,.200),(-.128,.290)],.0090),([(0,.10),(-.030,.250),(-.070,.385)],.0095)):serit(s,P,[w,w*.8,0],[w,w*.8,0],[.0100,.0080,.0010],bk,None,n=24,cols=9)
    serit(s,[(.006,.075),(.012,.20),(.026,.33),(.052,.475)],[.013,.014,.011,0],[.020,.026,.020,0],[.0110,.0100,.0070,.0010],steel('5c5274','f0e8ff',0,'b478ff',False,True,'1d1828'),ed,.0020,40,15,prof='agiz')
    serit(s,[(.012,.070),(.052,.066),(.074,.100),(.066,.150)],[.011,.010,.007,0],[.008,.008,.005,0],[.011,.008,.005,.001],bk,None,n=20,cols=9,yon=1);s.lathe([(0,.044),(.026,.054),(.031,.070),(.022,.090),(0,.098)],bk,16,sz=.74);[_S(s,(0,.072,.0225),g,vi,.0120) for g in (1,-1)];_g(s,wrap('120f18','8a66d8',.012));_bilezik(s,ed);_tepe(s,bk,vi)
def h11(s):
    """Ejderha Pençesi: ejder ağzından çıkan alevli, yırtık kenarlı geniş ağız."""
    pu,gd,rd,bn=B.scales('8a2418','e8a848',.013),m('dcae52',.18,.65,'scroll',False,None,.03,'6a2412'),crystal('ff6420','fff0c0'),m('efe4ca',.32,.35,None,False)
    L,T,N,X=serit(s,[(0,.135),(-.024,.22),(-.010,.32),(.050,.41),(.150,.465)],[.032,.058,.062,.040,.0],[.026,.028,.026,.018,.0],[.0100,.0098,.0080,.0010],steel('c2a896','fff6e8',0,'ff9a4a',True,True,'7c2214'),gd,.0030,54,17,prof='agiz',damar=rd,dr=.0040)
    for i in range(5):j=9+i*8;c=X[j,0];s.flat([tuple((c-T[j]*.016-N[j]*.010)[:2]),tuple((c+N[j]*.040+T[j]*(.040))[:2]),tuple((c+T[j]*.014-N[j]*.012)[:2])],.0062,gd,None,inset=.5)
    for g in (1,-1):s.tube(np.stack([L[8:44,0]-.022*np.sin(np.linspace(0,9,36)),L[8:44,1],g*.0098*np.ones(36)],1),.0026,gd,6)
    ejderbas(s,(0,.082,0),(0,1,0),.0290,pu,bn,rd,bn,up=(-1,0,0));_g(s,pu);_bilezik(s,gd);_tepe(s,gd,rd);serit(s,[(0,-.080),(.030,-.100),(.056,-.086)],[.010,.008,0],[.008,.006,0],[.009,.006,.001],gd,None,n=16,cols=9,yon=1)
def h12(s):
    """Ölümün İkizleri: kuru kafa ve omurgadan çıkan tırpan ağzı."""
    bn,dk,gr,ed=m('dccfb0',.42,.4,None,False),m('26231f',.28,.9,'scroll',False,None,.035,'b89a5a'),crystal('7dffb0','f4fff8'),m('b8c4bc',.2,.6,None,False)
    for i,y in enumerate(np.linspace(.135,.290,6)):s.lathe([(0,-.012),(.0145,-.009),(.0110,0),(.0145,.009),(0,.012)],bn,10,(-.004*i,y,0),sz=.8);[s.spike([-.004*i,y,0],[g,.45,0],s.A(1),bn,.0048,.030-.002*i,6) for g in (-1,1)]
    serit(s,[(.030,.300),(-.040,.350),(-.130,.330),(-.190,.225),(-.200,.110)],[.018,.034,.036,.024,0],[.014,.018,.018,.012,0],[.0120,.0100,.0080,.0010],steel('94a098','f6fff8',0,'7affb0',True,True,'2a332d'),ed,.0024,54,17,prof='agiz',yon=-1);serit(s,[(.020,.305),(.056,.340),(.066,.400)],[.013,.011,0],[.010,.008,0],[.011,.008,.001],dk,None,n=18,cols=9,yon=1)
    for g in (1,-1):
        s.lathe([(0,-.040),(.018,-.035),(.028,-.014),(.032,.010),(.024,.034),(0,.044)],bn,18,(0,.086,g*.008),sx=1.05,sz=.66)
        for x in (-1,1):s.stud([x*.0122,.094,g*.0285],[x*.2,.1,g],s.A(1),gr,.0070,.7,9);s.spike([x*.0075,.054,g*.0215],[x*.1,-1,g*.1],s.A(1),bn,.0036,.017,5);s.spike([x*.026,.108,0],[x,.9,g*.2],s.A(1),dk,.0085,.055,7,bend=np.array([0,.020,0]))
        s.spike([0,.082,g*.029],[0,1,g*.1],s.A(1),dk,.0030,.010,5)
    _g(s,wrap('1a1716','b89a5a',.012));_bilezik(s,dk);_tepe(s,dk,gr);[s.spike([.012*np.sin(a*D),-.070,0],[np.sin(a*D),-np.cos(a*D),0],s.A(1),bn,.0050,.034,6) for a in (-40,0,40)]
def h13(s):
    """SONSUZ GÖLGE: altın işlemeli kara çekirdek, dört yan kanat ve göğe bakan mızrak ağız."""
    bk,gd,vi,rd=m('1a1626',.18,.95,'scroll',False,None,.030,'ecc264'),m('ecc264',.14,.55,'scroll',False,None,.025,'7a5418'),crystal('a24dff','ffffff'),steel('8a80ae','ffffff',0,'c08aff',True,True,'231d38')
    serit(s,[(0,.150),(0,.25),(0,.36),(0,.500)],[.020,.030,.028,0],[.020,.030,.028,0],[.0110,.0100,.0080,.0010],rd,gd,.0024,48,19,prof='agiz',damar=vi,dr=.0040)
    for g in (-1,1):
        serit(s,[(g*.024,.165),(g*.070,.205),(g*.092,.275),(g*.078,.360)],[.012,.024,.020,0],[.010,.014,.012,0],[.0095,.0085,.0060,.0010],rd,gd,.0020,34,15,prof='agiz',yon=g*1.)
        serit(s,[(g*.022,.105),(g*.074,.096),(g*.118,.130),(g*.136,.200)],[.012,.022,.018,0],[.010,.013,.010,0],[.0095,.0085,.0060,.0010],bk,gd,.0022,34,13,prof='agiz',yon=g*1.)
        serit(s,[(g*.018,.080),(g*.054,.050),(g*.098,.052)],[.008,.012,0],[.007,.009,0],[.009,.007,.001],gd,None,n=20,cols=9,yon=1)
        for y in (.120,.160):s.stud([g*.030,y,.0150],[0,0,1],s.A(1),gd,.0055,.7,8);s.stud([g*.030,y,-.0150],[0,0,-1],s.A(1),gd,.0055,.7,8)
    cerceve(s,[(-.034,.062),(-.044,.110),(-.030,.170),(0,.200),(.030,.170),(.044,.110),(.034,.062)],[(-.017,.098),(-.022,.122),(-.013,.150),(0,.160),(.013,.150),(.022,.122),(.017,.098)],.0165,bk,gd,.0030);s.gemc((0,.128,0),.0185,vi,1.5,10);_g(s,wrap('15121c','ecc264',.012));_bilezik(s,gd);_tepe(s,gd,vi);[serit(s,[(g*.006,-.070),(g*.030,-.090),(g*.028,-.122)],[.008,.007,0],[.006,.005,0],[.008,.005,.001],gd,None,n=16,cols=9,yon=1) for g in (-1,1)]
# ================= yaylar =================
def y0(s):
    """Çırak Yayı: kalın yontma ahşap, deri kabza, ip sargı."""
    ah,ip=ahsap('7a5434','9c7448'),m('b39a70',.8,0,None,False)
    for g in (-1,1):
        P=[(.000,.050),(-.030,.17),(-.004,.33),(.070,.48),(.128,.575),(.116,.650)];L,T,N,X=serit(s,[(x,g*y) for x,y in P],[.018,.024,.021,.016,.012,.006],[.014,.018,.016,.012,.009,.005],[.015,.017,.015,.012,.009,.005],ah,None,n=46,cols=15)
        for j,r in ((8,.0245),(27,.0195)):_sar(s,L,j,ip,r,5,flat=.98)
    _kabza(s,wrap('4a3020','8a6a45',.016),.0168);return .118,.612
def y1(s):
    """Avcı Yayı: iki dallı geyik boynuzu, deri ve kürk göbek."""
    bn,dr,fu,bz=m('d2bd96',.46,.4,'ridge',False,'8a6a44',.05),B.leather('4a2f1e',True,.8),B.feather('a88a66','e8d8bc'),m('8d6a3c',.36,.8,None,False)
    for g in (-1,1):
        L,T,o=_kol(s,g,[(0,.045),(-.070,.13),(-.096,.27),(-.040,.42),(.070,.53),(.134,.66)],lambda u:.0185*(1-.62*u),bn,.90,50,14)
        for q,l,e in ((.24,.120,-1),(.44,.155,-1),(.62,.130,-1),(.52,.075,1),(.80,.085,-1)):j=int(q*49);s.spike(L[j],np.array([e*.80,g*.62,.10*e]),s.A(1),bn,.0165*(1-.35*q),l,9,bend=np.array([0,g*.050,0]))
        for i in range(16):h=i*2*np.pi/16;s.leaf(L[5]+(o[5]*np.cos(h)+Z_*np.sin(h))*.026,o[5]*np.cos(h)*.6+Z_*np.sin(h)*.6+T[5]*.9*(1 if i%2 else -.7),o[5]*np.cos(h)+Z_*np.sin(h),.058+.012*(i%3),.012,fu,6)
    _kabza(s,dr,.0178);[_S(s,(0,y,.017),g,bz,.007) for g in (1,-1) for y in (-.05,.05)];return .124,.640
def y2(s):
    """Gümüş Yay: iki kılıç ağzı, delikli gümüş göbek, mavi mine."""
    sv,bl,ed,cr=steel('c3cdd6','ffffff',0,None,True,False,'2f5f9a'),m('2f62a8',.20,.7,None,False),m('dfe6ec',.14,.5,'scroll',False,None,.028,'5a7088'),crystal('58b0ff','ffffff')
    for g in (-1,1):
        serit(s,[(-.020,g*.085),(-.085,g*.20),(-.080,g*.36),(.010,g*.52),(.135,g*.66)],[.030,.046,.046,.034,0],[.020,.026,.026,.020,0],[.0120,.0115,.0090,.0020],sv,ed,.0034,54,17,prof='agiz',damar=bl,dr=.0050)
        serit(s,[(-.020,g*.075),(-.080,g*.080),(-.130,g*.125),(-.140,g*.200)],[.014,.018,.014,0],[.012,.013,.010,0],[.0120,.0100,.0070,.0010],ed,None,n=26,cols=11,yon=g);serit(s,[(.010,g*.080),(.046,g*.105),(.056,g*.160)],[.010,.010,0],[.008,.008,0],[.011,.008,.001],ed,None,n=20,cols=9,yon=g)
        [_S(s,(-.024,g*.088,.0145),q,cr,.0125) for q in (1,-1)]
    _kabza(s,wrap('1e3352','c8d6e2',.014),.0172);[s.lathe([(.017,y-.012),(.027,y),(.017,y+.012)],ed,16) for y in (-.066,.066)];return .122,.640
def y3(s):
    """Şahin Yayı: iki açık şahin kanadı, ortada şahin başı."""
    br,f1,f2,f3,bk=ahsap('5a3418','8a5426'),B.feather('7a4a26','c88a4a'),B.feather('b0763a','f0cc90'),B.feather('efe2c8','ffffff'),m('e0a83a',.24,.6,None,False)
    for g in (-1,1):
        o=_kol(s,g,[(0,.05),(-.040,.13),(-.030,.28),(.040,.42),(.100,.53),(.126,.62)],lambda u:.0160*(1-.50*u),br,.8,50);kanat(s,o,.12,.98,11,.150,.235,.0300,f1,-22,62,g,.004,.10);kanat(s,o,.10,.86,9,.095,.150,.0265,f2,-14,58,g,.010,.10);kanat(s,o,.08,.70,7,.052,.085,.0225,f3,-6,52,g,.016,.08)
    for q in (1,-1):s.lathe([(0,-.042),(.022,-.036),(.034,-.012),(.034,.014),(.022,.036),(0,.042)],f3,16,(-.034,0,q*.004),sx=1.15,sz=.80);s.stud([-.050,.012,q*.028],[-.3,.1,q],s.A(1),crystal('ffb020','2a1400'),.0080,.8,10)
    s.spike([-.060,-.002,0],[-1,-.15,0],s.A(1),bk,.0190,.060,9,bend=np.array([.012,-.038,0]),flat=.8);_kabza(s,wrap('3a2010','d8a860',.014),.0170);return .112,.600
def y4(s):
    """İblis Boynuzu Yayı: boğumlu iki dev boynuz, kızıl orak ağızlar, ortada iblis maskesi."""
    bn=m('3a2a2c',.30,.7,'ridge',False,'0e0809',.030);uc=m('d8b48a',.30,.35,None,False);rd=steel('b8584a','ffe6d8',0,'ff5a2a',True,True,'5a1210');gd=m('c8923e',.20,.65,'scroll',False,None,.026,'4a1a10');gz=crystal('ff7a1a','fff2b0');mk=m('7a1614',.24,.75,'scroll',False,None,.030,'d89a48');ds=m('efe2c6',.3,.35,None,False)
    for g in (-1,1):
        L,T,o=_kol(s,g,[(0,.045),(-.105,.085),(-.170,.225),(-.120,.400),(.000,.505),(.085,.570),(.128,.680)],lambda u:.0270*(1-.93*u**1.25)*(1+.055*np.sin(u*64)),bn,1.,150,18)
        for q in (.10,.30,.50,.68):j=int(q*149);r=.0459*(1-.93*q**1.25);h=np.linspace(0,2*np.pi,25)[:-1];s.tube(L[j]+(np.cos(h)[:,None]*o[j]+np.sin(h)[:,None]*Z_)*r*1.10,.0062*(1-.5*q),gd,8,True)
        s.spike(L[-6],T[-6],s.A(1),uc,.0100,.075,9,bend=np.array([.018,0,0]))
        serit(s,[(-.150,g*.150),(-.232,g*.170),(-.275,g*.270),(-.240,g*.395)],[.018,.036,.032,0],[.014,.022,.018,0],[.0125,.0110,.0085,.0010],rd,gd,.0028,42,15,prof='agiz',yon=g)
        serit(s,[(-.120,g*.375),(-.172,g*.430),(-.165,g*.540),(-.085,g*.625)],[.014,.028,.024,0],[.011,.017,.014,0],[.0115,.0100,.0075,.0010],rd,gd,.0024,38,15,prof='agiz',yon=g)
        for (x,y),e in (((-.060,.480),(.0,.62)),((-.130,.310),(-.070,.335)),((-.120,.145),(-.066,.185))):s.spike([x,g*y,0],[e[0]-x,g*(e[1]-y),0],s.A(1),bn,.0125,float(np.hypot(e[0]-x,e[1]-y)),8)
    for q in (1,-1):
        s.lathe([(0,-.056),(.020,-.052),(.040,-.026),(.044,.004),(.036,.034),(.018,.052),(0,.056)],mk,20,(-.036,0,q*.006),sx=1.0,sz=.72);z=Z_*q
        for y in (-1,1):
            s.stud(np.array([-.050,y*.019,q*.0335]),[-.25,y*.2,q],s.A(1),gz,.0110,.75,10);s.tube(np.stack([np.linspace(-.062,-.026,10),y*(.030+.010*np.linspace(0,1,10)-.012*np.sin(np.linspace(0,3.1,10))*0),np.full(10,q*.0350)],1),.0046,gd,7)
            s.spike([-.066,y*.012,q*.022],[-1,y*.25,q*.1],s.A(1),ds,.0068,.034,7);s.spike([-.030,y*.040,q*.016],[-.55,y*1.,q*.25],s.A(1),uc,.0120,.085,9,bend=np.array([-.040,0,0]))
        s.spike([-.058,0,q*.026],[-.7,0,q],s.A(1),gd,.0075,.018,6)
    _kabza(s,wrap('2a1010','c8923e',.013),.0182);return .124,.640
def y5(s):
    """Kara Tüy Yayı: yırtık kuzgun kanatları, gümüş gagalı kafatası."""
    bk,f1,f2,bn,rd=m('1d1f24',.30,.9,'scroll',False,None,.03,'8a96a4'),B.feather('101114','4a5668'),B.feather('1c2028','8494a8'),m('c9ced4',.32,.5,None,False),crystal('ff3a3a','ffe0d0')
    for g in (-1,1):
        o=_kol(s,g,[(0,.05),(-.075,.12),(-.110,.26),(-.050,.42),(.055,.54),(.130,.68)],lambda u:.0175*(1-.55*u),bk,.8,54);kanat(s,o,.06,.99,14,.115,.330,.0215,f1,-40,84,g,.005,-.16);kanat(s,o,.10,.80,9,.080,.190,.0180,f2,-24,78,g,.012,-.12);kanat(s,o,.55,.95,4,.080,.050,.0140,f1,35,70,g,.004,.1,yan=1)
        for q in (.22,.44,.66):j=int(q*53);s.spike(o[0][j],[.7,g*.5,0],s.A(1),bn,.0085,.042,7)
    for q in (1,-1):s.lathe([(0,-.030),(.020,-.026),(.028,0),(.022,.024),(0,.030)],bn,16,(-.030,0,q*.004),sx=1.25,sz=.74);s.stud([-.040,.008,q*.0215],[-.2,.1,q],s.A(1),rd,.0078,.7,9)
    s.spike([-.055,.004,0],[-1,-.02,0],s.A(1),bn,.0150,.120,9,bend=np.array([0,-.036,0]),flat=.8);_kabza(s,wrap('121317','8a96a4',.013),.0170);return .120,.655
def y6(s):
    """Rüzgâr Yayı: iç içe girdaplardan oluşan ajur kollar."""
    tq,sv,cr=m('2a8a94',.20,.7,'scroll',False,None,.03,'e0fbf6'),m('dce9ec',.14,.55,None,False),crystal('6ff0e0','ffffff')
    def gird(c,r,a0,tur,g,w,p):
        t=np.linspace(0,1,16);a=a0+tur*t;R_=r*(1-.80*t);serit(s,[(c[0]+R_[i]*np.cos(a[i]),g*(c[1]+R_[i]*np.sin(a[i]))) for i in range(16)],lambda u:w*(1-.55*u),lambda u:w*(1-.55*u),lambda u:.0120*(1-.45*u),p,sv if p is tq else None,.0022,54,11,yon=1);s.gemc((c[0],g*c[1],0),r*.17,cr,1.0,10)
    for g in (-1,1):
        serit(s,[(0,g*.05),(-.050,g*.14),(-.060,g*.28),(.010,g*.44),(.090,g*.57),(.130,g*.70)],[.020,.028,.026,.022,.016,0],[.014,.020,.018,.016,.012,0],[.0150,.0140,.0110,.0030],tq,sv,.0030,50,13)
        gird((-.128,.190),.080,-.2,-6.4,g,.0150,tq);gird((-.080,.395),.074,-.1,-6.0,g,.0135,tq);gird((.010,.560),.056,0,-5.6,g,.0110,tq);gird((.045,.250),.040,3.0,5.2,g,.0085,sv);serit(s,[(.080,g*.55),(.050,g*.66),(.090,g*.755)],[.012,.014,0],[.008,.010,0],[.0100,.0070,.0010],sv,None,n=22,cols=9)
    _kabza(s,wrap('123a40','bcece6',.013),.0172);[_S(s,(0,0,.0165),g,cr,.0125) for g in (1,-1)];return .126,.680
def y7(s):
    """Göksel Avcı: güneş diski, hilal ve yıldız kollar; lacivert mine, altın."""
    nv,gd,cr,az=m('22347a',.18,.8,'scroll',False,None,.028,'f0cc70'),m('ecc264',.14,.55,'scroll',False,None,.025,'7a5418'),crystal('ffe08a','ffffff'),crystal('4ab0ff','ffffff')
    a=np.linspace(0,2*np.pi,49)[:-1];cerceve(s,[(-.090+.112*np.cos(t),.112*np.sin(t)) for t in a],[(-.090+.078*np.cos(t),.078*np.sin(t)) for t in a],.0130,nv,gd,.0036)
    for i in range(12):
        h=i*np.pi/6;d=np.array([np.cos(h),np.sin(h),0]);
        if abs(np.sin(h))<.2 and d[0]>0:continue
        s.flat([tuple((np.array([-.090,0,0])+d*.108+np.array([-d[1],d[0],0])*.013)[:2]),tuple((np.array([-.090,0,0])+d*(.176 if i%2==0 else .146))[:2]),tuple((np.array([-.090,0,0])+d*.108-np.array([-d[1],d[0],0])*.013)[:2])],.0075,gd,None,inset=.5)
    t=np.linspace(-1.9,1.9,13);serit(s,[(-.112+.060*np.cos(q+np.pi),.060*np.sin(q+np.pi)) for q in t],lambda u:.004+.0*u,lambda u:.020*np.sin(np.pi*u)**.8,.0085,gd,None,n=36,cols=9,yon=1)
    for g in (-1,1):
        L,T,N,X=serit(s,[(0,g*.055),(-.018,g*.15),(-.040,g*.28),(.020,g*.44),(.090,g*.56),(.128,g*.66)],[.020,.018,.034,.020,.026,.010],[.016,.014,.026,.014,.020,.008],[.0150,.0130,.0130,.0080],nv,gd,.0036,52,13)
        for j,r in ((22,.0135),(40,.0100)):[_S(s,tuple(L[j][:2])+(.0125,),q,az,r) for q in (1,-1)]
        c=np.array([.110,g*.700,0])
        for i in range(8):h=i*np.pi/4+np.pi/8*0;d=np.array([np.cos(h),np.sin(h),0]);n_=np.array([-d[1],d[0],0]);l=(.080 if i%2==0 else .046);s.flat([tuple((c+n_*.013)[:2]),tuple((c+d*l)[:2]),tuple((c-n_*.013)[:2]),tuple((c-d*.008)[:2])],.0085,gd,None,inset=.5)
        [s.stud(c+Z_*q*.006,Z_*q,s.A(1),cr,.0150,.8,12) for q in (1,-1)]
    _kabza(s,wrap('141c3a','ecc264',.013),.0170);return .128,.672
def y8(s):
    """Kuzey Yayı: iki dev mamut dişi, runlu demir kelepçeler, kürk göbek."""
    bn,st,fu,br=m('dfd0ac',.38,.4,'ridge',False,'9a8258',.06),m('66757f',.28,.95,'runes',False,'161e25',.032),B.feather('8a7a68','f4eee2'),m('a8814a',.30,.8,None,False)
    for g in (-1,1):
        L,T,o=_kol(s,g,[(0,.045),(-.090,.11),(-.150,.26),(-.100,.45),(.030,.59),(.150,.63)],lambda u:.0265*(1-.80*u**1.4),bn,1.,56,18)
        for q in (.13,.40):
            j=int(q*55);r=.0465*(1-.80*q**1.4);a=np.linspace(0,2*np.pi,25);P=np.stack([L[j]+T[j]*v+(np.cos(a)[:,None]*o[j]+np.sin(a)[:,None]*Z_)*r*w for v,w in ((-.024,.98),(-.020,1.12),(.020,1.12),(.024,.98))]);s.grid(P,np.stack(np.broadcast_arrays(a[None]*r,np.arange(4)[:,None]*.014),-1),s.A(100),st,out=P-L[j],closed=True);[s.stud(L[j]+(np.cos(h)*o[j]+np.sin(h)*Z_)*r*1.12,np.cos(h)*o[j]+np.sin(h)*Z_,s.A(1),br,.0060,.8,8) for h in np.arange(6)*np.pi/3]
        s.flat([(-.150,g*.180),(-.215,g*.150),(-.262,g*.205),(-.258,g*.290),(-.215,g*.330),(-.170,g*.290),(-.196,g*.235)][::g],.0110,steel('8c9aa5','f4faff',0,None,True,False,'48555f'),st,.0026,inset=.6)
        for i in range(22):h=i*2*np.pi/22;s.leaf(L[4]+(o[4]*np.cos(h)+Z_*np.sin(h))*.036,o[4]*np.cos(h)*.7+Z_*np.sin(h)*.7+T[4]*(.9 if i%2 else -.5),o[4]*np.cos(h)+Z_*np.sin(h),.074+.014*(i%3),.0135,fu,6)
        s.lathe([(0,-.016),(.012,-.010),(.010,.008),(0,.018)],br,10,tuple(L[-3]))
    _kabza(s,B.leather('3a2a1e',True,.8),.0190);return .140,.625
def y9(s):
    """Buzul Yayı: kırık buz levhaları, göbekte donmuş yıldız."""
    ic,i2,sv,cr=crystal('9adcfb','ffffff'),crystal('4aa8e8','e8faff'),m('c6d8e6',.18,.6,'scroll',False,None,.03,'5a8ab0'),crystal('30a8ff','f0fcff');rg=np.random.default_rng(4)
    for g in (-1,1):
        L,T,N,X=serit(s,[(0,g*.055),(-.046,g*.15),(-.050,g*.30),(.024,g*.47),(.092,g*.58),(.130,g*.69)],.0135,.0135,[.0150,.0130,.0090,.0040],sv,None,n=50,cols=11)
        for i,q in enumerate(np.linspace(.06,.95,10)):
            j=int(q*49);a=(8+66*q+(12 if i%2 else -8))*D;d=np.array([-np.cos(a),g*np.sin(a),0]);n_=np.array([-d[1],d[0],0]);l=(.235-.10*q)*(1. if i%2==0 else .62);w=.030-.010*q;c=L[j]+Z_*(.007 if i%2 else -.004);s.flat([tuple((c-d*.018+n_*w*.55)[:2]),tuple((c+d*l*.45+n_*w)[:2]),tuple((c+d*l)[:2]),tuple((c+d*l*.55-n_*w*.8)[:2]),tuple((c-d*.018-n_*w*.6)[:2])],.0125-.004*q,ic if i%2==0 else i2,None,z=float(c[2]),inset=.5)
        for q in (.30,.62):j=int(q*49);s.spike(L[j],[.8,g*.6,0],s.A(1),i2,.0110,.052,6)
        s.gemc((.130,g*.715,0),.0165,cr,1.9,6)
    for i in range(6):h=i*np.pi/3+np.pi/6;s.spike([-.022,0,0],[-abs(np.cos(h))-.2,np.sin(h),0],s.A(1),ic,.0140,.075,6,flat=.7)
    _kabza(s,wrap('1c3a52','bfe8fa',.013),.0170);[_S(s,(-.008,0,.0165),g,cr,.0135) for g in (1,-1)];return .124,.672
def y10(s):
    """Fırtına Yayı: şimşek biçimli kalın levhalar, akım yarıkları."""
    nv,ed,cr,bz=m('24344e',.22,.9,'scroll',False,None,.03,'8fd8ff'),m('cfdce6',.16,.55,None,False),crystal('58d8ff','ffffff'),m('c89a4c',.22,.7,None,False)
    for g in (-1,1):
        s.flat([(.014,g*.055),(-.050,g*.075),(-.135,g*.215),(-.060,g*.205),(-.150,g*.375),(-.062,g*.350),(-.075,g*.420),(.030,g*.255),(-.018,g*.262),(.040,g*.135)][::-g],.0165,nv,ed,.0032,inset=.62);s.flat([(-.066,g*.330),(-.085,g*.470),(-.012,g*.450),(-.028,g*.570),(.052,g*.545),(.136,g*.735),(.118,g*.560),(.150,g*.548),(.060,g*.420),(.066,g*.470),(-.010,g*.330)][::-g],.0140,nv,ed,.0030,z=.004,inset=.62)
        for z in (1,-1):
            for K in ([(-.004,.085),(-.066,.200),(-.028,.205),(-.088,.330)],[(-.030,.370),(-.034,.440),(.024,.430),(.040,.510),(.092,.560),(.122,.670)]):s.tube(np.c_[np.stack([np.interp(np.linspace(0,1,30),np.linspace(0,1,len(K)),np.array(K)[:,k]) for k in (0,1)],1)*[1,g],np.full(30,z*.0165)],.0050*np.linspace(1,.5,30),cr,7)
        for c in ((-.092,.260),(-.030,.500)):[_S(s,(c[0]+.03,g*c[1],.0170),q,bz,.0070,.6) for q in (1,-1)]
    s.lathe([(0,-.050),(.026,-.036),(.034,0),(.026,.036),(0,.050)],nv,8,(-.026,0,0));[_S(s,(-.028,0,.0290),g,cr,.0165) for g in (1,-1)];_kabza(s,wrap('101a2a','8fd8ff',.012),.0172);return .130,.705
def y11(s):
    """Ejderha Yayı: iki ucunda kükreyen ejder başı, kemikli kanat perdesi."""
    pu,gd,rd,bn,pr=B.scales('8a2016','e8a848',.016),m('dcae52',.16,.6,'scroll',False,None,.028,'6a2412'),crystal('ff6420','fff0c0'),m('efe4ca',.32,.35,None,False),B.leather('5a1410',False,.55)
    for g in (-1,1):
        L,T,o=_kol(s,g,[(0,.045),(-.070,.12),(-.112,.27),(-.060,.42),(.034,.52),(.080,.60)],lambda u:.0195*(1-.18*u),pu,1.,54,16);ejderbas(s,(.086,g*.625,0),(.42,g*.90,0),.0330,pu,bn,rd,bn,up=(-1,g*.45,0))
        s.flat([(-.100,g*.180),(-.250,g*.200),(-.205,g*.275),(-.262,g*.345),(-.185,g*.375),(-.190,g*.470),(-.095,g*.420),(-.080,g*.300)][::g],.0058,pr,None,z=-.002,inset=.55)
        for e in ((-.250,.200),(-.262,.345),(-.190,.470)):serit(s,[(-.092,g*.240),((e[0]-.092)/2,g*(e[1]*.5+.12+.02)),(e[0],g*e[1])],[.0110,.0080,0],[.0110,.0080,0],[.0120,.0090,.0010],bn if e[1]<.3 else gd,None,n=22,cols=9)
        for j in range(8,50,5):s.spike(L[j]+o[j]*(1 if o[j][0]>0 else -1)*.022,np.array([.9,g*.5,0]),s.A(1),gd,.0095,.036,6)
        [s.lathe([(.024,y-.010),(.034,y),(.024,y+.010)],gd,16,(-.012,0,0)) for y in (g*.072,)]
    _kabza(s,wrap('3a120c','e8a848',.013),.0178);[_S(s,(0,0,.0175),g,rd,.0135) for g in (1,-1)];return .118,.590
def y12(s):
    """Gökyüzü Hükümdarı: üç katlı ak kanat, altın hâle ve taç."""
    wh,gd,cr,f1,f2=m('eef1f5',.14,.55,'scroll',False,None,.028,'dcae52'),m('ecc264',.13,.5,'scroll',False,None,.025,'8a6420'),crystal('6ab8ff','ffffff'),B.feather('f8fafd','b8ccec',met=.15),B.feather('f0cc78','fff6da',met=.65)
    for g in (-1,1):
        P=[(0,g*.055),(-.060,g*.13),(-.070,g*.28),(.010,g*.44),(.086,g*.56),(.128,g*.68)];o=serit(s,P,[.020,.026,.022,.016,.008],[.014,.018,.016,.012,.006],[.0160,.0150,.0110,.0050],wh,gd,.0036,54,13)
        kanat(s,o,.10,.99,13,.190,.330,.0290,f1,4,80,g,.005,.14,gd);kanat(s,o,.08,.80,9,.120,.200,.0250,f1,10,76,g,.013,.12);kanat(s,o,.06,.60,7,.066,.110,.0190,f2,14,70,g,.020,.10)
        for q in (.16,.46,.74):[_S(s,tuple(o[0][int(q*53)][:2])+(.0155*(1-.3*q),),z,cr,.0110-.003*q) for z in (1,-1)]
        serit(s,[(.010,g*.075),(.050,g*.110),(.056,g*.180)],[.011,.010,0],[.009,.008,0],[.0120,.0090,.0010],gd,None,n=20,cols=9,yon=g);s.gemc((.128,g*.705,0),.0150,cr,1.9,8)
    a=np.linspace(0,2*np.pi,49)[:-1];s.tube(np.stack([-.044+.060*np.cos(a),.060*np.sin(a),0*a],1),.0075,gd,10,True);[s.spike([-.044-.060*np.cos(h),.060*np.sin(h),0],[-np.cos(h),np.sin(h),0],s.A(1),gd,.0080,.052 if abs(h)<.1 else .034,7) for h in np.linspace(-1.2,1.2,7)];_kabza(s,wrap('2c3a58','ecc264',.013),.0172);s.gemc((-.044,0,0),.026,cr,1.3,12);return .124,.690
def y13(s):
    """GÖĞÜ DELEN: iç içe altı orak, altın iskelet, yıldız çekirdeği."""
    bk,gd,cr,bl,vi=m('151a30',.16,.9,'scroll',False,None,.028,'f0cc70'),m('f0cc70',.12,.5,'scroll',False,None,.024,'8a6420'),crystal('58f0ff','ffffff'),steel('9ab0d8','ffffff',0,'6af0ff',True,True,'1c2748'),crystal('b46aff','ffffff')
    for g in (-1,1):
        o=serit(s,[(0,g*.055),(-.052,g*.13),(-.052,g*.28),(.020,g*.45),(.092,g*.58),(.130,g*.71)],[.022,.030,.026,.020,.010],[.016,.020,.018,.014,.007],[.0175,.0160,.0120,.0050],bk,gd,.0040,56,13,damar=cr,dr=.0050)
        for (x,y),K,w,p in (((-.050,.130),[(-.150,.115),(-.245,.185),(-.262,.315)],.034,bl),((-.060,.250),[(-.140,.270),(-.210,.360),(-.200,.490)],.031,bl),((-.010,.390),[(-.080,.430),(-.115,.540),(-.070,.670)],.027,bl)):serit(s,[(x,g*y)]+[(a,g*b) for a,b in K],[w*.45,w,w*.85,0],[w*.35,w*.55,w*.45,0],[.0120,.0105,.0080,.0010],p,gd,.0026,40,15,prof='agiz',yon=g);[_S(s,(x,g*y,.0165),z,vi,.0105) for z in (1,-1)]
        for (x,y),e in (((.000,.150),(.070,.190)),((.000,.300),(.080,.330)),((.060,.460),(.128,.470))):serit(s,[(x,g*y),((x+e[0])/2+.01,g*(y+.005)),(e[0],g*e[1])],[.012,.009,0],[.010,.007,0],[.0110,.0080,.0010],gd,None,n=18,cols=9,yon=1)
        c=np.array([.122,g*.755,0]);h=np.linspace(0,2*np.pi,31)[:-1];s.tube(c+np.stack([np.cos(h)*.036,np.sin(h)*.036,0*h],1),.0050,gd,8,True);s.gemc(tuple(c),.0210,cr,1.7,10)
        for i in range(8):q=i*np.pi/4;s.spike(c+np.array([np.cos(q),np.sin(q),0])*.036,[np.cos(q),np.sin(q),0],s.A(1),gd,.0058,.046 if i%2==0 else .026,6)
    for i in range(5):q=(i-2)*34*D;s.flat([(-.030-.050*np.cos(q)-.012*np.sin(q),.050*np.sin(q)-.012*np.cos(q)),(-.030-(.135 if i==2 else .100)*np.cos(q),(.135 if i==2 else .100)*np.sin(q)),(-.030-.050*np.cos(q)+.012*np.sin(q),.050*np.sin(q)+.012*np.cos(q))],.0085,gd,None,inset=.5)
    s.lathe([(0,-.056),(.030,-.040),(.040,0),(.030,.040),(0,.056)],bk,18,(-.030,0,0),sz=.85);[_S(s,(-.030,0,.0320),g,cr,.0215) for g in (1,-1)];_kabza(s,wrap('12141f','f0cc70',.012),.0176);return .126,.700
if __name__=='__main__':
    import json;hep=[a+str(t) for t in range(14) for a in 'hy']
    try:UC=json.load(open(f'{O}/uc.json'))
    except Exception:UC={}
    for k in (sys.argv[2:] or hep):
        try:
            t=int(k[1:]);s=W2();r=globals()[k](s);P=np.concatenate([p['P'] for p in s.parts])
            if k[0]=='y':UC[str(t)]=r;json.dump(UC,open(f'{O}/uc.json','w'))
            for p in s.parts:p['A']=None
            print(k,P.min(0).round(2),P.max(0).round(2),write(f'{O}/nin_{k}.glb',s.parts,B.bake(s.parts,1024 if t<3 else 1536,t,.05),f'KDSilah_nin_{k}',q=(86,82,82)),flush=True)
        except Exception: import traceback;print(k,'HATA',traceback.format_exc()[-600:],flush=True)
