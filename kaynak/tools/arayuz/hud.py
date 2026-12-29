from ortak import *
# ---- can, mana, tecrübe dolguları: kenardan ışık alan koyu cam ----
def dolgu(R,h=36,w=64):
 y=np.linspace(0,1,h)[:,None];v=.42+.40*np.exp(-((y-.24)/.17)**2)-.30*np.clip((y-.5)*2,0,1)+.12*np.exp(-((y-.90)/.10)**2);n=gurultu(h,w,2.2,171,(.7,2.6))*.035;return rgba(rampa(R,v+n))
yaz(dolgu([(0,(20,3,3)),(.3,(62,10,9)),(.6,(114,23,18)),(.82,(158,48,36)),(1,(210,116,90))]),'can')
yaz(dolgu([(0,(3,8,20)),(.3,(12,34,70)),(.6,(26,72,126)),(.82,(62,120,172)),(1,(150,198,228))]),'mana')
yaz(dolgu([(0,(20,10,3)),(.3,(74,44,14)),(.6,(142,94,36)),(.82,(192,142,66)),(1,(238,208,138))]),'tecrube')
yaz(dolgu([(0,(16,4,4)),(.3,(66,18,16)),(.6,(112,34,30)),(.82,(150,58,46)),(1,(200,120,96))]),'dusman')
# ---- portre halkası: örs dişleri ve alev dilleri ----
s=256;c=s/2;t=Tuval(s,s)
for a,b,e in [(196,34,14),(214,26,12),(178,26,12)]:t.kat([dil(c+88*np.cos(np.radians(a)),c+88*np.sin(np.radians(a)),a+8,b,e,-24)],5,1.1,CELIK if e==12 else BRONZ,sirt=True,tohum=300+a,ton=-.03)
for a,b,e in [(112,28,13),(94,22,11),(130,22,11)]:t.kat([dil(c+90*np.cos(np.radians(a)),c+90*np.sin(np.radians(a)),a-6,b,e,20)],5,1.1,CELIK if e==11 else BRONZ,sirt=True,tohum=300+a,ton=-.05)
t.kat(cember(s,s,c,c,101,80),3,1,KOYU,tohum=311,ton=-.04);t.kat(cember(s,s,c,c,99,91),3.6,1.2,BRONZ,tohum=312,ton=.02);t.kat(cember(s,s,c,c,85.5,81),2,1.1,BRONZ,tohum=313,ton=-.10)
for i in range(24):
 a=np.radians(i*15+7.5);p=lambda r,q:(c+r*np.cos(a+q),c+r*np.sin(a+q));t.kat([[p(86.6,-.035),p(90.4,-.045),p(90.4,.045),p(86.6,.035)]],1.4,1,BRONZ,golge=.2,tohum=320+i,ton=-.20)
for a in (-60,20,160,240,75):
 q=np.radians(a);x,y=c+95*np.cos(q),c+95*np.sin(q);u=np.array([np.cos(q),np.sin(q)]);v=np.array([-u[1],u[0]]);P=np.array([x,y]);t.kat([[tuple(P+u*8),tuple(P+v*10),tuple(P-u*8),tuple(P-v*10)]],4,1.1,BRONZ,sirt=True,tohum=350+a,ton=.05)
yaz(t.boya(.65,2.6),'portre')
# ---- bar yuvası: iki göz + ince tecrübe gözü ----
w,h=568,128;t=Tuval(w,h);G=[(0,8),(520,8),(546,26),(546,74),(520,92),(0,92)];t.kat([G],4,1,KOYU,golge=0,tohum=361,ton=-.02)
I=lambda a:[(0,8+a),(520-a*.4,8+a),(546-a,26+a*.5),(546-a,74-a*.5),(520-a*.4,92-a),(0,92-a)];t.kat(np.clip(cokgen(w,h,[I(1.6)])-cokgen(w,h,[I(6)]),0,1),2.2,1.15,BRONZ,tohum=362,ton=-.03)
def goz(x0,y0,x1,y1,k,ton=-.14):
 P=lambda a:[(x0+a,(y0+y1)/2),(x0+k+a*.5,y0+a),(x1-k-a*.5,y0+a),(x1-a,(y0+y1)/2),(x1-k-a*.5,y1-a),(x0+k+a*.5,y1-a)];t.kat(cokgen(w,h,[P(-3.4)]),2,1,BRONZ,tohum=363+int(y0),ton=ton);t.kat(cokgen(w,h,[P(0)]),6,.6,KOYU,oyuk=True,golge=0,tohum=364,ton=-.12)
