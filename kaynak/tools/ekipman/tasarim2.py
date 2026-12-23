"""Sv. 25-50 zırhları. Her kademenin gövde biçimi ayrıdır: kürk, kabuk, ayna levha, buz, ağır plaka, güneş.
python3 tasarim2.py ÇIKTI KAYNAK [war4 mag7 ...]"""
from tasarim import *
R=np.random.default_rng(11)
def fur(base,tip):
    b,t=B.C(base),B.C(tip)
    def f(c):
        n=B.noise(c.h,c.w,c.ppm*.02,c.rng);st=cv2.GaussianBlur(c.rng.random((c.h,c.w)).astype(np.float32),(0,0),sigmaX=.7,sigmaY=11);st=(st-st.mean())/(st.std()+1e-6)
        k=c.v/c.H; col=B.mixc(B.flat(c.h,c.w,b),t,B.ss(.25,1.,k))*np.clip(.62+.34*k+.16*st+.2*(n-.5),.15,1.6)[...,None]; return col,np.clip(.86-.05*st,.5,.98),np.zeros_like(n),st*.9
    return f
def web(base,thread,scale=.10,band=.03,shade=.2):
    """Koyu ipek üstünde ağ deseni."""
    b,t=B.C(base),B.C(thread); u=M.cloth(base,None,thread,.07,.62,shade,band)
    def f(c):
        col,R_,M_,H=u(c); gx=(c.x/scale+.5)%1-.5; gy=(c.v/scale)%1-.5; r=np.hypot(gx,gy); a=np.arctan2(gy,gx); s=np.abs(((a/(2*np.pi)*8)%1)-.5)*r*.8; L=B.ss(.014,.004,np.abs(s-.0) if False else np.minimum(s,1)); sag=r*(1+.10*np.cos(a*8)); L=np.maximum(L,B.ss(.10,.03,np.abs((sag*7)%1-.5))*B.ss(.72,.6,r)); L=L*.75
        return B.mixc(col,t*.8,L),np.clip(R_-L*.25,.2,.95),M_+L*.3,H+L*.7
    return f
class S2(Suit):
    def join(s,k):
        """Aynı boyalı küçük parçaları tek parçada toplar; dokuyu paylaşırlar."""
        q=s.parts[k:]
        if len(q)<2: return
        o=0;I=[]
        for p in q: I.append(p['I']+o);o+=len(p['P'])
        d=dict(q[0]);d.update(P=np.concatenate([p['P'] for p in q]),N=np.concatenate([p['N'] for p in q]),UV=np.concatenate([p['UV']-p['UV'].min(0) for p in q]),A=np.concatenate([p['A'] for p in q]),I=np.concatenate(I),ortak=True); s.parts[k:]=[d]
    def leaf(s,c,d,o,l,w,W,paint,n=7,curl=.0,cup=.35,side=0.,lift=0.):
        """Tüy, tutam ya da yaprak: kökü c, yönü d, yüzü o."""
        d=unit(np.asarray(d,float));o=unit(np.asarray(o,float)-d*(np.asarray(o,float)@d));x=np.cross(d,o);t=np.linspace(0,1,n)[:,None];q=np.linspace(-1,1,5)[None];wd=w*np.sin(np.pi*np.clip(t*.84+.14,0,1))**.75
        P=c+d*(t*l)[...,None]+x*(q*wd+side*t**2)[...,None]+o*(lift+curl*t**2-cup*w*q**2)[...,None]; s.grid(P,np.stack([(q+1)*w*np.ones_like(t),t*l*np.ones_like(q)],-1),np.repeat(np.asarray(W).reshape(1,-1),n*5,0),paint,out=np.broadcast_to(o,P.shape))
    def ruff(s,y0,y1,th0,th1,paint,l=.09,w=.020,rows=3,n=26,off=.012,fall=1.1,arm=None):
        """Gövdenin çevresini saran kürk."""
        k=len(s.parts)
        for r in range(rows):
            for i in range(n):
                th=(th0+(th1-th0)*(i+.5*(r%2)+R.uniform(-.2,.2))/n)*D; y=y0+(y1-y0)*(r+R.uniform(0,.4))/rows; t=np.array([np.clip(s.ty(y),0,s.t.len)]);h=np.array([th]); rr=s.t.r(t,h); p=s.t.pos(t,h,rr+off+.004*r)[0]; o=unit((s.t.pos(t,h,rr+.2)-s.t.pos(t,h,rr))[0]); L=l*R.uniform(.8,1.2)
                s.leaf(p,o*(.75/fall)+np.array([R.uniform(-.25,.25),-fall*.8,0]),o+[0,.6,0],L,w*R.uniform(.8,1.15),s.wt([y]),paint,6,curl=-L*.12,side=R.uniform(-.012,.012))
        s.join(k)
    def shfur(s,S,paint,a0=8,a1=70,rows=4,l=.10,w=.022,off=.02,psi=150):
        """Omzu örten kürk."""
        q=s.dome(S,[(a0,a1,.004,None)],M.leather('2a2019',False),None,off=off,n=rows+1); P,W,d=q[0]; k=len(s.parts)
        for r in range(rows+1):
            for j in range(r%2,P.shape[1],2):
                o=d[r,j]; dn=unit(np.array([0,-1.,0])+o*.55+R.normal(0,.10,3)); L=l*R.uniform(.8,1.25); s.leaf(P[r,j]-o*.004,dn,o,L,w*R.uniform(.85,1.2),W[r,j],paint,6,curl=-L*.1,side=R.uniform(-.014,.014),lift=.006*(rows-r)*.6)
        s.join(k); return P,W,d
    def cape(s,y0,y1,half,off,flare,paint,edge,n=30,m=22,er=.0045,wave=.012,cut=None,shin=.3):
        """Omuzdan inen pelerin."""
        b=s.b;TH=np.pi+np.linspace(-half,half,m)[None]*D*np.ones((n,1));k=np.linspace(0,1,n)[:,None]*np.ones((1,m));q=np.linspace(-1,1,m)[None]*np.ones((n,1)); Y=y0+(y1-y0+(cut(q) if cut else 0))*k; hip=s.hip
        r=s.t.r(np.clip(s.ty(np.maximum(Y,hip-.05)),0,s.t.len*.97),TH); c=np.stack([np.full_like(Y,s.t.C[0,0]),Y,np.interp(np.maximum(Y,hip),s.t.C[:,1],s.t.C[:,2])],-1); d=np.stack([np.sin(TH),0*TH,np.cos(TH)],-1)
        T=b.tris(b.group('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','Hips','Spine')); g=rays(c.reshape(-1,3),d.reshape(-1,3),T,.4).reshape(n,m); r=np.maximum(r,np.where(np.isnan(g),0,g)); r=np.maximum.accumulate(r,0); r=gaussian_filter1d(gaussian_filter1d(r,2.2,axis=0,mode='nearest'),1.6,axis=1,mode='nearest')+off+flare*k**1.35+wave*np.sin(q*9.4)*k
        P=c+d*r[...,None]; A=s.wt(np.maximum(Y,hip)).reshape(-1,len(b.bones)); f=ss(hip+.05,hip-.35,Y).reshape(-1)[:,None]*.62; sd=(.5+.42*np.clip(np.sin(TH)*1.2,-1,1)).reshape(-1); sh=(shin*ss(.6,1,k)).reshape(-1); L=s.bone(P,LeftUpLeg=sd*(1-sh),RightUpLeg=(1-sd)*(1-sh),LeftLeg=sd*sh,RightLeg=(1-sd)*sh)
        return s.plate(P,A*(1-f)+L*f,paint,edge,er,out=d,edges='blr'),P
    def ringp(s,c,o,r,paint,W,tr=.005,n=28):
        o=unit(np.asarray(o,float));x=unit(np.cross(o,[.1,.95,.2]));y=np.cross(o,x);a=np.linspace(0,2*np.pi,n,endpoint=False); s.trim(np.asarray(c)+(np.cos(a)[:,None]*x+np.sin(a)[:,None]*y)*r,np.repeat(np.asarray(W).reshape(1,-1),n,0),paint,tr,closed=True)
    def disc(s,c,o,r,paint,edge,W,h=.25,er=.005,seg=28):
        """Bombeli yuvarlak levha."""
        s.stud(c,o,W,paint,r,h,seg); s.ringp(np.asarray(c)+unit(np.asarray(o,float))*.001,o,r,edge,W,er)
    def arcs(s,pts,W,paint,r=.012,n=16):
        """Uca doğru incelen kavisli kol (örümcek ayağı, boynuz)."""
        p=np.asarray(pts,float);t=np.linspace(0,1,n);u=np.linspace(0,1,len(p)); L=np.stack([np.interp(t,u,p[:,k]) for k in range(3)],1); L=gaussian_filter1d(L,1.4,axis=0,mode='nearest');L[0]=p[0];L[-1]=p[-1]
        T=unit(np.gradient(L,axis=0));x=unit(np.cross(T,[.13,.2,.97]));y=np.cross(T,x);a=np.linspace(0,2*np.pi,9);rr=r*(1-t)**.6+.0006; Q=L[:,None]+(np.cos(a)[None,:,None]*x[:,None]+np.sin(a)[None,:,None]*y[:,None])*rr[:,None,None]; ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]
        s.grid(Q,np.stack(np.broadcast_arrays(a[None]*r,ln[:,None]),-1),np.repeat(np.asarray(W).reshape(1,-1),n*9,0),paint,out=Q-L[:,None],closed=True)
    HC=(.0,1.545,-.024)
    def shell(s,prof,paint,edge=None,a0=-180,a1=180,er=.0055,edges='tblr',sx=1.,sz=1.30,seg=34,lift=None):
        """Başın çevresine oturan kabuk. prof: (yarıçap, y) aşağıdan yukarı ya da tersi."""
        p=np.array(prof,float);a=np.linspace(a0,a1,seg)*D;q=np.linspace(-1,1,seg);Y=p[:,1:]*np.ones((1,seg))+(lift(q,np.linspace(0,1,len(p))[:,None]) if lift else 0);P=np.stack([s.HC[0]+np.sin(a)[None]*p[:,:1]*sx,Y,s.HC[2]+np.cos(a)[None]*p[:,:1]*sz],-1);o=P-np.array([s.HC[0],1.50,s.HC[2]]); s.plate(P,s.bone(P,Head=1.),paint,edge,er,out=o,edges=edges); return P
    def hp(s,a,r,y,sz=1.30): return np.array([s.HC[0]+np.sin(a*D)*r,y,s.HC[2]+np.cos(a*D)*r*sz])
    def W1(s): return s.bone(np.zeros((1,3)),Head=1.)
    def ball(s,c,r,paint,W,sq=(1,1,1)):
        f=np.linspace(0,np.pi,14)[:,None];a=np.linspace(0,2*np.pi,27)[None];n=np.stack([np.sin(f)*np.cos(a)*sq[0],np.cos(f)*np.ones_like(a)*sq[1],np.sin(f)*np.sin(a)*sq[2]],-1);P=np.asarray(c)+n*r; s.grid(P,np.stack([a*r*np.ones_like(f),f*r*np.ones_like(a)],-1),np.repeat(np.asarray(W).reshape(1,-1),14*27,0),paint,out=n,closed=True)
    def anc(s): y=s.hip;a=s.b.at; return y,a,a['Spine2'][1]+(.10 if s.cls=='mag' else .03 if s.cls=='spi' else .045)
V=lambda *k:[np.array(q,float) for q in k]
def gemset(s,p,g,r,ed,o=(0,0,1)): W_=s.wt([p[1]]); s.stud(p,o,W_,g,r,.75,14); s.ringp(p,o,r*1.22,ed,W_,.0045)
# ================= SAVAŞÇI =================
def war1(s):
    """Akıncı kaftanı: çapraz kapanan uzun kapitone kaftan, tek çelik omuzluk, geniş kuşak."""
    kf,ast=M.cloth('2f4a3d','brocade','b99a5a',.10,.82,.2,.045),M.cloth('7a2a1e','scroll','d0a45a',.09,.8,.15,.03); st,br,le=M.metal('8b959e',.36,.8,'scroll',dark='2c3238',scale=.06),M.metal('a98a4c',.34,.8,None,False),M.leather('553823'); ks=M.cloth('8a2f20','wave','d9ab58',.05,.8,.0,.024); fu=fur('4a4038','b9ad9c'); y,a,top=s.anc()
    s.under(M.cloth('c9bfa8','wave','a08f6c',.05),kf,M.cloth('3b3329'),M.leather('4a2f1d',False)); s.torso_plate(y+.03,top,-180*D,180*D,.014,kf,br,22,56,None,.0042,'t',(lambda q:-.09*np.exp(-(q/.10)**2),lambda q:0*q),.55)
    t=np.linspace(0,1,24);th=(-30+88*t)*D;ys=top-.005-(top-y-.11)*t**.9;T=s.ty(ys);P=s.t.pos(T,th,s.t.r(T,th)+.022);o=unit(P-s.t.pos(T,th,s.t.r(T,th)-.05));tn=unit(np.gradient(P,axis=0));x=np.cross(o,tn);Q=np.stack([P+x*w for w in np.linspace(-.026,.026,5)],1);s.plate(Q,s.wt(Q[...,1]),ast,br,.0036,out=np.repeat(o[:,None],5,1),edges='lr')
    s.torso_plate(y+.0,y+.125,-np.pi,np.pi,.026,ks,br,8,56,lambda q,k:.005*np.sin(k*np.pi*4),.0036,'tb'); s.strap(s.t,s.mt,'t',s.ty(y+.045),.030,.036,le,br,56); p=frontpt(s,y+.045,0,.042); s.disc(p,[0,0,1],.034,st,br,s.wt([p[1]]),.35,.005)
    for a0,a1 in ((6,178),(-178,-6)): s.skirt(y+.02,y-.60,a0*D,a1*D,.17,kf,br,24,28,off=.016,er=.0045,leg=.60,shin=.28,wave=.010)
    for a0,a1 in ((6,17),(-17,-6)): s.skirt(y+.02,y-.60,a0*D,a1*D,.17,ast,None,24,5,off=.020,leg=.60,shin=.28)
    for c in (50,66): s.skirt(y+.03,y-.34-.05*(c>60),(c-7)*D,(c+7)*D,.10,ks,br,14,6,off=.036,leg=.55,wave=.004)
    s.neck(M.cloth('c9bfa8'),br); s.collar(top-.05,s.hm+.02,34*D,.014,.024,ast,br)
    q=s.dome('Left',[(0,44,.014,st),(36,66,.022,st),(58,88,.026,st)],st,br,size=1.5,er=.005); P,W,d=q[0]; s.disc(P[2,15],d[2,15],.034,br,br,W[2,15][None],.5,.004); s.strap(s.t,s.mt,'t',s.ty(top-.08),.001,.02,le,None) if False else None
    s.shfur('Right',fu,4,52,2,.075,.022,.016); s.shell([(.112,1.60),(.110,1.66),(.098,1.74),(.066,1.82),(.010,1.86)],ast,None,edges='') ; k=len(s.parts); [s.leaf(s.hp(a_,.106,1.625+.018*z_),s.hp(a_,1,0)-s.hp(a_,0,0)+[0,.9-1.1*z_,0],s.hp(a_,1,0)-s.hp(a_,0,0),.062,.026,s.W1(),fu,5) for z_ in (0,1,2) for a_ in range(-180,180,14)]; s.join(k); s.stud(s.hp(0,.112,1.655),[0,0,1],s.W1(),br,.020,.6,12)
    for S in LR: tb=s.L[S]['arm']; s.sleeve(S,.06,tb.elbow+.06,.028,kf,br,.03); s.bracer(S,le,br,off=.012,flare=.006); [s.strap(tb,s.L[S]['ma'],S+'arm',tb.elbow+u,.018,.022,M.leather('2c1c12'),None) for u in (.09,.15)]; s.greave(S,le,br,off=.012,top=.02)
