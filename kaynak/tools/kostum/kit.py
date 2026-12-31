"""Kostüm kiti: bedene ölçülü yüzeyler + yontu (SDF) + kabartma. Bütün biçim ve dokular burada üretilir, dış model yoktur.
Ortak kurallar: her köşe [n,3] metre, y yukarı, z öne; kemik ağırlığı A[n,kemik]."""
import sys,os,ctypes,numpy as np,cv2
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../ekipman'))
_a=sys.argv;sys.argv=['x','/root/isler/kostum/cikti','/tmp/arm']
from zirh_nin import *
from kisa import eldiven,cizme,skin
sys.argv=_a
import boya as B, yaz
from scipy.spatial import cKDTree
ESLE=[None]
def C(h):
    """Renk okur; bir takım paleti seçiliyse önce ona çevirir."""
    return B.C(ESLE[0](h) if ESLE[0] else h)
RR=np.random.default_rng(5)
nz=lambda c,s,o=4:B.noise(c.h,c.w,max(2,c.ppm*s),c.rng,o)
Hm=lambda c,h:h*c.ppm/2.08  # metre cinsinden yükseklik → boya birimi
# ---------- kabartma çizgileri
def sarmal(x,y,a,l,k0,k1,w0,w1=.12,n=60):
    """Eğriliği artan kıvrım. a derece (90 aşağı), l boy, k0→k1 eğrilik (1/m), w yarı genişlik."""
    t=np.linspace(0,1,n);ang=np.radians(a)+np.cumsum((k0+(k1-k0)*t**1.6)*l/n);X=x+np.r_[0,np.cumsum(np.cos(ang[:-1])*l/n)];Y=y+np.r_[0,np.cumsum(np.sin(ang[:-1])*l/n)]
    return np.stack([X,Y,w0*(w1+(1-w1)*np.sin(np.pi*np.clip(.18+.82*t,0,1))**.8)],1)
def voluta(x,y,a,l,tur,w,n=70,uc=1.25,us=2.4):
    """Sap gibi başlayıp içe kıvrılan yaprak kıvrımı. a derece (90 aşağı), tur: toplam dönüş (eksi ters yön), ucunda tomurcuk."""
    t=np.linspace(0,1,n);an=np.radians(a+360*tur*t**us);X=x+np.r_[0,np.cumsum(np.cos(an[:-1])*l/n)];Y=y+np.r_[0,np.cumsum(np.sin(an[:-1])*l/n)];q=w*(.30+.70*np.sin(np.pi*np.clip(t*1.05,0,1))**.8);q[-5:]=w*uc*np.array([.8,1,1.1,1,.7]);return np.stack([X,Y,q],1)
def dal(x,y,a,l,w,yon=1,tur=.95):
    """Ana kıvrım + iki yan yaprak + karşı kıvrım: bir levhayı dolduran bitkisel işleme."""
    m=voluta(x,y,a,l,yon*tur,w);i,j=int(len(m)*.30),int(len(m)*.48);r=np.degrees(np.arctan2(*(m[i+1,:2]-m[i-1,:2])[::-1]));r2=np.degrees(np.arctan2(*(m[j+1,:2]-m[j-1,:2])[::-1]))
    return [m,voluta(m[i,0],m[i,1],r-yon*34,l*.46,-yon*.85,w*.74),voluta(m[j,0],m[j,1],r2-yon*30,l*.26,-yon*.55,w*.6),voluta(x,y,a+yon*52,l*.34,yon*.8,w*.66)]
def tirman(c,n=4,boy=.24,w=.0040,yon=1,seyrek=.55,ust=0):
    """Etek ucundan yukarı tırmanan, boyu değişen sarmaşık işleme; ust>0 ise üst kenardan aşağı da iner."""
    L=[];rg=np.random.default_rng(int(c.W*7919+c.H*331)%99991);X=np.linspace(.02,.94,n)*c.W/2
    for i,x in enumerate(X):
        l=min(boy*(1-.42*(i/max(1,n-1))**1.3)*rg.uniform(.85,1.12),c.H*.80);y=c.H-.018;g=yon*(1 if i%2 else -1);L.append(voluta(x,y,-90+g*rg.uniform(4,12),l,-g*rg.uniform(.55,.95),w,us=3.2));m=L[-1]
        for f,q in((.22,.42),(.42,.34),(.60,.24)):
            j=int(len(m)*f);r=np.degrees(np.arctan2(*(m[j+1,:2]-m[j-1,:2])[::-1]));h=g*(1 if int(f*10)%4==2 else -1);L.append(voluta(m[j,0],m[j,1],r+h*38,l*q,h*rg.uniform(.6,.95),w*.72))
    if ust:
        for i,x in enumerate(np.linspace(.0,.8,max(2,n-1))*c.W/2):L+=dal(x,.012,78,min(ust,c.H*.4),w*.8,1 if i%2 else -1)
    return L
def yay(P,w0,w1=.0,n=40):
    """Noktalardan geçen yumuşak çizgi; w0 kökte, w1 uçta."""
    P=np.asarray(P,float);t=np.linspace(0,1,n);u=np.linspace(0,1,len(P));L=np.stack([np.interp(t,u,P[:,k]) for k in range(2)],1);L=gaussian_filter1d(L,n/len(P)/2.6,axis=0,mode='nearest');L[0]=P[0];L[-1]=P[-1]
    return np.c_[L,w0+(w1-w0)*t]
def kabart(c,S,ayna=True):
    """Çizgileri yuvarlak sırtlı kabartmaya çevirir: (yükseklik oranı 0-1, maske)."""
    if not S:return np.zeros((c.h,c.w),np.float32),np.zeros((c.h,c.w),np.float32)
    x=np.abs(c.x) if ayna else c.x;Q=np.stack([x.ravel(),c.v.ravel()],1);H=np.zeros(len(Q),np.float32)
    for L in S:
        d,i=cKDTree(L[:,:2]).query(Q,distance_upper_bound=L[:,2].max()*1.05+1e-6);k=np.isfinite(d);w=L[np.minimum(i[k],len(L)-1),2]+1e-6;q=np.clip(1-(d[k]/w)**2,0,1)**.5*(w/L[:,2].max())**.5;H[k]=np.maximum(H[k],q)
    H=H.reshape(c.h,c.w);return H,B.ss(.10,.35,H)
