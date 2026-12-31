"""Kesim bileşenleri: her biri dört bedene ve iki cinsiyete kendini uydurur. Tasarımlar (tasarimlar.py) bunları birleştirir."""
from kit import *
from nin50 import tuyler_,tuy_boya
import colorsys
PR='/root/isler/kostum/parca/'
def hz(s):
    """Ortak ölçüler: KZ kadın mı, q süs ölçeği, bo etek boyu çarpanı."""
    s.KZ=s.cls=='spi';s.q=.64 if s.KZ else 1.;s.yy,s.aa,s.tp=s.anc();s.bo=.80 if s.KZ else min(1.,(s.yy+.02)/.955);return s.yy,s.tp,s.hm
def nk(s,y,der,off=.01):
    """Gövde yüzeyinde nokta; der 0 ön, 90 sol, 180 arka."""
    t=s.t;ty=np.array([min(max(s.ty(y),0),t.len*.97)]);h=np.array([((der+180)%360-180)*D]);return t.pos(ty,h,t.r(ty,h)+off)[0]
def yn(der,up=0.):return unit(np.array([np.sin(der*D),up,np.cos(der*D)]))
def kisi(s,p,S=None):return s.bone(p[None],Hips=.55,**{(S or ('Left' if p[0]>0 else 'Right'))+'UpLeg':.45})
# ---------- hazır dokulu parçalar
def ham(isi=(),renk=(),gain=1.12,met=.82,rk=.80,guc=1.):
    """Parçanın kendi boyası. isi: (ton a, ton b, doygunluk, parlaklık) ışıyan aralıklar; renk: (a,b,s0,s1,yeni ton,doygunluk çarpanı ya da (sabit,),parlaklık)."""
    def hsv(c):return cv2.cvtColor((np.clip(c,0,1)*255).astype(np.uint8).reshape(-1,1,3),cv2.COLOR_RGB2HSV).reshape(-1,3).astype(float)
    def f(p,c,rm):
        H=hsv(c);o=c.copy()
        for a,b,s0,s1,nt,sm,vm in renk:
            t,q=H[:,0],H[:,1]/255;w=((t>=a)&(t<=b) if a<=b else (t>=a)|(t<=b))*np.clip((q-s0)/.06+(s0<=0),0,1)*np.clip((s1-q)/.08,0,1);n=np.stack([np.full_like(t,nt),np.full_like(t,sm[0]*255) if isinstance(sm,tuple) else np.clip(H[:,1]*sm,0,255),np.clip(H[:,2]*vm,0,255)],1).astype(np.uint8);x=cv2.cvtColor(n.reshape(-1,1,3),cv2.COLOR_HSV2RGB).reshape(-1,3)/255.;o=o*(1-w[:,None])+x*w[:,None]
        H=hsv(o);w=np.zeros(len(o))
        for a,b,sa,va in isi:t=H[:,0];w=np.maximum(w,((t>=a)&(t<=b) if a<=b else (t>=a)|(t<=b))*ss(sa-.08,sa+.08,H[:,1]/255)*ss(va-.10,va+.10,H[:,2]/255))
        o=np.clip(o*gain,0,1);return o,np.clip(rm[:,1]*rk,.14,.9),np.clip(rm[:,2]*met+.12,0,.92),o*w[:,None]*guc
    return f
def omuzluk(s,ad,S,yer=(0,.03,0),don=(0,0,0),ol=.3,boya=None,pk=1.35,kemik=(.58,.42),q=None):
    """Kesilen parçayı omuza oturtur; sağ omuzda aynalanır. yer omuz merkezine göre (dışa, yukarı, öne)."""
    g=1 if S=='Left' else -1;k=(s.q if q is None else q) if s.KZ else 1.;k_=.70 if s.KZ else 1.;M=dondur(*don);A_=s.L[S]['A']+np.array(yer,float)*k_*[g,1,1];ol=ol*(k*1.12 if s.KZ else 1.)
    return s.kapla(PR+ad+'.npz',lambda q_:((q_*ol)@M.T)*[g,1,1]+A_,lambda W_:s.bone(W_,**{S+'Shoulder':kemik[0],S+'Arm':kemik[1]}),boya or ham(),pk,g<0)
def amblem(s,ad,y,ol,boya=None,don=(0,0,0),off=.02,der=0,pk=1.4,W=None,q=None,ayna=False):
    """Kesilen parçayı gövdeye (göğüs, kemer, sırt) oturtur."""
    k=(.62 if q is None else q) if s.KZ else 1.;p=nk(s,y,der,off);M=dondur(don[0],don[1]+der,don[2]);g=-1 if ayna else 1
    return s.kapla(PR+ad+'.npz',lambda q_:(q_*ol*k*[g,1,1])@M.T+p,(lambda W_:s.bone(W_,Spine2=.9,Neck=.1)) if W=='sirt' else (lambda W_:s.wt(np.full(len(W_),y))),boya or ham(),pk,ayna)
