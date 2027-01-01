"""python3 uret.py takım… : modeli iskelete bağlar, klipleri üretir, dokuları hazırlar ve ham GLB yazar (/root/binek/ham). --bak: önizleme"""
import sys,json,struct,io,os,numpy as np;from PIL import Image
import norm,iskelet,hareket,glb,doku,agiz;from nokta import N as NOK
HAM='/root/binek/ham/';OLCU='/root/binek/olcu.json'
def tepe(d,x,z,r=.05,ust=None):
    S,_,_,_=glb.ornek(d['P'],d['I'],d['N'],d['U'],300000,3);L=(d['P'][:,2].max()-d['P'][:,2].min())/1.9;k=(abs(S[:,0]-x)<r*L)&(abs(S[:,2]-z)<r*L)
    if ust:k&=S[:,1]<ust
    q=S[k,1];return q[q>np.quantile(q,.9)-.08*L] if len(q) else q
def yassi(d,s,sp):
    """oturulan yerdeki diken ve çıkıntılar sırt yüzeyine bastırılır"""
    P=d['P'];L=(P[:,2].max()-P[:,2].min())/1.9;z0=s['oturak'];h=s['yassi']*L if s['yassi']<.5 else s['yassi'];rx,rz=.17*L,.21*L
    f=np.clip(1.6-np.hypot(P[:,0]/rx,(P[:,2]-z0)/rz)*1.0,0,1);f=f*f*(3-2*f);y=P[:,1];a=y>h;k=(P[:,1]<sp+.9*L)&a;P[k,1]=y[k]-(y[k]-h)*.92*f[k]
