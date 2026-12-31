"""Ninja 50 · Ölüm Meleği: kesici tüy levhalardan korse, tek omuzda yükselen tüy bıçakları, öbüründe aşağı akan tüyler, yüksek yırtmaçlı kızıl astarlı etek."""
from kit import *
SIY,GUM,GUM2,KIZ='262833','c3cad6','5c6270','7c0f1c'
def tuy_boya(taban=SIY,uc=GUM,met=1.):
    """Bıçak gibi metal tüy: ortada sırt, iki yanda ince tüy yivleri, kenarı parlak."""
    t,u=C(taban),C(uc)
    def f(c):
        n=nz(c,.05);ax=np.abs(c.x)/(c.W/2);k=c.v/c.H;br=np.sin((c.v-np.abs(c.x)*1.6)*2*np.pi/.0070);H=(1-ax)*.0016+br*.00022*(ax>.12)+.0010*np.exp(-(c.x/.0016)**2);e=B.ss(.0042,.0016,c.e);col=B.mixc(flat_(c,t)*(.75+.5*n+.13*br)[...,None],u*(.55+.5*k)[...,None],np.maximum(e,np.exp(-(c.x/.0015)**2)*.8));col=B.mixc(col,u*.95,B.ss(.74,1,k)*.75);R=.30+.10*(n-.5)-.08*e;col,R=asinma(c,col,R,H,t,.7);return col,np.clip(R,.14,.9),np.full_like(n,met),Hm(c,H)
    return f
def tuyler_(s,K_,o,L_,g_,W,paint,cur=.25,sirt=.006,n=14):
    """K_: [(kök, yön)] listesi; her biri ayrı bükülmüş metal tüy."""
    k=len(s.parts)
    for i,(p,d) in enumerate(K_):
        l=L_[i] if hasattr(L_,'__len__') else L_;d=unit(np.asarray(d,float));oo=np.asarray(o[i] if np.ndim(o)==2 else o,float);oo=unit(oo-d*(oo@d));p=np.asarray(p,float);s.kanatcik([p,p+d*l*.5+oo*l*cur*.30,p+d*l+oo*l*cur*-.10],g_ if np.isscalar(g_) else g_[i],W[i] if np.ndim(W)==2 and len(W)>1 else W,paint,oo,n,7,.003,sirt,None,uc=.85,bel=.45)
    ilk=[q for q in range(k,len(s.parts)) if 'es' not in s.parts[q]]
    for q in ilk[1:]:
        if s.parts[q]['UV'].shape==s.parts[ilk[0]]['UV'].shape:s.parts[q]['es']=ilk[0]
