"""Sv. 55-70 zırhları, ikinci tasarım: her birinin silueti ayrıdır (omuz, gövde kesimi, alt beden, sırt parçası tekrar etmez).
python3 zirh4.py ÇIKTI KAYNAK [war13 ...]   — yardımcılar zirh3.py / kisa.py içindedir."""
from zirh3 import *
def cape2(s,y0,y1,c,half,off,flare,paint,edge,n=26,m=16,**k):
    """Merkez açısı seçilebilen pelerin şeridi."""
    e=np.linspace;f=np.linspace
    def kay(a,b,m_,*r): return f(a,b,m_,*r)
    b=s.b;TH=(c+e(-half,half,m)[None])*D*np.ones((n,1));kk=e(0,1,n)[:,None]*np.ones((1,m));q=e(-1,1,m)[None]*np.ones((n,1));cut=k.get('cut');wave=k.get('wave',.010);shin=k.get('shin',.3);er=k.get('er',.0045);Y=y0+(y1-y0+(cut(q) if cut else 0))*kk;hip=s.hip
    r=s.t.r(np.clip(s.ty(np.maximum(Y,hip-.05)),0,s.t.len*.97),TH);cc=np.stack([np.full_like(Y,s.t.C[0,0]),Y,np.interp(np.maximum(Y,hip),s.t.C[:,1],s.t.C[:,2])],-1);d=np.stack([np.sin(TH),0*TH,np.cos(TH)],-1)
    T=b.tris(b.group('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','Hips','Spine'));g=rays(cc.reshape(-1,3),d.reshape(-1,3),T,.4).reshape(n,m);r=np.maximum(r,np.where(np.isnan(g),0,g));r=np.maximum.accumulate(r,0);r=gaussian_filter1d(r,2.2,axis=0,mode='nearest')+off+flare*kk**1.35+wave*np.sin(q*6)*kk
    P=cc+d*r[...,None];A=s.wt(np.maximum(Y,hip)).reshape(-1,len(b.bones));w=ss(hip+.05,hip-.35,Y).reshape(-1)[:,None]*.62;sd=(.5+.42*np.clip(np.sin(TH)*1.2,-1,1)).reshape(-1);sh=(shin*ss(.6,1,kk)).reshape(-1);L=s.bone(P,LeftUpLeg=sd*(1-sh),RightUpLeg=(1-sd)*(1-sh),LeftLeg=sd*sh,RightLeg=(1-sd)*sh)
    return s.plate(P,A*(1-w)+L*w,paint,edge,er,out=d,edges='blr'),P
def govyol(s,ys,ths,off):
    """Gövde yüzeyinde giden çizgi."""
    ys=np.asarray(ys,float);T=np.clip(s.ty(ys),0,s.t.len);h=np.asarray(ths,float)*D;return s.t.pos(T,h,s.t.r(T,h)+off)
def bpos(s,dy,dz,x=0.):
    """Sırtta, ense hizasına göre nokta."""
    n=s.b.at['Neck'];return np.array([n[0]+x,n[1]+dy,n[2]-dz])
def tup(s,L,W,paint,r,n=60,uc=.35):
    """Yüzeyi boyalı kalın boru (ejder gövdesi)."""
    t=np.linspace(0,1,n);u=np.linspace(0,1,len(L));Q=np.stack([np.interp(t,u,L[:,k]) for k in range(3)],1);T=unit(np.gradient(Q,axis=0));x=unit(np.cross(T,[.13,.97,.2]));y=np.cross(T,x);a=np.linspace(0,2*np.pi,13);rr=r*np.interp(t,[0,.12,.6,1],[.8,1,.85,uc*.3]);P=Q[:,None]+(np.cos(a)[None,:,None]*x[:,None]+np.sin(a)[None,:,None]*y[:,None])*rr[:,None,None];ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]
    s.grid(P,np.stack(np.broadcast_arrays(a[None]*r,ln[:,None]),-1),np.repeat(s.wt(Q[:,1]),13,0),paint,out=P-Q[:,None],closed=True);return Q,T
def kristal(s,c,d,W,paint,r,l): s.spike(c,d,W,paint,r,l,6,rows=5,flat=.72)
def halka(s,c,r,W,paint,tr,n=72,a0=0.,a1=360.):
    an=np.linspace(a0,a1,n,endpoint=a1-a0<359)*D;s.trim(c+np.stack([np.cos(an)*r,np.sin(an)*r,0*an],1),np.repeat(W,n,0),paint,tr,closed=a1-a0>359)
def tuyler(s,c,a0,a1,n,L,w,W,paint,geri=.35,o=(0,0,-1),egri=.0,uc=None):
    """Yelpaze gibi açılan tüyler; a derece, 90 yukarı."""
    k=len(s.parts)
    for i,a in enumerate(np.linspace(a0,a1,n)): l=L*(uc(i/(n-1)) if uc else 1);s.leaf(np.asarray(c)+[0,0,-.0015*(i%2)],[np.cos(a*D),np.sin(a*D),-geri],o,l,w,W,paint,10,curl=egri)
    s.join(k)
def kurkomuz(s,S,fu):
    """Tabanı da kürk olan dolgun omuz."""
    rg=np.random.default_rng(3);P,W,d=s.dome(S,[(0,74,.004,None)],fu,None,off=.034,n=7,psi=178)[0];k=len(s.parts)
    for r_ in range(7):
        for j in range(r_%2,P.shape[1],2): o=d[r_,j];dn=unit(np.array([0,-1.,0])+o*.6+rg.normal(0,.10,3));L=.165*rg.uniform(.8,1.25);s.leaf(P[r_,j]-o*.004,dn,o,L,.034*rg.uniform(.85,1.2),W[r_,j],fu,6,curl=-L*.1,side=rg.uniform(-.014,.014),lift=.004*(6-r_))
    s.join(k)
