"""Topluluk modelini temiz yüzeye pişirir: sade biçim (sekil.mjs) → tek parça doku haritası (xatlas) → yüksek ağdan renk, yüzey yönü, pürüz ve ışık.
Kaynak modelin doku haritası binlerce kırıntıdan oluşur; doğrudan sadeleşince yüzey kırık cam gibi görünür."""
import os,subprocess,time,numpy as np,cv2,xatlas,yont
from PIL import Image
from scipy.spatial import cKDTree
YENI='/root/kule/yeni/'
def sekil(g,uc):
    os.makedirs(YENI,exist_ok=True);B=os.path.dirname(os.path.abspath(__file__));subprocess.run(['cp',B+'/sekil.mjs','/tmp/gltf/'],check=True);c='/tmp/gltf/_s.bin';subprocess.run(['node','--max-old-space-size=5500','sekil.mjs',g,c,str(uc)],cwd='/tmp/gltf',check=True)
    b=open(c,'rb').read();n,m=np.frombuffer(b,'<u4',2);return np.frombuffer(b,'<f4',n*3,8).reshape(-1,3).astype(float),np.frombuffer(b,'<u4',m*3,8+12*n).reshape(-1,3).astype(np.int64)
def pisir(ad,g,uc,px,h,cevir):
    """h: yüksek ağ (model.al ile aynı eksende) · cevir: ham konumu o eksene taşır"""
    o=f'{YENI}{ad}.npz'
    if os.path.exists(o) and os.path.getmtime(o)>os.path.getmtime(g):return dict(np.load(o))
    t0=time.time();P,I=sekil(g,uc);P,ters=cevir(P);I=I[:,[0,2,1]] if ters else I;a,b,c=(P[I[:,k]] for k in range(3));fn=np.cross(b-a,c-a);N=np.zeros_like(P)
    for k in range(3):np.add.at(N,I[:,k],fn)
    N=yont.nrm(N);at=xatlas.Atlas();at.add_mesh(P.astype('f4'),I.astype('u4'),N.astype('f4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=5.;co.normal_deviation_weight=1.3;po=xatlas.PackOptions();po.resolution=px;po.padding=4;po.bilinear=True;at.generate(co,po);vm,J,U=at[0];J=J.astype(np.int64);P2,N2=P[vm],N[vm]
    U=U*[at.width,at.height]/max(at.width,at.height)
    # yüksek ağdan örnekler
    n=4200000;r=np.random.default_rng(3);HP,HI,HN,HU=(h[k] for k in('P','I','N','U'));A=np.zeros(len(HI),'f4')
    for s in range(0,len(HI),1000000):q=HI[s:s+1000000];A[s:s+1000000]=np.linalg.norm(np.cross(HP[q[:,1]]-HP[q[:,0]],HP[q[:,2]]-HP[q[:,0]]),axis=1)
    k=np.cumsum(A,dtype='f8');t=np.minimum(np.searchsorted(k,(np.arange(n)+r.random(n))*k[-1]/n),len(HI)-1);u,v=r.random(n).astype('f4'),r.random(n).astype('f4');z=u+v>1;u[z]=1-u[z];v[z]=1-v[z];W=np.stack([1-u-v,u,v],1)[:,:,None];T=HI[t];S=(HP[T].astype('f4')*W).sum(1);nn=yont.nrm((HN[T].astype('f4')*W).sum(1)).astype('f4');uv=(HU[T].astype('f4')*W).sum(1)
    def al(im,m=4096):
        q=np.asarray(im.convert('RGB') if im.width<=m else im.convert('RGB').resize((m,m),Image.BOX));return q[np.clip((uv[:,1]%1*q.shape[0]).astype(int),0,q.shape[0]-1),np.clip((uv[:,0]%1*q.shape[1]).astype(int),0,q.shape[1]-1)]
    K=[al(h['renk'])];K.append(al(h['orm']) if h['orm'] else None);K.append(al(h['isik'],2048) if h['isik'] else None);dn=nn
    if h['nor']:
        m=al(h['nor']).astype('f4')/127.5-1;tv=HP[T].astype('f4');tu=HU[T].astype('f4');d1,d2=tv[:,1]-tv[:,0],tv[:,2]-tv[:,0];u1,u2=tu[:,1]-tu[:,0],tu[:,2]-tu[:,0];dt=u1[:,0]*u2[:,1]-u2[:,0]*u1[:,1];dt=np.where(np.abs(dt)<1e-14,1e-14,dt)[:,None];Tx=yont.nrm((d1*u2[:,1:]-d2*u1[:,1:])/dt);By=yont.nrm(-(d2*u1[:,:1]-d1*u2[:,:1])/dt);dn=yont.nrm(Tx*m[:,:1]+By*m[:,1:2]+nn*np.maximum(m[:,2:],.2)).astype('f4');del tv,tu,Tx,By,m
    del T,W,uv;R=.02;kd=cKDTree(np.c_[S,nn*R].astype('f4'),leafsize=24,balanced_tree=False,compact_nodes=False)
    G=np.full((px,px),-1,'i4');bb=np.zeros((px,px,2),'f4');yont._ras((U[J]*px).astype('f8'),px,G,bb);Y,X=np.nonzero(G>=0);t=G[Y,X];w=bb[Y,X];w=np.clip(np.c_[1-w.sum(1),w],0,1);w/=w.sum(1,keepdims=True);w=w[:,:,None].astype('f4');tp=(P2[J[t]].astype('f4')*w).sum(1);tn=yont.nrm((N2[J[t]].astype('f4')*w).sum(1)).astype('f4')
    D,ix=kd.query(np.c_[tp,tn*R],k=3,workers=-1);q=1/(D+4e-4)**2;q=(q/q.sum(1,keepdims=True)).astype('f4')[:,:,None];del kd
    dol=(G<0).astype('u1');_,lb=cv2.distanceTransformWithLabels(dol,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);zz=np.zeros(lb.max()+1,'i8');zz[lb[Y,X]]=np.arange(len(Y));dis=dol>0;yk=zz[lb[dis]]
    def koy(v,c=3):F=np.zeros((px,px,c),'f4');F[Y,X]=v;F[dis]=v[yk];return F
    top=lambda M:(M[ix].astype('f4')*q).sum(1);renk=koy(top(K[0])/255);orm=koy(top(K[1])/255) if K[1] is not None else np.zeros(0);isik=koy(top(K[2])/255) if K[2] is not None else np.zeros(0)
    e1=P2[J[:,1]]-P2[J[:,0]];e2=P2[J[:,2]]-P2[J[:,0]];f1=U[J[:,1]]-U[J[:,0]];f2=U[J[:,2]]-U[J[:,0]];dt=f1[:,0]*f2[:,1]-f2[:,0]*f1[:,1];dt=np.where(np.abs(dt)<1e-14,1e-14,dt)[:,None];Tx=yont.nrm((e1*f2[:,1:]-e2*f1[:,1:])/dt);By=yont.nrm(-(e2*f1[:,:1]-e1*f2[:,:1])/dt);hn=yont.nrm(top(dn));z=np.maximum((hn*tn).sum(1),.15);nor=koy(yont.nrm(np.stack([(hn*Tx[t]).sum(1),(hn*By[t]).sum(1),z],-1))*.5+.5)
    s=dict(P=P2,N=N2,U=U,I=J,renk=(renk*255).round().astype('u1'),nor=(nor*255).round().astype('u1'),orm=(orm*255).round().astype('u1'),isik=(isik*255).round().astype('u1'));np.savez(o,**s);print(ad,'pişti',len(J),'üçgen',len(P2),'köşe',at.chart_count,'parça','doluluk %.2f'%((G>=0).mean()),'sapma %.4f'%np.percentile(D[:,0],99),'%.0f sn'%(time.time()-t0),flush=True);return s