def asinma(c,col,R,H,base,guc=.5):
    """Kenar aşınması ve oyuk kiri yükseklikten okunur."""
    bl=cv2.GaussianBlur(H.astype(np.float32),(0,0),max(1.2,c.ppm*.0035));d=H-bl;s=np.percentile(np.abs(d),96)+1e-6;d=d/s
    ac=np.clip(d,0,1.4)*guc;ko=np.clip(-d,0,1.4)*guc;col=np.clip(col*(1+.55*ac-.62*ko)[...,None]+.05*ac[...,None],0,1);return col,np.clip(R-.10*ac+.16*ko,.12,.97)
def levha(taban,kenar,cizgi=None,isle=None,rough=.36,gen=.011,met=1.,kum=.0,cift=False,isle2=None,damar=None,bomb=.0018,ic=None):
    """Dövme levha: pahlı kalın kenar, içeride kabartma işleme. cizgi(c)->çizgi listesi."""
    t,k,s=C(taban),C(kenar),C(isle or kenar);t2=C(ic) if ic else t*.55
    def f(c):
        n,g,m=nz(c,.06),nz(c,.007,3),nz(c,.0022,2);gn=min(gen,min(c.W,c.H)*.20);e=c.e
        kb=B.ss(gn,gn*.55,e);pr=np.sin(np.pi*np.clip(e/gn,0,1))**.7*(e<gn);H=pr*.0022+bomb*B.ss(gn,gn*3.2,e)+(g-.5)*.00035+(nz(c,.016,2)-.5)*.0007
        if cift: q=np.exp(-((e-gn*1.75)/(gn*.17))**2);kb=np.maximum(kb,q);H=H+q*.0010
        col=B.mixc(flat_(c,t)*(.80+.34*n)[...,None],flat_(c,t2),B.ss(gn*1.0,gn*1.35,e)*B.ss(gn*2.4,gn*1.3,e)*.7);M=np.full_like(n,met);R=rough+.16*(g-.5)+.10*(m-.5)
        if cizgi is not None:
            h,ma=kabart(c,cizgi(c));ma=ma*B.ss(gn*1.05,gn*1.5,e);H=H+h*ma*.0021;col=B.mixc(col,s*(.70+.55*h)[...,None],ma);M=np.maximum(M,ma);R=R*(1-.35*ma);col=col*(1-.45*(cv2.GaussianBlur(ma.astype(np.float32),(0,0),c.ppm*.003)*(1-ma)))[...,None]
        col=B.mixc(col,flat_(c,k)*(.72+.36*n+.12*(m-.5))[...,None],kb);M=np.maximum(M,kb);R=R-.08*kb
        if kum: col=col*(1+kum*(m-.5))[...,None]
        col,R=asinma(c,col,R,H,t,.75);col=col*(1-.20*B.ss(.45,1,c.v/c.H))[...,None];return col,np.clip(R,.14,.95),M,Hm(c,H)
    return f
def flat_(c,q):return np.ones((c.h,c.w,3),np.float32)*q
def cizili_metal(taban,rough=.30,met=1.,halka=.0,koyu=.55,uc=None,uca=.55):
    """Boynuz, pençe, çubuk: boyuna akan metal; halka>0 ise boğumlu. uc: uç rengi."""
    t=C(taban);u_=None if uc is None else C(uc)
    def f(c):
        n=nz(c,.03);st=cv2.GaussianBlur(c.rng.random((c.h,c.w)).astype(np.float32),(0,0),sigmaX=.8,sigmaY=9);st=(st-st.mean())/(st.std()+1e-6);k=c.v/c.H;H=st*.00010
        if halka: q=np.abs(((c.v/halka*(1+.6*k))%1)-.5)*2;H=H+.0011*q**.6*(1-k)**.4
        col=flat_(c,t)*(koyu+(1-koyu)*B.ss(0,.35,k)+.22*(n-.5)+.05*st)[...,None]
        if u_ is not None: col=B.mixc(col,u_*(.8+.3*n)[...,None],B.ss(uca,1,k))
        R=rough+.10*(n-.5)-.03*st;col,R=asinma(c,col,R,H,t,.6);return col,np.clip(R,.12,.95),np.full_like(n,met),Hm(c,H)
    return f
def pul(taban,kenar,boy=.030,rough=.32,met=1.,sivri=.55,sirt=.5,kont=.30):
    """Ejderha pulu: üst üste binen, sırtlı, kenarı parlak pullar."""
    t,k=C(taban),C(kenar)
    def f(c):
        n=nz(c,.09);best=np.full((c.h,c.w),-1.,np.float32);col=np.zeros((c.h,c.w,3),np.float32);H=np.zeros((c.h,c.w),np.float32);sg=.58;row=c.v/(boy*sg)
        for j_ in (0,1,2):
            j=np.floor(row)-j_;x=c.x/boy+.5*(j%2);fx=x-np.floor(x)-.5;fy=(row-j)*sg;tip=1.12-(1-sivri)*2.1*fx**2-sivri*1.25*np.abs(fx);d=tip-fy;ic=(d>0)&(best<0);q=(np.sin(np.floor(x)*41.3+j*17.7)*43758.5)%1
            h=(.55+.45*fy)-(.9*np.abs(fx))**1.6*.9+sirt*np.exp(-(fx/.07)**2)*.35;e=B.ss(.13,.05,d);r=B.ss(.20,.13,d)*(1-e);cc=flat_(c,t)*((.42+.62*fy)*(1-kont+2*kont*q))[...,None]*(1-.5*r)[...,None];cc=B.mixc(cc,k*(.72+.4*q)[...,None],e*.85);cc=B.mixc(cc,k*.8,np.exp(-(fx/.045)**2)*sirt*.55)
            col[ic]=cc[ic];H[ic]=(h+.30*e)[ic];best[ic]=1
        col=col*(.78+.44*n)[...,None];R=np.clip(rough+.22*(n-.5)+.25*(1-H),.16,.95);Hh=H*.0023;col,R=asinma(c,col,R,Hh,t,.45);return col,R,np.full_like(n,met),Hm(c,Hh)
    return f
