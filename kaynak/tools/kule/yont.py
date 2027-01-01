"""Kor Kulesi yaratıkları için yontu aracı: kas, kemik ve plakalar hacim içinde yoğrulur, yüzey çıkarılır,
sadeleştirilir, tek atlasa açılır ve renk/normal/pürüz/ışıma haritaları yüzeyden pişirilir. Dış model ya da doku yoktur.
Eksenler: +y yukarı, +z ön, +x yaratığın solu. Ölçü metredir; oyunda yaratık boyuna ölçeklenir."""
import numpy as np,cv2,json,struct,time,os,sys
from numba import njit,prange
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates,gaussian_filter
T0=time.time();say=lambda *a:print(f'[{time.time()-T0:5.0f}]',*a,flush=True)
nrm=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));G=lambda x,s:np.exp(-(x/s)**2)
hx=lambda h:(np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],'f4'))
mix=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]
A=lambda *a:np.array(a,'f8')
# ---------------------------------------------------------------- hacim
@njit(parallel=True,fastmath=True,cache=True)
def _sup(D,M,o,h,i0,i1,P,R,U,S,k,op,m,dep):
    n=len(P)
    for i in prange(i0[0],i1[0]):
        x=o[0]+i*h
        for j in range(i0[1],i1[1]):
            y=o[1]+j*h
            for q in range(i0[2],i1[2]):
                z=o[2]+q*h;d=1e9
                for s in range(max(1,n-1)):
                    e=min(s+1,n-1);ax,ay,az=P[s];bx=P[e,0]-ax;by=P[e,1]-ay;bz=P[e,2]-az;L=bx*bx+by*by+bz*bz;px=x-ax;py=y-ay;pz=z-az
                    t=0. if L<1e-12 else min(1.,max(0.,(px*bx+py*by+pz*bz)/L));dx=px-bx*t;dy=py-by*t;dz=pz-bz*t;r=R[s]+(R[e]-R[s])*t;sc=S[s]+(S[e]-S[s])*t
                    if sc!=1.:
                        u=dx*U[s,0]+dy*U[s,1]+dz*U[s,2];g=u*(1./sc-1.);dx+=g*U[s,0];dy+=g*U[s,1];dz+=g*U[s,2]
                        w=np.sqrt(dx*dx+dy*dy+dz*dz);c=(w-r)*(min(1.,sc)*.5+.5 if sc<1 else 1.)
                    else: c=np.sqrt(dx*dx+dy*dy+dz*dz)-r
                    if c<d:d=c
                a=D[i,j,q]
                if op==0:
                    if d<a+(.0 if k>.012 else 0.): M[i,j,q]=m
                    f=max(k-abs(a-d),0.)/k;D[i,j,q]=min(a,d)-f*f*k*.25
                elif op==1:
                    b=-d;f=max(k-abs(a-b),0.)/k
                    if b>a and m<255:M[i,j,q]=m
                    D[i,j,q]=max(a,b)+f*f*k*.25
                elif op==2: D[i,j,q]=a+dep*np.exp(-(max(d,0.)/k)**2)
                elif op==3:
                    if d<0.: M[i,j,q]=m
@njit(parallel=True,fastmath=True,cache=True)
def _pol(D,M,o,h,i0,i1,c,Nr,W,k,m):
    for i in prange(i0[0],i1[0]):
        x=o[0]+i*h-c[0]
        for j in range(i0[1],i1[1]):
            y=o[1]+j*h-c[1]
            for q in range(i0[2],i1[2]):
                z=o[2]+q*h-c[2];d=-1e9
                for s in range(len(W)):
                    v=x*Nr[s,0]+y*Nr[s,1]+z*Nr[s,2]-W[s]
                    if v>d:d=v
                a=D[i,j,q]
                if d<a:M[i,j,q]=m
                f=max(k-abs(a-d),0.)/k;D[i,j,q]=min(a,d)-f*f*k*.25
@njit(parallel=True,fastmath=True,cache=True)
def _lev(D,M,o,h,i0,i1,c,B,Q,kal,bil,k,m):
    n=len(Q);iz=1./np.sqrt(1+bil*bil)
    for i in prange(i0[0],i1[0]):
        x=o[0]+i*h-c[0]
        for j in range(i0[1],i1[1]):
            y=o[1]+j*h-c[1]
            for q in range(i0[2],i1[2]):
                z=o[2]+q*h-c[2];a=x*B[0,0]+y*B[0,1]+z*B[0,2];b=x*B[1,0]+y*B[1,1]+z*B[1,2];w=abs(x*B[2,0]+y*B[2,1]+z*B[2,2])
                if w>kal+.06:continue
                d=1e9;s=1.;e=n-1
                for t in range(n):
                    ex=Q[e,0]-Q[t,0];ey=Q[e,1]-Q[t,1];wx=a-Q[t,0];wy=b-Q[t,1];L=ex*ex+ey*ey;u=min(1.,max(0.,(wx*ex+wy*ey)/L));bx=wx-ex*u;by=wy-ey*u;d=min(d,bx*bx+by*by);c1=b>=Q[t,1];c2=b<Q[e,1];c3=ex*wy>ey*wx
                    if (c1 and c2 and c3) or ((not c1) and (not c2) and (not c3)):s=-s
                    e=t
                d2=s*np.sqrt(d);v=max(d2,w-kal)
                if bil>0:v=max(v,(w+d2*bil)*iz)
                f0=D[i,j,q]
                if v<f0:M[i,j,q]=m
                f=max(k-abs(f0-v),0.)/k;D[i,j,q]=min(f0,v)-f*f*k*.25
