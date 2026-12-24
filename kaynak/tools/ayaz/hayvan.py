"""Ayaz Dağları hayvanları: özgün anatomi (kas ve kemik hacimlerinin yumuşak birleşimi), yön verilmiş kürk kartları,
kendi deseni. Çıktı: tek örgülü GLB (iskelet oyunda kdRigBeast ile kurulur). python3 hayvan.py ÇIKTI ad..."""
import numpy as np,json,struct,io,sys,cv2
from PIL import Image
from skimage.measure import marching_cubes
import fast_simplification as fs
A=lambda *a:np.array(a,float);un=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));hx=lambda h:(np.array([int(h[i:i+2],16) for i in(0,2,4)])/255)**2.2
class G:
    """prim: (a,b,ra,rb,sx,k) yuvarlak koni; sx x yönünde basıklık; k yumuşaklık; n<0 oyar"""
    def __init__(s,h=.0095): s.p=[];s.h=h;s.kart=[];s.ek=[]
    def c(s,a,b,ra,rb=None,sx=1.,k=.05,cift=True,oy=False):
        a,b=A(*a),A(*b);rb=ra if rb is None else rb;s.p.append((a,b,ra,rb,sx,k,oy))
        if cift and (abs(a[0])>1e-6 or abs(b[0])>1e-6): s.p.append((a*[-1,1,1],b*[-1,1,1],ra,rb,sx,k,oy))
    def alan(s,P):
        D=np.full(len(P),9.,'f4')
        for a,b,ra,rb,sx,k,oy in s.p:
            m=max(ra,rb)*max(1,1/sx)+.16;lo=np.minimum(a,b)-m;hi=np.maximum(a,b)+m;i=np.where(((P>lo)&(P<hi)).all(1))[0]
            if not len(i): continue
            q=(P[i]-a)/[sx,1,1];d=(b-a)/[sx,1,1];t=np.clip((q@d)/(d@d+1e-12),0,1);r=ra+(rb-ra)*t;v=(np.linalg.norm(q-t[:,None]*d,axis=1)-r)*min(1,sx*.5+.5);o=D[i]
            if oy: x=np.clip(.5-.5*(o+v)/k,0,1);D[i]=o*(1-x)-v*x+k*x*(1-x)
            else: x=np.clip(.5+.5*(o-v)/k,0,1);D[i]=o*(1-x)+v*x-k*x*(1-x)
        return D
    def orgu(s,hedef=15000,gur=None):
        lo=np.min([np.minimum(a,b)-max(ra,rb)*max(1,sx) for a,b,ra,rb,sx,k,o in s.p if not o],0)-.04;hi=np.max([np.maximum(a,b)+max(ra,rb)*max(1,sx) for a,b,ra,rb,sx,k,o in s.p if not o],0)+.04;lo[0]=-max(hi[0],-lo[0]);hi[0]=-lo[0]
        n=np.ceil((hi-lo)/s.h).astype(int)+1;ax=[lo[i]+np.arange(n[i])*s.h for i in range(3)];X=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3).astype('f4');F=s.alan(X)
        if gur: F=F+gur(X)
        V,f,_,_=marching_cubes(F.reshape(n),0,spacing=(s.h,)*3);V=V+lo;f=f[:,::-1]
        # en büyük parça
        from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
        e=np.concatenate([f[:,[0,1]],f[:,[1,2]]]);_,L=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(V),)*2),False);b=np.bincount(L).argmax();f=f[L[f[:,0]]==b];u,i=np.unique(f,return_inverse=True);V=V[u];f=i.reshape(-1,3)
        if len(f)>hedef: V,f=fs.simplify(V.astype('f4'),f.astype('i4'),1-hedef/len(f))
        N=s.normal(V);t=V[f];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);bad=(fn*N[f[:,0]]).sum(1)<0
        if bad.mean()>.5: f=f[:,::-1]
        s.V,s.F,s.N=V.astype(float),f,N
    def normal(s,V):
        e=.006;return un(np.stack([s.alan((V+d).astype('f4'))-s.alan((V-d).astype('f4')) for d in np.eye(3)*e],1))
    def yuzey(s,P,it=8):
        P=np.atleast_2d(P).astype(float)
        for _ in range(it): P=P-s.normal(P)*s.alan(P.astype('f4'))[:,None]*.9
        return P
