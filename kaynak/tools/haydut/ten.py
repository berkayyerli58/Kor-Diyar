"""Cilt: rest konum haritası üzerinden boyanır (renk, pürüz, yükseklik)."""
import numpy as np,cv2,ctypes
from insan import *
L=ctypes.CDLL('/tmp/hyd/ras.so').ras
def ras(uv,at,S):
    uv=np.ascontiguousarray(uv,'f4');at=np.ascontiguousarray(at,'f4');k=at.shape[-1];o=np.zeros((S,S,k),'f4');m=np.zeros((S,S),'u1');p=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t));L(p(uv,ctypes.c_float),p(at,ctypes.c_float),len(uv),k,S,p(o,ctypes.c_float),p(m,ctypes.c_ubyte));return o,m
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));G=lambda x,s:np.exp(-(x/s)**2)
mix=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],'f4')
LN=ctypes.CDLL('/tmp/hyd/n3.so').n3
def n3(P,f,seed=0,okt=3):
    P=np.ascontiguousarray(P,'f4');T=np.ascontiguousarray(np.random.default_rng(seed).random((32,32,32)),'f4');o=np.zeros(P.shape[:-1],'f4');p=lambda a:a.ctypes.data_as(ctypes.POINTER(ctypes.c_float));LN(p(P),ctypes.c_long(o.size),p(T),ctypes.c_float(f),okt,p(o));return o
def harita(M,S,P=None):
    tri=[];uv=[]
    for f,ft,g in zip(M['F'],M['FT'],M['G']):
        if g!='body': continue
        for a,b,c in ((0,1,2),(0,2,3)): tri.append((f[a],f[b],f[c]));uv.append((ft[a],ft[b],ft[c]))
    tri=np.array(tri);uv=np.array(uv);return ras(M['T'][uv].reshape(-1,6),(M['V0'] if P is None else P)[tri],S)
def mask(n,S): return cv2.resize(cv2.imread(MP+'textures/mpfb_'+n+'.jpg',0),(S,S),interpolation=cv2.INTER_LINEAR).astype('f4')/255
def komsu(M):
    import scipy.sparse as sp
    e=set();n=len(M['V'])
    for f in M['F']:
        for a,b in zip(f,f[1:]+f[:1]): e.add((min(a,b),max(a,b)))
    e=np.array(list(e));A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();d=np.asarray(A.sum(1)).ravel();return sp.diags(1/np.maximum(d,1))@A
def normal(V,F):
    F=np.array([f if len(f)==4 else f+[f[-1]] for f in F]);n=np.cross(V[F[:,2]]-V[F[:,0]],V[F[:,3]]-V[F[:,1]]);N=np.zeros_like(V);[np.add.at(N,F[:,i],n) for i in range(4)];return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def keskin(M,k=1.,it=10):
    """Kas hatlarını belirginleştirir; yüz, el ve ayak korunur. Çukurluk değeri de döner."""
    A=komsu(M);S=M['V'].copy()
    for _ in range(it): S=A@S
    V0=M['V0'];w=(1-ss(5.3,5.9,V0[:,1])*(np.abs(V0[:,0])<1.6))*(1-ss(3.6,4.1,np.abs(V0[:,0])))*ss(-7.0,-6.2,V0[:,1]);body=np.zeros(len(V0),bool);body[np.unique(np.concatenate([f for f,g in zip(M['F'],M['G']) if g=='body']))]=1;N=normal(M['V'],[f for f,g in zip(M['F'],M['G']) if g=='body']);d=((M['V']-S)*N).sum(1);M['V']=M['V']+N*(d*k*w*body)[:,None]
    S2=M['V'].copy()
    for _ in range(4): S2=A@S2
    M['cav']=((M['V']-S2)*N).sum(1);return M
def sac_cizgi(x,z):
    """Saç çizgisinin yüksekliği: önden enseye."""
    t=np.degrees(np.arctan2(np.abs(x),np.asarray(z)-.25));return np.interp(t,[0,25,45,62,80,96,112,135,180],[8.02,8.03,7.97,7.62,7.55,7.50,6.95,6.55,6.40])
