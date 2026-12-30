# At Madalyonu (ui/ic_mnt_at.webp) ve At Yemi (ui/at_yemi.webp) simgeleri: python3 uret.py at_ikon <çıktı>
from lib import *
from ozel import ALTIN,GUMUS,kese
def atbasi(s=1,x0=0,z0=0):
    # yele, kulak, alın, burun, çene ve boyun: sağa bakan at başı
    P=[(-.34,-.52),(-.40,-.22),(-.36,.08),(-.24,.32),(-.08,.46),(-.03,.50),(.00,.66),(.075,.52),(.13,.45),(.21,.30),(.31,.10),(.43,-.10),(.455,-.20),(.41,-.285),(.32,-.30),(.25,-.235),(.12,-.13),(.045,-.13),(.03,-.24),(.10,-.40),(.16,-.52)]
    Q=[(p.x,p.y) for p in bez([(x,z,0) for x,z in P],110)];return [(x0+x*s,z0+z*s) for x,z in Q]
def madalyon():
    a=ALTIN();g=GUMUS();levha(daire(.80),.13,a,.045);z=levha(daire(.63),.05,mat('mn','#3a0d10',.25,**dict(pur=.22,coat=1,coatr=.05,leke=('#5a1418','#1c0508',4))),.015);z.location.y=-.055
    for r,k in((.655,.030),(.775,.036)):tup([(x,-.070,y) for x,y in daire(r)],k,a,12,kapali=True)
    for i in range(48):t=i/48*2*pi;kure((cos(t)*.715,-.066,sin(t)*.715),.0235,a,alt=2)
    gu=mat('gum','#d8d4cc',.75,**dict(pur=.42,kir=.8,bump=.15,bolcek=30));b=levha(atbasi(.98,-.03,-.03),.15,gu,.060,6);b.location.y=-.10
    for i in range(9):# yele tutamları
        t=i/8;x=-.10-.29*t**.8;y=.42-.86*t;tup(bez([(x+.10,-.185,y+.10),(x+.02,-.205,y+.07),(x-.05,-.195,y-.03),(x-.045,-.170,y-.15)],14),.026,gu,8)
    koyu=mat('dz','#1b0f0a',0,pur=.35,coat=.6);kure((.135,-.180,.235),.040,koyu,alt=3);kure((.372,-.170,-.170),.020,koyu,alt=3)
    for P in([(.035,-.182,.42),(.10,-.192,.18),(.06,-.182,-.09)],[(.245,-.182,.20),(.17,-.196,.02),(.13,-.182,-.11)],[(.10,-.192,.12),(.20,-.198,.09)]):tup(bez(P,18),.020,a,8)# dizgin
    tasla('#ff6a2a',.050,.05,8,p=(.148,-.192,.055),rot=(pi/2,0,0),m=.4)
    for q in range(4):t=q*pi/2+pi/4;tasla('#e8481c',.055,.05,8,p=(cos(t)*.715,-.085,sin(t)*.715),rot=(pi/2,0,0),m=.4)
    tup([(cos(t)*.115,0,.90+sin(t)*.115) for t in [k/28*2*pi for k in range(28)]],.036,a,12,kapali=True);d=mat('dr','#5a2a14',0,**dict(pur=.55,bump=.5,bolcek=40,kir=.7))
    for s in(-1,1):tup(bez([(s*.02,.03,1.00),(s*.20,.06,1.18),(s*.50,.10,1.42)],18),.040,d,10)
def yem():
    kese('#a8824e')
    for o in list(bpy.context.scene.objects):# kesenin balık arması
        if o.type=='MESH' and o.data.materials and o.data.materials[0].name.startswith('altin'):bpy.data.objects.remove(o)
    s=mat('ar','#d9a441',0,**dict(pur=.5,kir=.5,leke=('#eec46a','#9a6420',14)));random.seed(4)
    for i in range(230):# ağızdan taşan yulaf ve arpa taneleri
        t=random.random()*2*pi;r=random.random()**.5*.44;o=kure((cos(t)*r,sin(t)*r,.86+.16*(1-(r/.44)**2)+random.uniform(-.03,.03)),.052,s,(1,.46,.40),2);o.rotation_euler=(random.uniform(-.7,.7),random.uniform(-.7,.7),random.random()*6)
    for i in range(34):o=kure((random.uniform(-.75,.95),random.uniform(-1.05,-.72),-.83),.055,s,(1,.46,.40),2);o.rotation_euler=(0,random.uniform(-.3,.3),random.random()*6)
    sap=mat('sp','#c49a3e',0,pur=.6,kir=.5)
    for i in range(5):# başaklar
        a=-.62+i*.31;P=bez([(a*.15,.05,.8),(a*.6,.0,1.25),(a*1.15,-.06,1.62)],20);tup([tuple(p) for p in P],.014,sap,6)
        for j in range(11):
            p=P[9+j];e=.045*(1 if j<9 else .7)
            for k in(-1,1):o=kure((p.x+k*.040,p.y-.02,p.z+.02),e,s,(.45,.45,1.15),2);o.rotation_euler=(0,k*.42+a*.5,0)
IS=dict(at_madalyon=(madalyon,(.16,-1,.10)),at_yemi=(yem,(.10,-1,.40)))
