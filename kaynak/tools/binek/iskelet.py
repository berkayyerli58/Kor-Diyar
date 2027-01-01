"""Voksel jeodeziği ile bacak merkez çizgisi, iskelet ve köşe ağırlıkları."""
import numpy as np;from scipy import ndimage as nd;from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import dijkstra
import glb;from nokta import N as NOK
class Vok:
    def __init__(s,d,coz=.0115,kp=2):
        P,I=d['P'],d['I'];s.lo=P.min(0)-coz*3;L=(P.max(0)-P.min(0)).max();s.h=h=L*coz/1.9*1.0;s.lo=P.min(0)-h*3;n=np.ceil((P.max(0)-s.lo)/h).astype(int)+4
        S,_,_,_=glb.ornek(P,I,d['N'],d['U'],1600000);V=np.zeros(n,bool);k=((S-s.lo)/h).astype(int);V[tuple(k.T)]=1;k=((P-s.lo)/h).astype(int);V[tuple(k.T)]=1;s.yuz=V
        kap=nd.binary_closing(V,iterations=kp) if kp else V;dol=nd.binary_fill_holes(kap)
        for a in range(3):# dilim dilim doldurma: küçük delikler gövdeyi boşaltmasın
            f=np.zeros_like(dol)
            for i in range(n[a]):q=[slice(None)]*3;q[a]=i;f[tuple(q)]=nd.binary_fill_holes(kap[tuple(q)])
            dol=dol|f if a==1 else dol
        s.V=V|dol;s.dt=nd.distance_transform_edt(s.V);s.no=-np.ones(n,int);s.idx=np.argwhere(s.V);s.no[tuple(s.idx.T)]=np.arange(len(s.idx));s.m=len(s.idx)
        R,C,W=[],[],[]
        for dx in(-1,0,1):
            for dy in(-1,0,1):
                for dz in(-1,0,1):
                    if (dx,dy,dz)<=(0,0,0):continue
                    q=s.idx+[dx,dy,dz];ok=((q>=0)&(q<n)).all(1);a=np.arange(s.m)[ok];b=s.no[tuple(q[ok].T)];k=b>=0;R.append(a[k]);C.append(b[k]);W.append(np.full(k.sum(),(dx*dx+dy*dy+dz*dz)**.5))
        s.R,s.C,s.W=map(np.concatenate,(R,C,W));s.dts=s.dt[tuple(s.idx.T)]
        s.G=s.graf(np.ones(s.m));s.Gm=s.graf(1/(s.dts**1.6))
    def graf(s,mal):w=s.W*(mal[s.R]+mal[s.C])/2;return coo_matrix((np.r_[w,w],(np.r_[s.R,s.C],np.r_[s.C,s.R])),(s.m,s.m)).tocsr()
    def en(s,p):q=(np.asarray(p)-s.lo)/s.h-.5;return int(((s.idx-q)**2).sum(1).argmin())
    def xyz(s,i):return s.lo+(s.idx[i]+.5)*s.h
    def yol(s,a,b):
        a,b=s.en(a),s.en(b);_,o=dijkstra(s.Gm,directed=False,indices=a,return_predecessors=True);L=[b]
        while L[-1]!=a and L[-1]>=0:L.append(o[L[-1]])
        return s.xyz(np.array(L[::-1]))
def boylar(L):q=np.linalg.norm(np.diff(L,axis=0),axis=1);c=np.r_[0,np.cumsum(q)];return c/c[-1],c[-1]
def nok(L,t):c,_=boylar(L);return np.array([np.interp(t,c,L[:,k]) for k in range(3)])
def yumusat(L,n=5):
    for _ in range(n):L=np.r_[L[:1],(L[:-2]+2*L[1:-1]+L[2:])/4,L[-1:]]
    return L
def ayaklar(d,adet,esik=.05):
    P=d['P'];H=P[:,1].max();S,_,_,_=glb.ornek(P,d['I'],d['N'],d['U'],400000)
    for e in (esik,.04,.07,.03,.09):
        q=S[S[:,1]<H*e];h=.012*(P.max(0)-P.min(0)).max()/1.0;g=((q[:,[0,2]]-P.min(0)[[0,2]])/h).astype(int);A=np.zeros(g.max(0)+3,bool);A[tuple(g.T+1)]=1;A=nd.binary_dilation(A,iterations=1);l,n=nd.label(A);k=l[tuple(g.T+1)];b=np.bincount(k);L=[q[k==i] for i in np.argsort(-b) if i>0 and b[i]>.02*len(q)]
        if len(L)>=adet:return L[:adet]
    return L