def uzuvda(s,ad,S,uz,u,der,ol,boya=None,don=(0,0,0),off=.012,pk=1.3,q=None):
    """Parçayı ön kola ya da kavala oturtur (uz: 'arm'|'leg', u eklemden metre, der uzuv çevresinde)."""
    g=1 if S=='Left' else -1;tb=s.L[S][uz];t=np.array([(tb.elbow if uz=='arm' else tb.knee)+u]);h=np.array([der*D*(1 if uz=='arm' else 1)]);p=tb.pos(t,h,tb.r(t,h)+off)[0];M=dondur(*don);k=(.72 if q is None else q) if s.KZ else 1.;B_=S+('ForeArm' if uz=='arm' else 'Leg');return s.kapla(PR+ad+'.npz',lambda q_:((q_*ol*k)@M.T)*[g,1,1]+p,lambda W_:s.bone(W_,**{B_:1.}),boya or ham(),pk,g<0)
# ---------- boyalar
def yildizli(a,b,sik=1.,isi=.9):
    """Gece göğü kumaşı: üstten alta renk geçişi, bulutsu ve ışıyan yıldızlar."""
    A,B_=C(a),C(b)
    def f(c):
        n=nz(c,.10);k=np.clip(c.v/c.H*.9+.35*(n-.5),0,1);col=B.mixc(flat_(c,A),B_,k);col=col*(.70+.75*nz(c,.05)**1.3)[...,None];rg=np.random.default_rng(int(c.W*7e3+c.H*3e3));m=int(c.W*c.H*1500*sik)+3;E=np.zeros((c.h,c.w),np.float32)
        for i in range(m):
            x,y=rg.uniform(-c.W/2,c.W/2),rg.uniform(0,c.H);r=rg.choice([.0011,.0016,.0060],p=[.62,.30,.08]);X,Y=np.abs(c.x-x),np.abs(c.v-y);l=X+Y<r*3
            if not l.any():continue
            E[l]=np.maximum(E[l],(np.exp(-((X[l]**2+Y[l]**2)/(r*r)))) if r<.004 else np.maximum(np.exp(-X[l]/.0008-Y[l]/(r*.45)),np.exp(-Y[l]/.0008-X[l]/(r*.45))))
        col=B.mixc(col,C('ffffff'),E*.9);c.isi=(C('dfe6ff')*E[...,None]*isi+col*.10);fo=B.noise(6,c.w,max(3,c.ppm*.045),c.rng,3)[:1]*np.ones((c.h,1));return col,.55-.2*E,np.zeros_like(E),Hm(c,fo.astype(np.float32)*.0022)
    return f
def kurk_b(a,b):
    """Kürk tutamı: dipten uca açılan ince teller."""
    A,B_=C(a),C(b)
    def f(c):
        k=c.v/c.H;st=cv2.GaussianBlur(c.rng.random((c.h,c.w)).astype(np.float32),(0,0),sigmaX=.7,sigmaY=12);st=(st-st.mean())/(st.std()+1e-6);col=B.mixc(flat_(c,A),B_,np.clip(k*1.15+.10*st,0,1))*(.82+.13*st)[...,None];return np.clip(col,0,1),np.full_like(k,.86),np.zeros_like(k),Hm(c,st*.0006)
    return f
def lamel(taban,kenar,ip,en=.024,boy=.052,rough=.30,met=1.):
    """Bağcıklı küçük levhalar (doğu lamel zırhı)."""
    t,k,i_=C(taban),C(kenar),C(ip)
    def f(c):
        sx=c.x/en;ix=np.floor(sx);fx=sx-ix-.5;sy=c.v/boy;iy=np.floor(sy);fy=sy-iy;q=(np.sin(ix*31.7+iy*17.3)*43758.5)%1;n=nz(c,.05);H=(1-(np.abs(fx)*2)**2.4)*.0016+(fy*.0010);kb=np.maximum(B.ss(.40,.47,np.abs(fx)),B.ss(.90,.97,fy));H=H-kb*.0022;col=flat_(c,t)*(.62+.5*q*.6+.35*fy+.25*(n-.5))[...,None];ed=B.ss(.84,.88,fy)*(1-B.ss(.90,.95,fy));col=B.mixc(col,k*(.8+.3*q)[...,None],ed*.9);col=col*(1-.75*kb)[...,None]
        ba=((np.abs(fy-.16)<.055)|(np.abs(fy-.34)<.055))&(np.abs(fx)<.30);tw=np.sin((c.x+c.v)*2*np.pi/.0042);col=np.where(ba[...,None],i_*(.75+.2*tw)[...,None],col);H=H+ba*.0014;M=np.where(ba,0.,met);R=np.where(ba,.75,rough+.12*(n-.5));col,R=asinma(c,col,R,H,t,.55);return col,np.clip(R,.14,.95),M.astype(np.float32),Hm(c,H)
    return f