# ---- atlas 2048: sol üst 1024² kürk dokusu (döşenir gibi kullanılır), sağ üst tutam kartları 4×, alt sol düz alan
S=2048
def gurultu(seed,w,h,fx,fy):
    r=np.random.default_rng(seed);W=np.fft.rfft2(r.normal(size=(h,w)));y=np.fft.fftfreq(h)[:,None]*h;x=np.fft.rfftfreq(w)[None]*w;a=np.exp(-((x-fx)/(fx*.6))**2)*np.exp(-(y/fy)**2);q=np.fft.irfft2(W*a,s=(h,w));return q/q.std()
def atlas(tutam=1.,deri=False):
    C=np.full((S,S,4),255,np.uint8);n=1024
    if deri: q=.5*gurultu(1,n,n,14,14)+.5*gurultu(2,n,n,48,40);g=np.clip(.86+.08*q,.45,1)
    else: q=.55*gurultu(1,n,n,170,22)+.45*gurultu(2,n,n,300,30)+.30*gurultu(3,n,n,60,16);q=q.T;g=np.clip(.885+.050*q,.62,1)
    C[:n,:n,:3]=(g[...,None]*255).astype(np.uint8)
    r=np.random.default_rng(7) # tutamlar: kökten uca incelen teller; v=0 kök
    for k in range(4):
        K=np.zeros((1024,512),np.uint8);Q=np.zeros((1024,512),np.uint8);m=int([120,95,72,54][k]*tutam)
        for i in range(m):
            x0=256+np.clip(r.normal(0,80),-190,190);yan=(x0-256)*r.uniform(.5,1.5)+r.normal(0,24);L=r.uniform(.55,.99)*(1-.35*abs(x0-256)/200);t=np.linspace(0,1,26);x=x0+yan*t**1.6;y=4+t*L*1010;w=(r.uniform(3.5,7)*(1+.35*k))*(1-t**1.6)+1.;br=int(r.uniform(178,255));P=np.stack([x,y],1)
            for a in range(25): cv2.line(K,tuple(np.round(P[a]*8).astype(int).tolist()),tuple(np.round(P[a+1]*8).astype(int).tolist()),255,max(1,int(round(w[a]))),cv2.LINE_AA,3);cv2.line(Q,tuple(np.round(P[a]*8).astype(int).tolist()),tuple(np.round(P[a+1]*8).astype(int).tolist()),int(br*(.74+.26*t[a])),max(1,int(round(w[a]))),cv2.LINE_AA,3)
        K=cv2.resize(K,(256,1024),interpolation=cv2.INTER_AREA);Q=cv2.resize(Q,(256,1024),interpolation=cv2.INTER_AREA);x0=1024+256*k;al=K/255.;dol=np.where(K>20,np.clip(Q/np.maximum(al,.1),0,255),200);C[:1024,x0:x0+256,:3]=dol[...,None].astype(np.uint8);C[:1024,x0:x0+256,3]=K
    return C
