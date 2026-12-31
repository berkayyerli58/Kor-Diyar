"""Takım kombini: bir silahın biçimi korunur, taş/ışık, metal ve gövde renkleri takımın kendi renklerine çevrilir.
Oyunda yalnız iki küçük doku durur (<id>.webp, <id>_i.webp); biçim kaynak silahın dosyasından okunur (kostum_veri.js: kay).
python3 silah_renk.py [id ...]   Önizleme ve simge için tam GLB: /root/isler/kostum/cikti/<id>.glb"""
import sys,json,struct,io,os,numpy as np,cv2
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../oyun/assets/kostum/');CK='/root/isler/kostum/cikti/'
# takım: taş/ışık, süs metali, gövde, gövde parlaklığı
T=dict(kor=('ff5a24','a8854c','1c1719',.8),melek=('ff1e38','8e8a94','1b181d',.85),bicici=('ff2238','d8c4b0','3a0a12',1.),kuzgun=('e01830','84808c','262430',.9),gunes=('ff4a1c','f0b440','5a1410',1.),gok=('3aa4ff','eabc58','16346e',1.),
 kurt=('2f86ff','e0e6f2','8f9cb8',1.),geyik=('ff3420','eab048','2c3f80',1.),bronz=('f04a22','c08c48','4c2016',1.),anka=('ff4a1a','f2bc5c','f2ebe2',1.),sovalye=('ffcf50','edb84a','f0ece4',1.),yarasa=('ff2036','ece4da','241c22',1.),
 seytan=('ff4412','7c3a2a','1d1210',.9),zincir=('ff3030','9a9aa4','2e2e34',.95),firtina=('58b8ff','c8d4e8','1e3c78',1.),saat=('48dcf4','d09a46','6a452a',1.),yilan=('6cf02c','4f9a58','0f2a1a',.95),goksel=('b98cff','e4e4f2','f0eaf6',1.),
 tutulma=('ff2626','a82030','201c20',.9),hilal=('a07cff','e6e6f8','35309c',1.),deniz=('3cf0dc','ee8672','0f5c66',1.),diken=('ff2030','c89850','1c1013',.9),abis=('44f0e6','8ea2b0','12303a',1.),ilahi=('ff8c1c','f6bc3c','f0e6d6',1.))
