import sys;sys.path.insert(0,'/tmp/hyd')
from ten import *
import bpy,math,mathutils,warnings;warnings.filterwarnings('ignore')
from mathutils import Vector
from mathutils.bvhtree import BVHTree
C3=lambda P:np.stack([P[...,0],-P[...,2],P[...,1]],-1)*.1
def sahne():
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.render.threads_mode='AUTO';return S
def ekle(n,P,F,uv=None,mat=None,smooth=True):
    me=bpy.data.meshes.new(n);me.from_pydata(np.asarray(P).tolist(),[],[list(map(int,f)) for f in F])
    if uv is not None: me.uv_layers.new(name='UV').data.foreach_set('uv',np.asarray(uv,'f4').ravel())
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(o);mat and me.materials.append(mat);return o
def izgara(P,kapali=False): # P[n,m,3]
    n,m=P.shape[:2];i=np.arange(n*m).reshape(n,m);F=[];U=[]
    M_=m if kapali else m-1
    for r in range(n-1):
        for c in range(M_): d=(c+1)%m;F.append((i[r,c],i[r,d],i[r+1,d],i[r+1,c]));U+=[(c/M_,1-r/(n-1)),((c+1)/M_,1-r/(n-1)),((c+1)/M_,1-(r+1)/(n-1)),(c/M_,1-(r+1)/(n-1))]
    return P.reshape(-1,3),F,U
