"""Yetenek ikonları: karanlık zeminde dövme çelik şekil, becerinin kendi renginde enerji. Her sembol dört aşamada gelişir.
Sütunlar: öğrenilen, Master (mavi kenar), Grand Master (altın kenar), Perfect Master (kızıl kenar).
python3 yetenek.py ../../../oyun/assets/ui"""
import sys,os,json,math,numpy as np,cairocffi as cr
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf
O=sys.argv[1]; S=128; Z=384; rng=np.random.default_rng(4)
class G:
    """-1..1 düzleminde dolu şekiller."""
    def __init__(s):
        s.f=cr.ImageSurface(cr.FORMAT_A8,Z,Z); c=s.c=cr.Context(s.f); c.translate(Z/2,Z/2); c.scale(Z*.355,Z*.355); c.set_line_cap(cr.LINE_CAP_ROUND); c.set_line_join(cr.LINE_JOIN_ROUND)
    def poly(s,p,cut=False):
        c=s.c; c.set_operator(cr.OPERATOR_CLEAR if cut else cr.OPERATOR_OVER); c.move_to(*p[0]); [c.line_to(*q) for q in p[1:]]; c.close_path(); c.fill(); c.set_operator(cr.OPERATOR_OVER)
    def taper(s,pts,w0,w1=0,mid=None,cut=False):
        """Uçları incelen çizgi."""
        P=np.array(pts,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.stack([-T[:,1],T[:,0]],1); t=np.linspace(0,1,len(P)); w=(w0+(w1-w0)*t) if mid is None else mid*np.sin(np.pi*np.clip(t*.94+.03,0,1))**.8
        s.poly(np.concatenate([P+N*w[:,None],(P-N*w[:,None])[::-1]]),cut)
    def line(s,a,b,w0,w1=0,mid=None): s.taper([np.array(a)+(np.array(b)-np.array(a))*t for t in np.linspace(0,1,12)],w0,w1,mid)
    def arc(s,x,y,r,a0,a1,w0,w1=0,mid=None,k=0): t=np.linspace(0,1,40); a=np.radians(a0+(a1-a0)*t); R=r*(1+k*t); s.taper(np.stack([x+np.cos(a)*R,y+np.sin(a)*R],1),w0,w1,mid)
    def ring(s,x,y,r,w,cut=False): c=s.c; c.set_operator(cr.OPERATOR_CLEAR if cut else cr.OPERATOR_OVER); c.set_line_width(w); c.new_path(); c.arc(x,y,r,0,7); c.stroke(); c.set_operator(cr.OPERATOR_OVER)
    def dot(s,x,y,r,cut=False): c=s.c; c.set_operator(cr.OPERATOR_CLEAR if cut else cr.OPERATOR_OVER); c.new_path(); c.arc(x,y,r,0,7); c.fill(); c.set_operator(cr.OPERATOR_OVER)
    def sword(s,x,y,a,l,w=.085):
        """Kabzadan uca kılıç; a: uç yönü (derece)."""
        d=np.array([math.cos(math.radians(a)),math.sin(math.radians(a))]);n=np.array([-d[1],d[0]]);o=np.array([x,y]); g=o+d*l*.24
        s.poly([g+n*w,o+d*l*.86+n*w*.8,o+d*l,o+d*l*.86-n*w*.8,g-n*w]); s.line(g+n*w*3,g-n*w*3,w*.55,w*.55); s.line(o,g,w*.55,w*.55); s.dot(*(o-d*.01),w*.95); s.line(g+d*.06,o+d*l*.80,.0,0,None)
    def flame(s,x,y,h,w,lean=0):
        t=np.linspace(0,1,30); q=np.sin(np.pi*t**.62)**1.0*(1-t)**.18; cx=x+lean*t**1.6+.10*w*np.sin(t*7); L=np.stack([cx-w*q,y-h*t],1);R=np.stack([cx+w*q*(1-.25*t),y-h*t],1); s.poly(np.concatenate([L,R[::-1]]))
    def shard(s,x,y,a,l,w):
        d=np.array([math.cos(math.radians(a)),math.sin(math.radians(a))]);n=np.array([-d[1],d[0]]);o=np.array([x,y]); s.poly([o,o+d*l*.68+n*w,o+d*l,o+d*l*.68-n*w]); 
    def bolt(s,p,w):
        for i in range(len(p)-1): s.line(p[i],p[i+1],w*(1-i/len(p)*.75),w*(1-(i+1)/len(p)*.8))
    def a(s): s.f.flush(); return np.frombuffer(s.f.get_data(),np.uint8).reshape(Z,s.f.get_stride())[:,:Z].astype(np.float32)/255
def basic(g,k): g.sword(-.62,.62,-45,1.75,.10)
def hammer(g,k): # gökten inen kılıç, çatlayan yer
    g.sword(0,-.98,90,1.52,.115)
    for i in range(k+1):
        for q in (-1,1): g.bolt([(q*.10,.60),(q*(.34+.05*i),.62-.20*i+.14),(q*(.52+.08*i),.44-.24*i+.20),(q*(.86-.05*i),.60-.34*i)],.075-.008*i)
    if k>1: [g.sword(q*.58,-.72,90+q*8,.86,.065) for q in (-1,1)]
    g.line((-.72,.86),(.72,.86),0,0,.055)
def storm(g,k): # dönen kılıçlar
    n=(3,4,6,8)[k]
    for i in range(n): a=i*360/n-90; h=math.radians(a); g.arc(math.cos(h)*.42,math.sin(h)*.42,.46,a-150,a+18,0,0,.13-.008*n); 
    g.ring(0,0,.13,.07)
    if k>1: [g.arc(0,0,.93,i*360/n-110,i*360/n-110+30,0,0,.035) for i in range(n)]
def rage(g,k): # üç yönlü kesik
    for i in (-1,0,1): g.arc(-1.5+i*.02,1.35+i*.42,2.05,-68,-22,0,0,.105)
    if k: [g.arc(1.5,1.35+i*.46,2.05,-112,-158,0,0,.05) for i in ((0,) if k==1 else (-.5,.5))]
    if k>2: g.ring(0,0,.96,.045); 
    if k>1: [g.shard(math.cos(h)*.74,math.sin(h)*.74,math.degrees(h),.26,.055) for h in (0.0,math.pi)]
def giant(g,k): # çift ağızlı balta
    g.line((0,.98),(0,-.92),.066,.066); g.dot(0,.94,.10)
    def head(cy,z):
        for q in (-1,1):
            t=np.linspace(-1,1,24); o=np.stack([q*z*(.88-.24*t**2),cy+t*.56*z],1); i=np.stack([q*z*(.10+.16*t[::-1]**2),cy+t[::-1]*.24*z],1); g.poly(np.concatenate([o,i]))
    head(-.36,1.0)
    if k: g.shard(0,-.70,-90,.36,.10)
    if k>1: head(.42,.52)
    if k>2: [g.shard(q*.60,.16+.0*j,90-q*(14+40*j),.46-.08*j,.055) for q in (-1,1) for j in (0,1)]
def sword(g,k): # alev saran kılıç
    for i in range(k+1):
        for q in (-1,1): g.flame(q*(.30+.20*i),.62-.10*i,1.05-.18*i,.115,q*.10)
    g.sword(0,.98,-90,1.94,.10)
def flame(g,k): # ateş fırtınası
    for i in reversed(range(k)):
        for q in (-1,1): g.flame(q*(.48+.17*i),.84-.03*i,1.16-.34*i,.18-.02*i,q*.14)
    g.flame(0,.90,1.86,.42,.12); t=np.linspace(0,1,24); q=np.sin(np.pi*t**.7); f=.10*np.sin(t*4)
    g.poly(np.concatenate([np.stack([f-.17*q,.74-.86*t],1),np.stack([f+.17*q,.74-.86*t],1)[::-1]]),True); g.flame(.02,.72,.46,.075,.02)
def crystal(g,k): # buz mızrağı: yüzeyli kristaller
    def cry(x,y,l,w):
        g.shard(x,y,-47,l,w); d=np.array([math.cos(math.radians(-47)),math.sin(math.radians(-47))]); a=np.array([x,y]); g.taper([a+d*l*t for t in np.linspace(.10,.88,10)],0,0,.020,True)
    cry(-.68,.72,1.94,.18)
    for i in range(k+1): cry(-.70+.20*i,.16-.24*i,(.78,.72,.56,.40)[i],.095-.012*i); cry(-.10+.22*i,.72-.20*i,(.78,.72,.56,.40)[i],.095-.012*i)
def bolt(g,k): # yıldırım zinciri
    def zig(P,w):
        P=np.array(P,float); t=np.linspace(0,1,len(P)); T=np.gradient(P,axis=0); N=np.stack([-T[:,1],T[:,0]],1)/(np.linalg.norm(T,axis=1)[:,None]); W=(w*(1-t)**.8+.004)[:,None]; g.poly(np.concatenate([P+N*W,(P-N*W)[::-1]]))
    B=[[(.10,-.30),(.42,-.20),(.40,.04),(.70,.14),(.90,.44)],[(-.06,-.10),(-.40,-.06),(-.42,.22),(-.72,.30),(-.88,.60)],[(.06,.20),(.32,.38),(.30,.60),(.56,.86)],[(-.04,.30),(-.26,.52),(-.24,.72),(-.46,.94)],[(.14,-.70),(.44,-.66),(.54,-.44),(.90,-.36)],[(.04,-.62),(-.30,-.64),(-.40,-.42),(-.82,-.36)]]
    for b in B[:2*k]: zig(b,.085)
    g.poly([(.20,-1.0),(-.34,.06),(-.03,.04),(-.24,.98),(.36,-.16),(.06,-.14),(.46,-1.0)])
def meteor(g,k): # düşen taş
    x,y=-.34,.38; r=np.array([.40,.44,.37,.43,.39,.45,.38,.42,.40]); a=np.linspace(0,2*np.pi,9,endpoint=False)+.3; V=np.stack([x+np.cos(a)*r,y+np.sin(a)*r],1); g.poly(V)
    for i,j in ((0,4),(2,6),(7,4)): g.taper([V[i]*(1-t)*.92+V[j]*t*.92+np.array([x,y])*.08 for t in np.linspace(.0,1,8)],0,0,.022,True)
    n=3+k
    for i in range(n):
        o=(i-(n-1)/2)/((n-1)/2); a=math.radians(-45+o*24); d=np.array([math.cos(a),math.sin(a)]); b=np.array([x,y])+d*.50; L=1.22-.34*abs(o); p=np.array([-d[1],d[0]]); g.taper([b+d*L*t+p*.05*math.sin(t*5)*(1 if i%2 else -1) for t in np.linspace(0,1,16)],.095,.0)
    for i in range(k): u,v=[(.62,.66),(-.82,-.42),(.28,.92)][i]; g.dot(u,v,.10); g.line((u+.05,v-.05),(u+.34,v-.34),.075)
def elements(g,k): # asa ve taş
    g.line((-.70,.94),(.22,-.10),.062,.062); g.shard(.10,.02,-48,.92,.17); g.arc(.40,-.36,.50,60,212,0,0,.10); g.arc(.40,-.36,.50,60,-88,0,0,.10) if k else None
    for i in range(k): g.flame(-.10-.26*i,.10-.34*i if i<2 else -.10,.56,.10,-.05); g.flame(.44-.02*i,.92-.06*i,.52,.09,.06) if i==0 else g.shard(.62,.30+.2*i,-20,.34,.06)
def sun(g,k): # ilahi darbe
    n=(8,12,16,16)[k]; g.ring(0,0,.26,.10)
    for i in range(n): a=i*360/n-90; h=math.radians(a); l=.62 if i%2==0 else .40; g.shard(math.cos(h)*.36,math.sin(h)*.36,a,l,.072 if k<2 else .058)
    if k: g.dot(0,0,.12)
    if k>2: [g.arc(0,0,.90,i*90-45-20,i*90-45+20,0,0,.05) for i in range(4)]
def holy(g,k): # ay yeli: hilal ve rüzgâr
    g.arc(-.20,-.22,.62,62,298,0,0,.22)
    for i in range(k+1):
        y=.30+.24*i-(.10*k); z=.10*i; t=np.linspace(0,1,40); X=-.80+z+1.30*t; Y=y+.10*np.sin(t*5.2); a=np.linspace(math.pi/2,-math.pi*.85,24); ex,ey=X[-1],Y[-1]-.17; g.taper(np.concatenate([np.stack([X,Y],1),np.stack([ex+np.cos(a)*.17*(1-.35*np.linspace(0,1,24)),ey+np.sin(a)*.17*(1-.35*np.linspace(0,1,24))],1)]),0,0,.058)
    if k: g.shard(.42,-.52,-90,.30,.06); g.shard(.42,-.52,90,.30,.06); g.shard(.42,-.52,0,.22,.05); g.shard(.42,-.52,180,.22,.05)
    if k>2: [g.dot(*q,.05) for q in ((.80,-.30),(.72,-.80),(.10,-.86))]
def kutsama(g,k): # geniş yapraklı lotus ve ışık
    y=.60
    def petal(a,L,w):
        a=math.radians(a); t=np.linspace(0,1,26); d=np.array([math.sin(a),-math.cos(a)]); n=np.array([-d[1],d[0]]); m=np.array([0,y])+d*(t*L)[:,None]; q=np.sin(np.pi*t**.82)**.75
        for W,cut in ((w+.045,True),(w,False)): v=(W*q)[:,None]; g.poly(np.concatenate([m+n*v,(m-n*v)[::-1]]),cut)
    if k: petal(-84,.92,.15);petal(84,.92,.15)
    petal(-54,1.0,.20);petal(54,1.0,.20);petal(-26,1.04,.21);petal(26,1.04,.21);petal(0,1.06,.23)
    g.arc(0,.34,.62,28,152,0,0,.065)
    if k: g.dot(0,-.74,.10)
    if k>1: [g.shard(math.cos(h)*.22,-.74+math.sin(h)*.22,math.degrees(h),.24,.05) for h in np.radians([-90,-30,-150])]; [g.shard(q*.30,-.66,90-q*82,.34,.05) for q in (-1,1)]
    if k>2: g.arc(0,.02,.95,-206,-124,0,0,.055); g.arc(0,.02,.95,-56,26,0,0,.055)
def dragonstorm(g,k): # ejder boynuzu ve yankı
    for q in (-1,1): g.taper([(q*(.10+.62*math.sin(t*1.9)),.30-1.16*t+.10*math.sin(t*3)) for t in np.linspace(0,1,24)],.15,.0); g.line((q*.12,.18),(q*.34,.40),.11,.05); g.shard(q*.10,-.02,-90+q*24,.42,.07)
    g.poly([(-.26,.02),(.26,.02),(.17,.46),(0,.86),(-.17,.46)]); [g.poly([(q*.05,.24),(q*.20,.14),(q*.16,.28)],True) for q in (-1,1)]
    for i in range(k): [g.arc(0,.30,.66+.17*i,q0-20-4*i,q0+20+4*i,0,0,.052) for q0 in (22,158)]
    if k>2: [g.shard(q*.30,.72,90-q*24,.30,.05) for q in (-1,1)]
def ayhalesi(g,k): # çan ve hilal
    t=np.linspace(0,1,24); r=.13+.13*t+.30*t**4; g.poly(np.concatenate([np.stack([-r,-.52+1.0*t],1),np.stack([r,-.52+1.0*t],1)[::-1]])); g.dot(0,.62,.10); g.line((0,-.52),(0,-.76),.07,.07); g.taper([(-.30+.6*q,.22) for q in np.linspace(0,1,10)],0,0,.026,True)
    g.arc(0,-.02,.86,122,418 if k>1 else 58+0 if False else (122+(150,200,260,296)[k]),0,0,.11)
    for i in range(k): [g.shard(q*(.42+.07*i),.40-.34*i,90-q*70,.24,.045) for q in (-1,1)]
def bowed(g,k): g.arc(-.52,.52,1.15,-88,-2,0,0,.09); [g.line((-.70,.70+.18*i),(.72+.0*i,-.72+.18*i),.03,.05) for i in range(-(k>1),1+(k>0))]; g.shard(.40,-.40,-45,.72,.12); g.line((-.50,-.62),(.62,.50),.018,.018)
def eye(g,k): t=np.linspace(-1,1,30); q=.44*(1-t**2); g.poly(np.concatenate([np.stack([t*.92,-q],1),np.stack([t*.92,q],1)[::-1]])); g.dot(0,0,.30,True); g.dot(0,0,.18); [g.shard(math.cos(h)*.52,math.sin(h)*.52,math.degrees(h),.40,.05) for h in np.radians([-90,-60,-120,90,60,120][:2*k])]
def claw(g,k): [g.arc(-1.3+i*.36,1.0,1.9,-66,-20,0,0,.10) for i in range(-1,2+(k>1))]
def drop(g,k): g.flame(0,.78,1.6,.44); [g.dot(q*.66,.50-.3*k,.12) for q in (-1,1)] if k else None
def moon(g,k): g.arc(.08,0,.72,60,300,0,0,.26); [g.shard(.42,-.40+.4*i,-90,.26,.06) for i in range(k)]
def orb(g,k): g.dot(0,0,.40); g.dot(-.12,-.12,.12,True); [g.arc(0,0,.62+.15*i,i*70,i*70+230,0,0,.06) for i in range(k+1)]
def chain(g,k): [g.ring(-.56+.38*i,.56-.38*i,.24,.11) for i in range(4)]; [g.shard(q*.5,q*.5,45 if q>0 else 225,.4,.07) for q in ((1,-1) if k else ())]
M=dict(hammer=hammer,storm=storm,rage=rage,giant=giant,sword=sword,flame=flame,crystal=crystal,bolt=bolt,meteor=meteor,elements=elements,sun=sun,holy=holy,kutsama=kutsama,dragonstorm=dragonstorm,ayhalesi=ayhalesi,basic=basic,
 crack=hammer,crescent=moon,soulcut=rage,dance=storm,shadowstep=moon,poison=drop,claw=claw,moon=moon,arrow=bowed,arrows=bowed,bomb=meteor,eye=eye,target=bowed,soulburst=sun,chainic=chain,darkorb=orb,void=storm,dragonflame=flame)
C=lambda h:np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32)**2.2
# plaka, plaka gölgesi, kenar, sembol
PAL=[('7a6236','2c2011','a98a50','eadcb4'),('8a4e1f','33190a','c08445','f1d5a4'),('5e1512','220706','9a5a33','efc9a2'),('701a12','260605','e0ad4e','ffe9b4')]
y,x=np.mgrid[0:Z,0:Z]/(Z-1)*2-1; octo=np.maximum(np.maximum(np.abs(x),np.abs(y)),(np.abs(x)+np.abs(y))/1.52)
def noise(c): n=rng.random((c,c)).astype(np.float32); return np.asarray(Image.fromarray(n).resize((Z,Z),Image.BICUBIC))
def light(H,k): gx=np.gradient(H,axis=1)*k;gy=np.gradient(H,axis=0)*k; n=np.sqrt(gx*gx+gy*gy+1); L=np.array([-.45,-.68,.58]);L/=np.linalg.norm(L); d=(-gx*L[0]-gy*L[1]+L[2])/n; h=np.array([-.24,-.37,.9]);h/=np.linalg.norm(h); s=np.clip((-gx*h[0]-gy*h[1]+h[2])/n,0,1); return np.clip(d,0,1),s
def figurlu(f,k,out,e):
    """Oyunun kendi savaşçısının beceri duruşundan alınan ışıklı kabartma; arkada ve önde o becerinin enerjisi."""
    im=np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'figur',f.resim+'.png')).convert('RGBA').resize((Z,Z),Image.LANCZOS)).astype(np.float32)/255
    ic=np.clip((e-.108)/.03,0,1);a=im[...,3]*ic;l=np.clip((im[...,0]-.05)/.80,0,1);R=[C(c) for c in f.renkler[k]];r_=np.sqrt(x**2+y**2)
    def kat(ad):
        g=G();getattr(f,ad)(g,k);m=np.clip(g.a(),0,1)*ic;return m
    ar=kat('arka');gu=.62+.16*k;koyu=(C('0b0806')*.75+R[1]*.045)*np.clip(1.15-.5*r_**2,.3,1)[...,None];out=out*(1-ic[...,None]*.90)+koyu*ic[...,None]*.90
    mx,my,mr=getattr(f,'merkez',(0,.5,9));u=np.clip(np.sqrt((x*1.408-mx)**2+(y*1.408-my)**2)/mr-.35,0,1)[...,None];Rk=R[1]*(1-u)+R[2]*u # öz çevresi gövde rengi, dışa doğru ikinci renk
    out=out+(Rk*(gf(ar,14)*.95+gf(ar,5)*.70+gf(ar,1.6)*.65)[...,None]+R[0]*(gf(ar,.8)**3*.26*(1-u[...,0]*.6))[...,None])*gu
    gol=np.roll(np.roll(gf(a,7),8,0),5,1)*(1-a);out=out*(1-.55*gol[...,None]*ic[...,None])
    ken=np.clip(a-gf(a,3.0),0,1)*2.0;ton=C('2a1c10')*(1-l[...,None])**1.5+C('d9b277')*(l[...,None]**1.15)*1.30+C('fff2d0')*(np.clip(l-.62,0,1)[...,None]**1.4)*2.1
    fig=ton+R[1]*(ken*(.55+.22*k))[...,None]+R[2]*(gf(ar,16)*.55)[...,None]*C('c89a5a');out=out*(1-a[...,None])+fig*a[...,None]
    if hasattr(f,'on'): o=kat('on');out=out+(R[1]*(gf(o,8)*.9+gf(o,3)*.6)[...,None]+R[1]*(gf(o,1.6)*.45)[...,None]+R[0]*(gf(o,.7)**2*.55)[...,None])*gu
    return out