TIP=dict(tek='Tek El Kılıç',cift='Çift El Balta',asa='Asa',hancer='Hançer',yay='Yay',can='Çan')
# takım, tür, kaynak, ad, açıklama[, asıl renk]
V=[l.split('|') for l in '''kor|cift|bosluk_balta|Kor Yaran|Kor camından iki ağız, bronz işleme
melek|tek|gunes_kilic|Günahın Bedeli|Kara kaburgalar arasında kan kırmızı çekirdek
melek|cift|yilan_balta|Düşmüş Kanat|Kara çelikten iki ölüm kanadı
melek|asa|bosluk_asa|Son Nefes|Kara pençeler arasında kan taşı
melek|yay|bosluk_yay|Ağıt|Kara dikenler ve kızıl kristaller
melek|can|gunes_can|Kara Yargı|Kara üç çatal ve kızıl hilal
bicici|cift|buz_mizrak|Kan Buzu|Donmuş kandan mızrak ucu
bicici|asa|tac_asa|Kan Tacı|Kızıl taç içinde yakut kristal
bicici|hancer|gece_hancer|Kızıl Gece|Yakut çerçeve içinde kan tozu
bicici|yay|buz_yay|Kan Kırığı|Kızıl cam kırıkları ve kemik gövde
kuzgun|tek|bicici_kilic|Kuzgun Gagası|Kara cam ağız ve pençe kabza
kuzgun|asa|kuzgun_asa|Kuzgun Yuvası|Kapanan kara pençeler ve kızıl çatlaklar
kuzgun|hancer|magma_hancer|Kara Gaga|Kızıl damarlı kavisli kara ağız
kuzgun|yay|goksel_yay|Kuzgun Tüyü|Kara tüylerden iki kanat
kuzgun|can|tac_can|Kuzgun Tahtı|Kara çelik taç başlık
gunes|asa|kor_asa|Ejder Güneşi|Altın boynuzlar arasında yanan kalp
gunes|yay|ejder_yay|Altın Ejder|Altın pullu ejder başı ve kor pençeler
gok|tek|ejder_satir|Gök Ejderi|Altın sırtlı lacivert ejder ağzı
gok|can|tac_can|Gök Tacı|Lacivert ve altın taç başlık
kurt|tek|kor_kilic|Kurt Dişi|Gümüş pullar arasında mavi ışık
kurt|cift|buz_mizrak|Kış Avcısı|Gümüş mızrak ucunda mavi damar
kurt|asa|kuzgun_asa|Kurt Pençesi|Gümüş pençeler ve mavi çatlaklar
kurt|yay|geyik_yay|Ay Avcısı|Gümüş boynuz gövde ve kurt tüyü
kurt|can|pence_can|Sürü Beyi|Gümüş pençeler arasında gök taşı
geyik|tek|yilan_kilic|Orman Yemini|Lacivert taş ağız ve altın kabza
geyik|cift|bosluk_balta|Orman Muhafızı|Lacivert cam ağızlar ve altın işleme
geyik|hancer|gece_hancer|Yıldızlı Boynuz|Altın çerçeve içinde yakut tozu
geyik|can|kan_can|Orman Kalbi|Altın işlemeli yakut küre
bronz|cift|kor_balta|Bronz Boynuz|Bronz boynuzlu kurukafa ve kor rünler
bronz|asa|kor_asa|Bronz Kalp|Bronz boynuzlar arasında kor taş
bronz|hancer|kor_hancer|Bronz Pençe|Kor yazılı bronz ağız
bronz|yay|kor_yay|Bronz Ejder|Dövme bronz boynuzdan kollar
anka|tek|gunes_kilic|Anka Alevi|Fildişi ve altın kaburgalar arasında alev
anka|cift|gok_balta|Anka Kanadı|Kızıl cam hilal, altın çerçeve
anka|asa|tac_asa|Anka Tacı|Altın taç içinde alev kristali
anka|hancer|yesim_hancer|Anka Pençesi|Altın çatal ve ikiz alev ağız
anka|can|kor_can|Anka Çiçeği|Fildişi yapraklar arasında alev taşı
sovalye|tek|gok_kilic|Işığın Yemini|Altın boğumlu ak çelik ağız
sovalye|cift|bosluk_balta|Işık Muhafızı|Ak cam ağızlar ve altın işleme
sovalye|asa|tac_asa|Işık Tacı|Altın taç içinde güneş kristali
sovalye|hancer|mavi_hancer|Işık Kıymığı|Altın telkâri ve ışıyan ağız
yarasa|tek|kemik_satir|Yarasa Dişi|Kemikten iki baş arasında kan damarlı ağız
yarasa|cift|yilan_balta|Gece Kanadı|Kemik çerçeveli iki yarasa kanadı
yarasa|asa|bosluk_asa|Kan Bağı|Kemik pençeler arasında kan taşı
yarasa|hancer|kan_hancer|Yarasa Yemini|Kemik kanatlar arasından akan kan
yarasa|can|bosluk_can|Yarasa Tahtı|Kemik kanatlı başlıkta kan taşı
seytan|tek|dev_kilic|Cehennem Hükmü|Lav rünleri ve canavar başlı topuz
seytan|hancer|zumrut_hancer|Cehennem Dikeni|Lav çatlaklı dikenli ağız
seytan|yay|zumrut_yay|Cehennem Tutulması|Lav ışıklı iki ağız
seytan|can|pence_can|Cehennem Pençesi|Yanık pençeler arasında kor taş
zincir|cift|kuzgun_orak|Zincirli Orak|Zincir sarılı çelik orak
zincir|asa|kuzgun_asa|Zindan Pençesi|Çelik pençeler ve kızıl çatlaklar
zincir|hancer|gelgit_hancer|Zincir Kıymığı|Dövme çelik ağız ve kızıl sargı
zincir|yay|kor_yay|Zindan Boynuzu|Çelik boynuz kollar ve kızıl kor
zincir|can|fener_can|Zindan Feneri|Çelik kafes içinde kızıl ateş
firtina|cift|bosluk_balta|Fırtına Yaran|Şimşek camından iki ağız
firtina|asa|bosluk_asa|Fırtına Gözü|Gümüş pençeler arasında şimşek taşı
firtina|hancer|yesim_hancer|Şimşek Çatalı|Gümüş ejder başından çıkan ikiz şimşek
firtina|yay|ejder_yay|Fırtına Ejderi|Mavi pullu ejder başı ve ışıyan pençeler
firtina|can|gunes_can|Yıldırım Çatalı|Gümüş üç çatal ve mavi hilal
saat|tek|gok_kilic|Zaman Kesen|Pirinç boğumlu ağız ve turkuaz taşlar
saat|cift|gok_balta|Sarkaç|Pirinç çerçevede turkuaz cam hilal
saat|asa|gok_asa|Yıldız Saati|Pirinç hilal ve yıldız pusulası
saat|hancer|gece_hancer|Akrep|Pirinç çerçeve içinde turkuaz ışık
saat|yay|gok_yay|Yelkovan|Oymalı pirinç gövde, turkuaz taş damar
yilan|cift|kor_balta|Zehir Boynuzu|Zehir rünlü ağız ve boynuzlu kurukafa
goksel|asa|tac_asa|Göksel Taç|Gümüş taç içinde lila kristal
tutulma|tek|yilan_kilic|Kara Güneş|Kızıl taş ağız, kara kabza
tutulma|cift|gok_balta|Kızıl Hilal|Kara çerçevede kızıl cam hilal
tutulma|hancer|mavi_hancer|Tutulma Kıymığı|Kara telkâri ve kızıl ağız
tutulma|yay|inci_yay|Kara Ay|Kara kanatlar ve kızıl yıldız
tutulma|can|goksel_can|Sönen Güneş|Kara çerçevede kızıl küre
hilal|tek|yilan_kilic|Gece Yarısı|Lacivert taş ağız ve gümüş kabza
hilal|cift|gok_balta|Gece Hilali|Gümüş çerçevede gece mavisi cam
hilal|hancer|aydisi_hancer|Ay Bekçisi|Gümüş kurt başı ve mor oyma
hilal|can|buz_can|Ay Işığı Dalı|Gümüş dallar içinde ay taşı
deniz|tek|firtina_kilic|Deniz Yılanı|Ağza dolanan iki deniz yılanı
deniz|cift|gok_balta|Mercan Hilali|Turkuaz cam hilal, mercan ve inci|1
deniz|asa|gok_asa|Gelgit Asası|Mercan hilal ve turkuaz pusula
deniz|hancer|gelgit_hancer|Batık Hazine|Batık gemiden çıkma ağız, turkuaz sargı|1
deniz|yay|kar_yay|Dalga Kanadı|Turkuaz tüyler ve kurdeleler|1
deniz|can|goksel_can|Deniz Küresi|Mercan çerçevede turkuaz küre
diken|tek|firtina_kilic|Gül Sarmaşığı|Ağza dolanan iki dikenli sarmaşık
diken|cift|kuzgun_orak|Gül Orağı|Altın sırtlı kızıl orak
diken|asa|gunes_asa|Dikenli Taç|Dikenli dallar ve kızıl kristal
diken|yay|geyik_yay|Gül Dalı|Dikenli kara dallar ve kızıl tüyler
diken|can|buz_can|Kızıl Gonca|Dikenli dallar içinde yakut gonca
abis|tek|bicici_kilic|Uçurum Ağzı|Turkuaz cam ağız ve pençe kabza
abis|cift|yilan_balta|Abis Kanadı|Kara çelik kanatlar, içinde turkuaz ışık|1
abis|asa|kor_asa|Abis Kalbi|Kara boynuzlar arasında turkuaz kalp
abis|hancer|zumrut_hancer|Abis Dikeni|Turkuaz çatlaklı dikenli ağız
abis|yay|bosluk_yay|Dipsiz|Kara çelik dikenler ve turkuaz kristaller
abis|can|kor_can|Abis Çiçeği|Kara yapraklar arasında turkuaz taş
ilahi|tek|ejder_satir|Mabet Muhafızı|Altın ejder sırtlı fildişi ağız
ilahi|cift|buz_mizrak|Kutsal Mızrak|Altın gövde ve ışıyan mızrak ucu
ilahi|asa|bicici_asa|Mabet Güneşi|Altın halkada asılı güneş taşı
ilahi|hancer|yilan_hancer|Kutsal Dalga|Dalga dalga oyulmuş altın ağız
ilahi|yay|goksel_yay|Mabet Kanadı|Fildişi tüyler ve altın gövde'''.split('\n')]
# tek silaha özel sapma (taş, metal, gövde, parlaklık) ve ışık haritası olmayan silahta taşın yeri: boy oranı alt-üst, eksene uzaklık (m)
OZ=dict(gunes_asa_r=(None,None,'c08a34',1.),yarasa_cift_r=(None,None,'e8ddd0',1.),zincir_hancer_r=(None,'c0222c',None,None),diken_yay_r=(None,'c01c2c','1c1013',1.))
# takımına göre yerinde boyanan asıl silahlar (dosyanın içindeki renk ve ışık dokusu değişir; boyanmamış hâli /root/isler/kostum/asil)
YER=dict(yilan_kilic='yilan',tac_asa='buz',gok_yay='gok',inci_yay='hilal')
T['buz']=('5cc4ff','dfe8f4','c4d4e8',1.)
TAS=dict(tac_asa=(.845,.985,.052),tac_can=(.80,.93,.050))
kimlik=lambda v:v[0]+'_'+v[1]+'_r'
def ac(yol):
    d=open(yol,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:]
    def im(t):
        if t is None:return None
        x=j['textures'][t['index']];v=j['bufferViews'][j['images'][x.get('source',x.get('extensions',{}).get('EXT_texture_webp',{}).get('source'))]['bufferView']];o=v.get('byteOffset',0);return np.array(Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB'))
    m=j['materials'][0];return j,b,im(m['pbrMetallicRoughness']['baseColorTexture']),im(m.get('emissiveTexture'))
hx=lambda h:np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],np.float32)
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def tas_yeri(kay,j,b):
    a0,a1,r=TAS[kay];p=j['meshes'][0]['primitives'][0];ac_=lambda i,t,k:np.frombuffer(b,t,j['accessors'][i]['count']*k,j['bufferViews'][j['accessors'][i]['bufferView']].get('byteOffset',0)).reshape(-1,k)
    P=ac_(p['attributes']['POSITION'],'<f4',3);U=ac_(p['attributes']['TEXCOORD_0'],'<f4',2);ix=j['accessors'][p['indices']];I=ac_(p['indices'],{5123:'<u2',5125:'<u4'}[ix['componentType']],1).reshape(-1,3);c=P[I].mean(1);h=(c[:,1]-P[:,1].min())/np.ptp(P[:,1]);k=(h>a0)&(h<a1);x0,z0=np.median(c[k][:,0]),np.median(c[k][:,2]);k&=np.hypot(c[:,0]-x0,c[:,2]-z0)<r
    m=np.zeros((1024,1024),np.float32)
    for f in I[k]:cv2.fillConvexPoly(m,np.round(U[f]*1024).astype(np.int32),1.)
    return m