def node(mt): mt.use_nodes=True;return mt.node_tree,mt.node_tree.nodes['Principled BSDF']
def boya(ad,c1,c2,olcek=8.,rough=(.6,.9),metal=0.,kabar=.3,ince=180.,dokuma=0.,kir='2a1d13',kirm=.35,asinma=None,pas=None,yon=None,sheen=0.):
    """Genel yordamsal PBR malzeme."""
    mt=bpy.data.materials.new(ad);T,B=node(mt);N=T.nodes;L=T.links;rgb=lambda h:(*[(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for v in hx(h)],1)
    tc=N.new('ShaderNodeTexCoord');src=tc.outputs['Object']
    def noi(s,d=6,r=.6,v=src): n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=s;n.inputs['Detail'].default_value=d;n.inputs['Roughness'].default_value=r;L.new(v,n.inputs['Vector']);return n.outputs['Fac']
    def rmp(f,a,b,o0=0.,o1=1.): m=N.new('ShaderNodeMapRange');m.inputs[1].default_value=a;m.inputs[2].default_value=b;m.inputs[3].default_value=o0;m.inputs[4].default_value=o1;L.new(f,m.inputs[0]);return m.outputs[0]
    def mx(f,a,b): m=N.new('ShaderNodeMix');m.data_type='RGBA';L.new(f,m.inputs[0]);[L.new(q,m.inputs[i]) if hasattr(q,'links') else setattr(m.inputs[i],'default_value',q) for q,i in ((a,6),(b,7))];return m.outputs[2]
    col=mx(rmp(noi(olcek),.35,.65),rgb(c1),rgb(c2));k=rmp(noi(olcek*.55,8,.7),.48,.68,0,kirm);col=mx(k,col,rgb(kir))
    geo=N.new('ShaderNodeNewGeometry');po=geo.outputs['Pointiness']
    col=mx(rmp(po,.49,.42,0,.55),col,rgb(kir))
    if asinma: col=mx(rmp(po,.515,.56,0,.75),col,rgb(asinma))
    rf=rmp(noi(olcek*3),.3,.7,*rough);L.new(rf,B.inputs['Roughness']);B.inputs['Metallic'].default_value=metal
    if pas: ps=rmp(noi(olcek*2.2,10,.75),.50,.62,0,.8);col=mx(ps,col,rgb(pas));mm=N.new('ShaderNodeMath');mm.operation='MULTIPLY';mm.inputs[0].default_value=metal;L.new(rmp(ps,0,1,1,.15),mm.inputs[1]);L.new(mm.outputs[0],B.inputs['Metallic'])
    h=noi(ince,3,.5)
    if dokuma:
        w=[N.new('ShaderNodeTexWave') for _ in range(2)];uv=tc.outputs['UV']
        for i,q in enumerate(w): q.bands_direction='XY'[i];q.inputs['Scale'].default_value=dokuma;q.inputs['Distortion'].default_value=1.5;q.inputs['Detail'].default_value=1;L.new(uv,q.inputs['Vector'])
        a=N.new('ShaderNodeMath');a.operation='MULTIPLY';L.new(w[0].outputs['Fac'],a.inputs[0]);L.new(w[1].outputs['Fac'],a.inputs[1]);b=N.new('ShaderNodeMath');b.operation='ADD';L.new(a.outputs[0],b.inputs[0]);L.new(h,b.inputs[1]);h=b.outputs[0]
    bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=kabar;bp.inputs['Distance'].default_value=.0015;L.new(h,bp.inputs['Height'])
    b2=N.new('ShaderNodeBump');b2.inputs['Strength'].default_value=kabar*.8;b2.inputs['Distance'].default_value=.006;L.new(noi(olcek*5,5,.6),b2.inputs['Height']);L.new(bp.outputs[0],b2.inputs['Normal']);L.new(b2.outputs[0],B.inputs['Normal']);L.new(col,B.inputs['Base Color'])
    if sheen: B.inputs['Sheen Weight'].default_value=sheen
    return mt
def hasir_mat(ad,a,b,S=1024):
    """Örgü hasır: ışınsal çıtaların altından üstünden geçen halkalar (u: açı, v: yarıçap)."""
    v,u=np.mgrid[0:S,0:S]/S;r=np.random.default_rng(7);nu,nv=88,26;ro=np.floor(v*nv);k=u*nu;o=.5+.5*np.sin((k+ro)*np.pi);fv=np.abs((v*nv)%1-.5)*2;fk=np.abs(k%1-.5)*2;tl=cv2.GaussianBlur(r.random((S,S)).astype('f4'),(0,0),sigmaX=9,sigmaY=.7);tl=(tl-tl.mean())/tl.std();H_=np.maximum(o*(1-fv**4),(1-o)*(1-fk**4)*.8);A,B_=hx(a),hx(b);lk=cv2.resize(r.random((14,14)).astype('f4'),(S,S),interpolation=cv2.INTER_CUBIC);c=A+(B_-A)*np.clip(.5+.22*tl+.35*(r.random((nv,nu)).astype('f4')[np.minimum(ro.astype(int),nv-1),np.minimum(k.astype(int),nu-1)]-.5),0,1)[...,None];c=c*(.38+.62*ss(.05,.45,H_))[...,None];c=mix(c,hx('2b1f12'),ss(.60,.85,lk)*.45)
    mt=bpy.data.materials.new(ad);T,B=node(mt);N=T.nodes;t=N.new('ShaderNodeTexImage');t.image=resim(ad,np.clip(c,0,1));T.links.new(t.outputs[0],B.inputs['Base Color']);h=N.new('ShaderNodeTexImage');h.image=resim(ad+'_h',np.repeat(H_[...,None],3,2),True);b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.9;b.inputs['Distance'].default_value=.003;T.links.new(h.outputs[0],b.inputs['Height']);T.links.new(b.outputs[0],B.inputs['Normal']);B.inputs['Roughness'].default_value=.85;return mt
def resim(ad,A,veri=False):
    S=A.shape[0];im=bpy.data.images.new(ad,S,A.shape[0],alpha=A.shape[-1]==4,float_buffer=False);q=np.ones((A.shape[0],A.shape[1],4),'f4');q[...,:A.shape[-1]]=A;im.colorspace_settings.name='Non-Color' if veri else 'sRGB';im.pixels.foreach_set(q[::-1].ravel());im.pack();return im
def ten_mat(col,R,H):
    mt=bpy.data.materials.new('ten');T,B=node(mt);N=T.nodes;L=T.links;t=N.new('ShaderNodeTexImage');t.image=resim('ten_renk',col);L.new(t.outputs[0],B.inputs['Base Color']);r=N.new('ShaderNodeTexImage');r.image=resim('ten_ph',np.dstack([R,(H-H.min())/np.ptp(H),0*R]),True);s=N.new('ShaderNodeSeparateColor');L.new(r.outputs[0],s.inputs[0]);L.new(s.outputs[0],B.inputs['Roughness']);b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.35;b.inputs['Distance'].default_value=.0022;L.new(s.outputs[1],b.inputs['Height']);L.new(b.outputs[0],B.inputs['Normal']);B.inputs['Subsurface Weight'].default_value=.12;B.inputs['Subsurface Radius'].default_value=(.010,.003,.0015);B.inputs['Specular IOR Level'].default_value=.45;return mt
def kenar_duz(P,F,it=30):
    """Bölge sınırındaki tırtıkları giderir: yalnız açık kenar köşeleri kendi komşularıyla ortalanır."""
    e={}
    for f in F:
        for a,b in zip(f,f[1:]+f[:1]): k=(min(a,b),max(a,b));e[k]=e.get(k,0)+1
    n={}
    for (a,b),c in e.items():
        if c==1: n.setdefault(a,[]).append(b);n.setdefault(b,[]).append(a)
    ix=[i for i,v in n.items() if len(v)==2];P=P.copy()
    if not ix: return P
    nb=np.array([n[i] for i in ix])
    for _ in range(it): P[ix]=.4*P[ix]+.6*P[nb].mean(1)
    kom={}
    for f in F:
        for a in f: kom.setdefault(a,set()).update(f)
    s=set(ix);ic=[i for i in set(j for i in ix for j in kom[i]) if i not in n]
    for _ in range(3):
        Q=P.copy()
        for i in ic: Q[i]=.5*P[i]+.5*P[list(kom[i]-{i})].mean(0)
        P=Q
    return P
class Kisi:
    def __init__(s,mk,ayr,kes=.9,S_=3072,**bo):
        s.M=keskin(kur(mk,ayr),kes);s.V=C3(s.M['V']);s.V0=s.M['V0'];ix=[i for i,g in enumerate(s.M['G']) if g=='body'];s.F=[s.M['F'][i] for i in ix];s.FT=[s.M['FT'][i] for i in ix];hasattr(s,'hazirla') and s.hazirla();col,R,H,_=ten_boya(s.M,S_,**bo);s.mt=ten_mat(col,R,H);u=np.arange(len(s.V));mx=max(max(f) for f in s.F)+1;s.nb=mx
        s.ob=ekle('govde',s.V[:mx],s.F,s.M['T'][np.concatenate(s.FT)],s.mt);s.N=C3(normal(s.M['V'],s.F))*10;s.fc=np.array([s.V0[f].mean(0) for f in s.F]);s.bvh=BVHTree.FromPolygons(s.V[:mx].tolist(),s.F);s.goz()
    def j(s,n): return s.V[np.unique([q for q,g in zip(s.M['F'],s.M['G']) if g=='joint-'+n])].mean(0)
    def goz(s):
        n=24;m=32
        mt=bpy.data.materials.new('goz');T,B=node(mt);S=512;yy,xx=np.mgrid[0:S,0:S]/(S-1)*2-1;r=np.hypot(xx,yy);a=np.arctan2(yy,xx);rn=np.random.default_rng(3);st=np.interp(a,np.linspace(-np.pi,np.pi,180),rn.random(180));A=np.ones((S,S,3),'f4')*hx('b9aca0');A=mix(A,hx('9a4a3a'),ss(.45,1,r)*.45);ir=ss(.215,.200,r);A=mix(A,mix(np.ones((S,S,3),'f4')*hx('2a1408'),hx('6b3a18'),st*ss(.07,.19,r)),ir);A=mix(A,hx('0c0604'),G(r-.207,.013)*.85);A=mix(A,hx('020202'),ss(.095,.080,r));t=T.nodes.new('ShaderNodeTexImage');t.image=resim('goz',A);T.links.new(t.outputs[0],B.inputs['Base Color']);B.inputs['Roughness'].default_value=.06
        for S_ in 'lr':
            q=s.V[np.unique(np.concatenate([f for f,g in zip(s.M['F'],s.M['G']) if g==f'helper-{S_}-eye']))];c=(q.min(0)+q.max(0))/2;R_=(np.ptp(q,axis=0).max()/2)*1.0;f=np.linspace(0,np.pi,n);a=np.linspace(0,2*np.pi,m+1);bm=1+.05*G(f,.42);P=c+R_*np.stack([np.sin(f)[:,None]*np.cos(a),-np.cos(f)[:,None]*np.ones(m+1),np.sin(f)[:,None]*np.sin(a)],-1)*bm[:,None,None];k=f/np.pi*1.25;U=np.stack([.5+.5*np.clip(k,0,1)[:,None]*np.cos(a),.5+.5*np.clip(k,0,1)[:,None]*np.sin(a)],-1);V,F,_=izgara(P);U=U.reshape(-1,2);ekle('goz_'+S_,V,F,np.concatenate([U[list(q)] for q in F]),mt)
    def bolge(s,fn):
        """Gövdenin bir bölgesinden kabuk çıkarır: fn(rest konum)->bool"""
        k=[i for i,c in enumerate(s.fc) if fn(c)];u=np.unique(np.concatenate([s.F[i] for i in k]));m={v:i for i,v in enumerate(u)};return u,[[m[v] for v in s.F[i]] for i in k],np.concatenate([s.M['T'][s.FT[i]] for i in k])
    def kabuk(s,ad,fn,off,mt,kal=.004,yum=0,sub=1,kenar=None):
        u,F,U=s.bolge(fn);o=off(s.V0[u]) if callable(off) else off;P=s.V[u]+s.N[u]*np.reshape(o,(-1,1)) if np.ndim(o) else s.V[u]+s.N[u]*o
        P=kenar_duz(P,F)
        if yum:
            e=np.array([(a,b) for f in F for a,b in zip(f,f[1:]+f[:1])]);n=len(u);
            import scipy.sparse as sp
            A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr();A.data[:]=1;d=np.asarray(A.sum(1)).ravel();A=sp.diags(1/d)@A
            for _ in range(yum):P=.5*P+.5*(A@P)
        ob=ekle(ad,P,F,U,mt);q=ob.modifiers.new('k','SOLIDIFY');q.thickness=kal;q.offset=1;sub and setattr(ob.modifiers.new('s','SUBSURF'),'render_levels',sub);return ob,u
    def yuzey(s,p,o=.0):
        l,n,i,d=s.bvh.find_nearest(Vector(p));return np.array(l)+np.array(n)*o,np.array(n)
def tel_dokusu(S=512,n=70,seed=1,renk=('0f0c0a','4a3626'),kal=1.):
    r=np.random.default_rng(seed);A=np.zeros((S,S,4),'f4');a,b=hx(renk[0]),hx(renk[1]);im=np.zeros((S,S),'f4');sh=np.zeros((S,S),'f4')
    for i in range(n):
        x=r.uniform(.08,.92)*S;e=x+r.normal(0,.05)*S;l=r.uniform(.6,1.)*S;b0=r.random()**2*.22*S;p=np.array([[x+(e-x)*t**1.6+np.sin(t*4+i)*S*.012,b0+t*(l-b0)] for t in np.linspace(0,1,24)],'f4');w=max(1,int(r.choice([2,3,3,4])*kal*S/512));q=np.zeros((S,S),'f4');cv2.polylines(q,[p.astype(int)],False,1.,w,cv2.LINE_AA);t=r.uniform(.15,1);sh=np.where(q>.05,sh*(1-q)+t*q,sh);im=np.maximum(im,q)
    sh=np.where(im>.05,sh,.25);A[...,:3]=a+(b-a)*(sh*.75)[...,None];A[...,3]=im;return A
def sac_mat(ad,renk,n=70,seed=1):
    kal=2.4 if 'sakal' in ad else 1.
    mt=bpy.data.materials.new(ad);T,B=node(mt);t=T.nodes.new('ShaderNodeTexImage');t.image=resim(ad,tel_dokusu(512,n,seed,renk,kal));T.links.new(t.outputs[0],B.inputs['Base Color']);T.links.new(t.outputs[1],B.inputs['Alpha']);B.inputs['Roughness'].default_value=.42;B.inputs['Specular IOR Level'].default_value=.35;return mt
def kartlar(ad,L,mt):
    """L: (yol[n,3], yan[n,3], genişlik[n])"""
    P=[];F=[];U=[];k=0
    for y,x,w in L:
        n=len(y);q=np.stack([y-x*w[:,None],y,y+x*w[:,None]],1);q[:,1]+=np.cross(x,np.gradient(y,axis=0)/(np.linalg.norm(np.gradient(y,axis=0),axis=1)[:,None]+1e-9))*w[:,None]*.35;p,f,u=izgara(q);P.append(p);F+=[tuple(a+k for a in g) for g in f];U+=u;k+=len(p)
    return ekle(ad,np.concatenate(P),F,U,mt)
def isiklar(z):
    S=bpy.context.scene;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.30,.33,.38,1);b.inputs[1].default_value=.45
    for p,e,s,c in (((-2.0,-2.6,z+1.1),190,1.0,(1,.92,.82)),((2.6,-1.2,z+.2),45,2.,(.72,.82,1)),((1.2,2.4,z+1.3),170,.8,(1,.96,.9)),((-1.8,2.2,z+.6),90,.8,(.8,.88,1))):
        l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector((0,0,z))-o.location).to_track_quat('-Z','Y').to_euler()
def cek(f,pos,tar,lens,W,H,sp=40):
    S=bpy.context.scene;S.cycles.samples=sp
    if not S.camera: c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(c);S.camera=c
    c=S.camera;c.location=pos;c.rotation_euler=(Vector(tar)-c.location).to_track_quat('-Z','Y').to_euler();c.data.lens=lens;S.render.resolution_x=W;S.render.resolution_y=H;S.render.filepath=f;S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=92;bpy.ops.render.render(write_still=True)
