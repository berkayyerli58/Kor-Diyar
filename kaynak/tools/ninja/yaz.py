import sys,json,io;sys.path.insert(0,'/tmp/nin')
from gl import *
from PIL import Image
from scipy.spatial.transform import Rotation as R
z=np.load('m.npz');d=np.load('d.npz');P=z['P'];W=z['W'].copy();K=list(z['K']);PAR=list(z['PAR']);J=json.load(open('J.json'));L=z['L'];lv=z['lv'];uv=z['uv'];nr=z['nr'];E=z['E'];n=len(P);X,Y,Z=P.T
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
j,B=yukle('ham.glb');img=[B[j['bufferViews'][i['bufferView']].get('byteOffset',0):][:j['bufferViews'][i['bufferView']]['byteLength']] for i in j['images']]
bas=Image.open(io.BytesIO(img[0])).convert('RGB');A=np.asarray(bas.resize((2048,2048),Image.LANCZOS)).astype(float)
uvv=np.zeros((n,2));uvv[lv]=uv;c=A[np.clip(((1-uvv[:,1])*2048).astype(int),0,2047),np.clip((uvv[:,0]*2048).astype(int),0,2047)]
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
G=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();dg=np.asarray(G.sum(1)).ravel()
kir=((c[:,0]-(c[:,1]+c[:,2])/2)>14).astype(float)          # kırmızı kumaş
altin=((c[:,0]-c[:,2]>18)&(c.mean(1)>85)).astype(float)
r=np.maximum(kir,altin*.8)
for _ in range(3):r=.4*r+.6*(G@r)/dg
# ---- kuşak: ön uzun, ön kısa, yan panel
bel=1.0
on=(Y<bel-.03)&(Y>.27)&(r>.42)
gor=dict(uzun=on&(X>.015)&(X<.205)&(Z>.095)&(Y<.96),kisa=on&(X<.018)&(X>-.05)&(Z>.095),yan=on&(X<.30)&(X>.12)&(Z<.135)&(Y>.49)&(Y<.86))
np.save('r.npy',r)
top={'uzun':(.965,.285),'kisa':(.965,.63),'yan':(.88,.52)}
def yakin(m):  # büyük parça
    i=np.nonzero(m)[0];k,l=connected_components(G[i][:,i],directed=False);b=np.bincount(l);print(sorted(b)[-4:]);return i[b[l]>25]
S={}
al=np.zeros(n,bool)
for k in('uzun','kisa','yan'):
    i=yakin(gor[k]&~al);m=np.zeros(n,bool);m[i]=1;al|=m;S[k]=m;print(k,m.sum(),P[m].min(0).round(2),P[m].max(0).round(2))
N_={'uzun':4,'kisa':2,'yan':2}
for k,m in S.items():
    y0,y1=top[k];q=P[m];pts=[]
    for i in range(N_[k]):
        y=y0+(y1-y0)*i/N_[k];s=q[abs(q[:,1]-y)<.03];pts.append([float(s[:,0].mean()),y,float(s[:,2].mean())])
    for i,p in enumerate(pts):J[f'kusak_{k}_{i}']=p;K.append(f'kusak_{k}_{i}');PAR.append('Hips' if i==0 else f'kusak_{k}_{i-1}')
W=np.pad(W,((0,0),(0,len(K)-W.shape[1])))
def norm():
    global W;W/=np.maximum(W.sum(1,keepdims=True),1e-9)
norm()
Wk=np.zeros_like(W)
for k,m in S.items():
    y0,y1=top[k];h=(y0-y1)/N_[k];t=np.clip((y0-Y)/h-.0,0,N_[k]);b=[K.index(f'kusak_{k}_{i}') for i in range(N_[k])]
    f=np.clip(t-.5,0,N_[k]-1);i0=f.astype(int);i1=np.minimum(i0+1,N_[k]-1);u=f-i0;u=u*u*(3-2*u);idx=np.nonzero(m)[0]
    for i in idx:Wk[i,b[i0[i]]]+=1-u[i];Wk[i,b[i1[i]]]+=u[i]
