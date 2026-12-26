"""Ninja zırhları, ikinci koleksiyon (222): 14 ayrı kesim. Boyalar nin_set.SET'ten gelir; aynı kademenin silahlarıyla aynı aileden.
python3 zirh_nin2.py ÇIKTI KAYNAK [z0 ...]   KAYNAK: b_ninja.json ve nin_armor_lv01.glb"""
from zirh_nin import *
import nin_set as NS
from nin_set import SET,metalb,tasb,boyar,kar
from zirh4 import cape2,bpos
def renk(t):
    q=SET[t];z=dict(q);e=q['ener'];ust=t>=9
    z['an']=metalb(q['ana'],q['sus'],{'yok':None,'kivrim':'scroll','mine':'scroll'}.get(q['desen'],q['desen']),.27,e if t>=4 else None,.75 if ust else .5,.055)
    z['duz']=metalb(q['ana'],None,None,.30,None);z['ik']=metalb(q['ikinci'],q['sus'],{'yok':None,'kivrim':'scroll','mine':'scroll'}.get(q['desen'],q['desen']),.32,e if t in(9,10,13) else None,.6,.05)
    z['ik0']=metalb(q['ikinci'],None,None,.36);z['su']=Mt(q['sus'],.20 if t>2 else .32,.6,None,False,None,.05,None,.05);z['su2']=Mt(q['sus'],.20,.6,'scroll',False,None,.03,None,.05)
    z['de']=Lm(q['deri'],True,.62);z['de0']=Lm(q['deri'],False,.55);P_={0:('wave','3a383a'),1:('wave','55555a'),2:('wave','2f5a40'),4:('brocade','1f6a40')}.get(t,('scroll',kar(q['kumas'],q['sus'],.42)))
    z['ku']=Cl(q['kumas'],P_[0],P_[1],.085,.78,.08,.024 if t>=3 else 0.);z['ku0']=Cl(q['kumas'],'wave',q['astar'],.06,.86,.10);z['as_']=Cl(q['astar'],'brocade',kar(q['astar'],q['sus'],.45) if t>=5 else q['kumas'],.07,.70,.05,.022 if t>=5 else 0.);z['ic']=Cl(q['ikinci'],'wave',q['kumas'],.05,.86,.10)
    z['ta']=tasb(q['tas'],1.) if q['tas'] else z['su'];return type('R',(),z)
_ser,_pel=seritler,cape2
def _salin(s,k):
    Q=s.parts[k:]
    if not Q:return
    hi=max(p['P'][:,1].max() for p in Q);lo=min(p['P'][:,1].min() for p in Q)
    for p in Q:p['K']=np.clip((hi-p['P'][:,1])/max(hi-lo,1e-6),0,1)**1.4*min(1,(hi-lo)/.45)
def seritler(s,L,*a,**k):
    for q in L:
        n=len(s.parts);z=dict(k)
        if abs(np.sin(q[0]*D))>.45:z['leg']=max(z.get('leg',.6),.86);z['off']=z.get('off',a[1] if len(a)>1 else .02)+.014 if 'off' in z else None;a2=list(a);z.pop('off') if z.get('off') is None else None
        else:a2=list(a)
        if abs(np.sin(q[0]*D))>.45 and len(a2)>1:a2[1]+=.016
        _ser(s,[q],*a2,**z);_salin(s,n)
def cape2(s,*a,**k): n=len(s.parts);r=_pel(s,*a,**k);_salin(s,n);return r
def tasli(s,p,r,R_,o=(0,0,1),W=None):
    W=s.wt([p[1]]) if W is None else W;p=np.asarray(p,float);o=np.asarray(o,float);s.ringp(p,o,R_*1.32,r.su,W,R_*.30);s.stud(p,o,W,r.ta,R_,.8,14)
def govde(s,r,yuk=.045,alt=.03,plk=True,plu=None,v=.050,off=.013,arka=.05,bust=.012,ic=None):
    """Bedene oturan ana zırh: korse ve üstünde iki göğüs levhası."""
    y,a,top=s.anc();s.corset(y+alt,top-yuk,ic or r.de,r.su,off,v,low=.04,back=arka,bust=bust)
    if plk:[s.torso_plate(y+alt+.055,top-yuk-.030,g*7*D,g*70*D,off+.008,plu or r.an,r.su,18,20,None,.0040,'tblr',(lambda q,g=g:.050*q*g,lambda q,g=g:.050*q*g)) for g in(-1,1)]
def kemer(s,r,h=.046,off=.024,R_=.018,cift=False,by=.030):
    y=s.hip;s.belt(y+by,h,off,r.de,r.su,r.su2,None,.022)
    if cift:s.belt(y+by-.040,h*.6,off+.005,r.de0,r.su,r.su,None,.012)
    p=frontpt(s,y+by,0,off+.014);tasli(s,p,r,R_)
def tozluk(s,r,S,ust=-.02,kn=True,on=None,ridge=.014,cut=.06,sab=True,boot=None):
    lg=s.L[S]['leg'];cizme(s,S,boot or r.de0,r.su,lg.knee+min(ust,-.055));s.greave(S,on or r.an,r.su,off=.019,ridge=ridge,top=.045,cut=(LEV(cut),lambda q:0*q));kn and s.knee(S,on or r.an,r.su,.036,.074);sab and s.sabaton(S,on or r.an,r.su,.008,5,80,.0028)
def kolluk(s,r,S,on=None,ridge=.012,flare=.016,cut=.055,eld=None,ust=.80):
    tb=s.L[S]['arm'];eldiven(s,S,eld or r.de0,r.su,tb.elbow*ust);s.bracer(S,on or r.an,r.su,off=.012,ridge=ridge,flare=flare,cut=(LEV(cut),lambda q:0*q))
def levhalar(s,r,L,paint=None,off=.024,cut=.07,ed=None,y0=.032,flare=.045,er=.0042):
    """Kalçada sivri zırh levhaları: (açı, yarı genişlik, boy)."""
    for i,(c,w,l) in enumerate(L):s.skirt(s.hip+y0,s.hip-l,(c-w)*D,(c+w)*D,flare,(paint[i%len(paint)] if isinstance(paint,(list,tuple)) else paint) or r.an,ed or r.su,13,12,off=off+.003*(i%2),leg=.58,er=er,cut=LEV(cut))
