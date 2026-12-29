"""python3 uret.py  → oyun/assets/ui/klasik/*  (bütün parçalar 2x)"""
from ortak import *
yaz(pencere(),'pencere')
# ---- karartılmış deri zemin ----
n=256;g=gurultu(n,n,1.0,41);b=gurultu(n,n,5,42);d=np.zeros((n,n))
y,x=np.mgrid[0:n,0:n];cap=(np.sin((x+y)*2*np.pi/8)+np.sin((x-y)*2*np.pi/8))*.5
v=1+.10*g+.09*b+.10*cap;yaz(rgba(np.clip(np.array([17.5,14.2,12.0])*v[...,None],0,255)),'deri')
v=1+.12*g+.10*b;yaz(rgba(np.clip(np.array([11.0,9.4,8.4])*v[...,None],0,255)),'koyu')
# ---- başlık şeridi: bordo deri, üstü aydınlık, altı dikişli ----
w,h=256,56;c=duz(w,h,(58,33,24),(25,14,11),51,7,(.5,3));c[:3]*=1.35;c[-6:]*=.55
yaz(rgba(c),'baslik')
t=Tuval(24,10);t.cizgi(cokgen(24,10,[[(0,2),(24,2),(24,8),(0,8)]]),(8,6,5));t.kat([kutu(16,4,0,1)],1.2,1,BRONZ,golge=0,ton=-.10);im=t.boya(0)
q=Image.new('RGBA',(24,10),(0,0,0,0));s=Tuval(16,4);s.kat([kutu(16,4,0,1)],1.4,1,BRONZ,golge=0,ton=-.06);z=Image.new('RGBA',(24,10),(8,6,5,255));z.alpha_composite(s.boya(0),(4,3));yaz(z,'dikis')
# ---- bölüm şeridi: bordo, uçlarında çapraz örgü ----
w,h=176,44;c=duz(w,h,(60,26,20),(30,12,10),61,8,(.5,4));u=np.abs(np.linspace(-1,1,w))[None,:,None];c=c*(1-.55*u**2.2);c[:2]*=.5;c[-2:]*=.4;im=rgba(c)
def orgu(w,h):
 t=Tuval(w,h);L=[]
 for a,b in [((0,2),(20,h/2)),((0,h-2),(20,h/2)),((9,2),(29,h/2)),((9,h-2),(29,h/2))]:L.append(serit([a,((a[0]+b[0])/2,(a[1]+b[1])/2),b],3.6))
 t.kat(L[:2],1.6,1,BRONZ,ton=-.12,tohum=62);t.kat(L[2:],1.6,1,BRONZ,ton=-.02,tohum=63);t.kat([[(29,h/2-5),(36,h/2),(29,h/2+5),(23,h/2)]],2.4,1.1,BRONZ,sirt=True,tohum=64);return t.boya(.7,1.4)
o=orgu(40,h);k=Image.new('RGBA',(w,h),(0,0,0,0));k.alpha_composite(im);k.alpha_composite(o,(0,0));k.alpha_composite(ayna(o),(w-40,0))
t=Tuval(w,h);t.kat(cokgen(w,h,[[(0,0),(w,0),(w,2),(0,2)],[(0,h-2),(w,h-2),(w,h),(0,h)]]),1,.8,BRONZ,golge=0,ton=-.22);k.alpha_composite(t.boya(0));yaz(k,'serit')
# ---- düğme (9 dilim) ----
def dugme(ust,alt,cer,ton,bas=False,ic=.5):
 w,h=72,52;t=Tuval(w,h);t.kat([kutu(w,h,1,7)],2.2,1,KOYU,golge=0,tohum=71,ton=-.08);m=cokgen(w,h,[kutu(w,h,2.6,6)])-cokgen(w,h,[kutu(w,h,5.6,5)]);t.kat(np.clip(m,0,1),1.5,1.1,cer,tohum=72,ton=ton,golge=.3)
 im=t.boya(.35,1.4);c=duz(w,h,ust,alt,73,7,(.6,5));y=np.linspace(0,1,h)[:,None,None]
 if bas:c=c*(.72+.4*y)
 else:c[7:10]*=1.45;c=c*(1-.25*(y>.55))
 g=kucult(cokgen(w,h,[kutu(w,h,5.6,5)]));k=rgba(c,g)
 golge=nd.gaussian_filter(1-g,3.2);a=np.asarray(k).astype(float).copy();a[...,:3]*=(1-ic*np.clip(golge*1.7,0,1))[...,None];im.alpha_composite(Image.fromarray(a.astype('uint8'),'RGBA'));return im