@njit(parallel=True,fastmath=True,cache=True)
def _n3(P,T,f,okt,o):
    n=T.shape[0]
    for i in prange(len(P)):
        s=0.;w=0.;a=1.;F=f
        for k in range(okt):
            x=P[i,0]*F+k*7.3;y=P[i,1]*F+k*3.1;z=P[i,2]*F+k*5.7;ix=np.floor(x);iy=np.floor(y);iz=np.floor(z);fx=x-ix;fy=y-iy;fz=z-iz;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);a0=int(ix)%n;b0=int(iy)%n;c0=int(iz)%n;a1=(a0+1)%n;b1=(b0+1)%n;c1=(c0+1)%n
            v=((T[a0,b0,c0]*(1-fx)+T[a1,b0,c0]*fx)*(1-fy)+(T[a0,b1,c0]*(1-fx)+T[a1,b1,c0]*fx)*fy)*(1-fz)+((T[a0,b0,c1]*(1-fx)+T[a1,b0,c1]*fx)*(1-fy)+(T[a0,b1,c1]*(1-fx)+T[a1,b1,c1]*fx)*fy)*fz
            s+=v*a;w+=a;a*=.5;F*=2.03
        o[i]=s/w
_T={}
def n3(P,f,seed=0,okt=3):
    if seed not in _T:_T[seed]=np.random.default_rng(seed).random((64,64,64)).astype('f4')
    P=np.asarray(P);q=np.ascontiguousarray(P.reshape(-1,3),'f4');o=np.empty(len(q),'f4');_n3(q,_T[seed],float(f),okt,o);return o.reshape(P.shape[:-1])
def egri(pts,n=14):
    """Denetim noktalarından geçen yumuşak eğri (Catmull-Rom)."""
    p=np.asarray(pts,float)
    if len(p)<3 or n is None:return p
    q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);t=np.linspace(0,len(p)-1,n);i=np.minimum(t.astype(int),len(p)-2);u=(t-i)[:,None];a,b,c,d=q[i],q[i+1],q[i+2],q[i+3];return .5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3)
AY=A(-1,1,1)
class Hacim:
    def __init__(s,lo,hi,h):s.o=A(*lo);s.h=h;s.n=np.ceil((A(*hi)-s.o)/h).astype(int)+1;s.D=np.full(s.n,.5,'f4');s.M=np.zeros(s.n,'u1')
    def ix(s,a,b):return np.clip(np.floor((a-s.o)/s.h).astype(int),0,s.n),np.clip(np.ceil((b-s.o)/s.h).astype(int)+1,0,s.n)
    def bak(s,P,g=False,M=False):
        q=(np.asarray(P).reshape(-1,3)-s.o)/s.h
        if M:i=np.clip(np.round(q).astype(int),0,s.n-1);return s.M[i[:,0],i[:,1],i[:,2]].reshape(np.shape(P)[:-1])
        f=lambda q:map_coordinates(s.D,q.T,order=1,mode='nearest')
        if not g:return f(q).reshape(np.shape(P)[:-1])
        e=.9;return nrm(np.stack([f(q+e*d)-f(q-e*d) for d in np.eye(3)],-1)).reshape(np.shape(P))