def pel(s,r,y1,c,h,paint,off=.030,flare=.12,cut=None,wave=.012,n=26,m=18,y0=-.055,ed=True,astar=None):
    cape2(s,s.hm+y0,y1,c,h,off,flare,paint,r.su if ed else None,n,m,cut=cut,wave=wave)
    if astar:cape2(s,s.hm+y0-.004,y1+.004,c,h-1,off-.006,flare,astar,None,n,m,cut=cut,wave=wave)
AS=lambda s,S,w=.3:SH(s,S,w)
def kanatc(s,r,S,L,paint,ed=None,W=.3,ridge=.007,er=.0032,n=14):
    """Omuzdan çıkan bıçak ya da tüyler: (x,y,z, yön, boy, en, kanca)."""
    g=s.L[S]['sg'];A_=s.L[S]['A']
    for i,(x,y,z,d,l,w,h) in enumerate(L):s.fin(A_+[g*x,y-.012,z]-np.array([g*d[0],d[1],d[2]])/np.linalg.norm(d)*.022,[g*d[0],d[1],d[2]],[g*.35,.85,.35],l+.022,w,AS(s,S,W),paint[i%len(paint)] if isinstance(paint,(list,tuple)) else paint,ed or r.su,er,n=n,hook=h,ridge=ridge,pw=.55,peak=.30)
def don(s,r,paint,bol=.022,alt=.12): s.pants(paint,bol,alt)
def yakalik(s,paint,ed,y0=-.055,y1=.100,ac=62,o0=.028,o1=.095,cut=None):
    s.collar(s.anc()[2]+y0,s.hm+y1,ac*D,o0,o1,paint,ed,12,44,cut=cut or (lambda q:-.060*np.abs(q)**2))
# ================= zırhlar =================
def z0(s,r):
    """Gölge Çırağı: çapraz deri yelek, kuşak, bol pantolon, sargılı kol ve çizme."""
    kt=r.ku;ip=Cl('6f6555',None,'554c3e',.03,.95,.10);y,a,top=s.anc();ten(s,None,r.ic,r.ic,'241a13');don(s,r,Cl('2a292b','wave','353437',.05,.9,.1),.026,.52);capraz(s,y-.01,s.hm-.036,r.de,r.su,.013);s.etek(r.de,r.su,.150,.050,1,yir=16,off=.012);s.belt(y+.052,.052,.022,Lm('4a3322',False,.6),r.su,r.su,None,.022);s.strap(s.t,s.mt,'t',s.ty(y+.10),.018,.020,Lm('4a3322',False,.6),r.su);seritler(s,[(24,9,.30,kt,None)],y+.03,.030,leg=.5)
    for S in LR:
        tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.lames(S,2,(r.de,r.de),r.su,t0=.0,t1=.095,off=.014);s.wrap(S,'arm',tb.elbow+.01,tb.len-.012,Lm('3a281c',False,.6),r.su,.008);bagcik(s,S,'arm',tb.elbow+.03,tb.len-.02,2,ip,.012);cizme(s,S,r.de0,r.su,lg.knee+.04,None,None,.02,.008);bagcik(s,S,'leg',lg.knee+.07,lg.len-.05,3,ip,.012);s.wrap(S,'leg',lg.knee-.02,lg.knee+.05,r.de,r.su,.012)
def z1(s,r):
    """Kurt Dişi: tek omuzda kurt postu, çapraz kayış, dişli gerdanlık, tokalı deri."""
    fu=fur('4a4640','bdb6a8');kb=Mt('d6ccb2',.40,.4,None,False);y,a,top=s.anc();ten(s,None,r.ic,r.ic,'2c2018');don(s,r,Cl('38383b','wave','48484c',.05,.9,.1));govde(s,r,.040,.02,False);s.torso_plate(y+.06,top-.10,-60*D,60*D,.021,r.ik,r.su,14,26,None,.0040,'tblr',(lambda q:-.02*np.exp(-(q/.3)**2),LEV(.045)));levhalar(s,r,[(-50,24,.12),(50,24,.12),(-105,24,.15),(105,24,.15),(-155,22,.13),(155,22,.13)],r.de,cut=.045);kemer(s,r,.050,.024,.017)
    u=np.linspace(0,1,30);[s.trim(L,s.wt(L[:,1]),r.de0,.0125,squash=.35) for L in(np.stack([frontpt(s,top-.02-(top-y-.08)*t,52-104*t,.034) for t in u]),np.stack([frontpt(s,top-.02-(top-y-.08)*t,180-(48-96*t),.030) for t in u]))];rg=np.random.default_rng(3)
    for i in range(7):h=-42+14*i;p=frontpt(s,s.hm-.052-.030*np.cos(h*1.7*D),h,.020);s.spike(p,[np.sin(h*D)*.2,-1,.25],s.wt([p[1]]),kb,.0072,.040-.004*abs(i-3),7)
    g=1;A_=s.L['Left']['A'];k=len(s.parts)
    for q in range(5):
        for i in range(24):
            h=i/24*2*np.pi;p=A_+np.array([(-.030+.034*q),.070-.020*q+.002,0])+np.array([.010*np.cos(h)*.5,.045*max(np.cos(h),-.2),.072*np.sin(h)]);d=np.array([.75,-.35-.15*q+.35*np.cos(h),.85*np.sin(h)])+rg.normal(0,.10,3);s.leaf(p,d,np.array([.2,.9*np.cos(h)+.3,np.sin(h)]),.085*rg.uniform(.8,1.2),.0135,AS(s,'Left',.45-.08*q),fu,6,curl=-.014)
    s.join(k);s.strap(s.L['Left']['arm'],s.L['Left']['ma'],'Leftarm',.10,.020,.016,r.de0,r.su) if 'ma' in s.L['Left'] else None
    for S in LR:
        lg=s.L[S]['leg'];tb=s.L[S]['arm'];S=='Right' and s.lames(S,3,(r.de,r.ik),r.su,t0=-.01,t1=.12,off=.016);kolluk(s,r,S,r.de,ust=1.0);[s.spike(tb.pos(np.array([tb.elbow+.05+.05*j]),np.array([90*D]),np.array([.052]))[0],[s.L[S]['sg']*.9,.5,0],s.bone(np.zeros((1,3)),**{S+'ForeArm':1.}),kb,.0080,.040,7) for j in range(2)];cizme(s,S,r.de0,r.su,lg.knee-.055);s.greave(S,r.ik,r.su,off=.013,ridge=.010,top=.04);s.knee(S,r.ik,r.su,.016,.056);k=len(s.parts)
        [s.leaf(lg.pos(np.array([lg.knee+.030]),np.array([h]),lg.r(np.array([lg.knee+.03]),np.array([h]))+.010)[0],np.array([np.sin(h)*.5*s.L[S]['sg'],-1,np.cos(h)*.5]),np.array([np.sin(h)*s.L[S]['sg'],.3,np.cos(h)]),.055,.0110,s.bone(np.zeros((1,3)),**{S+'Leg':1.}),fu,6) for h in np.linspace(0,2*np.pi,19)[:-1]];s.join(k)