def kumas(taban,desen=None,iplik='c9a55a',bordur=None,rough=.80,kivrim=.0016,ipek=.0,koyu=.35,astar=None,bgen=.026,met=.75,yan=True):
    """Dokulu kumaş; desen(c)->çizgi listesi nakıştır, bordur kenar şeridi rengi."""
    t,i_=C(taban),C(iplik);b_=None if bordur is None else C(bordur)
    def f(c):
        n=nz(c,.14);g=c.rng.random((c.h,c.w)).astype(np.float32);ip=np.sin(c.u*2*np.pi/.0026)*np.sin(c.v*2*np.pi/.0026);fo=B.noise(6,c.w,max(3,c.ppm*.045),c.rng,3)[:1]*np.ones((c.h,1));fo=cv2.GaussianBlur(fo.astype(np.float32),(0,0),max(1,c.ppm*.006));fo=(fo-fo.min())/(np.ptp(fo)+1e-6);k=c.v/c.H
        H=fo*kivrim*(.35+.65*k)+ip*.00010;col=flat_(c,t)*((1-koyu)+koyu*2*(.35+.65*k)*fo*.9+.18*(n-.5)+.05*ip+.05*(g-.5))[...,None];R=np.full_like(n,rough)-ipek*fo;M=np.zeros_like(n)
        if desen is not None:
            h,m=kabart(c,desen(c));H=H+h*.0007;col=B.mixc(col,i_*(.55+.55*fo+.18*ip)[...,None],m*.94);M=m*met;R=R-.38*m*met
        if b_ is not None:
            e=c.e if yan else np.minimum(c.H-c.v,9);w=min(bgen,min(c.W,c.H)*.22);bm=B.ss(w,w*.93,e);col=B.mixc(col,flat_(c,b_)*(.62+.5*fo)[...,None],bm)
            hat=np.maximum(np.exp(-((e-w)/.0011)**2),np.exp(-((e-w*.16)/.0011)**2));uz=np.where((c.H-c.v)<np.minimum(c.u,c.W-c.u),c.u,c.v);el=np.abs(((uz/(w*1.15))%1)-.5)*1.15*w+np.abs(e-w*.58);ro=np.maximum(np.exp(-((el-w*.26)/.0011)**2),B.ss(w*.10,w*.07,el));q=np.clip(np.maximum(hat,ro*bm),0,1);col=B.mixc(col,i_*(.65+.45*fo)[...,None],q);M=np.maximum(M,q*met);R=R-.35*q*met;H=H+q*.0006
        col,R=asinma(c,col,R,H,t,.35);return col,np.clip(R,.25,.98),np.clip(M,0,1),Hm(c,H)
    return f
def deri(taban,rough=.62,dikis=True,iplik='b0905e',catlak=.5):
    t,i_=C(taban),C(iplik)
    def f(c):
        n,g=nz(c,.05),nz(c,.0035,2);cr=np.abs(nz(c,.016,3)-.5);H=(g-.5)*.0005-B.ss(.03,0,cr)*.0005*catlak+B.ss(0,.005,c.e)*.0010;col=flat_(c,t)*(.62+.62*n+.18*(g-.5))[...,None];R=rough+.2*(g-.5)-.12*n;M=np.zeros_like(n)
        if dikis: s=B.ss(.0013,.0007,np.abs(c.e-.0065))*((((c.u+c.v)/.0085)%1)<.62);col=B.mixc(col,i_,s*.85);H=H+s*.0008-.0006*np.exp(-((c.e-.0065)/.0022)**2)
        col,R=asinma(c,col,R,H,t,.6);return col,np.clip(R,.3,.95),M,Hm(c,H)
    return f
def tas(renk,ic=.9):
    """Kesme mücevher; ışık ayrı ışıma dokusundan gelir."""
    t=C(renk)
    def f(c):
        a=np.arctan2(c.v-c.H/2,c.x);r=np.hypot(c.x/(c.W/2),(c.v-c.H/2)/(c.H/2));q=np.abs(((a/(2*np.pi)*8)%1)-.5)*2;n=nz(c,.01);col=flat_(c,t)*(.35+.9*n*ic+.5*q)[...,None];return col,np.full_like(n,.10),np.full_like(n,.05),Hm(c,q*.0006)
    return f
def isik(p,renk,guc=1.,maske=None):
    """Boyaya ışıma ekler: maske(c,H) 0-1."""
    e=C(renk)*guc
    def f(c):
        q=p(c);m=maske(c,q[3]) if maske else np.ones((c.h,c.w),np.float32);c.isi=e*m[...,None];return q
    return f
# ---------- yontu (SDF)
def kap(p,a,b,ra,rb):
    """Uçları farklı yarıçaplı kapsül."""
    a,b=np.asarray(a,float),np.asarray(b,float);ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)
def elips(p,c,r,M=None):
    q=p-np.asarray(c,float)
    if M is not None:q=q@M
    r=np.asarray(r,float);k=np.linalg.norm(q/r,axis=-1);g=np.linalg.norm(q/(r*r),axis=-1)+1e-9;return k*(k-1)/g
def boru(p,L,r,yas=1.):
    """Kırık çizgi boyunca değişen yarıçap."""
    L=np.asarray(L,float);r=np.asarray(r,float);d=np.full(p.shape[:-1],9.)
    for i in range(len(L)-1):d=np.minimum(d,kap(p,L[i],L[i+1],r[i],r[i+1]))
    return d
def egri(P,n=24):
    P=np.asarray(P,float);u=np.linspace(0,1,len(P));t=np.linspace(0,1,n);L=np.stack([np.interp(t,u,P[:,k]) for k in range(P.shape[1])],1);L=gaussian_filter1d(L,n/len(P)/2.4,axis=0,mode='nearest');L[0]=P[0];L[-1]=P[-1];return L
def birl(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def cik(a,b,k):return -birl(-a,b,k)
def dondur(rx=0,ry=0,rz=0):
    a,b,c=np.radians([rx,ry,rz]);X=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);Yy=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Z=np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]]);return Yy@X@Z