# ---------------- savaşçı
def war10(s):
    """Buzul Şövalyesi: kuzey savaşçısı. Dev ak kürk omuz, kürk etek, çapraz kayış, sol omuzda aşağı bakan buz levhaları."""
    st=M.metal('6f8da3',.24,.9,'scroll',True,None,.10,'d8eefa');sv=M.metal('dbe8f0',.18,.6,None,False);lt=M.leather('3a2a20');l2=M.leather('241a15');ic=M.gem('9fe2ff',.55);gm=M.gem('38b0ff',.9);fu=fur('c2ced6','ffffff');f2=fur('5a4a3e','a08a74');y,a,top=s.anc()
    s.under(lt,M.cloth('2b3338','wave','4c5a64',.08,.9,.12),M.cloth('23292e'),l2);s.pants(M.cloth('2c343a','wave','44525c',.09,.9,.14),.050,.60);s.torso_plate(y+.02,top,-180*D,180*D,.020,lt,None,24,54,None,.004,'')
    s.chest(y+.20,st,sv,.034,62,.016,.020,.04,.0060,.0,low=.06,back=l2)
    p=frontpt(s,top-.20,0,.074);W_=s.wt([p[1]]);s.disc(p,[0,0,1],.052,st,sv,W_,.30,.0060);s.stud(p+[0,0,.014],[0,0,1],W_,gm,.018,.9,14)
    s.ruff(top+.028,top-.085,-180,180,fu,.170,.034,5,34,.030,1.25)
    s.belt(y+.03,.085,.044,l2,sv,st,gm,.050);s.ruff(y+.004,y-.075,-180,180,f2,.200,.034,4,30,.034,1.9);s.skirt(y+.01,y-.50,-15*D,15*D,.05,M.cloth('1f4a66','scroll','cfeafa',.10,.8,.12,.03),sv,18,8,off=.056,leg=.5,mid=True,cut=LEV(.08))
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];kurkomuz(s,S,fu);tb=s.L[S]['arm'];lg=s.L[S]['leg']
        if g>0:
            for j,(w,L0) in enumerate(((.075,.30),(.062,.25),(.050,.20))): s.fin(A_+[.055+.030*j,.085-.012*j,(-.045,.030,-.005)[j]],[.62,-.78,(-.18,.22,.02)[j]],[.8,.6,(-.3,.4,0)[j]],L0,w,SH(s,S),ic if j==1 else st,sv,.0056)
        s.wrap(S,'arm',.10,tb.elbow-.06,l2,sv,.010);s.bracer(S,st if g>0 else lt,sv,off=.020,ridge=.014,flare=.020);k0=lg.knee+.05
        s.wrap(S,'leg',k0,lg.len-.02,f2,None,.026,bulge=.012);[s.strap(lg,s.L[S]['ml'],S+'leg',k0+.05+.075*i,.018,.040,l2,None) for i in range(4)];s.knee(S,st,sv,.034,.070);s.sabaton(S,lt,sv,.016,3)
def war11(s):
    """Fırtına Savaşçısı: ince, hızlı. Solda kolu örten tek büyük kanat ve yarım pelerin; sağ kol levhalı; belde uçuşan kuşak."""
    nv=M.lamellar('28446e','c8dcee',.022,.034,.28);pl=M.metal('1f3557',.22,.9,'scroll',True,None,.09,'a8dcfa');sv=M.metal('d9e4ec',.17,.6,None,False);dk=M.cloth('10182a','wave','2c4468',.08,.86,.14);cl=M.cloth('24559a','brocade','bfe2fb',.13,.76,.22,.05);gm=M.gem('4fdcff',1.);f1,f2_=M.feather('2c5a94','eaf7ff',met=.15),M.feather('dfeefa','6fb4e6',met=.1);y,a,top=s.anc()
    s.under(dk,dk,dk,M.leather('141a26',False));s.pants(M.cloth('15203a','scroll','54789c',.12,.86,.14),.075,.66);s.torso_plate(y+.05,top,-180*D,180*D,.018,nv,sv,26,56,lambda q,k:.010*np.exp(-((np.abs(q)-.16)/.12)**2-((k-.3)/.2)**2),.0044,'b')
    s.torso_plate(top-.16,top-.012,-70*D,70*D,.030,pl,sv,14,30,lambda q,k:.010*np.exp(-((np.abs(q)-.42)/.24)**2),.0054,'tblr',(lambda q:-.045*(1-np.abs(q)),lambda q:-.075*np.clip(1-np.abs(q)*1.6,0,1)))
    z=[(-52,.02),(-20,-.055),(-30,-.075),(8,-.150),(-2,-.170),(34,-.275)];L=govyol(s,[top-.03+b for _,b in z],[t for t,_ in z],.046);L=np.concatenate([np.linspace(L[i],L[i+1],6) for i in range(5)]);s.trim(L,s.wt(L[:,1]),sv,.0075)
    s.belt(y+.045,.105,.036,cl,sv,pl,gm,.040)
    for c,l_,h in ((-62,.72,12),(-86,.60,11),(-38,.50,10)): s.skirt(y+.03,y-l_,(c-h)*D,(c+h)*D,.16,cl,sv,22,8,off=.040,leg=.40,shin=.12,wave=.014,cut=LEV(.09))
    cape2(s,top-.02,.16,152,46,.055,.20,cl,sv,30,22,wave=.020,cut=lambda q:.22*q)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A']
        if g>0:
            s.cap(S,pl,sv,64,1.9)
            for lay,(n_,L0,wd,pt) in enumerate(((8,.50,.036,f1),(7,.38,.032,f2_),(6,.25,.028,f1))):
                k=len(s.parts)
                for i in range(n_): u=i/(n_-1);s.leaf(A_+[.055+.022*lay,.070+.010*lay,-.085+.150*u],[.70-.10*u,-.72,-.55+.85*u],[.75,.6,-.3+.7*u],L0*(1-.26*abs(u-.35)),wd,SH(s,S,.35),pt,10,curl=-.05)
                s.join(k)
        else: s.cap(S,pl,sv,58,1.4);s.lames(S,5,[pl,nv],sv,.05,.30,.026,.012)
        s.bracer(S,pl,sv,off=.018,ridge=.014,flare=.018);s.greave(S,pl,sv,off=.036,ridge=.022,top=-.02,cut=(LEV(.06),lambda q:0*q));s.sabaton(S,pl,sv,.018,5)
    s.collar(top-.05,s.hm+.022,58*D,.022,.030,pl,sv)