def tuy_kat(a,b,boy=.080,met=.15,rough=.42):return tuy_doku(a,b,boy,met,rough)
def tuy_doku(a,b,boy=.080,met=.15,rough=.42):
    """Üst üste binen gerçek tüyler: orta damar, eğik lifler, açık uç."""
    t,k=C(a),C(b);en=boy*.46
    def f(c):
        best=np.full((c.h,c.w),-1.,np.float32);col=np.zeros((c.h,c.w,3),np.float32);H=np.zeros((c.h,c.w),np.float32);sg=.42;row=c.v/(boy*sg);n=nz(c,.07)
        for j_ in (0,1,2,3):
            j=np.floor(row)-j_;x=c.x/en+.5*(j%2);ix=np.floor(x);q=(np.sin(ix*41.3+j*17.7)*43758.5)%1;fx=x-ix-.5+.10*(q-.5);fy=(row-j)*sg;tip=1.10-2.3*np.abs(fx)**2.1+.10*(q-.5);d=tip-fy;ic=(d>0)&(best<0);lif=.5+.5*np.sin((fy*boy*1.0-np.abs(fx)*en*1.2)*2*np.pi/.0042);dm=np.exp(-(fx/.035)**2)*(fy<tip-.06);e=B.ss(.16,.0,d);cc=flat_(c,t)*((.45+.55*fy)*(.82+.36*q)*(.84+.22*lif))[...,None];cc=B.mixc(cc,k*(.7+.4*q)[...,None],np.clip(e*.55+dm*.45,0,1));gol=B.ss(.0,.10,d);cc=cc*(.55+.45*gol)[...,None] if j_ else cc
            col[ic]=cc[ic];H[ic]=((.5*fy)-np.abs(fx)**2*.8+lif*.08+dm*.18)[ic];best[ic]=1
        col=col*(.82+.36*n)[...,None];R=np.clip(rough+.16*(1-H),.2,.95);Hh=H*.0024;return col,R,np.full_like(n,met),Hm(c,Hh)
    return f
def cizgi_daire(x,y,r,w,n=40,a0=0,a1=360):a=np.linspace(a0,a1,n)*D;return np.stack([x+r*np.cos(a),y+r*np.sin(a),np.full(n,w)],1)
def cark(c):
    """Çark ve yörünge halkaları."""
    L=[];r=min(c.W*.34,c.H*.12,.055)
    for x,y,k in((c.W*.16,c.H-.03-r,1.),(c.W*.40,c.H-.03-r*1.9,.62),(.0,c.H-.03-r*2.6,.5)):
        R_=r*k;L+=[cizgi_daire(x,y,R_,.0032*k+.0008),cizgi_daire(x,y,R_*.55,.0022*k+.0006)]+[np.stack([x+np.cos(a)*np.linspace(R_*.55,R_*1.18,8),y+np.sin(a)*np.linspace(R_*.55,R_*1.18,8),np.full(8,.0028*k+.0006)],1) for a in np.arange(0,2*np.pi,np.pi/5)]
    return L
def dalgali(c):
    """Denizin kıvrılan dalgaları."""
    L=[]
    for j in range(3):
        for x in np.arange(-.02,c.W/2+.03,.062):y=c.H-.022-j*.040;L.append(voluta(x+(j%2)*.031,y,-150,.080,.95,.0036-.0006*j,us=2.0));L.append(voluta(x+(j%2)*.031+.010,y+.004,-160,.050,.8,.0024))
    return L
def meander(c):
    """Kenar boyunca köşeli geçme."""
    L=[];e=.030
    for x in np.arange(0,c.W/2+e,e*1.25):
        y=c.H-.016;p=np.array([[x,y],[x,y-e],[x+e,y-e],[x+e,y-e*.3],[x+e*.45,y-e*.3],[x+e*.45,y-e*.62]]);u=np.linspace(0,len(p)-1,46);q=np.stack([np.interp(u,np.arange(len(p)),p[:,i]) for i in(0,1)],1);L.append(np.c_[q,np.full(46,.0026)])
    return L
