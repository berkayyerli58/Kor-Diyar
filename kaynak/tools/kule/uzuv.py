"""Ortak anatomi yardımcıları: kas demetli uzuv, pençeli el ve ayak, kaburga, diş, kıvrımlı kumaş, kanat zarı."""
from boya import *
def dik(a,b,yon):
    t=nrm(A(*b)-A(*a));v=A(*yon)-t*(A(*yon)@t);return nrm(v)
def uzuv(y,a,b,r,ad,dem=(((0,0,1),.35,.9),((0,0,-1),.35,.9)),k=.02,cek=.55,m=0,karin=.42):
    """a→b: çekirdek + kas demetleri. r=(baş,orta,uç). dem: (yön, kayma oranı, kalınlık oranı)."""
    a,b=A(*a),A(*b);r0,r1,r2=r;y.cap([a,a+(b-a)*.45,b],[r0*.85,r1*.80,r2*.95],k*1.4,ad,m)
    for yon,ky,kl in dem:d=dik(a,b,yon);y.cap([a+d*r0*ky*.6+(b-a)*.04,a+(b-a)*karin+d*r1*ky*1.15,a+(b-a)*.94+d*r2*ky*.5],[r0*kl*cek,r1*kl*.72,r2*kl*.50],k,ad,m)
def el(y,w,d,n,yan,o=1.,par=4,ad='Par_',ad2='Par2_',el_='El_',bp='Bpr_',kiv=.5,tirnak=1.,boy=1.,m=0,mt=8,r=.027,ac=.30,bas=True):
    """w bilek, d el yönü, n avuç yönü, yan başparmağa doğru. kiv: parmak kıvrımı (radyan/boğum)."""
    w,d,n,yan=A(*w),nrm(A(*d)),nrm(A(*n)),nrm(A(*yan));g=.055*o;y.cap([w,w+d*g*1.3],[.030*o*1.2,g*.95],.02*o,el_,m,yas=(n,.55));c=w+d*g*1.9
    R=lambda t:d*np.cos(t)+n*np.sin(t)
    for j in range(par):
        s=(j-(par-1)/2)/max(1,(par-1)/2);p=c+yan*(-s*g*.95)+d*g*.25*(1-abs(s));f=nrm(d+yan*(-s*ac));R=lambda t,f=f:f*np.cos(t)+n*np.sin(t);l=.062*o*boy*(1-.12*abs(s));q=[p];t=kiv*.35
        for u in(1.15,.95,.75):q.append(q[-1]+R(t)*l*u);t+=kiv
        y.cap([q[0]-d*g*.5,q[0],q[1]],[r*o*1.05,r*o*1.12,r*o],.010*o,ad,m);y.cap([q[1],q[2]],[r*o*1.02,r*o*.82],.005*o,ad,m);y.cap([q[2],q[3]],[r*o*.86,r*o*.66],.004*o,ad2,m);y.cap([q[1]-n*.006*o],[r*o*.95],.006*o,ad,m,n=None)
        e=q[3];y.boynuz([e-R(t)*.006*o,e+R(t+.1)*.045*o*tirnak,e+R(t+.1)*.045*o*tirnak+R(t+.9)*.050*o*tirnak],r*o*.68,ad2,mt,.004*o,0)
    if bas:
        p=w+d*g*.7+yan*g*.85;f=nrm(d*.55+yan*.75+n*.45);q=[p,p+f*.062*o*boy,p+f*.062*o*boy+nrm(f*.6+d*.5+n*.5)*.055*o*boy];y.cap(q[:2],[r*o*1.2,r*o],.012*o,bp,m);y.cap(q[1:],[r*o,r*o*.74],.005*o,bp,m);t=nrm(d*.6+n*.6);y.boynuz([q[2],q[2]+t*.045*o*tirnak,q[2]+t*.085*o*tirnak+n*.02*o],r*o*.72,bp,mt,.004*o,0)
    return c