goz(34,18,504,46,12);goz(34,54,504,82,12)
# sağ uç: küçük dövme alev
for a,b,e,r in [(-52,44,13,BRONZ),(-22,30,11,CELIK),(-84,30,11,CELIK),(40,26,10,CELIK)]:t.kat([dil(528,34 if a<0 else 70,a,b if a!=-52 else 40,e,14 if a<0 else -14)],5,1.1,r,sirt=True,tohum=370+a,ton=.0)
t.kat([[(528,24),(541,37),(528,50),(515,37)]],4,1.1,BRONZ,sirt=True,tohum=381,ton=-.05);t.kat([[(528,30),(535,37),(528,44),(521,37)]],4,1.1,BORDO,sirt=True,tohum=382,ton=.06)
# tecrübe rayı
R=lambda a:[(20,96+a),(470-a,96+a),(482-a,102),(470-a,112-a),(20,112-a)];t.kat([R(0)],2,1,BRONZ,tohum=383,ton=-.14);t.kat([R(3)],3,.6,KOYU,oyuk=True,golge=0,tohum=384,ton=-.12)
yaz(t.boya(.55,2.2),'barlar')
# ---- beceri çubuğu ----
H=112
def orta():
 w=64;t=Tuval(w,H);t.kat([[(-9,10),(w+9,10),(w+9,H-4),(-9,H-4)]],3,1,KOYU,golge=0,tohum=401,ton=-.05,pas=.5)
 for y0,y1,to in [(8,13.5,.02),(18,20.5,-.18),(H-9,H-4,-.08)]:t.kat([[(-9,y0),(w+9,y0),(w+9,y1),(-9,y1)]],2,1.1,BRONZ,tohum=402,ton=to,pas=.4)
 return t.boya(0)
o=orta();z=duz(64,H,(26,21,18),(13,10,9),403,6,(.8,6));m=np.zeros((H,64));m[21:H-9]=1;k=Image.new('RGBA',(64,H));k.alpha_composite(o);k.alpha_composite(rgba(z,m));yaz(k,'cubuk')
def uc():
 """Ocak başlığı: örsten çıkan kıvrık bıçaklar, ortada sönük kor yarığı."""
 w=208;t=Tuval(w,H+40);y=40
 t.kat([[(w+4,y+10),(120,y+10),(84,y+30),(58,y+H-22),(74,y+H-4),(w+4,y+H-4)]],5,1,KOYU,golge=0,tohum=411,ton=-.02)
 # geriye savrulan bıçaklar
 t.kat([dil(96,y+62,186,84,24,26)],8,1.1,CELIK,sirt=True,tohum=412,ton=-.02)
 t.kat([dil(100,y+88,176,88,20,-16)],8,1.1,CELIK,sirt=True,tohum=413,ton=-.08)
 t.kat([dil(120,y+36,214,92,26,34)],9,1.15,BRONZ,sirt=True,tohum=414,ton=.02)
 t.kat([dil(112,y+58,196,78,22,26)],8,1.15,BRONZ,sirt=True,tohum=415,ton=-.03)
 t.kat([dil(142,y+20,232,58,20,40)],7,1.15,BRONZ,sirt=True,tohum=416,ton=.05)
 t.kat([dil(104,y+82,168,66,18,-22)],7,1.1,BRONZ,sirt=True,tohum=417,ton=-.06)
 # ocak gövdesi
 G=[(w+4,y+6),(150,y+6),(116,y+22),(92,y+58),(104,y+H-8),(130,y+H-1),(w+4,y+H-1)];t.kat([G],7,1.05,BRONZ,tohum=418,ton=-.10)
 G2=[(w+4,y+16),(154,y+16),(126,y+30),(106,y+59),(114,y+H-17),(134,y+H-11),(w+4,y+H-11)];t.kat([G2],4,1,KOYU,oyuk=True,golge=0,tohum=419,ton=-.02)
 # örgü kabartma
 for i in range(3):t.kat([serit(egri((132+i*24,y+20),(116+i*22,y+58),(136+i*22,y+H-14)),6,(.5,.5))],2.6,1.1,BRONZ,tohum=421+i,ton=-.12)
 # kor yarığı
 M=cokgen(w,H+40,[[(142,y+58),(160,y+38),(186,y+58),(160,y+80)]]);t.kat([[(132,y+58),(160,y+27),(196,y+58),(160,y+91)]],6,1.1,BRONZ,sirt=False,tohum=425,ton=-.02);t.kat(M,9,.9,BORDO,oyuk=True,golge=0,tohum=426,ton=-.02)
 g=gurultu(*M.shape,3.0*SS,427);k=np.clip(.35-np.abs(g)*.9,0,1)*M;t.isik(nd.gaussian_filter(k,1.2*SS)*M,(255,92,26),1.25)
 return t.boya(.6,2.6)
u=uc();yaz(u,'cubuk_sol');yaz(ayna(u),'cubuk_sag')
# ---- mini harita halkası ----
s=392;c=196;t=Tuval(s,s)
for a,b,e,r,k in [(-38,44,18,BRONZ,-18),(-22,34,14,CELIK,-10),(-54,34,14,CELIK,18)]:t.kat([dil(c+164*np.cos(np.radians(a)),c+164*np.sin(np.radians(a)),a,b,e,k)],7,1.1,r,sirt=True,tohum=500+a,ton=.02)
t.kat(cember(s,s,c,c,180,158),4,1,KOYU,tohum=511,ton=-.04);t.kat(cember(s,s,c,c,178,168),4.4,1.2,BRONZ,tohum=512,ton=.0);t.kat(cember(s,s,c,c,163,158.6),2,1.1,BRONZ,tohum=513,ton=-.12)
for i in range(48):
 a=np.radians(i*7.5);p=lambda r,q:(c+r*np.cos(a+q),c+r*np.sin(a+q));t.kat([[p(163.8,-.016),p(167.4,-.02),p(167.4,.02),p(163.8,.016)]],1.2,1,BRONZ,golge=.15,tohum=520+i%5,ton=-.22)