def war2(s):
    """Kızıl Alp: göğüs ve omuzda geniş dikdörtgen pul levhalar, geniş şalvar, dizlik."""
    lm=M.lamellar('8a1f1a','e0c088',.030,.046,.34,.3);dk=M.lamellar('26262b','a02a20',.030,.046,.34,.7);bz=M.metal('c08c46',.30,.8,None,False);pl=M.metal('2a2a30',.32,.9,'scroll',True,None,.09,'c99a52');cl=M.cloth('1d1a22','brocade','6d3a34',.10,.84,.2,.045);co=M.cloth('c9a45c','wave','7a1a16',.03,.7);gm=M.gem('c2261a'); y,a,top=s.anc()
    s.under(cl,M.cloth('1d1a22','wave','6d3a34',.04),cl,M.leather('231a17',False)); s.torso_plate(y+.10,top-.04,-180*D,180*D,.020,lm,bz,20,56,lambda q,k:.006*np.sin(k*np.pi),.0055,'tb',(lambda q:-.035*np.exp(-(q/.16)**2),lambda q:0*q)); s.torso_plate(top-.095,top+.0,-52*D,52*D,.034,pl,bz,8,20,None,.0055,'tblr',(lambda q:-.045*np.exp(-(q/.35)**2),lambda q:0*q))
    for g in (-1,1): # askılar ve püsküllü bağ
        p=frontpt(s,top-.05,g*30,.046); s.stud(p,[0,0,1],s.wt([p[1]]),bz,.016,.9,12); s.trim(np.linspace(p,p-[g*.02,.15,-.006],8),np.repeat(s.wt([p[1]]),8,0),co,.0065); s.spike(p-[g*.02,.145,-.006],[0,-1,.05],s.wt([p[1]-.15]),co,.014,.05)
    p=frontpt(s,top-.055,0,.042); s.disc(p,[0,0,1],.030,bz,bz,s.wt([p[1]]),.4,.005); s.stud(p+[0,0,.010],[0,0,1],s.wt([p[1]]),gm,.015,.8,12)
    s.belt(y+.075,.070,.032,M.leather('3a1a14'),bz,bz,None,.03); 
    for c in (-45,45,-135,135): # düz levha etek
        for j in range(4): s.skirt(y+.05-.085*j,y-.045-.088*j,(c-39)*D,(c+39)*D,.018,lm if j%2==0 else dk,bz,5,16,off=.030+.020*j,er=.0050,leg=.45+.06*j)
    for S in LR:
        g=s.L[S]['sg'];l=s.L[S];tb=l['leg']; s.dome(S,[(4,46,.010,pl)],pl,bz,size=1.3,er=.005); A_=l['A']; P0=A_+np.array([g*.075,.055,0]); out=unit(np.array([g*.93,.36,0]));dn=unit(np.array([g*.36,-.93,0])) # omuz levhası: kola asılı geniş tahta
        for j in range(5):
            u=np.linspace(0,1,4)[:,None];q=np.linspace(-1,1,14)[None]; w=.105+.010*j; Q=P0+out*(.012+.006*j+.012*u-.022*q**2)[...,None]+dn*(.056*j+.066*u)[...,None]+np.array([0,0,1.])*(q*w)[...,None]; s.plate(Q,s.bone(Q,**{S+'Shoulder':.25-.04*j,S+'Arm':.75+.04*j}),lm if j%2==0 else dk,bz,.0048,out=np.broadcast_to(out,Q.shape))
        T,TH=np.meshgrid(np.linspace(.05,tb.knee+.13,22),np.linspace(-np.pi,np.pi,33),indexing='ij');k=T/T.max();P_,R_=s.onto(tb,T,TH,.012+.050*np.sin(np.pi*np.clip(k,0,1)**1.4)+.005*np.sin(TH*8)*k); s.plate(P_,s.near(P_,l['ml'],S+'leg'),cl,None,out=s.outv(tb,T,TH)) # şalvar
        s.greave(S,pl,bz,off=.016,top=.12,ridge=.012); s.sabaton(S,pl,bz,.012,4); s.bracer(S,dk,bz,off=.014,ridge=.004,flare=.010)
    s.neck(cl,bz); s.collar(top-.05,s.hm+.012,60*D,.018,.030,pl,bz); kb=M.metal('1b1a1e',.28,.8,'ridge',dark='060607',scale=.020); gz=M.metal('d8aa50',.22,.6,None,False)
    s.shell([(.118,1.585),(.117,1.63),(.104,1.69),(.070,1.735),(.012,1.752)],kb,gz,edges='t'); s.shell([(.165,1.578),(.140,1.592),(.117,1.612)],pl,gz,-78,78)
    for k_ in range(4): s.shell([(.150+.022*k_,1.520-.034*k_),(.128+.020*k_,1.575-.036*k_)],M.lamellar('8c1a18','f0dca8',.026,.034,.32,.35) if k_%2==0 else M.lamellar('17161a','c8332a',.026,.034,.32,.4),gz,82-6*k_,278+6*k_,er=.0045)
    for g in (-1,1): s.arcs([s.hp(g*12,.118,1.625),s.hp(g*34,.150,1.70),s.hp(g*44,.185,1.80),s.hp(g*26,.170,1.92)],s.W1(),gz,.017,20)
    s.stud(s.hp(0,.120,1.635),[0,0,1],s.W1(),M.gem('c2261a'),.017,.8,12); s.ringp(s.hp(0,.122,1.635),[0,0,1],.021,gz,s.W1(),.0045)
def war3(s):
    """Ejder Muhafız: ejder pulu gövde, sağ omuzda ağzı açık ejder başı, sırtta diken sırası, kuyruk."""
    sc,sd=M.scales('1f4a44','c8a050',.034,.30,1.,.25),M.scales('18332f','8a7038',.024,.32,1.,.2); gd,bk=M.metal('cf9c44',.28,.8,None,False),M.metal('1d2424',.32,.9,'scroll',True,None,.07,'c99a48'); iv=M.metal('e2d6b8',.40,.5,None,False); rd=M.cloth('6d1512','scroll','d2a04a',.08,.8,.25,.04); be=M.metal('b89858',.34,.7,'ridge',dark='5a431a',scale=.020); gm=M.gem('ff8a1e',.9); y,a,top=s.anc()
    s.under(sd,sd,sd,M.leather('1a2624',False)); breast(s,y+.10,top,.020,sc,gd,ridge=.006,pec=.018,span=96,er=.0055)
    for k in range(6): s.torso_plate(y+.05+.048*k,y+.108+.048*k,-(17-1.2*k)*D,(17-1.2*k)*D,.034+.001*k,be,None,5,10,lambda q,f:.007*(1-q**2)+.005*f,edges='')
    s.belt(y+.03,.050,.028,bk,gd,gd,gm,.036)
    for c,L in ((-62,.40),(62,.40),(-116,.36),(116,.36)): s.skirt(y+.03,y-L,(c-29)*D,(c+29)*D,.06,sc,gd,15,13,off=.022,er=.005,cut=lambda q:-.12*(1-np.abs(q)))
    s.skirt(y+.02,y-.50,-15*D,15*D,.03,rd,gd,16,9,off=.024,leg=.5,mid=True,cut=lambda q:-.08*(1-np.abs(q)))
    n=40;u=np.linspace(0,1,n);hz=s.t.C[0,2]; L=np.stack([.05*np.sin(u*5.0)*u,y+.03-.80*u+.16*u**3,hz-.155-.17*np.sin(u*2.3)],1) # kuyruk
    T_=unit(np.gradient(L,axis=0));x=np.tile([1.,0,0],(n,1));z=np.cross(T_,x);a_=np.linspace(0,2*np.pi,15);rr=.062*(1-u)**.75+.004; Q=L[:,None]+(np.cos(a_)[None,:,None]*x[:,None]+np.sin(a_)[None,:,None]*z[:,None])*rr[:,None,None]; W_=s.bone(np.zeros((n*15,3)),Hips=1.); s.grid(Q,np.stack(np.broadcast_arrays(a_[None]*.062,(u*.85)[:,None]),-1),W_,sc,out=Q-L[:,None],closed=True)
    for i in range(3,38,4): s.spike(L[i]-z[i]*rr[i]*-.8*np.sign(z[i][2])*-1 if False else L[i]+np.array([0,.0,-1])*rr[i]*.8,[0,.35,-1],W_[:1],gd,.013*(1-u[i])+.005,.065*(1-u[i])+.018,6,flat=.5)
    for i in range(8): yy=top+.02-(top-y-.04)*i/7; t=np.array([np.clip(s.ty(yy),0,s.t.len)]);h=np.array([np.pi]);p=s.t.pos(t,h,s.t.r(t,h)+.018)[0]; s.spike(p,[0,.55,-1],s.wt([yy]),gd,.018,.105-.045*abs(i-2)/5,6,bend=[0,.02,0],flat=.45)
    s.neck(sd,gd); s.collar(top-.05,s.hm+.02,60*D,.016,.032,bk,gd)
    # ejder başı: sağ omuz
    S='Right';g=-1;A_=s.L[S]['A'];s.dome(S,[(0,62,.012,sd),(54,88,.026,sc)],sc,gd,size=1.5,er=.005); C=A_+np.array([g*.050,.070,.010]); f=unit(np.array([g*.42,.08,.90]));up=unit(np.array([g*.10,1.,0])-f*(np.array([g*.10,1.,0])@f));r_=np.cross(up,f); WW=lambda P:s.bone(P,**{S+'Shoulder':.62,S+'Arm':.38})
    def snout(L0,ks,wd,ht,dy,pt):
        k=np.linspace(0,1,14)[:,None];b=np.linspace(0,2*np.pi,21)[None]; w=np.interp(k,ks,wd);hh=np.interp(k,ks,ht);cy=np.interp(k,ks,dy); P=C+f*(-.10+k*L0)[...,None]+r_*(np.cos(b)*w)[...,None]+up*(np.sin(b)*hh*np.where(np.sin(b)>0,1,.55)+cy)[...,None]; s.grid(P,np.stack(np.broadcast_arrays(b*.07,k*L0),-1),WW(P),pt,out=P-(C+f*(-.10+k*L0)[...,None]+up*cy[...,None]),closed=True)
    snout(.36,[0,.25,.5,.75,.92,1],[.055,.090,.082,.055,.045,.006],[.050,.080,.066,.040,.034,.004],[.015,.030,.030,.022,.018,.012],sc); snout(.30,[0,.3,.6,.9,1],[.045,.072,.056,.036,.005],[.030,.034,.024,.018,.003],[-.030,-.045,-.062,-.072,-.070],sd)
    for q in (-1,1):
        e=C+f*.045+r_*q*.072+up*.068; s.stud(e,r_*q+up*.35+f*.3,WW(e[None]),gm,.017,.9,12); s.arcs(V(e+up*.014-f*.02,e+up*.035+f*.03,e+up*.016+f*.075-r_*q*.006),WW(e[None]),gd,.012,10)
        b_=C+f*-.045+r_*q*.050+up*.080; s.arcs(V(b_,b_-f*.10+up*.055+r_*q*.02,b_-f*.20+up*.050+r_*q*.045,b_-f*.27+up*.12+r_*q*.05),WW(b_[None]),iv,.022,16); b2=C+f*-.05+r_*q*.080+up*.030; s.arcs(V(b2,b2-f*.07+r_*q*.035,b2-f*.14+up*.03+r_*q*.045),WW(b2[None]),iv,.014,12)
        for i in range(6): k=i/5; t_=C+f*(.075+.155*k)+r_*q*(.066-.028*k)+up*(.008-.0*k); s.spike(t_,-up+f*.1,WW(t_[None]),iv,.0075,.034 if i in (4,5) else .022,6); t_=C+f*(.075+.115*k)+r_*q*(.054-.022*k)-up*(.038+.010*k); s.spike(t_,up+f*.1,WW(t_[None]),iv,.0062,.022,6)
        n_=C+f*.235+r_*q*.020+up*.046; s.stud(n_,f*.5+up,WW(n_[None]),gd,.009,.8,8)
    for i in range(5): t_=C+f*(.10-.05*i)+up*(.085+.012*min(i,2)); s.spike(t_,up-f*.6,WW(t_[None]),gd,.013,.050+.008*i,6,flat=.45)
    q=s.dome('Left',[(0,44,.014,sc),(36,66,.022,sc),(58,90,.026,sc)],sc,gd,size=1.3,er=.0048); P,W,d=q[0]; [s.spike(P[-1,j],d[-1,j]+[0,.5,0],W[-1,j][None],iv,.012,.055,bend=[0,.02,0]) for j in (8,15,22)]
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']; s.bracer(S,sc,gd,off=.014,ridge=.010,flare=.014); s.greave(S,sc,gd,off=.014,ridge=.016,top=.0,cut=(lambda q:-.05*(1-np.abs(q)),lambda q:-.02*np.abs(q))); s.sabaton(S,bk,gd,.014,5); s.cuisse(S,sd,gd,off=.010)
        for u_ in (.06,.115,.17): t=np.array([tb.elbow+u_]);h=np.array([90*D]);c=tb.pos(t,h,tb.r(t,h)+.018)[0]; s.spike(c,[g,.9,-.2],s.bone(c[None],**{S+'ForeArm':1.}),iv,.010,.050,bend=[0,.02,0])
        l=s.L[S]; [s.spike(np.array([l['Ft'][0]+x_,.035,l['Ft'][2]+.215]),[x_*2,-.15,1],s.bone(np.zeros((1,3)),**{S+'ToeBase':1.}),iv,.011,.045,bend=[0,-.02,0]) for x_ in (-.035,0,.035)]