def z2(s,r):
    """Akrep: omuz ve sırtta boğumlu kabuk, bronz pul bel, kalçadan dolanan kuyruk."""
    y,a,top=s.anc();ten(s,r.ic,r.ic,r.ic,'151714');don(s,r,Cl('1a2620','wave','26382e',.05,.9,.1),.014);govde(s,r,.045,.05,True,r.an);s.waist(3,[r.ik,r.an],r.su,.030,.030,.020,.022,.0036);kemer(s,r,.040,.028,.020,by=.012)
    levhalar(s,r,[(-38,20,.13),(38,20,.13),(-80,22,.17),(80,22,.17),(-124,22,.14),(124,22,.14)],[r.an,r.ik]);seritler(s,[(180,22,.46,r.ku,r.su),(0,10,.30,r.ku,r.su)],y+.02,.022,leg=.45,n=22)
    for i in range(7):yy=s.hm-.060-.050*i;s.torso_plate(yy-.034,yy+.026,(180-26+1.5*i)*D,(180+26-1.5*i)*D,.022+.002*(i%2),r.an if i%2 else r.ik,r.su,6,14,lambda q,k:.014*np.exp(-(q/.25)**2),.0034,'tblr',(lambda q:0*q,LEV(.020)))
    s.neck(r.ic,r.su)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];s.lames(S,5,(r.an,r.ik),r.su,t0=-.018,t1=.185,off=.030,flare=.022,half=84,er=.0044,point=.03);s.spike(A_+[g*.026,.050,-.010],[g*.5,1,-.5],AS(s,S,.35),r.su,.0165,.115,9,rows=12,bend=np.array([g*.055,.0,.06]));s.stud(A_+[g*.060,.052,.045],[g*.6,.5,.7],AS(s,S,.35),r.ta,.0100,.8,10);kolluk(s,r,S);tozluk(s,r,S,.0)
def z3(s,r):
    """Ay Hilali: lacivert savaş elbisesi, hilal omuzlar, ikiye ayrılmış uzun ön ve arka kumaş."""
    y,a,top=s.anc();ten(s,None,r.ic,r.ku0,'161c30');don(s,r,Cl('17244a','wave','25386c',.05,.86,.08),.012);govde(s,r,.042,.02,False,ic=r.ku);s.torso_plate(y+.070,top-.075,-48*D,48*D,.021,r.an,r.su,18,24,lambda q,k:.008*np.exp(-(q/.10)**2),.0042,'tblr',(lambda q:-.040*np.exp(-(q/.35)**2),LEV(.060)));p=frontpt(s,top-.105,0,.036);tasli(s,p,r,.0145)
    seritler(s,[(-17,14,.60,r.ku,r.su),(17,14,.60,r.ku,r.su),(162,16,.66,r.ku,r.su),(198,16,.66,r.ku,r.su)],y+.03,.024,leg=.50,n=28,uc=.10,flare=.05);levhalar(s,r,[(-62,22,.13),(62,22,.13),(-112,22,.12),(112,22,.12)],r.an,off=.030);kemer(s,r,.046,.030,.018);s.neck(r.ku,r.su)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];s.pad(S,.086,.092,.030,[r.an,r.ku],r.su,tip=.030,droop=.035,er=.0046,inn=-.026,y0=.052,n=2,dy=.030)
        for (R1,R2,z,py) in((.098,.070,.0,.050),(.070,.050,.030,.020)):
            t=np.linspace(-.95,2.05,26);C_=A_+np.array([g*.044,py+.030,z]);wd=(R1-R2)*np.sin(np.linspace(.12,np.pi-.12,26))**.8;Q=[]
            for v in np.linspace(-1,1,7):q=(R1-(R1-R2)/2)+wd*.5*v;Q.append(C_+np.stack([g*np.cos(t)*q,np.sin(t)*q,-.030*np.sin(t)+0*t+.012*(1-v*v)],1))
            Q=np.stack(Q,1);W=np.repeat(AS(s,S,.35),26*7,0);s.plate(Q,W,r.duz,r.su,.0036,out=np.tile([0,0,1.],(26,7,1)),edges='lr');s.grid(Q-[0,0,.010],np.stack([np.linspace(0,.05,7)[None]*np.ones((26,1)),np.linspace(0,.25,26)[:,None]*np.ones((1,7))],-1),W,r.duz,out=np.tile([0,0,-1.],(26,7,1)))
        s.wrap(S,'arm',.10,.125,r.an,r.su,.008);kolluk(s,r,S,eld=r.ku0,ust=.9);tozluk(s,r,S,-.02,boot=r.ku0)
def z4(s,r):
    """Zehirli Diş: yılan derisi gövde, tek omuzda dişli koruma, öteki kolda uzun kol; koyu yeşil şal."""
    yd=M.scales('16241d','2f7a50',.013,.28,.6,.25);y,a,top=s.anc();ten(s,None,yd,yd,'0e1411');govde(s,r,.045,.04,False,ic=yd);s.torso_plate(y+.10,top-.060,-12*D,86*D,.024,r.an,r.su,18,24,None,.0042,'tblr',(lambda q:-.030*np.exp(-(q/.4)**2),lambda q:-.06*(1-np.abs(q))-.03*q));p=frontpt(s,top-.115,14,.040);tasli(s,p,r,.0170,(.2,0,1));[s.torso_plate(y+.055+.035*i,y+.110+.035*i,-88*D,-14*D,.020+.002*i,r.ik,r.su,8,18,None,.0032,'tblr',(lambda q:0*q,LEV(.018))) for i in range(3)]
    s.skirt(y+.04,y-.46,18*D,164*D,.09,r.ku,r.su,24,20,off=.026,leg=.55,wave=.006,er=.0040,cut=lambda q:.30*(1-q)*.5);levhalar(s,r,[(-34,22,.13),(-78,22,.16),(-124,22,.14),(-168,20,.12)],r.an);kemer(s,r,.046,.030,.020,True)
    for h in(0,1,2):s.collar(top-.030-.014*h,s.hm+.030-.028*h,0,.018+.016*h,.024+.040*h,r.ku0 if h!=1 else r.as_,r.su if h==2 else None,8,44,cut=lambda q:-.045*np.exp(-(q/.22)**2))
    pel(s,r,y-.02,205,26,r.ku,.036,.09,cut=lambda q:-.10*(1-np.abs(q)))
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm']
        if S=='Left':
            s.pad(S,.110,.128,.060,[r.an,r.ik,r.an],r.su,tip=.050,droop=.050,er=.0050,inn=-.034,y0=.056,n=3,dy=.034);kanatc(s,r,S,[(.030,.080,-.04,(.55,1,-.35),.140,.022,.030),(.065,.070,-.01,(.85,.8,-.1),.120,.020,.026),(.092,.050,.03,(1,.45,.2),.095,.018,.020)],r.duz);tasli(s,A_+[g*.085,.075,.050],r,.0110,(g*.5,.5,.8),AS(s,S,.4))
        else:s.lames(S,2,(r.ik,r.ik),r.su,t0=.0,t1=.09,off=.014);s.sleeve(S,tb.elbow-.10,tb.len-.05,.050,r.ku,r.su,.10)
        kolluk(s,r,S);tozluk(s,r,S,-.06)