class M:
    def __init__(s): s.P=[];s.Nn=[];s.U=[];s.Cc=[];s.I=[];s.n=0
    def ekle(s,P,N,U,C,I): s.P.append(P);s.Nn.append(N);s.U.append(U);s.Cc.append(np.broadcast_to(C,(len(P),3)));s.I.append(np.asarray(I)+s.n);s.n+=len(P)
    def yaz(s,yol,C,puruz=.9):
        P,N,U,c,I=[np.concatenate(x) for x in(s.P,s.Nn,s.U,s.Cc,s.I)];P=P.copy();s.kutu=(P.min(0),P.max(0));P[:,1]-=P[:,1].min();c=np.clip(np.c_[c,np.ones(len(c))]*255,0,255).astype('u1');b=io.BytesIO();Image.fromarray(C).save(b,'WEBP',quality=86,alpha_quality=92);im=b.getvalue();buf=bytearray();vw=[];ac=[]
        def ek(d,t=None,adim=0):
            while len(buf)%4: buf.append(0)
            vw.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(d),**({'target':t} if t else {}),**({'byteStride':adim} if adim else {})));buf.extend(d);return len(vw)-1
        def a(x,ct,ty,t=34962,mm=0,nr=0,adim=0): d=dict(bufferView=ek(np.ascontiguousarray(x).tobytes(),t,adim),componentType=ct,count=len(x),type=ty);mm and d.update(min=x.min(0).tolist(),max=x.max(0).tolist());nr and d.update(normalized=True);ac.append(d);return len(ac)-1
        at=dict(POSITION=a(P.astype('f4'),5126,'VEC3',mm=1),NORMAL=a(np.c_[np.round(un(N)*127),np.zeros(len(N))].astype('i1'),5120,'VEC3',nr=1,adim=4),TEXCOORD_0=a(np.round(np.clip(U,0,1)*65535).astype('u2'),5123,'VEC2',nr=1),COLOR_0=a(c,5121,'VEC4',nr=1));ix=a(I.reshape(-1).astype('u4'),5125,'SCALAR',34963);iv=ek(im)
        while len(buf)%4: buf.append(0)
        j=dict(asset=dict(version='2.0',generator='Kor Diyar ayaz'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='hayvan')],meshes=[dict(primitives=[dict(attributes=at,indices=ix,material=0)])],materials=[dict(name='kurk',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=puruz),alphaMode='MASK',alphaCutoff=.38,doubleSided=False)],textures=[dict(source=0,sampler=0,extensions=dict(EXT_texture_webp=dict(source=0)))],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],images=[dict(bufferView=iv,mimeType='image/webp')],accessors=ac,bufferViews=vw,buffers=[dict(byteLength=len(buf))],extensionsUsed=['EXT_texture_webp','KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'])
        t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(yol,'wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(buf))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(buf),0x004E4942)+bytes(buf));return len(I),len(P)
DUZ=A(.25,.75) # düz beyaz alan
def govde(m,g,renk,olc=1.):
    """Kutu izdüşümü: yönü değişen üçgenler ayrılır; tel yönü gövde ekseninde."""
    V,F,N=g.V,g.F,g.N;t=N[F].mean(1);k=np.argmax(np.abs(t)*[1,.92,.8],1);key=(F*3+k[:,None]).ravel();u,ix,iv=np.unique(key,return_index=True,return_inverse=True);v=u//3;q=u%3;P=V[v];uv=np.where((q==0)[:,None],P[:,[2,1]],np.where((q==1)[:,None],P[:,[2,0]],P[:,[1,0]]))*olc
    # ayna tekrarlı 0..1 → atlasın sol üst çeyreği
    w=np.abs((uv*1.15)%2-1);uv=.004+w*.492
    m.ekle(P,N[v],uv,renk(P,N[v]),iv.reshape(-1,3))
def kurk(m,g,renk,n,boy,yon,seed=3,en=.42,kalk=.35,sec=None,kat=2,egri=.35):
    """boy(P)->uzunluk; yon(P,N)->akış; kart kökü deride, ucu akış yönünde"""
    r=np.random.default_rng(seed);t=g.V[g.F];ar=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1);c=t.mean(1);L=boy(c);w=ar*(L>.004)*np.clip(.02/np.maximum(L,.004),.10,1.2)
    f=r.choice(len(t),n,p=w/w.sum());b=r.random((n,2));o=b.sum(1)>1;b[o]=1-b[o];P=t[f,0]+(t[f,1]-t[f,0])*b[:,:1]+(t[f,2]-t[f,0])*b[:,1:];N=un(g.N[g.F[f]].mean(1));L=boy(P)*r.uniform(.7,1.25,n);D=yon(P,N)+r.normal(0,.16,(n,3));D=un(D-N*(D*N).sum(1,keepdims=True)*.96)
    D=un(D+N*(kalk*r.uniform(.6,1.3,n))[:,None]);gz=A(0,-1,0)-N*(N@A(0,-1,0))[:,None];Y=un(np.cross(D,N));W=L*en*r.uniform(.8,1.3,n)+.006;P0=P-N*.004;k=r.choice(4,n,p=[.35,.3,.2,.15]);R=[];
    for j in range(kat+1):
        q=j/kat;x=P0+D*(L*q)[:,None]-N*(L*min(kalk*.8,egri*.5)*q*q)[:,None]+gz*(L*egri*.45*q*q)[:,None]
        for e in(-.5,.5): R.append((x+Y*(W*e*(1+.25*q))[:,None],un(N*1.0+D*.25*q),np.stack([(1024+256*k+128+e*250)/S,np.full(n,(6+q*1012)/S)],1),q))
    X=np.stack([a[0] for a in R],1).reshape(-1,3);X[:,1]=np.maximum(X[:,1],.010);NN=np.stack([a[1] for a in R],1).reshape(-1,3);U=np.stack([a[2] for a in R],1).reshape(-1,2);cl=renk(P,N)*r.uniform(.92,1.08,(n,1));C=np.stack([cl*(.80+.30*a[3]) for a in R],1).reshape(-1,3);I=[]
    for j in range(kat): a=2*j;I+=[(a,a+1,a+3),(a,a+3,a+2),(a,a+3,a+1),(a,a+2,a+3)]
    m.ekle(X,NN,U,C,(np.arange(n)[:,None,None]*(2*kat+2)+np.array(I)[None]).reshape(-1,3))