def yont(f,lo,hi,h,hedef):
    """SDF → sadeleştirilmiş ağ (köşe, üçgen)."""
    from skimage import measure
    import bpy
    lo,hi=np.asarray(lo,float),np.asarray(hi,float);n=np.ceil((hi-lo)/h).astype(int)+1;g=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1);V=np.concatenate([f(g[i:i+24].reshape(-1,3)) for i in range(0,n[0],24)]).reshape(n);v,q,_,_=measure.marching_cubes(V,0.,spacing=(h,)*3);v=v+lo
    me=bpy.data.meshes.new('y');me.from_pydata(v.tolist(),[],q[:,::-1].tolist());o=bpy.data.objects.new('y',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,hedef/len(q));e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();P=np.array([w.co for w in e.vertices]);I=np.array([t.vertices for t in e.loop_triangles]);bpy.data.objects.remove(o);bpy.data.meshes.remove(me)
    for _ in range(3): P=P-(f(P)[:,None])*grad(f,P,.0015)
    nn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);
    if (nn*grad(f,P[I].mean(1),.002)).sum()<0:I=I[:,::-1]
    return P,I
def grad(f,p,e=.001):
    d=np.eye(3)*e;return unit(np.stack([f(p+d[k])-f(p-d[k]) for k in range(3)],-1))
def duz_sort(c):
    c0=C('17171b')
    return np.ones((c.h,c.w,3))*c0,np.full((c.h,c.w),.62),np.zeros((c.h,c.w)),np.zeros((c.h,c.w))
def sortlu(ten,kumas_,boy,alttan=False):
    """Bacağın üst bölümü kumaş, altı ten: kısa şort."""
    def f(c):
        a,b=ten(c),kumas_(c);v=c.H-c.v if alttan else c.v;m=B.ss(-boy-.0015,-boy+.0015,-v);h=B.ss(-boy+.007,-boy+.009,-v)*0+B.ss(-boy-.0005,-boy+.0015,-v)*(1-B.ss(-boy+.007,-boy+.009,-v));L=[a[i]*(1-(m if np.ndim(a[i])==2 else m[...,None]))+b[i]*(m if np.ndim(b[i])==2 else m[...,None]) for i in range(4)];L[0]=L[0]*(1-.35*h)[...,None];L[3]=L[3]+Hm(c,m*.0012);return tuple(L)
    return f
def kiz_taban(s,mayo,cizme_ic,ust=.10,yirt=.115,er=None,sort=0):
    """Kadın kesiminin tabanı: ten, eklem kaynağı ve yüksek kesim alt parça."""
    T=skin();y=s.anc()[0];s.under(sortlu(T,duz_sort,.17,True) if sort else T,T,sortlu(T,duz_sort,sort) if sort else T,cizme_ic,off=.0015);[s.kaynak(S,k_,**(dict(ten='17171b') if sort and k_=='leg' else {})) for S in LR for k_ in('arm','leg')];s.torso_plate(y-.078,y+ust,-180*D,180*D,.0045,mayo,None,18,60,None,.003,'',(lambda q:0*q,lambda q:yirt*np.abs(np.sin(q*np.pi))**1.5))