def dortayak(d,v,s,ad):
    P=d['P'];H=P[:,1].max();B={};man=s.get('bacak',{});F=[f for f in ayaklar(d,8 if 'ayakz' in s else 4) if f[:,2].mean()>s.get('ayakz',-9)]
    for q in man.values():# elle verilen bacakların ayakları çıkar
        if F:
            i=min(range(len(F)),key=lambda i:np.hypot(*(F[i].mean(0)-q[-1])[[0,2]]))
            if np.hypot(*(F[i].mean(0)-q[-1])[[0,2]])<.2:F.pop(i)
    F=F[:4-len(man)]
    for k,(x,z_) in s.get('ayak',{}).items():# yanlış algılanan ayağın yeri elle verilir
        i=min(range(len(F)),key=lambda i:np.hypot(F[i][:,0].mean()-x,F[i][:,2].mean()-z_));S,_,_,_=glb.ornek(P,d['I'],d['N'],d['U'],200000,7);F[i]=S[(S[:,1]<H*.06)&(np.hypot(S[:,0]-x,(S[:,2]-z_)*.7)<.13)]
    while len(F)<4-len(man):# birleşik iki ayak: en geniş küme ikiye bölünür
        i=max(range(len(F)),key=lambda i:np.ptp(F[i][:,0])+np.ptp(F[i][:,2]));f=F.pop(i);c=f[[np.argmin(f[:,0]*2+f[:,2]*0),np.argmax(f[:,0]*2)]]
        for _ in range(12):k=((f[:,None,[0,2]]-c[None][:,:,[0,2]])**2).sum(2).argmin(1);c=np.array([f[k==j].mean(0) for j in(0,1)])
        F+=[f[k==0],f[k==1]]
    M=[f.mean(0) for f in F];kz,oz=s['kal'][0],s['omz'][0]
    # her ayak: ön/arka ve sağ/sol ataması, toplam uzaklık en küçük
    import itertools;yer=[k for k in('onL','onR','arL','arR') if k not in man];hed={'onL':(.13,oz),'onR':(-.13,oz),'arL':(.13,kz),'arR':(-.13,kz)}
    en=(1e9,None)
    for p in itertools.permutations(range(len(M)),min(len(yer),len(M))):
        t=sum((M[i][2]-hed[k][1])**2+2*(M[i][0]-hed[k][0])**2 for i,k in zip(p,yer))
        if t<en[0]:en=(t,p)
    ey={k:i for i,k in zip(en[1],yer)}
    for k in('onL','onR','arL','arR'):
        if k in man:B[k]=np.array(man[k],float);continue
        f=F[ey[k]];sx=1 if k[2]=='L' else -1;on=k[:2]=='on';jz,jy=s['omz'] if on else s['kal'];hx=np.clip(abs(f[:,0].mean()),.04,.2)*.75*sx*(P.max(0)-P.min(0))[2]/1.9
        ust=np.array([hx,jy,jz]);tb=np.array([f[:,0].mean(),min(.05*H,f[:,1].max()),np.quantile(f[:,2],.35)]);L=yumusat(v.yol(tb,ust))[::-1]# üstten alta
        c,_=boylar(L);Y=lambda y:L[np.argmin(np.abs(L[:,1]-y))]
        J3=Y(jy*(.13 if s['tur']=='at' else .10));t3=c[np.argmin(np.abs(L-J3).sum(1))]
        # iki ara eklem: çizgiye en iyi oturan kırık çizgi, varsayılan orana yakın
        o1,o2=(.42,.72) if on else (.40,.70);G=np.array([nok(L,t) for t in np.linspace(0,t3,40)]);en=(1e9,)
        for i in range(12,24):
            for j in range(i+6,36):
                h=0
                for a,b in((0,i),(i,j),(j,39)):
                    x,y=G[a],G[b];w=y-x;t=np.clip(((G[a:b+1]-x)@w)/(w@w+1e-9),0,1);h+=((G[a:b+1]-x-t[:,None]*w)**2).sum()
                h=h/len(G)/jy**2+0.006*((i/39-o1)**2+(j/39-o2)**2)
                if h<en[0]:en=(h,i,j)
        uc=np.array([f[:,0].mean(),.0,np.quantile(f[:,2],.97)]);B[k]=np.array([ust,G[en[1]],G[en[2]],J3,[uc[0],min(.03*H,J3[1]*.5),uc[2]]])
    return B