# Becerinin özü: (öz ışık, gövde, dış). Kademe yalnız gücü, ek parçaları ve kenar metalini değiştirir.
_CELIK=('fff1d2','d98a3a','5a2410');_ATES=('fff0b8','ff7a1e','8c1a08');_BUZ=('f4feff','5cb8ff','143c86');_SIMSEK=('f2f6ff','7f9cff','2a2a94');_AY_=('fbf6ff','b79cff','3a2a86');_KAN=('ffd9c4','e23a22','5c0a0a');_ZEHIR=('f2ffc8','7cc63a','1c4a14');_GOLGE=('e6e2ff','7a63d8','1c1346');_RUZGAR=('f0fff8','5cc8a8','124a44');_KARA=('ffe0f4','b03ac0','340a4c')
OZ_RENK=dict(hammer=_CELIK,storm=_CELIK,rage=_KAN,giant=_CELIK,sword=_ATES,flame=_ATES,crystal=_BUZ,bolt=_SIMSEK,meteor=_ATES,elements=_KARA,sun=_ATES,holy=_AY_,kutsama=_AY_,dragonstorm=_AY_,ayhalesi=_AY_,basic=_CELIK,moon=_AY_,claw=_KAN,drop=_ZEHIR,bowed=_RUZGAR,eye=_KARA,chain=_GOLGE,orb=_KARA,ngolge=_GOLGE,nbicak=_KAN,nkasirga=_RUZGAR,nnefes=_RUZGAR,ninis=_GOLGE,nsongolge=_GOLGE,ngizlen=_GOLGE,nzehir=_ZEHIR,ndelici=_RUZGAR,nardisik=_RUZGAR,nyagmur=_RUZGAR,nalev=_ATES,nzehirok=_ZEHIR,nejder=_GOLGE,nruzgar=_RUZGAR,nkartal=_SIMSEK,runhalka=_KARA,ruhkilic=_GOLGE,ofke=_KAN)
KENAR=[('2a221b','6f5b43','a8906a'),('10182c','3f5b92','9db8e8'),('2c1c08','9a6a24','ecc472'),('2c0806','9a2c1c','f09a6c')]
def bulut(t,kat=5):
    r=np.random.default_rng(t);o=np.zeros((Z,Z),np.float32);g=1.
    for i in range(kat):
        c=3*2**i+1;n=r.random((c,c)).astype(np.float32);o+=np.asarray(Image.fromarray(n).resize((Z,Z),Image.BICUBIC))*g;g*=.55
    o-=o.min();return o/o.max()