def war12(s):
    """Ejderha Muhafızı: baldıra inen pullu kaftan, dikdörtgen omuz kalkanları, gövdeye dolanıp sağ omuzdan bakan ejder."""
    pl=M.scales('7c1f1a','f2a860',.034,.26,1.,.4);dk=M.metal('201a1a',.26,.95,'scroll',True,None,.10,'c98f3e');gd=M.metal('d8a448',.20,.7,None,False);lm=M.lamellar('2a1a16','d79a44',.026,.040,.30);dr=M.scales('d59a3a','fff0c0',.022,.20,1.,.35);gm=M.gem('ffb020',1.);cl=M.cloth('4a1010','brocade','e0a850',.13,.78,.2,.05);y,a,top=s.anc()
    s.under(cl,cl,cl,M.leather('1a1210',False));s.pants(M.cloth('24100e','scroll','8a4a24',.14,.86,.14),.040,.62);s.torso_plate(y+.02,top,-180*D,180*D,.022,pl,gd,28,58,lambda q,k:.012*np.exp(-((np.abs(q)-.17)/.12)**2-((k-.28)/.2)**2),.0050,'b')
    for a0,a1 in ((7,88),(-88,-7),(92,176),(-176,-92)): s.skirt(y+.05,y-.66,a0*D,a1*D,.22,pl,gd,30,22,off=.026,er=.0070,leg=.60,shin=.30,wave=.004)
    s.belt(y+.045,.100,.044,dk,gd,gd,gm,.056);s.skirt(y+.02,y-.30,-11*D,11*D,.04,dk,gd,12,8,off=.060,leg=.4,mid=True,cut=LEV(.07))
    n=70;t=np.linspace(0,1,n);th=-38-430*t;yy=np.interp(t,[0,.10,.5,1],[top-.01,top-.045,top-.19,y+.07]);L=govyol(s,yy,th,.052+.012*np.sin(t*np.pi));L=gaussian_filter1d(L,1.5,axis=0,mode='nearest');Q,T_=tup(s,L,None,dr,.034,80)
    k=len(s.parts)
    for i in range(3,76,3): o=unit(Q[i]-np.array([s.t.C[0,0],Q[i][1],0]));s.spike(Q[i]+o*.024,o*.7+T_[i]*.7+[0,.25,0],s.wt([Q[i][1]]),gd,.010,.045*(1-i/100),5)
    s.join(k);ejderbas(s,Q[0]+[-.026,.075,.0],[-.30,.05,1.],[0,1,0],s.bone(Q[:1],Spine2=.55,RightShoulder=.45),.092,dr,gd,gm)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];s.cap(S,dk,gd,50,1.5);s.lames(S,6,[lm,dk],gd,.0,.36,.044,.030,62,.0054,.0);s.bracer(S,dk,gd,off=.018,ridge=.014,flare=.016);s.greave(S,dk,gd,off=.032,ridge=.022,top=.03);s.sabaton(S,dk,gd,.018,5)
    s.collar(top-.055,s.hm+.012,20*D,.020,.022,dk,gd)
def war13(s):
    """KIYAMET HÜKÜMDARI: yürüyen kale. Küre omuzlar, karnında iblis yüzü, tek parça yan kalkanlar, sırtında kara güneş."""
    bk=M.metal('1a1a1e',.24,.95,'scroll',True,None,.12,'8d959d');b2=M.metal('2d2e34',.28,1.,None);sv=M.metal('cfd5da',.18,.7,None,False);em=M.metal('5a0c0c',.24,.8,'scroll',True,None,.08,'ff6a3a');rd=M.gem('ff1c14',1.);cl=M.cloth('4a080e','brocade','a8885a',.14,.80,.3,.05);y,a,top=s.anc()
    s.under(M.chain('3a3c42'),M.chain('3a3c42'),M.cloth('101012'),M.leather('100e10',False));s.pants(M.cloth('131316','wave','2c2c34',.09,.9,.14),.040,.60);s.chest(y+.16,bk,sv,.056,100,.026,.016,.03,.0078,.0,low=.02,back=b2)
    s.torso_plate(y+.015,y+.215,-88*D,88*D,.062,b2,sv,18,36,lambda q,k:.024*np.exp(-(q/.5)**2-((k-.45)/.4)**2),.0066,'tblr',(lambda q:-.02*(1-q**2),lambda q:-.05*(1-np.abs(q))))
    p=frontpt(s,y+.130,0,.088);W_=s.wt([p[1]])
    for g in (-1,1):
        s.fin(p+[g*.024,.022,.006],[g,.42,-.30],[0,.2,1],.092,.017,W_,rd,sv,.0040,peak=.4);s.fin(p+[g*.012,.052,.004],[g,.62,-.34],[0,.2,1],.150,.020,W_,sv,None,.004);s.arcs(V(p+[g*.040,-.055,.004],p+[g*.070,-.045,.034],p+[g*.066,.0,.044]),W_,sv,.013,14)
        for q in range(3): s.spike(p+[g*(.010+.018*q),-.040-.004*q,.010],[0,-1,.15],W_,sv,.0075,.034-.004*q,5)
    s.fin(p+[0,.040,.006],[0,-1,.05],[0,.1,1],.070,.013,W_,sv,None,.004);s.belt(y+.0,.075,.058,bk,sv,sv,rd,.040)
    for c in (-68,68): s.skirt(y+.03,y-.50,(c-46)*D,(c+46)*D,.15,bk,sv,18,24,off=.062,er=.0084,leg=.55,cut=lambda q:-.07*(1-q**2));s.skirt(y+.035,y-.25,(c-36)*D,(c+36)*D,.10,em,sv,12,18,off=.086,er=.0066,leg=.5,cut=lambda q:-.05*(1-q**2))
    s.skirt(y,y-.44,-13*D,13*D,.05,cl,sv,16,8,off=.066,leg=.5,mid=True,cut=lambda q:.025*np.sin(q*14)-.03)
    for c in (158,202): cape2(s,top-.10,.13,c,17,.062,.17,cl,None,32,18,er=.006,wave=.024,cut=lambda q:.06*np.sin(q*11)+.03*np.sin(q*29+1))
    C=bpos(s,-.02,.205);W2=s.bone(C[None],Spine2=1.);halka(s,C,.150,W2,sv,.0125);halka(s,C,.120,W2,rd,.0060);s.disc(C,[0,0,-1],.108,bk,sv,W2,.22,.0060)
    for i,h in enumerate(np.linspace(-32,212,13)): l=.34 if i%2==0 else .23;d=np.array([np.cos(h*D),np.sin(h*D),-.10]);s.fin(C+d*.145,d,[0,0,-1],l,.034 if i%2==0 else .026,W2,bk if i%2==0 else em,sv,.0056,peak=.18,pw=.8)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];L_=s.dome(S,[(0,58,.012,bk),(50,82,.022,b2),(74,104,.030,bk)],bk,sv,size=4.0,psi=165,n=9,m=34,er=.0082,shift=(.012,.012,0))
        k=len(s.parts);P,W,d=L_[0];[s.stud(P[6,j],d[6,j],W[6,j][None],sv,.014,1.1,9) for j in range(2,33,4)];s.join(k)
        s.lames(S,2,[b2,bk],sv,.16,.30,.036,.018);s.bracer(S,bk,sv,off=.036,ridge=.024,flare=.034);s.greave(S,bk,sv,off=.056,ridge=.032,top=.02);s.knee(S,em,sv,.058,.090);s.sabaton(S,bk,sv,.028,6)
    s.collar(top-.07,s.hm+.030,44*D,.050,.066,b2,sv)
