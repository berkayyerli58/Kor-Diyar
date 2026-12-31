"""Savaşçı 50 · Kadim Ejderha: pul göğüs, göğüste ejderha kalbi, solda ejderha başı, sağda katlı kanat omuzluk, uzun pul etek."""
from kit import *
LAC,LAC2,ALT,ALT2,KOR='1c2c4e','0f1830','c39a4a','8a6428','58c8ff'
EJDER=[.76,24]
def ejder_boya():
    """Kaynak dokunun ışık-gölgesi korunur; pul takım rengine, boynuz ve karın levhaları altına, dişler eski kemiğe döner. Yalnız göz ışır."""
    ana,al,ko,dis,agiz=C('2c4f94'),C('d8ac54'),C(KOR),C('cdb994'),C('5a1218')
    def f(p,c,rm):
        mx,mn=c.max(1),c.min(1);s_=(mx-mn)/np.maximum(mx,.02);pembe=(c[:,0]-np.maximum(c[:,1],c[:,2]*.80))/np.maximum(mx,.02);x,y=p[:,0],p[:,1]
        L=(mx/.40)[:,None];pul_=ana*np.clip(L,.10,2.4)**1.25;pul_=pul_*(1-.45*ss(.55,.95,mx))[:,None]+al*(.55*ss(.55,.95,mx)*L[:,0]*.62)[:,None];alt=al*np.clip(mx/.52,.12,1.9)[:,None]**1.2
        g=ss(.27,.17,s_)[:,None];r=pul_*(1-g)+alt*g;M=np.full(len(p),.88);R=np.clip(rm[:,1]*.72,.20,.75);E=np.zeros((len(p),3))
        yer=(y<.262)&(y>.045)&(x<-.335);d=(ss(.50,.66,mx)*ss(.42,.28,s_)*yer)[:,None];r=r*(1-d)+dis*np.clip(mx/.80,.3,1.1)[:,None]*d;M*=1-d[:,0];R=R*(1-d[:,0])+.34*d[:,0]
        a=(ss(.22,.42,pembe))[:,None];r=r*(1-a)+agiz*np.clip(mx/.62,.2,1.3)[:,None]*a;M*=1-a[:,0];R=R*(1-a[:,0])+.30*a[:,0]
        go=ss(.026,.013,np.hypot((x+.421)*.9,y-.281));w=go*ss(.16,.34,np.maximum(pembe,ss(.86,.97,mx)*.4));r=r*(1-w)[:,None]+(ko*.8+.2)*w[:,None];E=(ko*(1.05*w*np.clip(mx,.3,1))[:,None]);return np.clip(r,0,1),R,M,E
    return f