def boya(col,em,tk,oz=None,tas=None):
    """Doku üç bölüme ayrılır: ışıyan taş (ışık haritası), renkli süs metali, renksiz gövde. Her bölümün kendi açıklık-koyuluğu ve işlemesi korunur."""
    ta,me,go,gp=[b if b is not None else a for a,b in zip(T[tk],oz or [None]*4)];c=col.astype(np.float32)/255;H=cv2.cvtColor(col,cv2.COLOR_RGB2HSV).astype(np.float32);s=H[...,1]/255;v=H[...,2]/255;L=c@np.array([.30,.56,.14],np.float32);bl=lambda a,q=.8:cv2.GaussianBlur(a.astype(np.float32),(0,0),q)
    if em is not None:
        e=cv2.resize(em,(col.shape[1],col.shape[0])).max(2).astype(np.float32)/255;w=bl(ss(.10,.40,e));q=e>.35;hh=H[...,0][q&(s>.3)]
        if len(hh)>50:# ışıyan tonla aynı renkteki sönük bölgeler de taştır
            a=np.angle(np.exp(1j*hh/90*np.pi).mean())/np.pi*90%180;dh=np.abs((H[...,0]-a+90)%180-90);w=np.maximum(w,bl(ss(16,7,dh)*ss(.34,.52,s)*ss(.10,.24,v)))
    else:e=np.zeros_like(L);w=np.zeros_like(L)
    if tas is not None:w=np.maximum(w,bl(tas,1.2));e=np.maximum(e,bl(tas,1.2)*ss(.25,.75,v)*.8)
    m=bl(ss(.20,.34,s)*ss(.10,.22,v))*(1-w)
    def ton(maske,renk,g,ek,par=1.):
        k=maske>.5;p=np.percentile(L[k],82) if k.sum()>400 else .5;x=np.clip(L/max(p,.06),0,2.2);y=x**g;r=hx(renk)*par;ust=np.clip(x-1,0,1.2)[...,None]*ek;return r*np.clip(y,0,1.25)[...,None]+ust*(.35+.65*r/max(r.max(),1e-3))
    A,M,G=ton(w,ta,.95,.55),ton(m,me,1.10,.50),ton(1-np.maximum(w,m),go,.95,.34,gp)
    o=A*w[...,None]+M*m[...,None]+G*(1-w-m)[...,None];o=np.clip(o*.90+c*L.mean()*.0+.10*L[...,None],0,1);E=np.clip(A*1.1,0,1)*np.maximum(e,0)[...,None];return (o*255).astype(np.uint8),(E*255).astype(np.uint8)
