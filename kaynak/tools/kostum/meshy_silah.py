"""Sadeleştirilmiş silahı oyun çerçevesine oturtur: kabza merkezi y=0, ağız +y, keskin yan +x; ışıma haritası renkten çıkarılır.
python3 meshy_silah.py [ad ...]   Girdi /root/isler/kostum/sade, çıktı oyun/assets/kostum/<id>.glb; ölçüler meta.json'a yazılır."""
import sys,json,struct,io,os,numpy as np,cv2
from PIL import Image
S='/root/isler/kostum/sade/';O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../oyun/assets/kostum/')
# tut: kabza merkezinin alttan oranı · bas: ağzın başladığı oran · boy: oyundaki toplam boy (m) · don: z ekseninde ek açı · ters: keskin yanı +x'e çevir · isi: (ton aralığı, doygunluk, parlaklık, y alt sınırı)
A=dict(
 emberblade=dict(id='kor_kilic',tur='tek',tut=.175,bas=.36,ters=1,isi=[((0,24),.62,.55,.30),((128,150),.45,.45,.25)]),
 yilandisi=dict(id='yilan_kilic',tur='tek',tut=.180,bas=.36,ters=1,isi=[]),
 kizilbicici=dict(id='bicici_kilic',tur='tek',tut=.205,bas=.40,ters=1,isi=[((165,14),.72,.62,.42)]),
 altinkristal=dict(id='gok_kilic',tur='tek',tut=.158,bas=.33,isi=[((125,150),.45,.35,.0)]),
 emberfang=dict(id='gunes_kilic',tur='tek',tut=.175,bas=.31,ters=1,isi=[((172,16),.80,.72,.30)]),
 kuzgun=dict(id='kuzgun_orak',tur='cift',tut=.30,bas=.80,ters=1,isi=[((172,8),.75,.55,.0)]),
 pence=dict(id='yilan_balta',tur='cift',tut=.28,bas=.66,isi=[((78,98),.42,.50,.0)]),
 buzates=dict(id='buz_mizrak',tur='cift',tut=.28,bas=.70,isi=[((4,18),.70,.75,.0),((90,108),.55,.80,.0)]),
 seytanbalta=dict(id='kor_balta',tur='cift',tut=.28,bas=.58,ters=1,isi=[((172,14),.70,.60,.0)]),
 aybalta=dict(id='gok_balta',tur='cift',tut=.28,bas=.52,ters=1,isi=[((82,100),.38,.70,.45)]),
 bosluk=dict(id='bosluk_balta',tur='cift',tut=.28,bas=.60,isi=[((125,150),.55,.50,.0)]),
 seytan=dict(id='kor_asa',tur='asa',tut=.40,bas=.72,isi=[((172,18),.62,.55,.0)]),
 kulasa=dict(id='kuzgun_asa',tur='asa',tut=.40,bas=.70,isi=[((170,12),.65,.35,.0)]),
 tackristal=dict(id='tac_asa',tur='asa',tut=.40,bas=.74,isi=[]),
 geyik=dict(duz=0,kx=.086,id='gunes_asa',tur='asa',tut=.40,bas=.74,isi=[((172,8),.78,.62,.70)]),
 morkristal=dict(id='bosluk_asa',tur='asa',tut=.40,bas=.70,isi=[((122,150),.50,.42,.55)]),
 lunaris=dict(id='gok_asa',tur='asa',tut=.40,bas=.64,isi=[((100,150),.40,.72,.55)]),
 kizilay=dict(id='bicici_asa',tur='asa',tut=.40,bas=.68,isi=[((170,8),.68,.55,.55)]),
 ejderhancer=dict(id='kor_hancer',tur='hancer',tut=.25,bas=.40,don=180,isi=[((172,16),.70,.65,.0)]))