class Yontu:
    """Tarif: aynı parçalar gövde ve baş hacmine birlikte işlenir. b: kemik adı (ağırlık için)."""
    def __init__(s,lo,hi,h=.006,bas=None,hb=.003):
        s.H=[Hacim(lo,hi,h)];s.bas=bas
        if bas:s.H.append(Hacim(*bas,hb))
        s.aktif=None;s.ekb=[];s.K=[];s.ek=[];s.kemik=[];s.say=0
    def _hd(s):return s.H[:2 if s.bas else 1] if s.aktif is None else [s.H[s.aktif]]
    def ayri(s,lo,hi,h,butce):
        """Silah gibi ayrı yontulan parça; sonraki işlemler ona gider. bitir: y.aktif=None"""
        s.H.append(Hacim(lo,hi,h));s.aktif=len(s.H)-1;s.ekb.append(butce)
    def kem(s,ad,ust,p):s.kemik.append((ad,ust,A(*p)));return A(*p)
    def sym(s,ad,ust,p):
        for t,g in(('L',1),('R',-1)):s.kemik.append((ad+t,ust+t if ust.endswith('_') else ust,A(p[0]*g,*p[1:])))
        return A(*p)
    def cap(s,pts,r,k=.03,b=None,m=0,op=0,yas=None,ay=True,n=14,dep=.01,hedef=None):
        """Kalınlığı değişen boru/kas. yas=(yön,oran): o yönde ezilir. ay: aynalı."""
        pts=np.atleast_2d(np.asarray(pts,float));r=np.atleast_1d(np.asarray(r,float));P=egri(pts,n if len(pts)>2 else None);N=len(P);R=np.interp(np.linspace(0,1,N),np.linspace(0,1,len(r)),r) if len(r)>1 else np.full(N,r[0]);U=np.tile(nrm(A(*yas[0])),(N,1)) if yas else np.zeros((N,3));sc=np.interp(np.linspace(0,1,N),np.linspace(0,1,len(np.atleast_1d(yas[1]))),np.atleast_1d(yas[1])) if yas else np.ones(N)
        for g in((1,-1) if ay else (1,)):
            q=P*A(g,1,1);u=U*A(g,1,1);mg=(R.max()*max(1,sc.max())+k*(3. if op==2 else 1.5)+.02)
            for H in s._hd():
                a,c=H.ix(q.min(0)-mg,q.max(0)+mg)
                if (c>a).all():_sup(H.D,H.M,H.o,H.h,a,c,q,R,u,sc,float(k),op,m,float(dep))
            if op==0 and b:s.K.append((q,R*np.maximum(1,sc),(b+('L' if g>0 else 'R')) if b.endswith('_') else b))
        return P
    def oy(s,pts,r,k=.01,m=255,**q):return s.cap(pts,r,k,None,m,1,**q)
    def ciz(s,pts,w=.008,dep=.01,**q):return s.cap(pts,.0005,w,None,0,2,dep=dep,**q)
    def tas(s,c,R,b,k=.006,m=2,sd=0,yon=None,n=16,ay=True,siv=.18):
        """Kırık kaya/obsidyen parçası: rastgele düzlemlerin kesişimi."""
        g_=np.random.default_rng(sd);N=nrm(g_.normal(size=(n,3)));N=np.vstack([N,np.eye(3),-np.eye(3)]);R=np.broadcast_to(np.asarray(R,float),3);W=g_.uniform(1-siv*1.6,1,len(N));B=np.eye(3)
        if yon is not None:z=nrm(A(*yon));x=nrm(np.cross(z,[.13,.97,.21]));B=np.stack([x,np.cross(z,x),z])
        for g in((1,-1) if ay else (1,)):
            n_=N/R;l=np.linalg.norm(n_,axis=1);Nw=(n_/l[:,None])@B*A(g,1,1);w=W/l;cc=A(*c)*A(g,1,1);mg=R.max()*1.5+k+.02
            for H in s._hd():
                a,b_=H.ix(cc-mg,cc+mg)
                if (b_>a).all():_pol(H.D,H.M,H.o,H.h,a,b_,cc,Nw,w,float(k),m)
            s.K.append((cc[None],np.array([R.mean()*.8]),(b+('L' if g>0 else 'R')) if b.endswith('_') else b))
    def levha(s,o,u,v,poly,kal,b,bil=0.,k=.003,m=3,ay=True):
        """Düz kesilmiş metal/ahşap levha: poly u-v düzleminde çokgen, kal yarı kalınlık, bil ağız eğimi."""
        Q=np.asarray(poly,float);o=A(*o);u=nrm(A(*u));v=A(*v);v=nrm(v-u*(u@v));w=np.cross(u,v)
        for g in((1,-1) if ay else (1,)):
            S_=A(g,1,1);B=np.stack([u*S_,v*S_,w*S_]);c=o*S_;C=c+Q[:,:1]*B[0]+Q[:,1:]*B[1];mg=kal+k+.02
            for H in s._hd():
                a,e=H.ix(C.min(0)-mg,C.max(0)+mg)
                if (e>a).all():_lev(H.D,H.M,H.o,H.h,a,e,c,B,Q,float(kal),float(bil),float(k),m)
            bn=(b+('L' if g>0 else 'R')) if b.endswith('_') else b;s.K.append((np.vstack([C,C[:1]]),np.full(len(C)+1,kal),bn));s.K.append((C.mean(0)[None],np.array([kal]),bn))
    def boynuz(s,pts,r,b='Bas',m=1,k=.012,halka=9,der=.0035,ay=True,uc=.002,yas=None):
        """Halkalı boynuz; r kökteki kalınlık."""
        n=26;t=np.linspace(0,1,n);P=egri(pts,n);R=(r*(1-t**1.35)**.85+uc);s.cap(P,R,k,b,m,ay=ay,n=None if 0 else n,yas=yas)
        for q in np.linspace(.06,.72,halka):
            i=q*(n-1);a=int(i);c=P[a]+(P[a+1]-P[a])*(i-a);T=nrm(P[a+1]-P[a]);rr=np.interp(q,t,R);x=nrm(np.cross(T,[.2,.9,.3]));y=np.cross(T,x);w=np.linspace(0,6.2832,15);s.ciz(c+(np.cos(w)[:,None]*x+np.sin(w)[:,None]*y)*rr*.99,rr*.13,der,ay=ay,n=None)
    def on(s,x,h):
        """Önden bakınca (x,h) hizasında yüzeyin z'si."""
        H=s.H[1] if s.bas else s.H[0];i,j=int(round((x-H.o[0])/H.h)),int(round((h-H.o[1])/H.h));k=np.flatnonzero(H.D[i,j]<0);return H.o[2]+(k[-1] if len(k) else 0)*H.h
    def goz(s,x,h,r,cuk=1.5,ic=.6,yas=.7,b='Bas'):
        """Oyuk ve içindeki kor göz; yüzeye kendisi oturur."""
        z=s.on(x,h);s.oy([(x,h,z+r*.25)],[r*cuk],r*.25,6,yas=((.25,1,0),yas),n=None);s.cap([(x,h,z-r*ic)],[r*.86],.001,b,5,n=None);return z
    def gur(s,f,amp,seed=3,okt=3,fn=None):
        """Yüzeyi bozan düşük frekanslı gürültü."""
        for H in s._hd():
            I=np.argwhere(np.abs(H.D)<.05)
            if not len(I):continue
            P=H.o+I*H.h;v=(n3(P,f,seed,okt)-.5)*2*amp
            if fn is not None:v=v*fn(P)
            H.D[I[:,0],I[:,1],I[:,2]]-=v.astype('f4')
    def parca(s,V,F,b,m=7,cift=.0,W=None):
        """Zar, kumaş, zincir gibi ayrı örgü. cift>0: kalınlık verilir."""
        V=np.asarray(V,float);F=np.asarray(F,int)
        if cift:
            t=V[F];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);N=np.zeros_like(V);[np.add.at(N,F[:,i],fn) for i in range(3)];N=nrm(N);n=len(V);e={}
            for a,c in np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]):e[(a,c)]=1
            k=[(a,c) for a,c in e if (c,a) not in e];V2=np.vstack([V+N*cift/2,V-N*cift/2]);F2=[F,F[:,::-1]+n]+([np.array([(c,a,a+n) for a,c in k]),np.array([(c,a+n,c+n) for a,c in k])] if k else []);V,F=V2,np.vstack(F2)
            if W is not None and not callable(W):W=np.vstack([W,W])
        s.ek.append(dict(V=V,F=F,b=b,m=m,W=W))