a=np.zeros(n)
for k,m in S.items():y0,y1=top[k];a[m]=ss(y0+.01,y0-.07,Y[m])
for _ in range(1):a=np.where(al,.7*a+.3*(G@a)/dg,a)
W=W*(1-a)[:,None]+Wk*a[:,None];norm()
# ---- at kuyruğu: saç tokasının arkası
i=[K.index(f'ponytail_{q}') for q in range(6)];kuy=((Y>1.36)&(Z<-.100)&(abs(X)<.05)&(Y<1.80))
ic=(Z>-.128+.0*Y)&(Y<1.70)&(Y>1.36)            # ense/kafa arkası
arka=np.where(Y>1.70,Z<-.085,Z<-.106)&(Y>1.36)&(abs(X)<.05)
kk,l=connected_components(G[np.nonzero(arka)[0]][:,np.nonzero(arka)[0]],directed=False);ii=np.nonzero(arka)[0];b=np.bincount(l);kuyruk=np.zeros(n,bool);kuyruk[ii[l==np.argmax(b)]]=1;print('kuyruk',kuyruk.sum(),np.sort(b)[-3:])
ucn=np.nonzero(kuyruk)[0][np.argmin(Y[kuyruk])];zin=np.array([J[f'ponytail_{q}'] for q in range(6)]+[(0,1.37,-.14)]);sg=np.linalg.norm(np.diff(zin,axis=0),axis=1);cu=np.r_[0,np.cumsum(sg)]
def yay(p):
    best=(9,0)
    for q in range(6):
        d_=zin[q+1]-zin[q];t=np.clip((p-zin[q])@d_/(d_@d_),0,1);e=np.linalg.norm(p-zin[q]-d_*t);best=min(best,(e,cu[q]+t*sg[q]))
    return best[1]
Hd=K.index('Head')
W[:,i]=0
sac=(Y>1.60)&(W.sum(1)<.05);W[sac,Hd]=1
for q in np.nonzero(kuyruk)[0]:
    s=yay(P[q]);f=np.interp(s,(cu[:-1]+cu[1:])/2,range(6));k0=int(f);k1=min(k0+1,5);u=f-k0;w=np.zeros(len(K));g=ss(.015,.075,s);w[i[k0]]+=(1-u)*g;w[i[k1]]+=u*g;w[Hd]+=1-g;W[q]=w
# ---- yüz ve kafa: tek kemik; boyuna yumuşak geçiş
g=ss(1.505,1.545,Y+np.where(Z>.0,.018,0))*(~kuyruk);g[(abs(X)>.13)|(Y<1.45)]=0;h=np.zeros(len(K));h[Hd]=1;W=W*(1-g)[:,None]+h*g[:,None]
# kolun gövdeye, elin bacağa karışması olmasın
kol=[q for q,k in enumerate(K) if any(s in k for s in('ForeArm','Hand'))];bcl=[q for q,k in enumerate(K) if 'Leg' in k or 'kusak' in k or k=='Hips']
W[np.ix_(abs(X)<.17,kol)]=0;W[np.ix_((abs(X)>.27)&(Y>.74),bcl)]=0;norm()
# yumuşatma (parmak, kuyruk, kuşak hariç)
sb=al|kuyruk|((abs(X)>.33)&(Y<.93))|(Y>1.5)
for _ in range(4):Wn=(G@W)/dg[:,None];W=np.where(sb[:,None],W,.5*W+.5*Wn)
bos=~(np.nan_to_num(W).sum(1)>1e-4)
if bos.any():
    from scipy.spatial import cKDTree
    W[bos]=W[~bos][cKDTree(P[~bos]).query(P[bos])[1]];print('bos',bos.sum())
