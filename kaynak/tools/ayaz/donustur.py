"""Ayaz hayvanları, ikinci kuşak: Berkay'ın kendi Meshy gövdeleri taban alınır. Gövde oranı yeniden biçimlenir, post
3B konuma göre yeniden boyanır (kıl ayrıntısı korunur), üstüne uzun kıl, buz, diş, boynuz eklenir. python3 donustur.py ÇIKTI [ad...]"""
import sys,io,json,struct,ctypes,numpy as np,cv2
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as gf
sys.argv,_a=['x'],sys.argv
import hayvan as hv
from hayvan import A,un,ss,hx,M,boru,kure,kurk
sys.argv=_a
KOK='/home/claude/kor-diyar/oyun/assets/meshy/'
RL=ctypes.CDLL('/tmp/hyd/ras.so').ras
def ras(uv,at,S):
    uv=np.ascontiguousarray(uv,'f4');at=np.ascontiguousarray(at,'f4');k=at.shape[-1];o=np.zeros((S,S,k),'f4');m=np.zeros((S,S),'u1');p=lambda a,t:a.ctypes.data_as(ctypes.POINTER(t));RL(p(uv,ctypes.c_float),p(at,ctypes.c_float),len(uv),k,S,p(o,ctypes.c_float),p(m,ctypes.c_ubyte));return o,m>0
def gr(P,f,s=0):
    x,y,z=P[...,0]*f,P[...,1]*f,P[...,2]*f;return np.sin(x*12.9+y*7.1+z*9.7+s)*.5+np.sin(-x*6.3+y*11.8+z*8.1+s*2)*.3+np.sin(x*21.1-y*19.2+z*24.3+s*3)*.2
mx=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]
sr=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],'f4')/255
class T:
    """Taban gövde: boy=1, +z'ye bakar"""
    def __init__(s,ad,S=None):
        b=open(KOK+ad+'.glb','rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);B=b[28+l:];p=j['meshes'][0]['primitives'][0]
        def ac(i):
            a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];ty={5126:'f4',5123:'u2',5125:'u4'}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0)
            if st and st!=n*int(ty[1]): return np.stack([np.frombuffer(B,ty,n,o+q*st) for q in range(a['count'])]).astype('f8')
            return np.frombuffer(B,ty,a['count']*n,o).reshape(-1,n).astype('f8')
        def tx(i):
            t=j['textures'][i];src=t.get('source',t.get('extensions',{}).get('EXT_texture_webp',{}).get('source'));v=j['bufferViews'][j['images'][src]['bufferView']];return np.array(Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB'),'f4')/255
        P=ac(p['attributes']['POSITION']);N=ac(p['attributes']['NORMAL']);nd=j['nodes'][0]
        if 'matrix' in nd: mt=np.array(nd['matrix']).reshape(4,4).T;P=P@mt[:3,:3].T+mt[:3,3];N=un(N@np.linalg.inv(mt[:3,:3]))
        lo,hi=P.min(0),P.max(0);h=hi[1]-lo[1];s.V=(P-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])/h;s.N=N;s.U=ac(p['attributes']['TEXCOORD_0']);s.F=ac(p['indices']).reshape(-1,3).astype(int);m=j['materials'][0];s.C=tx(m['pbrMetallicRoughness']['baseColorTexture']['index']);s.S=S or s.C.shape[0]
        if s.C.shape[0]!=s.S: s.C=cv2.resize(s.C,(s.S,s.S),interpolation=cv2.INTER_AREA if s.S<s.C.shape[0] else cv2.INTER_CUBIC)
        s.Nm=cv2.resize(tx(m['normalTexture']['index']),(s.S,s.S),interpolation=cv2.INTER_CUBIC) if m.get('normalTexture') else None
        U_=s.U%1.;U_[:,1]=1-U_[:,1];s.Pm,s.m=ras(U_[s.F].reshape(-1,6),s.V[s.F],s.S);s.Mm,_=ras(U_[s.F].reshape(-1,6),s.N[s.F],s.S);s.lum=s.C@np.array([.3,.59,.11],'f4');s.V0=s.V.copy();s.m0=s.m;s.kap={}
    def bicim(s,fn): s.V=fn(s.V.copy());s.normal()
    def __bool__(s): return True
    def normal(s):
        k=np.round(s.V0*20000).astype(int);_,ix=np.unique(k,axis=0,return_inverse=True);ix=ix.ravel();t=s.V[s.F];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);Q=np.zeros((ix.max()+1,3))
        for c in range(3): np.add.at(Q,ix[s.F[:,c]],fn)
        n=un(Q[ix]);n[(n*s.N).sum(1)<0]*=1;s.N=n
    def kes(s,fn): # üçgen at
        s.F=s.F[~fn(s.V[s.F].mean(1))]
    def boya(s,fn,ayr=1.,koru=None):
        """fn(P,N,L,D)->renk; L: normalleştirilmiş parlaklık 0..1, D: kıl ayrıntısı (1 çevresi)"""
        a=s.lum[s.m0];p5,p95=np.percentile(a,3),np.percentile(a,97);L=np.clip((s.lum-p5)/(p95-p5),0,1);bl=gf(np.where(s.m0,s.lum,a.mean()),s.S/64);D=np.clip(s.lum/np.maximum(bl,.02),.35,2.2)**ayr;C=fn(s.Pm,s.Mm,L,D)
        if koru is not None: C=mx(C,s.C,koru(s.Pm,s.C))
        s.C=np.clip(C,0,1).astype('f4')
    def yay(s,X): # ada kenarı taşırma
        m=s.m0.astype('u1');o=X.copy()
        for _ in range(5):
            k=np.ones((3,3),'f4');w=cv2.filter2D(m.astype('f4'),-1,k);q=cv2.filter2D(o*m[...,None].astype('f4'),-1,k)/np.maximum(w,1)[...,None];y=(m==0)&(w>0);o[y]=q[y];m=((m>0)|y).astype('u1')
        return o
    def yuzey(s,P,it=1): s._k=getattr(s,'_k',None) or cKDTree(s.V);return s.V[s._k.query(np.atleast_2d(P))[1]]
    def nor(s,p): return s.N[s._k.query(np.atleast_2d(p))[1]]
    def renk(s,P,N):
        k=getattr(s,'_c',None)
        if k is None: X=gf(s.yay(s.C),(3,3,0));u=np.clip((s.U%1.)*s.S,0,s.S-1).astype(int);s._c=k=X[u[:,1],u[:,0]]**2.2;s._k=getattr(s,'_k',None) or cKDTree(s.V)
        d,i=s._k.query(P,k=3);return k[i].mean(1)