def izgara(P,kapali=False):
    n,m=P.shape[:2];I=np.arange(n*m).reshape(n,m);J=np.roll(I,-1,1) if kapali else I[:,1:];K=I if kapali else I[:,:-1];a,b,c,d=K[:-1].ravel(),J[:-1].ravel(),J[1:].ravel(),K[1:].ravel();return P.reshape(-1,3),np.vstack([np.c_[a,b,c],np.c_[a,c,d]])
def boru(P,r,k=8):
    P=np.asarray(P,float);T=nrm(np.gradient(P,axis=0));x=nrm(np.cross(T,[.13,.21,.97]));y=np.cross(T,x);a=np.arange(k)*2*np.pi/k;r=np.broadcast_to(r,len(P));Q=P[:,None]+(np.cos(a)[None,:,None]*x[:,None]+np.sin(a)[None,:,None]*y[:,None])*r[:,None,None];V,F=izgara(Q,True);return V,F[:,::-1]
def halka_zincir(yol,r=.011,ic=.030,en=.020,adim=.046,tur=12,k=6):
    """Yol boyunca geçmeli zincir baklaları."""
    yol=egri(yol,200);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(yol,axis=0),axis=1))];n=max(2,int(L[-1]/adim));V=[];F=[];o=0;w=np.linspace(0,2*np.pi,tur,endpoint=False);up_=A(.1,.2,1.)
    for i in range(n):
        t=(i+.5)*adim;p=np.array([np.interp(t,L,yol[:,j]) for j in range(3)]);q=np.array([np.interp(t+.01,L,yol[:,j]) for j in range(3)]);T=nrm(q-p+1e-9);x=nrm(np.cross(T,up_));y=np.cross(T,x);b=x if i%2 else y;Q=p+np.cos(w)[:,None]*T*ic+np.sin(w)[:,None]*b*en;c=nrm(Q-p);nn=np.cross(T,b);a=np.arange(k)*2*np.pi/k;P=Q[:,None]+(np.cos(a)[None,:,None]*c[:,None]+np.sin(a)[None,:,None]*nn[None,None,:])*r;I=np.arange(tur*k).reshape(tur,k);J=np.roll(I,-1,0);K=np.roll(I,-1,1);Z=np.roll(J,-1,1);V.append(P.reshape(-1,3));F.append(np.vstack([np.c_[I.ravel(),J.ravel(),Z.ravel()],np.c_[I.ravel(),Z.ravel(),K.ravel()]])+o);o+=tur*k
    return np.vstack(V),np.vstack(F)