A.update(
 h1=dict(id='magma_hancer',tur='hancer',yon=88,tut=.17,bas=.36,ters=1,isi=[((172,14),.70,.55,.0)]),
 h3=dict(id='mavi_hancer',tur='hancer',yon=239,tut=.15,bas=.38,isi=[((92,112),.55,.62,.38)]),
 h4=dict(id='yilan_hancer',tur='hancer',yon=180,tut=.13,bas=.38,isi=[((80,100),.35,.72,.40)]),
 h5=dict(id='zumrut_hancer',ters=1,tur='hancer',yon=268,tut=.15,bas=.34,isi=[((26,48),.62,.50,.28)]),
 h8=dict(id='aydisi_hancer',tur='hancer',yon=88,tut=.18,bas=.40,ters=1,isi=[((104,122),.62,.50,.40)]),
 h9=dict(id='gece_hancer',ters=1,tur='hancer',yon=168,tut=.18,bas=.38,isi=[((135,165),.45,.45,.0)]),
 h10=dict(id='diken_hancer',tur='hancer',yon=88,tut=.15,bas=.36,ters=1,isi=[((172,8),.62,.70,.0)]),
 h12=dict(id='gelgit_hancer',tur='hancer',yon=180,tut=.16,bas=.42,isi=[]),
 h14=dict(id='yesim_hancer',tur='hancer',yon=0,tut=.15,bas=.42,isi=[((85,108),.25,.80,.42)]),
 h15=dict(id='buz_hancer',tur='hancer',yon=180,tut=.24,bas=.50,isi=[((92,108),.60,.62,.50)]),
 h17=dict(id='kan_hancer',ters=1,tur='hancer',yon=232,tut=.24,bas=.44,isi=[((172,8),.80,.72,.36)]),
 h2=dict(id='dev_kilic',kx=.08,tur='tek',yon=136,tut=.20,bas=.40,isi=[((172,10),.50,.45,.40)]),
 h7=dict(id='firtina_kilic',tur='tek',yon=270,tut=.13,bas=.30,isi=[((98,116),.40,.62,.20)]),
 h11=dict(id='ejder_satir',ters=1,kx=-.072,tur='tek',yon=180,tut=.14,bas=.32,isi=[]),
 h6=dict(id='kemik_satir',tur='tek',yon=0,tut=.13,bas=.30,isi=[]))
