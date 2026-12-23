"""Savaşçının koyu çelik zırhları (Sv. 8-50). Ortak dil: işlemeli koyu çelik, parçalı etek, bol siyah pantolon, açık yüz.
Her birinin omuz, göğüs ve etek yapısı ayrıdır. python3 celik.py ÇIKTI KAYNAK [war1 ...]"""
from tasarim2 import *
def pleat(base,hi,n=.013,rough=.30,line=None):
    """Boyuna oluklu çelik etek levhası."""
    m_=M.metal(base,rough,.8,None,False);h=B.C(hi);ln=None if line is None else B.C(line)
    def f(c):
        col,R_,M_,H=m_(c);k=np.abs(((c.x/n)%1)-.5)*2;r=B.ss(.15,.95,k);col=col*(.45+.75*r)[...,None];col=B.mixc(col,h,B.ss(.80,1.,k)*.38);H=H+r*3.2
        if ln is not None: e=B.ss(.0022,.0008,np.abs(c.e-.010));col=B.mixc(col,ln,e);H=H+e
        return col,np.clip(R_+.10*(1-r),.15,.9),M_,H
    return f
class C3(S2):
    def pants(s,paint,bol=.040,alt=.62):
        """Çizme ağzında toplanan bol pantolon."""
        for S in LR:
            tb=s.L[S]['leg'];l=s.L[S];t1=tb.knee+(tb.len-tb.knee)*(alt-.30);T,TH=np.meshgrid(np.linspace(.0,t1,30),np.linspace(-np.pi,np.pi,41),indexing='ij');f=T/t1; o=.010+bol*np.sin(np.pi*np.clip(f*1.02,0,1))**.75*(.55+.45*f)+.007*np.sin(TH*7+f*5)*f+.010*np.exp(-((f-.90)/.07)**2)*np.sin(TH*5)**2; r=gaussian_filter1d(tb.r(T,TH),2.5,axis=0,mode='nearest'); inn=np.sin(TH)*-1; o=o*(1-.55*np.clip(inn,0,1)*(1-f)); P=tb.pos(T,TH,r+o); w=ss(tb.knee-.09,tb.knee+.09,T).reshape(-1); s.plate(P,s.bone(P,**{S+'UpLeg':1-w+1e-4,S+'Leg':w+1e-4}),paint,None,out=s.outv(tb,T,TH),edges='')
            t2=t1; s.strap(tb,l['ml'],S+'leg',t2-.005,.026,.020,M.leather('1c1613'),None)
    def chest(s,y0,paint,edge,off=.024,span=92,pec=.016,ridge=.014,neck=.05,er=.0055,abs_=0.,back=None,low=.0,rows=30):
        y,a,top=s.anc(); G=lambda q,k,q0,k0,wq,wk:np.exp(-((np.abs(q)-q0)/wq)**2-((k-k0)/wk)**2)
        s.torso_plate(y0,top,-span*D,span*D,off,paint,edge,rows,46,lambda q,k:ridge*np.exp(-(q/.09)**2)*(1-.5*k)+pec*G(q,k,.34,.34,.24,.22)+abs_*sum(G(q,k,.14,c,.08,.06) for c in (.62,.78)),er,'tblr',(lambda q:-neck*np.exp(-(q/.30)**2)-.03*np.abs(q)**3,lambda q:-low*np.exp(-(q/.30)**2)))
        s.torso_plate(y0,top-.012,(180-span+2)*D,(180+span-2)*D,off-.002,back or paint,edge,20,34,lambda q,k:.008*np.exp(-((np.abs(q)-.3)/.2)**2-((k-.3)/.25)**2),er)
    def waist(s,n,paint,edge,y0=.035,h=.036,off=.018,dip=.018,er=.0038):
        y=s.hip
        for k in range(n): s.torso_plate(y+y0+h*k,y+y0+h*1.6+h*k,-172*D,172*D,off+.0022*(n-1-k),paint[k%len(paint)] if isinstance(paint,list) else paint,edge,5,48,edges='b',er=er,ycut=(lambda q:0*q,lambda q:-dip*np.exp(-(q/.12)**2)))
    def lames(s,S,n,paints,edge,t0=-.01,t1=.20,off=.022,flare=.016,half=78,er=.0048,point=.02,grow=.0):
        """Omuzdan dirseğe inen, üst üste binen dar levhalar."""
        tb=s.L[S]['arm'];h=(t1-t0)/n
        for j in reversed(range(n)): 
            a=t0+h*j; T0,T1=max(a-.006,0.),a+h*1.30; hw=(half+grow*j)*D; w=(j+.5)/n
            s.limb_plate(S,'arm',T0,T1,90*D-hw,90*D+hw,off+.004*(n-j),paints[j%len(paints)],edge,{'Shoulder':max(0,.35-.5*w),'Arm':1.-max(0,.35-.5*w)},7,20,lambda q,f:flare*f**1.5+.005*np.exp(-(q/.14)**2),er,'tblr',(lambda q:0*q,lambda q,p_=point:-p_*np.abs(q)**1.6+p_*.4))
    def cap(s,S,paint,edge,a1=52,size=1.4,er=.0052,fl=.016,psi=150,**k): return s.dome(S,[(0,a1,fl,paint)],paint,edge,size=size,er=er,psi=psi,**k)[0]
    def fin(s,c,d,o,l,w,W,paint,edge,er=.0042,n=12,curl=.0,hook=0.,ridge=.012,pw=.62,peak=.30):
        """Kalın, sırtı kabarık çelik kanatçık."""
        d=unit(np.asarray(d,float));o=unit(np.asarray(o,float)-d*(np.asarray(o,float)@d));x=np.cross(d,o);t=np.linspace(0,1,n)[:,None];q=np.linspace(-1,1,9)[None]; wd=w*np.where(t<peak,.72+.28*np.sin(t/peak*np.pi/2),np.clip((1-t)/(1-peak),0,1)**pw)+.0012; P=np.asarray(c)+d*(t*l)[...,None]+x*(q*wd+hook*t**2)[...,None]+o*(curl*t**2+ridge*(1-np.abs(q))**1.2*(1-t*.7))[...,None]; s.plate(P,np.repeat(np.asarray(W).reshape(1,-1),n*9,0),paint,edge,er,out=np.broadcast_to(o,P.shape),edges='lr')
        P2=P-o*(ridge*.8*(1-np.abs(q))**1.2*(1-t*.7))[...,None]*2-o*.002; s.grid(P2,np.stack([(q+1)*w*np.ones_like(t),t*l*np.ones_like(q)],-1),np.repeat(np.asarray(W).reshape(1,-1),n*9,0),paint,out=np.broadcast_to(-o,P.shape))
    def flaps(s,cs,L,w,paint,edge,flare=.07,off=.022,y0=.03,pt=.35,er=.0050,leg=.66,n=12,shin=0.): 
        for c in cs: s.skirt(s.hip+y0,s.hip-L,(c-w)*D,(c+w)*D,flare,paint,edge,n,10,off=off,er=er,leg=leg,shin=shin,cut=lambda q:-L*pt*(1-np.abs(q)))
    def crossbelt(s,paint,edge,g=1,w=.020,y0=.10,off=.040,a0=-60,a1=62):
        y,a,top=s.anc();t=np.linspace(0,1,26);ys=y+y0+(top-.02-y-y0)*t;th=g*(a0+(a1-a0)*t)*D;T=s.ty(ys);P=s.t.pos(T,th,s.t.r(T,th)+off);o=unit(P-s.t.pos(T,th,s.t.r(T,th)-.05));x=np.cross(o,unit(np.gradient(P,axis=0)));Q=np.stack([P+x*v+o*(.003*(1-(v/w)**2)) for v in np.linspace(-w,w,5)],1); s.plate(Q,s.wt(Q[...,1]),paint,edge,.003,out=np.repeat(o[:,None],5,1),edges='lr'); return P
    def at(s,S,u,th,off=.0): tb=s.L[S]['arm'];t=np.array([tb.elbow+u]);h=np.array([th*D]); return tb.pos(t,h,tb.r(t,h)+off)[0]