# ---------------------------------------------------------------- yüzey ve atlas
def yuzey(H,hedef,kes=None):
    from skimage.measure import marching_cubes
    import fast_simplification as fs
    D=gaussian_filter(H.D,.55);V,F,_,_=marching_cubes(D,0.);V=V*H.h+H.o;F=F[:,::-1]
    if kes is not None:k=kes(V);F=F[k[F].all(1)]
    # kopuk kırıntılar atılır
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    n,l=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(len(V),)*2),False);c=np.bincount(l[F[:,0]],minlength=n);F=F[c[l[F[:,0]]]>400];u,i=np.unique(F,return_inverse=True);V,F=V[u],i.reshape(-1,3)
    for hd in(hedef*6,hedef):
        if len(F)>hd*1.05:V,F=fs.simplify(V.astype('f4'),F.astype('i4'),target_count=int(hd),agg=3);V=np.asarray(V,float)
    t=V[F];g=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);c=t.mean(1)
    if (g*H.bak(c,g=True)).sum()<0:F=F[:,::-1]
    return V,np.asarray(F,int)
def normaller(V,F):
    t=V[F];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);N=np.zeros_like(V);[np.add.at(N,F[:,i],fn) for i in range(3)];return nrm(N)
@njit(cache=True)
def _ras(uv,S,I,B):
    for t in range(len(uv)):
        ax,ay,bx,by,cx,cy=uv[t,0,0],uv[t,0,1],uv[t,1,0],uv[t,1,1],uv[t,2,0],uv[t,2,1];d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
        if abs(d)<1e-9:continue
        for y in range(max(0,int(min(ay,by,cy)-1.5)),min(S-1,int(max(ay,by,cy)+1.5))+1):
            for x in range(max(0,int(min(ax,bx,cx)-1.5)),min(S-1,int(max(ax,bx,cx)+1.5))+1):
                px=x+.5;py=y+.5;v=((px-ax)*(cy-ay)-(cx-ax)*(py-ay))/d;w=((bx-ax)*(py-ay)-(px-ax)*(by-ay))/d;u=1-v-w;e=min(u,v,w)
                if e>-.0005 or(I[y,x]<0 and e>-.35):
                    if e<0:
                        if I[y,x]>=0:continue
                        u=max(u,0.);v=max(v,0.);w=max(w,0.);s=u+v+w;v/=s;w/=s
                    I[y,x]=t;B[y,x,0]=v;B[y,x,1]=w
def voronoi(P,tip,aday,seed=1,bukme=.25):
    """Yüzeye saçılmış hücreler: en yakın sınıra uzaklık, hücre kimliği."""
    c=aday[1];Pw=P+bukme*c*(np.stack([n3(P,1.6/c,seed+i,2) for i in(21,22,23)],-1)-.5);d,i=aday[0].query(Pw,k=3,workers=2);q=aday[0].data[i];a=(q[:,1]+q[:,0])/2;n=nrm(q[:,1]-q[:,0]);e1=np.abs(((Pw-a)*n).sum(1));a=(q[:,2]+q[:,0])/2;n=nrm(q[:,2]-q[:,0]);e2=np.abs(((Pw-a)*n).sum(1));return np.minimum(e1,e2),i[:,0]
def serp(V,F,ara,seed=0):
    """Yüzeye aralıklı tohum noktaları."""
    r=np.random.default_rng(seed);t=V[F];ar=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1);n=int(ar.sum()/2/(ara*ara)*5)+50;i=r.choice(len(F),n,p=ar/ar.sum());b=r.dirichlet((1,1,1),n);P=(t[i]*b[:,:,None]).sum(1);T=cKDTree(P);al=np.ones(n,bool)
    for j in range(n):
        if al[j]:k=T.query_ball_point(P[j],ara*.8);al[k]=False;al[j]=True
    return (cKDTree(P[al]),ara)
