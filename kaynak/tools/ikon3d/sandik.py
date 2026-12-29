# Sandıklar: Yelkor ahşap+bronz, Gülçan kızıl lake+kara demir (kıvrık kapak), Ayaz gümüş+buz. Patron sandığı boynuzlu/taçlı ve daha işlemeli.
from lib import *
def sandik(bolge,c,patron=0,tohum=0,seviye=0):
    random.seed(tohum)
    if bolge=='yelkor':g=AHSAP('#5e3517',(.9,8,8));mt=(BRONZ if not patron else ALTIN)(aod=.10);kose=mt
    elif bolge=='gulcan':g=mat('lake','#7a0f0c',0,.16,coat=1,coatr=.05,kir=.8,kirr='#120202',damar=('#3a0605',2.5,(.9,8,8)),damarb=.12,asin=.35,asinc='#e07050');mt=DEMIR(renk='#3a3a42') if not patron else ALTIN(aod=.10);kose=mt
    else:g=mat('kg','#3c566e',0,.42,damar=('#14222f',3,(.9,8,8)),damarb=.5,kir=.8,kirr='#050a10',asin=.5,asinc='#d8efff',coat=.4);mt=GUMUS(aod=.10);kose=mt
    if patron:g=mat('pg',kar(c,'#120806',.80),0,.30,coat=.8,coatr=.1,kir=.8,kirr='#040202',damar=(kar(c,'#000000',.94),2.5,(.9,8,8)),damarb=.3,asin=.4,asinc=c)
    W,D,H=1.9,1.2,.78;nt=4
    for i in range(nt):# ön ve yan tahtalar
        z=-.40+(i+.5)*H/nt-.0
        for y in(-D/2,D/2):kutu((0,y,z),(W-.04,.09,H/nt-.012),g,.018)
        for x in(-W/2,W/2):kutu((x,0,z),(.09,D-.04,H/nt-.012),g,.018)
    kutu((0,0,-.40),(W+.08,D+.08,.09),kose,.03)
    # kapak: yarım silindir (Gülçan'da kıvrık çatı)
    def kap(a):
        x=cos(a);y=sin(a)
        return (x*(D/2+.03),.42+y*(.50 if bolge!='gulcan' else .40)+(.10*max(0,abs(x)-.62)/.38 if bolge=='gulcan' else 0))
    ns=9
    for k in range(ns):
        a0=pi*k/ns+.012;a1=pi*(k+1)/ns-.012;P=[kap(a0+(a1-a0)*q/4) for q in range(5)];ic=[(p[0]*.90,.42+(p[1]-.42)*.88) for p in P];K=P+ic[::-1];n=len(K);vs=[(x,y,z) for x in(-W/2,W/2) for y,z in K];fs=[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)];pah(ag(vs,fs,g),.014,2,35)
    for x in(-W/2+.03,W/2-.03):
        P=[kap(pi*q/24) for q in range(25)];vs=[(x+s*.03,y*.94,.42+(z-.42)*.94) for s in(-1,1) for y,z in P];n=25;ag(vs,[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)],g)
    # bantlar
    def bant(x,w,kal=.055):
        P=[kap(pi*q/30) for q in range(31)];dis=[(y*1.0+(kal*cos(pi*q/30)),z+kal*sin(pi*q/30)) for q,(y,z) in enumerate(P)];K=dis+P[::-1];n=len(K);vs=[(x+s*w/2,y,z) for s in(-1,1) for y,z in K];pah(ag(vs,[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(j,(j+1)%n,n+(j+1)%n,n+j) for j in range(n)],mt),.014,2,35)
        for y in(-1,1):kutu((x,y*(D/2+.05),0),(w,.055,H+.06),mt,.016)
        for q in(3,8,13,18,23,28):y,z=dis[q];kure((x,y,z),.034,mt,alt=2)
        for z in(-.28,-.06,.16):kure((x,-D/2-.085,z),.034,mt,alt=2)
    for x in(-W/2+.10,W/2-.10):bant(x,.20,.065)
    for x in(-.42,.42):bant(x,.13)
    kutu((0,-D/2-.045,.37),(W+.04,.05,.085),mt,.02);kutu((0,-D/2-.05,.455),(W+.04,.05,.07),mt,.02)
    # köşe ayakları
    for x in(-1,1):
        for y in(-1,1):
            if bolge=='gulcan':tup(bez([(x*W/2,y*D/2,-.42),(x*(W/2+.06),y*(D/2+.06),-.52),(x*(W/2+.14),y*(D/2+.12),-.56)],10),lambda t:.09*(1-.5*t),mt,12)
            else:kure((x*(W/2-.04),y*(D/2-.04),-.48),.12,mt,(1,1,.8),3)
    # kilit
    L=[(-.24,.20),(.24,.20),(.27,-.04),(.12,-.26),(0,-.34),(-.12,-.26),(-.27,-.04)];k=levha(L,.09,mt,.03);k.location=(0,-D/2-.11,.32);k=levha([(x*.74,z*.74-.012) for x,z in L],.05,mt,.018);k.location=(0,-D/2-.155,.32);tup([(x,-D/2-.165,.34+z) for x,z in daire(.125,28)],.026,mt,10,kapali=True);tasla(c,.115,.13,8,p=(0,-D/2-.17,.34),rot=(pi/2,0,0),m=.6)
    # işleme: tahta üstünde kıvrım
    if patron or bolge!='yelkor':
        for s in(-1,1):
            for x,z,r,b in((s*.68,.12,.13,0),(s*.68,-.14,.13,pi)):tup([(p,-D/2-.055,q) for p,q in spiral((x,z),r,1.3,s if b==0 else -s,b+(pi/2))],.015,mt,8)
    if patron:
        bo=FILDISI('#4a3a2e',damar=('#120a06',3,(6,6,1)),pur=.35) if bolge!='ayaz' else BUZ('#c8ecff')
        for s in(-1,1):tup(bez([(s*.62,-.18,.86),(s*.98,-.26,1.04),(s*1.16,-.28,1.36),(s*1.04,-.26,1.62)],30),lambda t:.13*(1-t)**.7+.004,bo,18);o=torna([(.10,-.05),(.17,-.03),(.17,.05),(.11,.07)],mt,28);o.location=(s*.60,-.17,.88);o.rotation_euler=(0,s*.95,0)
        o=levha(yildiz(8,.26,.13),.07,mt,.03,1);o.location=(0,-.42,.90);o.rotation_euler=(-.62,0,0);tasla(c,.12,.14,8,p=(0,-.47,.93),rot=(pi/2-.62,0,0),m=.6)
    # bölge ve taş rengi: üstte büyüyen kor kristalleri
    if not patron:
        if bolge=='ayaz':b=BUZ(kar(c,'#ffffff',.45))
        else:b=MUCEVHER(c,fres=(kar(c,'#000000',.55),kar(c,'#ffffff',.35),.5))
        n=4+int(seviye*3)
        for i in range(n):
            s=1 if i%2 else -1;kristal(random.uniform(.32,.56)*(1+.25*seviye),random.uniform(.075,.12),b,(s*(W/2-.05+random.uniform(-.10,.10)),-D/2+random.uniform(-.10,.02),-.46),(s*random.uniform(.2,.9),random.uniform(-.8,-.1),1),tohum*9+i)
    if bolge=='ayaz':
        b=BUZ('#d4f0ff')
        for i in range(12):# saçak buzları
            x=-W/2+.05+i*(W-.1)/11;kristal(random.uniform(.10,.24),.030,b,(x+random.uniform(-.03,.03),-D/2-.08,.36),(random.uniform(-.1,.1),-.05,-1),i,5,.9)
        kar_=mat('karl','#e8f2fa',0,.7,sss=.3,sssr=(.3,.4,.5),bump=.5,bolcek=22)
        for i in range(7):o=kaya(random.uniform(.14,.26),kar_,60+i,3,3,.10,(1.3,1,.34));o.location=(-.8+i*.27,random.uniform(-.16,.14),.90)
    if bolge=='gulcan' and not patron:
        ip=mat('ip','#c89a3a',0,.6,bump=.4,bolcek=70);tup(bez([(.0,-D/2-.20,.02),(.03,-D/2-.24,-.10),(0,-D/2-.24,-.18)],10),.018,ip,8);kure((0,-D/2-.24,-.20),.05,ip,alt=3)
        for i in range(22):a=i/22*2*pi;tup([(cos(a)*.02,-D/2-.24+sin(a)*.02,-.22),(cos(a)*.055,-D/2-.24+sin(a)*.055,-.46)],.007,ip,5)
import re
_t=open(os.path.join(KOK,'../../src/denge_veri.js')).read();_t=_t[_t.index('KD_SANDIK={'):];_t=_t[:_t.index('};')]
_L=re.findall(r"(\w+):\['([^']*)','(\w+)',(\d+),'(#\w+)','[^']*'(,1)?\]",_t)
IS={'s_'+k:((lambda b=b,c=c,p=p,i=i,sv=sv:sandik(b,c,1 if p else 0,i+1,{'yelkor':int(sv)/25,'gulcan':(int(sv)-25)/20,'ayaz':(int(sv)-45)/20}[b])),(-.42,-1,.42)) for i,(k,n,b,sv,c,p) in enumerate(_L)}
