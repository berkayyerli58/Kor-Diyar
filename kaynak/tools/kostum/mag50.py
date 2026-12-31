"""Kara Büyücü 50 · Karanlığın Hükümdarı: obsidyen kırığı göğüs, yükselen asimetrik omuz kuleleri, mühürlü göğüs, ağır cübbe, içi bordo yırtık pelerin."""
from kit import *
OBS,GUM,KIZ,BOR='1b1720','8d8794','ff2a1e','5a0c16'
def obsidyen(taban=OBS,kenar='6d6478',damar=.8,rough=.20,olc=.055):
    """Kırık volkan camı: yontuk yüzeyler, parlak kırık kenarı, aralardan sızan kızıl."""
    t,k,e=C(taban),C(kenar),C(KIZ)
    def f(c):
        rg=np.random.default_rng(int(c.W*9000)+7);m=max(6,int(c.W*c.H/olc**2*1.6));p=np.stack([rg.random(m)*c.W-c.W/2,rg.random(m)*c.H],1);Q=np.stack([c.x.ravel()+(nz(c,.03,2).ravel()-.5)*.012,c.v.ravel()],1);d,i=cKDTree(p).query(Q,k=2);yon=rg.normal(size=(m,2));yon/=np.linalg.norm(yon,axis=1)[:,None];h=((Q-p[i[:,0]])*yon[i[:,0]]).sum(1)*.16+rg.random(m)[i[:,0]]*.0022;H=h.reshape(c.h,c.w)
        kn=((d[:,1]-d[:,0])).reshape(c.h,c.w);n=nz(c,.05);yv=rg.random(m)[i[:,0]].reshape(c.h,c.w);col=flat_(c,t)*(.55+.9*yv*.7+.3*(n-.5))[...,None];ed=B.ss(.0034,.0010,kn);H=H-ed*.0011;kb=B.ss(.009,.005,c.e);H=H+kb*.0014;col=B.mixc(col,flat_(c,k)*(.7+.4*n)[...,None],np.maximum(kb*.9,B.ss(.0060,.0036,kn)*(1-ed)*.35))
        w=ed*B.ss(.44,.62,nz(c,.09))*(1-kb);col=B.mixc(col,flat_(c,C('2a0508')),ed*.8);c.isi=e*(w*damar)[...,None];R=rough+.12*(n-.5)+.25*ed;col,R=asinma(c,col,R,H,t,.5);return col,np.clip(R,.10,.9),np.full_like(n,.35)+.6*kb,Hm(c,H)
    return f
def omuz_kule(g):
    """Yerel uzay (omuz merkezi 0): iç içe yükselen, dışa kavisli obsidyen kuleler."""
    A=lambda *k:np.array(k,float);L=[]
    ds=[((-.030,.030,-.010),(.050,.200,-.045),(.030,.385,-.085),.034),((.030,.028,.010),(.125,.150,-.010),(.150,.290,-.050),.030),((.070,.006,.026),(.170,.070,.020),(.235,.165,-.010),.025),((-.050,.020,.032),(-.020,.110,.060),(-.040,.200,.070),.020)] if g>0 else [((.0,.024,-.004),(.090,.110,-.020),(.110,.225,-.055),.030),((.050,.0,.020),(.140,.040,.014),(.200,.110,-.010),.025)]
    for a,b,c_,r in ds:L.append((egri([a,b,c_],12),r))
    def f(p):
        d=elips(p,(.020,-.012,0),(.092,.056,.088))
        for M,r in L:
            for i in range(len(M)-1):
                t0,t1=i/(len(M)-1),(i+1)/(len(M)-1);a,b=M[i],M[i+1];ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);q=p-a-t[:,None]*ab;ax=unit(ab);u=unit(np.cross(ax,[0,0,1.]));v=np.cross(ax,u);x,z=q@u,q@v;rr=r*(1-(t0+(t1-t0)*t))**.62+.0012;el=np.maximum(np.abs(x)*1.0+np.abs(z)*.62,np.abs(z)*1.55)+np.abs(q@ax)-rr;d=birl(d,el*.80,.006)
        q=p*34.;s1=np.abs(((q[:,0]*.8+q[:,1]*.45+q[:,2]*.3)%1)-.5)+np.abs(((q[:,1]*.7-q[:,0]*.4+q[:,2]*.6)%1)-.5);return d-(s1-.5)*.0042
    def malz(p,n):
        N_=len(p);yv=(np.sin(np.floor((p@np.array([27.,15,10])))*12.9+np.floor(p@np.array([-13.6,24,20]))*78.2)*43758.5)%1;c=C(OBS)[None]*(.65+1.0*yv)[:,None]*(.75+.6*np.clip(n[:,1:2],0,1));uz=np.clip((p[:,1]-.10)/.24,0,1);c=c+C('5c2030')*(uz**1.5)[:,None]*.35;R=np.full(N_,.19)+.10*yv;M=np.full(N_,.35);q=p*34.;da=np.minimum(np.abs(((q[:,0]*.8+q[:,1]*.45+q[:,2]*.3)%1)-.5),np.abs(((q[:,1]*.7-q[:,0]*.4+q[:,2]*.6)%1)-.5));w=np.clip(1-da/.030,0,1)*np.clip(1-(p[:,1]-.02)/.20,0,1)*(np.sin(p[:,0]*61+p[:,1]*43+p[:,2]*37)>.1);return c,R,M,C(KIZ)*(w*.9)[:,None]
    return f,malz