def war4(s):
    """Tunç Aslan: kaslı tunç göğüslük, deri şerit etek, kızıl sorguçlu miğfer, tek yanda atkı pelerin."""
    bz,bg=M.metal('b57a3a',.24,.8,None,dark='4a2a10',rivet=False,line=False),M.metal('e0ac58',.22,.6,None,False); en=M.metal('a86f33',.26,.8,'scroll',dark='41250e',scale=.06); le,rd=M.leather('5c2417'),M.cloth('8e1a18',None,'d8a850',.10,.84,.2,.035); wo=M.cloth('d9ccb2',None,'9a8a68',.07,.88); rf=M.feather('a01613','e0402a'); y,a,top=s.anc()
    s.under(rd,rd,M.cloth('6b5a44'),M.leather('4a2c1a',False),off=.006)
    G=lambda q,k,q0,k0,wq,wk:np.exp(-((np.abs(q)-q0)/wq)**2-((k-k0)/wk)**2)
    kas=lambda q,k:.026*G(q,k,.26,.24,.20,.14)-.010*np.exp(-(q/.035)**2)*(k>.12)+.012*sum(G(q,k,.13,c_,.075,.055) for c_ in (.50,.64,.78))-.006*np.exp(-((k-.40)/.03)**2)*(np.abs(q)<.55)+.010*G(q,k,.52,.62,.16,.22)
    s.torso_plate(y+.035,top,-98*D,98*D,.024,bz,bg,40,60,kas,.0055,'tblr',(lambda q:-.055*np.exp(-(q/.26)**2)-.02*np.abs(q)**4,lambda q:-.040*np.exp(-(q/.30)**2))); s.torso_plate(y+.035,top-.01,82*D,278*D,.022,bz,bg,24,40,lambda q,k:.012*np.exp(-((np.abs(q)-.35)/.2)**2-((k-.25)/.2)**2)-.008*np.exp(-(q/.05)**2),.0055)
    p=frontpt(s,top-.085,0,.050);W_=s.wt([p[1]]) # aslan yüzlü madalyon
    k=len(s.parts); [s.leaf(p+np.array([np.cos(h),np.sin(h),0])*.016,[np.cos(h),np.sin(h),-.25],[0,0,1],.046,.012,W_,B.feather('8a5420','f0c070',met=.8),6,cup=.5) for h in np.arange(18)*np.pi/9]; s.join(k); s.stud(p,[0,0,1],W_,bg,.027,.7,16); s.stud(p+[0,-.010,.016],[0,0,1],W_,bz,.012,1.,10); [s.stud(p+[g*.010,.006,.017],[g*.3,0,1],W_,M.gem('301008',.2),.0042,.9,8) for g in (-1,1)]
    for r_,(L,n_,o_) in enumerate(((.30,22,.020),(.17,22,.032))): # deri şeritler
        for i in range(n_): c=(i+.5*r_)*360/n_; s.skirt(y+.045,y-L,(c-7.2)*D,(c+7.2)*D,.085,le,None,9,4,off=o_,leg=.62,edges=''); 
        for i in range(n_): c=((i+.5*r_)*360/n_+180)%360-180; q_,P=s.skirt(y-L+.045,y-L+.012,(c-4.5)*D,(c+4.5)*D,.004,bg,None,3,4,off=o_+.088,leg=.60,edges='')
    s.skirt(y+.05,y-.36,-180*D,180*D,.075,rd,bg,14,50,off=.010,leg=.62,edges='b',wave=.004); s.torso_plate(y+.020,y+.068,-np.pi,np.pi,.030,le,bg,4,56,edges='tb',er=.004)
    P0=[];t=np.linspace(0,1,30);th=(62-150*t)*D;ys=top-.03-(top-y-.16)*t;T=s.ty(ys);P=s.t.pos(T,th,s.t.r(T,th)+.050);o=unit(P-s.t.pos(T,th,s.t.r(T,th)-.05));x=np.cross(o,unit(np.gradient(P,axis=0)));Q=np.stack([P+x*w+o*.010*np.sin(w*210+t[:,None]*3) for w in np.linspace(-.055,.055,13)],1); s.plate(Q,s.wt(Q[...,1]),rd,None,out=np.repeat(o[:,None],13,1)) # çapraz atkı
    s.cape(top-.03,.42,40,.050,.12,rd,bg,26,22,er=.0045,wave=.014); q=s.dome('Left',[(2,60,.018,rd)],rd,bg,size=1.4,er=.0045); P,W,d=q[0]; s.disc(P[1,8],d[1,8],.034,bg,bz,W[1,8][None],.5,.005)
    k=len(s.parts); A_=s.L['Right']['A']; s.join(k); q=s.dome('Right',[(6,40,.010,le)],le,bg,size=1.1,er=.004); P,W,d=q[0]; k=len(s.parts); [s.leaf(P[-1,j],np.array([0,-1.,0])+d[-1,j]*.55,d[-1,j],.13,.017,W[-1,j],le,7,cup=.1) for j in range(1,29,2)]; s.join(k)
    s.neck(rd,None)
    for S in LR:
        s.bracer(S,en,bg,off=.012,ridge=.004,t0=.03,t1=.03); s.greave(S,bz,bg,off=.013,ridge=.012,top=-.02,cut=(lambda q:-.045*(1-np.abs(q)),lambda q:-.02*np.abs(q))); l=s.L[S]; s.strap(l['leg'],l['ml'],S+'leg',l['leg'].knee+.10,.018,.018,le,None)
        g=s.L[S]['sg']; s.shell([(.120,1.440),(.123,1.500),(.121,1.565)],bz,bg,min(g*34,g*78),max(g*34,g*78),er=.0045,lift=lambda q,k:.02*q*g*(1-k))
    s.shell([(.120,1.572),(.120,1.625),(.107,1.685),(.074,1.735),(.012,1.755)],bz,bg,edges='t'); s.shell([(.128,1.440),(.121,1.505),(.120,1.580)],bz,bg,92,268); s.shell([(.150,1.590),(.121,1.606)],bg,None,-62,62,edges='')
    n=30; cu=np.linspace(-38,150,n)*D; Cc=np.stack([0*cu,1.590+np.cos(cu)*.170,s.HC[2]-np.sin(cu)*.170],1); s.trim(Cc,np.repeat(s.W1(),n,0),bg,.013) # sorguç
    for z_ in (-.014,0,.014):
        k=len(s.parts)
        for i in range(n): d_=np.array([z_*6,np.cos(cu[i]),-np.sin(cu[i])]); s.leaf(Cc[i]+[z_*.6,0,0],d_+[0,0,-.10],[1. if z_>=0 else -1.,0,0],.125+.02*np.sin(i*2.1),.017,s.W1(),rf,6)
        s.join(k)
def war5(s):
    """Kara Örümcek: cilalı kabuk halkaları, sırttan omuzlara kıvrılan sekiz bacak."""
    sh,vi=M.lacquer('17141d','6b3fa0',None,.06),M.metal('5d3a8c',.30,.7,None,False); dk=M.metal('201c28',.26,.8,'ridge',dark='08070b',scale=.022); sc=M.scales('1d1925','4f3480',.020,.28); gm=M.gem('9a3cff',.7); y,a,top=s.anc()
    s.under(sc,sc,M.scales('16131b','3a2a58',.018,.4),M.metal('17151c',.4,.5,None,False))
    for k in range(7): h=(top-y-.06)/7; s.torso_plate(top-.01-h*(k+1)-.012,top-h*k,(-96)*D,96*D,.030-.0012*k+.008*(k<3),sh if k%2==0 else dk,vi,6,40,lambda q,f:.010*np.exp(-(q/.16)**2)+.006*f,.0036,'b',(lambda q:-.035*np.exp(-(q/.30)**2) if False else 0*q,lambda q:-.030*np.exp(-(q/.22)**2)))
    s.torso_plate(y+.06,top-.012,88*D,272*D,.020,dk,vi,16,34,lambda q,f:.010*np.exp(-(q/.14)**2)); 
    p=frontpt(s,top-.10,0,.052); 
    for g in (-1,1):
        for k,(dx,dy) in enumerate(((.05,.045),(.062,.012),(.058,-.024),(.040,-.052))): s.arcs(V(p+[g*.006,0,.0],p+[g*dx*.6,dy*.4+.018,.012],p+[g*dx*1.25,dy*1.25,-.010]),s.wt([p[1]]),vi,.0058,10)
    s.stud(p,[0,0,1],s.wt([p[1]]),gm,.018,.9,12); s.stud(p+[0,-.030,-.004],[0,0,1],s.wt([p[1]]),sh,.022,.8,12)
    s.belt(y+.03,.055,.030,dk,vi,vi,gm,.032)
    s.skirt(y+.03,y-.17,-20*D,20*D,.02,dk,vi,9,9,off=.030,mid=True,leg=.35,cut=lambda q:-.075*(1-np.abs(q))); s.skirt(y+.03,y-.13,-96*D,-30*D,.03,sh,vi,7,10,off=.026,leg=.45,cut=lambda q:.05*q); s.skirt(y+.03,y-.13,30*D,96*D,.03,sh,vi,7,10,off=.026,leg=.45,cut=lambda q:-.05*q)
    for g in (-1,1): # kın kanatları
        for j_,(L,w_,o_) in enumerate(((.66,40,.050),(.44,30,.075),(.24,20,.095))): s.skirt(y+.10,y-L,(180-g*(24)-w_*.62)*D,(180-g*24+w_*.62)*D,.17-.03*j_,sh if j_%2==0 else dk,vi,18-4*j_,12,off=o_,er=.0052,leg=.42,shin=.05,mid=True,cut=lambda q:-.10*(1-np.abs(q)**1.5)+.05)
    s.neck(dk,vi); s.shell([(.140,1.40),(.128,1.50),(.123,1.60),(.110,1.68),(.074,1.735),(.012,1.755)],sh,vi,52,308,er=.005); s.shell([(.124,1.585),(.122,1.63),(.110,1.685),(.074,1.735),(.012,1.755)],sh,vi,-54,54,edges='b',er=.005,lift=lambda q,k:-.050*np.exp(-(q/.16)**2)*(1-k)) # gözlü başlık
    for g in (-1,1):
        for x_,y_,r_ in ((13,1.620,.0125),(27,1.632,.0095),(9,1.652,.0085),(21,1.664,.0075)): s.stud(s.hp(g*x_,.124 if y_<1.64 else .118,y_),s.hp(g*x_,1,0)-s.hp(0,0,0),s.W1(),gm,r_,.9,10)
        s.arcs([s.hp(g*46,.128,1.545),s.hp(g*40,.150,1.475),s.hp(g*17,.142,1.425)],s.W1(),vi,.013,14)
    for S in LR:
        g=s.L[S]['sg']; A_=s.L[S]['A']; Wo=s.bone(A_[None],**{S+'Shoulder':.5,S+'Arm':.5}); s.ball(A_+[g*.030,.030,-.005],.104,sh,Wo,(1.05,.92,1.12)); [s.ringp(A_+[g*(.030+.034*k_),.030+.020*k_,-.005],[g,.55,0],(.106-.010*k_),vi,Wo,.0045) for k_ in (0,1,2)]; s.stud(A_+[g*.118,.082,-.005],[g,.6,0],Wo,gm,.020,.7,6)
        for k,(w,up,bk,ln) in enumerate(((.10,.18,-.05,.13),(.17,.13,-.09,.12),(.19,.05,-.13,.10),(.15,.24,-.10,.15))): b=A_+[g*(-.045+.012*k),.055,-.075-.006*k]; s.arcs(V(b,b+[g*w*.55,up,bk],b+[g*(w+.06),up*.72,bk*.4],b+[g*(w+ln*.75),up*.72-ln,bk*.4+.10]),s.bone(b[None],**{'Spine2':.75,S+'Shoulder':.25}),sh if k%2 else dk,.021,18)
        s.bracer(S,sh,vi,off=.014,ridge=.014); tb=s.L[S]['arm']
        for u in (.07,.12,.17): t=np.array([tb.elbow+u]);h=np.array([90*D]); c=tb.pos(t,h,tb.r(t,h)+.018)[0]; s.spike(c,[g,.8,-.1],s.bone(c[None],**{S+'ForeArm':1.}),vi,.008,.050,bend=[0,-.02,.0])
        s.greave(S,sh,vi,off=.015,ridge=.018); s.knee(S,dk,vi,.022,.08,(vi,.013,.060)); s.cuisse(S,sh,vi,off=.012); s.sabaton(S,dk,vi,.016,6)
    s.collar(top-.05,s.hm+.02,62*D,.018,.026,sh,vi,cut=lambda q:.020*np.abs(q)**2)