D={'dugme':((50,40,34),(24,18,16),BRONZ,-.06),'dugme_h':((78,42,32),(38,19,15),BRONZ,.09),'dugme_b':((26,20,17),(40,24,20),BRONZ,-.03,True,.8),'dugme_a':((112,44,33),(56,20,16),BRONZ,.08),'dugme_y':((24,20,18),(16,13,12),KOYU,-.12)}
for a,b in D.items():yaz(dugme(*b),a)
# ---- eşya yuvası: sekizgen, içeri gömük ----
def yuva(cer=BRONZ,ton=-.10,ic=(20,16,14),isik=None,s=76,k=13):
 t=Tuval(s,s);t.kat([kutu(s,s,.6,k)],1.4,.8,KOYU,golge=0,tohum=81,ton=-.12);m=np.clip(cokgen(s,s,[kutu(s,s,1.6,k-.6)])-cokgen(s,s,[kutu(s,s,4.4,k-1.6)]),0,1);t.kat(m,1.4,1.1,cer,tohum=82,ton=ton,golge=.2);im=t.boya(0)
 g=kucult(cokgen(s,s,[kutu(s,s,4.4,k-1.6)]));y,x=np.mgrid[0:s,0:s]/(s-1)*2-1;r=np.clip(np.hypot(x,y),0,1.4);c=np.array(ic,float)*(1.25-.35*r)[...,None]*(1+.10*gurultu(s,s,1.1,83))[...,None]
 e=nd.distance_transform_edt(g>.5);c*=(.35+.65*np.clip(e/11,0,1)**.8)[...,None];sh=np.clip((y+x)*.5+.5,0,1);c*=(.72+.45*sh)[...,None]
 if isik is not None:c+=np.array(isik,float)*(np.exp(-e/6)*.55+.10)[...,None]
 im.alpha_composite(rgba(np.clip(c,0,255),g));return im
yaz(yuva(),'yuva');yaz(yuva(ton=.03,isik=(74,56,36)),'yuva_h');yaz(yuva(ton=.04,isik=(118,40,28)),'yuva_a');yaz(yuva(ton=-.08,isik=(44,92,44)),'yuva_iyi');yaz(yuva(ton=-.08,isik=(126,30,24)),'yuva_kotu')
yaz(yuva(CELIK,-.02,(16,13,12),s=84,k=11),'beceri_yuva');yaz(yuva(BRONZ,.12,(16,13,12),(120,84,40),s=84,k=11),'beceri_yuva_a')
# ---- değer kutusu ----
def alan(ton,ic):
 s=36;t=Tuval(s,s);m=np.clip(cokgen(s,s,[kutu(s,s,.6,2)])-cokgen(s,s,[kutu(s,s,3,1)]),0,1);t.kat(m,1.2,1,BRONZ,golge=0,tohum=91,ton=ton);im=t.boya(0);g=kucult(cokgen(s,s,[kutu(s,s,3,1)]));e=nd.distance_transform_edt(g>.5);c=np.array(ic,float)*(.45+.55*np.clip(e/6,0,1))[...,None]*np.ones((s,s,3));im.alpha_composite(rgba(c,g));return im
yaz(alan(-.19,(15,12,11)),'alan');yaz(alan(-.05,(20,14,12)),'alan_o')
# ---- yuvarlak sayfa sekmesi ----
def sekme(ic,ton,s=68):
 t=Tuval(s,s);c=s/2;t.kat(cember(s,s,c,c,c-1),2.4,1,KOYU,golge=0,tohum=101,ton=-.06);t.kat(cember(s,s,c,c,c-2.6,c-7.4),2.4,1.15,BRONZ,tohum=102,ton=ton);t.kat(cember(s,s,c,c,c-8),4,.7,ic,tohum=103,oyuk=True,golge=.0,ton=-.05);t.kat(cember(s,s,c,c,c-9.4,c-11),.8,.8,BRONZ,tohum=104,ton=-.26,golge=0);return t.boya(.55,1.6)