def webp(a,q):b=io.BytesIO();Image.fromarray(a).save(b,'WEBP',quality=q,method=6);return b.getvalue()
def tam(id,kay,c,i,cik=CK):
    """Kaynak GLB'nin dokuları değişmiş tam kopyası (yalnız önizleme ve simge için)."""
    d=open(kaynak(kay),'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:];m=j['materials'][0];src=lambda t:j['textures'][t['index']]['extensions']['EXT_texture_webp']['source'];yeni={j['images'][src(m['pbrMetallicRoughness']['baseColorTexture'])]['bufferView']:c}
    if i and 'emissiveTexture' in m:yeni[j['images'][src(m['emissiveTexture'])]['bufferView']]=i
    elif i:j['bufferViews'].append(dict(buffer=0,byteOffset=0,byteLength=0));yeni[len(j['bufferViews'])-1]=i;j['images'].append(dict(bufferView=len(j['bufferViews'])-1,mimeType='image/webp'));j['textures'].append(dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=len(j['images'])-1))));m['emissiveTexture']=dict(index=len(j['textures'])-1);m['emissiveFactor']=[1,1,1]
    o=bytearray()
    for k,v in enumerate(j['bufferViews']):
        while len(o)%4:o.append(0)
        q=yeni.get(k,b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]);v['byteOffset']=len(o);v['byteLength']=len(q);o+=q
    while len(o)%4:o.append(0)
    j['buffers']=[dict(byteLength=len(o))];t=json.dumps(j).encode();t+=b' '*(-len(t)%4);open(cik+id+'.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(t)+len(o))+struct.pack('<II',len(t),0x4E4F534A)+t+struct.pack('<II',len(o),0x004E4942)+bytes(o))
def kaynak(k):a='/root/isler/kostum/asil/'+k+'.glb';return a if os.path.exists(a) else D+k+'.glb'
def yerinde(k):
    import shutil;a='/root/isler/kostum/asil/'+k+'.glb';os.makedirs(os.path.dirname(a),exist_ok=True)
    if not os.path.exists(a):shutil.copy(D+k+'.glb',a)
    j,b,col,em=ac(a);c,i=boya(col,em,YER[k],None,tas_yeri(k,j,b) if k in TAS else None);cb,ib=webp(c,86),webp(cv2.resize(i,(512,512),interpolation=cv2.INTER_AREA),86);[tam(k,k,cb,ib,q) for q in(D,CK)]
def yap(v):
    import meshy_silah as ms
    id,kay=kimlik(v),v[2];j,b,col,em=ac(kaynak(kay))
    if len(v)>5:
        a=next(k for k in ms.A if ms.A[k]['id']==kay);c0=ms.oku(ms.S+ms.A[a].get('kay',a)+'.glb')[1];c0=cv2.resize(c0,(1024,1024),interpolation=cv2.INTER_AREA);c=cv2.addWeighted(c0,1.35,cv2.GaussianBlur(c0,(0,0),1.6),-.35,0);i=None
        if em is not None:e=cv2.resize(em,(1024,1024)).max(2)[...,None]/255.;i=np.clip(c*1.15*e,0,255).astype(np.uint8)
    else:ts=tas_yeri(kay,j,b) if kay in TAS else None;c,i=boya(col,em,v[0],OZ.get(id),ts)
    cb=webp(c,82);ib=webp(cv2.resize(i,(512,512),interpolation=cv2.INTER_AREA),84) if i is not None and (em is not None or kay in TAS) else None;open(D+id+'.webp','wb').write(cb)
    if ib:open(D+id+'_i.webp','wb').write(ib)
    tam(id,kay,cb,ib);return len(cb)//1024,len(ib)//1024 if ib else 0
if __name__=='__main__':
    t=0
    for k in YER:
        if not sys.argv[1:] or k in sys.argv[1:]:yerinde(k);print(k,'yerinde')
    for v in V:
        if sys.argv[1:] and kimlik(v) not in sys.argv[1:]:continue
        a,b=yap(v);t+=a+b;print(kimlik(v),v[2],a,b,flush=True)
    print('toplam KB',t)