def icon(f,k):
    g=G();f(g,k);m=np.clip(g.a(),0,1);sd=sum(map(ord,f.__name__));e=.985-octo;ic=np.clip((e-.050)/.012,0,1);r_=np.sqrt(x**2+y**2)
    if hasattr(f,'enerji'): rk=getattr(f,'renk',('1c0407','5a0d12','ffd27a','ff6a1c','b8140f','ff7a24'));rk=rk[k] if isinstance(rk,list) else rk;oz,gov,dis=C(rk[2]),C(rk[3]),C(rk[4])
    else: oz,gov,dis=[C(c) for c in OZ_RENK.get(f.__name__,_CELIK)]
    if hasattr(f,'enerji'): ge=G();f.enerji(ge,k);em=np.clip(ge.a(),0,1)
    else: ge=G();isin(ge,0,.05,(7,10,14,19)[k],.10,(.70,.90,1.08,1.25)[k],.050+.010*k);em=np.clip(ge.a(),0,1)*.62
    b1,b2=bulut(sd),bulut(sd+77);gu=(.56,.66,.74,.82)[k]
    duman=np.clip(b1*1.5-.45,0,1)*np.clip(1.25-r_*.95,0,1)
    out=C('080706')*np.clip(1.3-.7*r_,.2,1)[...,None]+dis*(duman*.50*gu)[...,None]+gov*((duman**3)*.30*gu)[...,None]
    hz=gf(m,16)*.85+gf(m,6)*.40;yirt=.45+1.0*b2 # ışık şeklin çevresinden, dumanla yırtılarak yayılır
    out+=(gov*(hz*yirt*.80*gu)[...,None]+dis*(gf(em,12)*yirt*.95*gu)[...,None]+gov*(gf(em,3.2)*yirt*.62*gu)[...,None]+oz*(gf(em,1.1)**1.6*.42*gu*yirt)[...,None])
    if hasattr(f,'oz'): out=out*(1-.85*np.clip((f.oz+.02-r_*1.408)/.06,0,1)*(1-m))[...,None]
    # şekil: iki yüzlü dövme çelik, ışık sol üstten, arkadan beceri rengiyle kenar ışığı
    d=edt(m>.5);kal=max(5.,min(16.,float(d.max())));hg=np.minimum(d,kal)/kal;hg=gf(hg*kal*.95,.8)+gf(rng.random((Z,Z)).astype(np.float32),(.6,5))*2.2+bulut(sd+5,6)*2.0;D,sp=light(hg,1.0)
    t=np.clip(D*1.18-.24,0,1)[...,None];cel=C('0c0b0c')*(1-t)+C('8d857b')*t+C('f6ead2')*(np.clip(t-.55,0,1)**1.5)*1.9
    yan=np.clip(1-d/7.,0,1)*m;cel=cel*(.60+.52*np.clip(.5-y*.55-x*.25,0,1))[...,None]+gov*(yan*np.clip(.55+(x+y)*.55,0,1)*(.75+.35*k))[...,None]+oz*((sp**22)*.85)[...,None]
    gol=np.roll(np.roll(gf(m,5),7,0),5,1)*(1-m);out=out*(1-.80*gol[...,None]);tem=np.clip(gf(m,1.4)*1.8,0,1)*(1-m);out=out*(1-.62*tem[...,None])+gov*(np.clip(gf(m,1.0)-m,0,1)*.35*gu)[...,None]
    mm=gf(m,.6)[...,None];out=out*(1-mm)+cel*mm
    if k: # öne düşen kor taneleri
        q=np.random.default_rng(sd*7+k)
        for _ in range((0,5,10,18)[k]): X,Y,R_=q.uniform(-.8,.8),q.uniform(-.85,.8),q.uniform(.008,.020);dd=np.hypot(x-X,(y-Y)*.8);out+=(oz*np.exp(-(dd/R_)**2)[...,None]+gov*(np.exp(-(dd/(R_*3))**2)*.35)[...,None])
    if hasattr(f,'resim'): out=figurlu(f,k,np.zeros((Z,Z,3),np.float32)+C('0b0806'),.965-octo+.02)
    out*=np.clip(1.12-.42*r_**2.4,.35,1.1)[...,None]
    # kenar: ince, kademe renginde aşınmış metal
    ka=[C(c) for c in KENAR[k]];rim=np.clip(e/.050,0,1);H=np.sin(np.clip(rim,0,1)*np.pi)*7+gf(rng.random((Z,Z)).astype(np.float32),1.1)*3;Dk,sk=light(H,.9);tk=np.clip(Dk*1.2-.25,0,1)[...,None];cer=ka[0]*(1-tk)+ka[1]*tk+ka[2]*(np.clip(tk-.6,0,1)*1.4+(sk**20)[...,None]*.5)
    out=out*ic[...,None]*(.45+.55*np.clip((e-.050)/.09,0,1))[...,None]+cer*(1-ic[...,None])
    A=np.clip(e/.010,0,1)[...,None];out=np.clip(out/(1+.18*np.maximum(out-.6,0)),0,1)**(1/2.2);out=out*A+np.array([.035,.030,.027])*(1-A)
    return Image.fromarray((np.clip(out,0,1)*255+.5).astype(np.uint8)).resize((S,S),Image.LANCZOS)
def runhalka(g,k): # koruyan iki hilal, içinde rün
    for q in (0,180): g.arc(0,0,.86,q-62,q+62,0,0,.12); k and g.arc(0,0,.66,q-40,q+40,0,0,.05)
    g.shard(0,.46,-90,.92,.17); g.line((-.26,.02),(.26,.02),0,0,.06)
    if k>1: [g.dot(math.cos(math.radians(a))*.86,math.sin(math.radians(a))*.86,.075) for a in (-90,90)]
    if k>2: [g.shard(q*.30,.30,-90+q*24,.46,.06) for q in (-1,1)]
def ruhkilic(g,k): # gökten inen kılıçlar
    g.sword(0,-.98,90,1.62,.105)
    for q in (-1,1): g.sword(q*.46,-.78,90,1.22,.075); k>1 and g.sword(q*.82,-.52,90,.86,.055)
    if k: g.arc(0,.30,.62,20,160,0,0,.06)
    if k>2: g.arc(0,.22,.92,28,152,0,0,.05)
M.update(runering=runhalka,bladefall=ruhkilic)
def hancer(g,x,y,a,l,w=.075):
    """Kısa, eğri hançer."""
    d=np.array([math.cos(math.radians(a)),math.sin(math.radians(a))]);n=np.array([-d[1],d[0]]);o=np.array([x,y]);t=np.linspace(0,1,24)[:,None];c=o+d*l*(.30+.70*t)+n*(.13*l*t**2);v=(w*np.sin(np.pi*np.clip(.28+.72*t,0,1))**.6)
    g.poly(np.concatenate([c+n*v,(c-n*v*.55)[::-1]]));g.line(o,o+d*l*.27,w*.60,w*.60);g.line(o+d*l*.28+n*w*2.0,o+d*l*.28-n*w*2.0,w*.5,w*.5);g.dot(*(o-d*.02),w*.80)
def ok(g,x0,y0,x1,y1,w=.036):
    a=np.array([x0,y0]);b=np.array([x1,y1]);d=(b-a)/np.linalg.norm(b-a);n=np.array([-d[1],d[0]]);g.line(a,b-d*.16,w,w);g.poly([b,b-d*.24+n*.115,b-d*.17,b-d*.24-n*.115])
    for q in (0,.10,.20):
        for s in (-1,1):g.line(a+d*q,a+d*(q-.10)+n*s*.12,w*.8,w*.4)
def ngolge(g,k):
    [g.arc(-.10+.16*i,.10,.78-.14*i,105,250,0,0,.10-.02*i) for i in range(k+1)];hancer(g,-.42,.52,-52,1.34,.095);hancer(g,.10,.66,-34,1.0,.075)
def nbicak(g,k): [g.arc(-.95+.0*i,-.95+.0*i,1.02+.26*i,12,78,0,0,.075) for i in range(3+(k>1))];hancer(g,.62,.62,-135,1.30,.090);k and g.line((-.72,.78),(.50,-.72),0,0,.05)
def nkasirga(g,k):
    [g.arc(0,0,.86-.0*i,a,a+92,0,0,.115) for i,a in enumerate((-20,100,220))];[hancer(g,.13*math.cos(math.radians(a)),.13*math.sin(math.radians(a)),a,.62,.080) for a in (30,150,270)];k>1 and g.ring(0,0,.62,.035)
def nnefes(g,k):
    [g.dot(x,y,r) for x,y,r in ((.12,.02,.34),(.46,-.20,.27),(.50,.24,.25),(-.10,.30,.21),(-.04,-.24,.20),(.74,.02,.18))];g.dot(.06,-.04,.085,True);g.dot(.32,-.04,.085,True);g.poly([(.14,.16),(.19,.06),(.24,.16)],True);g.line((-.92,.10),(-.28,.06),.0,.09);k and g.line((-.86,-.20),(-.34,-.12),0,.06);k>1 and g.line((-.80,.40),(-.34,.26),0,.06)