norm();o4=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,o4,1);w4/=w4.sum(1,keepdims=True)
# ---- iskelet: eksenler Ay Işığı ile aynı kuraldan
js,Bs=yukle('/home/claude/kor-diyar/oyun/assets/chars/meshy_spirit.glb');sk=js['skins'][0];I=acc(js,Bs,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);SR={};SP={}
for k,q in enumerate(sk['joints']):M=np.linalg.inv(I[k]);nm=js['nodes'][q]['name'].split(':')[-1];SR[nm]=M[:3,:3]/np.linalg.norm(M[:3,:3],axis=0);SP[nm]=M[:3,3]
UCn=json.load(open('UC.json'));cocuk={'Hips':'Spine','Spine':'Spine1','Spine1':'Spine2','Spine2':'Neck','Neck':'Head','Head':'HeadTop_End'}
for s in('Left','Right'):cocuk.update({s+'Shoulder':s+'Arm',s+'Arm':s+'ForeArm',s+'ForeArm':s+'Hand',s+'UpLeg':s+'Leg',s+'Leg':s+'Foot',s+'Foot':s+'ToeBase'})
def donme(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c_=a@b;s=np.linalg.norm(v);return np.eye(3) if s<1e-8 else R.from_rotvec(v/s*np.arctan2(s,c_)).as_matrix()
def eks(y,x):
    y=np.asarray(y,float);y=y/np.linalg.norm(y);x=np.asarray(x,float);x=x-y*(x@y);x/=np.linalg.norm(x);return np.stack([x,y,np.cross(x,y)],1)
RW={}
for k in K+['HeadTop_End','headfront']:
    if k in SR and k!='Hips' and k in cocuk and not k.startswith('Spine') and k not in('Neck','Head'):RW[k]=donme(SR[k][:,1],np.array(J[cocuk[k]])-np.array(J[k]))@SR[k]
    elif k in SR:RW[k]=np.eye(3) if k in('Hips','Spine','Spine1','Spine2','Neck','Head','HeadTop_End') else SR[k]
for s,g_ in(('Left',1),('Right',-1)):
    orta=np.array(J[s+'HandMiddle1'])-np.array(J[s+'Hand']);RW[s+'Hand']=donme(SR[s+'Hand'][:,1],orta)@SR[s+'Hand']
    ac=np.array(J[s+'HandPinky1'])-np.array(J[s+'HandIndex1'])
    for f in('Index','Middle','Ring','Pinky','Thumb'):
        for q in(1,2,3):
            a_=np.array(J[f'{s}Hand{f}{q}']);b_=np.array(J[f'{s}Hand{f}{q+1}']) if q<3 else np.array(UCn[f])*[g_,1,1];RW[f'{s}Hand{f}{q}']=eks(b_-a_,ac)
for q in range(6):RW[f'ponytail_{q}']=eks(zin[q+1]-zin[q],(1,0,0))
for k in S:
    for q in range(N_[k]):
        a_=np.array(J[f'kusak_{k}_{q}']);b_=np.array(J[f'kusak_{k}_{q+1}']) if q+1<N_[k] else np.array([a_[0],top[k][1],a_[2]]);RW[f'kusak_{k}_{q}']=eks(b_-a_,(1,0,0))
JN=[k for k in K if k not in()];JN=['Hips']+[k for k in JN if k!='Hips'];PA=dict(zip(K,PAR));PA['HeadTop_End']='Head';PA['headfront']='Head'
ad=lambda k:k if k.startswith(('pony','kusak')) or k=='headfront' else 'mixamorig:'+k
nodes=[{'name':'Armature','scale':[.01]*3,'children':[]}];ix={k:q+1 for q,k in enumerate(JN)};IB=[]
for k in JN:
    p=PA[k];Rw=RW[k];pw=np.array(J[k],float)
    if p:Rl=RW[p].T@Rw;t=RW[p].T@(pw-np.array(J[p]))*100
    else:Rl=Rw;t=pw*100
    nodes.append({'name':ad(k),'translation':t.tolist(),'rotation':mq(Rl[None])[0].tolist(),'children':[ix[c_] for c_ in JN if PA[c_]==k]})
    M=np.eye(4);M[:3,:3]=Rw*.01;M[:3,3]=pw;IB.append(np.linalg.inv(M).T)
for q in nodes:
    if not q['children']:q.pop('children')
nodes[0]['children']=[ix['Hips']]
# köşe tamponu (uv dikişi ve normal birleştirerek)
Lf=L.ravel();key=np.round(np.c_[lv[Lf],uv[Lf]*65536],0);_,f,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=lv[Lf][f];NRM=np.zeros((len(f),3));np.add.at(NRM,inv.ravel(),nr[Lf]);NRM/=np.linalg.norm(NRM,axis=1,keepdims=True)
old=[ix0 for ix0 in range(len(K))];rem=np.array([JN.index(k) for k in K])
np.savez('mesh.npz',P=P[vi],N=NRM,UV=np.c_[uv[Lf][f][:,0],1-uv[Lf][f][:,1]],I=inv.ravel(),JI=rem[o4[vi]],WG=w4[vi]);json.dump(dict(nodes=nodes,JN=JN,IB=np.array(IB).tolist(),J=J,PA=PA,RW={k:v.tolist() for k,v in RW.items()}),open('isk.json','w'))
def ton(im):
    a=np.asarray(im).astype(np.float32)/255;l=a.mean(-1);ten=np.clip((a[...,0]-a[...,2]-.045)/.10,0,1)*np.clip((l-.38)/.16,0,1);k=np.clip((.30-l)/.24,0,1)
    a=a*(1-ten[...,None])+a*np.array([.94,.89,.86],np.float32)*ten[...,None];a=a*(1+.55*k[...,None]);kr=np.clip((a[...,0]-(a[...,1]+a[...,2])/2-.05)/.10,0,1)*(1-ten)*np.clip((.45-l)/.1,0,1);a=a*(1+kr[...,None]*np.array([.14,.02,.02],np.float32));return Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8))
def jpg(b,s,q,g=lambda x:x):f=io.BytesIO();g(Image.open(io.BytesIO(b)).convert('RGB').resize((s,s),Image.LANCZOS)).save(f,'JPEG',quality=q);return f.getvalue()
open('b.jpg','wb').write(jpg(img[0],2048,91,ton));open('m.jpg','wb').write(jpg(img[1],1024,85));open('n.jpg','wb').write(jpg(img[2],2048,86))
print('kose',len(f),'ucgen',len(L),'kemik',len(JN));import os;print([os.path.getsize(x) for x in('b.jpg','m.jpg','n.jpg')])
