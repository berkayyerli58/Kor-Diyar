"""Ay Işığı 50 · Göksel İmparatoriçe: fildişi korse, kristal çiçek omuzlar, göğüste göksel mühür, iki yanı yırtmaçlı katlı kraliyet eteği, belden ayrılan uzun tüller."""
from kit import *
FIL,LIL,LIL2,GUM,KR='f3ece2','b99be0','7a5bb0','dfe4f0','d9c2ff'
def kristal_boya(renk=KR,uc='ffffff',guc=.30):
    t,u=C(renk),C(uc)
    def f(c):
        rg=np.random.default_rng(int(c.H*9000)+3);k=c.v/c.H;n=nz(c,.02);fa=np.abs(((c.x/(c.W/2)*1.5+.25)%1)-.5)*2;y=np.abs(((c.v*18+c.x*30)%1)-.5)*2;col=B.mixc(flat_(c,t*.62),u,np.clip(.15+.6*k+.35*(fa>.62)+.25*(n-.5),0,1));H=(fa*.0010+(y>.8)*.0002);e=B.ss(.0030,.0010,c.e);col=B.mixc(col,u,e*.8);c.isi=t*(guc*(.25+.9*(1-k))*(.6+.8*n))[...,None];return col,np.clip(.12+.10*n,.08,.4),np.full_like(n,.25),Hm(c,H)
    return f
def gokmuhur(c):
    """Göksel mühür: sekiz kollu yıldız, hilal ve burç noktaları."""
    r=np.hypot(c.x,c.v-c.H/2)/(min(c.W,c.H)/2);a=np.arctan2(c.x,-(c.v-c.H/2));st=.34+.40*np.abs(np.cos(a*4))**14+.14*np.abs(np.cos(a*4+np.pi/2*0+np.pi/8*0))**3;L=B.ss(.04,.0,r-st)*B.ss(.10,.14,r);L=np.maximum(L,np.exp(-((r-.90)/.028)**2));hx=np.hypot(c.x/(c.W/2)-.10,(c.v-c.H/2)/(c.H/2));L=np.where((r<.24),np.clip((hx>.20).astype(np.float32),0,1),L);j=(a/(2*np.pi)*16)%1-.5;return np.maximum(L,((np.abs(r-.80)<.035)&(np.abs(j)<.09)).astype(np.float32))
