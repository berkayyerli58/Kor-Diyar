"""Karakterin çevresinde dolanan duman ejderhası. Düz bir eksen boyunca kurulur; oyundaki gölgelendirici onu yörüngeye büker.
Konum: x = burundan kuyruğa boy (baş eksi yönde), y = sırt, z = yan (metre). UV: (boy, çevre). COLOR_0: baş dokusunun açıklığı.
python3 ejder_ruh.py  → oyun/assets/efekt/ejder_ruh.glb"""
import numpy as np,json,struct,os,bpy
U=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
P,N,T,C_,I=[],[],[],[],[];say=0
def ekle(p,n,t,c,i):
    global say
    P.append(p);N.append(U(n));T.append(t);C_.append(np.broadcast_to(c,(len(p),)).astype(float));I.append(i+say);say+=len(p)
def boru(L,r,m=8,c=.4,kapak=True,yas=1.):
    L=np.asarray(L,float);r=np.asarray(r,float);n=len(L);t=U(np.gradient(L,axis=0));o=np.array([0,1.,.02]) if abs(t[n//2]@[0,1,0])<.8 else np.array([.1,.0,1.]);y=U(o-t*(t@o)[:,None]);x=np.cross(t,y);a=np.linspace(0,2*np.pi,m+1);d=np.cos(a)[None,:,None]*x[:,None]*yas+np.sin(a)[None,:,None]*y[:,None];p=L[:,None]+d*r[:,None,None];g=np.arange(n*(m+1)).reshape(n,m+1);q=np.concatenate([np.stack([g[:-1,:-1],g[1:,:-1],g[:-1,1:]],-1).reshape(-1,3),np.stack([g[:-1,1:],g[1:,:-1],g[1:,1:]],-1).reshape(-1,3)]);ekle(p.reshape(-1,3),d.reshape(-1,3),np.stack([p[...,0],np.broadcast_to(a/(2*np.pi),(n,m+1))],-1).reshape(-1,2),c,q)
BOY=3.9;R=lambda s:.030+.062*np.sin(np.pi*np.clip(s*.92+.20,0,1))**1.1*np.clip((1-s)/.72,0,1)**.8
# gövde
s=np.linspace(0,1,84);boru(np.stack([s*BOY,.012*np.sin(s*9),0*s],1),np.maximum(R(s)*np.clip((1-s)*9,0,1)+.001,.001),12,.42)
# sırt yelesi: üst üste binen kıvrık dikenler
for k,u in enumerate(np.linspace(.0,.965,46)):
    r=R(u);h=(.075+.030*np.sin(k*2.1))*(1-.55*u);x=u*BOY;q=np.linspace(0,1,5);L=np.stack([x+q**1.4*h*1.15,r*.86+h*np.sin(q*1.25),0*q],1);w=.030*(1-.5*u)*(1-q)**.8+.0006;p=np.concatenate([L-[1,0,0]*w[:,None]*.9,L+[1,0,0]*w[:,None]*.9]);n=np.tile([0,.25,1.],(10,1));g=np.arange(4);ekle(p,n,np.stack([p[:,0],np.full(10,.25)],1),.62,np.concatenate([np.stack([g,g+5,g+1],1),np.stack([g+1,g+5,g+6],1)]))
# kuyruk tüyü
for a in np.linspace(-1.1,1.1,7):q=np.linspace(0,1,8);boru(np.stack([BOY*.95+q*.34,np.sin(a)*q**1.3*.17,np.cos(a*2)*.02*q],1),.010*(1-q)**.7+.0006,5,.6)
# dört ayak: uyluk, bacak, üç pençe
for u in(.24,.60):
    for z in(-1,1):
        r=R(u);k=np.array([u*BOY,-r*.35,z*r*.75]);d=k+[.10,-.075,z*.070];b=d+[-.095,-.075,z*.020];boru([k,(k+d)/2+[0,.012,z*.008],d],[.034,.030,.020],7,.4);boru([d,(d+b)/2,b],[.021,.015,.013],7,.4)
        for q in(-1,0,1):e=b+[-.050,-.010,q*.026];boru([b,e,e+[-.020,-.034,q*.008]],[.010,.008,.0008],5,.85)
        boru([b,b+[.028,-.006,0],b+[.040,-.030,0]],[.009,.007,.0008],5,.85)
        boru([d,d+[.05,.02,z*.02],d+[.11,.055,z*.03]],[.012,.008,.0008],5,.6)
# baş: ejder.npz sadeleştirilir, dokusunun açıklığı köşe rengine geçer
d=np.load('/root/isler/kostum/parca/ejder.npz');V,F,Uv,col=d['P'],d['I'],d['U'],d['col'];me=bpy.data.meshes.new('b');me.from_pydata(V.tolist(),[],F.tolist());uv=me.uv_layers.new(name='u');uv.data.foreach_set('uv',Uv.reshape(-1).astype(np.float32));o=bpy.data.objects.new('b',me);bpy.context.scene.collection.objects.link(o);m=o.modifiers.new('d','DECIMATE');m.ratio=3600/len(F);e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();e.calc_loop_triangles();v=np.array([w.co for w in e.vertices]);f=np.array([t.vertices for t in e.loop_triangles]);vu=np.zeros((len(v),2))
for t in e.loop_triangles:
    for k in t.loops:vu[e.loops[k].vertex_index]=e.uv_layers[0].data[k].uv
c=col[np.clip((vu[:,1]%1*2048).astype(int),0,2047),np.clip((vu[:,0]%1*2048).astype(int),0,2047)].astype(float)/255;L=c.max(1);goz=np.hypot((v[:,0]+.421)*.9,v[:,1]-.281)<.026
nn=np.zeros_like(v);a=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);[np.add.at(nn,f[:,k],a) for k in range(3)];k=.64;p=np.stack([(v[:,0]+.075)*k,(v[:,1]-.262)*k,v[:,2]*k],1);bz=np.linalg.norm(nn,axis=1)<1e-12;nn[bz]=[0,1,0];ekle(p,nn,np.stack([p[:,0],np.full(len(p),.5)],1),np.where(goz,1.,L*.86),f)
# bıyıklar
for z in(-1,1):q=np.linspace(0,1,16);boru(np.stack([-.275+q*.62,-.030+.10*np.sin(q*4.2)*q-.02*q,z*(.030+.13*np.sin(q*2.4))],1),.0055*(1-q)**.6+.0005,5,.75)
P,N,T,C_,I=[np.concatenate(q) for q in(P,N,T,C_,I)];O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../oyun/assets/efekt/');os.makedirs(O,exist_ok=True);buf=bytearray();vi,ac=[],[]
def acc(a,ct,ty,tg,mm=0,nrm=0):
    while len(buf)%4:buf.append(0)
    vi.append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes,target=tg));buf.extend(a.tobytes());d=dict(bufferView=len(vi)-1,componentType=ct,count=len(a),type=ty)
    if mm:d['min'],d['max']=a.min(0).tolist(),a.max(0).tolist()
    if nrm:d['normalized']=True
    ac.append(d);return len(ac)-1
C4=np.repeat((np.clip(C_,0,1)*255).astype(np.uint8)[:,None],4,1);C4[:,3]=255
at=dict(POSITION=acc(P.astype('<f4'),5126,'VEC3',34962,1),NORMAL=acc(N.astype('<f4'),5126,'VEC3',34962),TEXCOORD_0=acc(T.astype('<f4'),5126,'VEC2',34962),COLOR_0=acc(C4,5121,'VEC4',34962,0,1));ix=acc(I.reshape(-1).astype('<u2'),5123,'SCALAR',34963)
while len(buf)%4:buf.append(0)
j=dict(asset=dict(version='2.0',generator='Kor Diyar ejder_ruh'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name='KDEjderRuh',mesh=0)],materials=[dict(name='KDEjderRuh',doubleSided=True)],meshes=[dict(name='KDEjderRuh',primitives=[dict(attributes=at,indices=ix,material=0)])],accessors=ac,bufferViews=vi,buffers=[dict(byteLength=len(buf))]);t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(O+'ejder_ruh.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(buf))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(buf),0x004E4942)+bytes(buf));print('köşe',len(P),'üçgen',len(I),'KB',(len(buf)+len(t))//1024,P.min(0).round(2),P.max(0).round(2))