def z5(s,r):
    """Gölge Kanadı: arkaya uzanan katlı tüy omuzlar, dar bel, uzun yan kumaşlar, kısa pelerin."""
    ty_=M.feather('1d1a28','8f7fc4');y,a,top=s.anc();ten(s,None,r.ic,r.ku0,'120f18');govde(s,r,.040,.03,True,r.an);p=frontpt(s,top-.115,0,.038);tasli(s,p,r,.0165);seritler(s,[(-74,22,.62,r.ku,r.su),(74,22,.62,r.ku,r.su),(-108,14,.50,r.as_,r.su),(108,14,.50,r.as_,r.su)],y+.03,.022,leg=.55,n=28,uc=.12,flare=.06);levhalar(s,r,[(-32,20,.12),(32,20,.12),(0,13,.19)],r.an,off=.032);kemer(s,r,.048,.032,.021);pel(s,r,y+.02,180,50,r.ku,.034,.14,cut=lambda q:.050*np.abs(np.cos(q*np.pi*2.5))-.09,astar=r.as_);s.neck(r.an,r.su)
    for S in LR:
        s.pad(S,.090,.100,.034,[r.an,r.ik],r.su,tip=.040,droop=.036,er=.0048,inn=-.030,y0=.054,n=2,dy=.030);kanatc(s,r,S,[(.020+.018*j,.074-.010*j,-.030-.006*j,(.62+.10*j,.95-.24*j,-.75),.255-.030*j,.030-.002*j,.045) for j in range(5)],[r.duz,ty_],W=.35);g=s.L[S]['sg'];tasli(s,s.L[S]['A']+[g*.060,.088,.030],r,.0120,(g*.3,.8,.6),AS(s,S,.4));kolluk(s,r,S);tozluk(s,r,S,-.05)
def z6(s,r):
    """Kanlı Hilal: yüksek yaka, uçuşan kızıl atkı, keskin gümüş omuz ağızları."""
    hi=Mt('b4b0a8',.16,.7,None,False);y,a,top=s.anc();ten(s,None,r.ic,r.ku0,'151010');don(s,r,Cl('1b1213','wave','3a1216',.05,.88,.08),.012);govde(s,r,.040,.03,True,r.ik);p=frontpt(s,y+.150,0,.036);tasli(s,p,r,.0150);s.torso_plate(top-.125,top-.02,-60*D,60*D,.026,r.an,r.su,12,28,None,.0042,'tblr',(lambda q:-.03*np.exp(-(q/.3)**2),LEV(.055)))
    yakalik(s,r.ik,r.su,-.050,.085,40,.022,.052,cut=lambda q:-.018*np.abs(q)**2);[s.collar(top-.012-.014*h,s.hm+.020-.030*h,0,.024+.016*h,.028+.036*h,r.as_,None,8,40,cut=lambda q:-.035*np.exp(-(q/.22)**2)) for h in(0,1)];pel(s,r,y-.42,162,8,r.as_,.050,.24,cut=LEV(.08),wave=.022,m=7);pel(s,r,y-.26,196,8,r.as_,.052,.22,cut=LEV(.08),wave=.022,m=7)
    seritler(s,[(0,16,.46,r.ku,r.su),(180,26,.54,r.ku,r.su)],y+.02,.022,leg=.48,n=26,uc=.10,flare=.03);levhalar(s,r,[(-46,20,.14),(46,20,.14),(-88,22,.17),(88,22,.17),(-130,20,.14),(130,20,.14)],[r.ik,r.an]);kemer(s,r,.048,.032,.019,True)
    for S in LR:
        s.pad(S,.096,.110,.030,[r.an,r.ik],r.su,tip=.055,droop=.050,er=.0046,inn=-.030,y0=.054,n=2,dy=.034);kanatc(s,r,S,[(.040,.076,-.06,(1.,.30,-.35),.190,.030,-.070),(.050,.062,.035,(1.,.18,.30),.160,.026,.055),(.045,.036,-.01,(1.,-.25,-.05),.120,.022,-.030)],hi,ridge=.008);kolluk(s,r,S,r.ik);g=s.L[S]['sg'];tb=s.L[S]['arm'];q=tb.pos(np.array([tb.elbow+.08]),np.array([90*D]),np.array([.054]))[0];tasli(s,q,r,.0100,(g,.2,0),s.bone(q[None],**{S+'ForeArm':1.}));tozluk(s,r,S,-.03,on=r.ik)