def war6(s):
    """Kum Sultanı: yuvarlak ayna levhalar, fildişi pul etek, turkuaz kuşak."""
    iv,bz,tq=M.lamellar('d9c9a2','1f7f86',.026,.040,.42,.35),M.metal('c39245',.28,.8,None,False),M.cloth('17727a','brocade','e2bd6c',.075,band=.03); mir=M.metal('cfa353',.22,.6,'rays',dark='6b4517'); wh=M.cloth('e6dcc4','wave','b98f4a',.06,band=.024); gm=M.gem('28c8c8',.6); y,a,top=s.anc()
    s.under(M.chain('a59876'),wh,M.cloth('d2c5a6','wave','a98a52',.09),M.leather('6b4426',False)); s.torso_plate(y+.05,top-.01,-180*D,180*D,.013,iv,bz,20,50,None,.004,'tb',(lambda q:-.03*np.exp(-(q/.12)**2),lambda q:0*q))
    p=frontpt(s,top-.145,0,.032); s.disc(p,[0,.06,1],.092,mir,bz,s.wt([p[1]]),.24,.0075); s.ringp(p+[0,0,.018],[0,.06,1],.050,bz,s.wt([p[1]]),.004); gemset(s,p+[0,.001,.021],gm,.020,bz)
    for i in range(16): h=i*np.pi/8; s.stud(p+[np.cos(h)*.076,np.sin(h)*.076,.009],[0,0,1],s.wt([p[1]]),bz,.0058,.9,6)
    t=np.array([s.ty(top-.15)]);h=np.array([np.pi]); pb=s.t.pos(t,h,s.t.r(t,h)+.024)[0]; s.disc(pb,[0,.05,-1],.085,mir,bz,s.wt([pb[1]]),.22,.007)
    for g in (-1,1): 
        for e in (-1,1): q=p+[g*.066,.058*e,-.006]; pp=p+[g*.12,.115*e if e>0 else -.085,-.045]; s.trim(np.linspace(q,pp,8),np.repeat(s.wt([p[1]]),8,0),bz,.006)
    s.torso_plate(y+.01,y+.115,-np.pi,np.pi,.026,tq,bz,8,56,lambda q,k:.006*np.sin(k*np.pi*3),.004,'tb')
    s.skirt(y+.06,y-.50,18*D,50*D,.07,tq,bz,18,8,off=.034,leg=.6,shin=.2,wave=.004); s.skirt(y+.06,y-.36,8*D,34*D,.05,tq,bz,14,7,off=.044,leg=.55,wave=.003)
    for a0,a1 in ((40,176),(-176,-20)): s.skirt(y+.02,y-.46,a0*D,a1*D,.13,iv,bz,20,28,off=.016,leg=.62,shin=.1,er=.005,wave=.003)
    s.neck(wh,bz); s.strap(s.t,s.mt,'t',s.ty(top-.03),.026,.022,tq,bz,56); s.shell([(.112,1.60),(.110,1.68),(.080,1.755),(.034,1.80),(.006,1.86)],tq,None,edges='')
    n=70;an=np.linspace(0,2*np.pi,n,endpoint=False) # sarık
    for k_ in range(6): tl=(-1)**k_*.020*np.sin(an+k_*.7)+.012*np.cos(an*1.); rr=.124+.016*np.sin(k_*np.pi/5)-.004*k_*(k_>3); P=np.stack([np.sin(an)*rr,1.612+.0205*k_+tl,s.HC[2]+np.cos(an)*rr*1.22],1); s.trim(P,np.repeat(s.W1(),n,0),wh,.0225,closed=True,sides=9)
    p_=s.hp(0,.148,1.668); s.disc(p_,[0,0,1],.030,mir,bz,s.W1(),.4,.0045); s.stud(p_+[0,0,.010],[0,0,1],s.W1(),gm,.015,.9,12); k=len(s.parts); [s.leaf(p_+[0,.018,-.004],[(i-1.5)*.16,1,-.14],[0,0,1],.17-.02*abs(i-1.5),.022,s.W1(),M.feather('17727a','f2ead2'),10) for i in range(4)]; s.join(k); s.arcs([s.hp(172,.14,1.60),s.hp(176,.20,1.50),s.hp(170,.17,1.34),s.hp(176,.21,1.20)],s.W1(),wh,.030,18)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];Wo=s.bone(A_[None],**{S+'Shoulder':.4,S+'Arm':.6}); o_=unit(np.array([g,.42,.10])); s.disc(A_+[g*.075,.040,.004],o_,.088,mir,bz,Wo,.35,.0070); s.ringp(A_+[g*.075,.040,.004]+o_*.018,o_,.054,bz,Wo,.0042); s.stud(A_+[g*.075,.040,.004]+o_*.024,o_,Wo,gm,.020,.9,12)
        tb=s.L[S]['arm']; s.sleeve(S,.04,tb.elbow+.05,.055,wh,bz,.05); s.bracer(S,mir,bz,off=.012,ridge=.004,flare=.012); s.greave(S,mir,bz,off=.012,ridge=.010); s.knee(S,mir,bz,.016,.06); s.sabaton(S,mir,bz,.010,4)
    s.collar(top-.035,s.hm+.006,40*D,.016,.022,tq,bz)
def war7(s):
    """Buzul: çıkıntılı buz kristalleri, beyaz kürk yaka ve uzun lacivert pelerin."""
    ic,sv=M.metal('a9c3d6',.26,.7,None,dark='3a5870'),M.metal('dfe9f0',.22,.6,None,False); orn=M.metal('8fb0c8',.24,.7,'scroll',True,None,.07,'eef6fb'); fu=fur('a8b4bd','ffffff'); cr=M.gem('9fdcff',.55); nv=M.cloth('16294a','brocade','8fb4d6',.12,band=.05,shade=.25); gm=M.gem('4fb8ff',.8); y,a,top=s.anc()
    s.under(M.scales('5f7f98','c5d8e4',.022,.32),M.scales('5f7f98','c5d8e4',.022,.32),M.cloth('1a2942'),M.leather('22344e',False)); breast(s,y+.15,top,.022,orn,sv,ridge=.030,pec=.010,span=92,er=.0055)
    for g in (-1,1):
        for k in range(3): s.torso_plate(y+.16+.050*k,y+.235+.055*k,g*8*D,g*(66-8*k)*D,.040-.004*k,ic,sv,8,14,lambda q,f:.008*(1-q**2),.0040,'tblr',(lambda q:.030*q*g,lambda q:.040*q*g))
    p=frontpt(s,top-.115,0,.062); 
    for h,l in ((90,.05),(270,.075),(30,.040),(150,.040),(330,.045),(210,.045)): s.spike(p-[0,0,.006],[np.cos(h*D),np.sin(h*D),.10],s.wt([p[1]]),cr,.0125,l,6,flat=.6)
    s.stud(p,[0,0,1],s.wt([p[1]]),gm,.018,.8,6)
    for k in range(3): s.torso_plate(y+.045+.036*k,y+.098+.036*k,-172*D,172*D,.018+.002*(2-k),ic,sv,5,46,edges='b',er=.0038,ycut=(lambda q:0*q,lambda q:-.024*np.exp(-(q/.10)**2)))
    s.belt(y+.03,.055,.028,M.leather('1c2c46'),sv,sv,gm,.036)
    for a0,a1 in ((13,180),(-180,-13)):
        s.skirt(y+.05,y-.66,a0*D,a1*D,.19,nv,None,26,30,off=.016,leg=.60,shin=.30,wave=.010)
        g_,P=s.skirt(y+.05,y-.66,a0*D,a1*D,.19,nv,None,26,30,off=.020,leg=.60,shin=.30,wave=.010); s.parts.pop(); A7=g_['A'].reshape(26,30,-1); k=len(s.parts)
        for r_ in (0,1): [s.leaf(P[-3+2*r_,j],np.array([0,-1.,0])+(P[-3,j]-s.t.C[0])*[1,0,1]*.8,(P[-3,j]-s.t.C[0])*[1,0,1],.085,.024,A7[-1,j],fu,6) for j in range(r_,30)]
        e_=0 if abs(a0)==13 else 29
        [s.leaf(P[i,e_],np.array([R.uniform(-.5,.5),-1.,0]),[0,.2,1.],.075,.022,A7[i,e_],fu,6) for i in range(2,26)]
        s.join(k)
    s.cape(top-.035,.30,46,.090,.12,nv,sv)
    s.neck(M.cloth('1a2942'),sv); s.ruff(top+.015,top-.055,44,316,fu,.115,.024,3,34,.024,.75); s.shell([(.112,1.590),(.116,1.612),(.112,1.634)],orn,sv,er=.005); [s.spike(s.hp(a_,.113,1.618),(s.hp(a_,1,0)-s.hp(a_,0,0))*.35+[0,1,0],s.W1(),cr if i_%2==0 else sv,.0165,(.17-.0008*abs(a_)) if i_%2==0 else .085,6,rows=5) for i_,a_ in enumerate(range(-140,141,20))]; s.stud(s.hp(0,.118,1.612),[0,0,1],s.W1(),gm,.015,.9,6)
    for S in LR:
        g=s.L[S]['sg']; P,W,d=s.shfur(S,fu,2,78,5,.13,.027,.024)
        for j,l,r,w in ((15,.21,.026,-3),(11,.14,.020,-2),(19,.14,.020,-2),(8,.09,.015,-2),(22,.09,.015,-2),(13,.09,.014,-1),(17,.10,.014,-1)): s.spike(P[w,j]-d[w,j]*.012,d[w,j]*[.8,.5,.9]+[0,.95,0],W[w,j][None],cr,r,l,6,rows=5)
        [s.spike(P[3,j]-d[3,j]*.01,d[3,j]*[1,.2,1]+[0,.35,0],W[3,j][None],cr,.016,.13,6,rows=5) for j in (9,15,21)]
        s.sleeve(S,.05,s.L[S]['arm'].elbow+.05,.035,nv,sv,.04)
        s.bracer(S,orn,sv,off=.014,ridge=.014,flare=.016); tb=s.L[S]['arm']
        for u in (.06,.11): t=np.array([tb.elbow+u]);h=np.array([90*D]);c=tb.pos(t,h,tb.r(t,h)+.014)[0]; s.spike(c,[g,.9,0],s.bone(c[None],**{S+'ForeArm':1.}),cr,.012,.070-.2*(u-.06),6)
        s.greave(S,orn,sv,off=.015,ridge=.022); s.knee(S,ic,sv,.020,.085,(cr,.014,.060)); s.cuisse(S,ic,sv,off=.012); s.sabaton(S,ic,sv,.015,5)
def war8(s):
    """Kan Şövalyesi: kapalı ağır plaka, köşeli dev omuzlar, boyunluk ve yırtık yarım pelerin."""
    rd,bk=M.metal('5e1016',.27,.9,None,dark='160406'),M.metal('25262b',.34,1.,None,False); orn=M.metal('6a1219',.25,.9,'scroll',dark='140305',scale=.08); fl=M.metal('1d1e23',.36,.9,'ridge',dark='050506',scale=.030); gm=M.gem('ff1f1f',.6); cl=M.cloth('1a1013','scroll','5c1218',.13,shade=.4); y,a,top=s.anc()
    s.under(M.chain('45474d'),M.chain('45474d'),M.chain('3a3c42'),bk); breast(s,y+.17,top,.034,orn,bk,ridge=.026,pec=.016,span=95,er=.0085)
    for g in (-1,1): s.torso_plate(y+.185,top-.03,g*22*D,g*84*D,.050,rd,bk,14,14,lambda q,f:.008*(1-q**2),.006,'tblr',(lambda q:-.02+.030*q*g,lambda q:.060*q*g))
    for k in range(4): s.torso_plate(y+.03+.040*k,y+.095+.040*k,-174*D,174*D,.026+.003*(3-k),rd if k%2 else fl,bk,6,46,lambda q,f:.010*np.exp(-(q/.10)**2),.0056,'b')
    p=frontpt(s,top-.12,0,.066); s.spike(p+[0,.012,0],[0,1,.15],s.wt([p[1]]),bk,.014,.06,4); s.spike(p-[0,.012,0],[0,-1,.10],s.wt([p[1]]),bk,.014,.11,4)
    for g in (-1,1): s.spike(p,[g,.05,.05],s.wt([p[1]]),bk,.012,.055,4)
    s.stud(p,[0,0,1],s.wt([p[1]]),gm,.016,.8,8); s.belt(y+.02,.062,.038,bk,bk,rd,gm,.040)
    for j_ in range(4): s.skirt(y+.035-.066*j_,y-.066-.069*j_,-180*D,180*D,.016,rd if j_%2==0 else fl,bk,5,60,off=.036+.017*j_,er=.0075,edges='b',leg=.30+.03*j_)
    for k_ in range(10): h=(k_+.5)*36*D; [s.stud(np.array([s.t.C[0,0]+np.sin(h)*(.215+.030*q_),y-.055-.078*q_,s.t.C[0,2]+np.cos(h)*(.205+.030*q_)]),[np.sin(h),.1,np.cos(h)],s.bone(np.zeros((1,3)),Hips=1.),bk,.011,.9,8) for q_ in ()]
    tear=lambda q:.05*np.sin(q*17)+.03*np.sin(q*31+1); [s.skirt(y-.12,y-.42,(c-24)*D,(c+24)*D,.05,rd,bk,10,13,off=.040,er=.007,leg=.66,cut=lambda q:-.07*(1-np.abs(q))) for c in (-52,52,-118,118)]; s.skirt(y,y-.44,-10*D,10*D,.05,cl,None,16,9,off=.034,leg=.5,mid=True,cut=lambda q:.02*np.sin(q*12))
    s.neck(bk,None); vz=M.metal('060607',.9,.1,None,False); s.shell([(.150,1.385),(.136,1.43),(.128,1.50),(.128,1.60),(.120,1.68),(.082,1.745),(.012,1.768)],rd,None,edges='') # kapalı miğfer
    s.shell([(.150,1.405),(.142,1.46),(.138,1.535)],bk,rd,-70,70,er=.005,lift=lambda q,k:-.045*(1-np.abs(q))*(1-k)); s.shell([(.139,1.556),(.140,1.590),(.134,1.640)],bk,rd,-74,74,er=.005,lift=lambda q,k:-.016*(1-np.abs(q))*(1-k)); s.shell([(.1335,1.530),(.1335,1.565)],vz,None,-62,62,edges='')
    for g in (-1,1):
        s.arcs([s.hp(g*88,.118,1.640),s.hp(g*84,.215,1.650),s.hp(g*66,.285,1.725),s.hp(g*48,.265,1.860),s.hp(g*42,.215,1.945)],s.W1(),bk,.034,26); s.ringp(s.hp(g*88,.145,1.642),[g,0,.05],.034,rd,s.W1(),.007)
        for b_ in range(4): c_=s.hp(g*(18+9*b_),.1455-.002*b_,1.475); s.trim(np.linspace(c_-[0,.026,0],c_+[0,.020,0],4),np.repeat(s.W1(),4,0),vz,.0042)
        s.stud(s.hp(g*20,.1365,1.548),s.hp(g*20,1,0)-s.hp(0,0,0),s.W1(),gm,.0085,.6,8)
    for i_ in range(6): s.spike(s.hp(180*(i_>2),.100-.030*abs(i_-2.5)*0+(-.02 if 0 else 0),1.70) if False else np.array([0,1.672+.100*np.sin((25+26*i_)*D)-.01,s.HC[2]+.150*np.cos((25+26*i_)*D)]),[0,np.sin((25+26*i_)*D),np.cos((25+26*i_)*D)-.45],s.W1(),bk,.014,.070,6,flat=.4)
    for S in LR:
        g=s.L[S]['sg']; sq=lambda PS,AL,k:.026*np.abs(np.cos(PS*2))**3*np.sin(AL)**2
        q=s.dome(S,[(0,48,.030,orn),(34,64,.052,rd),(54,84,.058,fl),(74,104,.058,rd)],rd,bk,size=2.6,er=.0076,crest=sq); P,W,d=q[0]
        s.spike(P[-1,15]-d[-1,15]*.010,d[-1,15]*[1,.3,1]+[0,.8,0],W[-1,15][None],bk,.026,.17,bend=[g*-.05,.06,0],rows=11)
        for j in (9,21): s.spike(P[-1,j]-d[-1,j]*.008,d[-1,j]+[0,.8,0],W[-1,j][None],bk,.017,.09,bend=[0,.03,0])
        s.torso_plate(top-.05,s.hm+.055,(g*62-30)*D,(g*62+44 if g>0 else g*62+30)*D,.060,rd,bk,9,14,lambda q,f:.022*(1-f)**2,.0066,'tblr',(lambda q:-.02*np.abs(q)**2,lambda q:0*q)) if False else None
        s.bracer(S,orn,bk,off=.020,ridge=.020,flare=.022); tb=s.L[S]['arm']; s.limb_plate(S,'arm',tb.elbow-.075,tb.elbow+.05,20*D,160*D,.028,rd,bk,{'Arm':.4,'ForeArm':.6},9,14,lambda q,f:.016*np.exp(-(q/.4)**2-((f-.5)/.3)**2),.005); s.greave(S,orn,bk,off=.022,ridge=.022); s.knee(S,rd,bk,.030,.095,(bk,.020,.075)); s.cuisse(S,fl,bk,off=.020); s.sabaton(S,rd,bk,.022,6)
    s.collar(top-.065,s.hm+.035,56*D,.030,.052,rd,bk,cut=lambda q:.030*np.abs(np.cos(q*np.pi))-.01)
