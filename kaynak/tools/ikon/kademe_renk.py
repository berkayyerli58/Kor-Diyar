"""Beceri simgelerini kademe rengine çevirir (273): Normal sade sarı, Master açık turuncu, Grand kırmızı, Perfect alev kırmızısı.
Figürler oyunun kendi çizimleridir ve değişmez; zemin, ışıma, çerçeve ve süs kademeye göre yeniden boyanır.
Kullanım: python3 kademe_renk.py ESKI/yetenekler.webp YENI/yetenekler.webp   (kaynak, 272 sürümündeki dosyadır)"""
import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw
src=Image.open(sys.argv[1]).convert('RGB');W,H=src.size;S=128;out=Image.new('RGB',(W,H));rs=np.random.RandomState(7)
f=lambda i:np.asarray(i).astype(np.float32)/255
g=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# zemin: (kenar, orta, ışıma) · figür: (gölge, açık) — yumuşak, karanlık olmayan tonlar
Z=[((172,126,48),(236,192,92),(252,228,150)),((176,98,38),(236,156,78),(255,206,142)),((148,38,34),(214,82,70),(255,150,128)),((170,30,10),(236,74,26),(255,176,72))]
OP=[.66,.68,.70,.72]# zeminin opaklığı: koyu tabana karışır, figür olduğu gibi kalır
FG=[((206,164,84),(255,250,226)),((226,150,84),(255,246,228)),((236,150,132),(255,242,234)),((255,178,84),(255,250,214))]
KON=[(84,58,16),(104,46,10),(84,10,10),(96,12,0)]
def kar(a,b,t):t=np.clip(t,0,1)[...,None];return np.array(a)/255*(1-t)+np.array(b)/255*t
def okt(i,k=.262):
    im=Image.new('L',(S*4,S*4),0);d=ImageDraw.Draw(im);k=S*4*k;i*=4;e=S*4;d.polygon([(k+i*.4,i),(e-k-i*.4,i),(e-i,k+i*.4),(e-i,e-k-i*.4),(e-k-i*.4,e-i),(k+i*.4,e-i),(i,e-k-i*.4),(i,k+i*.4)],fill=255);return f(im.resize((S,S),Image.LANCZOS))
DIS,IC,IC2=okt(1),okt(5.5),okt(9);Y,X=np.mgrid[0:S,0:S]/S
def gur(sx,sy):
    a=rs.rand(max(2,int(sy)),max(2,int(sx))).astype(np.float32);return np.asarray(Image.fromarray(a).resize((S,S),Image.BICUBIC))
def alev():# alttan yükselen dilli alev
    n=.5*gur(5,4)+.3*gur(10,7)+.2*gur(20,12);dil=np.abs(np.sin((X+.10*(gur(4,6)-.5))*np.pi*rs.uniform(4.6,5.6)+rs.rand()*3));h=.40+.42*dil*(.55+.9*n);y=1-Y;return ss(.0,.40,h-y)*(.50+.70*n)