def uret(y,S,ad,cikti,tex=2048,butce=(22000,7000),olcek=1.,anim=None,onizle=None):
    """y: Yontu, S: görünüm sözlüğü (boya işlevi dâhil)."""
    import xatlas;parts=[];bm=y.bas
    for q,(H,bt) in enumerate(zip(y.H,(*butce[:2 if bm else 1],*y.ekb))):
        kes=None
        if bm and q<2:
            lo,hi=A(*bm[0]),A(*bm[1]);p=.012
            kes=(lambda V:~((V>lo+p*1.6)&(V<hi-p*1.6)).all(1)) if q==0 else (lambda V:((V>lo+p)&(V<hi-p)).all(1))
        V,F=yuzey(H,bt,kes);parts.append(dict(V=V,F=F,H=H,N=H.bak(V,g=True)));say(ad,'yüzey',len(F))
    for e in y.ek:parts.append(dict(V=e['V'],F=e['F'],H=None,N=normaller(e['V'],e['F']),b=e['b'],m=e['m'],W=e['W']))
    at=xatlas.Atlas()
    for p in parts:at.add_mesh(p['V'].astype('f4'),p['F'].astype('u4'),p['N'].astype('f4'))
    co=xatlas.ChartOptions();co.max_iterations=1;co.normal_deviation_weight=1.2;po=xatlas.PackOptions();po.resolution=tex;po.padding=4;po.bilinear=True;po.bruteForce=False;at.generate(co,po);sz=max(at.width,at.height)
    G_=[]
    for k,p in enumerate(parts):
        vm,ix,uv=at.get_mesh(k);p.update(vm=vm,F2=ix.astype(int),uv=uv*[at.width/sz,at.height/sz]);G_.append(len(vm))
    say(ad,'atlas',at.atlas_count,at.width,at.height,at.chart_count)
    V=np.vstack([p['V'][p['vm']] for p in parts]);N=np.vstack([p['N'][p['vm']] for p in parts]);UV=np.vstack([p['uv'] for p in parts]);o=np.cumsum([0]+G_);F=np.vstack([p['F2']+a for p,a in zip(parts,o)]);pid=np.concatenate([np.full(len(p['F2']),k) for k,p in enumerate(parts)])
    I=np.full((tex,tex),-1,'i4');B=np.zeros((tex,tex,2),'f4');_ras((UV[F]*tex).astype('f8'),tex,I,B);Y,X=np.nonzero(I>=0);t=I[Y,X];b=B[Y,X];w=np.c_[1-b.sum(1),b][:,:,None];P=(V[F[t]]*w).sum(1);Nl=nrm((N[F[t]]*w).sum(1));tv=V[F];tu=UV[F];d1=tv[:,1]-tv[:,0];d2=tv[:,2]-tv[:,0];u1=tu[:,1]-tu[:,0];u2=tu[:,2]-tu[:,0];dt=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1];dt=np.where(np.abs(dt)<1e-14,1e-14,dt);Ta=nrm((d1*u2[:,1:]-d2*u1[:,1:])/dt[:,None]);Bi=nrm(-(d2*u1[:,:1]-d1*u2[:,:1])/dt[:,None])
    pt=pid[t];Np=Nl.copy();mt=np.zeros(len(P),int);ao=np.ones(len(P),'f4');kn=np.zeros(len(P),'f4')
    for k,p in enumerate(parts):
        q=pt==k
        if not q.any():continue
        if p['H'] is None:mt[q]=p['m'];continue
        H=p['H'];x=P[q]
        for _ in range(3):x=x-H.bak(x,g=True)*H.bak(x)[:,None]
        P[q]=x;n=H.bak(x,g=True);Np[q]=n;mt[q]=H.bak(x-n*H.h*.8,M=True)
    # kapanma: hacimde yüzeyden dışa adımlar
    n=Np;s_=0;wt=0;kh=np.zeros(len(P),int)
    for k,p in enumerate(parts):
        if k>=(2 if bm else 1) and p['H'] is not None:kh[pt==k]=k
    for d,c in((.012,.5),(.03,.8),(.07,1.),(.15,.9),(.28,.6)):
        v=y.H[0].bak(P+n*d)
        for k in np.unique(kh):
            if k:q=kh==k;v[q]=y.H[k].bak(P[q]+n[q]*d)
        s_=s_+c*np.clip((d-v)/d,0,1);wt+=c
    ao=(1-np.clip(s_/wt*1.25,0,1)).astype('f4')
    for k,p in enumerate(parts):
        q=(pt==k)
        if p['H'] is not None and q.any():e=p['H'].h*2.2;kn[q]=(p['H'].bak(P[q]+Np[q]*e)+p['H'].bak(P[q]-Np[q]*e))/e
    say(ad,'pişirme',len(P));C=dict(P=P,N=Np,m=mt,ao=ao,kn=kn,V=V,F=F,pt=pt);col,ro,me,em,hf=S['boya'](C)
    # ayrıntı normali: yükseklik işlevinin yüzey boyunca eğimi
    tx=nrm(np.cross(Np,np.where(np.abs(Np[:,1:2])>.9,[[1.,0,0]],[[0,1.,0]])));ty=np.cross(Np,tx);e=.0011;h0=hf(P);gx=(hf(P+tx*e)-h0)/e;gy=(hf(P+ty*e)-h0)/e;Nd=nrm(Np-tx*np.clip(gx,-1.6,1.6)[:,None]-ty*np.clip(gy,-1.6,1.6)[:,None]);tt,bb=Ta[t],Bi[t];nt=nrm(np.stack([(Nd*tt).sum(1),(Nd*bb).sum(1),np.maximum((Nd*Nl).sum(1),.15)],-1));say(ad,'normal')
    def res(v,bos,c=3):
        a=np.zeros((tex,tex,c),'f4');a[:]=bos;a[Y,X]=v if c>1 else v[:,None]
        d=(I<0).astype('u1')
        if d.any():_,lb=cv2.distanceTransformWithLabels(d,cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL);z=np.zeros(lb.max()+1,'i8');z[lb[Y,X]]=np.arange(len(Y));dm=cv2.distanceTransform(d,cv2.DIST_L2,3);f=(d>0)&(dm<14);a[f]=a[Y[z[lb[f]]],X[z[lb[f]]]]
        return a
    alb=res(np.clip(col*(.50+.50*ao[:,None]**.9),0,1),(.1,.08,.07));nor=res(nt*.5+.5,(.5,.5,1));orm=res(np.stack([ao,np.clip(ro,.06,1),np.clip(me,0,1)],-1),(1,.7,0));emi=res(np.clip(em,0,1),(0,0,0))
    # ağırlıklar
    Vb=np.vstack([p['V'] for p in parts]);kad=[k[0] for k in y.kemik];W=np.zeros((len(Vb),len(kad)));o2=np.cumsum([0]+[len(p['V']) for p in parts]);nh=sum(p['H'] is not None for p in parts)
    def agirlik(Q,sg=.020):
        D=np.full((len(Q),len(kad)),9.)
        for q,r,bn in y.K:
            j=kad.index(bn);d=np.full(len(Q),9.)
            for a in range(max(1,len(q)-1)):c=min(a+1,len(q)-1);L=q[c]-q[a];l=L@L;u=np.clip(((Q-q[a])@L)/l,0,1) if l>1e-12 else np.zeros(len(Q));d=np.minimum(d,np.linalg.norm(Q-q[a]-u[:,None]*L,axis=1)-(r[a]+(r[c]-r[a])*u)*.9)
            D[:,j]=np.minimum(D[:,j],d)
        return np.exp(-np.maximum(D-D.min(1,keepdims=True),0)/sg)
    for k,p in enumerate(parts):
        q=slice(o2[k],o2[k+1])
        if p['H'] is not None:
            w_=agirlik(p['V']);w_/=w_.sum(1,keepdims=True);f=p['F'];import scipy.sparse as sp;n=len(p['V']);e_=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]];M_=sp.coo_matrix((np.ones(len(e_)*2),(np.r_[e_[:,0],e_[:,1]],np.r_[e_[:,1],e_[:,0]])),(n,n)).tocsr();M_=sp.diags(1/np.maximum(np.asarray(M_.sum(1)).ravel(),1))@M_
            for _ in range(S.get('yum',3)):w_=.5*w_+.5*(M_@w_)
            W[q]=w_
        elif p['W'] is not None:W[q]=p['W'](p['V'],kad) if callable(p['W']) else p['W']
        elif p['b']=='oto':W[q]=agirlik(p['V'])
        else:W[q.start:q.stop,kad.index(p['b'])]=1
    vmap=np.concatenate([p['vm'].astype(int)+a for p,a in zip(parts,o2)]);W=W[vmap];k4=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,k4,1);w4[w4<.02]=0;w4/=w4.sum(1,keepdims=True);b8=np.round(w4*255).astype(int);b8[:,0]+=255-b8.sum(1);k4=np.where(b8==0,0,k4)
    glb_yaz(ad,cikti,V*olcek,N,UV,F,k4,b8,[(a,u,p*olcek) for a,u,p in y.kemik],(alb,nor,orm,emi),tex,anim,olcek);say(ad,'bitti',len(F))
    if onizle:np.savez_compressed(onizle,V=V,F=F,N=N,UV=UV)
    return V,F