class Ek:
    """Beden sınıflarının üstüne: yontu parçası, ayna dokusu, ortak pişirme."""
    def yontu(s,f,lo,hi,A,malz,h=.004,hedef=3000,yer=None,ppmk=1.):
        """f yerel uzayda SDF; yer(P)->dünya; malz(p,n)->(renk,pürüz,metal,ışıma) yerel noktada."""
        import xatlas
        P,I=yont(f,lo,hi,h,hedef);vm,I2,uv=xatlas.parametrize(P.astype(np.float32),I.astype(np.uint32));P=P[vm];N=grad(f,P,.0016);t=P[I2];u=uv[I2];al=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1).sum();d1,d2=u[:,1]-u[:,0],u[:,2]-u[:,0];au=np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]).sum();uv=uv*np.sqrt(al/au)*ppmk
        g=yer or (lambda q:q);W=g(P);Nw=unit(g(P+N*.001)-W);s.parts.append(dict(P=W,N=Nw,UV=uv,A=A(W) if callable(A) else np.repeat(np.asarray(A).reshape(1,-1),len(P),0),I=I2.astype(int),yontu=(f,malz,P,g)));return s.parts[-1]
    def kapla(s,dosya,yer,A,boya,ppmk=1.,ayna=False):
        """Hazır dokulu parça (ejder_bas.py çıktısı): yeni atlasa yeniden açılır, dokusu ve kabartması kaynağından okunur."""
        import xatlas;d=np.load(dosya);P,N,I,U=[d[k].astype(float) if k!='I' else d[k].astype(int) for k in('P','N','I','U')]
        if ayna:I,U=I[:,::-1].copy(),U[:,::-1].copy()
        ln=np.linalg.norm(N,axis=1);bz=~np.isfinite(ln)|(ln<.2);fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);G=np.zeros_like(P);[np.add.at(G,I[:,q],fn) for q in range(3)];N=unit(np.where(bz[:,None],unit(G+[0,0,1e-9]),np.nan_to_num(N)));vm,I2,uv=xatlas.parametrize(P.astype(np.float32),I.astype(np.uint32),N.astype(np.float32));P,N=P[vm],N[vm];W=yer(P);Nw=unit(yer(P+N*.001)-W);t=W[I2];u=uv[I2];al=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1).sum();d1,d2=u[:,1]-u[:,0],u[:,2]-u[:,0];au=np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]).sum()
        s.parts.append(dict(P=W,N=Nw,UV=uv*np.sqrt(al/au)*ppmk,A=A(W) if callable(A) else np.repeat(np.asarray(A).reshape(1,-1),len(P),0),I=I2.astype(int),kapla=(P,N,U,d['col'],d['rm'],d['nor'],boya,yer)));return s.parts[-1]
    def _yuzey(s,tb,t0,t1,n=110,m=96,uc=False):
        """Uzuv/gövde borusunun yüzeyinden yaklaşık işaretli uzaklık."""
        T,H=np.meshgrid(np.linspace(t0,t1,n),np.linspace(-np.pi,np.pi,m,endpoint=False),indexing='ij');P=tb.pos(T.ravel(),H.ravel(),tb.r(T.ravel(),H.ravel())).reshape(n,m,3);du=np.gradient(P,axis=0);dv=np.roll(P,-1,1)-np.roll(P,1,1);N=unit(np.cross(du,dv));c=P.mean(1,keepdims=True);N=N*np.sign(((P-c)*N).sum(-1,keepdims=True));k=cKDTree(P.reshape(-1,3));Q,M_=P.reshape(-1,3),N.reshape(-1,3);c0=c[0,0];ax=unit(c[8,0]-c[0,0])
        def f(p):
            _,i=k.query(p,k=5);d=((p[:,None]-Q[i])*M_[i]).sum(-1).mean(1);return cik(d,(p-c0)@ax+uc,.018) if uc else d
        return f
    def kaynak(s,S,ne='arm',ten='dcb9ac',k=.030,of=.0011,h=.0052,hedef=2600):
        """Gövde ile kol/bacak başını eklem izi bırakmadan birleştiren ten yüzeyi."""
        g=s.L[S]['sg'];tb=s.L[S][ne];A_=s.L[S]['A'] if ne=='arm' else tb.pos(np.array([.02]),np.array([0.]),np.array([0.]))[0];fg0=s._yuzey(s.t,0,s.t.len);alt=min(s.t.pos(np.array([q]),np.array([0.]),np.array([0.]))[0][1] for q in(0.,s.t.len));fg=fg0 if ne=='arm' else (lambda w:cik(fg0(w),w[:,1]-(alt+.004),.055));fu=s._yuzey(tb,.0,min(tb.len,.34),uc=.012 if ne=='arm' else .045);L=(.105,.140,.130) if ne=='arm' else (.130,.175,.170)
        ic=s.t.C[0,0]
        def f(p):
            w=p+A_;d=birl(fg(w),fu(w),k)-of+.0045*ss(.58,.93,(np.abs(p)/np.array(L)).max(-1))
            # kutunun dış yüzünde yüzey açık kalır, kapak üretilmez
            return d
        P,I=yont(f,-np.array(L),np.array(L),h,hedef);t=P[I];q=np.abs(P)/np.array(L);ok=(q[I].max(-1).max(-1)<.95)
        I=I[ok]
        if not len(I):return
        us=np.unique(I);mp=np.full(len(P),-1);mp[us]=np.arange(len(us));P,I=P[us],mp[I]
        import xatlas;vm,I2,uv=xatlas.parametrize(P.astype(np.float32),I.astype(np.uint32));P=P[vm];N=grad(f,P,.0030);al=np.linalg.norm(np.cross(P[I2][:,1]-P[I2][:,0],P[I2][:,2]-P[I2][:,0]),axis=1).sum();e1,e2=uv[I2][:,1]-uv[I2][:,0],uv[I2][:,2]-uv[I2][:,0];au=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum();uv=uv*np.sqrt(al/au)*.7;W=P+A_
        r=fu(W)-fg(W);w=ss(.030,-.030,r)
        A=s.bone(W,Spine2=.45,**{S+'Shoulder':.55})*(1-w)[:,None]+s.bone(W,**{S+'Arm':1.})*w[:,None] if ne=='arm' else s.wt(W[:,1])*(1-w)[:,None]+s.bone(W,**{S+'UpLeg':1.})*w[:,None]
        c=C(ten)
        def mz(p,n):v=.96+.05*np.sin(p@np.array([61.,43,37]));return c[None]*v[:,None],np.full(len(p),.52),np.zeros(len(p)),np.zeros((len(p),3))
        s.parts.append(dict(P=W,N=N,UV=uv,A=A,I=I2.astype(int),yontu=(f,mz,P,lambda q:q+A_),ten=1))
    def bel_ince(s,k=.10,g=.10,y=None):
        """Bel ölçüsünü inceltir (V gövde)."""
        y=s.hip+.075 if y is None else y;t=s.t;t.R=t.R*(1-k*np.exp(-((t.t+s.y0-y)/g)**2))[:,None]
    def bacak_ince(s,ust=.95,diz=.90,alt=.80,bilek=.80):
        """Bacak ölçüsünü inceltir: kalça üstü, diz, baldır, bilek çarpanları."""
        for S in LR:
            g=s.L[S]['leg'];q=g.t/g.len;kn=g.knee/g.len;g.R=g.R*gaussian_filter1d(np.interp(q,[0,kn*.5,kn,kn+(1-kn)*.4,1],[1,ust,diz,alt,bilek]),1.5,mode='nearest')[:,None]
    def ayak_ince(s,en=.82,boy=.90):
        """Ayak ve bilekteki bütün parçaları kendi ekseninde daraltır."""
        for S in LR:
            F=s.L[S]['Ft'];ids=[i for i,b in enumerate(s.b.bones) if b.startswith(S+'Foot') or b.startswith(S+'Toe')];q=s.b.P[np.isin(s.b.dom,ids)];zz=np.linspace(q[:,2].min(),q[:,2].max(),12);xc=np.array([np.median(q[np.abs(q[:,2]-z)<.03][:,0]) if (np.abs(q[:,2]-z)<.03).any() else F[0] for z in zz]);xc=gaussian_filter1d(xc,1.5,mode='nearest')
            for p in s.parts:
                w=p['A'][:,ids].sum(1);P=p['P']
                if 'kumas' in p or p['A'][:,[i for i,b in enumerate(s.b.bones) if b.startswith(S)]].sum(1).mean()<.5:continue
                w=np.maximum(w,ss(F[1]+.10,F[1]+.01,P[:,1])*(np.sign(P[:,0])==np.sign(F[0])))
                if w.max()<.01:continue
                c=np.interp(P[:,2],zz,xc);P=P.copy();P[:,0]=P[:,0]+(c-P[:,0])*(1-en)*w;P[:,1]=P[:,1]*(1-(1-boy)*w*ss(F[1]+.06,F[1]-.02,P[:,1]));dz=P[:,2]-F[2];P[:,2]=np.where(dz<0,F[2]+dz*(1-.16*w),P[:,2]);p['P']=P
    def lames(s,S,n,paints,edge,t0=-.01,t1=.20,off=.022,flare=.016,half=78,er=.0048,point=.02):
        """Omuzdan dirseğe inen, üst üste binen dar levhalar."""
        h=(t1-t0)/n
        for j in reversed(range(n)):
            a=t0+h*j;T0,T1=max(a-.006,0.),a+h*1.30;hw=half*D;w=(j+.5)/n;q0=max(0,.35-.5*w);s.limb_plate(S,'arm',T0,T1,90*D-hw,90*D+hw,off+.004*(n-j),paints[j%len(paints)],edge,{'Shoulder':q0,'Arm':1.-q0},7,20,lambda q,f:flare*f**1.5+.005*np.exp(-(q/.14)**2),er,'tblr',(lambda q:0*q,lambda q:-point*np.abs(q)**1.5+point))
    def at(s,S,u,th,off=.0):tb=s.L[S]['arm'];t=np.array([tb.elbow+u]);h=np.array([th*D]);return tb.pos(t,h,tb.r(t,h)+off)[0]
    def ayna(s,k0,k1):
        """k0.. ve k1.. arasındaki eş parçalar aynı doku alanını kullanır."""
        n=k1-k0
        for i in range(n):
            if k1+i<len(s.parts) and s.parts[k1+i]['UV'].shape==s.parts[k0+i]['UV'].shape:s.parts[k1+i]['es']=k0+i
    def boynuz(s,L,r,W,paint,yass=1.,seg=10,out=None,n=22,us=.85):
        """Yumuşak eğri boyunca incelen boynuz/pençe; yass<1 yassı kesit."""
        L=egri(L,n);T=unit(np.gradient(L,axis=0));o=np.asarray(out if out is not None else [.13,.2,.97],float);y=unit(o-T*(T@o)[:,None]);x=np.cross(T,y);a=np.linspace(0,2*np.pi,seg+1);t=np.linspace(0,1,n);rr=(r(t) if callable(r) else r*(1-t)**us)+.0005;k=np.sign(np.cos(a))*np.abs(np.cos(a))**.9
        Q=L[:,None]+(k[None,:,None]*x[:,None]+np.sin(a)[None,:,None]*y[:,None]*yass)*rr[:,None,None];ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))];W=np.asarray(W);W=np.repeat(W.reshape(1,-1),n*(seg+1),0) if W.ndim==1 or len(W)==1 else np.repeat(W,seg+1,0)
        s.grid(Q,np.stack(np.broadcast_arrays(a[None]*np.max(rr)*.8,ln[:,None]),-1),W,paint,out=Q-L[:,None],closed=True);return L
    def kanatcik(s,L,gen,W,paint,o,n=20,m=9,kalin=.006,sirt=.010,kenar=None,er=.003,ters=True,bel=.35,uc=.9,asim=0.):
        """Bıçak/yaprak levha: eğri boyunca, ortası sırtlı, iki yüzlü. gen yarı genişlik."""
        L=egri(L,n);T=unit(np.gradient(L,axis=0));o=np.asarray(o,float);o=o if o.ndim==2 else np.repeat(o[None],n,0);y=unit(o-T*(T*o).sum(1,keepdims=True));x=np.cross(T,y);t=np.linspace(0,1,n)[:,None];q=np.linspace(-1,1,m)[None];w=gen*np.where(t<bel,.62+.38*np.sin(t/bel*np.pi/2),np.clip((1-t)/(1-bel),0,1)**uc)+.0006
        P=L[:,None]+x[:,None]*((q+asim*(1-q**2)*.5)*w)[...,None]+y[:,None]*(sirt*(1-np.abs(q))**1.1*np.clip((1-t)*2.2,0,1))[...,None];ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))][:,None];UV=np.stack([(q+1)*gen*np.ones_like(t),ln*np.ones_like(q)],-1);W=np.asarray(W);A=np.repeat(W.reshape(1,-1),n*m,0) if W.ndim==1 or len(W)==1 else np.repeat(W,m,0);oo=np.broadcast_to(y[:,None],P.shape)
        s.grid(P,UV,A,paint,out=oo);k=len(s.parts)-1
        if ters: s.grid(P-y[:,None]*(kalin*np.clip((1-t)*1.6,0,1)*(1-np.abs(q)**3)+.0012)[...,None],UV,A,paint,out=-oo);s.parts[-1]['es']=k
        if kenar is not None:
            for j in(0,-1): s.trim(P[:,j]-y*.001,A.reshape(n,m,-1)[:,j],kenar,er,out=y,sides=5)
        return P