def ninis(g,k):
    hancer(g,-.22,-.86,84,1.36,.090);hancer(g,.24,-.86,96,1.36,.090)
    for q in (-1,1): g.bolt([(q*.12,.58),(q*.40,.66),(q*.58,.50),(q*.90,.62)],.075); k and g.bolt([(q*.16,.70),(q*.42,.86),(q*.70,.80)],.055)
def nsongolge(g,k):
    for x,s in ((-.52,.72),(.52,.72),(0,1.0)):
        g.dot(x,-.42*s-.02,.155*s,x==0 and False);g.poly([(x-.34*s,.80*s),(x-.27*s,-.10*s),(x,-.24*s),(x+.27*s,-.10*s),(x+.34*s,.80*s),(x,.62*s)])
    g.line((-.88,.50),(.88,-.26),0,0,.075);k and g.line((-.88,-.26),(.88,.50),0,0,.075);k>1 and g.arc(0,0,.94,200,340,0,0,.07)
def ngizlen(g,k): # maskeli göz
    g.poly([(-.86,-.36),(0,-.62),(.86,-.36),(.80,.30),(0,.62),(-.80,.30)]);[g.poly([(q*.16,.04),(q*.40,-.20),(q*.70,-.12),(q*.46,.08)],True) for q in (-1,1)];[g.line((-.70,.24+.13*i),(.70,.24+.13*i-.0),0,0,.022) for i in range(0)];k and [g.line((q*.86,-.30),(q*1.02,.48),.07,0) for q in (-1,1)];k>1 and g.shard(0,-.20,-90,.30,.09)
def nzehir(g,k):
    hancer(g,-.60,.62,-45,1.70,.100);[g.poly(np.stack([x+.12*s*np.sin(np.linspace(0,np.pi,20))*np.sin(np.linspace(0,np.pi,20))**.2*np.linspace(.2,1.35,20),y+.34*s*np.linspace(0,1,20)],1).tolist()+np.stack([x-.12*s*np.sin(np.linspace(0,np.pi,20))*np.linspace(.2,1.35,20),y+.34*s*np.linspace(0,1,20)],1)[::-1].tolist()) for x,y,s in ((.42,.16,1.2),(.02,.52,.9),(.72,-.12,.9))[:2+(k>0)]];k>1 and g.arc(0,0,.92,150,250,0,0,.06)
def ndelici(g,k): ok(g,-.86,.62,.88,-.62,.050);[g.arc(.10+.26*i,-.07-.19*i,.36-.04*i,40,250,0,0,.055) for i in range(1+k)]
def nardisik(g,k): [ok(g,-.80+.10*abs(i),.40*i+.18,.78-.10*abs(i),.40*i-.18,.040) for i in ((-1,0,1) if k<2 else (-1.5,-.5,.5,1.5))]
def nyagmur(g,k): [ok(g,x-.12,-.90+y,x+.12,.42+y,.038) for x,y in ((-.56,.10),(0,-.02),(.56,.16))];k and [ok(g,x-.06,-.86,x+.06,-.16,.028) for x in (-.29,.29)];g.arc(0,.44,.80,24,156,0,0,.07);k>1 and g.arc(0,.24,.80,34,146,0,0,.05)
def nalev(g,k): ok(g,-.84,.66,.40,-.32,.046);g.flame(.42,.30,1.14,.34,-.10);g.flame(.10,.40,.62,.18,-.12);k and g.flame(.74,.34,.66,.18,.08);g.dot(.42,.02,.10,True)
def nzehirok(g,k): ok(g,-.86,.72,.76,-.72,.046);[g.dot(x,y,r) for x,y,r in ((.50,.34,.24),(.16,.58,.17),(-.30,-.28,.19),(.02,-.58,.13))[:3+(k>0)]];g.dot(.50,.34,.10,True);g.dot(-.30,-.28,.08,True)
def nejder(g,k):
    t=np.linspace(0,1,60);g.taper(np.stack([-.80+1.22*t+.16*np.sin(t*9),.70-1.02*t+.22*np.sin(t*9+1.1)],1),.03,.17);g.poly([(.30,-.20),(.42,-.58),(.72,-.66),(1.0,-.44),(.74,-.36),(.96,-.24),(.62,-.10)]);g.dot(.62,-.48,.045,True);[g.line(a,b,.075,0) for a,b in (((.46,-.52),(.18,-.92)),((.58,-.60),(.44,-.98)))];k and [g.line((x,y),(x-.20,y-.18),.06,0) for x,y in ((-.12,.02),(-.44,.34))];k>1 and g.line((.84,-.40),(1.0,-.02),.035,0)
def nruzgar(g,k):
    for y,l,r in ((-.44,.70,.24),(-.02,.90,.28),(.42,.62,.22))[:2+(k>0)]: g.line((-.88,y),(-.88+l*1.2,y),.02,.075);g.arc(-.88+l*1.2,y-r,r,90,-160,.075,.01)
    g.poly([(.10,.86),(.30,.52),(.62,.60),(.92,.80),(.88,.92),(.12,.92)])
def nkartal(g,k):
    t=np.linspace(-1,1,40);g.poly(np.concatenate([np.stack([t*.90,-.44*(1-t**2)+.05],1),np.stack([t*.90,.40*(1-t**2)+.05],1)[::-1]]));g.dot(0,.03,.33,True);g.dot(0,.03,.25);g.poly([(0,-.18),(.065,.03),(0,.24),(-.065,.03)],True);g.arc(0,.42,1.02,222,318,0,0,.12);k and [g.line((q*.60,.44),(q*.42,.86),.07,0) for q in (-1,1)];k>1 and g.line((0,.52),(0,.94),.07,0)
M.update({f.__name__:f for f in (ngolge,nbicak,nkasirga,nnefes,ninis,nsongolge,ngizlen,nzehir,ndelici,nardisik,nyagmur,nalev,nzehirok,nejder,nruzgar,nkartal)})
# Öfke: başını kaldırmış, kollarını açmış, kükreyen savaşçı. Arkasındaki kızıl enerji ayrı katmandır ve kademeyle çoğalır.
def yumus(P,n=9,kapali=True):
    """Noktalardan geçen yumuşak eğri (Catmull-Rom)."""
    P=np.array(P,float);N=len(P);o=[]
    for i in range(N if kapali else N-1):
        a,b,c,d=(P[(i+j)%N] if kapali else P[min(N-1,max(0,i+j))] for j in (-1,0,1,2))
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
def ofke(g,k):
    iki=lambda P:[P,[(-x,y) for x,y in P]]
    # gövde: boyun, omuz, açık kol, koltuk altı, kanat kası, bel, kalça
    yan=[(.085,-.40),(.17,-.35),(.31,-.35),(.45,-.375),(.565,-.325),(.70,-.285),(.80,-.285),(.90,-.385),(1.00,-.52),(1.10,-.485),(1.075,-.36),(.97,-.20),(.86,-.095),(.74,-.075),(.60,-.085),(.485,-.04),(.455,.10),(.40,.28),(.315,.46),(.33,.60),(.43,.82),(.50,1.06),(.13,1.06),(.06,.86)]
    g.poly(yumus(yan+[(0,.80)]+[(-x,y) for x,y in yan[::-1]]+[(0,-.36)],6))
    # eller: solda kılıcı kavrayan yumruk, sağda açık parmaklar
    g.dot(-1.06,-.54,.098);g.sword(-1.02,-.40,-101,.98 if k<3 else 1.06,.060)
    g.dot(1.05,-.54,.085);[g.line((1.05,-.55),(1.05+.25*math.cos(math.radians(h)),-.55+.25*math.sin(math.radians(h))),.040,.022) for h in (-138,-106,-80,-54,-16)]
    # baş: çene yukarıda, saçlar geriye savrulur
    [g.taper(yumus(P,10,False),w,0) for P,w in (([(.02,-.76),(.16,-.90),(.36,-.93),(.56,-1.02)],.085),([(.08,-.70),(.25,-.79),(.44,-.78),(.62,-.86)],.075),([(.11,-.62),(.25,-.65),(.40,-.62),(.53,-.68)],.055),([(-.03,-.76),(.03,-.92),(.18,-1.02),(.34,-1.13)],.080),([(-.10,-.74),(-.09,-.88),(.02,-1.00),(.10,-1.12)],.065),([(-.14,-.66),(-.20,-.76),(-.17,-.88)],.045))]
    g.poly(yumus([(-.155,-.70),(0,-.80),(.155,-.70),(.165,-.55),(.10,-.395),(0,-.355),(-.10,-.395),(-.165,-.55)],8))
    # oyma çizgiler: kaş, göz, kükreyen ağız, göğüs, karın, omuz, kol
    for q in (-1,1):
        g.line((q*.035,-.625),(q*.135,-.690),.020,.010,cut=True) if False else g.taper(yumus([(q*.030,-.615),(q*.085,-.640),(q*.140,-.695)],8,False),.020,.008,cut=True)
        g.poly([(q*.045,-.585),(q*.120,-.625),(q*.105,-.575)],True)
        g.taper(yumus([(q*.035,.075),(q*.20,.125),(q*.345,.055),(q*.425,-.055)],8,False),.012,0,.024,True)
        g.taper(yumus([(q*.335,-.345),(q*.375,-.20),(q*.445,-.085)],8,False),.012,0,.019,True)
        g.taper(yumus([(q*.555,-.215),(q*.655,-.165),(q*.765,-.185)],8,False),.012,0,.016,True)
        g.taper(yumus([(q*.86,-.29),(q*.925,-.30),(q*.985,-.40)],8,False),.010,0,.013,True)
        g.taper(yumus([(q*.30,.17),(q*.235,.32),(q*.20,.50)],8,False),.012,0,.018,True)
        for y in (.235,.345,.455): g.taper(yumus([(q*.020,y),(q*.10,y+.012),(q*.165,y-.018)],8,False),.012,0,.014,True)
        g.taper(yumus([(q*.05,-.315),(q*.17,-.275),(q*.29,-.285)],8,False),.012,0,.014,True)
        g.taper(yumus([(q*.12,.62),(q*.19,.82),(q*.23,1.04)],8,False),.012,0,.017,True)
    g.poly(yumus([(-.066,-.525),(0,-.545),(.066,-.525),(.058,-.435),(0,-.400),(-.058,-.435)],8),True)
    g.poly([(-.050,-.523),(-.030,-.527),(-.038,-.490)]);g.poly([(.050,-.523),(.030,-.527),(.038,-.490)])
    g.taper([(0,y) for y in np.linspace(-.24,.52,20)],.012,0,.019,True);g.taper(yumus([(-.30,.575),(0,.625),(.30,.575)],10,False),.017,.017,cut=True)