# ---------------- kara büyücü
def mag10(s):
    """Buzul Ruh: kısa kesim ceket, bir yanı bileğe inen etek, sağ kürek kemiğinden fışkıran buz kristalleri, kürk boyunluk."""
    bl=M.cloth('2f6a8e','scroll','d2f0ff',.13,.74,.12,.05);wh=M.cloth('e4eef4','brocade','9cc4da',.11,.78,.0,.04);dk=M.cloth('16242f');sv=M.metal('dbe8f0',.18,.6,None,False);pl=M.metal('8db2c8',.22,.8,'scroll',True,None,.08,'f6fcff');ic=M.gem('58bdf0',.42);i2=M.gem('2a8fd8',.45);gm=M.gem('38b0ff',1.);fu=fur('d2dee6','ffffff');y,a,top=s.anc()
    s.under(dk,bl,dk,M.leather('1c2a34',False));s.pants(M.cloth('1b2b38','wave','4a7288',.10,.86,.14),.060,.64);s.torso_plate(y+.10,top,-180*D,180*D,.014,bl,sv,24,54,None,.0046,'b');s.torso_plate(y+.07,top-.01,-4*D,100*D,.022,wh,sv,24,26,None,.0052,'tblr',(lambda q:-.10*np.clip(.2-q,0,1.2),lambda q:-.04*(1-q)))
    s.belt(y+.080,.060,.026,pl,sv,sv,gm,.036);s.skirt(y+.08,y-.80,18*D,150*D,.26,wh,sv,32,26,off=.022,er=.0054,leg=.50,shin=.36,wave=.010,cut=lambda q:.16*q);s.skirt(y+.08,y-.52,30*D,120*D,.18,bl,sv,24,20,off=.040,er=.0050,leg=.48,shin=.18,cut=lambda q:-.10*(1-np.abs(q)));s.skirt(y+.08,y-.12,-215*D,-20*D,.08,bl,sv,12,34,off=.018,er=.0050,leg=.5)
    s.ruff(top+.050,top-.045,-180,180,fu,.105,.024,4,30,.018,.9)
    C=bpos(s,-.115,.085,-.075);W2=s.bone(C[None],Spine2=.8,RightShoulder=.2);rg=np.random.default_rng(5)
    for i,(dx,dy,dz,l,r) in enumerate(((-.55,1.,-.55,.44,.036),(-.95,.70,-.50,.36,.031),(-.10,1.,-.70,.34,.029),(-1.,.25,-.55,.28,.027),(-.35,.55,-1.,.27,.028),(.35,.80,-.75,.24,.024),(-.80,1.,-.05,.25,.024),(-.70,-.25,-.75,.20,.022),(.15,.30,-1.,.19,.021),(-1.,.55,.0,.19,.020))): kristal(s,C+np.array([dx,dy*.4,0])*.030,[dx,dy,dz],W2,ic if i%3 else i2,r,l)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];s.sleeve(S,.03,tb.elbow+.02,.030,wh if g>0 else bl,sv,.02,off=.012);s.bracer(S,pl,sv,off=.014,ridge=.010,flare=.012,t0=.03,t1=.02)
        if g<0:
            for u,h,l in ((.05,100,.17),(.10,78,.13),(.13,120,.11),(.16,96,.09)): c=s.at(S,u,h,.010);kristal(s,c,[g*.8,.45,-.5],s.bone(c[None],**{S+'ForeArm':1.}),ic,.017,l)
        s.greave(S,pl,sv,off=.028,ridge=.012,top=.03);s.sabaton(S,dk,sv,.010,4)
def mag11(s):
    """Fırtına Büyücüsü: önden arkaya eğik kesilmiş tek yanlı cübbe, solda dev kol, sağda çıplak çelik kol, uçuşan iki uçlu atkı."""
    nv=M.cloth('1c3768','scroll','a6dcfc',.13,.74,.18,.055);sk_=M.cloth('8fb4d8','brocade','f2fbff',.12,.74,.0,.04);dk=M.cloth('0e1626','brocade','345a86',.10,.86);sv=M.metal('dbe6ee',.17,.6,None,False);pl=M.metal('34568a',.22,.9,'scroll',True,None,.08,'d2f0ff');gm=M.gem('58e0ff',1.);y,a,top=s.anc()
    s.under(dk,dk,dk,M.leather('10182a',False));s.pants(dk,.030,.60);s.torso_plate(y,top,-180*D,180*D,.012,dk,None,24,54,None,.004,'');s.torso_plate(y+.03,top-.004,-28*D,190*D,.020,nv,sv,26,42,None,.0056,'tblr',(lambda q:-.22*np.clip(-.45-q,0,1),lambda q:0*q))
    s.belt(y+.055,.115,.030,sk_,sv,sv,gm,.036);s.skirt(y+.05,y-.60,-172*D,172*D,.24,nv,sv,34,56,off=.020,er=.0056,leg=.54,shin=.34,wave=.010,cut=lambda q:-.30*np.sin(q*1.45)+.02*np.sin(q*22));s.skirt(y+.055,y-.34,-172*D,172*D,.17,sk_,sv,22,50,off=.036,er=.0046,leg=.52,shin=.10,wave=.008,cut=lambda q:-.22*np.sin(q*1.45))
    # atkı: boyna dolanan kalın halka ve sırta uçan iki uç
    for j,(yy,o,r) in enumerate(((top+.012,.030,.034),(top+.050,.020,.030))): th=np.linspace(-180,180,60,endpoint=False);L=govyol(s,yy+.016*np.cos(th*D+j)-.020*np.cos(th*D),th,o);s.trim(L,s.wt(L[:,1]),sk_,r,sides=9,closed=True)
    for c,y1,cc in ((168,.30,.05),(200,.52,-.05)): cape2(s,top+.02,y1,c,10,.050,.34,sk_,sv,30,10,wave=.030,cut=lambda q,cc=cc:cc*q)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']
        if g>0: s.sleeve(S,.0,tb.len+.02,.170,nv,sv,.30,off=.016);s.sleeve(S,.0,tb.elbow+.10,.110,sk_,sv,.14,off=.026)
        else: s.cap(S,pl,sv,66,1.8);s.lames(S,4,[pl],sv,.05,.27,.028,.014);s.bracer(S,pl,sv,off=.018,ridge=.016,flare=.026,t0=.02,t1=.01);c=s.at(S,.03,100,.018);[s.fin(c+[0,-.028*k,0],[g*.65,.35-.2*k,-.7],[g*.8,-.2,.4],.17-.035*k,.024,s.bone(c[None],**{S+'ForeArm':1.}),pl,sv) for k in range(3)]
        s.greave(S,pl,sv,off=.030,ridge=.014,top=.02,cut=(LEV(.05),lambda q:0*q));s.sabaton(S,dk,sv,.010,4)