yaz(sekme(KOYU,-.16),'sekme');yaz(sekme(KOYU,.04),'sekme_h');yaz(sekme(BORDO,.03),'sekme_a')
# ---- pencere kenarına takılan sekme ----
def yan(ic,ton):
 w,h=64,76;t=Tuval(w,h);P=lambda a:[(0,a),(w-a-12,a),(w-a,a+12),(w-a,h-a-12),(w-a-12,h-a),(0,h-a)];t.kat([P(1)],2.4,1,KOYU,golge=0,tohum=111,ton=-.05);t.kat(np.clip(cokgen(w,h,[P(2.6)])-cokgen(w,h,[P(7)]),0,1),2.1,1.1,BRONZ,tohum=112,ton=ton);t.kat(cokgen(w,h,[P(7.6)]),4,.6,ic,oyuk=True,golge=0,tohum=113,ton=-.05);return t.boya(.5,1.6)
yaz(yan(KOYU,-.14),'yan');yaz(yan(BORDO,.04),'yan_a')
# ---- kapat / küçült ----
def kapat(k,h):
 s=40;im=dugme(*(D['dugme_h'] if h else D['dugme'])).resize((s,s),Image.LANCZOS) if 0 else None
 t=Tuval(s,s);t.kat([kutu(s,s,1,5)],2,1,KOYU,golge=0,tohum=121,ton=-.06);t.kat(np.clip(cokgen(s,s,[kutu(s,s,2.4,4.4)])-cokgen(s,s,[kutu(s,s,5.4,3.4)]),0,1),1.5,1.1,BRONZ,tohum=122,ton=.03 if h else -.14)
 t.kat([kutu(s,s,5.8,3.4)],5,.5,BORDO if h else KOYU,oyuk=True,golge=0,tohum=123,ton=-.03)
 L=[serit([(13,13),(20,20),(27,27)],5),serit([(27,13),(20,20),(13,27)],5)] if k=='x' else [[(12,22),(28,22),(28,26.5),(12,26.5)]]
 t.kat(L,1.8,1.1,KEMIK,tohum=124,ton=.05 if h else -.05);return t.boya(0)