def web(a,q,s=None):
    a=(np.clip(a,0,1)*255+.5).astype('u1');a=cv2.resize(a,(s,s),interpolation=cv2.INTER_AREA) if s and s!=a.shape[0] else a;return cv2.imencode('.webp',cv2.cvtColor(a,cv2.COLOR_RGB2BGR),[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()
def glb_yaz(ad,cikti,V,N,UV,F,J,Wg,kemik,tx,tex,anim=None,olc=1.,uzak=()):
    buf=bytearray();vi=[];ac_=[]
    def view(b,t=None):
        while len(buf)%4:buf.append(0)
        vi.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(b),**({'target':t} if t else {})});buf.extend(b);return len(vi)-1
    def ac(a,ct,ty,t=None,**k):ac_.append({'bufferView':view(np.ascontiguousarray(a).tobytes(),t),'componentType':ct,'count':len(a),'type':ty,**k});return len(ac_)-1
    def ag(V,N,UV,F,J,Wg):
        P=V.astype('<f4');at={'POSITION':ac(P,5126,'VEC3',34962,min=P.min(0).tolist(),max=P.max(0).tolist()),'NORMAL':ac(nrm(N).astype('<f4'),5126,'VEC3',34962),'TEXCOORD_0':ac(UV.astype('<f4'),5126,'VEC2',34962),'JOINTS_0':ac(J.astype('u1'),5121,'VEC4',34962),'WEIGHTS_0':ac(Wg.astype('u1'),5121,'VEC4',34962,normalized=True)};return at,ac(F.ravel().astype('<u2' if len(P)<65536 else '<u4'),5123 if len(P)<65536 else 5125,'SCALAR',34963)
    at,ix=ag(V,N,UV,F,J,Wg);uz=[[*a.values(),i] for a,i in(ag(*q) for q in uzak)]
    ads=[k[0] for k in kemik];ib=np.tile(np.eye(4,dtype='<f4'),(len(kemik),1,1))
    for i,k in enumerate(kemik):ib[i,3,:3]=-k[2]
    ibm=ac(ib.reshape(-1,16),5126,'MAT4');nodes=[]
    for a,u,p in kemik:nodes.append({'name':a,'translation':(p-(kemik[ads.index(u)][2] if u else 0)).tolist()})
    for i,(a,u,p) in enumerate(kemik):
        if u:nodes[ads.index(u)].setdefault('children',[]).append(i)
    nodes.append({'name':'govde','mesh':0,'skin':0});al,no,orm,em=tx;im=[web(al,82),web(no,82,min(tex,2048)),web(orm,78,tex//2)];ek=em.max()>.02
    if ek:im.append(web(em,80,tex//2))
    an=[];anim=dict(anim or {});ekb=anim.pop('_ek',{});boy=float(V[:,1].max())
    for nm,(ts,rot,poz) in anim.items():
        ta=ac(ts.astype('<f4'),5126,'SCALAR',min=[float(ts[0])],max=[float(ts[-1])]);ch=[];sm=[]
        for b,q in rot.items():
            if np.abs(q-q[0]).max()<1e-5 and abs(q[0,3]-1)<1e-5:continue
            sm.append({'input':ta,'output':ac((q*32767).round().astype('<i2'),5122,'VEC4',normalized=True),'interpolation':'LINEAR'});ch.append({'sampler':len(sm)-1,'target':{'node':ads.index(b),'path':'rotation'}})
        for b,q in poz.items():sm.append({'input':ta,'output':ac((q*olc).astype('<f4'),5126,'VEC3'),'interpolation':'LINEAR'});ch.append({'sampler':len(sm)-1,'target':{'node':ads.index(b),'path':'translation'}})
        an.append({'name':nm,'channels':ch,'samplers':sm})
    g={'asset':{'version':'2.0','generator':'Kor Diyar yont.py'},'scene':0,'scenes':[{'nodes':[0,len(kemik)],'extras':{'kule':{**ekb,**({'uzak':uz} if uz else {}),'boy':round(boy,3),'en':round(float(np.abs(V[:,0]).max()),3)}}}],'nodes':nodes,'meshes':[{'primitives':[{'attributes':at,'indices':ix,'material':0}]}],'skins':[{'joints':list(range(len(kemik))),'inverseBindMatrices':ibm,'skeleton':0}],
      'materials':[{'name':ad,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicRoughnessTexture':{'index':2},'metallicFactor':1,'roughnessFactor':1},'normalTexture':{'index':1},'occlusionTexture':{'index':2},**({'emissiveTexture':{'index':3},'emissiveFactor':[1,1,1]} if ek else {})}],'textures':[{'extensions':{'EXT_texture_webp':{'source':i}}} for i in range(len(im))],'images':[{'bufferView':view(b),'mimeType':'image/webp'} for b in im],'extensionsUsed':['EXT_texture_webp'],'extensionsRequired':['EXT_texture_webp'],'accessors':ac_,'bufferViews':vi,**({'animations':an} if an else {})}
    while len(buf)%4:buf.append(0)
    g['buffers']=[{'byteLength':len(buf)}];js=json.dumps(g,separators=(',',':')).encode();js+=b' '*(-len(js)%4);os.makedirs(os.path.dirname(cikti),exist_ok=True);open(cikti,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(buf))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(buf),b'BIN\0')+bytes(buf));print('GLB',ad,len(V),'köşe',len(F),'üçgen',len(kemik),'kemik',(len(buf))//1024,'KB',flush=True)