def aynen(*F):return lambda c:sum([f(c) for f in F],[])
# ---------- gövde
def alt(s,ic,bot,kol=None,bacak=None):
    """Erkek tabanı (bütün gövde giyili) ya da kadın tabanı (ten + yüksek kesim)."""
    s.bacak_ince(*((.97,.90,.80,.86) if s.KZ else (.94,.88,.82,.86)))
    if s.KZ:kiz_taban(s,ic,bot,yirt=.0,sort=.150)
    else:s.under(ic,kol or ic,bacak or ic,bot)
def korse(s,P,E,ip='a08050',dip=.050,low=.050,ust=.050):s.corset(s.yy+.026,s.tp-ust,P,E,.0098,dip,low=low,back=.13,bust=.012,er=.0032,lace=cizili_metal(ip,.4,0.,koyu=.8))
def gogus(s,P,E,tip='levha',P2=None):
    """Gövde zırhı. Kadında aynı malzemeden korseye döner."""
    y,top,hm=s.yy,s.tp,s.hm
    if s.KZ:korse(s,P,E);return
    if tip=='levha':# tek parça göğüslük + sırtlık
        s.torso_plate(y+.05,hm-.012,-np.pi,np.pi,.012,P2 or P,None,20,60,None,.003,'');s.torso_plate(top-.235,top-.006,-88*D,88*D,.032,P,E,22,48,lambda q,k:.018*np.exp(-((np.abs(q)-.36)/.24)**2-((k-.35)/.28)**2),.0046,'tblr',(lambda q:-.050*np.exp(-(q/.22)**2),lambda q:.12*np.abs(q)**1.3-.05*np.exp(-(q/.14)**2)));s.torso_plate(top-.235,top-.008,96*D,264*D,.028,P,E,18,40,None,.0044,'tblr',(lambda q:0*q,lambda q:.09*np.abs(q)-.05*np.exp(-(q/.2)**2)))
        for i in range(3):s.torso_plate(y+.040+.052*i,y+.108+.052*i,-86*D,86*D,.024+.0025*(2-i),P,E,7,40,None,.0032,'tb',(lambda q:-.030*(1-np.abs(q)),lambda q:-.018*(1-np.abs(q))))
    elif tip=='kat':# üst üste sıralar (lamel, pul, tüy)
        n=6;h=(top-y-.02)/n
        for k in range(n):y1=top+.012-h*k;s.torso_plate(y1-h*1.40,y1,-np.pi,np.pi,.017+.0016*(n-k)+(.010 if k<3 else 0),P,E if k in(0,) else None,7,72,lambda q,f,k=k:.006*f**2+(.014*np.exp(-((np.abs(q)-.17)/.10)**2)*(1 if k<3 else .2)),.003,'t' if k==0 else '')
        s.torso_plate(top-.02,hm-.006,-np.pi,np.pi,.012,P2 or P,None,8,60,None,.003,'')
    elif tip=='kumas':s.torso_plate(y+.03,hm-.012,-np.pi,np.pi,.012,P,None,24,64,None,.003,'')
    elif tip=='palto':
        s.torso_plate(y+.05,hm-.012,-np.pi,np.pi,.009,P2,None,22,60,None,.003,'')
        for g in(-1,1):s.torso_plate(y+.02,top+.012,g*13*D if g>0 else -np.pi,np.pi if g>0 else -13*D,.021,P,E,26,34,lambda q,k:.006*np.exp(-((k-.3)/.25)**2),.0040,'tblr',(lambda q,g=g:-.02*np.clip(-g*q,0,1)**2,lambda q:0*q))
def serit(s,yol,gen,P,E=None,off=.020,n=26,m=7,er=.0026,uc=1.):
    """Gövdeyi saran şerit (yaka, kuşak, kayış). yol: (y, derece) noktaları."""
    Y=np.asarray(yol,float);u=np.linspace(0,1,n);v=np.linspace(0,1,len(Y));L=np.stack([gaussian_filter1d(np.interp(u,v,Y[:,k]),n/len(Y)/3,mode='nearest') for k in(0,1)],1);c=np.array([nk(s,a,b,off) for a,b in L]);T=unit(np.gradient(c,axis=0));o=np.array([yn(b) for _,b in L]);x=unit(np.cross(T,o));q=np.linspace(-1,1,m);w=gen*(uc+(1-uc)*np.sin(np.pi*np.clip(u*1.02,0,1))**.5);G=np.zeros((n,m,3))
    for i in range(n):
        for j in range(m):
            p=c[i]+x[i]*q[j]*w[i];d=np.degrees(np.arctan2(p[0]-s.t.C[0,0],p[2]-np.interp(p[1],s.t.C[:,1],s.t.C[:,2])));G[i,j]=nk(s,p[1],d,off+.0015*(1-q[j]**2))
    ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))];A_=np.concatenate([s.wt(np.full(m,L[i,0])) for i in range(n)]);UV=np.stack(np.broadcast_arrays((q[None]+1)*gen,ln[:,None]),-1);s.grid(G,UV,A_,P,out=np.repeat(o[:,None],m,1))
    if E is not None:
        for j in(0,-1):s.trim(G[:,j]+o*.001,A_.reshape(n,m,-1)[:,j],E,er,out=o,sides=5)
