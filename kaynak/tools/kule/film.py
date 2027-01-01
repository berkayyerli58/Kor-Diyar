"""Hızlı hareket şeridi (yazılımla çizim): python3 film.py model.glb çıktı.jpg klip1 klip2 … [n=8] — her satır bir klip."""
import numpy as np,json,struct,cv2,sys
from numba import njit
@njit(cache=True,fastmath=True)
def ras(V,UV,F,L,T,W,H,img,zb):
    th,tw=T.shape[:2]
    for f in range(len(F)):
        a,b,c=F[f];ax,ay,az=V[a];bx,by,bz=V[b];cx,cy,cz=V[c];d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
        if d>=0:continue
        for y in range(max(0,int(min(ay,by,cy))),min(H-1,int(max(ay,by,cy))+1)+1):
            for x in range(max(0,int(min(ax,bx,cx))),min(W-1,int(max(ax,bx,cx))+1)+1):
                v=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/d;w=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/d;u=1-v-w
                if u<0 or v<0 or w<0:continue
                z=u*az+v*bz+w*cz
                if z<zb[y,x]:
                    zb[y,x]=z;s=UV[a,0]*u+UV[b,0]*v+UV[c,0]*w;t=UV[a,1]*u+UV[b,1]*v+UV[c,1]*w;l=L[a]*u+L[b]*v+L[c]*w;p=T[min(th-1,max(0,int(t*th))),min(tw-1,max(0,int(s*tw)))]
                    for k in range(3):img[y,x,k]=min(255.,p[k]*l+p[3+k])
def oku(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def ac(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4',5122:'<i2'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];r=np.frombuffer(B,t,a['count']*k,v['byteOffset']).reshape(-1,k).astype('f8');return r/({'u1':255,'<i2':32767}.get(t,1) if a.get('normalized') else 1)
    im=lambda i:cv2.imdecode(np.frombuffer(B,'u1',j['bufferViews'][j['images'][i]['bufferView']]['byteLength'],j['bufferViews'][j['images'][i]['bufferView']]['byteOffset']),1)
    return j,ac,im
def qm(q):x,y,z,w=q.T;return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1).reshape(-1,3,3)
class Film:
    def __init__(s,f):
        j,ac,im=oku(f);s.j=j;p=j['meshes'][0]['primitives'][0];a=p['attributes'];s.V=ac(a['POSITION']);s.N=ac(a['NORMAL']);s.UV=ac(a['TEXCOORD_0']);s.J=ac(a['JOINTS_0']).astype(int);s.W=ac(a['WEIGHTS_0']);s.F=ac(p['indices']).reshape(-1,3).astype(int);t=cv2.resize(im(0),(2048,2048),interpolation=cv2.INTER_AREA).astype('f4');e=cv2.resize(im(3),(2048,2048)).astype('f4') if len(j['images'])>3 else t*0;s.T=np.dstack([t,e*1.2]).astype('f4');s.nb=len(j['skins'][0]['joints']);nd=j['nodes'];s.tr=np.array([n.get('translation',[0,0,0]) for n in nd[:s.nb]]);s.pa=np.full(s.nb,-1)
        for i,n in enumerate(nd[:s.nb]):
            for c in n.get('children',[]):s.pa[c]=i
        s.ib=ac(j['skins'][0]['inverseBindMatrices'])[:,12:15];s.an={x['name']:x for x in j.get('animations',[])};s.ac=ac
    def poz(s,kl,u):
        R=np.tile(np.eye(3),(s.nb,1,1));T=s.tr.copy();A=s.an[kl];T_=s.ac(A['samplers'][0]['input']).ravel();t=u*T_[-1]
        for c in A['channels']:
            o=s.ac(A['samplers'][c['sampler']]['output']);i=min(len(T_)-2,int(np.searchsorted(T_,t,'right'))-1);i=max(0,i);f=(t-T_[i])/(T_[i+1]-T_[i]);v=o[i]*(1-f)+o[i+1]*f;k=c['target']['node']
            if c['target']['path']=='rotation':R[k]=qm((v/np.linalg.norm(v))[None])[0]
            else:T[k]=v
        X=np.zeros((s.nb,3));G=R.copy()
        for i in range(s.nb):
            q=s.pa[i]
            if q>=0:G[i]=G[q]@R[i];X[i]=X[q]+G[q]@T[i]
            else:X[i]=T[i]
        K=X+np.einsum('nij,nj->ni',G,s.ib);V=sum(s.W[:,k,None]*(np.einsum('nij,nj->ni',G[s.J[:,k]],s.V)+K[s.J[:,k]]) for k in range(4));N=sum(s.W[:,k,None]*np.einsum('nij,nj->ni',G[s.J[:,k]],s.N) for k in range(4));return V,N,X
    def kare(s,V,N,W=260,H=260,yaw=.6,ol=None,c=None,egim=.18):
        cy,sy=np.cos(yaw),np.sin(yaw);M=np.array([[cy,0,-sy],[0,1,0],[sy,0,cy]]);ce,se=np.cos(egim),np.sin(egim);M=np.array([[1,0,0],[0,ce,-se],[0,se,ce]])@M;P=(V-c)@M.T;n=N@M.T;l=.55+1.25*np.maximum(0,n@np.array([.45,.55,.70]))+.9*np.maximum(0,n@np.array([-.85,.35,-.4]))+.15;img=np.full((H,W,3),(58,52,48),'f4');g=(np.array([0,0,0])-c);gy=H*.5-(g@M.T)[1]*ol;img[int(min(H-1,max(0,gy))):]=(40,38,36);zb=np.full((H,W),1e9,'f4');S=np.stack([W/2+P[:,0]*ol,H*.5-P[:,1]*ol,-P[:,2]],1);ras(S.astype('f4'),s.UV.astype('f4'),s.F,(l*1.35).astype('f4'),s.T,W,H,img,zb);return img.clip(0,255).astype('u1')
def serit(f,out,kl,n=8,W=230,H=230,yaw=.75):
    F=Film(f);b=F.j['scenes'][0]['extras']['kule'];h=b['boy'];ol=H/(max(h,b['en']*1.5,np.abs(F.V[:,2]).max()*1.25)*1.35);sat=[]
    for k in kl:
        k,*y=k.split('@');y=float(y[0]) if y else yaw;r=[]
        for i in range(n):V,N,X=F.poz(k,i/(n-1) if k not in('idle','walk','run') else i/n);c=np.array([0,h*.48,0]);im=F.kare(V,N,W,H,y,ol,c);cv2.putText(im,f'{k} {i/(n-1):.2f}',(5,13),0,.38,(210,210,210),1,cv2.LINE_AA);r.append(im)
        sat.append(np.hstack(r))
    cv2.imwrite(out,np.vstack(sat),[1,86])
if __name__=='__main__':serit(sys.argv[1],sys.argv[2],sys.argv[3:])