def war9(s):
    """Altın İmparator: güneş göğüslük, kanat omuzluklar, kızıl pelerin."""
    gd,go,bk=M.metal('d9a037',.22,.7,None,dark='6b430f'),M.metal('f0c564',.20,.6,None,False),M.metal('17161b',.30,.9,'scroll',True,None,.08,'e6b048'); orn=M.metal('d2982f',.21,.8,'scroll',dark='5f3a0c',scale=.075); sc=M.scales('c48a2a','ffe39a',.024,.24); cr=M.cloth('7a0f1a','brocade','eab54c',.13,band=.06,shade=.3); fe=M.feather('c98a28','ffe9ad',met=.75); gm=M.gem('ff3b2a',.8); y,a,top=s.anc()
    s.under(sc,sc,M.scales('1c1a20','b98530',.020,.3),bk); breast(s,y+.16,top,.028,bk,go,ridge=.018,pec=.018,span=94,er=.0075)
    p=frontpt(s,top-.125,0,.060); W_=s.wt([p[1]])
    for i in range(18): h=i*20*D; l=(.115 if i%2==0 else .075); c=p+np.array([np.cos(h)*.024,np.sin(h)*.024,-.004]); s.spike(c,[np.cos(h),np.sin(h),-.24-.25*abs(np.cos(h))],W_,go if i%2==0 else gd,.0095,l,6,flat=.5)
    s.disc(p,[0,0,1],.036,orn,go,W_,.4,.006); s.stud(p+[0,0,.010],[0,0,1],W_,gm,.020,.8,14)
    for k in range(4): s.torso_plate(y+.035+.036*k,y+.094+.036*k,-172*D,172*D,.020+.0026*(3-k),orn if k%2 else bk,go,5,46,edges='b',er=.0046,ycut=(lambda q:0*q,lambda q:-.030*np.exp(-(q/.10)**2)))
    s.belt(y+.025,.070,.036,orn,go,go,gm,.050)
    for a0,a1 in ((20,112),(-112,-20)): s.skirt(y+.03,y-.74,a0*D,a1*D,.20,sc,go,28,26,off=.020,er=.0075,leg=.58,shin=.36,wave=.004)
    for c,L in ((-40,.40),(40,.40),(-92,.46),(92,.46)): s.skirt(y+.035,y-L,(c-21)*D,(c+21)*D,.13,bk,go,13,12,off=.034,er=.006,leg=.55,cut=lambda q:-.10*(1-np.abs(q))); s.skirt(y+.04,y-L*.45,(c-15)*D,(c+15)*D,.075,orn,go,8,9,off=.044,er=.0055,cut=lambda q:-.07*(1-np.abs(q)))
    s.skirt(y+.01,y-.56,-15*D,15*D,.05,cr,go,18,9,off=.030,leg=.5,mid=True); s.cape(top-.03,.075,66,.085,.17,cr,go,34,28,er=.006,wave=.016)
    s.neck(bk,go); s.shell([(.114,1.585),(.121,1.612),(.115,1.645)],orn,go,er=.006,lift=lambda q,k:.020*np.exp(-(q/.12)**2)*k); [s.spike(s.hp(a_,.115,1.632),(s.hp(a_,1,0)-s.hp(a_,0,0))*.30+[0,1,0],s.W1(),go,.0125,.200*np.exp(-(a_/62)**2)+.035,6,flat=.5) for a_ in range(-150,151,15)]; s.stud(s.hp(0,.122,1.622),[0,0,1],s.W1(),gm,.020,.9,14); s.ringp(s.hp(0,.123,1.622),[0,0,1],.025,go,s.W1(),.0045); [s.stud(s.hp(a_,.122,1.612),s.hp(a_,1,0)-s.hp(a_,0,0),s.W1(),gm,.0095,.9,8) for a_ in (-90,-60,-30,30,60,90)]
    for S in LR:
        g=s.L[S]['sg']; q=s.dome(S,[(0,62,.016,cr)],cr,go,size=1.3,er=.0058); P,W,d=q[0]; k0=len(s.parts)
        for row,(n_,L0,back) in enumerate(((9,.40,-.014),(8,.28,.002),(6,.17,.016))):
            for k in range(n_): u=k/(n_-1); j=7+int(round(u*16)); an=(80-62*u if g else 0)*D; c=P[-2,j]-d[-2,j]*.006+[0,0,back]; dr=np.array([g*np.cos((64-84*u)*D),np.sin((64-84*u)*D),-.62]); s.leaf(c,dr,[g*.45,.25,1.],L0*(1-.36*u),.034,W[-2,j],fe,9,curl=.02,cup=.12)
        s.join(k0); c=P[1,15]; s.stud(c+d[1,15]*.002,d[1,15],W[1,15][None],gm,.022,.8,14); s.ringp(c,d[1,15],.028,go,W[1,15],.005)
        s.bracer(S,orn,go,off=.018,ridge=.016,flare=.026,cut=(lambda q:-.05*np.exp(-((q-.5)/.22)**2),lambda q:0*q)); s.greave(S,orn,go,off=.019,ridge=.020); s.knee(S,bk,go,.026,.095,(go,.017,.070)); s.cuisse(S,sc,go,off=.015); s.sabaton(S,orn,go,.019,6)
    s.collar(top-.06,s.hm+.075,50*D,.024,.066,orn,go,cut=lambda q:.05*np.abs(np.cos(q*np.pi*2.5))-.035)
# ================= KARA BÜYÜCÜ =================
def mbase(s,pl,ed,inn,boot,off=.012):
    y,a,top=s.anc(); s.under(inn,inn,inn,boot); s.torso_plate(y+.03,top,-180*D,180*D,off,pl,ed,22,50,None,.0044,'t',(lambda q:-.05*np.exp(-(q/.12)**2),lambda q:0*q),.5); return y,a,top
def mag4(s):
    """Ak Kurt Şamanı: kat kat deri ve yün, geniş kürk, kemik muskalar."""
    wo=M.cloth('5b4a3a','wave','d8cbb0',.09,.9,.25,.04);wh=M.cloth('d4c8b2','brocade','7a4a30',.10,.9,.2,.045);bn=M.metal('d9cdb2',.6,.5,None,False);le=M.leather('4a3020');fu=fur('8d867c','f4f0e8');inn=M.cloth('3b3027');gm=M.gem('7fd0e8',.5); y,a,top=mbase(s,M.leather('5a3c28'),bn,inn,M.leather('3a2618',False))
    for a0,a1 in ((26,181),(-181,-26)): s.skirt(y+.05,y-s.hip*.70,a0*D,a1*D,.09,wh,le,22,28,off=.012,leg=.56,shin=.3,wave=.006); s.skirt(y+.055,y-s.hip*.42,a0*D,a1*D,.10,wo,le,16,28,off=.022,leg=.5,wave=.008)
    s.skirt(y+.03,y-.55,-18*D,18*D,.04,wo,bn,16,9,off=.024,leg=.5,shin=.2,mid=True); s.belt(y+.08,.085,.030,le,bn,bn,gm,.036)
    for i,th in enumerate((-46,-34,36,48,62)): # kemer muskaları
        t=np.array([s.ty(y+.05)]);h=np.array([th*D]);c=s.t.pos(t,h,s.t.r(t,h)+.045)[0];W_=s.bone(c[None],Hips=1.); s.trim(np.linspace(c,c-[0,.06+.02*(i%3),0],6),np.repeat(W_,6,0),le,.003); s.spike(c-[0,.055+.02*(i%3),0],[.1*(i-2),-1,.1],W_,bn,.011,.055,bend=[.012,0,.01])
    s.neck(inn,None); s.ruff(top+.02,top-.10,24,336,fu,.17,.032,5,34,.022,.95)
    for S in LR:
        tb=s.L[S]['arm']; s.sleeve(S,.05,tb.len-.06,.06,wo,bn,.07); s.shfur(S,fu,2,86,6,.16,.032,.03); s.bracer(S,le,bn,off=.012,t0=.08,t1=.03)
    p=frontpt(s,top-.13,0,.050); 
    for k in range(7): u=(k-3)/3; q=frontpt(s,top-.085-.055*(1-u*u),u*34,.055); s.spike(q,[u*.2,-1,.15],s.wt([q[1]]),bn,.010,.050-.01*abs(u),bend=[0,0,.012])
    q=frontpt(s,top-.150,0,.062); gemset(s,q,gm,.018,bn)
def mag5(s):
    """Ağ Dokuyan: dar siyah ipek, ağ deseni, enseden yükselen örümcek bacakları."""
    wb,pl=web('1a1322','a78bd0',.13,.05),web('221830','b79be0',.10); vi=M.metal('8d7bb0',.28,.7,None,False);dk=M.metal('1c1624',.28,.8,'scroll',True,None,.05,'9b7fd0');inn=M.cloth('100c16');gm=M.gem('c04cff',.9); y,a,top=mbase(s,pl,vi,inn,M.leather('15101c',False),.010)
    for a0,a1 in ((58,181),(-181,-58)): s.skirt(y+.05,y-s.hip*.88,a0*D,a1*D,.20,wb,vi,26,28,off=.012,er=.004,leg=.56,shin=.4,wave=.008,cut=lambda q:.05*np.cos(q*np.pi*3))
    s.skirt(y+.03,y-.72,-15*D,15*D,.03,pl,vi,20,9,off=.018,leg=.5,shin=.2,mid=True,cut=lambda q:-.08*(1-np.abs(q)))
    for c in (-38,38): s.skirt(y+.05,y-.36,(c-16)*D,(c+16)*D,.06,dk,vi,12,9,off=.022,cut=lambda q:-.10*(1-np.abs(q)))
    s.torso_plate(y+.10,top-.04,-52*D,52*D,.020,dk,vi,18,22,lambda q,k:.010*np.exp(-(q/.12)**2),.0045,'tblr',(lambda q:-.07*(1-np.abs(q))**2,lambda q:-.07*(1-np.abs(q))),.8); s.belt(y+.08,.045,.026,dk,vi,vi,gm,.030); s.neck(dk,vi)
    p=frontpt(s,top-.15,0,.040); s.stud(p,[0,0,1],s.wt([p[1]]),gm,.017,.9,12)
    for g in (-1,1):
        for k,dy in enumerate((.050,.018,-.020,-.058)): s.arcs(V(p,p+[g*.030,dy*.4+.018,.010],p+[g*.068,dy*1.2,-.012]),s.wt([p[1]]),vi,.0055,10)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];A_=s.L[S]['A']; s.sleeve(S,.05,tb.len-.05,.030,pl,vi,.04); s.sleeve(S,tb.elbow-.03,tb.len-.01,.13,wb,vi,.16,off=.012)
        q=s.dome(S,[(0,40,.012,dk),(34,62,.020,dk)],dk,vi,size=1.3,er=.0044); 
        for k,(w,up,bk,ln) in enumerate(((.05,.30,-.06,.16),(.13,.24,-.09,.16),(.20,.15,-.11,.15),(.24,.05,-.12,.13))): b=A_+[g*(-.075+.018*k),.070,-.070]; s.arcs(V(b,b+[g*w*.5,up,bk],b+[g*(w+.05),up*.86,bk*.4],b+[g*(w+ln*.7),up*.80-ln,bk*.2+.08]),s.bone(b[None],**{'Spine2':.8,S+'Shoulder':.2}),dk,.019,18)
        s.bracer(S,dk,vi,off=.008,t0=.07,t1=.03)
    s.collar(top-.06,s.hm+.10,58*D,.016,.070,pl,vi,cut=lambda q:.06*np.abs(np.cos(q*np.pi*3))-.05)
def mag6(s):
    """Çöl Yıldızı: keten ve turkuaz, omuzları örten geniş altın gerdanlık."""
    ln,tq=M.cloth('ece2cb','wave','c79a4c',.12,.84,.12,.05),M.cloth('11666e','brocade','e6be68',.11,.8,.2,.05); gd=M.metal('d9a648',.24,.7,None,False);rw=M.metal('d3a044',.26,.7,'ridge',dark='17707a',scale=.026);inn=M.cloth('d8ccb2');gm=M.gem('1fd0d0',.7);la=M.gem('2a56c8',.35);co=M.gem('d8452a',.35); y,a,top=mbase(s,ln,gd,inn,M.leather('7a5230',False),.010)
    for a0,a1 in ((34,181),(-181,-34)): s.skirt(y+.05,y-s.hip*.90,a0*D,a1*D,.12,ln,gd,26,30,off=.012,leg=.56,shin=.4,wave=.013)
    s.skirt(y+.10,y-.80,-13*D,13*D,.04,tq,gd,22,9,off=.022,leg=.5,shin=.25,mid=True); 
    for c in (-28,28): s.skirt(y+.10,y-.52,(c-9)*D,(c+9)*D,.05,rw,gd,16,7,off=.026,leg=.5,cut=lambda q:-.03*(1-np.abs(q)))
    s.skirt(y+.10,y-.62,150*D,210*D,.125,tq,gd,20,14,off=.028,leg=.5,shin=.2,mid=True); s.torso_plate(y+.045,y+.145,-np.pi,np.pi,.024,rw,gd,8,56,None,.005,'tb'); p=frontpt(s,y+.095,0,.034); s.disc(p,[0,0,1],.046,rw,gd,s.wt([p[1]]),.3,.006); s.stud(p+[0,0,.010],[0,0,1],s.wt([p[1]]),gm,.024,.8,14)
    s.neck(gd,None)
    for r in range(4): # gerdanlık: üst üste halkalar
        y1=top+.030-.034*r; q,P=s.torso_plate(y1-.046,y1,-180*D,180*D,.026+.007*r+.0,[rw,M.metal('1b7f88',.3,.6,None,False),rw,M.metal('2a4fa8',.3,.6,None,False)][r],gd,5,60,lambda q,f:.010*f,.0042,'b')
        if r==3:
            for j in range(2,58,3): s.leaf(P[-1,j],[0,-1,0],P[-1,j]-s.t.C[-1]*[1,0,1]-[0,P[-1,j,1],0],.034,.010,s.wt([y1-.05]),gd,5)
    p=frontpt(s,top-.055,0,.066); gemset(s,p,co,.020,gd)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']; s.sleeve(S,.05,tb.elbow+.02,.075,ln,gd,.09); s.dome(S,[(0,44,.022,rw),(38,64,.032,M.metal('1b7f88',.3,.6,None)),(58,84,.038,rw)],rw,gd,size=1.5,er=.005,psi=170); s.bracer(S,rw,gd,off=.012,t0=.05,t1=.03); s.strap(tb,s.L[S]['ma'],S+'arm',tb.elbow-.05,.03,.020,rw,gd)
        for k in range(2): s.skirt(y+.05,y-.44-.05*k,g*(74+30*k)*D,g*(92+30*k)*D if g>0 else (g*(74+30*k)-18)*D,.08,tq,gd,16,7,off=.022,leg=.5,wave=.004)