def yaka_cap(s,P,E,gen=.026):
    """Çapraz kaftan yakası (iki ön parça üst üste)."""
    y,top,hm=s.yy,s.tp,s.hm
    if s.KZ:serit(s,[(top-.052,62),(top-.115,24),(y+.12,-8),(y+.06,-34)],gen*.72,P,E,.0155);serit(s,[(top-.052,-62),(top-.115,-24),(y+.12,8),(y+.06,34)],gen*.72,P,E,.0185);return
    serit(s,[(hm-.020,52),(top-.05,34),(top-.16,8),(y+.09,-34)],gen,P,E,.020);serit(s,[(hm-.020,-52),(top-.05,-34),(top-.16,-8),(y+.09,34)],gen,P,E,.025)
def dikyaka(s,P,E,boy=.040,ac=0,tas_=None):
    if s.KZ:s.collar(s.hm-.034,s.hm+boy*.45,0,.006,.009,P,E,5,34)
    else:s.collar(s.hm-.036,s.hm+boy*.5,ac,.010,.014,P,E,5,38)
    if tas_ is not None:p=nk(s,s.hm-.012,0,.012);s.stud(p,[0,0,1],s.bone(p[None],Neck=.8,Spine2=.2),tas_,.0085 if s.KZ else .0115,.8,14)
def tutamlar(s,K_,o,Ls,g_,W,P,cur=.30,n=5):
    """Çok sayıda ince kürk tutamı; tek dokuyu paylaşır, tek yüzlüdür (malzeme çift taraflı çizilir)."""
    k0=len(s.parts)
    for i,(p,d) in enumerate(K_):d=unit(np.asarray(d,float));oo=np.asarray(o[i],float);oo=unit(oo-d*(oo@d));l=Ls[i];s.kanatcik([p,p+d*l*.5+oo*l*cur*.40,p+d*l+oo*l*cur*-.05],g_,W,P,oo,n,3,.002,g_*.45,None,ters=False,uc=.75,bel=.35)
    for q in range(k0+1,len(s.parts)):
        if s.parts[q]['UV'].shape==s.parts[k0]['UV'].shape:s.parts[q]['es']=k0
def kurk_yaka(s,a='d8d4cc',b='ffffff',boy=.115,kat=5,n=60,P=None):
    """Omuzları saran gür kürk yaka: altta dolu kürk zemin, üstünde sıra sıra tutamlar."""
    P=P or kurk_b(a,b);top,hm=s.tp,s.hm;k=.62 if s.KZ else 1.;rg=np.random.default_rng(4);K_=[];o=[];Ls=[];of=.034*k
    s.torso_plate(top-.075*k,hm-.004,-np.pi,np.pi,of,P,None,9,72,lambda q,f:.012*k*np.sin(np.pi*np.clip(f,0,1)),.010*k,'')
    for j in range(kat):
        y=hm-.004-(hm-top+.070*k)*j/(kat-1)
        for an in np.linspace(-180,180,n,endpoint=False)+rg.uniform(-3,3,n):
            e=yn(an);K_.append((nk(s,y,an,of+.004*k),e*(.62-.06*j)+[0,.42-.34*j,0]+rg.normal(0,.20,3)));o.append(e*.6+[0,.8,0]);Ls.append(boy*(.70 if s.KZ else 1)*rg.uniform(.60,1.2)*(.70+.08*j))
    tutamlar(s,K_,o,Ls,.0160*(.74 if s.KZ else 1),s.bone(s.aa['Neck'][None],Spine2=.86,Neck=.14),P)
def omuz_kat(s,S,P,E,size=1.35,lam=3,P2=None,off=None):
    """Omuz kubbesi ve kola inen dar levhalar."""
    s.dome(S,[(4,70,.018 if not s.KZ else .010,P)],P,E,size=size*(.66 if s.KZ else 1),er=.0044 if not s.KZ else .0030,psi=158,off=(off or .020)*(.6 if s.KZ else 1))
    if lam:s.lames(S,max(1,lam-1) if s.KZ else lam,[P2 or P],E,.022 if s.KZ else .045,.022+.034*lam if s.KZ else .045+.040*lam,.014 if s.KZ else .019,.012,84,.0028 if s.KZ else .0036,.015)