def z7(s,r):
    """Fırtına Pençesi: köşeli gümüş omuz, göğüsten kemere inen akım çizgileri, hafif arka pelerin."""
    ak=boyar(tasb(r.ener,1.1),lambda c,rr:np.clip(rr[0]*1.15,0,1));y,a,top=s.anc();ten(s,None,r.ic,r.ku0,'111a2c');don(s,r,Cl('14213c','wave','24407a',.05,.86,.08),.010);govde(s,r,.042,.02,False,ic=r.ku)
    for g in(-1,1):
        s.torso_plate(top-.150,top-.045,g*6*D,g*74*D,.024,r.an,r.su,14,18,None,.0042,'tblr',(lambda q,g=g:.040*q*g,lambda q,g=g:.060*q*g));s.torso_plate(y+.055,top-.165,g*9*D,g*72*D,.020,r.ik,r.su,14,18,None,.0038,'tblr',(lambda q,g=g:.060*q*g,lambda q,g=g:.050*q*g));T=np.linspace(0,1,9);P=np.stack([frontpt(s,top-.075-(top-.075-y-.045)*t,g*(4+5*(i%2)),.030) for i,t in enumerate(T)]);s.trim(P,s.wt(P[:,1]),ak,.0042)
    p=frontpt(s,top-.080,0,.038);tasli(s,p,r,.0155);levhalar(s,r,[(-40,20,.15),(40,20,.15),(-84,22,.19),(84,22,.19),(-128,20,.15),(128,20,.15)],[r.an,r.ik],cut=.10);seritler(s,[(180,26,.44,r.ku,r.su),(0,10,.34,r.ku,r.su)],y+.02,.022,leg=.48,n=24,uc=.09);kemer(s,r,.046,.032,.018);pel(s,r,y-.20,180,40,r.ku,.034,.17,cut=lambda q:-.16*np.abs(((q*1.5+.5)%1)-.5)*1.4,astar=r.as_);s.neck(r.ik,r.su)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];s.pad(S,.098,.118,.070,[r.an,r.ik],r.su,tip=.075,droop=.030,er=.0050,inn=-.032,y0=.054,n=2,dy=.036,notch=.050);kanatc(s,r,S,[(.030,.086,-.045,(.55,1,-.25),.165,.026,.0),(.065,.086,-.015,(.85,.85,-.05),.135,.023,.0),(.095,.076,.018,(1,.55,.15),.110,.020,.0)],r.duz,ridge=.012);tasli(s,A_+[g*.070,.086,.052],r,.0110,(g*.4,.6,.8),AS(s,S,.4));kolluk(s,r,S,cut=.08);tozluk(s,r,S,-.02,cut=.085)
def z8(s,r):
    """Altın Muhafız: üç katlı altın omuz, işlemeli obsidyen göğüs, altın kalça levhaları, bordo kuyruklar."""
    al=metalb('e0a840','4c0d1c','scroll',.20,None,.5,.055,koyu='5a360c');y,a,top=s.anc();ten(s,None,r.ic,r.ku0,'15100e');don(s,r,Cl('190f12','scroll','8a642c',.08,.80,.06),.010);govde(s,r,.040,.02,True,r.ik)
    s.torso_plate(top-.115,top-.018,-66*D,66*D,.029,al,r.su,12,34,None,.0048,'tblr',(lambda q:-.034*np.exp(-(q/.28)**2),lambda q:-.045*np.abs(np.cos(q*np.pi*1.5))));p=frontpt(s,top-.150,0,.040);tasli(s,p,r,.0200);[s.fin(p+[0,0,-.004],[np.cos(h*D),np.sin(h*D),.05],[0,0,1],l,.0120,s.wt([p[1]]),al,r.su,.0022,n=10,ridge=.005) for h,l in((18,.082),(162,.082),(-18,.066),(198,.066),(-90,.090))]
    s.waist(2,[r.ik,al],r.su,.048,.034,.026,.022,.0040);levhalar(s,r,[(-34,18,.16),(34,18,.16),(-74,21,.21),(74,21,.21),(-116,21,.17),(116,21,.17)],[al,r.ik],off=.030,cut=.075,er=.0050);seritler(s,[(0,13,.42,r.ku,r.su),(158,17,.70,r.ku,r.su),(202,17,.70,r.ku,r.su),(180,12,.56,r.as_,r.su)],y+.02,.024,leg=.48,n=28,uc=.10,flare=.06);s.belt(y+.024,.054,.036,r.de,r.su,r.su2,None,.026);p=frontpt(s,y+.024,0,.054);s.disc(p,[0,0,1],.034,al,r.su,s.wt([p[1]]),.25,.0044);tasli(s,p+[0,0,.010],r,.0175);s.neck(r.ik,r.su)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];s.pad(S,.124,.150,.060,[al,r.ik,al],r.su,tip=.050,droop=.060,er=.0060,inn=-.040,y0=.060,n=3,dy=.040);kanatc(s,r,S,[(.010,.092,-.050,(.30,1,-.45),.150,.024,.030),(.045,.098,-.035,(.60,1,-.35),.135,.022,.030),(.080,.096,-.015,(.85,.8,-.2),.115,.020,.024)],al,ridge=.009);tasli(s,A_+[g*.078,.098,.040],r,.0150,(g*.3,.8,.6),AS(s,S,.4));kolluk(s,r,S,al);tozluk(s,r,S,-.04,on=al,ridge=.018)
def z9(s,r):
    """Cehennem Dişi: kırık volkan levhaları, oyuklarda kor, dikenli omuz, yanık kumaş şeritleri."""
    y,a,top=s.anc();rg=np.random.default_rng(9);ten(s,None,r.ic,r.ku0,'120c0a');don(s,r,Cl('1a100d','wave','3a1810',.05,.9,.12),.012);govde(s,r,.044,.03,False)
    for i,(y0_,y1_,a0,a1,o) in enumerate(((.170,.300,-70,-4,.024),(.150,.292,2,72,.026),(.090,.176,-62,8,.021),(.070,.160,4,64,.023),(.036,.092,-50,46,.021))):s.torso_plate(y+y0_,min(y+y1_,top-.040),a0*D,a1*D,o,r.an,r.su,14,20,None,.0044,'tblr',(lambda q,i=i:.018*np.sin(q*7+i),lambda q,i=i:.020*np.sin(q*6+2*i)-.012*np.abs(q)))
    p=frontpt(s,top-.128,0,.044);tasli(s,p,r,.0170);levhalar(s,r,[(-32,20,.15),(32,20,.13),(-76,22,.20),(76,22,.18),(-120,22,.15),(120,22,.17),(168,20,.13)],r.an,cut=.09,off=.028);seritler(s,[(h,rg.uniform(7,11),rg.uniform(.34,.66),(r.ku,r.ku0)[i%2],None) for i,h in enumerate((-160,-176,170,152,-100,104,-8,9))],y+.02,.020,leg=.52,n=22,uc=.10,flare=.05);kemer(s,r,.052,.034,.021)
    [s.spike(frontpt(s,s.hm-.060-.055*i,180,.020),[0,.6,-1],s.wt([s.hm-.06-.055*i]),r.an,.0170-.0012*i,.085-.008*i,7,bend=np.array([0,.020,0])) for i in range(6)];s.neck(r.an,r.su)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];s.pad(S,.116,.138,.052,[r.an,r.ik,r.an],r.su,tip=.070,droop=.055,er=.0052,inn=-.036,y0=.058,n=3,dy=.036,notch=.040);[s.spike(A_+[g*x,y_,z],[g*d0,d1,d2],AS(s,S,.3),r.an,R_,l,8,rows=11,bend=np.array([g*.020,.030,0])) for x,y_,z,d0,d1,d2,R_,l in((.030,.090,-.030,.45,1,-.30,.0230,.170),(.075,.088,.000,.85,.85,-.05,.0195,.130),(.055,.080,.050,.6,.8,.55,.0165,.100),(.105,.060,-.045,1,.4,-.4,.0165,.105))];kolluk(s,r,S,cut=.075);tb=s.L[S]['arm'];[s.spike(tb.pos(np.array([tb.elbow+.045+.045*j]),np.array([90*D]),np.array([.054]))[0],[g,.75,0],s.bone(np.zeros((1,3)),**{S+'ForeArm':1.}),r.an,.0110,.056-.008*j,7) for j in range(3)];tozluk(s,r,S,-.01,ridge=.020,cut=.08)