def ayak(y,p,o=1.,ad='Tir_',par=3,top=True,m=0,mt=8,yon=(0,0,1),ac=.5,boy=1.):
    """p: ayak orta eklemi (yerden yüksekliğiyle)."""
    p=A(*p);f=nrm(A(*yon));s=nrm(np.cross(A(0,1,0),f))
    for j in range(par):
        t=(j-(par-1)/2)*ac;d=f*np.cos(t)+s*np.sin(t);a=p+d*.02*o;b=p+d*.085*o*boy;b[1]=.050*o;e=p+d*.155*o*boy;e[1]=.030*o;y.cap([a,b,e],[.044*o,.038*o,.027*o],.014*o,ad,m);y.boynuz([e+A(0,.006*o,0)-d*.01*o,e+d*.045*o+A(0,.010*o,0),e+d*.095*o+A(0,-.026*o,0)],.027*o,ad,mt,.006*o,0)
    if top:y.boynuz([p-f*.03*o+A(0,-.01*o,0),p-f*.085*o+A(0,-.02*o,0),A(*(p-f*.125*o)*A(1,0,1))+A(0,.008,0)],.026*o,ad,mt,.008*o,0)
def toynak(y,p,o=1.,ad='Tir_',m=8):
    p=A(*p)
    for s in(-1,1):y.cap([p+A(s*.018*o,0,.0),p+A(s*.030*o,-p[1]*.55,.045*o),p+A(s*.032*o,-p[1]+.016*o,.075*o)],[.036*o,.042*o,.040*o],.004,ad,m,yas=((1,0,0),.72))
    y.oy([(p[0],.0,p[2]+.13*o),(p[0],p[1]*.5,p[2]+.10*o)],[.007*o,.005*o],.004,6);y.cap([p+A(0,0,-.03*o),p+A(0,-p[1]*.45,-.045*o)],[.030*o,.020*o],.01,ad,m)
def kaburga(y,ust,alt,gen,der,n,ad,r=.016,m=0,k=.008,on=.35,arka=-.9,ic=0):
    """Göğüs kafesi: omurgadan öne kıvrılan çubuklar."""
    ust,alt=A(*ust),A(*alt)
    for i in range(n):
        q=i/(n-1);c=ust+(alt-ust)*q;g=gen*np.sin(.75+1.5*q)**.6;d=der*np.sin(.75+1.5*q)**.5;t=np.linspace(-1.45,1.30-.25*q,11);y.cap(np.c_[c[0]+np.cos(t)*g,c[1]+.045*(1-(t+1.45)/2.75)**1-.050*(t+1.45)/2.75,c[2]+np.sin(t)*d],[r*.9,r,r*1.05,r*.7],k,ad,m)
def disler(y,yol,n,l,r,ad,asagi=True,m=4,sd=0,az=.5,egik=(0,0,0)):
    """yol boyunca dizi diş; boyları düzensiz."""
    g=np.random.default_rng(sd);P=egri(yol,n)
    for i,p in enumerate(P):
        b=l*(1-az*g.random())*(1 if asagi is False else -1);u=A(*egik)+A(0,1,0);y.boynuz([p,p+u*b*.55+A(0,0,.10*abs(b)),p+u*b],r*(.75+.5*g.random()),ad,m,.002,0,uc=.0008)