def tuy_omuz(s,S,P,m=7,L0=.26,gn=.026,kat=2,ac=(104,6),geri=-.40,P2=None,yer=(.006,.034,-.016)):
    """Omuzdan yelpaze gibi açılan tüy ya da bıçaklar."""
    g=1 if S=='Left' else -1;A_=s.L[S]['A'];W=s.bone(A_[None],**{S+'Shoulder':.58,S+'Arm':.42});k=.70 if s.KZ else 1.
    for j in range(kat):
        K_=[];o=[];Ls=[]
        for i,an in enumerate(np.linspace(*ac,m-j)):r=an*D;K_.append((A_+np.array([g*(yer[0]+.010*j),yer[1]-.004*i,yer[2]+.014*j])*k,[g*(np.cos(r)+.20),np.sin(r)+.08,geri+.18*j]));o.append([g*.1,.25,1]);Ls.append(L0*k*(1-.24*j)*(1-.30*abs(i-1.8)/m))
        tuyler_(s,K_,np.array(o),Ls,gn*k,W,P2 if (P2 and j) else P,.28,.006,14)
# ---------- etek, kemer, pelerin
def kemer(s,P,E,tas_=None,h=.075,off=None):
    y=s.yy;k=.6 if s.KZ else 1.;o=off or (.016 if s.KZ else .030);y0=y+(.010 if s.KZ else .022);s.torso_plate(y0,y0+h*k,-np.pi,np.pi,o,P,E,5,60,edges='tb',er=.0040*(.7 if s.KZ else 1))
    if tas_ is not None:p=nk(s,y0+h*k*.5,0,o+.009);W=s.wt([p[1]]);s.stud(p,[0,0,1],W,tas_,.0200*(.68 if s.KZ else 1),.7,18);s.ringp(p,[0,0,1],.0245*(.68 if s.KZ else 1),E,W,.0050*(.65 if s.KZ else 1))
    return y0+h*k*.5,o
def et(s,c0,w,l,P,cut=None,off=.020,fl=.09,E=None,n=28,m=22,lg=.40,wv=.012,sh=.18,er=.0034):
    """Etek parçası; kadında kısalır ve bele daha yakın durur."""
    k=len(s.parts);KZ=s.KZ
    if KZ and abs(c0-180)<45:l=min(l,.64)# kadında arka etek kısa kalır
    s.skirt(s.yy+(.020 if KZ else .045),s.yy-l*s.bo,(c0-w)*D,(c0+w)*D,fl*(.85 if KZ else 1),P,E,n,m,off=off*(.72 if KZ else 1),leg=lg,mid=True,shin=sh,er=er*(.72 if KZ else 1),cut=cut,wave=wv);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,n)**1.6,m)
sivri=lambda a:(lambda q:-a*(1-np.abs(q)));yuvar=lambda a:(lambda q:a*np.abs(q)**1.4);yirtik=lambda a,f:(lambda q:a*np.abs(((q*f+.2)%1)-.5)*2)
egik=lambda a,g:(lambda q:a*np.clip(-g*q,0,1)**1.3)
def levha_etek(s,P,E,L=((.42,25),(.30,27),(.18,29)),c0=66,of=.022,son=-.070,ara=.010):
    """Kalçadan sarkan katlı zırh levhaları (iki yan)."""
    for g in(-1,1):
        for i,(l,w) in enumerate(L):l=l*(.60 if s.KZ else 1.);s.skirt(s.yy+(.022 if s.KZ else .048),s.yy-l,(g*(c0+(12 if s.KZ else 0))-w)*D,(g*(c0+(12 if s.KZ else 0))+w)*D,.050-.004*i,P,E,14,18,off=(of+ara*i)*(.7 if s.KZ else 1),leg=.62,er=.0042*(.72 if s.KZ else 1),cut=lambda q:son*(.7 if s.KZ else 1)*np.clip(1-np.abs(q),0,1)**1.2)
def yaprak_etek(s,P,E=None,D_=((44,.12),(66,.17),(90,.20),(116,.19),(142,.16)),gn=.024,ac=.045,kalin=.012):
    """Belden sarkan bıçak/yaprak/kristal dizisi."""
    for g in(-1,1):
        for d,l in D_:
            l=l*(.92 if s.KZ else 1.25);q=nk(s,s.yy+(.020 if s.KZ else .040),g*d,.018 if s.KZ else .032);o=yn(g*d);s.kanatcik([q+[0,.012,0],q+o*ac*.75-[0,l*.5,0],q+o*ac-[0,l,0]],gn*(1. if s.KZ else 1.35),kisi(s,q),P,o+[0,.2,0],12,7,.004,kalin*.7,E,.0018,uc=.72,bel=.48)