def z10(s,r):
    """Karanlık Hükümdar: görkemli yelpaze yaka, üç katlı yarasa omuz, mor astarlı pelerin."""
    y,a,top=s.anc();ten(s,None,r.ic,r.ku0,'0f0c14');govde(s,r,.038,.02,True,r.an);s.torso_plate(top-.120,top-.022,-64*D,64*D,.028,r.ik,r.su,12,34,None,.0046,'tblr',(lambda q:-.030*np.exp(-(q/.28)**2),lambda q:-.055*np.abs(np.cos(q*np.pi*2.5))+.0));p=frontpt(s,top-.146,0,.042);tasli(s,p,r,.0215)
    s.collar(top-.055,s.hm+.165,58*D,.036,.150,r.ik,r.su,14,50,cut=lambda q:.055*np.abs(np.cos(q*np.pi*3.5))-.105*np.abs(q)**2.2);s.collar(top-.050,s.hm+.150,58*D,.030,.140,r.as_,None,14,50,cut=lambda q:.055*np.abs(np.cos(q*np.pi*3.5))-.105*np.abs(q)**2.2)
    pel(s,r,y-.46,180,56,r.ku,.040,.20,cut=lambda q:.060*np.abs(np.cos(q*np.pi*2.5))-.05,astar=r.as_,m=26,n=30);levhalar(s,r,[(-34,18,.16),(34,18,.16),(-76,22,.22),(76,22,.22),(-118,20,.17),(118,20,.17)],[r.an,r.ik],off=.028,cut=.10,er=.0046);seritler(s,[(0,14,.52,r.ku,r.su)],y+.02,.026,leg=.46,n=26,uc=.12);kemer(s,r,.052,.036,.0215,True);s.neck(r.an,r.su)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];s.pad(S,.122,.146,.080,[r.an,r.ik,r.an],r.su,tip=.090,droop=.050,er=.0054,inn=-.036,y0=.058,n=3,dy=.040,notch=.030);kanatc(s,r,S,[(.040,.096,-.040,(.60,1,-.35),.215,.034,.060),(.085,.092,-.015,(.95,.75,-.1),.175,.030,.050),(.110,.060,.020,(1.1,.3,.15),.140,.025,.036)],[r.ik,r.duz],ridge=.010);tasli(s,A_+[g*.070,.098,.046],r,.0165,(g*.3,.7,.7),AS(s,S,.4));kolluk(s,r,S,flare=.022,cut=.075);tozluk(s,r,S,-.06,ridge=.018,cut=.08)
def z11(s,r):
    """Göksel Pençe: inci levhalar, üç sıra kanat omuz, lacivert iç, beyaz yan kuşaklar."""
    ty_=M.feather('c4ccd8','f0f3f7',met=.25);y,a,top=s.anc();ten(s,None,Cl('1c2f5a','wave','2f4a86',.05,.86,.08),Cl('1c2f5a','wave','2f4a86',.05,.86,.08),'25345a');govde(s,r,.040,.03,True,r.an,ic=Cl('1f3464','scroll','a8bcd8',.08,.76,.05,.024));p=frontpt(s,top-.112,0,.040);tasli(s,p,r,.0185);[s.fin(p+[0,0,-.004],[np.cos(h*D),np.sin(h*D),.10],[0,0,1],l,.0125,s.wt([p[1]]),r.duz,r.su,.0020,n=10,ridge=.004,hook=.012*np.sign(np.cos(h*D))) for h,l in((38,.092),(142,.092),(8,.080),(172,.080),(-26,.062),(206,.062))]
    seritler(s,[(-66,20,.66,r.ku,r.su),(66,20,.66,r.ku,r.su),(180,24,.60,r.as_,r.su),(-104,12,.52,r.as_,r.su),(104,12,.52,r.as_,r.su)],y+.03,.024,leg=.52,n=30,uc=.13,flare=.06);levhalar(s,r,[(-26,17,.13),(26,17,.13),(0,11,.20),(-128,20,.12),(128,20,.12)],[r.an,r.an,r.ik],off=.034,cut=.075);kemer(s,r,.046,.034,.0185);s.neck(r.an,r.su)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];s.pad(S,.100,.116,.040,[r.an,r.ik],r.su,tip=.040,droop=.040,er=.0050,inn=-.034,y0=.056,n=2,dy=.032)
        for sr,(n_,l,yy,pt) in enumerate(((6,.270,.086,r.duz),(5,.195,.076,ty_),(4,.130,.066,r.duz))):kanatc(s,r,S,[(.012+.017*j,yy-.010*j,-.036+.012*sr,(.42+.13*j,1.05-.24*j,-.62+.12*sr),l-.022*j,.0235,.035) for j in range(n_)],pt,W=.35,er=.0024,ridge=.005)
        tasli(s,A_+[g*.066,.092,.040],r,.0140,(g*.3,.7,.7),AS(s,S,.4));kolluk(s,r,S,flare=.020);tozluk(s,r,S,-.05,ridge=.016,boot=Cl('dfe3ea','scroll','9fb4c8',.08,.74,.05,.022))