def mag7(s):
    """Fırtına: sivri üçgen omuz pelerini, dalgalı kat etek, taç yaka."""
    nv,st=M.cloth('1b2f55','scroll','9fc4ea',.14,.8,.35,.055),M.cloth('46617f','wave','dcecfa',.07,.82,.2,.04); sv=M.metal('ccd9e6',.22,.6,None,False);pl=M.metal('3a5478',.26,.8,'scroll',True,None,.07,'d6e8f8');inn=M.cloth('0e1830');gm=M.gem('6fe0ff',1.); y,a,top=mbase(s,nv,sv,inn,M.leather('152036',False))
    for k,(L,f) in enumerate(((.90,.17),(.66,.16),(.42,.14))):
        for a0,a1 in ((30+12*k,181),(-181,-30-12*k)): s.skirt(y+.05+.004*k,y-s.hip*L,a0*D,a1*D,f,[nv,st,nv][k],sv,24-4*k,32,off=.012+.010*k,leg=.56,shin=.38-.15*k,wave=.010,cut=lambda q:-.075*np.abs(np.sin(q*np.pi*2.5)))
    s.skirt(y+.03,y-.72,-17*D,17*D,.04,pl,sv,18,9,off=.024,leg=.5,shin=.2,mid=True,cut=lambda q:-.10*(1-np.abs(q))); s.belt(y+.085,.075,.028,pl,sv,sv,gm,.040); s.neck(nv,sv)
    s.torso_plate(y+.14,top-.02,-60*D,60*D,.022,pl,sv,18,26,lambda q,k:.014*np.exp(-(q/.10)**2),.005,'tblr',(lambda q:-.05*np.exp(-(q/.3)**2),lambda q:-.09*(1-np.abs(q))),.85)
    p=frontpt(s,top-.13,0,.050); s.stud(p,[0,0,1],s.wt([p[1]]),gm,.020,.9,6)
    for g in (-1,1):
        z=np.array([[0,0],[.045,.030],[.036,.006],[.085,.040],[.072,.014],[.125,.052]]); s.trim(np.stack([p[0]+g*(z[:,0]+.012),p[1]+z[:,1],p[2]-.004-z[:,0]*.42],1),np.repeat(s.wt([p[1]]),6,0),sv,.0055)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']; s.sleeve(S,.05,tb.len-.02,.12,nv,sv,.15); q=s.dome(S,[(0,46,.030,pl),(36,84,.060,st),(52,112,.075,nv)],pl,sv,size=1.9,er=.0052,crest=lambda PS,AL,k:.030*np.cos(PS/2)**4*np.sin(AL)); P,W,d=q[0]
        for j,l in ((15,.22),(12,.15),(18,.15),(9,.10),(21,.10)): s.spike(P[-1,j]-d[-1,j]*.008,d[-1,j]*[1,.2,1]+[0,1.05,0],W[-1,j][None],sv,.013,l,4,bend=[g*.03,.02,0],rows=9,flat=.45)
        c=P[2,15]; s.stud(c,d[2,15],W[2,15][None],gm,.020,.9,6); s.bracer(S,pl,sv,off=.011,t0=.06,t1=.03)
    P,W=s.collar(top-.06,s.hm+.13,46*D,.018,.10,nv,sv,n=10,m=44,cut=lambda q:.075*(1-np.abs(((q*3.5)%1)*2-1))-.075)
def mag8(s):
    """Kan Ayı: kuzgun tüylerinden kabarık manto, zincirler, kan kırmızısı astar."""
    bk,rd=M.cloth('151014','brocade','6a1a22',.12,.85,.3,.05),M.cloth('6d0f1a','scroll','c98a4a',.12,.8,.3,.05); ir=M.metal('8a7a70',.34,.9,None,False);dk=M.metal('1e181b',.30,.9,'scroll',True,None,.055,'b04a3a');fe=M.feather('0c0a0d','3a1620');fr=M.feather('3a0a10','a01c28');gm=M.gem('ff2a30',1.);inn=M.cloth('0d090b'); y,a,top=mbase(s,bk,ir,inn,M.leather('171012',False))
    for a0,a1 in ((42,181),(-181,-42)): s.skirt(y+.05,y-s.hip*.93,a0*D,a1*D,.24,bk,ir,28,30,off=.012,leg=.56,shin=.42,wave=.010,cut=lambda q:.035*np.sin(q*13)); s.skirt(y+.045,y-s.hip*.90,(a0-8 if a0>0 else a0)*D,(a1 if a0>0 else a1+8)*D,.18,rd,None,24,26,off=.004,leg=.56,shin=.4,wave=.008)
    s.skirt(y+.03,y-.78,-20*D,20*D,.05,rd,ir,20,10,off=.018,leg=.5,shin=.22,mid=True,cut=lambda q:-.06*(1-np.abs(q)))
    k=len(s.parts)
    for r in range(4): # belden sarkan tüy etek
        for i in range(24):
            th=(48+264*(i+.5*(r%2))/24)*D;yy=y+.05-.075*r;t=np.array([s.ty(max(yy,s.y0))]);h=np.array([th]);rr=s.t.r(t,h);p=s.t.pos(t,h,rr+.034+.022*r)[0];p[1]=yy;o=np.array([np.sin(th),0,np.cos(th)]);sd=.5+.5*np.sin(th);w=.16*r; s.leaf(p,[o[0]*.30,-1,o[2]*.30],o,.17,.026,s.bone(p[None],Hips=1-w,LeftUpLeg=w*sd,RightUpLeg=w*(1-sd)),fe,7,curl=.012)
    s.join(k); s.torso_plate(y+.13,top-.03,-56*D,56*D,.022,dk,ir,18,24,lambda q,k:.010*(1-q**2),.005,'tblr',(lambda q:-.05*np.exp(-(q/.3)**2),lambda q:-.06*(1-np.abs(q))),.85); s.belt(y+.085,.07,.030,dk,ir,ir,gm,.040); s.neck(bk,ir)
    p=frontpt(s,top-.13,0,.048); a_=np.linspace(-2.3,2.3,26); s.trim(p+np.stack([np.sin(a_)*.040,-np.cos(a_)*.040,0*a_],1),np.repeat(s.wt([p[1]]),26,0),ir,.0075); s.stud(p,[0,0,1],s.wt([p[1]]),gm,.018,.9,14)
    for e in (.055,.095): # göğüs zincirleri
        u=np.linspace(-1,1,34); L=np.stack([frontpt(s,top-.09-e*(1-q*q)-.03,q*58,.044) for q in u]); s.trim(L,s.wt(L[:,1]),ir,.0040); [s.stud(L[i],[0,0,1],s.wt([L[i][1]]),ir,.0072,.9,6) for i in range(1,33,3)]
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']; s.sleeve(S,.05,tb.len-.02,.13,bk,ir,.17); q=s.dome(S,[(0,60,.030,dk)],dk,ir,size=2.0,er=.005,n=9); P,W,d=q[0]; k=len(s.parts)
        for r,(ro,l,wd,op) in enumerate(((8,.21,.030,.75),(6,.19,.028,.85),(4,.16,.026,1.0),(2,.13,.024,1.2))):
            for j in range(1+r%2,29,2): o=unit(d[ro,j]*[1,.4,1]); s.leaf(P[ro,j]-d[ro,j]*.004,np.array([0,-1.,0])+o*op+R.normal(0,.06,3),o+[0,.4,0],l*R.uniform(.88,1.1),wd,W[ro,j],fe,7,curl=.02,lift=.004*(4-r))
        s.join(k);k=len(s.parts)
        for j in range(8,23,2): s.leaf(P[0,j]-d[0,j]*.006,d[0,j]*[.9,.2,.9]+[g*.2,1.0,-.45],[g*.3,0,1.],.22-.012*abs(j-15),.024,W[0,j],fr,9,curl=.03)
        s.join(k); s.bracer(S,dk,ir,off=.011,t0=.06,t1=.03)
    s.collar(top-.06,s.hm+.075,44*D,.018,.060,rd,ir,cut=lambda q:.03*np.abs(q)**2)
def mag9(s):
    """Güneş Kâhini: beyaz altın kat kat cübbe, arkada büyük güneş halkası."""
    wh,rd=M.cloth('efe8d8','brocade','dba43c',.14,.8,.12,.07),M.cloth('8c1a1c','scroll','f0c058',.13,.78,.25,.06); gd=M.metal('e2ac42',.20,.6,None,False);orn=M.metal('dca23a',.20,.7,'scroll',dark='6a430f',scale=.07);wp=M.metal('efe7d4',.26,.5,'scroll',True,'b08a3e',.07,'dca540');gm=M.gem('ff6a1e',.9);inn=M.cloth('d8cdb4'); y,a,top=mbase(s,wh,gd,inn,M.leather('b89a68',False),.013)
    for a0,a1 in ((36,181),(-181,-36)): s.skirt(y+.05,y-s.hip*.93,a0*D,a1*D,.22,wh,gd,28,32,off=.012,er=.006,leg=.56,shin=.42,wave=.010)
    for a0,a1 in ((60,181),(-181,-60)): s.skirt(y+.055,y-s.hip*.60,a0*D,a1*D,.19,rd,gd,20,28,off=.022,er=.0055,leg=.54,shin=.2,wave=.008,cut=lambda q:-.07*(1-np.abs(q)))
    for c in (-44,44,-96,96,-146,146): s.skirt(y+.06,y-.30,(c-19)*D,(c+19)*D,.10,wp,gd,11,10,off=.034,er=.0055,cut=lambda q:-.11*(1-np.abs(q)))
    s.skirt(y+.03,y-.82,-21*D,21*D,.06,rd,gd,22,11,off=.022,er=.006,leg=.5,shin=.22,mid=True); s.skirt(y+.05,y-.36,-14*D,14*D,.06,orn,gd,13,9,off=.036,er=.0055,cut=lambda q:-.11*(1-np.abs(q)))
    s.torso_plate(y+.13,top-.01,-76*D,76*D,.026,wp,gd,18,30,lambda q,k:.012*np.exp(-(q/.12)**2)+.006*(1-q**2),.0065,'tblr',(lambda q:-.07*np.exp(-(q/.3)**2),lambda q:-.08*(1-np.abs(q))),.85); s.belt(y+.09,.095,.032,orn,gd,gd,gm,.050); s.neck(wh,gd)
    p=frontpt(s,top-.165,0,.054); W_=s.wt([p[1]])
    for i in range(12): h=i*30*D; s.spike(p+np.array([np.cos(h)*.030,np.sin(h)*.030,-.002]),[np.cos(h),np.sin(h),-.12],W_,gd,.008,.052 if i%3==0 else .030,6,flat=.5)
    s.disc(p,[0,0,1],.032,orn,gd,W_,.4); s.stud(p+[0,0,.008],[0,0,1],W_,gm,.021,.85,14)
    c=np.array([s.b.at['Neck'][0],s.hm+.03,s.b.at['Neck'][2]-.185]); W2=s.bone(c[None],Spine2=1.); n=72; an=np.linspace(0,2*np.pi,n,endpoint=False) # güneş halkası
    for r_,t_ in ((.250,.0105),(.205,.006)): s.trim(c+np.stack([np.cos(an)*r_,np.sin(an)*r_,0*an],1),np.repeat(W2,n,0),gd,t_,closed=True)
    ra=np.linspace(.205,.250,4)[:,None]; aa=np.linspace(0,2*np.pi,61)[None]; Q=c+np.stack([np.cos(aa)*ra,np.sin(aa)*ra,0*aa*ra],-1); s.grid(Q,np.stack([aa*.225*np.ones_like(ra),(ra-.205)*np.ones_like(aa)],-1),np.repeat(W2,Q.shape[0]*Q.shape[1],0),orn,out=np.tile([0,0,1.],(4,61,1)))
    for i in range(24): h=(i+.5)*15*D; s.spike(c+np.array([np.cos(h),np.sin(h),0])*.248,[np.cos(h),np.sin(h),0],W2,gd,.0125,(.115 if i%2==0 else .060),6,flat=.45)
    for i in range(8): h=i*45*D; s.stud(c+np.array([np.cos(h)*.228,np.sin(h)*.228,.004]),[0,0,1],W2,gm,.0125,.8,10)
    for x in (-.05,.05): s.trim(np.linspace([x,top-.02,s.b.at['Neck'][2]-.11],[x*2.2,s.hm-.155,c[2]],8),np.repeat(W2,8,0),gd,.009)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']; s.sleeve(S,.05,tb.len-.01,.14,wh,gd,.18); s.sleeve(S,.05,tb.elbow+.04,.06,rd,gd,.06,off=.016); q=s.dome(S,[(0,42,.030,orn),(34,66,.050,wp),(58,92,.062,wp),(84,116,.066,orn)],wp,gd,size=2.2,er=.0062); P,W,d=q[0]
        s.stud(P[2,15],d[2,15],W[2,15][None],gm,.022,.9,14); P,W,d=q[1]
        for j,l in ((9,.06),(12,.09),(15,.13),(18,.09),(21,.06)): s.spike(P[-1,j]-d[-1,j]*.004,d[-1,j]*[1,.6,1]+[0,.7,0],W[-1,j][None],gd,.013,l,6,bend=[0,.03,0],flat=.5)
        s.bracer(S,orn,gd,off=.012,t0=.06,t1=.03)
    s.collar(top-.06,s.hm+.06,50*D,.020,.060,wp,gd,cut=lambda q:.02*np.abs(q)**2)
# ================= AY IŞIĞI =================
def petals(s,y,cs,L,w,paint,edge,flare=.05,off=.014,leg=.6,er=.0040,pt=1.6):
    for c in cs: s.skirt(y,y-L,(c-w)*D,(c+w)*D,flare,paint,edge,15,11,off=off,leg=leg,er=er,cut=lambda q:-L*.36*(1-np.abs(q)**pt)+L*.12)