def giy(s):
    s.bacak_ince(.96,.92,.86,.88);y,a,top=s.anc();t=s.t;hm=s.hm;TEN=skin();SG=cizili_metal(GUM,.18,koyu=.72);SGa=cizili_metal('e9d9b8',.20,koyu=.70);LV=levha('fbf6ff',GUM,lambda c:dal(.002,c.H*.10,66,min(c.W*.8,c.H*.55),.0030,1),'b9a0de',rough=.30,gen=.0065,met=.35);KRp=kristal_boya();KRk=kristal_boya('b58cff','f4ecff',.45);GM=isik(tas('b88cff'),'caa6ff',.75,lambda c,H:.45+.5*nz(c,.01))
    nak=lambda c:tirman(c,5 if c.W>.35 else 2,.36,.0036,ust=0);FI=kumas(FIL,nak,'c8b48c',None,.58,.0024,.16,.20,met=.8);FI2=kumas(FIL,lambda c:dal(.002,c.H*.16,66,min(c.W*.7,c.H*.4),.0030,1),'c8b48c','cdb6ea',.55,.0016,.14,.18,bgen=.012);LI=kumas(LIL,nak,'f4ecff',None,.50,.0028,.20,.26,met=.5);LK=kumas(LIL2,nak,'d8c4f4',None,.52,.0026,.18,.32,met=.6);BE=kumas('f6f0ec',lambda c:tirman(c,4,.20,.0030),'cdb9e6',None,.42,.0016,.05,.15,met=.4)
    s.under(TEN,TEN,TEN,BE,off=.0015);[s.kaynak(S,k_) for S in LR for k_ in('arm','leg')];s.torso_plate(y-.080,y+.08,-180*D,180*D,.0045,FI2,None,16,60,None,.003,'',(lambda q:0*q,lambda q:.105*np.abs(np.sin(q*np.pi))**1.5))
    s.corset(y+.030,top-.050,FI2,SG,.0095,.050,low=.045,back=.12,bust=.012,er=.0030,lace=cizili_metal('a98ad0',.4,0.,koyu=.8))
    # korse üstünde kristal damarlar ve mühür
    for g in(-1,1):
        for x0,x1,h0,h1 in((6,16,.045,.205),(22,34,.040,.190),(40,56,.036,.165)):
            u=np.linspace(0,1,16);L=np.array([frontpt(s,y+h0+(h1-h0)*q,g*(x0+(x1-x0)*q**1.4),.0125) for q in u]);s.trim(L,np.concatenate([s.wt([v[1]]) for v in L]),SG,.0021,out=np.stack([np.sin(g*(x0+(x1-x0)*u**1.4)*D),0*u,np.cos((x0+(x1-x0)*u**1.4)*D)],1),sides=5)
        for j,(x_,h_) in enumerate(((18,.215),(37,.198),(59,.172))):q=frontpt(s,y+h_,g*x_,.013);o=[np.sin(g*x_*D),.1,np.cos(x_*D)];W=s.wt([q[1]]);s.stud(q,o,W,GM,.0072-.0008*j,.9,10);s.ringp(q,o,.0090-.0008*j,SG,W,.0018,16)
    p=frontpt(s,top-.118,0,.021);W=s.wt([p[1]]);R0=.036;aa=np.linspace(0,2*np.pi,37);kk=np.linspace(0,1,7)[:,None];Q=p+np.stack([np.cos(aa)[None]*kk*R0,np.sin(aa)[None]*kk*R0,.007*(1-kk**2)*np.ones_like(aa)[None]],-1)
    def mb(c):L=gokmuhur(c);n=nz(c,.02);c.isi=C('c9a4ff')*(L*.55)[...,None];return B.mixc(flat_(c,C('5a3f92'))*(.8+.5*n)[...,None],C('f6eeff'),L),.22-.05*L,.35+.5*L,Hm(c,L*.0009)
    s.grid(Q,np.stack([np.cos(aa)[None]*kk*R0+R0,-np.sin(aa)[None]*kk*R0+R0],-1),np.repeat(W,7*37,0),mb,out=np.tile([0,0,1.],(7,37,1)));s.ringp(p,[0,0,1],R0,SG,W,.0036,40)
    for i in range(16):r=i*22.5*D;e=np.array([np.cos(r),np.sin(r),0]);l_=.034 if i%4==0 else .022 if i%2==0 else .013;s.kanatcik([p+e*(R0-.002),p+e*(R0+l_*.5)+[0,0,.002],p+e*(R0+l_)+[0,0,-.003]],.0050,W,SG,[0,0,1],8,5,.002,.003,None)
    # kolye ve ense: ince kristal taç yaka
    s.collar(hm-.020,hm+.010,0,.005,.007,FI2,SG,4,34);q=frontpt(s,hm-.012,0,.010);s.stud(q,[0,0,1],s.bone(q[None],Neck=1.),GM,.0075,.9,12)
    n=a['Neck']
    for an in np.linspace(12,168,13):
        r=an*D;l_=.105+.085*np.sin(r)**2;b=n+np.array([np.cos(r)*.074,-.040,-.024-.044*np.sin(r)]);d=np.array([np.cos(r)*.62,1.,-.42*np.sin(r)-.06]);s.kanatcik([b,b+unit(d)*l_*.55-[0,0,.006],b+unit(d)*l_],.0105,s.bone(b[None],Spine2=.85,Neck=.15),KRp,[-np.cos(r)*.5,.1,1],10,5,.004,.006,None,uc=.62,bel=.62)
    # omuz: üst üste açılan kristal yapraklar (nilüfer gibi)
    for S in LR:
        g=s.L[S]['sg'];A_=s.L[S]['A'];Wb=s.bone(A_[None],**{S+'Shoulder':.55,S+'Arm':.45})
        for kat,(m_,L0,gn,yuk,pt) in enumerate(((7,.150,.0230,.10,LV),(6,.120,.0190,.62,KRp),(4,.105,.0140,1.25,KRk))):
            for i,an in enumerate(np.linspace(-72,82,m_)):
                r=an*D;o=np.array([g*np.cos(r),0,np.sin(r)*.9]);b=A_+o*(.030-.008*kat)+[g*.004,.030+.008*kat,0];d=unit(o+[0,yuk-.32,0]);uz=L0*(1-.22*abs(an)/80);s.kanatcik([b,b+d*uz*.55+[0,.012,0],b+d*uz+[0,.030 if kat else .012,0]],gn,Wb,pt,unit(np.array([0,1.,0])+o*(.15+.4*kat)),10,7,.004,.006,SG if kat==0 else None,.0017,uc=.70,bel=.55)
        q=A_+[g*.012,.050,.012];s.stud(q,[g*.4,1,.25],Wb,GM,.0115,.9,14);s.ringp(q,[g*.4,1,.25],.0140,SG,Wb,.0028)
    # belde kemer
    s.belt(y+.030,.030,.0150,LV,SG,SG,None,.012);p=frontpt(s,y+.028,0,.022);Wp=s.wt([y]);s.stud(p,[0,0,1],Wp,GM,.0155,.8,16);s.ringp(p,[0,0,1],.0185,SG,Wp,.0034)
    for g in(-1,1):
        for an,l_ in((28,.060),(2,.085),(-26,.070)):r=an*D;s.kanatcik([p+[g*.014*np.cos(r),.014*np.sin(r),0],p+[g*l_*.55*np.cos(r),l_*.55*np.sin(r),.001],p+[g*l_*np.cos(r),l_*np.sin(r),-.016]],.0085,Wp,KRk,[0,0,1],9,5,.003,.004,None,uc=.7,bel=.5)
    # etek: arkada uzun kuyruklu iki kat, önde iki dar kumaş; bacak yanları açık
    def et(c0,w,l,p_,uc,off,fl,n=30,m=20,lg=.34,wv=.012,ed=SG,sh=.16):
        k=len(s.parts);s.skirt(y+.022,y-l,(c0-w)*D,(c0+w)*D,fl,p_,ed,n,m,off=off,leg=lg,mid=True,shin=sh,er=.0020,cut=uc,wave=wv);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,n)**1.4,m)
    et(180,96,.86,FI,lambda q:.52*np.abs(q)**2.1+.012*np.cos(q*26),.010,.190,36,44);et(180,84,.60,LI,lambda q:.36*np.abs(q)**1.9+.010*np.cos(q*24),.020,.170,30,40);et(180,66,.36,LK,lambda q:.22*np.abs(q)**1.9+.008*np.cos(q*20),.030,.140,22,32)
    et(0,11,.66,FI,lambda q:-.12*(1-np.abs(q)),.018,.050,28,10,.42,.004)
    for g in(-1,1):et(g*24,12,.40,LI,lambda q,g=g:.11*(1+g*q)/2+.004*np.cos(q*9),.024,.060,20,10,.46,.004)
    for g in(-1,1):
        for i,(c0,l_) in enumerate(((52,.115),(78,.150),(106,.180),(134,.200))):
            q=t.pos(np.array([s.ty(y+.020)]),np.array([g*c0*D]),t.r(np.array([s.ty(y+.020)]),np.array([g*c0*D]))+.018)[0];o=np.array([np.sin(g*c0*D),0,np.cos(c0*D)]);s.kanatcik([q,q+o*.040-[0,l_*.5,0],q+o*(.055+.012*i)-[0,l_,0]],.0215,s.bone(q[None],Hips=.55,**{('Left' if g>0 else 'Right')+'UpLeg':.45}),LV,o+[0,.25,0],12,7,.003,.005,SG,.0016,uc=.75,bel=.5)
    # kollar: dirsekten açılan tül kol, ince kristal bilezik
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm'];k=len(s.parts);s.sleeve(S,tb.elbow-.045,tb.len-.030,.080,LI,SG,.150,20,30,.006);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,20)**1.5*.8,30);k=len(s.parts);s.sleeve(S,tb.elbow-.045,tb.len-.075,.050,FI,None,.100,14,26,.004);s.wrap(S,'arm',tb.elbow-.062,tb.elbow-.040,LV,SG,.0045,er=.0020);s.wrap(S,'arm',.070,.084,LV,SG,.0035,er=.0018);s.bracer(S,LV,SG,off=.0050,ridge=.004,flare=.002,t0=.105,t1=.018)
    for S in LR:
        tb=s.L[S]['leg'];cizme(s,S,BE,SG,tb.knee-.120,off=.0030,top_cut=.055);K.greave(s,S,LV,SG,off=.0045,ridge=.009,top=.030,bot=.07,span=62,cut=(lambda q:-.075*np.clip(1-np.abs(q),0,1)**1.4,lambda q:-.03*(1-np.abs(q))));c0=tb.pos(np.array([tb.knee-.030]),np.array([0.]),tb.r(np.array([tb.knee-.030]),np.array([0.]))+.012)[0];Wk=s.bone(c0[None],**{S+'UpLeg':.55,S+'Leg':.45});s.stud(c0,[0,0,1],Wk,GM,.0085,.9,12);s.ringp(c0,[0,0,1],.0105,SG,Wk,.0022,18);s.strap(tb,s.L[S]['ml'],S+'leg',tb.knee-.185,.010,.0035,LV,SG)
    s.ayak_ince(.84,.90)
if __name__=='__main__':uret('spi',50,giy)