def muhur(c,isi=1.):
    """Göğüs mührü: iç içe halka, üçgenler ve işaretler."""
    r=np.hypot(c.x,c.v-c.H/2)/(min(c.W,c.H)/2);a=np.arctan2(c.x,-(c.v-c.H/2));L=np.maximum(np.exp(-((r-.86)/.030)**2),np.exp(-((r-.60)/.022)**2))
    for k0 in(0,np.pi/3):
        q=np.max([np.cos(a-k0-2*np.pi*i/3)*r for i in range(3)],0);L=np.maximum(L,np.exp(-((q-.30)/.020)**2)*(r<.60))
    j=np.floor(a/(2*np.pi)*12);fa=(a/(2*np.pi)*12)%1-.5;L=np.maximum(L,((np.abs(r-.73)<.055)&(np.abs(fa+.18*np.sin(j*2.4))<.07)).astype(np.float32));L=np.maximum(L,((np.abs(r-.73-.03*np.cos(j*3.1))<.014)&(np.abs(fa)<.26)).astype(np.float32));return np.maximum(L,B.ss(.17,.12,r))
def giy(s):
    KDN=s.cls=='spi'
    if KDN:s.bacak_ince(.97,.90,.80,.86)
    y,a,top=s.anc();t=s.t;hm=s.hm;GM_=cizili_metal(GUM,.28,koyu=.6);KM=cizili_metal('3a3540',.32,koyu=.5,uc='b6adc0',uca=.5);OB=obsidyen();OBk=obsidyen(olc=.034)
    nak=lambda c:tirman(c,5 if c.W>.35 else 2,.42,.0050,ust=.10 if c.W>.35 else 0)
    CU=kumas('16121b',nak,'8d2330',None,.84,.0030,.04,.45,met=.25);CUk=kumas('16121b',None,'8d2330','2a0a12',.84,.0030,.04,.45,bgen=.034,met=.35);BO=kumas(BOR,nak,'c9a0a8',None,.70,.0032,.10,.45,met=.4);IC=kumas('0e0c12',None,koyu=.4);DR=deri('1c1418',.55,True,'6a3038');GM=isik(tas('e01810'),KIZ,1.,lambda c,H:.5+.5*nz(c,.01));ZN=cizili_metal('6a6470',.35,halka=.012,koyu=.6)
    if KDN:kiz_taban(s,kumas('16121b',None,koyu=.35,rough=.6,ipek=.12),deri('17110f',.45,False))
    else:s.under(IC,IC,IC,deri('17110f',.5,False))
    # ağır cübbe eteği: önü açık, iki kat; altta bordo
    BO_=min(1.,(y+.02)/.955) # kısa bedende etek yere değmesin
    def et(c0,w,l,p_,uc,off,fl,n=32,m=22,ed=None,lg=.40,wv=.014):
        l*=BO_;k=len(s.parts);s.skirt(y+.05,y-l,(c0-w)*D,(c0+w)*D,fl,p_,ed,n,m,off=off,leg=lg,mid=True,shin=.22,er=.0036,cut=uc,wave=wv);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,n)**1.6,m)
    yir=lambda A_,f:(lambda q:A_*(np.abs(((q*f)%1)-.5)*2)**1.3)
    if not KDN:
        for g in(-1,1):et(g*62,48,.90,CU,(lambda q,g=g:-.05-.10*(g*q<0)*np.abs(q)+.055*np.abs(((q*3.5)%1)-.5)),.020,.150,34,26,GM_)
        et(180,72,.92,CU,yir(.07,3),.018,.170,34,34,GM_);et(0,15,.80,BO,lambda q:-.10*(1-np.abs(q)),.030,.085,28,12,GM_)
        for g in(-1,1):et(g*21,9,.62,CUk,lambda q:-.07*(1-np.abs(q)),.046,.075,22,8,GM_)
        # göğüs: obsidyen kırık levhalar ve büyük mühür
        s.torso_plate(y+.10,hm-.02,-180*D,180*D,.010,CUk,None,20,60,None,.003,'')
        s.torso_plate(top-.255,top-.015,-88*D,88*D,.034,OB,GM_,22,48,lambda q,k:.018*np.exp(-((np.abs(q)-.36)/.24)**2-((k-.35)/.28)**2)+.008*np.exp(-(q/.08)**2),.0050,'tblr',(lambda q:-.055*np.exp(-(q/.20)**2),lambda q:.13*np.abs(q)**1.3-.06*np.exp(-(q/.14)**2)))
        s.torso_plate(top-.24,top-.010,96*D,264*D,.030,OB,GM_,18,40,None,.0046,'tblr',(lambda q:0*q,lambda q:.09*np.abs(q)-.05*np.exp(-(q/.2)**2)))
    else:
        et(180,58,.55,CU,yir(.08,3),.020,.125,30,32,GM_);et(180,46,.50,BO,yir(.05,2),.008,.095,24,22);et(0,11,.60,BO,lambda q:-.11*(1-np.abs(q)),.022,.050,26,11,GM_,.42,.004)
        for g in(-1,1):et(g*24,10,.38,CUk,lambda q:-.07*(1-np.abs(q)),.030,.050,20,9,GM_,.46,.004)
        s.corset(y+.030,top-.050,OBk,GM_,.0100,.050,low=.050,back=.13,bust=.012,er=.0034,lace=cizili_metal('a01828',.5,0.,koyu=.8))
        for g in(-1,1):
            for x0,x1,h0,h1 in((9,24,.045,.200),(30,50,.040,.185),(56,72,.036,.160)):
                u=np.linspace(0,1,16);L=np.array([frontpt(s,y+h0+(h1-h0)*q,g*(x0+(x1-x0)*q**1.4),.0135) for q in u]);s.boynuz(L,lambda t_:.0050*(1-t_)**.6+.0008,s.wt([y+.12]),KM,.75,7,n=16)
        for g in(-1,1):
            for i in range(5):q=frontpt(s,y+.020,g*(46+17*i),.020) if 46+17*i<92 else t.pos(np.array([s.ty(y+.02)]),np.array([g*(46+17*i)*D]),t.r(np.array([s.ty(y+.02)]),np.array([g*(46+17*i)*D]))+.020)[0];o=np.array([np.sin(g*(46+17*i)*D),0,np.cos((46+17*i)*D)]);l_=(.13,.19,.23,.21,.17)[i];s.kanatcik([q+[0,.016,0],q+o*.030-[0,l_*.5,0],q+o*.034-[0,l_,0]],.0200,s.bone(q[None],Hips=.55,**{('Left' if g>0 else 'Right')+'UpLeg':.45}),OBk,o,12,7,.004,.009,KM,.0018,uc=.75,bel=.42)
    p=frontpt(s,top-.112,0,.024) if KDN else frontpt(s,top-.150,0,.052);W=s.wt([p[1]]);R0=.036 if KDN else .062;b_=.55 if KDN else 1.;aa=np.linspace(0,2*np.pi,41);kk=np.linspace(0,1,8)[:,None];Q=p+np.stack([np.cos(aa)[None]*kk*R0,np.sin(aa)[None]*kk*R0,.012*(1-kk**2)*np.ones_like(aa)[None]],-1)
    mt=C('241a24')
    def mb(c):L=muhur(c);c.isi=C(KIZ)*(L*1.)[...,None];n=nz(c,.02);return B.mixc(flat_(c,mt)*(.7+.6*n)[...,None],C('c02018'),L),.34-.1*L,np.full_like(n,.6),Hm(c,-L*.0010+0*n)
    s.grid(Q,np.stack([np.cos(aa)[None]*kk*R0+R0,-np.sin(aa)[None]*kk*R0+R0],-1),np.repeat(W,8*41,0),mb,out=np.tile([0,0,1.],(8,41,1)));s.ringp(p,[0,0,1],R0,GM_,W,.0062*(.6 if KDN else 1),44)
    for i in range(8):r=(i*45+22.5)*D;e=np.array([np.cos(r),np.sin(r),0]);s.kanatcik([p+e*(R0-.004*b_),p+e*(R0+.030*b_)+[0,0,.010*b_],p+e*(R0+(.075 if i%2 else .050)*b_)+[0,0,-.012*b_]],.0125*b_,W,KM,[0,0,1],10,7,.004,.008,None)
    # zincirler
    for g in(-1,1):
        for sark,x1 in((.050,.150),(.085,.165)):
            q=frontpt(s,top-.055,g*62,.016) if KDN else frontpt(s,top-.02,g*52,.050);b=p+[g*R0*.95,-.015,0];u=np.linspace(0,1,30)[:,None];L=b*(1-u)+q*u;L[:,1]-=sark*4*(u*(1-u))[:,0];
            for i,k_ in enumerate(L):
                L[i,2]=max(k_[2],frontpt(s,k_[1],np.degrees(np.arctan2(k_[0]-t.C[0,0],.115 if KDN else .13)),.016 if KDN else .048)[2])
            s.trim(L,np.concatenate([s.wt([v[1]]) for v in L]),ZN,.0026 if KDN else .0040,sides=6)
    # kemer
    s.torso_plate(y+(.012 if KDN else .030),y+(.056 if KDN else .120),-np.pi,np.pi,.016 if KDN else .026,DR,GM_,6,60,edges='tb',er=.0042,ycut=(lambda q:.0*q,lambda q:-.03*np.exp(-(q/.12)**2)));pb=frontpt(s,y+.034,0,.025) if KDN else frontpt(s,y+.070,0,.036);Wb=s.wt([y+.06]);s.stud(pb,[0,0,1],Wb,GM,.021*(.7 if KDN else 1),.6,8);s.ringp(pb,[0,0,1],.026*(.7 if KDN else 1),GM_,Wb,.0055*(.6 if KDN else 1))
    for g in(() if KDN else (-1,1)):
        for i in range(3):q=frontpt(s,y+.075-.004*i,g*(22+17*i),.034);o=[np.sin(g*(22+17*i)*D),0,np.cos((22+17*i)*D)];s.kanatcik([q+[0,.036,0],q+np.array(o)*.010,q-[0,.052+.014*(2-i),0]],.0150,Wb,OBk,o,10,7,.004,.009,None)
    # yaka: arkada yükselen, tek yanı uzun obsidyen dilimler
    n=a['Neck'];K_=[]
    for an in np.linspace(14,166,9):
        r=an*D;h=(.150+.075*np.sin(r)+(.050 if an<80 else 0))*(.80 if KDN else 1);b=n+np.array([np.cos(r)*.098,-.052,-.030-.062*np.sin(r)])*(.80 if KDN else 1);d=np.array([np.cos(r)*.42,1.,-.26*np.sin(r)]);o=np.array([-np.cos(r),.10,.9]);s.kanatcik([b,b+unit(d)*h*.55+[np.cos(r)*.022,0,-.018*np.sin(r)],b+unit(d)*h],.0265*(.80 if KDN else 1),s.bone(b[None],Spine2=.85,Neck=.15),OBk,o,14,7,.006,.008,KM,.0024,uc=.8,bel=.45)
    # omuz kuleleri
    for S,g in(('Left',1),('Right',-1)):
        f,mz=omuz_kule(g);A_=s.L[S]['A']+np.array([g*.012,.040,0.])*(.70 if KDN else 1);ko_=.62 if KDN else 1.;s.yontu(f,(-.12,-.085,-.115),((.27,.41,.115) if g>0 else (.24,.25,.115)),lambda W_,S=S:s.bone(W_,**{S+'Shoulder':.60,S+'Arm':.40}),mz,.0042,5200 if g>0 else 3200,lambda q,A_=A_,g=g,ko_=ko_:q*np.array([g,1,1])*ko_+A_,1.15)
        if g<0:s.parts[-1]['I']=s.parts[-1]['I'][:,::-1]
        s.lames(S,2,[OBk],KM,.024,.090,.015,.011,82,.0028,.014) if KDN else s.lames(S,3,[OBk],KM,.050,.165,.022,.014,88,.0036,.016)
    # geniş kol ağzı ve pençeli ön kolluk
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];k=len(s.parts);s0=tb.elbow-.050 if KDN else .10;s.sleeve(S,s0,tb.len-.055,.060,CU,GM_,.085,18,30,.012);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,18)**2*.6,30);s.sleeve(S,s0+.02,tb.len-.075,.045,BO,None,.070,14,26,.008);s.bracer(S,OBk,KM,off=.010,ridge=.010,flare=.006,t0=.09,t1=.030,cut=(lambda q:-.05*np.exp(-((q-.5)/.2)**2),lambda q:0*q))
    if not KDN:
        for p_,of,ed in((CU,.052,None),(BO,.045,None)):
            k=len(s.parts);s.cape(top-.005,y-.90*BO_,70,of,.120,p_,ed,38,44,wave=.018,shin=.25,cut=lambda q:.13*np.abs(((q*3.3+.2)%1)-.5)*2*(np.abs(np.sin(q*7.7))*.6+.4)+.10*np.abs(q));s.parts[k]['kumas']=np.repeat(np.linspace(0,1,38)**1.4,44)
        for S in LR:s.greave(S,OBk,KM,off=.008,ridge=.010,top=.03,span=95);s.sabaton(S,OBk,KM,.007,4,80,.0026)
    else:
        for S in LR:
            tb=s.L[S]['leg'];cizme(s,S,DR,GM_,tb.knee-.150,off=.0065,top_cut=.055);K.greave(s,S,OBk,KM,off=.0085,ridge=.012,top=.024,bot=.05,span=76,cut=(lambda q:-.080*np.clip(1-np.abs(q),0,1)**1.4,lambda q:-.02*(1-np.abs(q))));c0=tb.pos(np.array([tb.knee-.012]),np.array([0.]),tb.r(np.array([tb.knee-.012]),np.array([0.]))+.016)[0];Wk=s.bone(c0[None],**{S+'UpLeg':.45,S+'Leg':.55})
            for q,l_ in((-1,.060),(0,.095),(1,.060)):s.kanatcik([c0+[q*.010,-.018,0],c0+[q*.020,l_*.45,.016],c0+[q*.026,l_,.004]],.0125,Wk,OBk,[q*.3,0,1],9,5,.004,.007,KM,.0014,uc=.7,bel=.4)
            s.stud(c0+[0,-.016,.006],[0,0,1],Wk,GM,.0085,.8,12);s.strap(tb,s.L[S]['ml'],S+'leg',tb.knee-.205,.014,.004,DR,GM_);s.sabaton(S,OBk,KM,.0028,4,74,.0020)
    s.ayak_ince(.84,.90)
if __name__=='__main__':uret('mag',50,giy)