def mag12(s):
    """Karanlık İmparator: önü kapalı ağır kaftan, yatay pagoda omuzlar, başın ardında açılan yelpaze yaka, yere yakın kollar."""
    bk=M.cloth('151019','brocade','6a4a94',.13,.82,.28,.05);vi=M.cloth('4a1f74','scroll','d2a8f8',.13,.74,.18,.05);gd=M.metal('c8a35a',.20,.7,None,False);pl=M.metal('231b2e',.24,.95,'scroll',True,None,.08,'c8a35a');gm=M.gem('a23cff',1.);y,a,top=s.anc()
    s.under(bk,bk,bk,M.leather('100c14',False));s.torso_plate(y,top,-180*D,180*D,.014,bk,None,24,54,None,.004,'');s.skirt(y+.10,y-s.hip*.93,-180*D,180*D,.30,bk,gd,36,64,off=.020,er=.0070,leg=.44,shin=.40,wave=.012);s.skirt(y+.10,y-s.hip*.88,-19*D,19*D,.27,vi,gd,32,12,off=.034,er=.0060,leg=.40,shin=.34,mid=True)
    for c in (-58,58): s.skirt(y+.09,y-.52,(c-17)*D,(c+17)*D,.16,pl,gd,20,12,off=.046,er=.0060,leg=.42,cut=LEV(.10))
    s.torso_plate(y+.12,top-.01,-34*D,34*D,.030,vi,gd,24,20,None,.0060,'tblr',(lambda q:-.06*(1-np.abs(q)),lambda q:0*q));s.belt(y+.095,.130,.040,pl,gd,gd,gm,.052)
    for e in (.045,.085,.125): u=np.linspace(-1,1,40);L=np.stack([frontpt(s,top-.050-e*(1-q*q),q*66,.050) for q in u]);k=len(s.parts);[s.stud(L[i],[0,0,1],s.wt([L[i][1]]),gd,.0080,.9,7) for i in range(0,40,2)];s.join(k)
    s.neck(bk,gd);s.collar(top-.05,s.hm+.255,72*D,.030,.190,vi,gd,n=16,m=44,cut=lambda q:-.10*np.abs(q)**2+.030*np.abs(np.cos(q*np.pi*4.5))-.03)
    N=bpos(s,.0,.0);[s.trim(np.linspace(N+[np.sin(h*D)*.095,.02,np.cos(h*D)*.095],N+[np.sin(h*D)*.262,s.hm+.215-N[1],np.cos(h*D)*.262],8),np.repeat(s.bone(N[None],Spine2=.6,Neck=.4),8,0),gd,.0050) for h in (100,125,152,180,208,235,260)]
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];s.sleeve(S,.02,tb.len-.01,.185,bk,gd,.36,off=.014);s.sleeve(S,.02,tb.len-.10,.130,vi,gd,.22,off=.024)
        for n_,(w,out,yy) in enumerate(((.215,.280,.078),(.185,.235,.110),(.150,.185,.142))): s.pad(S,w,out,.012,pl if n_!=1 else vi,gd,tip=.030,droop=.030,er=.0066,n=1,y0=yy,inn=-.055,roll=0.)
        s.sabaton(S,bk,gd,.010,4)