# Ay Işığı çanı/asası · Ninja yayı (kiris: ip hangi yanda; uc: ipin bağlandığı elle verilmiş [x,y] oranı; aynala: üst yarı alta kopyalanır)
A.update(
 a12=dict(id='kor_can',tur='can',yon=90,tut=.36,bas=.70,isi=[((4,16),.70,.72,.0)]),
 a13=dict(id='fener_can',tur='can',yon=0,tut=.34,bas=.66,isi=[((3,16),.78,.55,.60)]),
 a8=dict(id='kan_can',tur='can',yon=90,tut=.30,bas=.58,en=.86,renk=[(4,24,.30,1.01,2,1.15,.92)],isi=[((172,8),.68,.45,.55)]),
 a10=dict(id='gunes_can',tur='can',yon=90,tut=.32,bas=.62,isi=[((18,30),.72,.82,.70)]),
 a6=dict(id='pence_can',tur='can',yon=90,tut=.36,bas=.72,renk=[(8,30,.18,1.01,21,1.5,1.18)],isi=[((14,30),.30,.62,.74)]),
 a15=dict(id='tac_can',tur='can',yon=90,tut=.36,bas=.74,isi=[]),
 a14=dict(id='gok_can',tur='can',yon=90,tut=.34,bas=.70,renk=[(90,125,.12,1.01,105,1.6,1.05)],isi=[((95,115),.28,.68,.66)]),
 a3=dict(id='buz_can',tur='can',yon=90,tut=.36,bas=.70,isi=[((95,120),.10,.78,.78)]),
 a5z=dict(kay='a5',id='zumrut_can',tur='can',yon=90,tut=.36,bas=.66,renk=[(118,160,.18,1.01,72,1.05,1.0)],isi=[((62,84),.45,.42,.40)]),
 a5=dict(id='bosluk_can',tur='can',yon=90,tut=.36,bas=.66,isi=[((122,155),.45,.42,.40)]),
 a11=dict(id='goksel_can',tur='can',yon=90,tut=.36,bas=.70,renk=[(100,170,.03,1.01,134,1.9,1.12)],isi=[((125,145),.10,.70,.74)]),
 y8=dict(id='kor_yay',tur='yay',renk=[(6,24,.45,1.01,5,1.12,.92)],isi=[((0,12),.80,.80,.0)]),
 y2=dict(id='kan_yay',tur='yay',renk=[(0,14,.40,1.01,177,1.15,.95)],isi=[((170,6),.62,.66,.0)]),
 y5=dict(id='kemik_yay',tur='yay',yon=180,isi=[((172,8),.55,.55,.0)]),
 y6=dict(id='gunes_yay',tur='yay',uc=(.265,.36),kopuk=1,renk=[(10,30,.25,1.01,20,1.25,1.08)],isi=[]),
 y10=dict(id='geyik_yay',tur='yay',renk=[(8,30,.20,1.01,21,1.35,1.12)],isi=[]),
 y1=dict(id='gok_yay',tur='yay',renk=[(8,30,.20,1.01,20,1.45,1.35)],isi=[((92,115),.40,.45,.0)]),
 y12=dict(id='buz_yay',tur='yay',isi=[((96,112),.30,.80,.0)]),
 y9=dict(id='kar_yay',tur='yay',yon=90,ters=1,renk=[(78,102,.15,1.01,101,.85,1.05)],isi=[((96,106),.36,.78,.0)]),
 y3=dict(id='zumrut_yay',tur='yay',aynala=1,uc=(.10,.44),isi=[((36,70),.62,.66,.0)]),
 y4=dict(id='ejder_yay',tur='yay',isi=[((145,170),.45,.60,.0)]),
 y13=dict(id='bosluk_yay',tur='yay',uc=(.16,.385),isi=[((125,150),.42,.40,.0)]),
 y11=dict(id='goksel_yay',tur='yay',yon=96,renk=[(75,110,.15,1.01,135,.75,1.08)],isi=[((130,140),.22,.70,.0)]),
 y7=dict(id='inci_yay',tur='yay',yon=95,renk=[(160,180,.30,1.01,134,.62,1.35),(0,8,.40,1.01,134,.62,1.35),(45,90,.35,1.01,136,.85,1.2)],isi=[((130,142),.50,.55,.0)]),
 # takım kombini için renk kopyaları
 kizilbicici_b=dict(kay='kizilbicici',id='buz_kilic',tur='tek',tut=.205,bas=.40,ters=1,renk=[(150,180,.25,1.01,101,.62,1.45),(0,14,.35,1.01,100,.55,1.45)],isi=[((95,108),.36,.72,.42)]),
 yilandisi_m=dict(kay='yilandisi',id='bosluk_kilic',tur='tek',tut=.180,bas=.36,ters=1,renk=[(0,181,0,.16,136,(.34,),1.35),(150,181,.16,1.01,137,1.15,1.1),(0,30,.16,1.01,137,1.15,1.1),(36,110,.10,1.01,135,1.9,1.2)],isi=[((130,145),.42,.50,.36)]),
 seytanbalta_a=dict(kay='seytanbalta',id='gunes_balta',tur='cift',tut=.28,bas=.58,ters=1,renk=[(0,181,0,1.01,21,(.62,),(2.4,.20))],isi=[((14,28),.35,.97,.55)]),
 pence_g=dict(kay='pence',id='gok_kanat',tur='cift',tut=.28,bas=.66,renk=[(60,105,.12,1.01,107,1.5,1.12),(0,40,.14,1.01,20,1.5,1.3)],isi=[((100,114),.48,.55,.0)]),
 geyik_g=dict(kay='geyik',duz=0,kx=.086,id='gok_boynuz',tur='asa',tut=.40,bas=.74,renk=[(168,180,.45,1.01,103,.95,1.15),(0,9,.55,1.01,103,.95,1.15)],isi=[((98,108),.60,.62,.70)]),
 morkristal_z=dict(kay='morkristal',id='zumrut_asa',tur='asa',tut=.40,bas=.70,renk=[(115,160,.18,1.01,70,1.05,1.0)],isi=[((60,82),.50,.42,.55)]),
 h3_g=dict(kay='h3',id='inci_hancer',tur='hancer',yon=239,tut=.15,bas=.38,renk=[(85,125,.15,1.01,135,.62,1.25)],isi=[((130,140),.28,.62,.38)]))