SI='c3cbd3'
bez=lambda c='17171b',p='2e2f38':M.cloth(c,'wave',p,.09,.88,.12)
def temel(s,cw='17171b',zincir='50565e',boot='1d1714'): s.under(M.chain(zincir),M.chain(zincir),M.cloth('121215'),M.leather(boot,False))
def war1(s):
    """Akıncı Çeliği (Sv. 8): sade göğüslük, deri kayış, tek omuzluk, uzun ön ve arka kumaş."""
    st,ed,le=M.metal('565d66',.36,.9,'scroll',dark='1b1f24',scale=.085),M.metal('8d949c',.32,.8,None,False),M.leather('3a281c'); cl=M.cloth('4a1c18','scroll','8a5a3a',.09,.85,.25,.03); y,a,top=s.anc(); temel(s,zincir='5d636b'); s.pants(bez())
    s.torso_plate(y+.03,top-.02,-180*D,180*D,.012,le,None,18,48,None,.004,''); s.chest(y+.20,st,ed,.024,76,.014,.008,.055,.0048); s.crossbelt(le,ed,1); s.belt(y+.055,.070,.030,le,ed,st,None,.040); s.strap(s.t,s.mt,'t',s.ty(y+.005),.022,.034,le,None,56)
    s.skirt(y+.03,y-.50,-17*D,17*D,.045,cl,ed,18,9,off=.040,leg=.5,mid=True,cut=lambda q:-.05*(1-np.abs(q))); s.skirt(y+.03,y-.46,158*D,202*D,.05,cl,ed,18,11,off=.034,leg=.5,mid=True); s.flaps((-62,62),.24,28,st,ed,.045,.028); s.flaps((-112,112),.19,22,le,ed,.05,.024)
    s.neck(M.cloth('4a1c18'),None); P,W,d=s.cap('Left',st,ed,50,1.3); s.lames('Left',3,[st],ed,.05,.17,.022,.012); s.strap(s.L['Right']['arm'],s.L['Right']['ma'],'Rightarm',.07,.05,.018,le,ed)
    for S in LR: s.bracer(S,le if S=='Right' else st,ed,off=.013,ridge=.006); s.greave(S,st,ed,off=.024,ridge=.012,top=.10); s.sabaton(S,le,None,.010,3)