def mag13(s):
    """SONSUZ GECE: yıldız işlemeli dar gece giysisi, dört uzun kuyruk, omuzlarda havada duran kristaller, arkada dönen çift rün halkası."""
    bk=M.metal('120f1c',.34,.6,'runes',True,inlay='b48cff');ni=M.cloth('0f0c1c','brocade','8a6ad8',.16,.66,.20,.05);vi=M.cloth('3c1866','scroll','e0c0ff',.14,.68,.10,.05);sv=M.metal('d6d4e2',.17,.7,None,False);orn=M.metal('2a1f3a',.22,.9,'scroll',True,None,.07,'cbb0ff');gm=M.gem('8a22ff',1.);cr=M.gem('8a34f0',.50);y,a,top=s.anc()
    s.under(ni,ni,ni,M.leather('0e0b13',False));s.torso_plate(y-.06,top,-180*D,180*D,.010,ni,None,26,54,None,.004,'');s.chest(y+.24,bk,sv,.022,70,.012,.012,.12,.0052,.0,low=.10,back=ni)
    for k in range(4): s.torso_plate(y+.055+.045*k,y+.090+.045*k,-46*D,46*D,.018,orn,sv,5,18,None,.0036,'tblr',(lambda q:-.022*(1-np.abs(q)),lambda q:-.022*(1-np.abs(q))))
    p=frontpt(s,top-.115,0,.044);W_=s.wt([p[1]]);kristal(s,p,[0,1,.08],W_,cr,.020,.060);kristal(s,p,[0,-1,.08],W_,cr,.020,.130);t=np.linspace(-2.6,2.6,34);s.trim(p+np.stack([np.sin(t)*.050,np.cos(t)*-.050,0*t],1),np.repeat(W_,34,0),sv,.0056)
    s.belt(y+.030,.050,.022,orn,sv,sv,gm,.034)
    for c,l_,h,pt in ((158,.98,19,ni),(202,.98,19,ni),(112,.84,17,vi),(248,.84,17,vi)): s.skirt(y+.04,y-s.hip*l_,(c-h)*D,(c+h)*D,.34,pt,sv,36,14,off=.026,er=.0056,leg=.40,shin=.26,wave=.010,cut=LEV(.0) if l_<.9 else (lambda q:.10*np.abs(q)))
    for c in (-70,-40,40,70): s.skirt(y+.04,y-.20,(c-13)*D,(c+13)*D,.06,orn,sv,10,10,off=.030,leg=.5,cut=LEV(.09))
    s.neck(ni,sv);s.collar(top-.05,s.hm+.060,56*D,.018,.050,orn,sv,cut=lambda q:.05*np.abs(q)**2)
    C=bpos(s,-.02,.215);W2=s.bone(C[None],Spine2=1.);halka(s,C,.300,W2,sv,.0095,96);halka(s,C,.262,W2,orn,.0060,90);halka(s,C,.170,W2,sv,.0070,64)
    for i,h in enumerate(np.arange(24)*15.): d=np.array([np.cos(h*D),np.sin(h*D),0]);kristal(s,C+d*(.300 if i%3 else .285),d,W2,cr if i%3==0 else sv,.015 if i%3==0 else .008,.110 if i%3==0 else .040)
    for h in (30,90,150,210,270,330): d=np.array([np.cos(h*D),np.sin(h*D),0]);s.trim(np.linspace(C+d*.170,C+d*.262,5),np.repeat(W2,5,0),orn,.0045)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg']
        for x,yy,z,l,r in ((.085,.150,-.02,.150,.026),(.145,.110,.045,.105,.020),(.140,.115,-.085,.110,.020),(.190,.050,-.015,.085,.017)): c=A_+np.array([g*x,yy,z]);kristal(s,c,[g*.25,1,0],SH(s,S),cr,r,l);kristal(s,c,[-g*.25,-1,0],SH(s,S),cr,r,l*.55)
        s.sleeve(S,tb.elbow-.05,tb.len-.0,.130,vi,sv,.20,off=.012);s.wrap(S,'arm',.10,.135,orn,sv,.012);s.wrap(S,'leg',lg.knee-.12,lg.len-.02,bk,sv,.014,cut=(lambda q:-.06*q,lambda q:0*q));s.sabaton(S,bk,sv,.010,4)
# ---------------- ay ışığı
def spi10(s):
    """Buz Perisi: çiçek gibi açılan taç yaprağı etek, sırtta dört yusufçuk kanadı, omuzsuz korse, uzun eldiven."""
    ic=M.metal('d2e8f4',.16,.5,'scroll',True,'6ea0c0',.055,'ffffff');sv=M.metal('eef5f9',.16,.5,None,False);bl=M.cloth('4a9cc8','scroll','eefaff',.09,.62,.0,.028);wh=M.cloth('f6fafc','brocade','bcdcec',.08,.70,.0,.022);cr=M.gem('6cc8f4',.5);gm=M.gem('38acff',1.);kn=M.feather('8fd0f0','ffffff',met=.35);y,a,top=s.anc();s.bare(boot='dfe9ef')
    s.torso_plate(y-.090,y+.10,-180*D,180*D,.006,wh,None,14,54,None,.0030,'');s.corset(y+.045,top-.045,wh,sv,.012,.060,low=.03,back=.10,bust=.013,lace=bl);s.corset(y+.055,top-.150,ic,sv,.018,.0,low=.05,back=.02,bust=.0);p=frontpt(s,top-.115,0,.034);k=len(s.parts);[s.leaf(p,[np.cos(h*D),np.sin(h*D),.10],[0,0,1],.044,.012,s.wt([p[1]]),ic,6) for h in range(0,360,60)];s.join(k);s.stud(p+[0,0,.006],[0,0,1],s.wt([p[1]]),gm,.012,.9,10)
    pet=lambda q:-.075*np.clip(np.cos(q*np.pi/2),0,1)**.8
    for i in range(9): c=i*40;s.skirt(y+.030,y-.155,(c-24)*D,(c+24)*D,.34,wh,sv,14,13,off=.012,leg=.42,er=.0034,cut=pet)
    for i in range(9): c=i*40+20;s.skirt(y+.034,y-.090,(c-21)*D,(c+21)*D,.24,bl,sv,12,12,off=.020,leg=.40,er=.0034,cut=pet)
    s.hipbelt(ic,sv,gm,.034,.020)
    C=bpos(s,-.125,.085);W2=s.bone(C[None],Spine2=1.)
    for g in (-1,1):
        for h,l,w in ((38,.50,.052),(14,.42,.046),(-20,.34,.040),(-46,.26,.034)): d=np.array([g*np.cos(h*D),np.sin(h*D),-.42]);s.fin(C+[g*.018,.0008*h,0],d,[0,.0,-1],l,w,W2,kn,sv,.0032,n=16,peak=.62,pw=.5,ridge=.003);s.trim(np.linspace(C+[g*.018,.0008*h,-.004],C+unit(d)*l*.92+[0,0,-.006],8),np.repeat(W2,8,0),sv,.0030)
    s.stud(C-[0,0,.012],[0,0,-1],W2,gm,.024,.9,12)
    for S in LR:
        tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.wrap(S,'arm',.075,.100,ic,sv,.006);eldiven(s,S,bl,sv,tb.elbow*.62);c=s.at(S,.05,100,.008);[kristal(s,c+[0,-.024*j,0],[s.L[S]['sg'],.35,-.4],s.bone(c[None],**{S+'ForeArm':1.}),cr,.009,.055-.012*j) for j in range(3)];cizme(s,S,wh,sv,lg.knee-.12);s.greave(S,ic,sv,off=.012,ridge=.012,top=.04,cut=(LEV(.05),lambda q:0*q));s.sabaton(S,ic,sv,.008,4,80,.0028)