def bul(a,r):return np.asarray(g(np.repeat(a[...,None],3,2)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)[...,0]/255
def don(c,i,yeni=False,renkli=False):# renkli: figürün kendisi renkli çizilmiş, doygunluğa bakılmaz
    # yeni: ışını figüre karışmış çizimlerde ilk kademenin sade figürü kullanılır, ışın zemine ayrıca çizilir
    a=f(c);L=a@np.array([.3,.59,.11],np.float32);sat=(a.max(-1)-a.min(-1))/np.maximum(a.max(-1),.04)
    if renkli:sat=sat*0;L=np.clip(L*1.55,0,1)
    m=Image.fromarray((np.clip(ss(.52,.24,sat)*ss(.20,.44,L),0,1)*255).astype(np.uint8))
    dol=m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3));fig=ss(.26,.66,bul(np.asarray(dol)/255.,.7))         # figürün içindeki çizik doku kapanır, kenar yumuşar
    Ls=bul(np.asarray(g(np.repeat(L[...,None],3,2)).filter(ImageFilter.MedianFilter(3))).astype(np.float32)[...,0]/255,.55)
    d=np.hypot(X-.5,Y-.47);z=kar(Z[i][1],Z[i][0],ss(.10,.60,d))
    isin=ss(.34,.80,a.max(-1))*ss(.24,.60,sat)*(1-fig);isin=bul(isin,1.0)*[0,.50,.55,.46][i]                              # kademe ışınları, yumuşatılmış
    z=z*(1-isin[...,None])+np.array(Z[i][2])/255*isin[...,None]
    if yeni and i:
        A=np.arctan2(Y-.5,X-.5);d2=np.hypot(X-.5,Y-.5);n=[0,10,14,18][i];q=(ss(.55,.98,np.cos(A*n/1.)*.5+.5)*ss(.12,.24,d2)*ss(.47,.36,d2)*[0,.42,.50,.55][i])[...,None];z=z*(1-q)+np.array(Z[i][2])/255*q
    if i==0:z=z*(1-(bul(ss(.40,.85,L)*(1-fig),1.4)*.30)[...,None])+np.array(Z[0][2])/255*(bul(ss(.40,.85,L)*(1-fig),1.4)*.30)[...,None]
    if i==3:
        F=bul(alev(),1.2);t=np.clip(F*.95,0,1);al=kar((226,48,8),(255,150,44),ss(.40,1,F));z=z*(1-t[...,None]*.62)+al*t[...,None]*.62
        for _ in range(12):
            x,y,q=rs.uniform(.14,.86),rs.uniform(.10,.55),rs.uniform(.008,.016);e=np.exp(-((X-x)**2+(Y-y)**2)/q**2)[...,None]*.9;z=z*(1-e)+np.array([1,.90,.58])*e
    # figür: açık yerler krem, oyuklar zeminin koyu tonu; sert kenar ve siyah yok
    z=z*OP[i]+np.array(KON[i])/255*.55*(1-OP[i])
    yak=bul(np.asarray(m.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(3)))/255.,1.6);w=bul(ss(.18,.68,Ls)*ss(.60,.30,sat),.55);koy=np.clip(yak*(1-ss(.02,.42,Ls)),0,1)
    gol=np.roll(bul(yak,2.8),(2,1),(0,1));z=z*(1-gol[...,None]*.24)+np.array(KON[i])/255*.6*gol[...,None]*.24
    z=z*(1-koy[...,None]*.42)+np.array(KON[i])/255*.8*koy[...,None]*.42
    fc=kar(FG[i][0],FG[i][1],w**.7);k=z*(1-w[...,None])+fc*w[...,None]
    top=1.10-.30*Y;cz=[(206,172,104),(238,164,86),(232,96,78),(255,120,44)][i];cer=np.minimum(np.array(cz)/255*top[...,None],1);hat=np.clip(DIS-IC,0,1)[...,None]
    q=np.clip(IC-okt(6.6),0,1)[...,None]*.55;k=k*(1-q)+np.array(KON[i])/255*q;k=k*IC[...,None]+cer*hat
    if i>=1:q=np.clip(okt(8.0)-okt(9.4),0,1)[...,None]*[0,.45,.60,.85][i];k=k*(1-q)+np.minimum(cer*1.12,1)*q
    if i>=2:
        for x,y in [(.5,.030),(.5,.970),(.030,.5),(.970,.5)]:
            d=np.abs(X-x)+np.abs(Y-y);e=ss(.060,.048,d)[...,None];ic=ss(.040,.020,d)[...,None];k=k*(1-e)+np.array(KON[i])/255*e;k=k*(1-ic)+(np.array([1,.90,.56]) if i==3 else np.array([1,.76,.66]))*ic
    return g(k*np.maximum(DIS,hat[...,0])[...,None])
for y in range(0,H,S):
    for i in range(4):yn=y//S>=48;x=0 if yn else i*S;out.paste(don(src.crop((x,y,x+S,y+S)),i,yn,y//S==2 and i<2),(i*S,y))
out.save(sys.argv[2],quality=91,method=6)