def giy(s):
    ERK=s.cls!='spi';of=.016 if ERK else 0.;o_=1.35 if ERK else 1.;s.bacak_ince(*((.94,.88,.82,.86) if ERK else (.97,.90,.80,.86)));y,a,top=s.anc();t=s.t;TEN=skin();SG=cizili_metal(GUM,.24,koyu=.7);SGk=cizili_metal(GUM2,.30,koyu=.6);SP=cizili_metal('3a3d48',.28,koyu=.5,uc='d6dbe6',uca=.45);TY=tuy_boya();TYk=tuy_boya('300a12','c04050');KA=kumas('16161c',None,koyu=.35,rough=.62,ipek=.12)
    nak=lambda c:tirman(c,3 if c.W>.15 else 2,.34,.0036)
    KI=kumas(KIZ,nak,GUM,None,.55,.0022,.12,.38);KS=kumas('17171e',nak,GUM,KIZ,.62,.0022,.10,.34,bgen=.018);DR=deri('17141a',.45,True,'6a2430',.25);LV=levha('30323f',GUM,lambda c:dal(.002,c.H*.12,66,min(c.W*.8,c.H*.6),.0030,1) if c.H>.12 else [],rough=.28,gen=.0085);GM=isik(tas('d01024'),'ff2038',.8,lambda c,H:.45+.5*nz(c,.01))
    if ERK:
        IK=kumas('17171e',None,koyu=.4,rough=.7);s.under(IK,IK,DR,deri('121015',.42,False));s.torso_plate(y+.04,s.hm-.012,-180*D,180*D,.010,DR,None,22,60,None,.003,'')
        s.torso_plate(top-.23,top-.004,98*D,262*D,.020,LV,SG,16,40,None,.0040,'tblr',(lambda q:0*q,lambda q:.09*np.abs(q)-.06*np.exp(-(q/.2)**2)))
    else:
        s.under(TEN,TEN,TEN,deri('121015',.42,False),off=.0015);[s.kaynak(S,k_) for S in LR for k_ in('arm','leg')]
        # iç mayo: yüksek kesim
        s.torso_plate(y-.075,y+.10,-180*D,180*D,.0045,KA,None,18,60,None,.003,'',(lambda q:0*q,lambda q:.120*np.abs(np.sin(q*np.pi))**1.5))
    # korse: siyah zemin, göğsü iki tüy yelpazesi kapatır, belde sivri inen levhalar
    if not ERK:s.corset(y+.030,top-.052,DR,SG,.0085,.045,low=.055,back=.13,bust=.010,er=.0030,lace=cizili_metal('a01828',.5,0.,koyu=.8))
    for g in(-1,1):
        P0=[];ds=[];o=[];Ls=[];gs=[]
        for i,an in enumerate(np.linspace(-30,98,10)):
            r=an*D;c=frontpt(s,top-.158,g*13,.012+of);d=np.array([g*np.cos(r),np.sin(r),0])*o_;uc=c+d*.088;th=np.degrees(np.arctan2(uc[0]-t.C[0,0],.115 if not ERK else .135));z=frontpt(s,min(uc[1],top-(.004 if ERK else .052)),th,.012+of)[2];P0.append(c+[0,0,.004+.0008*i]);ds.append(np.array([d[0]*.088,d[1]*.088,(z-c[2])]));o.append([g*.35,.05,1]);Ls.append((.112-.016*abs(an-35)/60)*o_);gs.append(.0165*o_)
        tuyler_(s,list(zip(P0,ds)),np.array(o),Ls,gs,s.wt([top-.12]),TY,.10,.004)
    p=frontpt(s,top-.158,0,.020+of*1.2);W=s.wt([p[1]]);s.stud(p,[0,0,1],W,GM,.0125*o_,.8,18);s.ringp(p,[0,0,1],.0155*o_,SG,W,.0034*o_)
    for i in range(3):
        for g in(-1,1):s.torso_plate(y+.045+.040*i,y+.092+.040*i,g*4*D,g*78*D,.013+of*.8+.0022*i,LV,SG,7,26,None,.0024,'tblr',(lambda q,g=g:.030*q*g,lambda q,g=g:.036*q*g))
    # boyun: gerdanlık ve ensede yükselen siyah tüy yaka
    s.collar(s.hm-.036,s.hm+.030,0,.006,.009,DR,SG,5,34);p=frontpt(s,s.hm-.004,0,.012);s.stud(p,[0,0,1],s.bone(p[None],Neck=1.),GM,.0085,.8,14)
    n=a['Neck'];K_=[];o=[];Ls=[]
    for an in np.linspace(22,158,11):r=an*D;K_.append((n+np.array([np.cos(r)*.062,-.030+.012*np.sin(r),-.030-.030*np.sin(r)])*(1.45 if ERK else 1),[np.cos(r)*.95,.95+.35*np.sin(r),-.55*np.sin(r)-.12]));o.append([-np.cos(r)*.6,.15,1]);Ls.append((.130+.055*np.sin(r))*(1.2 if ERK else 1))
    tuyler_(s,K_,np.array(o),Ls,.0150,s.bone(n[None],Spine2=.7,Neck=.3),TY,.35,.004)
    # sağ omuz: yukarı ve dışa açılan yedi bıçak tüy
    for S,yon in(('Right',1),('Left',-1)):
        g=s.L[S]['sg'];A_=s.L[S]['A'];Wb=s.bone(A_[None],**{S+'Shoulder':.55,S+'Arm':.45});P,Wd,d=s.dome(S,[(4,58,.010,LV)],LV,SG,size=1.35 if ERK else .85,er=.0044 if ERK else .0030,psi=150 if ERK else 140,off=.020 if ERK else .010)[0]
        if yon>0:
            for kat,(m_,L0,gn) in enumerate(((7,.285,.0230),(6,.190,.0200))):
                K_=[];o=[];Ls=[]
                for i,an in enumerate(np.linspace(100,8,m_)):r=an*D;K_.append((A_+np.array([g*(.006+.010*kat),.034-.004*i,-.020+.014*kat])*o_,[g*(np.cos(r)+.22),np.sin(r)+.10,-.42+.16*kat]));o.append([g*.1,.25,1]);Ls.append(L0*(1.22 if ERK else 1)*(1-.30*abs(i-1.5)/m_))
                tuyler_(s,K_,np.array(o),Ls,gn*(1.25 if ERK else 1),Wb,TY if kat==0 else TYk,.30,.006,16)
            q=A_+np.array([g*.024,.042,.030])*o_;s.stud(q,[g*.5,.5,1],Wb,GM,.0150,.8,18);s.ringp(q,[g*.5,.5,1],.0185,SG,Wb,.0042)
        else:
            for kat in range(4):
                K_=[];o=[];Ls=[]
                for an in np.linspace(-62,72,7):r=an*D;out=np.array([g*np.cos(r),0,np.sin(r)]);K_.append((A_+out*(.046+.004*kat)*(1.45 if ERK else 1)+[g*.004,(.034-.040*kat)*o_,-.006],out*(.40-.06*kat)+[0,-1,0]));o.append(out+[0,.35,0]);Ls.append((.100-.006*kat)*o_)
                tuyler_(s,K_,np.array(o),Ls,.0165*(1.5 if ERK else 1),s.bone(A_[None],**{S+'Shoulder':.40-.1*kat,S+'Arm':.60+.1*kat}),TY,.30,.004,10)
    # kemer ve etek: önde dar kızıl kumaş, arkada iki uzun kuyruk; yanlar açık
    s.belt(y+.018,.030 if not ERK else .046,.014+of*.9,DR,SG,SG,None,.012);p=frontpt(s,y+.016,0,.022+of*1.3);Wp=s.wt([y]);s.stud(p,[0,0,1],Wp,GM,.0150,.7,18);s.ringp(p,[0,0,1],.0185,SG,Wp,.0040)
    for g in(-1,1):tuyler_(s,[(p+[g*.012,0,.002],[g*np.cos(q*D),np.sin(q*D),-.22]) for q in(38,14,-12,-36)],[0,0,1],[.070,.092,.092,.066],.0105,Wp,TY,.05,.004,10)
    def sar(c0,w,l,p_,uc,n=26,m=12,off=.016,fl=.05,lg=.42):
        k=len(s.parts);s.skirt(y+.012,y-l,(c0-w)*D,(c0+w)*D,fl,p_,SG,n,m,off=off,leg=lg,mid=True,shin=.12,er=.0022,cut=uc,wave=.006);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,n)**1.5,m)
    if ERK:
        # uzun, yanları kapalı savaş paltosu
        bo=min(1.,(y+.02)/.955);sar(0,14,.62*bo,KI,lambda q:.10*np.abs(q)**1.2,off=.034);[sar(g*62,42,.66*bo,KS,(lambda q,g=g:.05-.10*g*q*(g*q<0)+.030*np.cos(q*9.4)),30,24,.026,.10) for g in(-1,1)];[sar(g*140,42,.86*bo,KS,(lambda q,g=g:.20*np.clip(-g*q,0,1)+.030*np.cos(q*9.4)),34,26,.030,.13) for g in(-1,1)];sar(180,18,.70*bo,KI,lambda q:-.10*(1-np.abs(q)),24,12,.044,.11)
    else:
        sar(0,13,.60,KI,lambda q:.10*np.abs(q)**1.2);sar(150,27,.62,KS,lambda q:.20*(1+q)/2-.0,28,16,.020,.085);sar(210,27,.62,KS,lambda q:.20*(1-q)/2,28,16,.020,.085);sar(180,17,.48,KI,lambda q:-.10*(1-np.abs(q)),24,12,.030,.075)
    for g in(-1,1):
        for kat in range(3):
            K_=[];o=[];Ls=[]
            for c0 in np.linspace(48,122,6-kat):
                q=t.pos(np.array([s.ty(y+.012-.012*kat)]),np.array([g*c0*D]),t.r(np.array([s.ty(y+.012-.012*kat)]),np.array([g*c0*D]))+(.012 if not ERK else .034)+.006*(2-kat))[0];out=np.array([np.sin(g*c0*D),0,np.cos(c0*D)]);K_.append((q,out*.34+[0,-1,0]));o.append(out+[0,.3,0]);Ls.append((.205,.150,.095)[kat])
            tuyler_(s,K_,np.array(o),Ls,(.0215,.0200,.0180)[kat],s.bone(t.C[:1],Hips=.45,**{('Left' if g>0 else 'Right')+'UpLeg':.55}),(TY,TYk,TY)[kat],.22,.005,12)
    # kollar: uzun deri eldiven, ön kolda üç bıçak
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];eldiven(s,S,DR,SG,tb.elbow*.52,off=.0035);s.bracer(S,LV,SG,off=.0085+of*.45,ridge=.008,flare=.010,cut=(lambda q:-.055*np.exp(-((q-.5)/.2)**2),lambda q:0*q));ax=unit(s.L[S]['Hn']-s.L[S]['F'])
        for u,l_ in((.045,.120),(.085,.098),(.125,.074)):
            l_=l_*(1.25 if ERK else 1);b=s.at(S,u,95,.010+of*.6);dn=unit(b-(s.L[S]['F']+ax*((b-s.L[S]['F'])@ax)));s.kanatcik([b+ax*.010,b+dn*l_*.40-ax*l_*.35,b+dn*l_*.42-ax*l_],.0120,s.bone(b[None],**{S+'ForeArm':1.}),TY,np.cross(ax,dn),12,7,.003,.004,None,uc=.8)
    # bacak: diz üstü çizme, ince tüy dizlik
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['leg'];None if ERK else cizme(s,S,DR,SG,tb.knee-.155,off=.0035,top_cut=.050);K.greave(s,S,LV,SG,off=.0050+of*.35,ridge=.012,top=.020,bot=.05,span=74,cut=(lambda q:-.075*np.clip(1-np.abs(q),0,1)**1.4,lambda q:.02*np.abs(q)))
        c0=tb.pos(np.array([tb.knee-.01]),np.array([0.]),tb.r(np.array([tb.knee-.01]),np.array([0.]))+.016+of*.5)[0];Wk=s.bone(c0[None],**{S+'UpLeg':.45,S+'Leg':.55});tuyler_(s,[(c0+[q*.010,-.018,-.004-.004*abs(q)],[q*.50,1.,.10-.10*abs(q)]) for q in(-2,-1,0,1,2)],[0,0,1],[.055,.082,.105,.082,.055],.0125,Wk,TY,.12,.004,10);s.stud(c0+[0,-.014,.006],[0,0,1],Wk,GM,.0085,.8,12)
        s.strap(tb,s.L[S]['ml'],S+'leg',tb.knee-.215,.016,.004,DR,SG);s.sabaton(S,LV,SG,.0025,4,70,.0020)
    s.ayak_ince(.80,.86)
if __name__=='__main__':uret('nin',50,giy)