def giy(s):
    KIZ=s.cls=='spi';o_=.60 if KIZ else 1.
    if KIZ:s.bacak_ince(.97,.90,.82,.87)
    else:s.bel_ince(.12,.11)
    y,a,top=s.anc();t=s.t;hm=s.hm
    LV=levha(LAC,ALT,None,rough=.34);SC=pul('2a4886',ALT,.050,.28,sivri=.85,sirt=.9);SCk=pul('24407a',ALT,.032,.30,sivri=.8,sirt=.8);IC=kumas('141a2c',None,koyu=.4);AL=cizili_metal(ALT,.26,koyu=.5);ALp=cizili_metal(ALT,.26,koyu=.35,uc='f0d898');BOY=cizili_metal('3a3f4c',.30,halka=.011,koyu=.45,uc='e6cf98',uca=.5);TR=cizili_metal('b48a40',.28,koyu=.75);DR=deri('241a16')
    if not KIZ:
        for S in LR: s.L[S]['leg'].R*=.82
        s.under(IC,IC,kumas('10131e',None,koyu=.45),deri('17130f',dikis=False))
        # göğüs: alttan üste örten geniş pul kuşakları
        for k in range(6):
            h=(top-y-.03)/6;y1=top-h*k;yy=y1-h*1.42;s.torso_plate(yy,y1,-180*D,180*D,.020+.0016*(5-k)+(.010 if k<3 else 0),SC,None,7,72,lambda q,f,k=k:.007*f**2+(.016*np.exp(-((np.abs(q)-.17)/.10)**2)*(1 if k<3 else .2)),.003,'',(lambda q:0*q,lambda q:-.030*np.exp(-(q/.10)**2)))
        s.torso_plate(top-.045,hm-.004,-180*D,180*D,.014,SCk,TR,8,60,None,.0034,'t')
    # göğüs kemeri: kalbi tutan iki kanat biçimli altın levha
    def isle(c):
        W,H=c.W/2,c.H;return dal(W*.20,H*.52,-14,W*.95,.0052,-1)+dal(W*.18,H*.60,38,W*.62,.0044,1)
    if not KIZ:
        s.torso_plate(top-.185,top-.012,-86*D,86*D,.044,levha(LAC,ALT,isle,rough=.32,gen=.010,cift=True),TR,20,52,lambda q,k:.020*np.exp(-((np.abs(q)-.40)/.24)**2-((k-.45)/.32)**2)+.010*np.exp(-(q/.10)**2),.0042,'tblr',(lambda q:-.030*np.exp(-(q/.22)**2)-.020*np.abs(q)**4,lambda q:.085*np.abs(q)**1.4-.030*np.exp(-(q/.12)**2)+.012*np.cos(q*18)*(np.abs(q)>.25)))
        s.torso_plate(top-.20,top-.012,100*D,260*D,.040,levha(LAC,ALT,isle,rough=.34),TR,16,44,lambda q,k:.012*np.exp(-((np.abs(q)-.35)/.2)**2),.0040,'tblr',(lambda q:-.02*np.abs(q)**4,lambda q:.06*np.abs(q)**1.5-.05*np.exp(-(q/.16)**2)))
    else:
        PK=pul('2a4886',ALT,.026,.26,sivri=.85,sirt=.9);kiz_taban(s,PK,deri('17130f',.45,False));s.corset(y+.026,top-.050,PK,TR,.0100,.048,low=.050,back=.13,bust=.012,er=.0034,lace=cizili_metal('c39a4a',.4,0.,koyu=.8))
        # korsenin iki yanından göğse tırmanan altın kaburga ve sırt kayışı
        for g in(-1,1):
            for x0,x1,h0,h1 in((10,30,.040,.215),(34,58,.036,.190)):
                u=np.linspace(0,1,16);L=np.array([frontpt(s,y+h0+(h1-h0)*q,g*(x0+(x1-x0)*q**1.4),.0135) for q in u]);s.trim(L,np.concatenate([s.wt([v[1]]) for v in L]),TR,.0030,out=np.stack([np.sin(g*(x0+(x1-x0)*u**1.4)*D),0*u,np.cos((x0+(x1-x0)*u**1.4)*D)],1),sides=5)
    # ejderha kalbi ve onu kavrayan pençeler
    p=frontpt(s,top-.118,0,.024) if KIZ else frontpt(s,top-.115,0,.066);W=s.wt([p[1]]);s.stud(p-[0,0,.004],[0,.05,1],W,isik(tas(KOR),KOR,.95,lambda c,H:.55+.45*nz(c,.012)),.030*o_,.62,26);s.ringp(p,[0,.05,1],.034*o_,TR,W,.0062*o_,30)
    for g in(-1,1):
        for pts,gn in (((( .030,.012),(.085,.050),(.140,.052),(.182,.020)),.0135),(((.034,-.004),(.090,.004),(.142,-.022),(.168,-.066)),.0125),(((.026,-.022),(.060,-.052),(.092,-.098),(.088,-.150)),.0110)):
            L=np.array([p+[g*x_*o_,y_*o_*(1 if y_<0 else .55),0] for x_,y_ in pts]);L[:,2]=[frontpt(s,q[1],np.degrees(np.arctan2(q[0]-t.C[0,0],.115 if KIZ else .135)),(.018 if KIZ else .060)+.010*o_*(i in(1,2)))[2] for i,q in enumerate(L)];s.kanatcik(L,gn*o_,s.wt([L[1,1]]),ALp,[g*.25,.08,1],18,7,.005,.011,None,uc=.75,bel=.25)
    # belde pençe toka ve pullu kuşak
    s.torso_plate(y+(.012 if KIZ else .022),y+(.052 if KIZ else .098),-np.pi,np.pi,.017 if KIZ else .040,levha(LAC2,ALT,lambda c:[],rough=.36,gen=.010,cift=True),TR,5,64,edges='tb',er=.0040);p2=frontpt(s,y+.032,0,.026) if KIZ else frontpt(s,y+.058,0,.050);W2=s.wt([y+.05]);s.stud(p2,[0,0,1],W2,isik(tas(KOR),KOR,.7,lambda c,H:.5+.4*nz(c,.012)),.019*(.75 if KIZ else 1),.6,20);s.ringp(p2,[0,0,1],.023*(.75 if KIZ else 1),TR,W2,.0052*o_)
    for g in(-1,1):
        for dy,l_,cu in((.020,.110,.018),(.0,.125,0),(-.020,.110,-.018)):l_=l_*(.70 if KIZ else 1);s.boynuz([p2+[g*.020*o_,dy*.6*o_,.004],p2+[g*l_*.55,(dy+cu)*o_,.002],p2+[g*l_,(dy*.6+cu*1.5)*o_,-.030]],.0088*(.7 if KIZ else 1),W2,ALp,.7,8,[0,0,1],14)
    # etek: önde sivri nakışlı kumaş, yanlarda dize inen üç katlı pul levha, arkada kuyruk
    nak=lambda c:tirman(c,4 if c.W>.35 else 2,.38,.0048,ust=.12)
    KU=kumas('182440',nak,ALT,'0e1526',.78,.0022,.10,bgen=.022);k0=len(s.parts)
    if not KIZ:
        q_=s.skirt(y+.045,y-.62,-17*D,17*D,.050,KU,TR,26,13,off=.036,leg=.5,mid=True,shin=.15,er=.0036,cut=lambda q:.13*np.abs(q)**1.2-.0);s.parts[k0]['kumas']=np.repeat(np.linspace(0,1,26)**1.5,13)
        k0=len(s.parts);s.skirt(y+.045,y-.74,132*D,228*D,.150,KU,TR,30,24,off=.034,leg=.42,mid=True,shin=.20,wave=.010,er=.0040,cut=lambda q:.22*np.abs(q)**1.1-.10*np.exp(-(q/.10)**2)+.05*np.cos(q*3.1416*3)*.6);s.parts[k0]['kumas']=np.repeat(np.linspace(0,1,30)**1.5,24)
        for g in(-1,1):
            for L_,w_,of,fl in((.46,25,.020,.050),(.335,27,.030,.046),(.205,29,.040,.040)):s.skirt(y+.048,y-L_,(g*66-w_)*D,(g*66+w_)*D,fl,SC,TR,16,18,off=of,leg=.62,er=.0046,cut=lambda q:-.075*np.clip(1-np.abs(q),0,1)**1.2+.012*np.cos(q*9.42))
            for L_,w_,of in((.255,11,.046),(.16,11,.056)):s.skirt(y+.046,y-L_,(g*29-w_)*D,(g*29+w_)*D,.036,LV,TR,11,11,off=of,leg=.6,er=.0040,cut=lambda q:-.055*(1-np.abs(q)))
    else:
        def et(c0,w,l,uc,off,fl,n=26,m=16):
            k0=len(s.parts);s.skirt(y+.020,y-l,(c0-w)*D,(c0+w)*D,fl,KU,TR,n,m,off=off,leg=.42,mid=True,shin=.14,er=.0026,cut=uc,wave=.008);s.parts[k0]['kumas']=np.repeat(np.linspace(0,1,n)**1.5,m)
        et(0,11,.56,lambda q:.12*np.abs(q)**1.2,.018,.045,26,11);et(180,46,.58,lambda q:.20*np.abs(q)**1.2+.03*np.cos(q*9.4),.020,.110,30,26)
        SE=pul('2a4886',ALT,.036,.26,sivri=.85,sirt=.9)
        for g in(-1,1):
            for L_,w_,of,fl in((.235,30,.014,.040),(.165,33,.021,.036),(.095,36,.028,.030)):s.skirt(y+.022,y-L_,(g*80-w_)*D,(g*80+w_)*D,fl,SE,TR,13,18,off=of,leg=.60,er=.0032,cut=lambda q:-.055*np.clip(1-np.abs(q),0,1)**1.2+.010*np.cos(q*9.42))
    # yaka: arkada yükselen pullu yakalık ve sırt dikenleri
    if not KIZ:
        s.collar(top-.030,hm+.020,48*D,.026,.052,SCk,TR,9,40,cut=lambda q:.030*np.exp(-(q/.45)**2)-.004)
        for i,(yy,l_) in enumerate(((top+.010,.085),(top-.06,.105),(top-.13,.110),(top-.20,.095),(top-.27,.075))):
            b=s.t.pos(np.array([min(s.ty(yy),s.t.len*.97)]),np.array([np.pi]),s.t.r(np.array([min(s.ty(yy),s.t.len*.97)]),np.array([np.pi]))+.038)[0];s.boynuz([b+[0,0,.012],b+[0,.018,-l_*.55],b+[0,.060,-l_]],.0165,s.wt([min(yy,s.hip+.38)]),BOY,.55,9,[1,0,0],14)
    else:
        s.collar(hm-.034,hm+.014,0,.006,.009,deri('1a1420',.45,True,'c39a4a'),TR,5,34);q=frontpt(s,hm-.012,0,.012);s.stud(q,[0,0,1],s.bone(q[None],Neck=1.),isik(tas(KOR),KOR,.8,lambda c,H:.5+.4*nz(c,.012)),.0085,.8,14)
        n_=a['Neck']
        for an in np.linspace(24,156,9):r=an*D;l_=.085+.055*np.sin(r)**2;b=n_+np.array([np.cos(r)*.078,-.040,-.030-.044*np.sin(r)]);e=unit(np.array([np.cos(r)*.75,1.,-.50*np.sin(r)-.08]));s.boynuz([b,b+e*l_*.5-[0,0,.010],b+e*l_+[0,.010,0]],.0085,s.bone(b[None],Spine2=.88,Neck=.12),BOY,.7,8,n=12)
    # sol omuz: ejderha başı (ejder_bas.py: kullanıcının sağladığı modelden, takım rengine boyanır)
    Lw=s.L['Left'];M=dondur(0,-58,0)@dondur(0,0,EJDER[1]);kon=Lw['A']+np.array([.010,.022,.002] if KIZ else [.018,.030,.004]);eo=.60 if KIZ else EJDER[0]
    P,Wd,d=s.dome('Left',[(0,74,.018,SCk)],SCk,TR,size=.86 if KIZ else 1.25,er=.0034 if KIZ else .0046,psi=165,off=.012 if KIZ else .018)[0]
    s.kapla('/root/isler/kostum/parca/ejder.npz',lambda q:((q-np.array([-.170,.232,0]))*[-1,1,-1]*eo)@M.T+kon,lambda W_:s.bone(W_,LeftShoulder=.45,LeftArm=.55),ejder_boya(),1.55)
    # sağ omuz: katlı kanat
    Rw=s.L['Right'];P,Wd,d=s.dome('Right',[(0,70,.020,levha(LAC,ALT,lambda c:dal(c.W*.06,c.H*.78,-50,c.H*.8,.0050,1),rough=.33,gen=.012,cift=True))],SCk,TR,size=.92 if KIZ else 1.45,er=.0036 if KIZ else .0050,psi=160,off=.014 if KIZ else .022)[0]
    ko=Rw['A']+(np.array([-.012,.040,-.012]) if KIZ else np.array([-.020,.062,-.015]));kb_=.80 if KIZ else 1.;Wr=s.bone(ko[None],RightShoulder=.55,RightArm=.45);zar=levha('162a58','2c4a88',lambda c:[yay([[c.W*q,0],[c.W*(q*.6),c.H]],.0022,.0008) for q in(.12,.26,.40)],'6a92d8',.42,.004,.75);par=[]
    for i,(an,L_) in enumerate(((104,.235),(122,.285),(141,.300),(161,.270),(182,.215))):
        L_=L_*kb_;r=an*D;e=np.array([np.cos(r),np.sin(r),-.30-.05*i]);e=unit(e);n_=np.array([0,0,1.]);yan=unit(np.cross(e,n_));b=ko+np.array([-.010*i,-.008*i,-.006*i]);L=egri([b,b+e*L_*.52+yan*-.030,b+e*L_+yan*.022],16);par.append(L);s.boynuz(L,.0125*(.78 if KIZ else 1),Wr,BOY,.8,9,[0,0,1],16,.7)
    for i in range(4):
        A_,B_=par[i],par[i+1];tt=np.linspace(0,1,14)[:,None];qq=np.linspace(0,1,8)[None];ia=np.clip((tt*(1-.30*np.sin(np.pi*qq)))*15,0,15);f0=lambda L:np.stack([np.interp(ia,np.arange(16),L[:,k]) for k in range(3)],-1);P=f0(A_)*(1-qq[...,None])+f0(B_)*qq[...,None];P[...,2]-=.012*np.sin(np.pi*qq)*np.sin(np.pi*tt*.9);s.plate(P,np.repeat(Wr,14*8,0),zar,None,out=np.broadcast_to([0,0,1.],P.shape))
    s.stud(ko+[-.004,.0,.030],[-.3,.35,1],Wr,isik(tas(KOR),KOR,.7,lambda c,H:.5+.4*nz(c,.012)),.019*(.75 if KIZ else 1),.65,20);s.ringp(ko+[-.004,.0,.030],[-.3,.35,1],.0235*(.75 if KIZ else 1),TR,Wr,.0055*(.75 if KIZ else 1))
    # kollar
    for S in LR:
        k0=len(s.parts)
        if KIZ:s.lames(S,2,[SCk,LV],TR,.020,.085,.014,.012,84,.0030,.014);eldiven(s,S,deri('1a1420',.45,True,'c39a4a',.25),TR,s.L[S]['arm'].elbow*.62,off=.0035)
        else:s.lames(S,4,[SCk,LV],TR,.04,.19,.018,.014,96,.0040,.014)
        s.bracer(S,levha(LAC,ALT,lambda c:dal(c.W*.10,c.H*.80,-72,c.H*.85,.0042,1),rough=.33,gen=.010,cift=True),TR,off=.0085 if KIZ else .016,ridge=.012*(.8 if KIZ else 1),flare=.012 if KIZ else .022,cut=(lambda q:-.050*np.exp(-((q-.5)/.22)**2),lambda q:.0*q))
        tb=s.L[S]['arm'];g=1 if S=='Left' else -1
        for u,l_ in((.055,.120),(.105,.100),(.150,.078)):
            l_=l_*(.80 if KIZ else 1);b=s.at(S,u,92,.011 if KIZ else .022);ax=unit(s.L[S]['Hn']-s.L[S]['F']);dn=unit(b-(s.L[S]['F']+ax*((b-s.L[S]['F'])@ax)));s.kanatcik([b-ax*.012,b+dn*l_*.45-ax*l_*.30,b+dn*l_*.55-ax*l_*1.02],.0125 if KIZ else .0165,s.bone(b[None],**{S+'ForeArm':1.}),ALp,np.cross(ax,dn),12,7,.005,.006,None,uc=.8)
    # bacaklar
    if not KIZ:
        for S in LR:
            s.cuisse(S,SCk,TR,off=.006,span=112,t0=.12,t1=.06);s.greave(S,levha(LAC,ALT,lambda c:dal(.004,c.H*.10,70,c.H*.42,.0048,1)+dal(.004,c.H*.44,70,c.H*.36,.0042,1),rough=.33,gen=.012,cift=True),TR,off=.010,ridge=.012,top=.030,cut=(lambda q:-.070*np.clip(1-np.abs(q),0,1)**1.3,lambda q:-.02*np.abs(q)))
            s.knee(S,LV,TR,.013,.062);k_=s.L[S]['leg'].knee;tb=s.L[S]['leg'];c0=tb.pos(np.array([k_]),np.array([0.]),tb.r(np.array([k_]),np.array([0.]))+.026)[0];Wk=s.bone(c0[None],**{S+'UpLeg':.45,S+'Leg':.55});s.boynuz([c0-[0,.012,.012],c0+[0,.022,.030],c0+[0,.080,.034]],.0170,Wk,ALp,.75,9,[1,0,0],14)
            for g in(-1,1):s.boynuz([c0+[g*.022,-.012,-.012],c0+[g*.044,.010,.004],c0+[g*.056,.055,-.004]],.0105,Wk,ALp,.75,8,[1,0,0],12)
            s.sabaton(S,LV,TR,.008,5,86,.0030);b=s.b;m=b.group(S+'Toe') if b.group(S+'Toe').any() else b.group(S+'Foot');q=b.P[m];zf=np.percentile(q[:,2],99);xm=np.median(q[q[:,2]>zf-.05][:,0]);Wt=s.bone(q[:1],**({S+'ToeBase':1.} if S+'ToeBase' in b.bones else {S+'Foot':1.}))
            for g,l_ in((-1,.060),(0,.078),(1,.060)):s.boynuz([[xm+g*.026,.034,zf-.030],[xm+g*.031,.040,zf+.012],[xm+g*.034,.006,zf-.030+l_+.012]],.0115,Wt,ALp,.8,9,[1,0,0],12)
    else:
        CK=pul('22407a',ALT,.024,.28,sivri=.85,sirt=.8)
        for S in LR:
            tb=s.L[S]['leg'];cizme(s,S,CK,TR,tb.knee-.150,off=.0065,top_cut=.050);K.greave(s,S,levha(LAC,ALT,lambda c:dal(.003,c.H*.12,70,c.H*.5,.0036,1),rough=.30,gen=.008,cift=True),TR,off=.0085,ridge=.012,top=.026,bot=.05,span=76,cut=(lambda q:-.075*np.clip(1-np.abs(q),0,1)**1.4,lambda q:-.02*(1-np.abs(q))))
            c0=tb.pos(np.array([tb.knee-.012]),np.array([0.]),tb.r(np.array([tb.knee-.012]),np.array([0.]))+.017)[0];Wk=s.bone(c0[None],**{S+'UpLeg':.45,S+'Leg':.55});s.boynuz([c0-[0,.016,.008],c0+[0,.020,.020],c0+[0,.074,.018]],.0120,Wk,ALp,.75,9,[1,0,0],14)
            for g in(-1,1):s.boynuz([c0+[g*.014,-.010,-.006],c0+[g*.030,.012,.004],c0+[g*.038,.050,-.004]],.0075,Wk,ALp,.75,8,[1,0,0],12)
            s.stud(c0+[0,-.018,.004],[0,0,1],Wk,isik(tas(KOR),KOR,.8,lambda c,H:.5+.4*nz(c,.012)),.0085,.8,12);s.strap(tb,s.L[S]['ml'],S+'leg',tb.knee-.205,.014,.004,deri('241a16'),TR);s.sabaton(S,LV,TR,.0028,4,74,.0022)
    s.ayak_ince(.80,.88)
if __name__=='__main__':uret('war',50,giy)