def ten_boya(M,S,c='a86f4a',kizar=1.,kir=.4,kirli=.6,kas_kil=1.,sac='14100e',dov=None,iz=False,yag=.0,sakal=1.,gogus_kil=.4):
    P,m=harita(M,S);C,_=harita(M,S,np.repeat(M['cav'][:,None],3,1));cv=C[...,0];x,y,z=P[...,0],P[...,1],P[...,2];a=np.abs(x);b=hx(c)
    n1,n2,n4=n3(P,.9,1),n3(P,4.,2),n3(P,16.,3);por=n3(P,60.,4,2);r=np.random.default_rng(5);bas=ss(5.7,6.1,y)*(a<1.6)
    col=b[None,None]*(.80+.26*n1+.16*(n2-.5)+.10*(n4-.5)+.10*(por-.5))[...,None]
    kz=np.zeros((S,S),'f4')
    def nk(cx,cy,cz,r): return np.exp(-((a-cx)**2+(y-cy)**2+(z-cz)**2)/r**2)
    kz+=nk(.0,7.02,1.75,.26)*.9+nk(.52,6.98,1.25,.34)*.6+nk(.95,7.15,.1,.35)*.6+nk(4.85,1.6,2.6,.6)*.5+nk(3.15,3.4,-.2,.35)*.4+nk(1.6,-3.6,.6,.5)*.3
    col=mix(col,col*np.array([1.06,.80,.74],'f4'),np.clip(kz,0,1)*.62*kizar)
    col=mix(col,col*np.array([.62,.55,.60],'f4'),(nk(.31,7.20,1.35,.24)*.75+nk(.31,7.42,1.35,.20)*.55)) # göz çevresi
    lp=mask('lips',S);col=mix(col,(hx('6e3a30') if kizar>=0 else hx(c)*.55)*(.8+.4*n2)[...,None],lp*.72);col=mix(col,hx('5a2f22'),mask('aureolae',S)*.75);col=mix(col,hx('c79a80'),np.maximum(mask('fingernails',S),mask('toenails',S))*.5)
    cvn=np.clip(cv/.035,-1,1);col=col*(1+.30*np.minimum(cvn,0)+.10*np.maximum(cvn,0))[...,None]
    # kaş, sakal gölgesi, saç dibi
    tel=r.random((S,S),'f4');tel=cv2.GaussianBlur(tel,(0,0),1.1);tel=(tel-tel.mean())/tel.std()
    ky=7.425+.075*np.clip((a-.10)/.40,0,1)-.075*ss(.42,.62,a);ks=G(y-ky,.036*(1.15-.5*ss(.35,.62,a)))*ss(.07,.13,a)*ss(.66,.50,a)*(z>.8)*(y>7)*(y<8);col=mix(col,hx(sac),np.clip(ks*(1.0+.35*tel)*kas_kil*1.15,0,.94))
    sb=bas*ss(7.02,6.86,y-.20*ss(.45,.95,a))*ss(-.15,.15,z)*(1-lp)*ss(5.95,6.25,y+.15*(z>.9));by=G(y-6.98,.07)*(a<.36)*(z>1.2);sb=np.clip(np.maximum(sb,by)*(1-.8*G(a-.0,.05)*(y>6.9)),0,1);col=mix(col,hx(sac)*1.25,np.clip(sb*(.46+.13*tel)*kirli*sakal,0,.8))
    sd=bas*ss(-.05,.09,y-sac_cizgi(x,z)+.05*(n4-.5));sd=sd*(1-mask('ears',S));col=mix(col,hx(sac),np.clip(sd*(.78+.15*tel),0,.93))
    if gogus_kil: gk=(G(a,.45)*ss(3.0,3.6,y)*ss(5.2,4.6,y)*(z>.8)+G(a,.10)*ss(3.4,2.6,y)*ss(.9,1.3,y)*(z>.6));col=mix(col,hx(sac),np.clip(gk*(tel>.9)*gogus_kil,0,.6))
    # damar
    kol=ss(2.4,3.0,a)*(y<4.6)*(y>1.);dm=np.abs(n3(P*np.array([1.,.55,1.]),1.7,9,2)-.5);dv=ss(.020,.004,dm)*kol;col=mix(col,col*np.array([.86,.95,.98],'f4'),dv*.5)
    be=ss(.80,.86,n3(P,7.,12,1))*ss(.5,.8,n1);col=mix(col,col*.62,be*.35) # ben ve leke
    H=por*.35+n4*.35+dv*1.2
    if dov is not None: d=dov(P)*(.80+.25*n2);col=mix(col,hx('1a2226'),np.clip(d,0,.86))
    if iz:
        for (x0,y0,x1,y1,z0,w) in ((-.62,7.62,-.38,6.72,.6,.018),(-.7,3.9,.9,2.9,.4,.022),(1.0,4.3,1.6,3.7,.4,.018)):
            t=np.clip(((x-x0)*(x1-x0)+(y-y0)*(y1-y0))/((x1-x0)**2+(y1-y0)**2),0,1);d=np.hypot(x-x0-(x1-x0)*t,y-y0-(y1-y0)*t)+.012*(n4-.5);q=ss(w,w*.4,d)*(z>z0)*m.astype(bool);col=mix(col,hx('b98270'),q*.6);H=H-q*2+G(d-w,.008)*(z>z0)*1.2
    kr=ss(.50,.80,n3(P,1.3,21)+.10*(n4-.5))*(1-.75*ss(5.0,6.0,y));col=mix(col,hx('2b1e15'),np.clip(kr*kir,0,.75));el=ss(4.0,4.6,a)*(y<2.6);col=mix(col,hx('2b1e15'),el*kir*.35*(n4>.45))
    R=.50+.10*(por-.5)+.10*(n2-.5)-.10*nk(0,7.1,1.6,.7)+.18*kr*kir-.08*yag-.12*lp;return np.clip(col,0,1),np.clip(R,.25,.9),H,m
def d_kabile(P):
    """Omuz ve göğüs dövmesi: kıvrılan sivri alevler (özgün)."""
    x,y,z=P[...,0],P[...,1],P[...,2];a=np.abs(x);o=np.zeros_like(x)
    u=np.arctan2(z-.05,a-1.7+.0*y)*1.0;t=(np.hypot(a-1.70,y-5.0)) # omuz başı koordinatı
    s=(2.62-a)*.75+(y-4.4)*.66;kk=(a-2.2)*.66+(y-4.35)*.75;f=(z>-.55)
    for i,(s0,r0,l,yon) in enumerate(((.10,.62,2.7,1),(.02,.44,2.3,-1),(.30,.80,2.0,1),(-.32,.30,1.8,1),(-.45,.55,1.5,-1))):
        cx,cy=s0,.10*i-.2;dx,dy=(z-.15-cx*.6)*.9,(y-4.35-cy)+(a-2.45)*.35;th=np.arctan2(dy*yon,dx);r=np.hypot(dx,dy);q=((th+np.pi)/(2*np.pi));w=.085*np.sin(np.pi*np.clip(q,0,1))**.8;o=np.maximum(o,ss(w,w*.72,np.abs(r-r0*(.55+.55*q)))*(q>.06)*(q<.96))
    return o*ss(1.75,2.0,a)*ss(3.25,3.05,a)*(y>3.2)