def spi11(s):
    """Göksel Ay: yırtmaçlı, bileğe inen dar gece elbisesi, dirsekten sarkan uzun kollar, arkada dev fiyonk ve yatık hilal."""
    nv=M.cloth('18264e','scroll','e4ecff',.12,.66,.10,.036);wh=M.cloth('e8ecf8','brocade','a0b0d4',.09,.68,.0,.028);sv=M.metal('e2e8f0',.16,.6,None,False);gd=M.metal('dcbc78',.20,.6,None,False);gm=M.gem('8ac8ff',1.);y,a,top=s.anc();s.bare(boot='1c2948')
    s.torso_plate(y-.092,y+.10,-180*D,180*D,.007,nv,None,14,54,None,.0030,'');s.corset(y+.02,top-.040,nv,gd,.013,.034,low=.0,back=.14,bust=.013);s.torso_plate(top-.215,top-.150,-70*D,70*D,.022,wh,gd,7,26,None,.0040,'tb',(lambda q:-.020*(1-q**2),lambda q:-.030*(1-np.abs(q))));s.skirt(y+.045,y-.40,-46*D,46*D,.05,wh,gd,18,22,off=.010,leg=.62,er=.0036,cut=lambda q:.10*q)
    s.skirt(y+.05,y-s.hip*.90,24*D,344*D,.20,nv,gd,38,56,off=.012,leg=.46,shin=.42,er=.0046,wave=.008,cut=lambda q:.05*np.abs(q)**3);s.skirt(y+.05,y-.42,120*D,240*D,.17,wh,gd,20,24,off=.022,leg=.42,er=.0042,wave=.008,cut=lambda q:-.10*(1-np.abs(q)))
    s.torso_plate(y+.035,y+.150,-180*D,180*D,.022,wh,gd,8,54,None,.0044,'tb');p=frontpt(s,y+.092,0,.030);gemset(s,p,gm,.014,gd)
    B0=govyol(s,[y+.105],[180],.036)[0];W2=s.wt([B0[1]])
    for g in (-1,1):
        s.leaf(B0,[g,.42,-.30],[0,.35,-1],.250,.080,W2,wh,12,cup=.9,curl=-.05);s.leaf(B0+[0,0,-.012],[g,.02,-.35],[0,.5,-1],.200,.062,W2,nv,12,cup=.9,curl=-.04);s.leaf(B0+[g*.012,-.01,-.004],[g*.35,-1,-.18],[0,.1,-1],.46,.046,W2,wh,14,cup=.25,curl=.03)
    s.stud(B0-[0,0,.020],[0,0,-1],W2,gd,.030,.8,14)
    C=bpos(s,.045,.130);W3=s.bone(C[None],Spine2=1.);t=np.linspace(0,1,40);h=(180+18-216*t+0)*D;h=np.linspace(198,342,40)*D;w=np.sin(np.pi*np.clip(t*.97+.015,0,1))**.7;Q=np.stack([C+np.array([0,.18,0])+np.stack([np.cos(h)*(.27-e*w),np.sin(h)*(.27-e*w)*1.0,0*h],1) for e in (.075,.037,0.)],1)
    for z in (1,-1): s.plate(Q+np.array([0,0,z*.005]),np.repeat(W3,120,0),sv,gd if z>0 else None,.0040,out=np.broadcast_to(np.array([0,0,z*1.]),Q.shape),edges='lr')
    [kristal(s,C+[x,.18-.27*np.cos(np.arcsin(x/.27))-.012,0],[0,-1,0],W3,gm,.007,.05) for x in (-.12,-.06,0,.06,.12)]
    for S in LR:
        tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.wrap(S,'arm',.055,.085,nv,gd,.010,flare=.012);s.sleeve(S,tb.elbow-.06,tb.len+.0,.105,nv,gd,.44,n=20,off=.012);s.sleeve(S,tb.elbow-.02,tb.len-.02,.070,wh,None,.26,off=.008);cizme(s,S,nv,gd,lg.knee+.06);s.sabaton(S,nv,gd,.006,3,80,.0026)
    s.neck(nv,gd,.045)
def spi12(s):
    """Ruh İmparatoriçesi: mor-altın saray giysisi; ensede açılan tavus yelpazesi, önü kısa arkası yerde kuyruk, geniş altın kuşak."""
    rd=M.cloth('4a1c6e','brocade','f0cc84',.13,.66,.10,.045);iv=M.cloth('f2e6f6','scroll','c89ae0',.10,.68,.0,.03);gd=M.metal('e2b45c',.18,.6,None,False);pl=M.metal('6a2f92',.20,.7,'scroll',True,None,.06,'ffdc98');gm=M.gem('ff5ad0',1.);t1,t2=M.feather('2a8f8a','ffd890',met=.25),M.feather('5a2a96','7ff0e0',met=.25);y,a,top=s.anc();s.bare(boot='3a1858')
    s.torso_plate(y-.090,y+.12,-180*D,180*D,.006,rd,None,14,54,None,.0030,'');s.corset(y+.10,top-.036,iv,gd,.012,.066,low=.0,back=.07,bust=.013);s.torso_plate(y+.015,y+.165,-180*D,180*D,.026,pl,gd,10,56,lambda q,k:.004*np.cos(q*40),.0060,'tb',(lambda q:-.030*np.exp(-(q/.12)**2),lambda q:.0*q));p=frontpt(s,y+.085,0,.040);gemset(s,p,gm,.024,gd);k=len(s.parts);[s.leaf(p-[0,0,.004],[np.cos(h*D),np.sin(h*D),.05],[0,0,1],.070,.013,s.wt([p[1]]),gd,7) for h in range(15,375,30)];s.join(k)
    s.skirt(y+.03,y-s.hip*.93,64*D,296*D,.42,rd,gd,38,46,off=.016,leg=.36,shin=.34,wave=.014,er=.0060,cut=lambda q:.58*np.abs(q)**2.0);s.skirt(y+.035,y-.62,86*D,274*D,.30,iv,gd,28,36,off=.028,leg=.34,shin=.14,wave=.010,er=.0050,cut=lambda q:.34*np.abs(q)**2)
    for c in (-44,-15,15,44): s.skirt(y+.03,y-.24,(c-17)*D,(c+17)*D,.12,iv if abs(c)<20 else rd,gd,13,11,off=.018,leg=.5,er=.0042,cut=LEV(.07))
    C=bpos(s,-.045,.080);W2=s.bone(C[None],Spine2=1.);tuyler(s,C,8,172,17,.46,.034,W2,t1,.40,uc=lambda u:.72+.28*np.sin(np.pi*u));tuyler(s,C-[0,0,.010],20,160,12,.31,.030,W2,t2,.36,uc=lambda u:.75+.25*np.sin(np.pi*u))
    for h in np.linspace(8,172,17): d=unit(np.array([np.cos(h*D),np.sin(h*D),-.40]));l=.46*(.72+.28*np.sin(np.pi*(h-8)/164))*.80;s.stud(C+d*l+[0,0,.006],[0,.1,1],W2,gm,.0095,.7,8);s.stud(C+d*l-[0,0,.008],[0,.1,-1],W2,gm,.0095,.7,8)
    s.collar(top-.045,s.hm+.012,74*D,.014,.030,pl,gd)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.sleeve(S,.045,tb.elbow-.03,.040,rd,gd,.03,off=.010);s.sleeve(S,tb.elbow-.05,tb.len-.01,.150,iv,gd,.22,n=18,off=.012);s.strap(tb,s.L[S]['ma'],S+'arm',tb.elbow-.05,.024,.014,gd,None);cizme(s,S,rd,gd,lg.knee-.08);s.greave(S,pl,gd,off=.012,ridge=.012,top=.03,cut=(LEV(.05),lambda q:0*q));s.sabaton(S,pl,gd,.008,4,80,.0030)