def pelerin(s,P,E=None,l=.86,half=64,off=.050,fl=.115,ic=None,cut=None,n=36,m=40):
    k=len(s.parts);s.cape(s.tp-.005,s.yy-l*(s.bo if not s.KZ else .62),half,off*(.6 if s.KZ else 1),fl,P,E,n,m,wave=.016,shin=.25,cut=cut);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,n)**1.4,m)
    if ic is not None:k=len(s.parts);s.cape(s.tp-.006,s.yy-l*(s.bo if not s.KZ else .62)+.004,half,off*(.6 if s.KZ else 1)-.009,fl,ic,None,n,m,wave=.016,shin=.25,cut=cut);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,n)**1.4,m)
def kurdele(s,p,yon,l,gn,P,W,sal=.05,n=20,faz=0.,E=None):
    """Serbest sarkan şerit: p kökten yon yönüne iner, dalgalanır."""
    u=np.linspace(0,1,n);d=unit(np.asarray(yon,float));x=unit(np.cross(d,[0,0,1.]) if abs(d[2])<.8 else np.array([1.,0,0]));o=np.cross(x,d);L=p+d*(u*l)[:,None]+o*(np.sin(u*6+faz)*sal*u)[:,None]+x*(np.sin(u*4.2+faz*1.7)*sal*.6*u)[:,None];q=np.linspace(-1,1,5);w=gn*(1-.25*u);G=L[:,None]+x*(q[None]*w[:,None])[...,None]+o*((np.sin(u*9+faz)*.25)[:,None]*q[None]*w[:,None])[...,None];k=len(s.parts);s.grid(G,np.stack(np.broadcast_arrays((q[None]+1)*gn,(u*l)[:,None]),-1),np.repeat(np.asarray(W).reshape(1,-1),n*5,0),P,out=np.broadcast_to(o,G.shape));s.parts[k]['kumas']=np.repeat(u**1.4*.9,5)
def zincir(s,a,b,sark,P,W,r=.0042,n=26,off=None):
    """İki nokta arasında sarkan zincir."""
    u=np.linspace(0,1,n)[:,None];L=np.asarray(a)*(1-u)+np.asarray(b)*u;L[:,1]-=sark*4*(u*(1-u))[:,0]
    if off is not None:
        for i,p in enumerate(L):d=np.degrees(np.arctan2(p[0]-s.t.C[0,0],p[2]-np.interp(p[1],s.t.C[:,1],s.t.C[:,2])));k=nk(s,p[1],d,off);L[i]=k if (k-p)@yn(d)>0 else p
    s.trim(L,np.repeat(np.asarray(W).reshape(1,-1),n,0) if np.ndim(W)==1 or len(W)==1 else W,P,r*(.7 if s.KZ else 1),sides=6)
def hale(s,P,R=.17,r=.006,isin=(),tas_=None,yer=(0,.05,-.115),ac=(-200,20),kalin=6):
    """Sırtın üstünde duran halka; isin: (derece, boy, gen) ışınları."""
    k=.78 if s.KZ else 1.;c=s.aa['Neck']+np.array(yer)*k;W=s.bone(c[None],Spine2=.94,Neck=.06);a=np.linspace(*ac,52)*D;L=np.stack([c[0]+np.cos(a)*R*k,c[1]-np.sin(a)*R*k,0*a+c[2]],1);s.trim(L,np.repeat(W,52,0),P,r*k,out=np.tile([0,0,1.],(52,1)),sides=kalin)
    for d,l,gn in isin:e=np.array([np.cos(d*D),np.sin(d*D),-.10]);b=c+e*R*k*.98;s.kanatcik([b,b+e*l*k*.5,b+e*l*k],gn*k,W,P,[0,0,1],9,5,.004,.006,None,uc=.8,bel=.35)
    if tas_ is not None:
        for d in tas_[1]:p=c+np.array([np.cos(d*D),np.sin(d*D),0])*R*k+[0,0,.004];s.stud(p,[0,0,1],W,tas_[0],.0105*k,.9,10)
    return c,W
