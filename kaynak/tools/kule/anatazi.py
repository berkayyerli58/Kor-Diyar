"""Ana Tazı: sırtı kemik dikenlerden yelesi, üç derin pençe yarası, çift kuyruğu ve yarılmış alt çenesi olan sürü anası."""
from tazi import *
def yap():
    y=Yontu((-.52,-.02,-1.30),(.52,1.34,1.14),.0060,bas=((-.30,.62,.50),(.30,1.22,1.12)),hb=.0030);c=y.cap;govde(y,1.22)
    c([(0,.84,.0),(0,.93,.16),(0,.92,.34)],[.12,.155,.12],.05,'Gogus',yas=((1,0,0),.85));r=np.random.default_rng(3)
    for i in range(60):
        q=r.random();a=r.uniform(-1.2,1.2);o=A(0,.86+.10*np.sin(q*3),-.04+.56*q);n=A(np.sin(a),np.cos(a),-.25);p=o+n*A(.135,.100,.1);l=(.13+.20*np.sin(q*2.9))*(1-.35*abs(a))*r.uniform(.7,1.2);d=nrm(n*A(.8,1,1)+A(0,0,-.75));y.boynuz([p-d*.02,p+d*l*.55+A(0,.015,0),p+d*l+A(0,-.02,-.03)],.0195*r.uniform(.8,1.25),'Gogus' if q<.66 else 'Boyun',1,.006,0,ay=False)
    bas(y)
    O=A(0,-.235,.045)
    for s in(-1,1): # yana açılan yarık çene
        c(np.array([(s*.062,1.00,.60),(s*.100,.955,.72),(s*.092,.935,.86),(s*.058,.955,.95)])+O,[.030,.024,.019,.012],.010,'Cene',ay=False);disler(y,np.array([(s*.092,.965,.72),(s*.096,.950,.80),(s*.078,.948,.90)])+O,6,.045,.0075,'Cene',False,sd=5+s,egik=(s*.25,0,0)) if 1 else None
    y.boynuz(np.array([(.070,1.15,.58),(.17,1.20,.52),(.25,1.14,.57),(.265,1.03,.69)])+O,.036,'Bas',1,.010,7);y.boynuz(np.array([(.030,1.16,.68),(.045,1.23,.68),(.045,1.30,.62)])+O,.020,'Bas',1,.008,3)
    for i in range(3):y.ciz([(.05,.90,.30-.07*i),(.16,.80,.26-.08*i),(.20,.66,.22-.09*i)],.012,.022,ay=False)
    kuyruk(y,egri([(.02,.77,-.52),(.15,.84,-.76),(.22,.74,-1.00),(.17,.58,-1.18)],14),.046);kuyruk(y,egri([(-.02,.77,-.52),(-.17,.80,-.74),(-.28,.68,-.94),(-.30,.52,-1.10)],14),.044)
    y.gur(11.,.004,6,3);return y
def isi2(P):x,h,z=np.abs(P[:,0]),P[:,1],P[:,2];return np.clip(isi(P)*1.0+G(z-.30,.3)*ss(.9,1.1,h)*.45,0,1)
B=boya(ten=('150d0c','33201c'),acik='6d4a3e',kir='0a0504',hucre=((.080,.0070,.0046),(.026,.0020,.0022)),isi=isi2,kan=.35,goz='ffb030',boynuz=('1a1411','a08a68'),ten_ro=(.38,.66))
if __name__=='__main__':calis('anatazi',yap(),B,2048,(24000,11000))