def ofke_enerji(g,k):
    n=(9,13,17,21)[k];R=(.92,1.06,1.18,1.26)[k]
    for i in range(n):
        h=-90+(i-(n-1)/2)*(300/(n-1));u=R*(.72+.28*abs(math.sin(i*2.4+1)));c,s=math.cos(math.radians(h)),math.sin(math.radians(h));e=.10*(-1)**i
        t=np.linspace(0,1,16);r=.22+(u-.22)*t;g.taper(np.stack([c*r-s*e*np.sin(t*4.2)*t,-.08+s*r+c*e*np.sin(t*4.2)*t],1),.115+.012*k,0)
    if k>1: g.arc(0,-.08,1.12,150,390,0,0,.035)
    if k>2: g.arc(0,-.08,.90,165,375,0,0,.028);[g.dot(1.17*math.cos(a),-.08+1.17*math.sin(a),.030) for a in np.linspace(2.9,6.5,9)]
M['warFury']=ofke
def E(g,P,w0,w1=0,n=10): g.taper(yumus(P,n,False),w0,w1)
def cut(g,P,w,n=9): g.taper(yumus(P,n,False),.010,0,w,True)
# Karanlık Vuruş: açık avuçtan fırlayan mor küre
def karavurus(g,k):
    E(g,[(-1.02,.98),(-.74,.72),(-.46,.42),(-.30,.24)],.27,.17);g.poly(yumus([(-.50,.30),(-.38,.08),(-.16,-.06),(.02,.02),(.06,.22),(-.06,.42),(-.28,.50)],8))
    for P,w in (([(-.36,.10),(-.40,-.16),(-.34,-.40),(-.24,-.56)],.070),([(-.24,.00),(-.20,-.28),(-.08,-.50),(.02,-.60)],.074),([(-.08,.02),(.06,-.16),(.22,-.30),(.34,-.34)],.072),([(.00,.18),(.18,.10),(.36,.06),(.48,.08)],.064),([(-.10,.42),(.06,.50),(.22,.48),(.32,.40)],.070)): E(g,P,w,.034)
    cut(g,[(-.34,.22),(-.20,.16),(-.06,.20)],.020);cut(g,[(-.30,.34),(-.18,.28),(-.06,.32)],.016);cut(g,[(-.80,.92),(-.60,.66),(-.44,.46)],.022)
    for x,y in ((-.86,.62),(-.66,.44)): E(g,[(x,y),(x+.20,y+.26)],.040,.040,4)
    r=(.20,.23,.26,.29)[k];g.dot(.50,-.52,r);g.dot(.50,-.52,r*.58,True);g.dot(.46,-.56,r*.22)
def karavurus_e(g,k):
    for i in range((7,10,13,17)[k]): h=i*2.399;u=.32+.38*((i*7)%5)/5+.06*k;g.line((.50+.16*math.cos(h),-.52+.16*math.sin(h)),(.50+u*math.cos(h),-.52+u*math.sin(h)),.060,0)
    for i in range(3+k): q=(i-(2+k)/2)*.16;E(g,[(.40+q*.3,-.42+q),(.02+q,-.02+q),(-.50+q*1.4,.34+q*1.2)],.060+.010*k,0)
karavurus.enerji=karavurus_e;karavurus.renk=('0c0418','2c1050','f0c8ff','a24cff','4a18a8','8a3cf0')
# Alev Vuruşu: yarılan zeminden yükselen alevler
def alevvurus(g,k):
    for x,h,w,l in ((-.56,.80,.22,-.10),(.56,.84,.22,.10),(-.29,1.18,.25,-.05),(.31,1.24,.25,.05),(0,1.62,.32,.02))[0 if k else 0:]: g.flame(x,.52,h,w,l)
    for x,h,w in ((0,.92,.13),(-.30,.62,.090),(.32,.66,.090)): 
        t=np.linspace(0,1,24);q=np.sin(np.pi*t**.62)*(1-t)**.3;g.poly(np.concatenate([np.stack([x-w*q,.44-h*t],1),np.stack([x+w*q,.44-h*t],1)[::-1]]),True)
    for P in ([(-1.0,.74),(-.62,.62),(-.24,.66),(0,.60)],[(1.0,.74),(.62,.62),(.24,.66),(0,.60)]): E(g,P,.030,.105)
    for a,b in (((-.52,.68),(-.72,.98)),((-.10,.66),(-.20,1.02)),((.20,.66),(.34,1.0)),((.58,.68),(.84,.94))): g.line(a,b,.060,0)
    k>1 and [g.shard(x,y,a,.26,.07) for x,y,a in ((-.80,.36,-122),(.80,.36,-58),(-.92,.02,-112),(.92,.0,-68))]
def alevvurus_e(g,k):
    for i in range((7,9,12,15)[k]): h=-90+(i-((7,9,12,15)[k]-1)/2)*(190/((7,9,12,15)[k]-1));u=(.95,1.05,1.15,1.22)[k]*(.74+.26*abs(math.sin(i*2.1)));c,s=math.cos(math.radians(h)),math.sin(math.radians(h));g.line((c*.2,.50+s*.2),(c*u,.50+s*u*1.35),.11+.012*k,0)
alevvurus.enerji=alevvurus_e;alevvurus.renk=('1a0803','5a1c08','ffe08a','ff7a1c','c02408','ff8a2c')
# Hayalet Vuruşu: kukuletalı ruh ve savrulan kuyruğu
def hayaletvurus(g,k):
    g.poly(yumus([(.30,-.92),(.62,-.80),(.78,-.50),(.72,-.16),(.52,.06),(.30,.22),(.06,.42),(-.24,.62),(-.62,.78),(-1.0,.84),(-.70,.60),(-.44,.38),(-.62,.36),(-.84,.38),(-.52,.14),(-.26,-.02),(-.14,-.22),(-.10,-.54),(.04,-.82)],7))
    g.poly(yumus([(.30,-.72),(.50,-.62),(.58,-.40),(.52,-.16),(.34,-.02),(.18,-.10),(.10,-.32),(.14,-.58)],8),True)
    for q in (-1,1): g.poly([(.345+q*.035,-.385),(.345+q*.085,-.475),(.345+q*.185,-.560),(.345+q*.165,-.420),(.345+q*.095,-.360)])
    g.poly(yumus([(.265,-.27),(.345,-.31),(.425,-.27),(.40,-.12),(.345,-.03),(.29,-.12)],5))
    E(g,[(.62,-.02),(.82,.02),(.98,-.10),(1.06,-.28)],.085,.020);[E(g,[(1.0+.0*i,-.14),(1.06+.05*i,-.30-.05*i)],.032,0,4) for i in (-1,0,1)]
    cut(g,[(.10,.16),(-.16,.36),(-.52,.60)],.024);cut(g,[(-.04,-.02),(-.26,.16),(-.50,.26)],.020)
    k>0 and E(g,[(.36,.40),(.10,.66),(-.26,.86),(-.60,.98)],.062,0);k>2 and E(g,[(.62,.32),(.42,.64),(.12,.88)],.050,0)
def hayaletvurus_e(g,k):
    for i in range(3+2*k): q=(i-(2+2*k)/2)/(1+k);E(g,[(.60,-.42+.30*q),(.10,-.02+.44*q),(-.46,.34+.52*q),(-1.05,.62+.56*q)],.10+.012*k,0)
    g.arc(.34,-.40,.62,-170,70,0,0,.05+.012*k)
hayaletvurus.enerji=hayaletvurus_e;hayaletvurus.renk=('060a1c','18204c','e4f4ff','8a7cff','3040b0','7a88ff')
# Karanlık Taş: ortası kapkara çekirdek, çevresinde dönen büyü halkaları ve kopuk parçalar
def karatas(g,k):
    g.dot(0,0,.47);g.dot(0,0,.36,True);g.dot(-.11,-.13,.070)
    for i in range(3+k): h=360*i/(3+k)-70;g.arc(0,0,.70,h,h+250/(3+k),0,0,.12)
    for i in range(4+2*k): h=360*i/(4+2*k)+20;c,s=math.cos(math.radians(h)),math.sin(math.radians(h));g.shard(.86*c-.05*s,.86*s+.05*c,h+58,.30+.02*k,.085)
    k>1 and g.ring(0,0,.565,.030);k>2 and [g.dot(.565*math.cos(a),.565*math.sin(a),.050) for a in np.linspace(0,6.283,9)[:-1]]
def karatas_e(g,k):
    n=(9,12,16,20)[k]
    for i in range(n): h=6.283*i/n+.1;u=(.95,1.05,1.14,1.22)[k]*(.72+.28*abs(math.sin(i*1.9)));t=np.linspace(0,1,14);a=h+t*.7;r=.30+(u-.30)*t;g.taper(np.stack([np.cos(a)*r,np.sin(a)*r],1),.10+.012*k,0)
karatas.enerji=karatas_e;karatas.renk=('010a05','06301a','d8ffc0','22e070','04803c','18d868')
# Ateş Hayaleti: alev kuyruklu büyülü küre
def ateshayalet(g,k):
    for P,w in (([(.24,-.20),(-.22,-.02),(-.62,.36),(-.86,.86)],.34),([(.40,.10),(.02,.38),(-.30,.70),(-.42,1.02)],.20),([(.02,-.44),(-.40,-.38),(-.78,-.08),(-1.02,.32)],.19)): E(g,P,w,0)
    g.dot(.34,-.32,.46);E(g,[(.56,-.70),(.74,-.86),(.80,-1.06)],.12,0);E(g,[(.20,-.74),(.22,-.92),(.12,-1.08)],.11,0);E(g,[(.78,-.30),(.98,-.34),(1.08,-.50)],.10,0)
    g.poly(yumus([(.34,-.66),(.56,-.52),(.62,-.28),(.50,-.08),(.30,-.02),(.12,-.12),(.06,-.34),(.18,-.42),(.20,-.58)],8),True);g.poly(yumus([(.36,-.52),(.48,-.38),(.48,-.22),(.36,-.12),(.24,-.18),(.22,-.32),(.32,-.36)],7))
    cut(g,[(-.02,-.02),(-.34,.22),(-.64,.62)],.034);cut(g,[(-.18,-.30),(-.52,-.12),(-.82,.18)],.022);cut(g,[(.14,.24),(-.12,.50),(-.30,.80)],.022)
    k>1 and [g.dot(x,y,r) for x,y,r in ((-.92,-.42,.055),(-.60,-.66,.045),(.60,.44,.055),(.24,.80,.050))]
def ateshayalet_e(g,k):
    n=(8,11,14,18)[k]
    for i in range(n): h=6.283*i/n;u=(.70,.80,.90,1.0)[k]*(.72+.28*abs(math.sin(i*2.3)));g.line((.34+.2*math.cos(h),-.32+.2*math.sin(h)),(.34+u*math.cos(h),-.32+u*math.sin(h)),.10,0)
    for q in ((-.10,.10) if k<2 else (-.24,0,.24)): E(g,[(.30+q,-.20-q),(-.30+q,.20-q),(-.95+q,1.0-q)],.16+.02*k,0)