def yaz(ad,d,K,o4,w4,KL,olcek,T,ek):
    B=bytearray();bv,ac=[],[]
    def ekle(a,tur,hed=None,mm=False):
        while len(B)%4:B.append(0)
        a=np.ascontiguousarray(a);bv.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes,**({'target':hed} if hed else {})));B.extend(a.tobytes());q=dict(bufferView=len(bv)-1,componentType={'f':5126,'H':5123,'I':5125}[a.dtype.char if a.dtype.char!='L' else 'I'],count=len(a),type=tur)
        if mm:q['min']=np.min(a,0).reshape(-1).tolist();q['max']=np.max(a,0).reshape(-1).tolist()
        ac.append(q);return len(ac)-1
    f=lambda x:np.asarray(x,np.float32);H=np.array([k[2] for k in K]);ib=np.tile(np.eye(4),(len(K),1,1));ib[:,:3,3]=-H*olcek
    pr=dict(attributes=dict(POSITION=ekle(f(d['P']*olcek),'VEC3',34962,True),NORMAL=ekle(f(d['N']),'VEC3',34962),TEXCOORD_0=ekle(f(d['U']),'VEC2',34962),JOINTS_0=ekle(np.asarray(o4,np.uint16),'VEC4',34962),WEIGHTS_0=ekle(f(w4),'VEC4',34962)),indices=ekle(np.asarray(d['I'].reshape(-1),np.uint32),'SCALAR',34963),material=0)
    U=[next((i for i,q in enumerate(K) if q[0]==k[1]),-1) for k in K];nd=[dict(name=k[0],translation=((H[i]-(H[U[i]] if U[i]>=0 else 0))*olcek).tolist()) for i,k in enumerate(K)]
    for i,u in enumerate(U):
        if u>=0:nd[u].setdefault('children',[]).append(i)
    ot=next(i for i,k in enumerate(K) if k[0]=='spine2');nd.append(dict(name='kd_otur',translation=((np.array(ek['otur'])-H[ot])*olcek).tolist()));nd[ot].setdefault('children',[]).append(len(nd)-1)
    nd.append(dict(name='binek_'+ad,mesh=0,skin=0));nd.append(dict(name='binek',children=[0,len(nd)-1]));im=[]
    for t in T:
        b=io.BytesIO();T[t].save(b,'PNG',compress_level=1)
        while len(B)%4:B.append(0)
        bv.append(dict(buffer=0,byteOffset=len(B),byteLength=b.tell()));B.extend(b.getvalue());im.append(dict(bufferView=len(bv)-1,mimeType='image/png',name=t))
    tx=lambda n:{'index':list(T).index(n)};mt=dict(name='binek_'+ad,pbrMetallicRoughness=dict(baseColorTexture=tx('renk'),metallicRoughnessTexture=tx('orm')),normalTexture=tx('nor'),doubleSided=True)
    if 'isik' in T:mt['emissiveTexture']=tx('isik');mt['emissiveFactor']=[1,1,1]
    an=[]
    for k in KL:
        t=ekle(f(k['t']),'SCALAR',mm=True);sm,ch=[],[];Q=k['yerel'].copy()
        for i in range(len(K)):
            q=Q[:,i];
            for j in range(1,len(q)):
                if q[j]@q[j-1]<0:q[j]*=-1
            if np.abs(q-q[0]).max()<1e-4 and np.abs(q[0]-[0,0,0,1]).max()<1e-4:continue
            sm.append(dict(input=t,output=ekle(f(q),'VEC4'),interpolation='LINEAR'));ch.append(dict(sampler=len(sm)-1,target=dict(node=i,path='rotation')))
        sm.append(dict(input=t,output=ekle(f(k['kok']*olcek),'VEC3'),interpolation='LINEAR'));ch.append(dict(sampler=len(sm)-1,target=dict(node=0,path='translation')));an.append(dict(name=k['ad'],samplers=sm,channels=ch))
    g=dict(asset=dict(version='2.0',generator='kor-diyar tools/binek'),scene=0,scenes=[dict(nodes=[len(nd)-1])],nodes=nd,meshes=[dict(primitives=[pr])],skins=[dict(joints=list(range(len(K))),inverseBindMatrices=ekle(f(np.transpose(ib,(0,2,1)).reshape(-1,16)),'MAT4'),skeleton=0)],materials=[mt],textures=[dict(source=i,sampler=0) for i in range(len(im))],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497)],images=im,animations=an,accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(B))])
    while len(B)%4:B.append(0)
    j=json.dumps(g).encode();j+=b' '*(-len(j)%4);open(HAM+ad+'.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+bytes(B))
def yap(ad,bak=False):
    s=NOK[ad];d=norm.al(ad)
    if ad in agiz.A:d['P'],d['N']=agiz.kapat(ad,d)
    if s.get('yassi'):yassi(d,s,s['bel'][1][1])
    K,v=iskelet.kur(d,ad);sp=next(k for k in K if k[0]=='spine2')[2][1]
    W=iskelet.agirlik(d,K,v);o4,w4=iskelet.duzle(d['P'],d['I'],W)
    if s.get('ayna'):d,K,o4,w4=aynala(d,K,o4,w4,s,W)
    L=(d['P'][:,2].max()-d['P'][:,2].min())/1.9;q=tepe(d,0,s['oturak'],ust=sp+s.get('ustsinir',.32)*L);oy=float(np.median(q)) if len(q) else sp+.12*L;olcek=s['otur']/oy
    h=hareket.Hay(K,ad,olcek);KL=[hareket.klip(h,a) for a in('idle','walk','run','turn')]
    P=d['P']*olcek;yz=s['oturak']*olcek;k=(abs(P[:,2]-yz)<.22)&(P[:,1]<s['otur']-.18)&(P[:,1]>s['otur']-.55)&(abs(P[:,0])<.62);yan=float(np.quantile(abs(P[k,0]),.93)) if k.sum()>8 else .34
    o=json.load(open(OLCU)) if os.path.exists(OLCU) else {};o[ad]=dict(yan=round(min(.62,max(.30,yan+.07)),2),hiz=[round(k_['A']*olcek/(k_['duty']*k_['T']),1) for k_ in(KL[1],KL[2])],kal=round(float(np.clip(olcek/1.55*(1.0 if not h.boc else .95),.75,1.25)),2),en=round(float(np.ptp(P[:,0])),2),boy=round(float(np.ptp(P[:,2])),2),bocek=int(h.boc));json.dump(o,open(OLCU,'w'))
    if bak=='olcu':return
    T=doku.yap(ad,d)
    print(ad,'olcek %.3f'%olcek,'boy %.2f'%(d['P'][:,1].max()*olcek),'uzun %.2f'%(L*1.9*olcek),'en %.2f'%(np.ptp(d['P'][:,0])*olcek),'otur y %.3f'%oy,'kemik',len(K),'kosu %.2fs yuru %.2fs'%(KL[2]['T'],KL[1]['T']),flush=True)
    if bak:film(ad,d,K,o4,w4,KL,T)
    if bak!=2:yaz(ad,d,K,o4,w4,KL,olcek,T,dict(otur=[0,oy,s['oturak']]))
def aynala(d,K,o4,w4,s,W):
    """eksik bacak: karşı taraftaki bacağın geometrisi x'te aynalanır, kemikleri de"""
    a,b=s['ayna'];i=[j for j,k in enumerate(K) if k[0] in('b1'+a,'b2'+a,'b3'+a)];n0=len(K)
    for j in i:k=K[j];f=k[1] if k[1]=='hips' else k[1][:2]+b;K.append([k[0][:2]+b,f,k[2]*[-1,1,1],k[3]*[-1,1,1]])
    es={j:n0+q for q,j in enumerate(i)};wt=sum(np.where(o4==j,w4,0) for j in i).sum(1);wt1=np.where(o4==i[0],w4,0).sum(1);se=(wt>.55);f=se[d['I']].all(1);I=d['I'][f];u=np.unique(I);m=np.full(len(d['P']),-1);m[u]=np.arange(len(u))+len(d['P']);oo=o4[u].astype(int);oo=np.vectorize(lambda x:es.get(x,x))(oo)
    d['I']=np.r_[d['I'],m[I][:,[0,2,1]]];d['P']=np.r_[d['P'],d['P'][u]*[-1,1,1]];d['N']=np.r_[d['N'],d['N'][u]*[-1,1,1]];d['U']=np.r_[d['U'],d['U'][u]];s['bacaklar'].append(b);return d,K,np.r_[o4,oo.astype(np.uint16)],np.r_[w4,w4[u]]
def film(ad,d,K,o4,w4,KL,T):
    H=np.array([k[2] for k in K]);px=300;P=d['P'];lo,hi=P.min(0)-[.0,.05,.12],P.max(0)+[.0,.12,.12];R=[]
    al=np.asarray(T['renk'].convert('RGB').resize((1024,1024))).astype(float)*1.3
    if 'isik' in T:al=al+np.asarray(T['isik'].convert('RGB').resize((1024,1024))).astype(float)*.9
    r=np.random.default_rng(1);I=d['I'];A=np.linalg.norm(np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]),axis=1);t=r.choice(len(I),170000,p=A/A.sum());u,v=r.random(len(t)),r.random(len(t));k=u+v>1;u[k]=1-u[k];v[k]=1-v[k];w=np.c_[1-u-v,u,v][:,:,None];UV=(d['U'][I[t]]*w).sum(1);C=al[(UV[:,1]%1*1023).astype(int),(UV[:,0]%1*1023).astype(int)]
    def cek(Q,yon):
        G=Q[I[t]];n=np.cross(G[:,1]-G[:,0],G[:,2]-G[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;return glb.bak((G*w).sum(1),n,C,yon,px,(lo,hi))
    for a,yon,say in(('walk','yan',6),('run','yan',6),('run',(.75,.35),6)):
        kl=next(k for k in KL if k['ad']==a);n=len(kl['t'])-1;im=Image.new('RGB',(px*say,px))
        for j in range(say):
            i=int(j*n/say);g,f=cek(hareket.deri(P,o4,w4,H,kl['W'][i],kl['B'][i]),yon);
            if yon=='yan':
                from PIL import ImageDraw;y=f([0,0,0])[1];ImageDraw.Draw(g).line([(0,y),(px,y)],fill=(200,40,40))
            im.paste(g,(px*j,0))
        R.append(im)
    kl=KL[0];im=Image.new('RGB',(px*6,px))
    for j,(i,yon) in enumerate(((0,'yan'),(len(kl['t'])//2,'yan'),(0,'on'),(0,'ust'),(0,(.8,.3)),(0,(2.4,.4)))):g,_=cek(hareket.deri(P,o4,w4,H,kl['W'][i],kl['B'][i]),yon);im.paste(g,(px*j,0))
    R.append(im);o=Image.new('RGB',(px*6,px*4));[o.paste(x,(0,px*i)) for i,x in enumerate(R)];o.save(f'/root/binek/f_{ad}.jpg',quality=85)
if __name__=='__main__':
    a=sys.argv[1:];b='olcu' if '--olcu' in a else 2 if '--yalniz' in a else '--bak' in a
    for t in a:
        if not t.startswith('--'):yap(t,b)