def boru(m,yol,r,c,nu=10,uc=True,c2=None,yas=1.):
    yol=np.array(yol,float);r=np.array(r,float);t=un(np.gradient(yol,axis=0));u=np.zeros_like(t);u[0]=un(np.cross(t[0],A(1,0,0) if abs(t[0,1])>.9 else A(0,1,0)))
    for i in range(1,len(t)): u[i]=un(u[i-1]-t[i]*(u[i-1]@t[i]))
    v=np.cross(t,u);a=np.linspace(0,2*np.pi,nu+1);R=u[:,None]*np.cos(a)[None,:,None]+v[:,None]*np.sin(a)[None,:,None]*yas;P=yol[:,None]+R*r[:,None,None];n=len(yol);I=[]
    for i in range(n-1):
        for j in range(nu): p=i*(nu+1)+j;I+=[(p,p+1,p+nu+2),(p,p+nu+2,p+nu+1)]
    k=np.linspace(0,1,n)[:,None,None];C=c if c2 is None else (np.asarray(c)*(1-k)+np.asarray(c2)*k)*np.ones((n,nu+1,1));C=np.broadcast_to(C,(n,nu+1,3)).reshape(-1,3);m.ekle(P.reshape(-1,3),un(R).reshape(-1,3),np.tile(DUZ,(n*(nu+1),1)),C,np.array(I))
def kure(m,c,r,cl,s=(1,1,1),nu=12,nv=8,fn=None):
    a=np.linspace(0,2*np.pi,nu+1);b=np.linspace(0,np.pi,nv+1);N=np.stack([np.sin(b)[:,None]*np.cos(a),np.sin(b)[:,None]*np.sin(a),np.cos(b)[:,None]*np.ones(nu+1)],-1).reshape(-1,3);I=[]
    for i in range(nv):
        for j in range(nu): p=i*(nu+1)+j;I+=[(p,p+nu+2,p+1),(p,p+nu+1,p+nu+2)]
    m.ekle(A(*c)+N*r*np.array(s),un(N/np.array(s)),np.tile(DUZ,(len(N),1)),fn(N) if fn else cl,np.array(I))