def spi13(s):
    """AY TANRIÇASI: ak-altın savaş zırhı; başın ardında ışınlı tam hale, kolları saran aşağı bakan kanat omuzluk, zırhlı bacak, iki uzun şerit."""
    pl=M.metal('f0eee8',.15,.6,'scroll',True,'9a917a',.065,'e2bc5a');wh=M.cloth('fbf8f1','brocade','e0c480',.12,.62,.0,.036);tq=M.cloth('1f8f94','scroll','e6fffb',.10,.62,.05,.034);gd=M.metal('ecc468',.16,.6,None,False);gm=M.gem('18e8da',1.);f1,f2_=M.feather('ffffff','e8cf90',met=.1),M.feather('f4f0e6','8fe0dc',met=.15);y,a,top=s.anc();s.bare(leg=False,sh=wh,boot='e9e4da')
    s.torso_plate(y-.088,y+.12,-180*D,180*D,.007,wh,None,12,54,None,.0030,'');s.corset(y+.06,top-.030,pl,gd,.018,.036,low=.055,back=.03,bust=.016,er=.0056);p=frontpt(s,top-.095,0,.046);gemset(s,p,gm,.018,gd)
    for g in (-1,1): L=govyol(s,np.linspace(top-.10,y+.12,18),g*(6+66*np.sin(np.linspace(0,1,18)*np.pi*.5)),.034);s.trim(L,s.wt(L[:,1]),gd,.0050)
    s.hipbelt(gd,gd,gm,.044,.028)
    for c in (-78,78): s.skirt(y+.025,y-.30,(c-40)*D,(c+40)*D,.12,pl,gd,16,22,off=.026,leg=.60,er=.0060,cut=lambda q:-.10*(1-np.abs(q)));s.skirt(y+.03,y-.16,(c-30)*D,(c+30)*D,.08,pl,gd,11,16,off=.042,leg=.56,er=.0050,cut=lambda q:-.07*(1-np.abs(q)))
    s.skirt(y+.02,y-.44,-12*D,12*D,.05,tq,gd,16,8,off=.030,leg=.5,mid=True,cut=LEV(.08))
    for c in (156,204): cape2(s,top-.05,.07,c,12,.028,.26,tq if c<180 else wh,gd,36,10,wave=.018,er=.0040,cut=lambda q:-.04*(1-np.abs(q)))
    C=bpos(s,.185,.150);W2=s.bone(C[None],Spine2=.7,Neck=.3);halka(s,C,.190,W2,gd,.0095,84);halka(s,C,.160,W2,pl,.0050,72)
    for i,h in enumerate(np.arange(24)*15.): d=np.array([np.cos(h*D),np.sin(h*D),0]);s.fin(C+d*.192,d,[0,0,-1],.115 if i%2==0 else .058,.0115,W2,gd if i%2==0 else pl,None,.003,n=6,peak=.2,ridge=.004)
    for h in (0,45,90,135,180,225,270,315): s.stud(C+np.array([np.cos(h*D),np.sin(h*D),0])*.175,[0,0,1],W2,gm,.0095,.8,8)
    s.trim(np.linspace(bpos(s,-.02,.085),C-[0,.190,0],6),np.repeat(W2,6,0),gd,.0060)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];tb=s.L[S]['arm'];lg=s.L[S]['leg'];s.cap(S,pl,gd,62,1.5,er=.0046)
        for lay,(n_,L0,wd,pt) in enumerate(((7,.36,.026,f1),(6,.26,.024,f2_),(5,.16,.020,f1))):
            k=len(s.parts)
            for i in range(n_): u=i/(n_-1);s.leaf(A_+[g*(.036+.014*lay),.030+.012*lay,-.055+.095*u],[g*(.62-.08*u),-.80,-.42+.62*u],[g*.8,.55,-.25+.5*u],L0*(1-.22*abs(u-.4)),wd,SH(s,S,.3),pt,9,curl=-.03)
            s.join(k)
        s.bracer(S,pl,gd,off=.013,ridge=.012,flare=.016,t0=.02);s.cuisse(S,pl,gd,off=.013,span=96,t0=.12,t1=.07);s.knee(S,gd,gd,.020,.056);s.greave(S,pl,gd,off=.015,ridge=.016,top=.02,cut=(LEV(.05),lambda q:0*q));s.sabaton(S,pl,gd,.009,5,80,.0030)
    s.neck(wh,gd,.045)
if __name__=='__main__':
    for c,(f,hm) in DEF.items():
        body=None
        for t in range(10,14):
            k=c+str(t)
            if ONLY and k not in ONLY: continue
            body=body or Body(f'{SRC}/b_{f}.json',c)
            try:
                s=K(c,body,hm);globals()[k](s);maps=B.bake(s.parts,2048,t);print(k,len(s.parts),write(f'{O}/{c}_armor_t{t}.glb',s.parts,maps,f'KDArmor_{c}_{t}',f'{SRC}/{c}_armor_lv01.glb'),flush=True)
            except Exception: import traceback;print(k,'HATA',traceback.format_exc()[-900:],flush=True)