def kur(d,ad,v=None):
    s=NOK[ad];v=v or Vok(d);K=[];# (ad, üst, baş, uç)
    def zin(adlar,nokta,ust):
        for i,a in enumerate(adlar):K.append([a,ust,np.array(nokta[i],float),np.array(nokta[i+1],float)]);ust=a
        return ust
    if s['tur']=='bocek':
        g=s['govde'];K.append(['hips',None,np.array(g[0],float),np.array(g[1],float)]);K.append(['spine2','hips',np.array(g[1],float),np.array(g[2],float)])
        if 'karin' in s:K.append(['karin','hips',*map(lambda q:np.array(q,float),s['karin'])])
        F=ayaklar(d,8,.045);
        F+=[np.array([q]*3,float) for q in s.get('uclar',[])]
        F=sorted(F,key=lambda f:(-np.sign(f[:,0].mean()),-np.arctan2(f[:,2].mean()-g[1][2],abs(f[:,0].mean()))))
        n={1:0,-1:0};s['bacaklar']=[]
        for f in F:
            m=f.mean(0)
            if s.get('kol') and m[2]>.45:continue
            sx=1 if m[0]>0 else -1;i=n[sx];n[sx]+=1;tb=np.array([m[0],max(.02,m[1]),m[2]]);L=v.yol(tb,(g[1] if m[2]>g[1][2]-.1 else g[0]) if m[2]>-.7 or ad!='abis' else (.1*sx,.5,-.4))[::-1];L=yumusat(L,9);r=np.abs(L[:,0])
            bas=np.argmax(np.hypot(L[:,0],np.maximum(0,L[:,2]-g[2][2]))>.085*(d['P'].max(0)-d['P'].min(0))[2]/1.9*1.6);L=L[bas:];c,_=boylar(L);tp=np.argmax(L[:,1]);t1=np.clip(c[tp],.25,.6);t2=t1+(1-t1)*.48
            a='L%d'%i if sx>0 else 'R%d'%i;s['bacaklar'].append(a);J=[L[0],nok(L,t1),nok(L,t2),L[-1]];zin(['b1'+a,'b2'+a,'b3'+a],J,'hips')
        for i,q in enumerate(s.get('kol',[])):zin(['k1%d'%i,'k2%d'%i,'k3%d'%i],q,'spine2')
        if 'kuy' in s:zin(['tail%d'%(i+1) for i in range(len(s['kuy'])-1)],s['kuy'],'hips')
    else:
        b=[np.array(q,float) for q in s['bel']];K+= [['hips',None,b[0],(b[0]+b[1])/2],['spine1','hips',(b[0]+b[1])/2,b[1]],['spine2','spine1',b[1],(b[1]+b[2])/2],['chest','spine2',(b[1]+b[2])/2,b[2]]]
        bo=s['boyun'];zin(['neck1','neck2','head'][-(len(bo)-1):] if len(bo)==4 else ['neck1','head'],bo,'chest')
        for i,q in enumerate(s.get('kafa2',[])):zin(['nk%d'%i,'hd%d'%i],q,'chest')
        zin(['tail%d'%(i+1) for i in range(len(s['kuy'])-1)],s['kuy'],'hips')
        ay=lambda q:[(-x,y,z) for x,y,z in q]
        for a,k in(('w','kan'),('v','kan2')):
            if k in s:zin([a+'1L',a+'2L'],s[k],'chest');zin([a+'1R',a+'2R'],s.get(k+'L') or ay(s[k]),'chest')
        B=dortayak(d,v,s,ad)
        for k,J in B.items():zin([x+k for x in('b1','b2','b3','b4')],J,'chest' if k[:2]=='on' else 'hips')
    return K,v
def agirlik(d,K,v,us=2.2):
    """her kemik için katı içinde jeodezik uzaklık; en yakın dört kemik"""
    P=d['P'];D=np.full((len(K),v.m),1e4,np.float32)
    for i,(a,u,h,t) in enumerate(K):
        n=max(2,int(np.linalg.norm(t-h)/v.h)+1);kay=sorted({v.en(h+(t-h)*x) for x in np.linspace(.04,.96,n)});D[i]=dijkstra(v.G,directed=False,indices=kay,min_only=True,limit=150)
    D[~np.isfinite(D)]=1e4;k=((P-v.lo)/v.h).astype(int);no=v.no[tuple(k.T)]
    # kemik kalınlığı: gövde kemiklerinin yüzeyi uzaktır, uzaklık yerel yarıçapa bölünür
    r=np.array([np.median([v.dts[v.en(h+(t-h)*x)] for x in(.3,.5,.7)]) for a,u,h,t in K]);r=np.clip(r,1.5,None)
    E=D[:,no]/(r[:,None]**.55);E-=E.min(0)*.0;W=1/(E+.35)**(us*2);W[D[:,no]>9e3]=0;bos=W.sum(0)==0
    if bos.any():# gövdeden kopuk parçalar: en yakın kemik
        q=P[bos];m=np.stack([np.linalg.norm(q-(h+(t-h)*np.clip(((q-h)@(t-h))/((t-h)@(t-h)+1e-9),0,1)[:,None]),axis=1) for a,u,h,t in K]);e=np.argmin(m,0);W[e,np.where(bos)[0]]=1
    return (W/W.sum(0)).T
def duzle(P,I,W,n=6):
    """aynı konumdaki köşeleri birleştirip ağırlığı yüzeyde yumuşatır"""
    _,g,inv=np.unique(np.round(P/ (np.ptp(P,axis=0).max()*2e-5)).astype(np.int64),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();m=len(g);J=inv[I];e=np.r_[J[:,[0,1]],J[:,[1,2]],J[:,[2,0]]];A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(m,m)).tocsr();A.data[:]=1;dg=np.maximum(1,np.asarray(A.sum(1)).ravel());X=np.zeros((m,W.shape[1]));np.add.at(X,inv,W);X/=np.bincount(inv)[:,None]
    for _ in range(n):X=.5*X+.5*(A@X)/dg[:,None]
    X=X[inv];o=np.argsort(-X,1)[:,:4];w=np.take_along_axis(X,o,1);w[w<.02]=0;return o.astype(np.uint16),w/w.sum(1,keepdims=True)
