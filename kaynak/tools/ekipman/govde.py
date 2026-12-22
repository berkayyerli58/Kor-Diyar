"""Zırh ve silah üretici: karakterin kendi gövdesini ölçer, kumaş ve plakaları o yüzeye giydirir.
Bütün biçimler ve dokular bu dosyalarda üretilir; dış kaynaklı model kullanılmaz."""
import json, numpy as np, cv2
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d
rng=np.random.default_rng(7)
def unit(v,ax=-1): return v/np.maximum(np.linalg.norm(v,axis=ax,keepdims=True),1e-9)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

class Body:
    def __init__(s,f,cls):
        d=json.load(open(f)); s.cls=cls; s.P=np.array(d['pos']);s.J=np.array(d['j']);s.W=np.array(d['w']);s.I=np.array(d['idx']).reshape(-1,3)
        s.bones=[b.replace('mixamorig:','') for b in d['bones']]; s.ibm=np.array(d['ibm']); s.names=d['bones'];s.parent=d['parent']
        s.at={b:np.linalg.inv(m.reshape(4,4).T)[:3,3] for b,m in zip(s.bones,s.ibm)}
        s.dom=s.J[np.arange(len(s.J)),s.W.argmax(1)]; s.H=s.P[:,1].max()
    def ix(s,b): return s.bones.index(b)
    def group(s,*pre): return np.isin(s.dom,[i for i,b in enumerate(s.bones) if any(b.startswith(p) for p in pre)])
    def tris(s,mask): m=mask[s.I]; return s.P[s.I[m.sum(1)>=2]]
    def tree(s,mask):
        k=np.where(mask)[0]; return cKDTree(s.P[k]),k

def rays(o,d,T,rmax=.6):
    """Işın başına gövdedeki en uzak isabet."""
    a,b,c=T[:,0],T[:,1],T[:,2]; e1=b-a; e2=c-a; out=np.full(len(o),np.nan)
    for q in range(0,len(o),256):
        O=o[q:q+256,None];D=d[q:q+256,None]; h=np.cross(D,e2[None]); det=(e1[None]*h).sum(-1); f=1/np.where(np.abs(det)<1e-12,1e-12,det)
        S=O-a[None]; u=f*(S*h).sum(-1); Q=np.cross(S,e1[None]); v=f*(D*Q).sum(-1); t=f*(e2[None]*Q).sum(-1)
        ok=(u>=-1e-4)&(v>=-1e-4)&(u+v<=1.0002)&(t>0)&(t<rmax); t=np.where(ok,t,-1).max(1); out[q:q+256]=np.where(t>0,t,np.nan)
    return out

class Tube:
    """Bir eksen boyunca ölçülmüş gövde yarıçapı."""
    def __init__(s,body,pts,mask,side=1,rows=40,cols=48,smooth=1.2,rmax=.3,up=False,centers=None):
        pts=np.array(pts,float); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]; s.len=L[-1]; s.t=np.linspace(0,s.len,rows); s.body=body;s.mask=mask;s.side=side
        C=np.stack([np.interp(s.t,L,pts[:,k]) for k in range(3)],1)
        D=np.gradient(C,axis=0); D=unit(gaussian_filter1d(D,2.2,axis=0,mode='nearest')) if len(pts)>2 else unit(D)
        z=np.array([0,0,1.]); F=unit(z-D*(D@z)[:,None]); X=np.cross(D,F); X*=np.sign((X@np.array([side,0,0])))[:,None]
        s.C,s.D,s.F,s.X=C,D,F,X; s.th=np.linspace(-np.pi,np.pi,cols,endpoint=False)
        dirs=np.cos(s.th)[None,:,None]*F[:,None]+np.sin(s.th)[None,:,None]*X[:,None]
        T=body.tris(mask); R=rays(np.repeat(C,cols,0),dirs.reshape(-1,3),T,rmax).reshape(rows,cols)
        for i in range(rows):
            r=R[i];n=np.isnan(r)
            if n.all(): continue
            if n.any(): R[i]=np.interp(s.th,s.th[~n],r[~n],period=2*np.pi)
        bad=np.isnan(R[:,0]); 
        if bad.any():
            g=np.where(~bad)[0]
            for i in np.where(bad)[0]: R[i]=R[g[np.abs(g-i).argmin()]]
        S=gaussian_filter1d(gaussian_filter1d(R,smooth,axis=1,mode='wrap'),smooth,axis=0,mode='nearest'); s.R=np.maximum(S,R-.004); s.raw=R
    def fr(s,t):
        f=np.clip(np.asarray(t)/s.len,0,1)*(len(s.t)-1); i=np.minimum(f.astype(int),len(s.t)-2); return i,f-i
    def r(s,t,th):
        i,a=s.fr(t); g=((np.asarray(th)+np.pi)/(2*np.pi)%1)*len(s.th); j=g.astype(int)%len(s.th); b=g-np.floor(g); k=(j+1)%len(s.th)
        return (s.R[i,j]*(1-b)+s.R[i,k]*b)*(1-a)+(s.R[i+1,j]*(1-b)+s.R[i+1,k]*b)*a
    def pos(s,t,th,r):
        i,a=s.fr(t); m=lambda A:A[i]*(1-a)[...,None]+A[i+1]*a[...,None]
        ex=np.asarray(t)-np.clip(t,0,s.len)
        return m(s.C)+m(s.D)*ex[...,None]+(np.cos(th)*r)[...,None]*unit(m(s.F))+(np.sin(th)*r)[...,None]*unit(m(s.X))

