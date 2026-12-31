"""Yalın GLB okuma, doku ve hızlı yazılımsal görüntü (numpy). Eksenler: x sağ, y yukarı, z ileri."""
import json,struct,io,numpy as np
from PIL import Image
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def oku(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
    def ac(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);c=NC[a['type']];t=CT[a['componentType']]
        z=np.dtype(t).itemsize*c;s=v.get('byteStride') or z;q=np.frombuffer(B,np.uint8,(a['count']-1)*s+z,o)
        return np.lib.stride_tricks.as_strided(q,(a['count'],z),(s,1)).copy().view(t).reshape(-1,c)
    def im(i):v=g['bufferViews'][g['images'][i]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(B[o:o+v['byteLength']]))
    p=g['meshes'][0]['primitives'][0];A=p['attributes'];m=g['materials'][p['material']];T=lambda t:im(g['textures'][t['index']]['source']) if t else None;pb=m.get('pbrMetallicRoughness',{})
    # düğüm dönüşümü
    M=np.eye(4)
    for q in g['nodes']:
        if 'mesh' in q:
            if 'matrix' in q:M=np.array(q['matrix']).reshape(4,4).T
            else:
                x,y,z,w=q.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M[:3,:3]=R*np.array(q.get('scale',[1,1,1]));M[:3,3]=q.get('translation',[0,0,0])
    P=ac(A['POSITION'])@M[:3,:3].T+M[:3,3];N=ac(A['NORMAL'])@M[:3,:3].T;N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    return dict(P=P,N=N,U=ac(A['TEXCOORD_0']),I=ac(p['indices']).reshape(-1,3).astype(np.int64),renk=T(pb.get('baseColorTexture')),orm=T(pb.get('metallicRoughnessTexture')),nor=T(m.get('normalTexture')),isik=T(m.get('emissiveTexture')),mat=m)
def ornek(P,I,N,U,n=500000,seed=1):
    r=np.random.default_rng(seed);a,b,c=(P[I[:,k]] for k in range(3));A=np.linalg.norm(np.cross(b-a,c-a),axis=1);t=r.choice(len(I),n,p=A/A.sum());u,v=r.random(n),r.random(n);k=u+v>1;u[k]=1-u[k];v[k]=1-v[k];w=1-u-v
    f=lambda X:X[I[t,0]]*w[:,None]+X[I[t,1]]*u[:,None]+X[I[t,2]]*v[:,None]
    return f(P),f(N),f(U),t
def bak(S,N,C,yon,px=480,sinir=None,bg=(150,156,166)):
    """S noktalar, yon: 'yan' (+x'ten bakar, ileri sola), 'on','ust' ya da açı (yaw,pitch). Dönüş: PIL ve 2B izdüşüm işlevi"""
    if yon=='yan':R=np.array([[0,0,-1],[0,1,0],[1,0,0]],float)
    elif yon=='on':R=np.eye(3)
    elif yon=='ust':R=np.array([[1,0,0],[0,0,-1],[0,1,0]],float)
    else:
        a,p=yon;ca,sa,cp,sp=np.cos(a),np.sin(a),np.cos(p),np.sin(p);R=np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@np.array([[ca,0,-sa],[0,1,0],[sa,0,ca]])
    lo,hi=sinir;c=(lo+hi)/2;s=px/((hi-lo).max()*1.06);Q=(S-c)@R.T;x=(Q[:,0]*s+px/2).astype(int);y=(px/2-Q[:,1]*s).astype(int);k=(x>=0)&(x<px)&(y>=0)&(y<px);o=np.argsort(Q[k,2]);x,y=x[k][o],y[k][o]
    n=N[k][o]@R.T;l=np.clip(n@np.array([.35,.6,.72]),0,1)*.85+.35;im=np.full((px,px,3),bg,np.uint8);im[y,x]=np.clip(C[k][o]*l[:,None],0,255).astype(np.uint8)
    return Image.fromarray(im),lambda q:((np.asarray(q)-c)@R.T)[...,:2]*[s,-s]+px/2
def renkler(im,U):
    a=np.asarray(im.convert('RGB').resize((1024,1024)));return a[(U[:,1]%1*1023).astype(int),(U[:,0]%1*1023).astype(int)].astype(float)*1.25