ateshayalet.enerji=ateshayalet_e;ateshayalet.renk=('180603','521608','fff0b0','ff8420','c82a08','ffa040')
# Karanlık Koruma: iki kolu havada, enerjiyle sarılı büyücü
def koruma(g,k):
    yan=[(.07,-.34),(.17,-.31),(.27,-.33),(.38,-.46),(.50,-.68),(.58,-.88),(.70,-.84),(.64,-.60),(.52,-.34),(.38,-.12),(.27,.02),(.25,.24),(.30,.50),(.42,.80),(.50,1.04),(.20,.98),(.08,1.06)]
    g.poly(yumus(yan+[(-x,y) for x,y in yan[::-1]],6));g.poly(yumus([(-.15,-.56),(-.09,-.74),(0,-.84),(.09,-.74),(.15,-.56),(.09,-.38),(0,-.32),(-.09,-.38)],7));g.poly(yumus([(-.075,-.56),(0,-.65),(.075,-.56),(.05,-.43),(0,-.39),(-.05,-.43)],7),True)
    g.line((-.64,-1.10),(-.64,.10),.036,.030);g.dot(-.64,-1.04,.085);[g.line((.64,-.88),(.64+.17*math.cos(math.radians(h)),-.88+.17*math.sin(math.radians(h))),.030,.014) for h in (-140,-112,-84,-56,-20)]
    cut(g,[(0,-.24),(-.02,.30),(0,.98)],.024);cut(g,[(-.24,.10),(0,.17),(.24,.10)],.022);cut(g,[(-.10,.30),(-.16,.62),(-.24,.92)],.017);cut(g,[(.10,.30),(.16,.62),(.24,.92)],.017)
    for q in (-1,1): g.arc(0,.05,1.0,90-q*28,90-q*(74+10*k),0,0,.075);k>0 and g.arc(0,.05,1.0,90-q*(88+8*k),90-q*(120+10*k),0,0,.060)
def koruma_e(g,k):
    n=(12,16,21,26)[k]
    for i in range(n): h=6.283*i/n+.12;u=(.86,.94,1.02,1.08)[k]*(.70+.30*abs(math.sin(i*2.7)));g.line((.16*math.cos(h),.05+.16*math.sin(h)),(u*math.cos(h),.05+u*math.sin(h)),.085+.010*k,0)
karatas.oz=.335
koruma.enerji=koruma_e;koruma.renk=('08030f','221036','f4d0ff','b050ff','5a1ca8','9040e8')
M.update({f.__name__:f for f in (karavurus,alevvurus,hayaletvurus,karatas,ateshayalet,koruma)})
ofke.enerji=ofke_enerji
# ---- Zihinsel Savaşçı (229): bronz zemin, kehribar enerji; altı ayrı sembol
def isin(g,x,y,n,r0,r1,w,a0=0,a1=360,dal=.28):
    for i in range(n): h=math.radians(a0+(a1-a0)*(i+.5)/n);u=r0+(r1-r0)*(1-dal+dal*abs(math.sin(i*2.1+.6)));g.line((x+r0*math.cos(h),y+r0*math.sin(h)),(x+u*math.cos(h),y+u*math.sin(h)),w,0)
bos=lambda g,k:None
def egri(P,n=26): P=np.array(P,float);t=np.linspace(0,1,n)[:,None];return (1-t)**2*P[0]+2*t*(1-t)*P[1]+t*t*P[2]
def zirade(g,k): pass # kollarını V biçiminde kaldıran savaşçı, göğsünde savunma enerjisi
def zirade_a(g,k): isin(g,-.02,.46,(9,13,18,24)[k],.10,(1.05,1.25,1.45,1.6)[k],.060+.012*k);[g.arc(-.02,1.18,(.92,1.10,1.22)[i],200,340,0,0,.050) for i in range(1+min(2,k))]
def zirade_o(g,k): x,y=-.02,.46;g.dot(x,y,.075+.022*k);[g.line((x,y),(x+math.cos(h)*L,y+math.sin(h)*L),.045,0) for h,L in ((-1.571,.34+.10*k),(1.571,.26+.08*k),(0,.40+.12*k),(3.1416,.40+.12*k))];k>1 and [g.line((x,y),(x+math.cos(h)*.36,y+math.sin(h)*.36),.028,0) for h in np.radians([45,135,225,315])];[(g.line((q*.80-.10,-.10),(q*.80+.10,-.10),0,0,.030),g.line((q*.80,-.22),(q*.80,.02),0,0,.030)) for q in ((-1,1) if k>2 else ())]
def zsarsinti(g,k): pass # zemine inen savaşçı ayağı
def zsarsinti_a(g,k): isin(g,.36,.86,(9,13,17,23)[k],.10,(.90,1.15,1.4,1.7)[k],.075+.012*k,180,360)
def zsarsinti_o(g,k):
    for i in range(1+k): r=.42+.26*i;t=np.linspace(math.pi*1.02,math.pi*1.98,30) if False else np.linspace(0,2*math.pi,44);g.taper(np.stack([.36+r*np.cos(t),.86+r*.26*np.sin(t)],1),.022,.022)
    [g.bolt([(.36,.90),(.36+q*.30,.96),(.36+q*.55,.90+.05*q),(.36+q*.95,1.0)],.060) for q in (-1,1)[:1+min(1,k)]];k>1 and [g.shard(x,y,a,.22,.055) for x,y,a in ((-.30,.62,-120),(.86,.50,-60),(-.62,.72,-140),(.02,.58,-100))[:k+1]]
def sutunla(g,x,y,h,w): g.poly(yumus([(x-w,y),(x-w*.55,y-h*.45),(x-w*.42,y-h*.80),(x,y-h),(x+w*.42,y-h*.80),(x+w*.55,y-h*.45),(x+w,y)],6));
def zyaran(g,k): pass # silahını toprağa indiren savaşçı, ileri koşan üç enerji
def zyaran_a(g,k): [sutunla(g,x,.86,h*(1+.13*k),.085+.020*k) for x,h in ((.26,.95),(.62,1.25),(.95,1.55))];k and [g.line((x-.13,.80),(x-.17,.80-h),.030,0) for x,h in ((.26,.7),(.62,.95),(.95,1.2))];k>1 and [g.line((x+.12,.80),(x+.17,.80-h),.030,0) for x,h in ((.26,.8),(.62,1.05))]
def zyaran_o(g,k): g.line((-.05,.88),(1.10,.90),0,0,.050+.012*k);[g.taper(np.stack([x+.26*np.cos(t),.87+.075*np.sin(t)],1),.018,.018) for x in (.26,.62,.95)[:1+k] for t in [np.linspace(0,6.283,30)]];k>1 and [g.shard(x,.72,a,.24,.045) for x,a in ((.10,-115),(.44,-75),(.80,-100))]
def zruh(g,k): pass # geniş savuruş ve çapraz ruh dalgası
def zruh_a(g,k):
    L=[((-1.05,-.62),(.55,-.55),(1.05,.70)),((-1.08,.62),(.10,.98),(1.08,-.42)),((-1.02,-.30),(.30,.10),(.80,1.05)),((-.90,-1.0),(.95,-.95),(1.10,.20))]
    for i,P in enumerate(L[:1+k]): g.taper(egri(P),0,0,.135-.022*i)