def spi4(s):
    """Kiraz Çiçeği: yaprak yaprak etek, çiçek omuzlar, uzun kurdele."""
    pk,wh=M.cloth('e79ab0','wave','fff2f5',.08,.8,-.25 if False else .0,.028),M.cloth('fbf1ee','scroll','e08aa4',.09,.82,.05,.028); pl=M.metal('f1d3d6',.30,.5,'scroll',True,'a8586e',.05,'d8708f');gd=M.metal('d9b27a',.26,.6,None,False);inn=M.cloth('b85a78','brocade','f4c4d0',.05);gm=M.gem('ff6f9a',.6); y,a,top=s.anc()
    s.under(M.cloth('fbf1ee'),M.cloth('fbf1ee','wave','eeb4c4',.05),M.cloth('8f4660'),M.leather('e9d7cf')); breast(s,y+.13,top,.012,pl,gd,ridge=.004,pec=.013,span=80,neck=.045); s.torso_plate(y+.03,y+.15,-np.pi,np.pi,.013,inn,gd,8,50,None,.003,'tb'); s.belt(y+.06,.030,.022,gd,gd,gd,gm,.022)
    petals(s,y+.04,(0,60,120,180,240,300),.40,34,wh,gd,.085,.012); petals(s,y+.045,(30,90,150,210,270,330),.28,30,pk,gd,.080,.022); 
    for c in (166,194): s.skirt(y+.06,y-.72,(c-9)*D,(c+9)*D,.11,pk,gd,24,7,off=.034,leg=.5,shin=.3,mid=True,wave=.01)
    def flower(c,o,W,r,g_=True):
        o=unit(np.asarray(o,float));x=unit(np.cross(o,[.1,.9,.3]));z=np.cross(o,x);k=len(s.parts)
        for lay,(m_,rr,lf) in enumerate(((5,r,.30),(5,r*.70,.75))):
            for i in range(m_): h=(i+.5*lay)*2*np.pi/m_; d=x*np.cos(h)+z*np.sin(h); s.leaf(c+d*r*.10,d+o*lf,o-d*.5,rr,rr*.46,W,pk if lay==0 else pk,7,curl=-rr*.10,cup=-.35)
        s.join(k); s.stud(c+o*.004,o,W,gd,r*.20,.8,10)
    p=frontpt(s,y+.07,0,.030); flower(p,[0,0,1],s.wt([p[1]]),.060); t=np.array([s.ty(y+.08)]);h=np.array([np.pi]);p=s.t.pos(t,h,s.t.r(t,h)+.03)[0]; flower(p,[0,0,-1],s.wt([p[1]]),.095)
    s.neck(M.cloth('fbf1ee'),gd)
    for S in LR:
        g=s.L[S]['sg']; q=s.dome(S,[(2,52,.006,pl)],pl,gd,size=.9,er=.0036); P,W,d=q[0]; flower(P[2,15]+d[2,15]*.006,d[2,15],W[2,15],.088)
        for j in (6,24): flower(P[4,j]+d[4,j]*.004,d[4,j],W[4,j],.046)
        tb=s.L[S]['arm']; s.sleeve(S,tb.elbow-.02,tb.len-.02,.095,wh,gd,.13); s.bracer(S,pl,gd,off=.007,ridge=.004); s.greave(S,pl,gd,off=.009,ridge=.006,top=.03); s.knee(S,pl,gd,.012,.05)
    s.collar(top-.045,s.hm+.012,54*D,.010,.018,wh,gd)