class Model:
    def __init__(s,body,seed=1): s.b=body; s.parts=[]; s.seed=seed; s.trees={}
    def near(s,P,mask,key,k=8):
        if key not in s.trees: s.trees[key]=s.b.tree(mask)
        T,ids=s.trees[key]; d,q=T.query(P.reshape(-1,3),k=k); w=1/(d+.004)**2; w/=w.sum(1,keepdims=True); A=np.zeros((len(d),len(s.b.bones)))
        for n in range(k):
            for c in range(4): np.add.at(A,(np.arange(len(d)),s.b.J[ids[q[:,n]],c]),w[:,n]*s.b.W[ids[q[:,n]],c])
        # komşu uzuvdan sızan ağırlıklar ayıklanır (kol altı, kalça yanı)
        for i,b in enumerate(s.b.bones):
            arm=any(x in b for x in ('Arm','Hand')); leg=any(x in b for x in ('UpLeg','Leg','Foot','Toe'))
            if key=='t': A[:,i]*=0 if ('ForeArm' in b or 'Hand' in b) else .22 if arm else .55 if leg else 1
            elif 'arm' in key: A[:,i]*=0 if leg or b=='Hips' else .35 if 'Spine' in b else 1
            elif 'leg' in key: A[:,i]*=0 if arm or 'Spine' in b or 'Shoulder' in b else 1
        return A/np.maximum(A.sum(1,keepdims=True),1e-9)
    def bone(s,P,**w):
        A=np.zeros((P.reshape(-1,3).shape[0],len(s.b.bones)))
        for k,v in w.items(): A[:,s.b.ix(k)]+=np.broadcast_to(np.asarray(v).reshape(-1),(A.shape[0],)) if np.ndim(v) else v
        return A/np.maximum(A.sum(1,keepdims=True),1e-6)
    def grid(s,P,UV,A,paint,out=None,closed=False,flip=None,two=False):
        """P[n,m,3], UV metre; out: dış yön (n,m,3)."""
        n,m=P.shape[:2]; i=np.arange(n-1)[:,None]*m+np.arange(m-1)[None]; q=np.stack([i,i+m,i+1,i+1,i+m,i+m+1],-1).reshape(-1,3)
        N=np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1))
        if closed: 
            du=np.gradient(np.concatenate([P[:,-2:-1],P,P[:,1:2]],1),axis=1)[:,1:-1]; N=np.cross(np.gradient(P,axis=0),du)
        N=unit(N); z=np.linalg.norm(N,axis=2)<.5
        for i in range(n): # kutup sıraları komşu normalini alır
            if z[i].any(): j=i+1 if i<n//2 else i-1; N[i][z[i]]=N[j][z[i]]
        if out is not None and (N*out).sum()<0: N=-N
        v=P.reshape(-1,3); fn=np.cross(v[q[:,1]]-v[q[:,0]],v[q[:,2]]-v[q[:,0]])
        if (fn*N.reshape(-1,3)[q[:,0]]).sum()<0: q=q[:,::-1]
        s.parts.append(dict(P=v,N=N.reshape(-1,3),UV=UV.reshape(-1,2),A=A,I=q,paint=paint)); return s.parts[-1]
    def trim(s,line,A,paint,r=.005,out=None,sides=6,closed=False,squash=1.):
        """Kenar boyunca kıvrılmış şerit (kalınlık hissi)."""
        line=np.asarray(line);n=len(line)
        T=unit(np.gradient(line,axis=0)) if not closed else unit(np.roll(line,-1,0)-np.roll(line,1,0))
        o=out if out is not None else np.tile([0,0,1.],(n,1)); o=unit(o-T*(o*T).sum(1,keepdims=True)); b=np.cross(T,o)
        a=np.linspace(0,2*np.pi,sides+1); P=line[:,None]+(np.cos(a)[None,:,None]*o[:,None]*squash+np.sin(a)[None,:,None]*b[:,None])*r
        if closed: P=np.concatenate([P,P[:1]],0); A=np.concatenate([A,A[:1]],0); line=np.concatenate([line,line[:1]],0)
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))]
        UV=np.stack(np.broadcast_arrays(L[:,None],a[None]*r),-1); N=P-line[:,None]
        return s.grid(P,UV,np.repeat(A,sides+1,0),paint,out=N,closed=True)
    def plate(s,P,A,paint,edge=None,edge_r=.0045,out=None,edges='tblr',cx=None):
        n,m=P.shape[:2]; du=np.linalg.norm(np.diff(P,axis=1),axis=2); dv=np.linalg.norm(np.diff(P,axis=0),axis=2)
        U=np.concatenate([np.zeros((n,1)),np.cumsum(du,1)],1); U=U-U[:,-1:]/2; U=U/np.maximum(np.ptp(U,1)[:,None],1e-6)*np.ptp(U,1).max() ; V=np.concatenate([np.zeros((1,m)),np.cumsum(dv,0)],0).mean(1)[:,None]*np.ones((1,m))
        g=s.grid(P,np.stack([U-U.min(),V],-1),A,paint,out=out)
        if edge is not None:
            N=g['N'].reshape(n,m,3); B=A.reshape(n,m,-1)
            E=[]
            if 't' in edges:E.append((P[0],B[0],N[0]))
            if 'b' in edges:E.append((P[-1],B[-1],N[-1]))
            if 'l' in edges:E.append((P[:,0],B[:,0],N[:,0]))
            if 'r' in edges:E.append((P[:,-1],B[:,-1],N[:,-1]))
            for l,a,o in E: s.trim(l,a,edge,edge_r,out=o)
        return g
    def stud(s,c,o,A,paint,r=.007,h=.6,seg=8):
        """Perçin, boncuk veya taş."""
        o=unit(np.asarray(o,float)); x=unit(np.cross(o,[.3,.9,.2])); y=np.cross(o,x); f=np.linspace(0,np.pi/2,4); a=np.linspace(0,2*np.pi,seg+1)
        P=c+(np.cos(f)[:,None,None]*(np.cos(a)[None,:,None]*x+np.sin(a)[None,:,None]*y)+np.sin(f)[:,None,None]*o*h)*r
        UV=np.stack(np.broadcast_arrays(a[None]*r,f[:,None]*r),-1); s.grid(P,UV,np.repeat(A.reshape(1,-1),P.shape[0]*P.shape[1],0),paint,out=P-c,closed=True)
    def spike(s,c,d,A,paint,r=.012,l=.06,seg=8,bend=None,rows=7,flat=1.):
        """Boynuz, diken veya kristal."""
        d=unit(np.asarray(d,float)); x=unit(np.cross(d,[.21,.4,.9])); y=np.cross(d,x); t=np.linspace(0,1,rows); a=np.linspace(0,2*np.pi,seg+1); B=np.zeros(3) if bend is None else np.asarray(bend,float)
        ax=c+d*l*t[:,None]+B*(t**2)[:,None]; R=r*(1-t)**.75; R[-1]=.0004
        P=ax[:,None]+(np.cos(a)[None,:,None]*x+np.sin(a)[None,:,None]*y*flat)*R[:,None,None]
        UV=np.stack(np.broadcast_arrays(a[None]*r,t[:,None]*l),-1); s.grid(P,UV,np.repeat(A.reshape(1,-1),P.shape[0]*P.shape[1],0),paint,out=P-ax[:,None],closed=True)
    def raw(s,mask,off,paint,A=None,smooth=0):
        """Gövdenin kendi yüzeyi (ayak gibi karmaşık yerler)."""
        b=s.b; f=b.I[mask[b.I].all(1)]; k,inv=np.unique(f,return_inverse=True); I=inv.reshape(-1,3); P=b.P[k]
        # aynı konumdaki köşeler ortak normal kullanır, dikiş açılmaz
        _,g=np.unique(np.round(P,5),axis=0,return_inverse=True); g=g.reshape(-1); fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); N=np.zeros((g.max()+1,3))
        for c in range(3): np.add.at(N,g[I[:,c]],fn)
        if smooth: # parmak gibi ince ayrıntıları çizme yüzeyine yumuşatır
            n=g.max()+1; G=np.zeros((n,3)); G[g]=P; E=np.unique(np.sort(np.concatenate([g[I[:,[0,1]]],g[I[:,[1,2]]],g[I[:,[2,0]]]]),1),axis=0); dg=np.bincount(E.reshape(-1),minlength=n)[:,None]
            low=ss(.10,.05,G[:,1])[:,None]
            for _ in range(smooth):
                L=np.zeros_like(G); np.add.at(L,E[:,0],G[E[:,1]]); np.add.at(L,E[:,1],G[E[:,0]]); G=G+(L/np.maximum(dg,1)-G)*.6*low
            P=G[g]; fn=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); N[:]=0
            for c in range(3): np.add.at(N,g[I[:,c]],fn)
        N=unit(N)[g]; Q=P+N*off; Q[:,1]=np.maximum(Q[:,1],-.004); W=np.zeros((len(k),len(b.bones)))
        for c in range(4): np.add.at(W,(np.arange(len(k)),b.J[k,c]),b.W[k,c])
        UV=np.stack([np.arctan2(Q[:,0]-Q[:,0].mean(),Q[:,2]-Q[:,2].mean())*.05,Q[:,1]],1); UV-=UV.min(0)
        s.parts.append(dict(P=Q,N=N,UV=UV,A=W,I=I,paint=paint))