def war2(s):
    """Kızıl Alp Çeliği (Sv. 15): yatay kuşaklı gövde, kola inen dar levhalar, oluklu kısa etek, kızıl kuşak."""
    st,dk,ed=M.metal('4d545d',.32,.9,'ridge',dark='14171b',scale=.030),M.metal('30353c',.30,.9,None),M.metal('9aa2ab',.28,.8,None,False); pl=pleat('545b64','d5dce3',.026,.34,SI); rd=M.cloth('8c1c1a','brocade','d09a50',.075,.8,.15,.03); y,a,top=s.anc(); temel(s); s.pants(bez())
    for k in range(6): h=(top-y-.05)/6; s.torso_plate(top-h*(k+1)-.012,top-h*k,-180*D,180*D,.030-.0022*k+.004*(k<2),st if k%2==0 else dk,ed,6,56,lambda q,f:.005*np.sin(f*np.pi),.0042,'tb' if k==0 else 'b',(lambda q:(-.05*np.exp(-(q/.15)**2) if k==0 else 0*q),lambda q:0*q))
    for x in (-24,24): [s.stud(frontpt(s,top-.045-(top-y-.05)/6*k,x,.040-.002*k),[0,0,1],s.wt([top-.045-(top-y-.05)/6*k]),ed,.0095,.9,10) for k in range(6)]
    s.torso_plate(y-.0,y+.115,-np.pi,np.pi,.036,rd,None,10,56,lambda q,k:.006*np.abs(np.sin(k*np.pi*3)),.004,'tb'); [s.skirt(y+.05,y-L,(c-7)*D,(c+7)*D,.05,rd,None,16,6,off=.060,leg=.5,wave=.004) for c,L in ((-26,.44),(-13,.36))]
    s.flaps(range(-165,180,30),.25,13.5,pl,ed,.115,.022,pt=.22); s.flaps(range(-150,181,30),.18,12,pl,ed,.115,.034,pt=.25)
    s.neck(rd,None); 
    for S in LR: s.cap(S,dk,ed,40,1.4); s.lames(S,6,[st,dk],ed,.00,.29,.024,.012,84,.0042,.012); s.bracer(S,st,ed,off=.014,ridge=.004,flare=.012); s.greave(S,dk,ed,off=.026,ridge=.016,top=.10); s.sabaton(S,dk,ed,.012,5)