for a in (90,180,270):
 q=np.radians(a);P=np.array([c+173*np.cos(q),c+173*np.sin(q)]);U=np.array([np.cos(q),np.sin(q)]);V=np.array([-U[1],U[0]]);t.kat([[tuple(P+U*13),tuple(P+V*17),tuple(P-U*13),tuple(P-V*17)]],6,1.1,BRONZ,sirt=True,tohum=560+a,ton=.03)
yaz(t.boya(.7,3),'halka')
# ---- kanal tabelası: iki zincirle asılı bordo levha ----
w,h=356,132;t=Tuval(w,h)
for x in (70,w-70):
 for i,y in enumerate((4,16,28)):
  if i%2:t.kat([[(x-2.4,y-4),(x+2.4,y-4),(x+2.4,y+12),(x-2.4,y+12)]],2,1.1,BRONZ,tohum=571+i,ton=-.08)
  else:
   Y,X=np.mgrid[0:h*SS,0:w*SS]/SS;e=np.hypot((X-x)/.62,Y-y-4);t.kat(np.clip((9-e)*SS*.6+.5,0,1)*np.clip((e-5)*SS*.6+.5,0,1),1.8,1.1,BRONZ,tohum=574+i,ton=-.04)
B_=[(14,40),(w-14,40),(w-14,h-12),(14,h-12)];t.kat([B_],3,1,KOYU,tohum=581);I=cokgen(w,h,[[(19,45),(w-19,45),(w-19,h-17),(19,h-17)]]);im=None
t.kat([[(2,37),(w-2,37),(w-9,42),(w-2,47.5),(2,47.5),(9,42)]],3.2,1.15,BRONZ,tohum=582,ton=.0);t.kat([[(2,h-18),(w-2,h-18),(w-9,h-12.5),(w-2,h-7),(2,h-7),(9,h-12.5)]],3.2,1.15,BRONZ,tohum=583,ton=-.06)
b=t.boya(.65,2.4);z=duz(w-38,h-66,(64,24,19),(30,11,9),584,9,(.6,4));q=rgba(z);e=np.minimum(np.minimum(*np.mgrid[0:h-66,0:w-38][::-1]),np.minimum(*(np.array([[h-67],[w-39]])[:,:,None]*0+1)[:,0]) ) if 0 else None
Y,X=np.mgrid[0:z.shape[0],0:z.shape[1]];ed=np.minimum(np.minimum(X,z.shape[1]-1-X),np.minimum(Y,z.shape[0]-1-Y));z*=(.45+.55*np.clip(ed/14,0,1))[...,None];b.alpha_composite(rgba(z),(19,48));yaz(b,'tabela')
# ---- küçük yuvarlak düğme (harita çerçevesi) ----
def yuv(h,im=None):
 s=52;t=Tuval(s,s);c=26;t.kat(cember(s,s,c,c,24),2.4,1,KOYU,golge=0,tohum=591);t.kat(cember(s,s,c,c,22.6,18),2.2,1.15,BRONZ,tohum=592,ton=.06 if h else -.06);t.kat(cember(s,s,c,c,17.6),4,.7,BORDO if h else KOYU,oyuk=True,golge=0,tohum=593,ton=-.04)
 if im is not None:t.kat(im,1.8,1.1,KEMIK,tohum=594,ton=.03)
 return t.boya(.6,1.6)
R=lambda *a:cokgen(52,52,[list(q) for q in a]);art=R([(23.4,16),(28.6,16),(28.6,36),(23.4,36)],[(16,23.4),(36,23.4),(36,28.6),(16,28.6)]);eks=R([(16,23.4),(36,23.4),(36,28.6),(16,28.6)]);har=svgmaske(52,52,f'<g transform="translate(14 14) scale(.38)">{S["harita"]}</g>')
kap=R(serit([(18,18),(26,26),(34,34)],5),serit([(34,18),(26,26),(18,34)],5));s=Image.new('RGBA',(52*6,52))
for i,(m,h) in enumerate([(art,0),(art,1),(eks,0),(eks,1),(har,0),(har,1)]):s.paste(yuv(h,m),(i*52,0))
yaz(s,'yuvarlak')
# ---- hedef ve patron levhası (9 dilim) ----
s=88;t=Tuval(s,56);P=lambda a:[(a+14,a+4),(s-a-14,a+4),(s-a,28),(s-a-14,52-a),(a+14,52-a),(a,28)];t.kat([P(0)],3,1,KOYU,golge=0,tohum=601,ton=-.03);t.kat(np.clip(cokgen(s,56,[P(2)])-cokgen(s,56,[P(6.2)]),0,1),2.1,1.15,BRONZ,tohum=602,ton=-.02);yaz(t.boya(.55,2),'levha')