def kulak(m,g,kok,ust,on,w,l,c,ic,yuv=1.4,kal=.007,sivri=1.):
    # kok: taban ortası; ust: uç yönü; on: ön yüz yönü. İçbükey yaprak, arkası kürk rengi.
    for s in(1,-1):
        K=A(kok[0]*s,kok[1],kok[2]);U=un(A(ust[0]*s,ust[1],ust[2]));F=A(on[0]*s,on[1],on[2]);F=un(F-U*(F@U));X=np.cross(U,F);n,q=9,11;t=np.linspace(-.12,1,n)[:,None];a=np.linspace(-1,1,q)[None];ww=w*np.clip(1-np.clip(t,0,1)**(1.5*yuv if sivri else 2.6),0,1)**(.8 if sivri else .5)*(1-.18*np.exp(-(t/.12)**2))
        B=K+U*(l*t)[...,None]+X*(ww*np.sin(a*1.45))[...,None]+F*(-ww*.62*np.cos(a*1.45)-.05*l*t**2)[...,None]
        for yz,cl,of in((1,ic,0.),(-1,c,-kal)):
            P=(B+F*(of*np.sqrt(np.clip(1-np.clip(t,0,1),0,1)))[...,None]).reshape(-1,3);N=un(X*(-np.sin(a*1.45)*.6*np.ones_like(t))[...,None]+F*.8*np.ones_like(B)).reshape(-1,3)*yz;I=[(i*q+j,i*q+j+1,i*q+q+j+1) for i in range(n-1) for j in range(q-1)]+[(i*q+j,i*q+q+j+1,i*q+q+j) for i in range(n-1) for j in range(q-1)];k=(np.clip(t,0,1)*np.ones_like(a)).reshape(-1,1);I=np.array(I)[:,::yz];m.ekle(P,N,np.tile(DUZ,(len(P),1)),np.asarray(cl)*(.88+.2*k)*(1-.25*(np.abs(a)*np.ones_like(t)).reshape(-1,1)**4*(yz>0)),np.array(I))
def goz(m,g,p,r,iris,yon,pb='050404'):
    for q in(1,-1):
        c=g.yuzey(A(p[0]*q,p[1],p[2]))[0];d=un(A(yon[0]*q,yon[1],yon[2]));c=c-g.normal(c[None])[0]*r*.42
        def fn(N): k=N@d;return np.where((k>.93)[:,None],hx(pb),np.where((k>.70)[:,None],hx(iris),hx('1a1512')))
        kure(m,c,r,0,nu=18,nv=14,fn=fn);kure(m,c+un(d+A(0,.55,0))*r*.93,r*.17,A(1,1,1),nu=6,nv=4)
def kiris(p0,p1,b,n=9,bk=A(0,-1,0)): t=np.linspace(0,1,n)[:,None];return A(*p0)*(1-t)+A(*p1)*t+bk*b*4*t*(1-t)
def pence(m,yer,renk='1c1816',L=.030,r=.0055,n=4,en=.052):
    for x,z in yer:
        for s in(1,-1):
            for i in range(n): u=(i/(n-1)-.5)*en;t=np.linspace(0,1,6)[:,None];p=A(x*s+u,.026,z-abs(u)*.45);boru(m,p+A(0,.0,1)*L*t+A(0,-1,0)*(.55*L*t**1.7+.004),r*(1-t[:,0]**1.4)+.0004,hx(renk),7)
def disler(m,g,z,y,x,L=.034,r=.006,alt=True,c='d8cdb0'):
    for s in(1,-1):
        t=np.linspace(0,1,7)[:,None];boru(m,A(x*s,y+.012,z)+A(0,-1,0)*(L+.012)*t+A(0,0,-1)*L*.30*t**2,r*(1-t[:,0]**1.7)+.0005,hx(c),8)
        if alt: boru(m,A(x*.86*s,y-.030,z+.004)+A(0,1,0)*(L*.72)*t,r*.85*(1-t[:,0]**1.7)+.0005,hx(c),8)
from hayvanlar import TUR
if __name__=='__main__':
    O={}
    for ad in sys.argv[2:]:
        m=M();C,pr=TUR[ad](m);sz=m.yaz(f'{sys.argv[1]}/{ad}.glb',C,pr);lo,hi=m.kutu;h=hi[1]-lo[1];z=lambda v:round(float((v-(lo[2]+hi[2])/2)/h),3);y=lambda v:round(float((v-lo[1])/h),3);k=m.olc;O[ad]={'head':[z(k['bas'][0]),y(k['bas'][1])],'neck':[z(k['boyun'][0]),y(k['boyun'][1])],'belly':y(k['karin']),'back':y(k['sirt']),**({'on':z(k['on'])} if 'on' in k else {})};print(ad,sz,json.dumps(O[ad]),round(float(h),3),flush=True)