class Kostum(Ek,K):pass
class KostumN(Ek,KN):pass
BEDEN=dict(war=('warrior','war',1.365,'war_armor_lv01'),mag=('mage','mag',1.61,'mag_armor_lv01'),spi=('spirit','spi',1.39,'spi_armor_lv01'),nin=('ninja','spi',1.482,'nin_armor_lv01'))
def uret(cls,sv,giy,size=2048,ad=None):
    """Kostümü kurar, pişirir, yazar."""
    import time;from cikar import yaz_glb;t0=time.time();f,c,hm,src=BEDEN[cls];b=Body(f'/tmp/arm/b_{f}.json',c);s=(KostumN if cls=='nin' else Kostum)(c,b,hm);giy(s);n=len(s.parts);m=pisir(s.parts,size);r=yaz_glb(f'/root/isler/kostum/cikti/{ad or cls+str(sv)}.glb',s.parts,m,f'KDKostum_{ad or cls}',f'/tmp/arm/{src}.glb');print(cls,sv,n,'parça',r,round(time.time()-t0),'sn');return s
def pisir(parts,size=2048,seed=1,ao=True,cap=1700):
    """Atlas + parça boyası + yontu normali + bütün modelin ortam gölgesi. Döner: ppm,renk,(ao,pürüz,metal),normal,ışıma"""
    for p in parts:p['UV']=p['UV']-p['UV'].min(0)
    ana=[i for i,p in enumerate(parts) if 'es' not in p];ppm,pos=B.pack([parts[i] for i in ana],size,cap);yer={ana[k]:v for k,v in pos.items()};col=np.zeros((size,size,3),np.float32);rm=np.zeros((size,size,3),np.float32);nor=np.zeros((size,size,3),np.float32);nor[...]=(.5,.5,1);em=np.zeros((size,size,3),np.float32);rng=np.random.default_rng(seed)
    for i,p in enumerate(parts):
        j=p.get('es',i)
        while 'es' in parts[j]:j=parts[j]['es']
        x,y,w,h=yer[j];p['T']=(p['UV']*ppm+[x+3,y+3])/size
        if j!=i:continue
        sl=np.s_[y+1:y+h-1,x+1:x+w-1]
        if 'yontu' in p:
            f,malz,P,g=p['yontu'];wh,ww=h-2,w-2;px=p['UV']*ppm+2;TP=np.zeros((wh,ww,3));id_=np.full((wh,ww),-1);
            for q,t in enumerate(p['I']):
                a,b_,c_=px[t];x0,y0=np.maximum(np.floor(np.minimum(np.minimum(a,b_),c_)-1.5),0).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b_),c_)+1.5).astype(int);x1=min(x1,ww-1);y1=min(y1,wh-1);D_=(b_[0]-a[0])*(c_[1]-a[1])-(c_[0]-a[0])*(b_[1]-a[1])
                if abs(D_)<1e-9 or x1<x0 or y1<y0:continue
                X,Yy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);v=((X-a[0])*(c_[1]-a[1])-(c_[0]-a[0])*(Yy-a[1]))/D_;ww_=((b_[0]-a[0])*(Yy-a[1])-(X-a[0])*(b_[1]-a[1]))/D_;u=1-v-ww_;ic=(u>=-1e-3)&(v>=-1e-3)&(ww_>=-1e-3);S_=np.s_[y0:y1+1,x0:x1+1];yk=np.minimum(u,np.minimum(v,ww_))>-1.6/np.sqrt(abs(D_)+1);bos=id_[S_]<0;k=ic|(yk&bos);TP[S_][k]=(u[...,None]*P[t[0]]+v[...,None]*P[t[1]]+ww_[...,None]*P[t[2]])[k];id_[S_][k]=q
            k=id_>=0;Q=TP[k];
            for _ in range(2):Q=Q-f(Q)[:,None]*grad(f,Q,.0012)
            gN=grad(f,Q,.0006);W0=g(Q);Nw=unit(g(Q+gN*.0005)-W0);tI=p['I'][id_[k]];Pw,Nn=p['P'],p['N'];a,b_,c_=Pw[tI[:,0]],Pw[tI[:,1]],Pw[tI[:,2]];ua,ub,uc=p['UV'][tI[:,0]],p['UV'][tI[:,1]],p['UV'][tI[:,2]];e1,e2=b_-a,c_-a;d1,d2=ub-ua,uc-ua;det=(d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1])[:,None];det=np.where(np.abs(det)<1e-14,1e-14,det);Tt=(e1*d2[:,1:]-e2*d1[:,1:])/det;Bt=(e2*d1[:,:1]-e1*d2[:,:1])/det
            v0=Q*0+W0;ar=np.cross(e1,e2);l2=(ar*ar).sum(1)+1e-20;v=(np.cross(v0-a,e2)*ar).sum(1)/l2;w_=(np.cross(e1,v0-a)*ar).sum(1)/l2;v=np.clip(v,0,1);w_=np.clip(w_,0,1);Ni=unit((1-v-w_)[:,None]*Nn[tI[:,0]]+v[:,None]*Nn[tI[:,1]]+w_[:,None]*Nn[tI[:,2]]);T1=unit(Tt-Ni*(Tt*Ni).sum(1,keepdims=True));B1=unit(Bt-Ni*(Bt*Ni).sum(1,keepdims=True))
            tn=np.stack([(Nw*T1).sum(1),-(Nw*B1).sum(1),np.maximum((Nw*Ni).sum(1),.05)],1);tn=unit(tn);cc,R,M,E=malz(Q,gN);cv_=(grad(f,Q+gN*.004,.003)*1);kv=f(Q+gN*.006)-.006;ko=np.clip(-kv/.0022,0,1);cx=np.clip((f(Q-gN*.005)+.005)/.0016,0,1);cc=np.clip(cc*(1-.62*ko)[:,None]*(1+.50*cx)[:,None]+.04*cx[:,None],0,1);R=np.clip(R+.18*ko-.08*cx,.12,.95)
            for A_,v_ in((col,cc),(nor,tn*.5+.5),(rm,np.stack([1-.6*ko,R,M],1)),(em,E)):
                z=np.zeros((wh,ww,3),np.float32);z[k]=v_;bos=(~k).astype(np.uint8)
                if A_ is nor:z[~k]=(.5,.5,1)
                elif bos.any() and k.any():
                    _,lb=cv2.distanceTransformWithLabels(bos,cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL);mp=np.zeros(lb.max()+1,int);ky,kx=np.where(k);mp[lb[ky,kx]]=ky*ww+kx;z=z.reshape(-1,3)[mp[lb.ravel()]].reshape(wh,ww,3)
                A_[sl]=z
        elif 'kapla' in p:
            Pl,Nl,U,sc,sr,sn,boya,g=p['kapla'];wh,ww=h-2,w-2;px=p['UV']*ppm+2;BA=np.zeros((wh,ww,2));id_=np.full((wh,ww),-1)
            for q,t in enumerate(p['I']):
                a,b_,c_=px[t];x0,y0=np.maximum(np.floor(np.minimum(np.minimum(a,b_),c_)-1.5),0).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b_),c_)+1.5).astype(int);x1=min(x1,ww-1);y1=min(y1,wh-1);D_=(b_[0]-a[0])*(c_[1]-a[1])-(c_[0]-a[0])*(b_[1]-a[1])
                if abs(D_)<1e-9 or x1<x0 or y1<y0:continue
                X,Yy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);v=((X-a[0])*(c_[1]-a[1])-(c_[0]-a[0])*(Yy-a[1]))/D_;z=((b_[0]-a[0])*(Yy-a[1])-(X-a[0])*(b_[1]-a[1]))/D_;u=1-v-z;ic=(u>=-1e-3)&(v>=-1e-3)&(z>=-1e-3);S_=np.s_[y0:y1+1,x0:x1+1];k=ic|((np.minimum(u,np.minimum(v,z))>-1.6/np.sqrt(abs(D_)+1))&(id_[S_]<0));BA[S_][k]=np.stack([v,z],-1)[k];id_[S_][k]=q
            k=id_>=0;q=id_[k];b2=np.clip(BA[k],0,1);b0=np.clip(1-b2.sum(1),0,1);bb=np.stack([b0,b2[:,0],b2[:,1]],1);bb/=bb.sum(1,keepdims=True);tI=p['I'][q];ip=lambda V:(V*bb[...,None]).sum(1);Q=ip(Pl[tI]);Nk=unit(ip(Nl[tI]));Us=ip(U[q]);S0=sc.shape[0]
            def ornek(im):
                n_=len(Us);w_=2048;d_=(-n_)%w_;m=lambda v:np.r_[v%1*S0-.5,np.zeros(d_)].astype(np.float32).reshape(-1,w_);return cv2.remap(im,m(Us[:,0]),m(Us[:,1]),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).reshape(-1,3)[:n_]/255.
            def tb(Pt,Ut):
                e1,e2=Pt[:,1]-Pt[:,0],Pt[:,2]-Pt[:,0];d1,d2=Ut[:,1]-Ut[:,0],Ut[:,2]-Ut[:,0];det=(d1[:,0]*d2[:,1]-d2[:,0]*d1[:,1])[:,None];det=np.where(np.abs(det)<1e-14,1e-14,det);return (e1*d2[:,1:]-e2*d1[:,1:])/det,(e2*d1[:,:1]-e1*d2[:,:1])/det
            T0,B0=tb(Pl[tI],U[q]);T0=unit(T0-Nk*(T0*Nk).sum(1,keepdims=True));B0=unit(B0-Nk*(B0*Nk).sum(1,keepdims=True));m_=ornek(sn)*2-1;No=unit(T0*m_[:,:1]-B0*m_[:,1:2]+Nk*np.maximum(m_[:,2:],.05));W0=g(Q);Nw=unit(g(Q+No*.0005)-W0);Ni=unit(ip(p['N'][tI]));T1,B1=tb(p['P'][tI],p['UV'][tI]);T1=unit(T1-Ni*(T1*Ni).sum(1,keepdims=True));B1=unit(B1-Ni*(B1*Ni).sum(1,keepdims=True));tn=unit(np.stack([(Nw*T1).sum(1),-(Nw*B1).sum(1),np.maximum((Nw*Ni).sum(1),.05)],1));cc,R,M,E=boya(Q,ornek(sc),ornek(sr))
            for A_,v_ in((col,cc),(nor,tn*.5+.5),(rm,np.stack([np.ones(len(Q)),R,M],1)),(em,E)):
                z=np.zeros((wh,ww,3),np.float32);z[k]=v_
                if A_ is nor:z[~k]=(.5,.5,1)
                elif (~k).any():_,lb=cv2.distanceTransformWithLabels((~k).astype(np.uint8),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL);mp=np.zeros(lb.max()+1,int);ky,kx=np.where(k);mp[lb[ky,kx]]=ky*ww+kx;z=z.reshape(-1,3)[mp[lb.ravel()]].reshape(wh,ww,3)
                A_[sl]=z
        else:
            c=B.Ctx(h-2,w-2,ppm,rng);c.isi=None;a,R,M,H=p['paint'](c);H=cv2.GaussianBlur(H.astype(np.float32),(0,0),.6);gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)*.26;gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)*.26;n=np.dstack([-gx,gy,np.ones_like(gx)]);n/=np.linalg.norm(n,axis=2,keepdims=True);bl=cv2.GaussianBlur(H,(0,0),max(2,ppm*.005));q=np.clip(1-np.clip(bl-H,0,9)*.30,.45,1)
            col[sl]=np.clip(a,0,1)*(.5+.5*q)[...,None];rm[sl]=np.dstack([q,R,M]);nor[sl]=n*.5+.5
            if c.isi is not None:em[sl]=c.isi
        for A_ in(col,rm,nor,em):A_[y,x:x+w]=A_[y+1,x:x+w];A_[y+h-1,x:x+w]=A_[y+h-2,x:x+w];A_[y:y+h,x]=A_[y:y+h,x+1];A_[y:y+h,x+w-1]=A_[y:y+h,x+w-2]
    if ao:
        L=ctypes.CDLL('/root/isler/kostum/ao.so');q=[p for p in parts if 'es' not in p and 'ten' not in p];P,N,T,_,I=yaz.merge(q)
        # bütün parçalar gölge düşürür, yalnız asıl parçalar pişer
        n0=len(P);S=1024;P2=np.concatenate([P]+[p['P'] for p in parts if 'es' in p]).astype(np.float32);N2=np.concatenate([N]+[p['N']*0 for p in parts if 'es' in p]).astype(np.float32);T2=np.concatenate([T]+[p['T']*0-9 for p in parts if 'es' in p]);I2=[I];o=n0
        for p in parts:
            if 'es' in p:I2.append(p['I']+o);o+=len(p['P'])
        I2=np.ascontiguousarray(np.concatenate(I2),np.int32);uv=(T2*S).astype(np.float32);uv=np.ascontiguousarray(uv);r=np.ones((S,S),np.float32);F=ctypes.POINTER(ctypes.c_float);L.bake(P2.ctypes.data_as(F),N2.ctypes.data_as(F),uv.ctypes.data_as(F),I2.ctypes.data_as(ctypes.POINTER(ctypes.c_int)),len(I2),S,40,ctypes.c_float(.16),r.ctypes.data_as(F));r=cv2.resize(cv2.GaussianBlur(r,(0,0),.9),(size,size),interpolation=cv2.INTER_LINEAR);r=np.clip(r*1.18,0,1)
        rm[...,0]*=r;col*=(.40+.60*r**1.15)[...,None]
    return ppm,np.clip(col,0,1),np.clip(rm,0,1),nor,em