def war3(s):
    """Ejder Rünlü Çelik (Sv. 20): gümüş oymalı tek parça göğüs, dik boyunluk, dize inen dört uzun levha."""
    st,ed=M.metal('343c40',.28,.9,'scroll',True,None,.085,'bfcfc8'),M.metal('a9b6b2',.25,.8,None,False);dk=M.metal('262c2f',.30,.9,'runes',inlay='8fb8a8');cl=M.cloth('123a30','brocade','6fa890',.10,.82,.2,.035); gm=M.gem('3fe0a0',.5); y,a,top=s.anc(); temel(s,zincir='474f50'); s.pants(bez('141816','28332e'))
    s.chest(y+.13,st,ed,.026,96,.018,.022,.06,.0060,.010,low=.05); s.waist(3,dk,ed); p=frontpt(s,top-.13,0,.062); gemset(s,p,gm,.017,ed)
    for g in (-1,1): [s.arcs([p+[g*.018,.004-.010*k,0],p+[g*(.055+.01*k),.030-.030*k,.004],p+[g*(.10-.012*k),.050-.052*k,-.020]],s.wt([p[1]]),ed,.0075,12) for k in range(3)]
    s.belt(y+.03,.050,.030,dk,ed,ed,gm,.034); s.flaps((-40,40,-140,140),.54,31,st,ed,.12,.026,pt=.16,leg=.60,n=18,shin=.12); s.flaps((-90,90),.34,20,dk,ed,.09,.036,pt=.25); s.skirt(y+.02,y-.60,-10*D,10*D,.04,cl,ed,20,7,off=.044,leg=.5,shin=.1,mid=True)
    s.neck(cl,ed)
    for S in LR:
        g=s.L[S]['sg']; P,W,d=s.cap(S,st,ed,64,1.7,.006,.026); s.dome(S,[(58,92,.032,dk)],dk,ed,size=1.6,er=.005)
        c=P[1,15]; s.fin(P[2,15]-d[2,15]*.006,[g*.42,.9,-.05],[g*.9,-.4,0],.20,.060,W[2,15],st,ed,hook=0,curl=-.02); s.fin(P[3,10]-d[3,10]*.006,[g*.45,.65,.62],[g*.8,-.4,.3],.12,.038,W[3,10],dk,ed); s.fin(P[3,20]-d[3,20]*.006,[g*.45,.65,-.62],[g*.8,-.4,-.3],.12,.038,W[3,20],dk,ed)
        s.bracer(S,st,ed,off=.016,ridge=.012,flare=.016,cut=(lambda q:-.05*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.greave(S,st,ed,off=.028,ridge=.022,top=.06,cut=(lambda q:-.05*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,dk,ed,.013,5)
    s.collar(top-.055,s.hm+.030,46*D,.024,.044,st,ed,cut=lambda q:.018*np.abs(q)**2)
def war4(s):
    """Demir Kule (Sv. 25): sağ omuzda beş katlı dev siper, sol kol çıplak zincir, tek yanlı bel pelerini."""
    st,dk,ed=M.metal('485263',.29,.9,'scroll',True,None,.09,'c0cbd8'),M.metal('2c333e',.29,.9,None),M.metal('aab6c4',.25,.8,None,False); bl=M.cloth('1d2f56','brocade','7f9ac8',.11,.82,.2,.045);le=M.leather('231b18'); y,a,top=s.anc(); temel(s,zincir='666e78'); s.pants(bez('14151b','2b2f3e'))
    s.torso_plate(y+.04,top-.02,-180*D,180*D,.013,le,None,18,48,None,.004,''); s.torso_plate(y+.10,top,-26*D,100*D,.030,st,ed,24,30,lambda q,k:.018*np.exp(-((q-.15)/.45)**2-((k-.32)/.25)**2)+.010*np.exp(-((q+.6)/.06)**2),.0058,'tblr',(lambda q:-.05*np.clip(-q,0,1)**1.5,lambda q:.06*q)); s.torso_plate(y+.12,top-.01,112*D,232*D,.026,st,ed,18,26)
    for v in (.10,.17,.24): s.strap(s.t,s.mt,'t',s.ty(y+v),.020,.024,le,ed,56)
    s.belt(y+.045,.075,.034,le,ed,dk,None,.044); s.belt(y-.005,.030,.040,le,ed,ed,None,.018)
    s.skirt(y+.02,y-.60,60*D,196*D,.17,bl,ed,24,20,off=.030,leg=.60,shin=.25,wave=.010); s.flaps((-30,28),.30,25,st,ed,.06,.030,pt=.20); s.flaps((-80,-128),.36,24,dk,ed,.08,.030,pt=.28); s.flaps((-55,),.20,18,st,ed,.07,.044)
    s.neck(le,None); S='Right';g=s.L[S]['sg']
    for j,(a0,a1,fl,sz) in enumerate(((0,40,.020,2.6),(30,58,.034,2.7),(48,76,.044,2.8),(66,94,.052,2.9),(84,112,.058,3.0))): s.dome(S,[(a0,a1,fl,st if j%2==0 else dk)],st,ed,size=sz,er=.0066,crest=(lambda PS,AL,k:.030*np.abs(np.cos(PS))**2*np.sin(AL)))
    A_=s.L[S]['A'];Wn=s.bone(A_[None],Spine2=.45,RightShoulder=.55);t=np.linspace(-1.05,1.15,15)[None];u=np.linspace(0,1,8)[:,None];Q=A_+np.stack([g*(-.020+.055*u+0*t),.075+.155*u*(1-.25*t**2),.150*np.sin(t)*(1+.15*u)],-1); s.plate(Q,np.repeat(Wn,120,0),st,ed,.0070,out=np.tile([g*1.,.15,0],(8,15,1))) # boyun siperi
    s.lames(S,3,[dk,st],ed,.13,.27,.024,.012); s.lames('Left',2,[le],ed,.02,.11,.016,.006,70)
    s.bracer('Right',st,ed,off=.018,ridge=.014,flare=.020); s.bracer('Left',le,ed,off=.012,flare=.004)
    for S in LR: s.greave(S,st,ed,off=.028,ridge=.018,top=.05); s.knee(S,dk,ed,.040,.075); s.sabaton(S,dk,ed,.013,4)
def war5(s):
    """Gece Pulu (Sv. 30): iri baklava pul gövde, önü açık kollu etek, arkada çift kuyruk, dirsek ve omuzda bıçaklar."""
    st,ed=M.metal('2f2d3a',.26,.9,None),M.metal('8d82b0',.24,.7,None,False);sc=M.scales('34313f','a79bd0',.060,.26,1.,.55);sm=M.scales('24222c','6d648c',.030,.30,1.,.4);cl=M.cloth('1b1626','brocade','5c4a8a',.10,.84,.2,.04); gm=M.gem('8a5cff',.6); y,a,top=s.anc(); temel(s,zincir='3c3a46'); s.pants(bez('121118','272338'))
    s.torso_plate(y+.045,top,-180*D,180*D,.022,sc,ed,24,56,lambda q,k:.012*np.exp(-((np.abs(q)-.17)/.09)**2-((k-.30)/.2)**2),.0052,'tb',(lambda q:-.09*np.exp(-(q/.11)**2),lambda q:0*q)); s.torso_plate(top-.075,top+.005,-88*D,88*D,.036,st,ed,8,40,None,.0055,'tblr',(lambda q:-.08*np.exp(-(q/.26)**2),lambda q:-.075*np.exp(-(q/.20)**2)))
    p=frontpt(s,top-.170,0,.046); gemset(s,p,gm,.018,ed); [s.fin(p+[g*.012,.004,-.004],[g*.8,.55,-.30],[0,.1,1],.12,.020,s.wt([p[1]]),st,ed,.0028) for g in (-1,1)]
    s.belt(y+.045,.055,.032,st,ed,ed,gm,.030); s.flaps((-66,66),.30,30,sm,ed,.07,.028,pt=.30); 
    for c in (150,-150): s.skirt(y+.04,y-.70,(c-33)*D,(c+33)*D,.17,sc,ed,26,15,off=.030,leg=.52,shin=.22,wave=.004,er=.0060,cut=lambda q,s_=np.sign(c):-.14*np.clip(.5+q*s_*-.5,0,1)); s.skirt(y+.045,y-.34,(c-22)*D,(c+22)*D,.12,st,ed,13,11,off=.044,leg=.5,cut=lambda q:-.12*(1-np.abs(q)))
    s.skirt(y+.03,y-.40,-9*D,9*D,.035,cl,ed,15,6,off=.040,leg=.5,mid=True); s.neck(cl,ed)
    for S in LR:
        g=s.L[S]['sg']; P,W,d=s.cap(S,sm,ed,60,1.2,.005,.012)
        for j,l,w in ((15,.24,.044),(10,.17,.036),(20,.17,.036)): s.fin(P[-2,j]-d[-2,j]*.010,d[-2,j]*[1,.1,1]+[0,.42,-.25],d[-2,j]*-.3+[0,1,0],l,w,W[-2,j],st,ed,hook=0,curl=.05)
        s.lames(S,3,[sm],ed,.09,.25,.020,.012,80); s.bracer(S,st,ed,off=.015,ridge=.016,flare=.010); c=s.at(S,.02,120,.010); s.fin(c,[g*.55,.65,-.75],[g*.8,-.2,.4],.17,.030,s.bone(c[None],**{S+'ForeArm':1.}),st,ed,.0036)
        s.greave(S,st,ed,off=.027,ridge=.026,top=.04,cut=(lambda q:-.07*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,st,ed,.012,6)
def war6(s):
    """Pirinç Kuşaklı Çelik (Sv. 35): yuvarlak göğüs aynası, disk omuzlar, bütün halinde pilili çelik etek."""
    st,bz,dk=M.metal('4a4f55',.29,.9,'scroll',True,None,.09,'d0a050'),M.metal('b98a42',.24,.8,None,False),M.metal('2c2f34',.30,.9,'ridge',dark='101114',scale=.026); pl=pleat('4b5057','c9b078',.034,.32,'c99a4a');ra=M.metal('565b62',.24,.7,'rays',dark='1c1e22'); cl=M.cloth('5a3a14','scroll','d8a850',.08,.8,.2,.03);gm=M.gem('ffb030',.5); y,a,top=s.anc(); temel(s,zincir='6d6a60'); s.pants(bez('17150f','3a3222'))
    s.torso_plate(y+.05,top,-180*D,180*D,.015,dk,bz,20,54,None,.0045,'tb',(lambda q:-.06*np.exp(-(q/.13)**2),lambda q:0*q)); p=frontpt(s,top-.150,0,.040); W_=s.wt([p[1]]); s.disc(p,[0,.05,1],.108,ra,bz,W_,.26,.0085); s.ringp(p+[0,.001,.020],[0,.05,1],.064,bz,W_,.005); s.stud(p+[0,.001,.020],[0,.05,1],W_,st,.040,.5,18); gemset(s,p+[0,.002,.036],gm,.018,bz)
    for i in range(12): h=i*30*D; s.stud(p+[np.cos(h)*.088,np.sin(h)*.088,.010],[0,0,1],W_,bz,.0075,.9,8)
    for g in (-1,1): s.crossbelt(dk,bz,g,.024,.06,.030,-40,40)
    t=np.array([s.ty(top-.16)]);h=np.array([np.pi]);pb=s.t.pos(t,h,s.t.r(t,h)+.024)[0]; s.disc(pb,[0,.05,-1],.100,ra,bz,s.wt([pb[1]]),.24,.008)
    s.torso_plate(y+.01,y+.095,-np.pi,np.pi,.034,cl,bz,8,56,lambda q,k:.004*np.sin(k*np.pi*3),.0045,'tb'); p=frontpt(s,y+.05,0,.056); s.disc(p,[0,0,1],.040,st,bz,s.wt([p[1]]),.4,.0055)
    for a0,a1 in ((7,181),(-181,-7)): s.skirt(y+.03,y-.37,a0*D,a1*D,.155,pl,bz,18,44,off=.022,leg=.62,er=.0070,wave=.004); s.skirt(y+.035,y-.10,a0*D,a1*D,.050,dk,bz,6,40,off=.038,leg=.4,er=.0050,cut=lambda q:-.022*np.abs(np.sin(q*np.pi*4)))
    s.skirt(y+.02,y-.48,-8*D,8*D,.03,cl,bz,16,6,off=.050,leg=.5,mid=True); s.neck(cl,bz)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A']; s.cap(S,dk,bz,56,1.1,.0045,.010); Wo=s.bone(A_[None],**{S+'Shoulder':.4,S+'Arm':.6});o_=unit(np.array([g,.45,.12]));c=A_+[g*.078,.046,.004]; s.disc(c,o_,.104,ra,bz,Wo,.34,.0085); s.ringp(c+o_*.020,o_,.062,bz,Wo,.0045); s.stud(c+o_*.026,o_,Wo,st,.034,.6,14); s.spike(c+o_*.040,o_,Wo,bz,.017,.050)
        s.lames(S,4,[dk,st],bz,.10,.29,.018,.010,86,.0040,.008); s.bracer(S,st,bz,off=.015,ridge=.004,flare=.012); s.greave(S,st,bz,off=.027,ridge=.012,top=.10); s.sabaton(S,dk,bz,.012,5)
def war7(s):
    """Buzul Çeliği (Sv. 40): arkaya yatan kat kat kanat omuzlar, sivri göğüs, uzun lacivert pelerin."""
    st,ed,dk=M.metal('5f7488',.24,.8,'scroll',True,None,.09,'e2eef8'),M.metal('cfdde8',.20,.7,None,False),M.metal('34465a',.26,.9,None); nv=M.cloth('14243f','brocade','7f9fc4',.13,.8,.25,.055); gm=M.gem('58b8ff',.7); y,a,top=s.anc(); temel(s,zincir='6a7682'); s.pants(bez('10141d','26304a'))
    s.chest(y+.15,st,ed,.028,94,.012,.040,.07,.0062,.0,low=.07); [s.torso_plate(y+.17+.055*k,y+.25+.060*k,g*7*D,g*(72-10*k)*D,.046-.004*k,dk if k%2 else st,ed,8,16,lambda q,f:.010*(1-q**2),.0046,'tblr',(lambda q,g=g:.040*q*g,lambda q,g=g:.050*q*g)) for g in (-1,1) for k in range(3)]
    p=frontpt(s,top-.115,0,.078); gemset(s,p,gm,.020,ed); s.waist(3,dk,ed,dip=.040); s.belt(y+.03,.050,.032,dk,ed,ed,gm,.034)
    for c,L,w in ((-34,.46,17),(34,.46,17),(-70,.40,16),(70,.40,16),(-105,.34,16),(105,.34,16)): s.skirt(y+.03,y-L,(c-w)*D,(c+w)*D,.10,st if abs(c)!=70 else dk,ed,15,9,off=.026+.008*(abs(c)==70),er=.0055,leg=.62,cut=lambda q:-.16*(1-np.abs(q))**1. if False else -.15*np.clip(1-np.abs(q),0,1))
    s.cape(top-.03,.16,54,.085,.17,nv,ed,30,26,er=.005,wave=.015); s.neck(nv,ed)
    for S in LR:
        g=s.L[S]['sg']; P,W,d=s.cap(S,dk,ed,46,1.4)
        for r_,(n_,l,w,oz) in enumerate(((5,.36,.050,-.050),(4,.27,.046,.010),(3,.18,.042,.060))):
            for k in range(n_): u=k/max(1,n_-1); an=(62-62*u)*D; c=s.L[S]['A']+np.array([g*(.010+.030*u),.080-.018*u+.010*r_,oz-.02]); s.fin(c,[g*np.cos(an),np.sin(an),-.55],[-g*.2,.55,1.],l*(1-.20*u),w,W[2,15],st if (k+r_)%2==0 else dk,ed,.0045,ridge=.010,curl=-.015)
        s.lames(S,3,[st,dk],ed,.07,.24,.022,.012); s.bracer(S,st,ed,off=.016,ridge=.018,flare=.014,cut=(lambda q:-.07*np.exp(-((q-.5)/.18)**2),lambda q:0*q)); s.greave(S,st,ed,off=.028,ridge=.030,top=.02,cut=(lambda q:-.08*(1-np.abs(q)),lambda q:0*q)); s.sabaton(S,dk,ed,.013,6)
def war8(s):
    """Kan Demiri (Sv. 45): baştan aşağı ağır plaka, köşeli blok omuzlar, kızıl derzler."""
    bk,st,rd=M.metal('24262b',.30,1.,'scroll',True,None,.11,'8e1a1c'),M.metal('3b3f46',.30,1.,None),M.metal('9c1f20',.26,.8,None,False); ri=M.metal('2a2c32',.32,.9,'ridge',dark='4a0c0e',scale=.034);cl=M.cloth('240a0d','scroll','7a1a1e',.12,.84,.3,.04);gm=M.gem('ff2626',.7); y,a,top=s.anc(); temel(s,zincir='3a3c42'); s.pants(bez('100f11','2b1719'),.030)
    s.chest(y+.165,bk,rd,.044,97,.022,.012,.045,.0078,.0,low=.02); s.torso_plate(y+.21,top-.05,-30*D,30*D,.066,st,rd,14,16,lambda q,k:.010*(1-q**2),.0062,'tblr',(lambda q:-.030*(1-np.abs(q)),lambda q:-.060*(1-np.abs(q)))); p=frontpt(s,top-.145,0,.086); gemset(s,p,gm,.020,rd)
    s.waist(4,[st,ri],rd,.030,.040,.034,.010,.0052); s.belt(y+.02,.068,.050,bk,rd,st,gm,.044)
    for j in range(4): [s.skirt(y+.03-.085*j,y-.055-.090*j,(c-w)*D,(c+w)*D,.018,bk if j%2==0 else st,rd,6,16,off=.044+.016*j,er=.0060,leg=.45+.05*j) for c,w in ((-50,40),(50,40),(-138,38),(138,38))]
    s.skirt(y+.0,y-.50,-9*D,9*D,.04,cl,rd,18,6,off=.060,leg=.5,mid=True); s.skirt(y+.0,y-.56,168*D,192*D,.06,cl,rd,18,8,off=.050,leg=.5,mid=True); s.neck(st,None)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'] # köşeli blok omuz
        for j in range(4):
            v=np.linspace(-1,1,21)[None];u=np.linspace(0,1,9)[:,None]; sq=np.sign(v)*np.abs(v)**.8; W2=.150+.010*j; dz=W2*sq*(1-.10*u); X=(-.060 if j==0 else .040+.0*j)+(.185 if j==0 else .100)*np.minimum(1,u*1.9)**.8+.010*j; Y=(.118 if j==0 else .075-.062*j)-(.095 if j==0 else .085)*np.clip((u-.42)/.58,0,1)**1.3-.016*np.abs(v)**5
            if j: X=.118+.012*j+.030*u*0+.018*u-.050*np.abs(v)**4;Y=.060-.060*(j-1)-.085*u
            else: X=X-.045*np.abs(v)**5*u
            Q=A_+np.stack([g*X*np.ones_like(v),Y*np.ones_like(v),dz],-1); s.plate(Q,s.bone(Q,**{S+'Shoulder':.62-.12*j,S+'Arm':.38+.12*j}),bk if j%2==0 else st,rd,.0074,out=np.stack([g*(.4+u)*np.ones_like(v),(1.2-u)*np.ones_like(v),v*.6*np.ones_like(u)],-1))
        for z_ in (-.085,0,.085): s.spike(A_+[g*.085,.112,z_],[g*.30,1,0],s.bone(A_[None],**{S+'Shoulder':.62,S+'Arm':.38}),rd if z_==0 else st,.022,.115 if z_==0 else .075,4)
        s.bracer(S,bk,rd,off=.024,ridge=.020,flare=.026); tb=s.L[S]['arm']; s.limb_plate(S,'arm',tb.elbow-.085,tb.elbow+.05,15*D,165*D,.032,st,rd,{'Arm':.4,'ForeArm':.6},9,14,lambda q,f:.022*np.exp(-(q/.4)**2-((f-.5)/.3)**2),.0055)
        s.cuisse(S,bk,rd,off=.030); s.knee(S,st,rd,.046,.095,(rd,.022,.070)); s.greave(S,bk,rd,off=.034,ridge=.026,top=.03); s.sabaton(S,st,rd,.022,6)
    s.collar(top-.06,s.hm+.035,52*D,.034,.058,bk,rd)
def war9(s):
    """Hükümdar Çeliği (Sv. 50): altın işlemeli siyah plaka, yükselen boynuz omuzlar, katlı uzun etek, kızıl pelerin."""
    bk,gd,go=M.metal('191a1f',.24,.9,'scroll',True,None,.10,'e8b452'),M.metal('e2ae48',.20,.6,None,False),M.metal('c8922f',.21,.8,'scroll',dark='4a2f0a',scale=.075); st=M.metal('33363d',.26,.9,'runes',inlay='d8a548'); cr=M.cloth('6a0f18','brocade','e0b050',.14,.8,.25,.06); gm=M.gem('ff4a2a',.8); y,a,top=s.anc(); temel(s,zincir='4c4a46'); s.pants(bez('110f10','33261a'))
    s.chest(y+.14,bk,gd,.032,97,.022,.020,.06,.0078,.0,low=.05); p=frontpt(s,top-.130,0,.066);W_=s.wt([p[1]]); s.disc(p,[0,0,1],.034,go,gd,W_,.5,.006); s.stud(p+[0,0,.012],[0,0,1],W_,gm,.020,.8,14)
    for g in (-1,1):
        for k,(l,up) in enumerate(((.17,.62),(.15,.18),(.12,-.28))): s.fin(p+[g*.026,.006-.010*k,-.004],[g,up,-.52],[0,.1,1],l,.026,W_,go,gd,.0036,curl=0)
    s.waist(4,[bk,go],gd,.035,.038,.024,.035,.0050); s.belt(y+.025,.070,.040,go,gd,gd,gm,.050)
    for c in (-42,42,-86,86): s.skirt(y+.02,y-.66,(c-24)*D,(c+24)*D,.17,bk,gd,24,13,off=.026,er=.0070,leg=.60,shin=.25,cut=lambda q:-.08*(1-np.abs(q))); s.skirt(y+.03,y-.40,(c-19)*D,(c+19)*D,.12,st,gd,15,11,off=.038,er=.0060,cut=lambda q:-.09*(1-np.abs(q))); s.skirt(y+.035,y-.18,(c-14)*D,(c+14)*D,.06,go,gd,9,9,off=.050,er=.0052,cut=lambda q:-.07*(1-np.abs(q)))
    s.skirt(y+.01,y-.62,-13*D,13*D,.05,cr,gd,20,8,off=.040,leg=.5,shin=.1,mid=True); s.cape(top-.03,.075,60,.095,.20,cr,gd,34,28,er=.006,wave=.016); s.neck(cr,gd)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A']; q=s.dome(S,[(0,52,.022,bk),(44,78,.036,go),(70,104,.044,bk)],bk,gd,size=1.9,er=.0066); P,W,d=q[0]
        for z_,l,r in ((.0,.40,.044),(.085,.24,.030),(-.085,.27,.032)): b=A_+[g*.050,.085,z_]; s.arcs([b,b+[g*l*.42,l*.22,z_*.5],b+[g*l*.62,l*.62,z_*.6],b+[g*l*.42,l*1.02,z_*.3]],W[1,15],gd if z_ else go,r,24)
        c=P[2,15]; s.stud(c,d[2,15],W[2,15][None],gm,.022,.9,14); s.ringp(c,d[2,15],.028,gd,W[2,15],.0055)
        s.lames(S,2,[bk,go],gd,.13,.25,.022,.012); s.bracer(S,bk,gd,off=.020,ridge=.016,flare=.026,cut=(lambda q:-.07*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.cuisse(S,st,gd,off=.026); s.knee(S,go,gd,.042,.090,(gd,.017,.060)); s.greave(S,bk,gd,off=.030,ridge=.026,top=.02); s.sabaton(S,bk,gd,.018,6)
    s.collar(top-.06,s.hm+.070,48*D,.026,.064,bk,gd,cut=lambda q:.030*np.abs(q)**2)
if __name__=='__main__':
    c='war';f,hm=DEF[c];body=Body(f'{SRC}/b_{f}.json',c)
    for t in range(1,10):
        k=c+str(t)
        if ONLY and k not in ONLY: continue
        try:
            s=C3(c,body,hm);globals()[k](s);maps=B.bake(s.parts,2048,t);print(k,len(s.parts),write(f'{O}/{c}_armor_t{t}.glb',s.parts,maps,f'KDArmor_{c}_{t}',f'{SRC}/{c}_armor_lv01.glb'),flush=True)
        except Exception: import traceback;print(k,'HATA',traceback.format_exc()[-700:],flush=True)