A['aybalta']['renk']=[(76,125,.10,1.01,134,1.0,1.1)];A['aybalta']['isi']=[((128,140),.24,.62,.45)]
A['pence']['renk']=[(76,105,.12,1.01,72,1.25,1.0)];A['pence']['isi']=[((64,80),.42,.50,.0)]
A['h4']['renk']=[(75,105,.12,1.01,72,1.45,.95)];A['h4']['isi']=[((66,78),.42,.62,.40)]
A['h12']['renk']=[(75,110,.12,1.01,70,1.4,1.0)]
A['h14']['renk']=[(75,112,.12,1.01,70,1.3,1.0)];A['h14']['isi']=[((62,80),.28,.75,.42)]
A['emberfang']['renk']=[(10,34,.18,1.01,21,1.25,1.12)]
OL=dict(tek=(1.25,1.),cift=(2.17,1.),asa=(1.96,1.),hancer=(.84,1.),can=(1.175,1.),yay=(1.42,1.))
def boya(col,R):
    """Takım rengi: (ton a, ton b, doygunluk alt, üst, yeni ton, doygunluk çarpanı ya da (sabit,), parlaklık çarpanı ya da (çarpan, ek)). Kenarlar yumuşak geçer."""
    H=cv2.cvtColor(col,cv2.COLOR_RGB2HSV).astype(np.float32);S0=H.copy();out=H.copy()
    for a,b,s0,s1,nt,sm,vm in R:
        t,q=S0[...,0],S0[...,1]/255;w=((t>=a)&(t<=b)).astype(np.float32)*np.clip((q-s0)/.06+(s0<=0),0,1)*np.clip((s1-q)/.08,0,1);w=cv2.GaussianBlur(w,(0,0),1.0)[...,None]
        n=np.dstack([np.full_like(t,nt),np.full_like(t,sm[0]*255)*(.75+.5*(1-S0[...,2]/255)) if isinstance(sm,tuple) else np.clip(S0[...,1]*sm,0,255),np.clip(S0[...,2]*vm[0]+vm[1]*255 if isinstance(vm,tuple) else S0[...,2]*vm,0,255)]);x=cv2.cvtColor(np.clip(n,0,255).astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32)
        base=cv2.cvtColor(np.clip(out,0,255).astype(np.uint8),cv2.COLOR_HSV2RGB).astype(np.float32);out=cv2.cvtColor(np.clip(base*(1-w)+x*w,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(np.float32)
    return cv2.cvtColor(np.clip(out,0,255).astype(np.uint8),cv2.COLOR_HSV2RGB)
def yaykur(P,N,T,I,k):
    """Yay: kabza merkezi 0, ip +x yanında. Modele işlenmiş ip silinir (oyun kendi gerilen ipini çizer); ip uçları döner."""
    h=np.ptp(P[:,1]);P=P-[0,(P[:,1].min()+P[:,1].max())/2,0]
    if k.get('aynala'):
        # S biçimli gövde: üst kol alta aynalanır, sırtı öne bakar
        P=P*[-1,1,-1];N=N*[-1,1,-1];q=P[I][:,:,1].max(1)>0;J=I[q];Q=P.copy();Q[:,1]=np.maximum(Q[:,1],0);n=len(P);P=np.r_[Q,Q*[1,-1,1]];N=np.r_[N,N*[1,-1,1]];T=np.r_[T,T];I=np.r_[J,J[:,::-1]+n]
    K=ornek(P,I);uc=k.get('uc');ip=None
    if not uc:
        # her kesitte en sağdaki ince küme; doğruya oturan ip sayılır
        ys=np.linspace(-.22,.22,45)*h;X=[];Z=[]
        for y in ys:
            q=K[np.abs(K[:,1]-y)<h*.006]
            if len(q)<4:X.append(np.nan);Z.append(np.nan);continue
            m=q[q[:,0]>q[:,0].max()-h*.008];X.append(np.median(m[:,0]));Z.append(np.median(m[:,2]))
        X,Z=np.array(X),np.array(Z);v=np.isfinite(X);best=None
        for i in range(400):
            r=np.random.default_rng(i);a,b=r.choice(np.where(v)[0],2,replace=False)
            if abs(ys[a]-ys[b])<h*.15:continue
            m=(X[a]-X[b])/(ys[a]-ys[b]);c=X[a]-m*ys[a];s=(np.abs(X-m*ys-c)<h*.004)&v
            if best is None or s.sum()>best[0]:best=(s.sum(),m,c,np.median(Z[s]))
        n_,m,c,z0=best;print('ip kesit',n_,'/45 eğim',round(m,3),'x',round(c/h,3));d=np.hypot(K[:,0]-m*K[:,1]-c,K[:,2]-z0);yy=np.sort(K[d<h*.007][:,1]);g=0;ust=alt=0.
        for y in np.arange(0,h*.5,h*.01):
            if ((yy>=y)&(yy<y+h*.03)).any():ust=y
            else:break
        for y in np.arange(0,h*.5,h*.01):
            if ((yy<=-y)&(yy>-y-h*.03)).any():alt=y
            else:break
        ip=(m,c,z0,ust,alt);uc=(c/h,min(ust,alt)/h)
    x0=(uc[0]*h if ip else 0)
    # kabza: orta kesitte ipten uzak küme
    q=K[np.abs(K[:,1])<h*.03]
    if ip:q=q[q[:,0]<ip[1]-h*.04]
    gx,gz=np.median(q[:,0]),np.median(q[:,2])
    if ip:
        m,c,z0,ust,alt=ip;V=P[I];d=np.hypot(V[...,0]-m*V[...,1]-c,V[...,2]-z0);sil=(d.max(1)<h*.011)&(V[...,1].max(1)<ust+h*.02)&(V[...,1].min(1)>-alt-h*.02);print('silinen ip üçgeni',int(sil.sum()));I=I[~sil];x=(c-gx)/h;y=min(ust,alt)/h
        if abs(m)>.004:# ip eğikse yay dikleştirilir
            e=np.arctan(m);c_,s_=np.cos(e),np.sin(e);Q=np.array([[c_,-s_,0],[s_,c_,0],[0,0,1]]);P=(P-[gx,0,gz])@Q.T+[gx,0,gz];N=N@Q.T
    else:x,y=uc
    if k.get('kopuk'):V=P[I]-[gx,0,0];I=I[~((V[...,0].min(1)>h*(x-.045))&(np.abs(V[...,1]).max(1)<h*.46)&(V[...,0].max(1)<h*(x+.05)))]
    P=P-[gx,0,gz];return P,N,T,I,x*h,y*h
def oku(f):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:]
    def ac(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1',5122:'<i2',5120:'i1'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];s=v.get('byteStride',0);o=v.get('byteOffset',0)+a.get('byteOffset',0);w=np.dtype(t).itemsize*k
        if s and s!=w:q=np.stack([np.frombuffer(b,t,k,o+s*i) for i in range(a['count'])])
        else:q=np.frombuffer(b,t,a['count']*k,o).reshape(-1,k)
        return q/{'<u2':65535,'u1':255,'<i2':32767,'i1':127}[t] if a.get('normalized') else q
    P,N,T,I=[],[],[],[];o=0
    for no in j['nodes']:
        if 'mesh' not in no:continue
        M=np.eye(4)
        if 'matrix' in no:M=np.array(no['matrix']).reshape(4,4).T
        else:
            x,y,z,w=no.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M[:3,:3]=R*np.array(no.get('scale',[1,1,1]));M[:3,3]=no.get('translation',[0,0,0])
        for p in j['meshes'][no['mesh']]['primitives']:
            q=ac(p['attributes']['POSITION'])@M[:3,:3].T+M[:3,3];m=ac(p['attributes']['NORMAL'])@np.linalg.inv(M[:3,:3]);P.append(q);N.append(m/np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-9));T.append(ac(p['attributes']['TEXCOORD_0']));I.append(ac(p['indices']).reshape(-1,3).astype(int)+o);o+=len(q)
    m=j['materials'][0];pb=m.get('pbrMetallicRoughness',{})
    def im(t):
        if t is None:return None
        x=j['textures'][t['index']];s=x.get('source',x.get('extensions',{}).get('EXT_texture_webp',{}).get('source'));v=j['bufferViews'][j['images'][s]['bufferView']];return np.array(Image.open(io.BytesIO(b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB'))
    return [np.concatenate(q) for q in(P,N,T,I)],im(pb.get('baseColorTexture')),im(pb.get('metallicRoughnessTexture')),im(m.get('normalTexture'))
def ornek(P,I,n=120000):
    """Yüzeyden eşit dağılımlı nokta örneği; seyrek köşeli modelde de kesit ölçülebilir."""
    r=np.random.default_rng(3);t=P[I];al=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1);f=r.choice(len(I),n,p=al/al.sum());u,v=r.random((2,n));m=u+v>1;u[m],v[m]=1-u[m],1-v[m];q=t[f];return q[:,0]+(q[:,1]-q[:,0])*u[:,None]+(q[:,2]-q[:,0])*v[:,None]
def webp(a,q):b=io.BytesIO();Image.fromarray(a).save(b,'WEBP',quality=q,method=6);return b.getvalue()
def isla(ad,B=1024):
    k=A[ad];(P,N,T,I),col,rm,nor=oku(S+k.get('kay',ad)+'.glb');P=P.astype(float)
    # uzun eksen +y, yassı eksen z
    c=P.mean(0);w,V=np.linalg.eigh(np.cov((P-c).T));L=V[:,2];r=P.max(0)-P.min(0)
    if max(r)/sorted(r)[1]<1.9 and 0:# çapraz duran model: gerçek uzun eksen
        pass
    i=int(np.argmax(r));ex=np.eye(3)[i] if ad!='buzates' else L;z=np.eye(3)[int(np.argmin(r))];ex=ex-z*(ex@z);ex/=np.linalg.norm(ex)
    if ad=='bosluk':ex=-ex
    if k['tur']=='yay' and 'yon' not in k:k['yon']=90
    if 'yon' in k:z=np.array([0,0,1.]);ex=np.array([np.cos(np.radians(k['yon'])),np.sin(np.radians(k['yon'])),0])
    if ex[1]<0 and i==1 and 'yon' not in k:ex=-ex
    x=np.cross(ex,z);R=np.stack([x,ex,z]);P=P@R.T;N=N@R.T
    def don(a):
        nonlocal P,N;c_,s_=np.cos(np.radians(a)),np.sin(np.radians(a));Q=np.array([[c_,-s_,0],[s_,c_,0],[0,0,1]]);P=P@Q.T;N=N@Q.T
    if k.get('don'):don(k['don'])
    if k.get('ters'):P=P*[-1,1,-1];N=N*[-1,1,-1]
    b=OL[k['tur']][0]
    if k['tur']=='yay':
        P,N,T,I,ux,uy=yaykur(P,N,T,I,k);us=np.unique(I);mp=np.full(len(P),-1);mp[us]=np.arange(len(us));P,N,T,I=P[us],N[us],T[us],mp[I];h=np.ptp(P[:,1]);s=b/h;P=P*s;ux*=s;uy=min(uy*s,.66);fx=min(1.,.185/ux);P[:,0]*=fx;N=N/[fx,1,1];N/=np.linalg.norm(N,axis=1,keepdims=True);ux*=fx;K=ornek(P,I)
        q=K[np.abs(K[:,1])<.05];ka=np.ptp(np.percentile(q[:,2],[4,96]));kx=np.ptp(np.percentile(q[:,0],[8,92]));kal=(float(kx),float(ka))
        for i,o in((0,kx),(2,ka)):
            if o>.040:w=np.clip(1-(np.abs(P[:,1])-.045)/.05,0,1);w=w*w*(3-2*w);P[:,i]*=1-(1-.036/o)*w*np.clip(1-(np.abs(P[:,0])-.08)/.05,0,1)
        k['bas']=.5;meta_=[round(float(ux),3),round(float(uy),3)]
    else:
        meta_=None
    y0,h=P[:,1].min(),np.ptp(P[:,1])
    if k['tur'] in('cift','asa') and k.get('duz',1):
        # sap doğrultulur: iki avucun yerindeki merkezler y eksenine oturur
        K=ornek(P,I);me=lambda q:np.median(K[np.abs(K[:,1]-(y0+h*q))<h*.02],0);a_,b_=me(k['tut']-.10),me(k['tut']+.06);e=np.degrees(np.arctan2(b_[0]-a_[0],b_[1]-a_[1]));don(e) if abs(e)<14 else None;y0,h=P[:,1].min(),np.ptp(P[:,1])
    if k['tur']!='yay':
        s=b/h;K=ornek(P,I);q=K[np.abs(K[:,1]-(y0+h*k['tut']))<h*.022];mx,mz=np.median(q[:,0])+h*k.get('kx',0),np.median(q[:,2])
        for _ in range(4):u=q[np.hypot(q[:,0]-mx,q[:,2]-mz)<h*.035];mx,mz=np.median(u[:,0]),np.median(u[:,2])
        g=np.array([mx,y0+h*k['tut'],mz]);kal=(float(np.median(np.abs(u[:,0]-mx))/.707*2*s),float(np.median(np.abs(u[:,2]-mz))/.707*2*s));P=(P-g)*s
        if k['tur']=='tek':P[:,0]*=1.10;P[:,2]*=1.06# elde boy yüzde 18 uzar, en onu izler
        # el, sapı kavrayabilsin: kabza bölgesi ölçülü kalınlıkta kalır
        hed=dict(tek=.040,cift=.040,asa=.040,hancer=.032,can=.034)[k['tur']];kk=max(kal);
        if kk>hed*1.12 or kk<.024:
            if kk<.024:hed=.027
            uz=dict(tek=.075,cift=.50,asa=.55,hancer=.06,can=.10)[k['tur']];w=np.clip(1-(np.abs(P[:,1]+(.17 if k['tur']=='cift' else 0))-uz*.8)/(uz*.5),0,1);w=w*w*(3-2*w);r_=np.hypot(P[:,0],P[:,2]);ic=np.clip(1-(r_-kk*.75)/(kk*(.6 if kk>hed else 3)),0,1);f=1-(1-hed/kk)*w*ic;P[:,0]*=f;P[:,2]*=f
    if k.get('en'):P[:,[0,2]]*=1-(1-k['en'])*np.clip((P[:,1:2]-.15)/.1,0,1)
    ust=P[:,1].max();meta=meta_ or [round(float(np.ptp(P[:,1])),3),round(float(P[:,1].min()+b*k['bas']),3),round(float(ust),3),round(float(P[:,1].min()),3)]
    res=lambda a:cv2.resize(a,(B,B),interpolation=cv2.INTER_AREA);col,rm,nor=res(col),res(rm) if rm is not None else np.dstack([np.full((B,B),255),np.full((B,B),110),np.full((B,B),200)]).astype(np.uint8),res(nor) if nor is not None else None
    if k.get('renk'):col=boya(col,k['renk'])
    cb=cv2.addWeighted(col,1.35,cv2.GaussianBlur(col,(0,0),1.6),-.35,0)
    H=cv2.cvtColor(col,cv2.COLOR_RGB2HSV).astype(np.float32);ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1));em=np.zeros((B,B),np.float32);yy=np.zeros((B,B),np.float32)
    if k['isi']:
        t=(T*B).astype(np.float32);hy=(P[:,1]-P[:,1].min())/np.ptp(P[:,1])
        for f in I:cv2.fillConvexPoly(yy,np.round(t[f]%B).astype(np.int32) if False else np.round(t[f]).astype(np.int32),float(hy[f].mean()))
        for (a,b_),sa,va,al in k['isi']:
            ton=((H[...,0]>=a)|(H[...,0]<=b_)) if a>b_ else ((H[...,0]>=a)&(H[...,0]<=b_));em=np.maximum(em,cv2.GaussianBlur(ton.astype(np.float32),(0,0),.8)*ss(sa-.10,sa+.08,H[...,1]/255)*ss(va-.12,va+.10,H[...,2]/255)*(yy>=al))
        em=np.clip(em+.45*cv2.GaussianBlur(em,(0,0),4),0,1)
    E=(np.clip(cb/255.*1.15,0,1)*em[...,None]*255).astype(np.uint8)
    # zımparalanmış ayna gibi durmasın, boyanın kendi ışığı görünsün
    g_=rm[...,1].astype(np.float32);me=rm[...,2].astype(np.float32);rm=np.dstack([np.full((B,B),255,np.uint8),np.clip(g_*.92+18,46,235).astype(np.uint8),np.clip(me*.80,0,215).astype(np.uint8)])
    buf=bytearray();vi=[];ac=[]
    def add(d,t=None):
        while len(buf)%4:buf.append(0)
        vi.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(d),**({'target':t} if t else {})));buf.extend(d);return len(vi)-1
    def acc(a,ct,ty,t=34962,mm=0):
        d=dict(bufferView=add(a.tobytes(),t),componentType=ct,count=len(a),type=ty)
        if mm:d['min'],d['max']=a.min(0).tolist(),a.max(0).tolist()
        ac.append(d);return len(ac)-1
    nl=np.linalg.norm(N,axis=1);b0_=~np.isfinite(nl)|(nl<1e-6);N=np.where(b0_[:,None],[0,0,1.],N/np.where(b0_,1,nl)[:,None])
    at=dict(POSITION=acc(P.astype('<f4'),5126,'VEC3',mm=1),NORMAL=acc(N.astype('<f4'),5126,'VEC3'),TEXCOORD_0=acc(T.astype('<f4'),5126,'VEC2'));ix=acc(I.reshape(-1).astype('<u4' if len(P)>65535 else '<u2'),5125 if len(P)>65535 else 5123,'SCALAR',34963)
    im=[webp(cb,88),webp(rm,82)]+([webp(nor,86)] if nor is not None else [])+([webp(cv2.resize(E,(512,512),interpolation=cv2.INTER_AREA),86)] if em.max()>.05 else []);n=2+(nor is not None);nm='KDKostum_'+k['id']
    mt=dict(name=nm,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=1)))
    if nor is not None:mt['normalTexture']=dict(index=2)
    if len(im)>n:mt.update(emissiveTexture=dict(index=n),emissiveFactor=[1,1,1])
    j=dict(asset=dict(version='2.0',generator='Kor Diyar kostum',copyright='Meshy ile uretildi'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(name=nm,mesh=0)],images=[dict(bufferView=add(q),mimeType='image/webp') for q in im],samplers=[dict(magFilter=9729,minFilter=9987)],extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'],textures=[dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=i))) for i in range(len(im))],materials=[mt],meshes=[dict(name=nm,primitives=[dict(attributes=at,indices=ix,material=0)])],accessors=ac,bufferViews=vi)
    while len(buf)%4:buf.append(0)
    j['buffers']=[dict(byteLength=len(buf))];t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4);open(O+k['id']+'.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(buf))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(buf),0x004E4942)+bytes(buf))
    return dict(tur=k['tur'],meta=meta,kabza=[round(v,3) for v in kal],ucgen=len(I),kb=(28+len(t)+len(buf))//1024,isi=round(float((em>.3).mean()),3))
if __name__=='__main__':
    f='/root/isler/kostum/silah_meta.json';D=json.load(open(f)) if os.path.exists(f) else {}
    for a in sys.argv[1:] or A:D[A[a]['id']]=r=isla(a);print(a,A[a]['id'],r,flush=True)
    json.dump(D,open(f,'w'),indent=1)