def spi5(s):
    """Gece Kelebeği: koyu kadife, omuzlarda ve kalçada göz desenli kelebek kanatları."""
    nv=M.cloth('1a1a33','brocade','6f78c0',.06,.8,.2,.03);pl=M.metal('2b2c55',.28,.7,'scroll',True,None,.05,'b8bff0');sv=M.metal('b9bedd',.24,.6,None,False);inn=M.cloth('101022');gm=M.gem('8fa0ff',.9)
    def wing(c):
        n=B.noise(c.h,c.w,c.ppm*.02,c.rng); u=c.x/c.W;v=c.v/c.H; b=B.mixc(B.flat(c.h,c.w,B.C('2a2550')),B.C('7a5fb8'),B.ss(.1,.8,v)); e=np.hypot(u*1.25,(v-.60)*1.0); 
        for r0,r1,cc in ((.30,.27,'e8d9a8'),(.24,.21,'15122c'),(.17,.14,'86a8ff'),(.08,.05,'f6f2ff')): b=B.mixc(b,B.C(cc),B.ss(r0,r1,e))
        ve=B.ss(.010,.003,np.abs(((np.arctan2(u,v+.12)*5.5)%1)-.5)*(v+.12)*.18); b=B.mixc(b,B.C('d8cff5'),ve*.6); rim=B.ss(.90,.97,v); b=B.mixc(b,B.C('14112a'),rim*.8); return b*(.75+.4*n)[...,None],.55-.2*ve+0*n,.15+.3*ve,ve*1.2+(n-.5)*.3
    y,a,top=s.anc(); s.under(nv,inn,inn,M.leather('1c1c36')); breast(s,y+.12,top,.014,pl,sv,ridge=.010,pec=.014,span=82,neck=.055); s.torso_plate(y+.05,y+.14,-165*D,165*D,.012,pl,sv,6,44,edges='b',er=.0032,ycut=(lambda q:0*q,lambda q:-.045*np.exp(-(q/.12)**2)))
    s.belt(y+.045,.032,.020,sv,sv,sv,gm,.024)
    for c,L in ((-58,.52),(58,.52),(-112,.62),(112,.62),(-158,.66),(158,.66)): s.skirt(y+.03,y-L,(c-27)*D,(c+27)*D,.12,nv,sv,18,12,off=.012,leg=.58,shin=.15,wave=.005,cut=lambda q:-.10*(1-np.abs(q)))
    def wingp(c,d,o,l,w,W): 
        d=unit(np.asarray(d,float));o=unit(np.asarray(o,float)-d*(np.asarray(o,float)@d));x=np.cross(d,o);t=np.linspace(0,1,14)[:,None];q=np.linspace(-1,1,13)[None]; wd=w*(np.sin(np.pi*np.clip(t*.80+.06,0,1))**.62)*(1+.10*np.cos(q*np.pi*2.5)*t); P=c+d*(t*l*(1-.13*np.abs(q)**2+.03*np.cos(q*np.pi*4)*t))[...,None]+x*(q*wd)[...,None]+o*(-.10*w*q**2+.10*l*t**2)[...,None]; s.plate(P,np.repeat(np.asarray(W).reshape(1,-1),14*13,0),wing,sv,.0034,out=np.broadcast_to(o,P.shape),edges='blr')
    for S in LR:
        g=s.L[S]['sg']; q=s.dome(S,[(2,46,.010,pl)],pl,sv,size=1.0,er=.004); P,W,d=q[0]; c=P[3,15]
        wingp(c-d[3,15]*.004+[0,0,.0],[g*.95,.62,-.20],[-g*.35,.6,1.],.25,.088,W[3,15]); wingp(c+[0,-.02,.0],[g*1.,-.22,-.10],[g*-.1,.45,1.],.17,.066,W[4,15])
        for x_ in (.10,): t=np.array([s.ty(y+.05)]);h=np.array([g*70*D]);p=s.t.pos(t,h,s.t.r(t,h)+.020)[0]; wingp(p,[g*.42,-1,.10],[g*.9,.2,.6],.30,.095,s.bone(p[None],**{'Hips':.65,S+'UpLeg':.35})); h=np.array([g*128*D]);p=s.t.pos(t,h,s.t.r(t,h)+.020)[0]; wingp(p,[g*.34,-1,-.30],[g*.5,.1,-.9],.36,.10,s.bone(p[None],**{'Hips':.65,S+'UpLeg':.35}))
        s.bracer(S,pl,sv,off=.009,ridge=.008,flare=.012,cut=(lambda q:-.05*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.greave(S,pl,sv,off=.010,ridge=.010,top=.0,cut=(lambda q:-.05*(1-np.abs(q)),lambda q:0*q)); s.cuisse(S,nv,sv,off=.007,span=80); s.sabaton(S,pl,sv,.007,4,80,.0026)
    p=frontpt(s,top-.10,0,.034); 
    for g in (-1,1): s.leaf(p,[g*.9,.55,-.1],[0,0,1],.060,.018,s.wt([p[1]]),sv,6); s.leaf(p,[g*.8,-.45,-.1],[0,0,1],.042,.013,s.wt([p[1]]),sv,6)
    s.stud(p,[0,0,1],s.wt([p[1]]),gm,.013,.9,12); s.neck(nv,sv); s.collar(top-.045,s.hm+.03,50*D,.012,.034,nv,sv,cut=lambda q:.02*np.abs(q)**2)
def spi6(s):
    """Turna: beyaz tüyden etek ve kollar, siyah uçlar, kızıl kuşak."""
    wh=M.cloth('f2f0ea','wave','c9c4b8',.08,.84,.05,.0 or None);rd=M.cloth('a5121f','scroll','f0c776',.08,.78,.15,.034);bk=M.metal('1b1c20',.28,.7,'scroll',True,None,.05,'d9b566');gd=M.metal('d6ae5c',.24,.6,None,False);fw=M.feather('e4e1da','ffffff');fb=M.feather('efece6','121216');gm=M.gem('e8202a',.6);inn=M.cloth('26262b'); y,a,top=s.anc()
    s.under(wh,inn,inn,M.leather('1f1f24')); s.torso_plate(y+.10,top,-180*D,180*D,.011,wh,gd,18,50,None,.0036,'t',(lambda q:-.055*np.exp(-(q/.14)**2),lambda q:0*q),.6); s.torso_plate(y+.12,top-.045,-60*D,60*D,.018,bk,gd,14,22,lambda q,k:.010*np.exp(-((np.abs(q)-.45)/.3)**2-((k-.3)/.3)**2),.0042,'tblr',(lambda q:-.04*np.exp(-(q/.3)**2),lambda q:-.05*(1-np.abs(q))))
    s.torso_plate(y+.015,y+.125,-np.pi,np.pi,.018,rd,gd,8,56,lambda q,k:.004*np.sin(k*np.pi*3),.0038,'tb'); p=frontpt(s,y+.07,0,.026); s.disc(p,[0,0,1],.028,bk,gd,s.wt([p[1]]),.3,.0045); s.stud(p+[0,0,.006],[0,0,1],s.wt([p[1]]),gm,.014,.8,12)
    for c in (-7,9): s.skirt(y+.05,y-.60-.06*(c>0),(c-6)*D,(c+6)*D,.045,rd,gd,20,6,off=.052,leg=.5,shin=.2,mid=True)
    for r,(yy,l,pt_) in enumerate(((-.17,.30,fb),(-.09,.28,fb),(-.02,.24,fw),(.04,.18,fw))): # tüy etek
        k=len(s.parts)
        for i in range(34):
            th=(16+328*(i+.5*(r%2))/34)*D;t=np.array([s.ty(max(y+yy,s.y0))]);h=np.array([th]);rr=s.t.r(t,h);p=s.t.pos(t,h,rr+.050-.010*r+(.030 if yy<-.05 else 0))[0];p[1]=y+yy;o=np.array([np.sin(th),0,np.cos(th)]);sd=.5+.5*np.sin(th);w=min(.75,max(0,-yy*3.2)+.12); s.leaf(p,[o[0]*.28,-1,o[2]*.28],o,l*R.uniform(.94,1.06),.031,s.bone(p[None],Hips=1-w,LeftUpLeg=w*sd,RightUpLeg=w*(1-sd)),pt_,8,curl=.014)
        s.join(k)
    k=len(s.parts)
    for i in range(9): u=(i-4)/4;p=np.array([s.t.C[0,0]+u*.055,y+.03,s.t.C[0,2]-.125+.02*abs(u)]); s.leaf(p,[u*.35,-1,-.34],[0,.3,-1],.74-.16*abs(u),.036,s.bone(p[None],Hips=1.),fb,14,curl=.10)
    s.join(k); s.neck(wh,gd)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']; q=s.dome(S,[(2,40,.010,bk)],bk,gd,size=1.1,er=.004); P,W,d=q[0]
        for r,(ro,l,pt_) in enumerate(((6,.17,fb),(4,.14,fw),(2,.11,fw))):
            k=len(s.parts)
            for j in range(3+r%2,27,2): o=unit(d[ro,j]*[1,.4,1]); s.leaf(P[ro,j]-d[ro,j]*.003,np.array([0,-1.,0])+o*.62,o,l,.024,W[ro,j],pt_,7,curl=.012,lift=.004*(3-r))
            s.join(k)
        k=len(s.parts)
        for i in range(8): # kol tüyleri
            u=.03+.022*i;t=np.array([tb.elbow+u]);h=np.array([(150)*D]);c=tb.pos(t,h,tb.r(t,h)+.010)[0]; s.leaf(c,[g*.45,-.55,-.85],[g*.8,.5,-.1],.15-.006*i,.019,s.bone(c[None],**{S+'ForeArm':1.}),fb,7)
        s.join(k); s.bracer(S,bk,gd,off=.009,ridge=.006); s.greave(S,bk,gd,off=.010,ridge=.010); s.knee(S,bk,gd,.013,.055); s.sabaton(S,bk,gd,.007,4,80,.0026)
    s.collar(top-.045,s.hm+.022,48*D,.011,.022,rd,gd)
def spi7(s):
    """Buz Nilüferi: saydam mavi yaprak zırh, kristal taç yaka."""
    ic=M.metal('b6d8ec',.20,.5,'scroll',True,'4f86a8',.055,'f6fcff');sv=M.metal('e4eef5',.20,.5,None,False);cl=M.cloth('cfe6f4','brocade','6aa4cc',.09,.7,.0,.03);dp=M.cloth('2f6a96','wave','cfeafc',.08,.75,.2,.03);cr=M.gem('a8e4ff',.6);gm=M.gem('3fb0ff',.9);inn=M.cloth('1f4a6e','brocade','8fc4e8',.05); y,a,top=s.anc()
    s.under(inn,inn,M.cloth('24557c'),M.leather('cfdfe8')); breast(s,y+.13,top,.016,ic,sv,ridge=.016,pec=.014,span=84,neck=.05,er=.0044)
    for g in (-1,1): s.torso_plate(y+.06,y+.20,g*4*D,g*80*D,.024,ic,sv,10,16,lambda q,f:.010*(1-q**2),.004,'tblr',(lambda q:.05*q*g,lambda q:.030*q*g))
    s.belt(y+.045,.040,.026,sv,sv,sv,gm,.026); petals(s,y+.04,(0,72,144,216,288),.60,40,dp,sv,.13,.012,.58); petals(s,y+.045,(36,108,180,252,324),.42,34,cl,sv,.14,.022,.56); petals(s,y+.05,(0,60,120,180,240,300),.20,24,ic,sv,.10,.034,.4,.0044)
    for S in LR:
        g=s.L[S]['sg']; q=s.dome(S,[(2,44,.012,ic)],ic,sv,size=1.1,er=.0044); P,W,d=q[0]
        for r,(ro,l,w,up) in enumerate(((5,.135,.044,.30),(4,.115,.038,.75),(3,.090,.030,1.35))):
            for j in range(5+2*(r%2),26,4+0*r): s.leaf(P[ro,j]-d[ro,j]*.004,d[ro,j]*[1,.3,1]+[0,up-.35,0],d[ro,j]*-.4*(1 if up>.5 else -1)+[0,1,0],l,w,W[ro,j],ic if r!=1 else cl,8,curl=.045,cup=.5)
        s.spike(P[0,15],[g*.35,1,0],W[0,15][None],cr,.018,.13,6,rows=5); s.spike(P[1,11],[g*.5,1,.4],W[1,11][None],cr,.012,.08,6,rows=5); s.spike(P[1,19],[g*.5,1,-.4],W[1,19][None],cr,.012,.08,6,rows=5)
        s.bracer(S,ic,sv,off=.010,ridge=.012,flare=.018,cut=(lambda q:-.06*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.greave(S,ic,sv,off=.011,ridge=.014,top=-.01,cut=(lambda q:-.05*(1-np.abs(q)),lambda q:0*q)); s.cuisse(S,inn,sv,off=.007,span=80); s.sabaton(S,ic,sv,.008,4,80,.0028)
    p=frontpt(s,top-.10,0,.040); s.spike(p,[0,-1,.05],s.wt([p[1]]),cr,.012,.055,6); s.spike(p,[0,1,.05],s.wt([p[1]]),cr,.012,.030,6); s.neck(inn,sv)
    n=11; 
    for i in range(n): th=(58+244*i/(n-1))*D; t=np.array([s.t.len*.955]);h=np.array([th]);c=s.t.pos(t,h,s.t.r(t,h)+.016)[0]; o=np.array([np.sin(th),0,np.cos(th)]); l=.075+.055*np.sin(np.pi*i/(n-1)); s.spike(c-[0,.02,0],o*.55+[0,1,0],s.bone(c[None],Spine2=1.),cr if i%2==0 else sv,.012,l,6,rows=5,flat=.7)
def spi8(s):
    """Zümrüt Yılan: gövdeye oturan pul zırh, omuzdan ve koldan dolanan yılanlar."""
    sc=M.scales('0f5a3c','7fe0a4',.017,.24,1.,.2);dk=M.metal('123a2b',.26,.8,'scroll',True,None,.05,'d8b45a');gd=M.metal('d2a94e',.22,.6,None,False);cl=M.cloth('0d3527','brocade','c9a24a',.10,.78,.25,.036);be=M.metal('c8b878',.34,.6,'ridge',dark='6d5a22',scale=.014);gm=M.gem('ff4a2a',.8);ge=M.gem('3dffa0',.7);inn=M.cloth('0a2219'); y,a,top=s.anc()
    s.under(sc,sc,sc,M.leather('0f2a20')); breast(s,y+.15,top,.014,dk,gd,ridge=.008,pec=.015,span=78,neck=.06,er=.0044); 
    for k in range(5): s.torso_plate(y+.03+.028*k,y+.070+.028*k,-34*D,34*D,.016+.0012*k,be,gd,4,16,lambda q,f:.004*(1-q**2),.0024,'b')
    s.belt(y+.03,.045,.022,dk,gd,gd,ge,.028)
    for c,L in ((-70,.66),(70,.66),(-124,.74),(124,.74),(180,.76)): s.skirt(y+.03,y-L,(c-30)*D,(c+30)*D,.12,cl,gd,22,13,off=.012,leg=.58,shin=.25,wave=.005,cut=lambda q:-.05*(1-np.abs(q)))
    for c in (-52,52,-104,104,-154,154): s.skirt(y+.04,y-.20,(c-24)*D,(c+24)*D,.055,dk,gd,9,11,off=.024,er=.0042,cut=lambda q:-.065*(1-np.abs(q)))
    def snake(L,W,r,head=True):
        L=gaussian_filter1d(np.asarray(L),2.,axis=0,mode='nearest');n=len(L);t=np.linspace(0,1,n);T=unit(np.gradient(L,axis=0));x=unit(np.cross(T,[.2,.3,.93]));z=np.cross(T,x);a_=np.linspace(0,2*np.pi,11);rr=r*np.clip(t*3.2,.10,1)**.7*(1-.28*np.exp(-((t-.95)/.03)**2)); Q=L[:,None]+(np.cos(a_)[None,:,None]*x[:,None]+np.sin(a_)[None,:,None]*z[:,None])*rr[:,None,None];ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]
        s.grid(Q,np.stack(np.broadcast_arrays(a_[None]*r,ln[:,None]),-1),np.repeat(W,11,0),M.scales('b9a23a','fff2b0',.012,.22),out=Q-L[:,None],closed=True)
        c=L[-1];d=T[-1];u=unit(np.array([0,1.,0])-d*d[1]);v=np.cross(d,u);k=np.linspace(0,1,8)[:,None];b=np.linspace(0,2*np.pi,13)[None];wd=r*np.interp(k,[0,.3,.6,.85,1],[.9,1.55,1.25,.75,.10]);hh=r*np.interp(k,[0,.3,.6,.85,1],[.9,1.05,.80,.45,.08]); H=c+d*(k*r*4.2)[...,None]+v*(np.cos(b)*wd)[...,None]+u*(np.sin(b)*hh)[...,None]; s.grid(H,np.stack(np.broadcast_arrays(b*r,k*r*4.2),-1),np.repeat(W[-1:],8*13,0),M.scales('cdb548','fff6c4',.010,.2),out=H-(c+d*(k*r*4.2)[...,None]),closed=True)
        for g in (-1,1): e=c+d*r*2.1+v*g*r*.95+u*r*.62; s.stud(e,v*g+u*.6+d*.3,W[-1:],gm,r*.30,.9,8); s.spike(c+d*r*3.7+v*g*r*.42-u*r*.25,-u+d*.25,W[-1:],gd,r*.13,r*1.1)
    for S in LR:
        g=s.L[S]['sg'];l=s.L[S];tb=l['arm']; q=s.dome(S,[(0,44,.012,dk),(38,68,.018,sc),(62,90,.020,sc)],dk,gd,size=1.2,er=.0042)
        n=64;u=np.linspace(0,1,n);t=tb.len*.93-(tb.len*.93-tb.elbow*.62)*u;h=(u*2*np.pi*2.3*g+.6)
        rr=tb.r(np.clip(t,0,tb.len),(h+np.pi)%(2*np.pi)-np.pi)+.017; L=tb.pos(t,h,rr); w=ss(tb.elbow-.05,tb.elbow+.05,t); snake(L,s.bone(L,**{S+'ForeArm':w+1e-4,S+'Arm':1-w+1e-4}),.0125)
        s.bracer(S,dk,gd,off=.006,ridge=.003); s.greave(S,dk,gd,off=.011,ridge=.010,top=.01,cut=(lambda q:-.045*(1-np.abs(q)),lambda q:0*q)); s.knee(S,dk,gd,.014,.055); s.sabaton(S,dk,gd,.008,5,80,.0028)
    n=90;u=np.linspace(0,1,n);ys=np.interp(u,[0,.45,.8,1],[y+.09,top-.14,top-.015,top+.035]);th=np.interp(u,[0,1],[-150,330])*D;T_=np.clip(s.ty(ys),0,s.t.len);L=s.t.pos(T_,th,s.t.r(T_,(th+np.pi)%(2*np.pi)-np.pi)+.034+.018*ss(.7,1,u));L[-8:]+=np.linspace(0,1,8)[:,None]*np.array([.0,.02,.05]); snake(L,s.wt(L[:,1]),.0185)
    s.neck(dk,gd); s.collar(top-.045,s.hm+.03,60*D,.014,.036,dk,gd,cut=lambda q:.03*np.abs(q)**2)
def spi9(s):
    """Güneş Ankası: alev tüylü uzun kuyruk, kat kat altın kanat omuzlar."""
    gd=M.metal('e8b54a',.20,.6,None,False);orn=M.metal('dca03a',.20,.7,'scroll',dark='7a2412',scale=.055);cr=M.metal('a51d1c',.24,.7,'scroll',True,None,.055,'ffd46e');cl=M.cloth('b3201f','brocade','ffcf66',.11,.75,.2,.045);f1=M.feather('ffd060','c21e12',met=.2);f2=M.feather('b81a14','ffc04a',met=.2);f3=M.feather('e89a28','fff0b8',met=.55);gm=M.gem('ffb020',1.);sc=M.scales('c8811f','ffe59a',.016,.22); y,a,top=s.anc()
    s.under(sc,sc,M.scales('7a1a14','e8a83a',.017,.3),M.leather('7a1c16')); breast(s,y+.13,top,.020,cr,gd,ridge=.012,pec=.018,span=88,neck=.05,er=.006); p=frontpt(s,top-.105,0,.046); W_=s.wt([p[1]])
    k=len(s.parts)
    for g in (-1,1):
        for i in range(6): u=i/5; s.leaf(p+[g*.010,-.004,-.004],[g*np.cos((62-95*u)*D),np.sin((62-95*u)*D),-.34*np.cos((62-95*u)*D)],[0,0,1],.125-.050*u,.017,W_,f3,8,curl=-.01)
    s.join(k); s.stud(p,[0,0,1],W_,gm,.020,.9,14); s.ringp(p,[0,0,1],.024,gd,W_,.0045)
    for k in range(3): s.torso_plate(y+.045+.032*k,y+.090+.034*k,-170*D,170*D,.016+.002*(2-k),orn if k%2 else cr,gd,5,46,edges='b',er=.0042,ycut=(lambda q:0*q,lambda q:-.030*np.exp(-(q/.12)**2)))
    s.belt(y+.045,.055,.028,orn,gd,gd,gm,.036)
    for c in (-62,62,-116,116): s.skirt(y+.03,y-.62,(c-30)*D,(c+30)*D,.13,cl,gd,20,13,off=.012,er=.005,leg=.56,shin=.18,wave=.005,cut=lambda q:-.10*(1-np.abs(q)))
    for r,(yy,l,pt_) in enumerate(((-.12,.30,f1),(-.05,.24,f2),(.03,.17,f3))):
        k=len(s.parts)
        for i in range(26):
            th=(24+312*(i+.5*(r%2))/26)*D;t=np.array([s.ty(max(y+yy,s.y0))]);h=np.array([th]);rr=s.t.r(t,h);q=s.t.pos(t,h,rr+.058-.010*r+(.034 if yy<-.04 else 0))[0];q[1]=y+yy;o=np.array([np.sin(th),0,np.cos(th)]);sd=.5+.5*np.sin(th);w=min(.7,max(0,-yy*3.2)+.12); s.leaf(q,[o[0]*.34,-1,o[2]*.34],o,l*R.uniform(.9,1.1),.031,s.bone(q[None],Hips=1-w,LeftUpLeg=w*sd,RightUpLeg=w*(1-sd)),pt_,8,curl=.03)
        s.join(k)
    for lay,(m_,L0,pt_,z) in enumerate(((7,.86,f1,-.135),(6,.66,f2,-.150),(5,.44,f3,-.165))): # kuyruk
        k=len(s.parts)
        for i in range(m_): u=(i-(m_-1)/2)/((m_-1)/2);q=np.array([s.t.C[0,0]+u*.075,y+.05,s.t.C[0,2]+z+.03*abs(u)]); s.leaf(q,[u*.46,-1,-.42],[0,.3,-1],L0*(1-.18*abs(u)),.044,s.bone(q[None],Hips=1.),pt_,16,curl=.15)
        s.join(k)
        for i in range(m_):
            if lay: continue
            u=(i-(m_-1)/2)/((m_-1)/2); d=unit(np.array([u*.46,-1,-.42])); L=L0*(1-.18*abs(u)); o=np.array([0,.3,-1.]);o=unit(o-d*(o@d)); q=np.array([s.t.C[0,0]+u*.075,y+.05,s.t.C[0,2]+z+.03*abs(u)])+d*L*.86+o*(.15*.74+.004); s.stud(q,o,s.bone(q[None],Hips=1.),gm,.017,.6,12); s.ringp(q,o,.022,gd,s.bone(q[None],Hips=1.),.0036,16)
    s.neck(cl,gd)
    for S in LR:
        g=s.L[S]['sg']; q=s.dome(S,[(0,44,.018,orn),(38,68,.026,cr)],orn,gd,size=1.4,er=.0054); P,W,d=q[0]
        for lay,(n_,L0,pt_,wd) in enumerate(((9,.30,f1,.026),(8,.215,f2,.024),(7,.135,f3,.021))):
            k=len(s.parts)
            for i in range(n_): u=i/(n_-1); j=int(round(6+18*u)); an=(74-78*u)*D; s.leaf(P[-2,j]-d[-2,j]*.004+[0,.004*lay,.010*lay],[g*np.cos(an),np.sin(an),-.42],[g*.35,.35,1.],L0*(1-.30*u),wd,W[-2,j],pt_,10,curl=.030)
            s.join(k)
        c=P[1,15]; s.stud(c,d[1,15],W[1,15][None],gm,.018,.9,14); s.ringp(c,d[1,15],.022,gd,W[1,15],.0045)
        s.bracer(S,cr,gd,off=.013,ridge=.012,flare=.020,cut=(lambda q:-.06*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.greave(S,cr,gd,off=.014,ridge=.016,top=-.01,cut=(lambda q:-.055*(1-np.abs(q)),lambda q:0*q)); s.knee(S,orn,gd,.018,.065); s.cuisse(S,sc,gd,off=.010,span=85); s.sabaton(S,cr,gd,.009,5,80,.0030)
    s.collar(top-.05,s.hm+.045,46*D,.014,.044,orn,gd,cut=lambda q:.035*np.abs(np.cos(q*np.pi*2.5))-.02)
if __name__=='__main__':
    for c,(f,hm) in DEF.items():
        body=None
        for t in range(1,10):
            k=c+str(t)
            if t<4 and c!='war': continue
            if ONLY and k not in ONLY: continue
            body=body or Body(f'{SRC}/b_{f}.json',c); s=S2(c,body,hm); globals()[k](s); h_=body.ix('Head'); s.parts=[p for p in s.parts if p['A'][:,h_].mean()<.5]; maps=B.bake(s.parts,2048,t) # başlık çizilmez: yüz ve saç hep açık; print(k,len(s.parts),write(f'{O}/{c}_armor_t{t}.glb',s.parts,maps,f'KDArmor_{c}_{t}',f'{SRC}/{c}_armor_lv01.glb'),flush=True)