def ejder(s,r,S):
    """Omuzda ejder başı: pullu kafa, altın çene, dişler, boynuzlar; ağzı dışarı bakar."""
    g=s.L[S]['sg'];A_=s.L[S]['A'];W=AS(s,S,.35);pu=M.scales('7a1a14','d89a3c',.012,.26,1.,.3);dis=Mt('efe4ca',.3,.3,None,False);d=np.array([g*.86,-.18,.42]);d/=np.linalg.norm(d);u=np.array([g*.10,1,.12]);u=unit(u-d*(u@d));x=np.cross(d,u);c=A_+np.array([g*.012,.070,.004])
    def kafa(c0,L,ws,hs,yo,pt,hh=1.):
        t=np.linspace(0,1,14)[:,None];b=np.linspace(0,2*np.pi,19)[None];w=np.interp(t,np.linspace(0,1,len(ws)),ws);h=np.interp(t,np.linspace(0,1,len(hs)),hs);y=np.interp(t,np.linspace(0,1,len(yo)),yo);P=c0+d*(t*L)[...,None]+x*(np.cos(b)*w)[...,None]+u*(y+np.sin(b)*h)[...,None];s.grid(P,np.stack(np.broadcast_arrays(b*.05,t*L),-1),np.repeat(W,14*19,0),pt,out=P-(c0+d*(t*L)[...,None]+u*y[...,None]),closed=True)
    kafa(c-d*.050,.215,[.044,.070,.066,.050,.040,.012],[.030,.052,.046,.032,.026,.008],[.006,.012,.010,.004,.002,-.004],pu);kafa(c-d*.010-u*.040,.140,[.044,.046,.036,.026,.010],[.016,.018,.014,.011,.005],[0,-.006,-.014,-.018,-.014],r.su2)
    for q in(1,-1):
        s.stud(c+d*.075+x*q*.047+u*.032,x*q+u*.5,W,r.ta,.0120,.9,10);s.spike(c+x*q*.044+u*.034,-d*.9+u*.8+x*q*.30,W,r.su,.0165,.150,9,rows=12,bend=u*.030-d*.020);s.spike(c-d*.01+x*q*.062+u*.004,-d*1.+u*.25+x*q*.55,W,r.su,.0120,.090,8,bend=u*.020);[s.spike(c+d*(.085+.022*k)+x*q*(.043-.006*k)-u*(.018),-u+d*.1,W,dis,.0046,.022-.002*k,5) for k in range(4)];[s.spike(c+d*(.070+.018*k)+x*q*(.033-.004*k)-u*(.036),u,W,dis,.0040,.018,5) for k in range(3)];s.trim(np.stack([c+d*v+x*q*np.interp(v,[.02,.09,.15],[.058,.050,.034])+u*np.interp(v,[.02,.09,.15],[.040,.046,.018]) for v in np.linspace(.02,.15,9)]),np.repeat(W,9,0),r.su,.0050);s.stud(c+d*.156+x*q*.014+u*.014,u+d,W,r.su,.0070,.8,8)
    [s.spike(c+d*(-.035+.030*k)+u*(.050-.004*k),u-d*.8,W,r.su,.0100,.046-.006*k,6) for k in range(3)]
def z12(s,r):
    """Ejderha İmparatoru: ejder başı omuzlar, pul zırh, altın bel, uzun kara-kızıl kuşaklar."""
    pu=M.scales('5e1512','c98a34',.019,.28,1.,.35);p2=M.scales('26110e','8a5a24',.016,.34,1.,.3);al=metalb('cf9a3e','5a1410','scroll',.22,None,.5,.05,koyu='3a1c08');y,a,top=s.anc();ten(s,None,p2,r.ku0,'180d0c');govde(s,r,.040,.02,False,ic=pu);s.torso_plate(top-.135,top-.022,-70*D,70*D,.026,al,r.su,14,34,lambda q,k:.008*np.exp(-(q/.1)**2),.0048,'tblr',(lambda q:-.032*np.exp(-(q/.28)**2),LEV(.060)));p=frontpt(s,top-.128,0,.044);tasli(s,p,r,.0205)
    for i in range(3):s.torso_plate(y+.050+.040*i,y+.108+.040*i,-34*D,34*D,.022+.001*i,al if i%2==0 else r.ik,r.su,8,20,None,.0036,'tblr',(LEV(-.012),LEV(.024)))
    levhalar(s,r,[(-34,18,.17),(34,18,.17),(-76,22,.23),(76,22,.23),(-120,21,.18),(120,21,.18)],[pu,al],off=.030,cut=.085,er=.0050);seritler(s,[(-9,8,.60,Cl('16100f','scroll','c99440',.08,.72,.05,.022),r.su),(9,8,.60,r.ku,r.su),(160,17,.76,r.ku,r.su),(200,17,.76,Cl('16100f','scroll','c99440',.08,.72,.05,.022),r.su)],y+.02,.026,leg=.46,n=30,uc=.10,flare=.06);s.belt(y+.026,.056,.036,al,r.su,r.su2,None,.026);p=frontpt(s,y+.026,0,.054);tasli(s,p,r,.0205);s.neck(pu,r.su)
    [s.spike(frontpt(s,s.hm-.058-.050*i,180,.018),[0,.55,-1],s.wt([s.hm-.058-.05*i]),r.su,.0145-.001*i,.070-.006*i,8,bend=np.array([0,.018,0]),flat=.6) for i in range(7)]
    for S in LR:
        s.pad(S,.104,.110,.020,[al,pu],r.su,tip=.030,droop=.055,er=.0050,inn=-.040,y0=.044,n=2,dy=.034);ejder(s,r,S);s.lames(S,3,(pu,al),r.su,t0=.075,t1=.185,off=.022);kolluk(s,r,S,al);g=s.L[S]['sg'];tb=s.L[S]['arm'];[s.spike(tb.pos(np.array([tb.len-.050]),np.array([h*D]),np.array([.046]))[0],tb.pos(np.array([tb.len-.05]),np.array([h*D]),np.array([1.]))[0]-tb.pos(np.array([tb.len-.05]),np.array([h*D]),np.array([0.]))[0]+np.array([0,-.9,0]),s.bone(np.zeros((1,3)),**{S+'ForeArm':1.}),r.su,.0070,.036,6) for h in(50,90,130)];tozluk(s,r,S,-.05,on=al,ridge=.018,cut=.075)