def zruh_o(g,k): g.taper(egri(((-1.06,.40),(.05,1.02),(1.08,.02))),0,0,.055+.012*k);k>0 and g.taper(egri(((-1.0,.72),(.15,1.10),(1.05,.36))),0,0,.034+.008*k);k>1 and [g.shard(x,y,a,.24,.045) for x,y,a in ((.62,.40,-30),(-.70,.86,150),(.88,-.30,-60))[:k]]
def halka(g,r,b,w,ar): [g.taper(np.stack([r*np.cos(t),.56+b*np.sin(t)],1),0,0,w) for p,q in ar for t in [np.radians(np.linspace(p,q,22))]]
def zmuhur(g,k): pass # toprağa saplanan ağır silah, çevresinde parçalanan çember
def zmuhur_a(g,k): isin(g,0,.60,(9,13,18,24)[k],.08,(.95,1.2,1.45,1.7)[k],.075+.012*k,182,358);halka(g,.96,.34,.075,((186,232),(240,300),(308,354)))
def zmuhur_o(g,k): halka(g,.96,.34,.080,((8,52),(60,118),(126,174)));k>0 and halka(g,.62,.21,.050,((12,80),(98,168)));[g.bolt(b,.060) for b in (((.05,.66),(.34,.74),(.62,.70),(.92,.80)),((-.05,.66),(-.32,.76),(-.60,.72),(-.94,.84)),((0,.70),(.08,.88),(-.02,1.06)))[:1+min(2,k)]];g.dot(0,.62,.05+.018*k);k>1 and [g.shard(q*.74,.30,-90+q*20,.34,.055) for q in (-1,1)];k>2 and [g.shard(q*.44,.12,-90+q*12,.42,.055) for q in (-1,1)]
# Oyundaki kademe renkleriyle aynı aile: öz, gövde, dış (src/game_zihin.js, KD_ZH_RENK)
_R=dict(zirade=('ffffff a6dcff dff4ff','ffe9ff d64bea ffa63c','f6ffb8 35e23c caff62','fff6d2 ff5a1e 7fdcff'),zsarsinti=('ffffff c9f7e4 9fe8b8','d8ecff 3f7dff d2f04a','d9f0ff 3a86ff ff7a1e','f2ffff 18e6dc ffc22e'),zyaran=('ffffff ffe08a a6dcff','fff7cf ffc62e 35b8ff','ffe6ff e04bff 5a7bff','ffffff 4aa2ff ff4a1c'),zruh=('ffffff a9dcff e6f6ff','fffbe0 ffb01e ffe27a','f2ffff 2ad4ea ffc23a','eaf6ff 8a2bff ff4fc8'),zmuhur=('ffffff fff0b0 ffe07a','fff4c4 ffb320 ff7a1c','ffe0b8 ff4a22 b03cff','fff8d0 ffb41e ff2a18'))
for _f,_a,_o in ((zirade,zirade_a,zirade_o),(zsarsinti,zsarsinti_a,zsarsinti_o),(zyaran,zyaran_a,zyaran_o),(zruh,zruh_a,zruh_o),(zmuhur,zmuhur_a,zmuhur_o)): _f.arka=_a;_f.on=_o;_f.resim=_f.__name__;_f.merkez=dict(zirade=(-.02,.46,.85),zsarsinti=(.36,.86,.80),zyaran=(.6,.95,.95),zruh=(.3,.3,1.5),zmuhur=(0,.6,.95))[_f.__name__];_f.renkler=[v.split() for v in _R[_f.__name__]];M[_f.__name__]=_f
# ---- Ay Işığı'nın iki yolu (245). Işık renkleri oyundaki ortak kademe renkleridir (kdSkillRank).
_AY=['ffffff fff0ed b0a7bf'.split(),'e7faff a3caff 586ddb'.split(),'fff4bf ffce58 c48422'.split(),'fff4b5 ff976b db4824'.split()]
_AYR=[('0a0810','241c2e','ffffff','d8cfe8','6f6590','a89cc8'),('050816','141c48','ffffff','a3caff','3a4fc8','586ddb'),('100904','3a2408','fffbe0','ffce58','a86410','e09a28'),('140503','46100a','fff4b5','ff976b','c03010','f0602c')]
def yumus_acik(P,n=30):
    P=np.array(P,float);o=[]
    for i in range(len(P)-1):
        a=P[max(0,i-1)];b=P[i];c=P[i+1];e=P[min(len(P)-1,i+2)]
        for t in np.linspace(0,1,n//(len(P)-1),endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t**3))
    return np.array(o+[P[-1]])
def akim(g,P,w0,w1=0,mid=None): g.taper(yumus_acik(P),w0,w1,mid)
def aytilsim(g,k): pass # parlayan mühür kâğıdı
def aytilsim_a(g,k): isin(g,.05,0,(10,14,18,24)[k],.12,(1.0,1.2,1.4,1.6)[k],.07+.012*k);[akim(g,[(-.55,.75+.12*i),(-.95,.60+.2*i),(-1.25,.95+.1*i)],.09,0) for i in range(1+min(2,k))]
def aytilsim_o(g,k): [g.arc(.05,0,.86+.16*i,-62+20*i,8+20*i,0,0,.045) for i in range(1+min(2,k))];k>1 and [g.shard(x,y,a,.26,.05) for x,y,a in ((.72,-.62,-40),(-.70,.72,140),(.80,.30,20))[:k]]
def aydarbe(g,k): pass # öne atılan ejderha
def aydarbe_a(g,k): isin(g,.0,.55,(9,13,17,22)[k],.1,(1.0,1.25,1.45,1.65)[k],.075+.012*k,170,370);akim(g,[(1.1,.95),(.3,1.02),(-.6,.92),(-1.15,.98)],0,0,.08+.02*k)
def aydarbe_o(g,k): [g.flame(x,.98,h*(1+.12*k),.085,-.10) for x,h in ((-.55,.42),(.05,.36),(.60,.46))[:1+min(2,k)]]
def aykukreme(g,k): pass # açık çeneler
def aykukreme_a(g,k): isin(g,-.66,.46,(10,14,19,25)[k],.03,(1.0,1.3,1.5,1.75)[k],.075+.012*k)
def aykukreme_o(g,k): [g.arc(-.52,.36,.50+.20*i,128,214,0,0,.045+.006*k) for i in range(1+min(2,k))];k>1 and [g.shard(-.72,.40,a,.34,.05) for a in (170,150,195)[:k]]
def ayyardim(g,k): pass # ışıklı silaha dolanan ejderha
def ayyardim_a(g,k): isin(g,0,-.42,(9,12,16,20)[k],.1,(1.0,1.15,1.3,1.45)[k],.050+.008*k);g.line((0,1.0),(0,-1.0),.08,.08)
def ayyardim_o(g,k): k>1 and [g.shard(q*.62,-.55,-90+q*18,.34,.05) for q in (-1,1)]
def aysaldiri(g,k): pass # güçlenen silah, yükselen enerji
def aysaldiri_a(g,k): isin(g,.42,-.55,(10,14,19,25)[k],.12,(1.0,1.25,1.45,1.65)[k],.070+.012*k);[g.line((x,1.0),(x,1.0-h*(1+.12*k)),.060,0) for x,h in ((-.72,.9),(-.36,1.25),(.0,1.0),(.36,1.2),(.70,.8))[:2+k]]
def aysaldiri_o(g,k): [g.poly([(x-.16,y+.10),(x,y-.10),(x+.16,y+.10),(x+.16,y+.22),(x,y+.02),(x-.16,y+.22)]) for x,y in ((.62,.42),(.62,.12),(-.66,-.30))[:1+min(2,k)]]
for _f,_a,_o,_m in ((aytilsim,aytilsim_a,aytilsim_o,(.05,0,1.2)),(aydarbe,aydarbe_a,aydarbe_o,(0,.6,1.2)),(aykukreme,aykukreme_a,aykukreme_o,(-.6,.4,1.2)),(ayyardim,ayyardim_a,ayyardim_o,(0,-.4,1.2)),(aysaldiri,aysaldiri_a,aysaldiri_o,(.4,-.5,1.2))): _f.arka=_a;_f.on=_o;_f.resim=_f.__name__;_f.merkez=_m;_f.renkler=_AY;M[_f.__name__]=_f
def aykutsama(g,k): # bedeni saran eğri koruma
    yan=[(.0,-.66),(.12,-.60),(.13,-.44),(.07,-.34),(.22,-.27),(.30,-.10),(.27,.24),(.19,.26),(.17,.02),(.16,.40),(.20,.86),(.0,.86)];g.poly(yumus(yan+[(-x,y) for x,y in yan[::-1][1:-1]],6))
    for q in (-1,1): g.arc(0,.06,.92,90-q*22,90-q*158,0,0,.105+.008*k)
    if k: [g.arc(0,.06,.66,90-q*40,90-q*140,0,0,.050) for q in (-1,1)]
    if k>1: [g.shard(q*.92,.06,90-q*90,.22,.10) for q in (-1,1)]
def aykutsama_e(g,k): g.ring(0,.06,.80,.12+.03*k);isin(g,0,.06,(10,14,18,24)[k],.5,(.95,1.1,1.25,1.4)[k],.06+.012*k)
def ayyansitma(g,k): # kırılan ayna
    P=[[(-.62,-.74),(-.02,-.92),(-.10,-.20)],[(.10,-.90),(.66,-.66),(.12,-.16)],[(.74,-.52),(.80,.24),(.18,-.02)],[(-.72,-.60),(-.20,-.08),(-.82,.18)],[(-.78,.34),(-.16,.08),(-.40,.88)],[(-.04,.14),(.34,.90),(-.26,.94)],[(.18,.16),(.76,.40),(.48,.86)]]
    for i,p in enumerate(P): c=np.mean(p,0);r=1.0+.055*k;g.poly([tuple(c*r+(np.array(q)-c)*.96) for q in p])
    for a,b in (((-.44,-.62),(-.20,-.44)),((.40,-.62),(.28,-.40)),((.62,-.16),(.46,.04)),((-.56,.44),(-.40,.60)),((.50,.44),(.56,.60))): g.taper([np.array(a)+(np.array(b)-np.array(a))*t for t in np.linspace(0,1,10)],0,0,.030,True)
def ayyansitma_e(g,k): isin(g,0,.02,(8,12,17,22)[k],.05,(.9,1.1,1.3,1.5)[k],.07+.014*k);[g.line((0,.02),(math.cos(a)*1.1,math.sin(a)*1.1),.05,0) for a in (.5,2.2,3.9,5.4)]
def zikzak(g,P,w): # dolu şimşek gövdesi
    P=np.array(P,float);n=len(P);W=np.array([w*(1-.86*i/(n-1)) for i in range(n)]);L=[];R=[]
    for i in range(n): d=(P[min(n-1,i+1)]-P[max(0,i-1)]);d/=np.linalg.norm(d);q=np.array([-d[1],d[0]]);L.append(P[i]+q*W[i]);R.append(P[i]-q*W[i])
    g.poly([tuple(p) for p in L+R[::-1]])
def simsekat(g,k): # ileri fırlayan şimşek
    zikzak(g,[(.98,-.92),(.36,-.44),(.50,-.24),(-.10,.12),(.04,.32),(-.92,.92)],.17)
    if k: g.bolt([(.40,-.30),(.76,.02),(.66,.20),(.98,.46)],.060);g.bolt([(-.02,.16),(-.46,-.02),(-.42,-.24),(-.84,-.36)],.060)
    if k>1: g.bolt([(.10,.24),(.34,.52),(.24,.66),(.46,.92)],.055);g.bolt([(.62,-.62),(.30,-.76),(.10,-.98)],.050)
def simsekat_e(g,k): akim(g,[(1.1,-1.0),(.2,-.1),(-1.0,1.0)],.02,.22+.05*k);isin(g,-.86,.86,(8,12,16,20)[k],.05,(.6,.8,.95,1.1)[k],.07+.012*k)
def simsekcagir(g,k): # buluttan inen yıldırım
    for x,y,r in ((-.58,-.52,.27),(-.22,-.70,.35),(.22,-.66,.33),(.60,-.50,.26),(0,-.46,.30)): g.dot(x,y,r)
    g.poly([(-.80,-.50),(.82,-.50),(.72,-.26),(-.72,-.26)]);zikzak(g,[(.14,-.20),(-.16,.16),(.08,.22),(-.12,.98)],.17)
    if k: [g.bolt([(q*.06,.24),(q*.40,.42),(q*.34,.56),(q*.70,.86)],.060) for q in (-1,1)[:1+(k>1)]]
    if k>2: [g.bolt([(q*.42,-.18),(q*.56,.10),(q*.48,.18),(q*.66,.44)],.050) for q in (-1,1)]
def simsekcagir_e(g,k): isin(g,-.10,.92,(9,13,17,22)[k],.1,(.8,1.0,1.2,1.4)[k],.08+.014*k,180,360);g.line((0,-.2),(-.1,.95),.16+.03*k,.10)
def simsekpence(g,k): # üç şimşek pençesi
    for i in (-1,0,1): akim(g,[(.62+i*.36,-.94+abs(i)*.10),(.36+i*.36,-.30),(-.06+i*.36,.30),(-.66+i*.30,.92-abs(i)*.12)],0,0,.135)
    if k: [g.bolt([(.30+i*.36,-.10),(.52+i*.36,.06),(.46+i*.36,.20)],.045) for i in (-1,0,1)[:k]]
def simsekpence_e(g,k):
    for i in (-1,0,1): akim(g,[(.72+i*.36,-1.05),(.36+i*.36,-.30),(-.06+i*.36,.30),(-.80+i*.30,1.05)],0,0,.24+.05*k)
def aysifa(g,k): # iyileştiren eller
    for q in (-1,1):
        g.poly(yumus([(q*.06,.94),(q*.10,.62),(q*.30,.40),(q*.40,.10),(q*.50,.02),(q*.56,.12),(q*.52,.30),(q*.66,.08),(q*.78,-.02),(q*.84,.08),(q*.74,.36),(q*.90,.26),(q*.96,.36),(q*.78,.66),(q*.50,.92),(q*.30,1.04)],6))
    g.poly(yumus([(0,-.92),(.13,-.62),(.42,-.46),(.13,-.32),(0,-.02),(-.13,-.32),(-.42,-.46),(-.13,-.62)],3))
    if k: [g.dot(q*.52,-.62,.055) for q in (-1,1)]
    if k>1: [g.dot(q*.30,-.86,.045) for q in (-1,1)]
def aysifa_e(g,k): isin(g,0,-.46,(10,14,19,25)[k],.1,(.8,1.0,1.2,1.4)[k],.07+.013*k);g.dot(0,-.46,.20+.04*k)
def aycabuk(g,k): # rüzgârla atılan adım
    def cizgi(P,w): akim(g,P,0,0,w)
    cizgi([(-.98,-.42),(-.30,-.62),(.38,-.56),(.62,-.80),(.40,-.98),(.18,-.84)],.095);cizgi([(-1.0,-.04),(-.20,-.20),(.60,-.12),(.94,-.34),(.74,-.58)],.115);cizgi([(-.92,.34),(-.20,.20),(.46,.30),(.72,.56),(.48,.78),(.26,.62)],.105)
    if k: cizgi([(-.70,.66),(-.20,.56),(.06,.76),(-.10,.94)],.065)
    if k>1: cizgi([(-.86,-.72),(-.40,-.84),(-.10,-.80)],.050)
def aycabuk_e(g,k): [akim(g,[(-1.1,y),(0,y-.14),(1.05,y-.04)],0,0,.13+.03*k) for y in (-.5,-.06,.34)];k>1 and akim(g,[(-1,.72),(0,.62),(.8,.8)],0,0,.10)
for _f,_e in ((aykutsama,aykutsama_e),(ayyansitma,ayyansitma_e),(simsekat,simsekat_e),(simsekcagir,simsekcagir_e),(simsekpence,simsekpence_e),(aysifa,aysifa_e),(aycabuk,aycabuk_e)): _f.enerji=_e;_f.renk=_AYR;M[_f.__name__]=_f
# ---- Büyülü Silah Ustası (250) ---- altı özgün simge; renkler aynı kademe paletinden
def _dn(P,a,s=1.,x=0,y=0): a=math.radians(a);return [(x+s*(p[0]*math.cos(a)-p[1]*math.sin(a)),y+s*(p[0]*math.sin(a)+p[1]*math.cos(a))) for p in P]
def _kilic(g,a,s=1.,x=0,y=0,cut=0): # uç yukarı (-y)
    g.poly(_dn([(0,-1.12),(.105,-.92),(.12,.38),(-.12,.38),(-.105,-.92)],a,s,x,y));g.poly(yumus(_dn([(-.42,.30),(-.14,.36),(.14,.36),(.42,.30),(.36,.48),(.10,.52),(-.10,.52),(-.36,.48)],a,s,x,y),3));g.poly(_dn([(-.065,.50),(.065,.50),(.06,.92),(-.06,.92)],a,s,x,y));c=_dn([(0,1.0)],a,s,x,y)[0];g.dot(c[0],c[1],.115*s)
    if cut: q=_dn([(0,-.86),(0,.26)],a,s,x,y);g.taper([np.array(q[0])+(np.array(q[1])-np.array(q[0]))*t for t in np.linspace(0,1,10)],.012,.030,None,True)
def bsparmak(g,k): # hedefi delen iki parmak
    a=-38;x,y=-.16,.16
    g.poly(yumus(_dn([(-1.10,-.20),(-.62,-.24),(-.30,-.34),(.02,-.33),(.12,-.25),(.92,-.17),(1.0,-.09),(.92,-.01),(.20,-.01),(.92,.03),(.98,.11),(.90,.18),(.16,.22),(.20,.32),(.08,.40),(-.02,.42),(-.12,.48),(-.30,.44),(-.60,.28),(-1.10,.26)],a,.92,x,y),4))
    g.taper(np.array(_dn([(.10,.00),(.45,.005),(.86,.01)],a,.92,x,y)),.010,.018,None,True);[g.taper(np.array(_dn([(-.10,v),(.02,v+.01),(.13,v)],a,.92,x,y)),.014,.014,None,True) for v in (.13,.27)]
    if k: [g.line(*_dn([(-.95+.22*i,.44+.07*i),(-.35+.22*i,.56+.07*i)],a,.92,x,y),.045,0) for i in range(min(2,k))]
    if k>1: [g.shard(.74+.30*math.cos(q),-.62+.30*math.sin(q),math.degrees(q),.20,.07) for q in (-2.2,-.9,.5)]
def bsparmak_e(g,k): isin(g,.62,-.52,(10,14,19,25)[k],.06,(.55,.72,.88,1.05)[k],.070+.013*k);g.dot(.62,-.52,.13+.03*k);k>1 and akim(g,[(-1.05,.95),(-.3,.5),(.62,-.52)],0,0,.16)
def bsdonus(g,k): # kılıcın çevresinde dönen üç pençe kolu
    def kol(b,r0,r1,tur,w):
        t=np.linspace(0,1,44);A=np.radians(b+tur*t);R=r0+(r1-r0)*t;P=np.stack([R*np.cos(A),R*np.sin(A)],1);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;N=np.stack([-T[:,1],T[:,0]],1);W=w*np.sin(np.pi*t**.75)**.8;g.poly([tuple(q) for q in np.concatenate([P+N*W[:,None],(P-N*W[:,None]*.35)[::-1]])])
    for i in range(3): kol(-60+120*i,.30,1.02,168,.20)
    if k>1:
        for i in range(3): kol(0+120*i,.62,1.02,70,.075)
    for d in (-1,1): g.taper(np.array(_dn([(d*.17,-.98),(d*.19,.30)],38,.94,0,.0)),.045,.045,None,True)
    _kilic(g,38,.94,0,0)
def bsdonus_e(g,k): g.ring(0,0,.70,.16+.05*k);isin(g,0,0,(9,12,16,22)[k],.55,(.95,1.08,1.2,1.35)[k],.055+.011*k)
def bscozme(g,k): # kırılan büyü çemberi
    for a0,a1 in ((-78,24),(44,138),(160,262)): g.arc(0,0,.86,a0,a1,.095,.095)
    for a0,a1 in ((-40,52),(80,172),(200,292)): g.arc(0,0,.56,a0,a1,.050,.050)
    g.dot(0,0,.25);g.taper(np.array([(-.20,-.16),(-.02,-.02),(-.08,.06),(.16,.20)]),.030,.012,None,True)
    zikzak(g,[(.40,-1.02),(.22,-.52),(.36,-.42),(.10,-.10)],.075);zikzak(g,[(-.46,1.0),(-.26,.52),(-.38,.40),(-.10,.10)],.070)
    if k: [g.dot(.71*math.cos(q),.71*math.sin(q),.050) for q in (.35,2.45,4.55)]
    if k>1: [g.shard(1.0*math.cos(q),1.0*math.sin(q),math.degrees(q)+20,.24,.09) for q in (-1.0,1.1,2.9)]
def bscozme_e(g,k): g.ring(0,0,.71,.13+.035*k);isin(g,0,0,(9,13,18,24)[k],.12,(.7,.9,1.1,1.3)[k],.060+.012*k)
def bskeskin(g,k): # alevle bilenen ağız
    _kilic(g,42,1.0,0,.02,1)
    A=lambda P,w:akim(g,_dn(P,42,1.0,0,.02),0,0,w);A([(.22,.24),(.34,-.10),(.20,-.42),(.32,-.80)],.085);A([(-.22,.20),(-.33,-.18),(-.19,-.52),(-.30,-.92)],.080)
    if k: A([(.42,.10),(.52,-.24),(.40,-.56)],.060)
    if k>1: A([(-.42,.06),(-.52,-.30),(-.40,-.64)],.060)
    if k>2: [g.dot(*_dn([(q*.60,-.72-.1*q)],42)[0],.050) for q in (-1,1)]
def bskeskin_e(g,k): q=_dn([(0,.36),(0,-1.2)],42,1.0,0,.02);g.line(q[0],q[1],.26+.05*k,.10+.02*k);[akim(g,_dn([(d*.24,.22),(d*.42,-.3),(d*.22,-1.0)],42),0,0,.12+.03*k) for d in (-1,1)]
def bsdehset(g,k): # çığlık atan karanlık yüz
    yan=[(.0,-.90),(.26,-.84),(.48,-.62),(.54,-.30),(.48,-.06),(.40,.10),(.36,.40),(.28,.66),(.16,.90),(.0,.96)];g.poly(yumus(yan+[(-x,y) for x,y in yan[::-1][1:-1]],6))
    for q in (-1,1):
        g.poly(yumus([(q*.09,-.16),(q*.20,-.34),(q*.42,-.46),(q*.41,-.24),(q*.24,-.12)],4),True);g.poly([(q*.02,-.02),(q*.09,.13),(q*.02,.12)],True)
        g.line((q*.19,-.235),(q*.36,-.33),.030,.012);akim(g,[(q*.58,-.62),(q*.80,-.30),(q*.66,.10),(q*.86,.56)],0,0,.105)
        if k: akim(g,[(q*.36,-.88),(q*.62,-1.0),(q*.90,-.78)],0,0,.075)
        if k>1: akim(g,[(q*.48,.42),(q*.56,.70),(q*.42,1.02)],0,0,.075)
    g.poly(yumus([(0,.24),(.13,.30),(.17,.50),(.10,.74),(0,.80),(-.10,.74),(-.17,.50),(-.13,.30)],4),True)
def bsdehset_e(g,k): isin(g,0,-.05,(9,13,18,24)[k],.4,(.9,1.05,1.2,1.4)[k],.080+.014*k);[g.dot(q*.27,-.28,.10+.02*k) for q in (-1,1)]
def bszirh(g,k): # çatlaklarından güç sızan göğüslük
    yan=[(.0,-.60),(.16,-.70),(.30,-.86),(.56,-.74),(.66,-.50),(.52,-.26),(.54,.10),(.42,.44),(.44,.78),(.20,.92),(.0,.96)];g.poly(yumus(yan+[(-x,y) for x,y in yan[::-1][1:-1]],5))
    for P,w in (([(0,-.44),(.06,-.16),(-.06,.06),(.05,.34),(-.02,.72)],.034),([(.04,-.14),(.24,-.26),(.38,-.20)],.026),([(-.05,.08),(-.26,.02),(-.38,.16)],.026),([(.04,.34),(.20,.44),(.30,.38)],.022)): g.taper(np.array(P),w,w*.4,None,True)
    [g.arc(0,.06,.98,a,a+66,0,0,.080) for a in ((-33,147) if k<2 else (-33,147,57,-123))]
    if k: [g.shard(q*.84,-.72,-90+q*46,.26,.09) for q in (-1,1)]
    if k>2: [g.dot(q*.82,.74,.055) for q in (-1,1)]
def bszirh_e(g,k): g.dot(0,0,.24+.05*k);isin(g,0,.0,(8,12,16,22)[k],.2,(.9,1.05,1.2,1.4)[k],.055+.012*k);g.ring(0,.06,.98,.09+.03*k)
for _f,_e in ((bsparmak,bsparmak_e),(bsdonus,bsdonus_e),(bscozme,bscozme_e),(bskeskin,bskeskin_e),(bsdehset,bsdehset_e),(bszirh,bszirh_e)): _f.enerji=_e;_f.renk=_AYR;M[_f.__name__]=_f
if __name__=='__main__':
    done={}; rows=list(M.items()); uniq=[]; idx={}
    for n,f in rows:
        if f not in uniq: uniq.append(f)
        idx[n]=uniq.index(f)
    sheet=Image.new('RGB',(S*4,S*len(uniq)))
    for i,f in enumerate(uniq):
        for k in range(4): sheet.paste(icon(f,k),(k*S,i*S))
    sheet.save(os.path.join(O,'yetenekler.webp'),quality=90,method=6); json.dump(dict(size=S,idx=idx),open(os.path.join(O,'yetenekler.json'),'w')); print(sheet.size,os.path.getsize(os.path.join(O,'yetenekler.webp'))//1024,'KB')