# ---------- kol ve bacak
def kol(s,P,E,tip='zirh',P2=None,ic=None,cut=.050):
    """zirh: levhalı ön kolluk · genis: dökümlü kol ağzı · sargi: şerit sargı ve bilezik."""
    KZ=s.KZ
    for S in LR:
        tb=s.L[S]['arm']
        if KZ and tip!='genis':eldiven(s,S,ic or P2 or P,E,tb.elbow*.62,off=.0035)
        if tip=='genis':
            t0=tb.elbow-.050;k=len(s.parts);s.sleeve(S,t0,tb.len-.045,.075 if not KZ else .070,P,E,.115,18,30,.011 if not KZ else .006);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,18)**2*.7,30)
            if P2 is not None:s.sleeve(S,t0+.02,tb.len-.065,.052,P2,None,.085,14,26,.007 if not KZ else .004)
            if KZ:s.wrap(S,'arm',t0-.014,t0+.006,P2 or P,E,.0048,er=.0020)
            continue
        if tip=='sargi':
            for i in range(5):t=tb.elbow+.020+.036*i;s.wrap(S,'arm',t,t+.030,P,None,.0050+.0015*(i%2)+(0 if KZ else .004),er=.0016)
            s.wrap(S,'arm',tb.len-.050,tb.len-.022,P2 or P,E,.0075 if KZ else .012,er=.0026);continue
        s.bracer(S,P,E,off=.0082 if KZ else .013,ridge=.010,flare=.010 if KZ else .015,cut=(lambda q:-cut*np.exp(-((q-.5)/.22)**2),lambda q:0*q))
def kol_diken(s,P,L=((.05,.10),(.095,.085),(.14,.065)),r=.0105,tip='boynuz'):
    for S in LR:
        for u,l in L:l=l*(.75 if s.KZ else 1);b=s.at(S,u,92,.010 if s.KZ else .018);ax=unit(s.L[S]['Hn']-s.L[S]['F']);dn=unit(b-(s.L[S]['F']+ax*((b-s.L[S]['F'])@ax)));W=s.bone(b[None],**{S+'ForeArm':1.});K_=[b-dn*.004,b+dn*l*.5-ax*l*.30,b+dn*l*.62-ax*l];s.boynuz(K_,r*(.75 if s.KZ else 1),W,P,.85,8) if tip=='boynuz' else s.kanatcik(K_,r*1.35*(.8 if s.KZ else 1),W,P,np.cross(ax,dn),11,7,.004,.006,None,uc=.8)
def bacak(s,P,E,bot,P2=None,diz=None,sab=True,span=None,cz=.150):
    """Dizlik, kaval levhası ve ayak zırhı. Kadında diz üstü çizme. diz(s,c0,W,S): diz süsü."""
    for S in LR:
        tb=s.L[S]['leg'];KZ=s.KZ
        if KZ:cizme(s,S,bot,E,tb.knee-cz,off=.0065,top_cut=.050);s.strap(tb,s.L[S]['ml'],S+'leg',tb.knee-cz-.055,.013,.004,bot,E)
        K.greave(s,S,P,E,off=.0085 if KZ else .010,ridge=.011,top=.026,bot=.05,span=span or (76 if KZ else 100),cut=(lambda q:-.075*np.clip(1-np.abs(q),0,1)**1.4,lambda q:-.02*(1-np.abs(q))))
        c0=tb.pos(np.array([tb.knee-.012]),np.array([0.]),tb.r(np.array([tb.knee-.012]),np.array([0.]))+(.016 if KZ else .022))[0];W=s.bone(c0[None],**{S+'UpLeg':.45,S+'Leg':.55})
        if diz:diz(s,c0,W,S)
        if sab:s.sabaton(S,P2 or P,E,.0028 if KZ else .007,4,74 if KZ else 82,.0021 if KZ else .0028)
def diz_bicak(P,L=((-1,.055),(0,.085),(1,.055)),gn=.013,taş=None):
    def f(s,c,W,S):
        k=1. if s.KZ else 1.3
        for q,l in L:s.kanatcik([c+np.array([q*.011,-.020,-.002])*k,c+np.array([q*.021,l*.45,.014])*k,c+np.array([q*.027,l,.002])*k],gn*k,W,P,[q*.3,0,1],9,5,.004,.007,None,uc=.7,bel=.4)
        if taş is not None:s.stud(c+[0,-.014*k,.006],[0,0,1],W,taş,.0088*k,.8,12)
    return f
def diz_boynuz(P,r=.012):return lambda s,c,W,S:s.boynuz([c-[0,.016,.008],c+np.array([0,.020,.022])*(1 if s.KZ else 1.25),c+np.array([0,.076,.018])*(1 if s.KZ else 1.3)],r*(1 if s.KZ else 1.35),W,P,.78,9)
def diz_tas(t,E):
    def f(s,c,W,S):k=1. if s.KZ else 1.35;s.stud(c,[0,0,1],W,t,.0105*k,.85,14);s.ringp(c,[0,0,1],.0130*k,E,W,.0028*k,18)
    return f
def son(s):s.ayak_ince(.82,.90)