def z13(s,r):
    """KADİM KOR HÜKÜMDARI: arkaya uzanan altın kenarlı obsidyen omuzlar, sırtta kırık halka, ametist çekirdek, uzun paneller."""
    ob=metalb('2b2740','dcae58','halka',.20,'a24dff',.8,.06,koyu='06050a');al=metalb('d8a84c','2a1c08','scroll',.20,None,.5,.05,koyu='3a2408');en=boyar(tasb('3fd8e0',1.2),lambda c,rr:np.clip(np.array([.25,.85,.90],np.float32)*(.45+.75*rr[0].mean(-1))[...,None],0,1));y,a,top=s.anc();ten(s,None,r.ic,r.ku0,'0d0b12');govde(s,r,.038,.02,True,ob)
    s.torso_plate(top-.130,top-.020,-72*D,72*D,.029,ob,r.su,14,36,None,.0052,'tblr',(lambda q:-.034*np.exp(-(q/.28)**2),lambda q:-.050*np.abs(np.cos(q*np.pi*1.5))));p=frontpt(s,top-.142,0,.046);tasli(s,p,r,.0250);[s.fin(p+[0,0,-.005],[np.cos(h*D),np.sin(h*D),.06],[0,0,1],l,.0130,s.wt([p[1]]),al,r.su,.0022,n=10,ridge=.005,hook=.010*np.sign(np.cos(h*D))) for h,l in((30,.110),(150,.110),(4,.092),(176,.092),(-34,.074),(214,.074),(-90,.110))]
    for g in(-1,1):P=np.stack([frontpt(s,top-.170-(top-.17-y-.05)*t,g*(9+16*np.sin(t*np.pi)),.034) for t in np.linspace(0,1,16)]);s.trim(P,s.wt(P[:,1]),en,.0040)
    s.waist(2,[ob,al],r.su,.050,.036,.028,.024,.0042);levhalar(s,r,[(-32,17,.18),(32,17,.18),(-72,21,.25),(72,21,.25),(-114,21,.19),(114,21,.19)],[ob,al],off=.030,cut=.10,er=.0052);seritler(s,[(0,13,.60,r.ku,r.su),(-150,16,.80,r.ku,r.su),(150,16,.80,r.ku,r.su),(180,15,.72,r.as_,r.su),(-52,9,.56,r.as_,r.su),(52,9,.56,r.as_,r.su)],y+.02,.026,leg=.46,n=32,uc=.13,flare=.065);s.belt(y+.026,.058,.040,r.de,r.su,r.su2,None,.026);p=frontpt(s,y+.026,0,.060);s.disc(p,[0,0,1],.038,al,r.su,s.wt([p[1]]),.25,.0046);tasli(s,p+[0,0,.011],r,.0195);s.neck(ob,r.su)
    C=bpos(s,-.085,.075);W2=s.bone(C[None],Spine2=1.);R0=.165
    for a0,a1 in((18,150),(168,252),(288,372)):
        t=np.linspace(a0,a1,34)*D;wd=.021*np.sin(np.linspace(.35,np.pi-.35,34))**.6;Q=np.stack([C+np.stack([np.cos(t)*(R0+wd*v),np.sin(t)*(R0+wd*v)+.030,-.030-.012*(1-v*v)+0*t],1) for v in np.linspace(-1,1,7)],1);W_=np.repeat(W2,34*7,0);s.plate(Q,W_,al,r.su,.0040,out=np.tile([0,0,-1.],(34,7,1)),edges='tblr');s.grid(Q+[0,0,.012],np.stack([np.linspace(0,.045,7)[None]*np.ones((34,1)),np.linspace(0,.3,34)[:,None]*np.ones((1,7))],-1),W_,ob,out=np.tile([0,0,1.],(34,7,1)))
        [s.spike(C+[np.cos(h)*(R0+.018),np.sin(h)*(R0+.018)+.030,-.034],[np.cos(h),np.sin(h),-.12],W2,r.su,.0110,.066 if i%2 else .046,7) for i,h in enumerate(np.linspace(a0+16,a1-16,max(2,int((a1-a0)/26)))*D)]
        s.trim(C+np.stack([np.cos(t)*(R0-.032),np.sin(t)*(R0-.032)+.030,-.034+0*t],1),np.repeat(W2,34,0),en,.0038)
    s.disc(C-[0,-.030,.006],[0,0,-1],.052,ob,r.su,W2,.30,.0050);tasli(s,C-[0,-.030,.026],r,.0260,(0,0,-1),W2);[s.trim(np.linspace(C+[np.cos(h)*.05,np.sin(h)*.05+.03,-.018],C+[np.cos(h)*(R0-.01),np.sin(h)*(R0-.01)+.03,-.030],6),np.repeat(W2,6,0),r.su,.0050) for h in np.array([60,120,205,335])*D]
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];s.pad(S,.130,.158,.078,[ob,al,ob],r.su,tip=.075,droop=.058,er=.0062,inn=-.040,y0=.060,n=3,dy=.042);kanatc(s,r,S,[(.015+.026*j,.100-.008*j,-.050+.006*j,(.45+.20*j,1.05-.26*j,-.70+.10*j),.290-.036*j,.036-.002*j,.055) for j in range(4)],[ob,al],W=.35,er=.0042,ridge=.011,n=18);kanatc(s,r,S,[(.030+.030*j,.096-.010*j,-.010,(.70+.18*j,.95-.25*j,-.25),.165-.022*j,.024,.030) for j in range(3)],al,W=.35,er=.0030);tasli(s,A_+[g*.078,.102,.046],r,.0190,(g*.3,.75,.65),AS(s,S,.4));q=s.L[S]['arm'];P=np.stack([A_+[g*(.0+.13*t),.088+.030*t**2,.075*np.cos(t*1.4)] for t in np.linspace(0,1,12)]);s.trim(P,np.repeat(AS(s,S,.4),12,0),en,.0036)
        kolluk(s,r,S,ob,flare=.022,cut=.075);w=q.pos(np.array([q.elbow+.085]),np.array([90*D]),np.array([.060]))[0];tasli(s,w,r,.0115,(g,.25,0),s.bone(w[None],**{S+'ForeArm':1.}));tozluk(s,r,S,-.06,on=ob,ridge=.020,cut=.085)
if __name__=='__main__':
    import traceback
    body=Body(f'{SRC}/b_ninja.json','spi')
    for k in (ONLY or ['z'+str(t) for t in range(14)]):
        t=int(k[1:])
        try:
            s=KN('spi',body,1.482);globals()[k](s,renk(t));mp,em=NS.pisir(s.parts,2048,t,.15);print(k,len(s.parts),NS.yaz(f'{O}/nin_armor_t{t}.glb',s.parts,mp,em,f'KDArmor_nin_{t}',f'{SRC}/nin_armor_lv01.glb',q=(82,78,78)),flush=True)
        except Exception:print(k,'HATA',' | '.join(traceback.format_exc().splitlines()[-6:])[-500:],flush=True)