def sarkik(y,merkez,a0,a1,rx,rz,l,ad0,ad=('But_L','But_R'),m=10,gen=.05,kat=.016,sd=1,yirt=.62,n=22,mm=24,pay=.55,kal=.006,sivri=.35,zinc=None,yirt0=.45,kol=None):
    """Belden ya da omuzdan sarkan yırtık kumaş."""
    c=A(*merkez);th=np.linspace(a0,a1,mm);P=np.zeros((n,mm,3))
    for i,t in enumerate(np.linspace(0,1,n)):
        yr=.16*l*(n3(np.c_[th*3,th*0,th*0+sd],2.,sd,2)-.5)*(t>.6)*t;r=1+gen/rx*t;f=kat*np.sin(th*13+sd)*t+kat*.6*np.sin(th*23+sd*2)*t;q=np.abs((th-(a0+a1)/2)/(a1-a0)*2);P[i]=np.c_[c[0]+np.sin(th)*(rx*r+f),c[1]-l*t*(1-sivri*q**2)-yr,c[2]+np.cos(th)*(rz*r+f)]
    V,F=izgara(P);dl=n3(V[F].mean(1),9./max(l,.3)*.9,sd+5,2);tt=(F//mm).max(1)/n;F=F[~((dl>yirt)&(tt>yirt0))]
    def agi(v,kad):
        w=np.zeros((len(v),len(kad)))
        if zinc: # boydan boya kemik zinciri
            z=[ad0,*zinc];u=np.clip((c[1]-v[:,1])/l,0,.999)*(len(z)-1);i=u.astype(int);f=u-i
            for q in range(len(z)-1):k=i==q;w[k,kad.index(z[q])]+=(1-f)[k];w[k,kad.index(z[q+1])]+=f[k]
            return w
        t=np.clip((c[1]-v[:,1])/l,0,1)**1.1*pay;w[:,kad.index(ad0)]=1-t
        if len(ad)==2:s=.5+.5*np.clip((v[:,0]-c[0])/(rx*.6),-1,1);w[:,kad.index(ad[0])]+=t*s;w[:,kad.index(ad[1])]+=t*(1-s)
        else:w[:,kad.index(ad[0])]+=t
        return w
    y.parca(V,F,'oto',m,kal,agi)
def zar(a,b,m=16,ce=.16,sark=.035,sd=0,yon=(0,0,-1)):
    """İki parmak eğrisi arasında gerilen zar."""
    t=np.linspace(0,1,m)[None,:,None];s=np.linspace(0,1,len(a))[:,None,None];P=a[:,None]*(1-t)+b[:,None]*t;u=np.sin(np.pi*t);bir=(a[0]+b[0])/2;P=P+(bir-P)*s**3*u*ce+A(*yon)*sark*u*np.sin(np.pi*s*.9);return P+(n3(P,8.,sd,2)[...,None]-.5)*.03*u*s
def kanat_kur(y,KL,UC,govde,ust='Gogus',kalin=.021,yirt=.70,n=20,m=7,mk=0,ce=.20):
    """KL: omuz..bilek noktaları (5), UC: parmak uçları, govde: gövdeye bağlanan eğri."""
    KL=[A(*p) for p in KL];w0=KL[4];KEM=[egri([w0,(w0+A(*u))/2+A(.08-.04*i,.08-.02*i,-.04),A(*u)],n) for i,u in enumerate(UC)];gv=egri(govde,12);W=[zar(KEM[i],KEM[i+1],16,ce,.05,i) for i in range(len(UC)-1)];L=np.vstack([egri([w0,KL[3],KL[2]],7),egri([KL[2],KL[1],KL[0]],7)[1:],gv]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];l/=l[-1];W.append(zar(KEM[-1],np.stack([np.interp(np.linspace(0,1,n),l,L[:,j]) for j in range(3)],1),20,ce*.7,.07,9))
    for P in W:
        V,F=izgara(P);d=n3(V[F].mean(1),7.,11,2);s_=np.linspace(0,1,P.shape[0])[(F//P.shape[1]).max(1)];F=F[~((d>yirt)&(s_>.55))]
        for g in(1,-1):
            T_='L' if g>0 else 'R'
            def agi(v,kad,T_=T_):
                X=np.c_[np.abs(v[:,0]),v[:,1:]];u=lambda Q:np.min([np.linalg.norm(X-p,axis=1) for p in Q],0);w_=np.zeros((len(v),len(kad)))
                for nm,Q in(('Kan1_'+T_,egri(KL[:3],12)),('Kan2_'+T_,egri(KL[2:],12)),('Kan3_'+T_,np.vstack([k[4:] for k in KEM])),(ust,gv)):w_[:,kad.index(nm)]=1/(u(Q)+.02)**2.5
                return w_/w_.sum(1,keepdims=True)
            y.parca(V*A(g,1,1),F if g>0 else F[:,::-1],'oto',m,.007,agi)
    for k in KEM:
        for g in(1,-1):V,F=boru(k*A(g,1,1),kalin*(1-np.linspace(0,1,n)**1.4*.85),9);y.parca(V,F if g>0 else F[:,::-1],'Kan3_'+('L' if g>0 else 'R'),mk)
def kelepce(y,c,ax,r,h,b,m=3):
    w=np.linspace(0,2*np.pi,30);c=A(*c);ax=nrm(A(*ax));x=nrm(np.cross(ax,A(.1,.1,1)));z=np.cross(ax,x);V,F=izgara(np.array([c+ax*u*h+(np.cos(w)[:,None]*x+np.sin(w)[:,None]*z)*r*k for u,k in((-1,.90),(-1.05,1.02),(-.65,1.10),(.65,1.10),(1.05,1.02),(1,.90))]));f=np.cross(V[F][:,1]-V[F][:,0],V[F][:,2]-V[F][:,0]);o=(f*(V[F].mean(1)-c)).sum();y.parca(V,F if o>0 else F[:,::-1],b,m)
def zincir(y,yol,b,ayna=False,**q):
    V,F=halka_zincir(yol,**q);bn=lambda t:b+t if b.endswith('_') else b;y.parca(V,F,bn('L'),3)
    if ayna:y.parca(V*A(-1,1,1),F[:,::-1],bn('R'),3)
def isk(y,**q):
    """İki ayaklı iskelet: ad=konum. Adı _ ile bitenler aynalanır."""
    U=dict(Kok=None,Kalca='Kok',Bel='Kalca',Gogus='Bel',Boyun='Gogus',Bas='Boyun',Cene='Bas',Omuz_='Gogus',Kol_='Omuz_',On_='Kol_',El_='On_',Par_='El_',Par2_='Par_',Bpr_='El_',But_='Kalca',Bld_='But_',Ayak_='Bld_',Tir_='Ayak_',Kol2_='Gogus',On2_='Kol2_',El2_='On2_',Pa2_='El2_',Pa22_='Pa2_',Bp2_='El2_',Kuy1='Kalca',Kuy2='Kuy1',Kuy3='Kuy2',Kuy4='Kuy3',Boyun2='Boyun',Boyun3='Boyun2',Kan1_='Gogus',Kan2_='Kan1_',Kan3_='Kan2_');q={'Kok':(0,0,0),**q}
    for a in U:
        if a in q:
            u=U[a]
            if a=='Bas':u='Boyun3' if 'Boyun3' in q else 'Boyun2' if 'Boyun2' in q else 'Boyun'
            (y.sym if a.endswith('_') else y.kem)(a,u,q[a])
def halka_(y,c,rx,rz,r,ad,m=3,k=.004,yas=1.5,eg=0.,n=32):
    w=np.linspace(0,2*np.pi,n);y.cap(np.c_[c[0]+np.cos(w)*rx,c[1]+eg*np.sin(w),c[2]+np.sin(w)*rz],[r],k,ad,m,yas=((0,1,0),yas),ay=False,n=None)
def percin(y,c,rx,rz,n,r,ad,m=3,eg=0.,f=.1):
    for a in np.linspace(0,2*np.pi,n,endpoint=False)+f:y.cap([(c[0]+np.cos(a)*rx,c[1]+eg*np.sin(a),c[2]+np.sin(a)*rz)],[r],.003,ad,m,ay=False,n=None)
def taskapla(y,a,b,r0,r1,ad,n,sd,buy=.55,m=2,arka=None,ay=True):
    """Uzvun çevresini iri kırık taşlarla kaplar; aralarında kor görünür."""
    g=np.random.default_rng(sd);a,b=A(*a),A(*b);L=np.linalg.norm(b-a);ax=nrm(b-a);x=nrm(np.cross(ax,[.1,.2,1]));z=np.cross(ax,x)
    for i in range(n):
        t=(i+.5)/n;w=i*2.39996+g.uniform(-.3,.3);d=x*np.cos(w)+z*np.sin(w);r=r0+(r1-r0)*t;y.tas(a+ax*L*t+d*r*.80,(r*buy*g.uniform(.85,1.25),r*buy*g.uniform(.9,1.4),r*.42),ad,.004,m,sd*100+i,d,13,ay)
def calis(ad,y,B,tex=1536,butce=(18000,9000),**k):
    c=sys.argv[1] if len(sys.argv)>1 else f'/tmp/kule/{ad}.glb';say('yontuldu',len(y.K));an=None
    try:
        import hareket;an=hareket.kur(ad,y)
    except ImportError:pass
    uret(y,dict(boya=B),ad,c,tex=int(os.environ.get('TEX',tex)),butce=butce,anim=an,**k)