s=Image.new('RGBA',(160,40));[s.paste(kapat(k,h),(i*40,0)) for i,(k,h) in enumerate([('x',0),('x',1),('-',0),('-',1)])];yaz(s,'kapat')
# ---- simgeler: kemik rengi kabartma, seçili olan aydınlık ----
AD=list(S);N=8;C=64;im=Image.new('RGBA',(N*C,-(-len(AD)//N)*C))
for i,a in enumerate(AD):
 t=Tuval(C,C);m=svgmaske(C,C,f'<g transform="translate(5 5) scale(.84)">{S[a]}</g>');t.kat(m,2.6,1.0,KEMIK,golge=0,tohum=200+i,ton=.10);im.paste(t.boya(.85,1.5),(i%N*C,i//N*C))
yaz(im,'simge');json.dump({'sutun':N,'idx':{a:i for i,a in enumerate(AD)}},open(KOK+'simge.json','w'))
# ---- ince çerçeve: ipucu ve sohbet ----
def ince(ton,kose,renk,al):
 s=64;t=Tuval(s,s);P=lambda a:kutu(s,s,a,9);t.kat(np.clip(cokgen(s,s,[P(.6)])-cokgen(s,s,[P(4.6)]),0,1),1.6,1,KOYU,golge=0,tohum=131);t.kat(np.clip(cokgen(s,s,[P(1.6)])-cokgen(s,s,[P(3.9)]),0,1),1.2,1.1,BRONZ,golge=0,tohum=132,ton=ton)
 if kose:
  for fx in (0,1):
   for fy in (0,1):
    f=lambda x,y:(s-x if fx else x,s-y if fy else y);t.kat([[f(2,12),f(12,2),f(19,2.600),f(13.5,7),f(7,13.5),f(2.6,19)]],2,1.1,BRONZ,sirt=True,tohum=133,ton=.02)
 im=t.boya(0);g=kucult(cokgen(s,s,[P(3.9)]));b=rgba(np.ones((s,s,3))*np.array(renk,float),g*al);b.alpha_composite(im);return b
yaz(ince(-.08,1,(12,10,9),.965),'ipucu');yaz(ince(-.18,0,(9,8,7),.74),'sohbet')
# ---- kaydırma, sürgü, onay, seçim ----
t=Tuval(16,48);t.kat([kutu(16,48,1,4)],2.4,1.1,BRONZ,golge=0,tohum=141,ton=-.10)
for y in (16,21,26,31):t.cizgi(cokgen(16,48,[[(3,y),(13,y),(13,y+1.8),(3,y+1.8)]]),(26,18,13),.9)
yaz(t.boya(0),'kaydir')
t=Tuval(28,40);t.kat([[(14,1),(26,10),(26,30),(14,39),(2,30),(2,10)]],3,1.1,BRONZ,golge=0,tohum=142);t.kat([[(14,9),(20,14),(20,26),(14,31),(8,26),(8,14)]],3.4,1.1,BORDO,sirt=True,tohum=143,ton=.08);yaz(t.boya(.6,1.2),'surgu')
t=Tuval(64,14);t.kat([kutu(64,14,1,4)],1.8,1,BRONZ,golge=0,tohum=144,ton=-.24);t.kat([kutu(64,14,3.4,3)],3,.8,KOYU,oyuk=True,golge=0,tohum=145,ton=-.08);yaz(t.boya(0),'yol')
def onay(ac,yuv):
 s=36;t=Tuval(s,s);c=18
 if yuv:t.kat(cember(s,s,c,c,17),2,1,KOYU,golge=0);t.kat(cember(s,s,c,c,15.6,12),1.7,1.1,BRONZ,tohum=151,ton=.0 if ac else -.16);t.kat(cember(s,s,c,c,11.5),3,.6,KOYU,oyuk=True,golge=0,tohum=152,ton=-.1)
 else:t.kat([kutu(s,s,1,4)],2,1,KOYU,golge=0);t.kat(np.clip(cokgen(s,s,[kutu(s,s,2.4,3.4)])-cokgen(s,s,[kutu(s,s,5.8,2.4)]),0,1),1.7,1.1,BRONZ,tohum=153,ton=.0 if ac else -.16);t.kat([kutu(s,s,6,2)],3,.6,KOYU,oyuk=True,golge=0,tohum=154,ton=-.1)
 if ac and yuv:t.kat(cember(s,s,c,c,7.5),5,1,BORDO,tohum=155,ton=.16)
 if ac and not yuv:t.kat([serit([(9,18),(15,25),(16.5,26)],5,(.6,1.2))+[],serit(egri((14.5,26),(19,16),(30,6)),5.6,(1.1,.35))],2.2,1.1,BORDO,tohum=156,ton=.26)
 return t.boya(0)
s=Image.new('RGBA',(144,36));[s.paste(onay(a,b),(i*36,0)) for i,(a,b) in enumerate([(0,0),(1,0),(0,1),(1,1)])];yaz(s,'onay')
t=Tuval(28,20);t.kat([[(3,5),(9,5),(14,11),(19,5),(25,5),(14,18)]],2,1,KEMIK,golge=0,tohum=157,ton=-.05);yaz(t.boya(0),'ok')
# ---- bölme çizgileri ----
t=Tuval(64,8);t.kat([[(0,1.5),(64,1.5),(64,6),(0,6)]],2,1,BRONZ,golge=0,tohum=161,ton=-.14);yaz(t.boya(0),'cizgi_y')
t=Tuval(8,64);t.kat([[(1.5,0),(6,0),(6,64),(1.5,64)]],2,1,BRONZ,golge=0,tohum=162,ton=-.14);yaz(t.boya(0),'cizgi_d')
import hud