ST=512
def tutam(H,seed=7):
    """Dört tutam şeridi: ince, dalgalı, uca doğru seyrelen teller"""
    K4=[];r=np.random.default_rng(seed)
    for k in range(4):
        w,h=512,2048;K=np.zeros((h,w),np.uint8);Q=np.zeros((h,w),np.uint8);n=[105,80,56,36][k]
        for i in range(n):
            x0=w/2+np.clip(r.normal(0,w*.17),-w*.36,w*.36);yan=(x0-w/2)*r.uniform(.1,.55)+r.normal(0,16);L=r.uniform(.45,.99)*(1-.5*abs(x0-w/2)/(w*.5));t=np.linspace(0,1,34);dl=r.uniform(4,13)*np.sin(t*r.uniform(4,8)+r.uniform(0,6))*t;x=x0+yan*t**1.7+dl;y=6+t*L*(h-26);wd=r.uniform(4.5,8.5)*(1-t**1.5)+1.2;b=r.uniform(165,255)
            for a in range(33): q=(int(x[a]*8),int(y[a]*8)),(int(x[a+1]*8),int(y[a+1]*8));cv2.line(K,*q,255,max(1,int(round(wd[a]))),cv2.LINE_AA,3);cv2.line(Q,*q,int(b*(.62+.38*t[a]**.7)),max(1,int(round(wd[a]))),cv2.LINE_AA,3)
        K=cv2.resize(K,(ST//4,H),interpolation=cv2.INTER_AREA);Q=cv2.resize(Q,(ST//4,H),interpolation=cv2.INTER_AREA);al=np.maximum(K/255.,.08);K4.append((np.clip(Q/al,0,255)/255.,K/255.))
    return K4
def yaz(ad,t,m,olc,puruz=.86,S=None,kuvvet=1.):
    """Gövde + ekler tek örgü; renk, normal ve pürüz dokuları yan şeritle genişletilir."""
    S=t.S;W=S+ST;Hs=S-24;col=np.ones((S,W,4),'f4');col[:,:S,:3]=t.yay(t.C)
    for k,(c,a) in enumerate(tutam(Hs)): x=S+k*ST//4;col[:Hs,x:x+ST//4,:3]=c[...,None];col[:Hs,x:x+ST//4,3]=a
    nm=t.Nm
    if nm is None or kuvvet>1:
        q=gf(np.where(t.m0,t.lum,t.lum[t.m0].mean()),.8);q=q-gf(q,S/70);gx=cv2.Sobel(q,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(q,cv2.CV_32F,0,1,ksize=3);e=np.stack([-gx*2.6*kuvvet,gy*2.6*kuvvet,np.ones_like(gx)],-1);e/=np.linalg.norm(e,axis=-1,keepdims=True);nm=e*.5+.5 if nm is None else np.clip(nm+(e-[0,0,1])*.5*[1,1,0],0,1)
    N2=np.full((S,W,3),.5,'f4');N2[...,2]=1;N2[:,:S]=np.where(t.m0[...,None],nm,[.5,.5,1.]);U=np.concatenate(m.U) if m.U else np.zeros((0,2));kart=U[:,0]>=.499;U2=np.stack([np.where(kart,(S+(U[:,0]-.5)*2*ST)/W,(S+4)/W),np.where(kart,U[:,1]*2*Hs/S,(S-10)/S)],1)
    P=np.concatenate([t.V,*m.P]);N=np.concatenate([t.N,*m.Nn]);c=np.concatenate([np.ones((len(t.V),3)),*m.Cc]);uv=np.concatenate([np.stack([(t.U[:,0]%1.0)*S/W,t.U[:,1]%1.0],1),U2]);I=np.concatenate([t.F,*[i+len(t.V) for i in m.I]])
    u,ix=np.unique(I,return_inverse=True);P,N,c,uv=P[u],N[u],c[u],uv[u];I=ix.reshape(-1,3);P[:,1]-=P[:,1].min();H=P[:,1].max();zm=(P[:,2].max()+P[:,2].min())/2;buf=bytearray();vw=[];ac=[]
    def ek(d,tg=None,st=0):
        while len(buf)%4: buf.append(0)
        vw.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(d),**({'target':tg} if tg else {}),**({'byteStride':st} if st else {})));buf.extend(d);return len(vw)-1
    def a(x,ct,ty,tg=34962,mm=0,nr=0,st=0): d=dict(bufferView=ek(np.ascontiguousarray(x).tobytes(),tg,st),componentType=ct,count=len(x),type=ty);mm and d.update(min=x.min(0).tolist(),max=x.max(0).tolist());nr and d.update(normalized=True);ac.append(d);return len(ac)-1
    at=dict(POSITION=a(P.astype('f4'),5126,'VEC3',mm=1),NORMAL=a(np.c_[np.round(un(N)*127),np.zeros(len(N))].astype('i1'),5120,'VEC3',nr=1,st=4),TEXCOORD_0=a(np.round(np.clip(uv,0,1)*65535).astype('u2'),5123,'VEC2',nr=1),COLOR_0=a(np.clip(np.c_[c,np.ones(len(c))]*255,0,255).astype('u1'),5121,'VEC4',nr=1));iv=a(I.reshape(-1).astype('u4'),5125,'SCALAR',34963);IM=[]
    for X,q in((col,86),(N2,82)): b=io.BytesIO();Image.fromarray((np.clip(X,0,1)*255).astype('u1')).save(b,'WEBP',quality=q,alpha_quality=90);IM.append(ek(b.getvalue()))
    while len(buf)%4: buf.append(0)
    j=dict(asset=dict(version='2.0',generator='Kor Diyar ayaz 2'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='hayvan')],meshes=[dict(primitives=[dict(attributes=at,indices=iv,material=0)])],materials=[dict(name='kurk',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=puruz),normalTexture=dict(index=1),alphaMode='MASK',alphaCutoff=.36,doubleSided=False)],textures=[dict(source=i,sampler=0,extensions=dict(EXT_texture_webp=dict(source=i))) for i in(0,1)],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],images=[dict(bufferView=i,mimeType='image/webp') for i in IM],accessors=ac,bufferViews=vw,buffers=[dict(byteLength=len(buf))],extensionsUsed=['EXT_texture_webp','KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'])
    q=json.dumps(j,separators=(',',':')).encode();q+=b' '*(-len(q)%4);open(f'{_a[1]}/{ad}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(q)+len(buf))+struct.pack('<II',len(q),0x4E4F534A)+q+struct.pack('<II',len(buf),0x004E4942)+bytes(buf))
    o={k:([round((v[0]-zm)/H,3),round(v[1]/H,3)] if isinstance(v,(tuple,list)) else round(((v-zm) if k=='on' else v)/H,3)) for k,v in olc.items()};print(ad,len(I),len(P),round(len(buf)/1e6,2),'MB',json.dumps(o),flush=True);return o
g3=lambda P,c,r:np.exp(-(((P-np.array(c))/np.array(r))**2).sum(-1))
def sis(P,c,r,k): # bölgeyi merkezinden şişir
    w=(np.exp(-(((P-np.array(c))*[0,1,1]/np.array(r))**2).sum(-1)))[...,None];return P+(P-np.array(c))*w*np.array(k)
def diken(m,t,n,L,z0,z1,x=.05,c='6fb8e8',c2='eefaff',seed=2,ust=1.2,kal=.15):
    r=np.random.default_rng(seed)
    for i in range(n):
        z=z0+(z1-z0)*(i+r.random()*.6)/n;px=r.normal(0,x);k=np.where((np.abs(t.V[:,2]-z)<.03)&(np.abs(t.V[:,0]-px)<.03))[0]
        if not len(k): continue
        p=t.V[k[np.argmax(t.V[k,1])]];d=un(A(px*4+r.normal(0,.2),1.,-.55+r.normal(0,.22)));l=L*r.uniform(.5,1.15)*np.sin(np.pi*(.15+.8*(i+.5)/n));q=np.linspace(0,1,5)[:,None]
        for a in range(1+(r.random()<.5)): e=un(d+r.normal(0,.30*a,3));boru(m,p-e*.03+e*(l*(1-.45*a)+.03)*q,np.array([.8,1.,.72,.40,.02])*l*kal,hx(c)*.8,5,c2=hx(c2))
def kil(m,t,n,boy,yon=None,en=.40,kalk=.16,egri=.6,seed=3,ton=1.32):
    yon=yon or (lambda P,N:np.tile(A(0,-.8,-.7),(len(P),1)));kurk(m,t,lambda P,N:t.renk(P,N)*ton,n,boy,yon,seed=seed,en=en,kalk=kalk,egri=egri)
def dis(m,x,y,z,L,r,egri=-.3,c='c8b890',dx=.0):
    for s in(1,-1): q=np.linspace(0,1,18)[:,None];boru(m,A(x*s,y,z)+A(dx*s,-1.,.05)*L*q+A(0,0,egri)*L*q**2,r*(1-q[:,0]**2*.95)+.0004,hx(c),11,c2=hx('f6f0dc'),yas=1.3)
# ---- kurtlar: gri kurt gövdesi
WH=(.54,.78);WN=(.34,.64)
def kurt(m,o):
    t=T('grey_wolf',1024);b=o.get('govde',.0);y=o.get('boyun',.0);k=o.get('kafa',.0);bc=o.get('bacak',.0)
    def w(P):
        P=sis(P,(0,.55,.20),(1,.20,.24),(b,b*.6,b*.25));P=sis(P,(0,.56,-.30),(1,.18,.2),(b*.7,b*.4,0));P=sis(P,(0,.70,.38),(1,.17,.15),(y,y*.8,y*.2));P=sis(P,(0,.79,.60),(1,.17,.22),(k,k,k));l=ss(.42,.20,P[:,1])[:,None]
        for s in(1,-1):
            for z in(.26,-.33): q=l*((P[:,0]*s>0)&(np.abs(P[:,2]-z)<.26))[:,None];c=np.array([P[(P[:,0]*s>0)&(np.abs(P[:,2]-z)<.2)&(P[:,1]<.2),0].mean(),0,z]);P=P+(P-c)*[1,0,.5]*q*bc
        return P
    def f(P,N,L,D):
        y_=P[...,1]+gr(P,1.7)*.025;u,a,k_=[sr(x) for x in o['renk']];c=mx(np.broadcast_to(k_,P.shape).copy(),a,ss(.40,.62,y_));c=mx(c,u,ss(.60,.74,y_)*(P[...,2]<.52)+ss(.80,.90,y_)*(P[...,2]>.45));c=mx(c,sr(o.get('yuz',o['renk'][2])),ss(.56,.68,P[...,2])*ss(.82,.74,y_));kn=o.get('kont',.75);c=c*((1-kn)+kn*(.42+.95*L))[...,None]*(D**.65)[...,None]
        if o.get('pati'): c=mx(c,sr('f0f4f8')*(.62+.45*L)[...,None],ss(.30,.18,y_))
        return c
    t.boya(f,koru=lambda P,C:np.clip(ss(.60,.66,P[...,2])*(ss(.10,.03,C.mean(-1))+ss(1.45,1.8,C[...,0]/np.maximum(C[...,2],.03))*ss(.60,.72,P[...,1])*.8),0,1));t.bicim(w)
    kl=o.get('kil',1.);yl=o.get('yele',1.)
    def boy(P):
        z,y1=P[:,2],P[:,1];L=.030*kl*ss(.36,.5,y1)*(z<.42);L+=.050*yl*np.exp(-((z-.33)/.13)**2)*ss(.36,.52,y1)*(z<.50);L+=.030*yl*ss(.70,.80,y1)*(z<.40)*(z>-.35);L+=.040*kl*(z<-.46)*(y1>.25);L*=1-ss(.44,.52,z);L[(y1<.30)&(z>-.5)]=0;return L
    kil(m,t,int(3600*o.get('sik',1.)),boy,en=.34,kalk=.14);return t,dict(head=(WH[1]*0+.525,.785),neck=(.33,.64),belly=.42,back=.80)
def r_kutup(m): t,o=kurt(m,dict(renk=('b4bcc8','d4dae2','f4f6f9'),yuz='f6f8fb',govde=.08,yele=.8));return t,o
def r_beyazpence(m):
    t,o=kurt(m,dict(renk=('2c343f','4c5665','7c8796'),yuz='a4afbc',govde=.24,boyun=.22,kafa=.10,bacak=.42,yele=1.5,pati=1));V=t.V
    for s in(1,-1):
        for z0,z1 in((.05,.6),(-.6,-.05)):
            k=(V[:,1]<.06)&(V[:,0]*s>0)&(V[:,2]>z0)&(V[:,2]<z1);q=V[k];z=q[:,2].max();x=q[q[:,2]>z-.04][:,0].mean()
            for i in range(4): u=(i-1.5)*.021;e=np.linspace(0,1,7)[:,None];boru(m,A(x+u,.034,z-.016-abs(u)*.6)+A(0,0,1.)*.050*e+A(0,-1,0)*(.030*e**1.7),.0074*(1-e[:,0]**1.5)+.0003,hx('e8e4d8'),7,c2=hx('ffffff'))
    return t,o
def r_alfa(m):
    t,o=kurt(m,dict(renk=('0e1218','1c232d','323b48'),yuz='4c5866',govde=.38,boyun=.45,kafa=.16,bacak=.35,yele=2.3,kil=1.35,sik=1.35,kont=.6));diken(m,t,30,.21,-.40,.36,.045);z=t.V[t.V[:,1]>.55][:,2].max();q=t.V[(t.V[:,2]>z-.09)&(np.abs(t.V[:,0])<.05)];dis(m,.030,q[:,1].min()+.055,z-.052,.115,.0095);return t,o
def r_fenrag(m):
    t,o=kurt(m,dict(renk=('c8d8ea','e6eef7','ffffff'),yuz='ffffff',govde=.46,boyun=.60,kafa=.22,bacak=.42,yele=3.2,kil=1.7,sik=1.7,kont=.62));diken(m,t,24,.19,.02,.40,.10,seed=5);diken(m,t,12,.12,-.45,-.05,.05,seed=8);z=t.V[t.V[:,1]>.55][:,2].max();q=t.V[(t.V[:,2]>z-.09)&(np.abs(t.V[:,0])<.05)];dis(m,.032,q[:,1].min()+.055,z-.055,.085,.0095)
    # kopmuş dikenli tasma
    c0=A(0,.665,.395);nn=un(A(0,.55,.83));u=A(1,0,0);v=np.cross(nn,u);R=[]
    for a in np.linspace(0,2*np.pi,41): d=u*np.cos(a)+v*np.sin(a);k=np.where((np.abs((t.V-c0)@nn)<.035)&(((t.V-c0)@d)>0))[0];w=t.V[k]-c0;e=w@d;ok=np.linalg.norm(w-e[:,None]*d,axis=1)<.06;R.append((e[ok].max() if ok.any() else .17)+.040)
    R=gf(np.array(R),1.5,mode='wrap');a=np.linspace(0,2*np.pi,41);P=c0+(u*np.cos(a)[:,None]+v*np.sin(a)[:,None])*R[:,None];boru(m,P,np.full(41,.017),hx('20242c'),9)
    for i in range(0,40,4): d=un(P[i]-c0);e=np.linspace(0,1,5)[:,None];boru(m,P[i]+d*.065*e,.014*(1-e[:,0]**1.4)+.0004,hx('5c6674'),7,c2=hx('c8d2de'))
    return t,o
def r_tilki(m):
    t=T('red_fox',1024)
    def f(P,N,L,D): y=P[...,1];c=mx(np.broadcast_to(sr('eef2f7'),P.shape).copy(),sr('cbd4e0'),ss(.55,.80,y)*(P[...,2]<.35));return c*(.52+.62*L)[...,None]*(D**.6)[...,None]
    t.boya(f,koru=lambda P,C:ss(.10,.03,C.mean(-1))*ss(.35,.45,P[...,2]));kil(m,t,2600,lambda P:(.030*(P[:,2]<.36)*ss(.30,.42,P[:,1])+.030*(P[:,2]<-.35)+.026*np.exp(-((P[:,2]-.28)/.10)**2)*ss(.35,.5,P[:,1])*(P[:,2]<.36)),en=.36);return t,dict(head=(.56,.78),neck=(.36,.62),belly=.40,back=.72)
def r_ayi(m):
    t=T('forest_bear',1536)
    def f(P,N,L,D): c=mx(np.broadcast_to(sr('f7f1e2'),P.shape).copy(),sr('dccfae'),ss(.36,.10,P[...,1]+gr(P,1.4)*.05)*.8);c=mx(c,sr('4c4440'),ss(.700,.745,P[...,2]-.03*(P[...,1]>.66))*.0);return c*(.60+.50*L)[...,None]*(D**.8)[...,None]
    t.boya(f,koru=lambda P,C:ss(.17,.07,C.mean(-1))*ss(.42,.55,P[...,2])+ss(.12,.05,C.mean(-1))*ss(.10,.05,P[...,1]))
    def w(P): P=sis(P,(0,.60,.34),(1,.20,.17),(-.10,-.05,0));k=ss(.20,.60,P[:,2]);P[:,2]+=.075*k;P[:,1]-=.020*k;return sis(P,(0,.52,-.12),(1,.3,.35),(.10,.05,.0))
    t.bicim(w);kil(m,t,3800,lambda P:(.050*ss(.62,.40,P[:,1])*ss(.12,.24,P[:,1])+.034*ss(.5,.8,P[:,1]))*(1-ss(.36,.50,P[:,2])),en=.36);V=t.V
    for s in(1,-1):
        for z0,z1 in((.05,.8),(-.7,-.05)):
            k=(V[:,1]<.07)&(V[:,0]*s>0)&(V[:,2]>z0)&(V[:,2]<z1);q=V[k];z=q[:,2].max();x=q[q[:,2]>z-.06][:,0].mean()
            for i in range(5): u=(i-2)*.026;e=np.linspace(0,1,7)[:,None];boru(m,A(x+u,.040,z-.020-abs(u)*.7)+A(0,0,1.)*.062*e+A(0,-1,0)*(.036*e**1.7),.0088*(1-e[:,0]**1.5)+.0003,hx('14110f'),7,c2=hx('5a5248'))
    return t,dict(head=(.50,.70),neck=(.28,.64),belly=.33,back=.86)
def r_leopar(m):
    t=T('snow_leopard',1024)
    def f(P,N,L,D): k=ss(.52,.30,L);c=np.broadcast_to(sr('e4e7eb'),P.shape)*(.70+.36*L)[...,None];c=mx(c,sr('fafbfc'),ss(.45,.30,P[...,1])*(np.abs(P[...,0])<.09)*.6);return mx(c,sr('4a4e58')*(.6+.7*L)[...,None],k*.9)
    t.boya(f,koru=lambda P,C:ss(.30,.40,P[...,2])*(ss(.09,.03,C.mean(-1))+ss(1.4,1.9,C[...,0]/np.maximum(C[...,2],.03))));t.bicim(lambda P:sis(P,(0,.20,0),(1,.2,2),(.12,0,.0)));kil(m,t,2800,lambda P:(.022*ss(.30,.42,P[:,1])+.034*ss(.48,.38,P[:,1])*ss(.30,.36,P[:,1])*(np.abs(P[:,2])<.3)+.024*(P[:,2]<-.42))*(1-ss(.30,.40,P[:,2])),en=.42);return t,dict(head=(.42,.84),neck=(.24,.64),belly=.40,back=.76)
def r_kaplan(m):
    t=T('tiger',1024)
    def f(P,N,L,D): S_=ss(.30,.14,L);c=mx(np.broadcast_to(sr('8a9aae'),P.shape).copy(),sr('eef3f8'),ss(.52,.80,L));c=mx(c,sr('5c6c82'),ss(.62,.80,P[...,1])*.5);c=c*(.66+.44*L)[...,None]*(D**.35)[...,None];return mx(c,sr('10151e'),S_*.95)
    t.boya(f,koru=lambda P,C:ss(.50,.56,P[...,2])*ss(1.6,2.2,C[...,0]/np.maximum(C[...,2],.03))*ss(.5,.35,C.mean(-1))*.5)
    def w(P): P=sis(P,(0,.58,.32),(1,.2,.22),(.30,.18,.05));P=sis(P,(0,.24,.3),(1,.24,.2),(.22,0,.12));return sis(P,(0,.55,-.45),(1,.2,.2),(.10,0,0))
    t.bicim(w);kil(m,t,3200,lambda P:(.020*ss(.35,.5,P[:,1])+.055*np.exp(-((P[:,2]-.44)/.12)**2)*ss(.40,.5,P[:,1])+.028*ss(.70,.80,P[:,1]))*(1-ss(.52,.60,P[:,2])),en=.38);z=t.V[t.V[:,1]>.45][:,2].max();k=t.V[(t.V[:,2]>z-.10)&(np.abs(t.V[:,0])<.05)];dis(m,.040,k[:,1].min()+.085,z-.048,.215,.0165);diken(m,t,16,.12,-.1,.40,.05,seed=4);return t,dict(head=(.60,.80),neck=(.38,.66),belly=.40,back=.80)
def r_gergedan(m):
    t=T('rhino',1024)
    def f(P,N,L,D): c=mx(np.broadcast_to(sr('5a4634'),P.shape).copy(),sr('8a7156'),ss(.40,.85,P[...,1]));c=mx(c,sr('6c6660'),ss(.55,.72,P[...,2]));return c*(.48+.72*L)[...,None]*(D**.8)[...,None]
    t.boya(f);t.bicim(lambda P:sis(sis(P,(0,.62,.16),(1,.3,.3),(.14,.10,0)),(0,.55,-.4),(1,.3,.3),(.10,.0,0)));up=lambda P,N:np.tile(A(0,-1.,-.35),(len(P),1));kil(m,t,6800,lambda P:(.085*ss(.30,.52,P[:,1])+.050*ss(.62,.42,P[:,1])*ss(.24,.32,P[:,1]))*(1-ss(.44,.60,P[:,2])),up,en=.34,kalk=.12);z=t.V[:,2].max();diken(m,t,14,.12,-.3,.25,.08,seed=6);return t,dict(head=(.70,.72),neck=(.46,.66),belly=.36,back=.92)
def r_okuz(m):
    t=T('forest_bison',1536)
    def f(P,N,L,D): c=mx(np.broadcast_to(sr('2c211a'),P.shape).copy(),sr('6e5642'),ss(.45,.92,P[...,1]+gr(P,1.2)*.05));c=mx(c,sr('b8a88e'),g3(P,(0,.82,-.10),(.3,.10,.22))*.7);return c*(.46+.80*L)[...,None]*(D**.8)[...,None]
    t.boya(f,koru=lambda P,C:ss(.55,.70,C.mean(-1))*ss(.3,.4,P[...,2]));t.bicim(lambda P:sis(P,(0,.55,-.35),(1,.25,.3),(.28,.10,0)));dn=lambda P,N:np.tile(A(0,-1.,-.20),(len(P),1));kil(m,t,7200,lambda P:(.060*ss(.40,.6,P[:,1])+.150*ss(.60,.42,P[:,1])*ss(.24,.32,P[:,1]))*(1-ss(.30,.46,P[:,2])),dn,en=.30,kalk=.10)
    k=t.V[(np.abs(t.V[:,2]-.44)<.05)&(np.abs(t.V[:,0])<.05)];y=k[:,1].max()
    import hayvanlar as HL;HL.__dict__.update(A=A,boru=boru,hx=hx);boynuzlar=HL.boynuzlar
    boynuzlar(m,A(.030,y-.012,.44),[(-.02,.012,0),(.08,.020,0),(.165,-.060,.01),(.205,-.170,.05),(.250,-.165,.13),(.285,-.070,.17)],.046,'4c4034','e8dcc0');return t,dict(head=(.40,.60),neck=(.24,.62),belly=.36,back=.90)
def r_geyik(m):
    t=T('white_stag',1024)
    def f(P,N,L,D): bo=P[...,1]>.80;c=mx(np.broadcast_to(sr('dfe6ee'),P.shape).copy(),sr('8794a6'),ss(.44,.64,P[...,1]+gr(P,1.5)*.03)*(P[...,2]<.12)*.75);c=mx(c,sr('6c7889'),ss(.36,.10,P[...,1])*.7);c=c*(.55+.55*L)[...,None]*(D**.8)[...,None];b=mx(np.broadcast_to(sr('5c6e84'),P.shape).copy(),sr('d8f2ff'),ss(.80,.98,P[...,1]))*(.5+.7*L)[...,None];return np.where(bo[...,None]&(np.abs(P[...,0])>.045)[...,None],b,c)
    t.boya(f,koru=lambda P,C:ss(.20,.08,C.mean(-1))*ss(.2,.28,P[...,2])*(P[...,1]<.80));t.bicim(lambda P:np.where((P[:,1]>.80)[:,None],P+np.stack([P[:,0],P[:,1]-.80,P[:,2]*0],1)*.32*ss(.80,.95,P[:,1])[:,None],P));kil(m,t,2400,lambda P:(.055*np.exp(-((P[:,2]-.16)/.09)**2)*ss(.42,.50,P[:,1])*ss(.72,.64,P[:,1])+.016*ss(.36,.42,P[:,1])*(P[:,1]<.62))*(P[:,2]<.27),en=.34);r=np.random.default_rng(3);k=np.where(t.V[:,1]>.90)[0]
    for i in r.choice(k,26): e=np.linspace(0,1,4)[:,None];l=r.uniform(.03,.075);boru(m,t.V[i]+A(0,-1.,0)*l*e,np.array([1.,.8,.5,.05])*.0065,hx('8fd0f4'),5,c2=hx('ffffff'))
    return t,dict(head=(.30,.70),neck=(.16,.50),belly=.36,back=.60)
def r_tazi(m):
    t=T('white_hound',1024)
    def f(P,N,L,D):
        v=np.abs(gr(P*[1,1,1],2.2,1)+.35*gr(P,5.5,2));cat=ss(.075,.012,v)*ss(.12,.2,P[...,1]);c=mx(np.broadcast_to(sr('39475a'),P.shape).copy(),sr('8fa6bd'),ss(.62,.40,P[...,1]+gr(P,2.)*.05));c=c*(.40+.75*L)[...,None]*(.86+.14*gr(P,9.))[...,None];return mx(c,sr('a8ecff'),cat*.9)
    t.boya(f,koru=lambda P,C:ss(.14,.05,C.mean(-1))*ss(.38,.46,P[...,2]));t.bicim(lambda P:sis(sis(P,(0,.60,.22),(1,.2,.24),(.42,.20,.05)),(0,.80,.46),(1,.17,.2),(.26,.16,.12)));diken(m,t,34,.20,-.42,.34,.050,c='4a9cd8',seed=11);z=t.V[t.V[:,1]>.5][:,2].max();k=t.V[(t.V[:,2]>z-.08)&(np.abs(t.V[:,0])<.05)];dis(m,.036,k[:,1].min()+.050,z-.045,.075,.0090);return t,dict(head=(.44,.80),neck=(.24,.60),belly=.46,back=.72)
def _mamut(m,yavru=False,boss=False):
    """Gövde ve bacak bizondan; baş, hortum, kulak yeni biçimlenir ve gerçek deri/kıl dokusuyla kaplanır."""
    t=T('forest_bison',1536);R=(('54443a','8c7664','b09a86') if yavru else ('2c241f','5c4a3f','83705f') if not boss else ('3c4654','74808f','b4c0ce'));R=[sr(x) for x in R]
    def ton(P,L,D): c=mx(np.broadcast_to(R[0],P.shape).copy(),R[1],ss(.25,.85,P[...,1]+gr(P,1.2)*.06));return mx(c,R[2],ss(.80,1.0,P[...,1])*.6)*(.46+.85*L)[...,None]*(D**.8)[...,None]
    t.boya(lambda P,N,L,D:ton(P,L,D));t.kes(lambda c:(c[:,2]>.33)&(c[:,1]>.20)|(c[:,2]>.30)&(c[:,1]>.80)&(np.abs(c[:,0])>.10))
    dy=.15 if not yavru else .10
    # toynaktan fil ayağına: bacak kalınlaşır, taban düzleşir
    def w(P):
        l=ss(.46,.30,P[:,1])
        for s_ in(1,-1):
            for ön in(1,0):
                kk=(P[:,0]*s_>.01)&((P[:,2]>-.05)==bool(ön))&(P[:,1]<.12);cx,cz=P[kk,0].mean(),P[kk,2].mean();k=(P[:,0]*s_>0)&((P[:,2]>-.05)==bool(ön))&(l>0)&(np.hypot(P[:,0]-cx,P[:,2]-cz)<.15);w_=l[k]*ss(.15,.10,np.hypot(P[k,0]-cx,P[k,2]-cz));P[k,0]=cx+(P[k,0]-cx)*(1+w_*1.05);P[k,2]=cz+(P[k,2]-cz)*(1+w_*.70)
        P=sis(P,(0,.55,-.35),(1,.25,.3),(.42,.12,0));P[:,1]+=dy*np.clip(P[:,1]/.40,0,1);return P
    t.bicim(w);G_=hv.G(.0115);c=G_.c;b=1.12 if yavru else 1.;Hd=A(0,(.86 if not yavru else .80)+dy,.40)
    c((0,.70+dy,.14),(0,.76+dy,.34),.225,.185,.86,.10);c((0,.46+dy,.16),(0,.60+dy,.30),.205,.17,.92,.12);c(Hd,Hd+A(0,.02,.05),.165*b,.150*b,.88,.09);c(Hd+A(0,.13,-.02)*b,Hd+A(0,.185,-.03)*b,.105*b,.075*b,.86,.08);c(Hd+A(.065,-.06,.06)*b,Hd+A(.058,-.14,.10)*b,.090*b,.070*b,.9,.06);c(Hd+A(.055,.03,.12)*b,Hd+A(.075,-.02,.105)*b,.034*b,.030*b,1,.04)
    H0=Hd+A(0,-.075,.125)*b;tr=[H0,H0+A(0,-.12,.070),H0+A(0,-.26,.085),H0+A(0,-.39,.060),H0+A(0,-.50,.045),H0+A(0,-.565,.085),H0+A(0,-.555,.140)]
    if yavru: tr=[H0,H0+A(0,-.10,.06),H0+A(0,-.20,.075),H0+A(0,-.30,.060),H0+A(0,-.37,.075),H0+A(0,-.385,.125)]
    n=len(tr);r_=np.linspace(.098,.032,n)*(1 if not yavru else .88)
    for i in range(n-1): c(tr[i],tr[i+1],r_[i],r_[i+1],1,.03)
    c(Hd+A(0,-.16,.05)*b,Hd+A(0,-.20,.11)*b,.062*b,.036*b,.9,.04);G_.orgu(9000)
    # deri kırışığı: hortum boyunca halkalar, yanakta ince buruşuk
    V,N=G_.V,G_.N;hort=(V[:,2]>H0[2]-.01)&(V[:,1]<H0[1]+.03);V[hort]-=N[hort]*(.0035*np.sin(V[hort,1]*150)**2)[:,None]
    # gerçek post dokusundan yama: bizonun gür kılı üçlü izdüşümle başa taşınır
    S=t.S;pa=[k for k in range(len(t.F))];q=.5*(t.U[t.F]%1).mean(1)
    def yama(fn):
        k=np.where(fn(t.V0[t.F].mean(1)))[0];u=(t.U[t.F[k]].mean(1)%1);H_,xe,ye=np.histogram2d(u[:,0],u[:,1],bins=48,range=[[0,1],[0,1]]);D=(t.m0.reshape(48,S//48,48,S//48).mean((1,3)).T>.98)*(gf(H_,1.2));B=2;best=0;o=(0,0)
        for x in range(48-B):
            for y in range(48-B):
                v=D[x:x+B,y:y+B].min()*1e3+D[x:x+B,y:y+B].sum()
                if v>best: best=v;o=(x,y)
        return A(o[0]+.15,o[1]+.15)/48,(B-.3)/48
    o1,l1=yama(lambda c_:(c_[:,1]>.55)&(c_[:,2]<.15)&(c_[:,2]>-.2));k=np.argmax(np.abs(N[G_.F].mean(1))*[1,.9,.95],1);key=(G_.F*3+k[:,None]).ravel();u,ix,iv=np.unique(key,return_index=True,return_inverse=True);v=u//3;a=u%3;P=V[v];uv=np.where((a==0)[:,None],P[:,[2,1]],np.where((a==1)[:,None],P[:,[2,0]],P[:,[0,1]]))*1.9;uv=np.abs(uv%2-1)*l1+o1
    t.U=np.concatenate([t.U,uv]);t.F=np.concatenate([t.F,iv.reshape(-1,3)+len(t.V)]);t.V=np.concatenate([t.V,P]);t.N=np.concatenate([t.N,N[v]]);t.ek=len(P)
    hz=lambda P:ss(H0[2]-.02,H0[2]+.03,P[:,2])*(P[:,1]<H0[1]+.02)
    dn=lambda P,N:lrp_(np.tile(A(0,-1.,-.30),(len(P),1)),A(0,-1.,-.05),ss(.5+dy,.35+dy,P[:,1]))
    def boy(P):
        L=.095+.08*ss(.58+dy,.42+dy,P[:,1])*(P[:,2]<.40)+.06*np.exp(-((P[:,1]-Hd[1]-.17)/.07)**2)*(P[:,2]>Hd[2]-.15);L*=1-.80*hz(P);L*=ss(.12,.22,P[:,1]);L=np.where((np.abs(P[:,0])>.05)&(P[:,2]>Hd[2]+.06)&(P[:,1]<Hd[1]+.07),L*.25,L);return L*(.92 if yavru else 1.25 if boss else 1.)
    kil(m,t,9600 if not boss else 11000,boy,dn,en=.33,kalk=.10,egri=.35)
    hk=R[1]**2.2;hv.kulak(m,None,Hd+A(.150,.05,-.03)*b,(.50,-1.,-.10),(.85,0,-.50),.085*b,.20*b,hk*.8,hk*.6,1.,.016,0)
    for s_ in(1,-1): # göz: kapaklı, koyu
        e=G_.yuzey(A(.125*b*s_,Hd[1]+.005,Hd[2]+.105))[0];nn=G_.normal(e[None])[0];kure(m,e-nn*.004,.0125,0,nu=14,nv=10,fn=lambda N_:np.where((N_@nn>.90)[:,None],hx('050404'),np.where((N_@nn>.55)[:,None],hx('5a3418' if not boss else '58d8ff'),hx('0c0908'))));kure(m,e+nn*.0085+A(0,.005,0),.0022,A(1,1,1),nu=6,nv=4)
    TL=.16 if yavru else .98 if not boss else 1.18;tk=.019 if yavru else .044 if not boss else .056
    for s_ in(1,-1):
        q=np.linspace(0,1,44);an=-.95+q*(1.1 if yavru else 3.0);P=np.zeros((44,3));P[0]=Hd+A(.075*s_,-.145,.105)*b
        for i in range(1,44): P[i]=P[i-1]+un(A(s_*.36*np.cos(q[i]*2.9)*(1 if q[i]<.72 else .8),np.sin(an[i]),np.cos(an[i])*.95))*TL/43
        rr=tk*(1-q**2.2*.94)*(1+.018*np.sin(q*60)+.010*np.sin(q*143));boru(m,P,rr,hx('6a5438'),14,c2=hx('ece2c6'))
        if boss:
            for i in(11,21): boru(m,P[i-2:i+3],rr[i-2:i+3]*1.20,hx('1c2028'),12)
    if boss: t._k=None;diken(m,t,34,.24,-.42,.16,.13,seed=9)
    # tırnaklar
    for ön in(1,0):
        for s_ in(1,-1):
            k=(t.V[:,1]<.07)&(t.V[:,0]*s_>0)&((t.V[:,2]>-.05)==bool(ön))&(t.V[:,2]<.4);q=t.V[k];cx,cz=q[:,0].mean(),q[:,2].mean();rx,rz=np.ptp(q[:,0])/2,np.ptp(q[:,2])/2
            for a in(-.75,0,.75): kure(m,(cx+np.sin(a)*rx*.95,.030,cz+np.cos(a)*rz*.95),.026,hx('8f8674'),(1.05,1.,.6),9,6)
    return t,dict(head=(Hd[2]-.10,Hd[1]-.04),neck=(.20,.66+dy),belly=.34+dy,back=.93+dy,on=.545 if not yavru else .53)
def lrp_(a,b,t): return a+(np.asarray(b)-a)*np.clip(t,0,1)[:,None]
def r_mamut(m): return _mamut(m)
def r_yavrumamut(m): return _mamut(m,True)
def r_thormak(m): return _mamut(m,False,True)
if __name__=='__main__':
    O={}
    for ad in _a[2:] or [k[2:] for k in list(globals()) if k.startswith('r_')]: m=M();t,o=globals()['r_'+ad](m);O[ad]=yaz(ad,t,m,o,.86,kuvvet=1.)
