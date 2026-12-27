"""Yetenek ikonları: oymalı metal plaka üstünde özgün semboller. Her sembol dört aşamada gelişir.
Sütunlar: öğrenilen (pirinç), Master (bronz), Grand Master (koyu kırmızı), Perfect Master (kırmızı, altın kenar).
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
def icon(f,k):
    g=G(); f(g,k); m=np.clip(g.a(),0,1); d=edt(m>.5); bev=9.; hg=np.minimum(d,bev)/bev; hg=np.sqrt(1-(1-hg)**2)*9; hg=gf(hg,1.3)
    grain=.6*noise(28)+.4*noise(90); fine=gf(rng.random((Z,Z)).astype(np.float32),.8); brush=gf(rng.random((Z,Z)).astype(np.float32),(.7,14)); brush=(brush-brush.mean())/brush.std()*.16+.5
    e=.965-octo; rim=np.clip(e/.045,0,1); inner=np.clip((e-.105)/.03,0,1); H=np.sqrt(1-(1-rim)**2)*10-inner*8+grain*2.2+(fine-.5)*.7+(brush-.5)*.9
    H=gf(H,1.0); H=H*(1-m)+(H.mean()*0+6+hg*1.5)*m if False else H+hg*1.5; pl,ps,ri,gl=[C(c) for c in PAL[k]]
    D,sp=light(H,.55); t=(.45+.75*grain)[...,None]; vig=np.clip(1.08-.55*(x**2+y**2),.35,1)[...,None]
    base=(ps*(1-t)+pl*t)*vig; frame=ri*(.65+.5*grain[...,None]); w=(1-inner)[...,None]; col=base*(1-w)+frame*w
    if hasattr(f,'enerji'): # bordo zemin ve arkadan yayılan kızıl ışık; çerçeve kademe rengini korur
        ge=G();f.enerji(ge,k);em=np.clip(ge.a(),0,1)*np.clip((e-.115)/.05,0,1);r_=np.sqrt(x**2+(y+.03)**2);ic=np.clip((e-.105)/.03,0,1)
        rk=getattr(f,'renk',('1c0407','5a0d12','ffd27a','ff6a1c','b8140f','ff7a24'));koyu=(C(rk[0])*(1-t)+C(rk[1])*t)*vig;col=col*(1-ic[...,None])+koyu*ic[...,None];hale=np.exp(-(r_/(.30+.05*k))**2)*ic
        renk=C(rk[2])*np.clip(1.05-r_*2.3,0,1)[...,None]+C(rk[3])*np.clip(1.15-abs(r_-.45)*2.4,0,1)[...,None]*.75+C(rk[4])*np.clip(r_*1.5,0,1)[...,None]
        col=col+renk*(gf(em,1.6)*(.50+.13*k)+gf(em,9)*(.30+.10*k))[...,None]+C(rk[5])*(hale*(.42+.14*k))[...,None]
    if hasattr(f,'oz'): col=col*(1-.93*np.clip((f.oz+.02-np.sqrt(x**2+y**2)*1.408*1.0)/.06,0,1)*(1-m))[...,None]
    sh=np.roll(np.roll(gf(m,6),7,0),6,1)*(1-m); col=col*(1-.72*sh[...,None]) # sembolün plakaya düşen gölgesi
    groove=np.clip(gf(m,2.2)*2,0,1)*(1-m); col=col*(1-.55*groove[...,None])
    gc=gl*(.80+.28*grain[...,None]); mm=gf(m,.7)[...,None]; col=col*(1-mm)+gc*mm
    out=col*(.22+1.18*D[...,None])+(.05*(1-mm)+.34*mm+(.34*w+.10*(1-w)*(1-mm)))*(sp**18)[...,None]*np.array([1,.93,.78])
    if k==3: out+=C('ff8a2a')*(gf(m,9)*(1-m))[...,None]*.55
    if k==2: out+=C('c23a1c')*(gf(m,8)*(1-m))[...,None]*.20
    A=np.clip((.985-octo)/.012,0,1)[...,None]; out=np.clip(out,0,1)**(1/2.2); out=out*A+np.array([.055,.045,.04])*(1-A)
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
def zirade(g,k): # göğüs zırhı, kırık halka, ortada kor dikişi
    yan=[(.13,-.66),(.30,-.74),(.50,-.62),(.60,-.40),(.52,-.18),(.50,.06),(.44,.34),(.30,.56),(.0,.72)];g.poly(yumus(yan+[(-x,y) for x,y in yan[-2::-1]]+[(0,-.50)],7))
    cut(g,[(0,-.44),(0,.10),(0,.62)],.045);[cut(g,[(q*.05,-.02),(q*.22,.06),(q*.42,-.06)],.030) for q in (-1,1)];[cut(g,[(q*.05,y),(q*.20,y+.05),(q*.38-(y-.2)*q*.2,y-.03)],.020) for q in (-1,1) for y in (.24,.42)]
    [g.taper(yumus([(q*.28,-.70),(q*.52,-.66),(q*.70,-.48),(q*.70,-.26)],8,False),.05,.02,.095) for q in (-1,1)]
    for a,b in ((-62,52),(74,106),(128,242)): g.arc(0,0,.98,a,b,0,0,.085)
    k>0 and [g.shard(q*.98,.0,90-q*0,.0001,.0001) for q in (1,)];k>1 and g.arc(0,0,.82,150,210,0,0,.040);k>1 and g.arc(0,0,.82,-30,30,0,0,.040);k>2 and [g.shard(math.cos(h)*.90,math.sin(h)*.90,math.degrees(h),.28,.060) for h in np.radians([-120,-60,60,120])]
def zirade_e(g,k): isin(g,0,0,(10,14,18,24)[k],.05,(.86,.96,1.06,1.18)[k],.085+.012*k);g.line((0,-.60),(0,.70),.10,.05)
def zsarsinti(g,k): # taşı yaran zırhlı çizme
    g.poly(yumus([(-.36,-1.04),(.22,-1.04),(.24,-.60),(.20,-.18),(.34,.02),(.72,.12),(.92,.30),(.90,.44),(-.44,.44),(-.50,.16),(-.40,-.30)],7))
    cut(g,[(-.40,-.74),(-.08,-.66),(.23,-.74)],.040);cut(g,[(-.42,-.34),(-.10,-.24),(.22,-.32)],.036);cut(g,[(-.48,.02),(-.10,.12),(.28,.00)],.034);cut(g,[(-.44,.30),(.20,.33),(.90,.31)],.030);g.taper(yumus([(-.10,-1.0),(-.06,-.80)],6,False),.03,.03)
    for P in ([(-.98,.62),(-.50,.54),(-.10,.60),(.30,.54),(.98,.62)],): E(g,P,.055,.055)
    B=[((-.30,.62),(-.44,.80),(-.36,1.06)),((.14,.62),(.24,.82),(.12,1.08)),((.52,.60),(.70,.78),(.92,.86)),((-.62,.60),(-.80,.76),(-1.02,.78))]
    for b in B[:2+min(2,k)]: g.bolt(b,.080)
    k>0 and [g.shard(x,y,a,.24,.075) for x,y,a in ((-.72,.40,-120),(1.0,.36,-62))[:2]];k>1 and [g.shard(x,y,a,.20,.06) for x,y,a in ((-.94,.10,-112),(-.66,-.02,-96))];k>2 and g.shard(1.02,-.02,-84,.26,.065)
def zsarsinti_e(g,k): isin(g,.10,.52,(9,12,16,20)[k],.08,(.90,1.02,1.14,1.26)[k],.10+.012*k,180,360);g.line((-1.0,.58),(1.0,.58),0,0,.12)
def zgok(g,k): # alçalan ışık ağzı, iki köşeli hız çizgisi
    d=np.array([math.cos(math.radians(128)),math.sin(math.radians(128))]);n=np.array([-d[1],d[0]]);o=np.array([-.52,.80]);f=lambda u,v:o-d*u+n*v
    g.poly([f(0,0),f(.42,.27),f(.60,.20),f(.74,.34),f(.92,.13),f(1.86,.035),f(1.86,-.035),f(.92,-.13),f(.74,-.34),f(.60,-.20),f(.42,-.27)]);g.poly([f(.24,0),f(.46,.075),f(1.04,.022),f(1.04,-.022),f(.46,-.075)],True)
    for q in (-1,1): g.poly([f(.62,q*.50),f(1.02,q*.44),f(1.70,q*.50),f(1.06,q*.58)])
    k>0 and [g.poly([f(1.02,q*.74),f(1.24,q*.70),f(1.72,q*.76),f(1.26,q*.80)]) for q in (-1,1)];k>1 and [g.shard(*f(-.02,q*.18),128+q*52,.34,.055) for q in (-1,1)];k>2 and [g.shard(*f(.20,q*.42),128+q*66,.30,.050) for q in (-1,1)]
def zgok_e(g,k):
    isin(g,-.46,.72,(8,11,14,18)[k],.05,(.55,.66,.78,.9)[k],.08)
    for i in range(5+2*k): q=(i-(4+2*k)/2)*.14;g.line((-.50+q*.5,.78+q*.4),(.72+q*1.3,-.86+q*1.0),.055+.008*k,0)
def zyaran(g,k): # dikey enerjiyle ikiye ayrılan dağ
    g.poly([(-.10,-.84),(-.20,-.54),(-.12,-.30),(-.28,.02),(-.18,.34),(-.34,.76),(-1.06,.76),(-.78,.34),(-.66,.38),(-.48,-.14),(-.38,-.10)]);g.poly([(.18,-.70),(.08,-.42),(.18,-.16),(.02,.14),(.14,.44),(-.02,.76),(1.06,.76),(.82,.28),(.70,.34),(.50,-.20),(.40,-.14)])
    cut(g,[(-.44,.02),(-.56,.36),(-.72,.64)],.026);cut(g,[(-.30,.20),(-.40,.46),(-.44,.70)],.020);cut(g,[(.42,.0),(.50,.34),(.66,.62)],.026);cut(g,[(.24,.24),(.30,.50),(.28,.70)],.020)
    g.line((.03,-1.10),(-.16,.98),.018,.046) if k else g.line((.0,-.98),(-.14,.86),.012,.036);k>1 and [g.shard(x,y,a,.24,.062) for x,y,a in ((-.42,-.62,-128),(.52,-.56,-48))];k>2 and [g.shard(x,y,a,.22,.055) for x,y,a in ((-.70,-.26,-140),(.78,-.20,-36))];k>0 and E(g,[(-1.04,.92),(-.4,.88),(.3,.93),(1.04,.90)],.030,.030)
def zyaran_e(g,k): g.line((.05,-1.2),(-.16,1.1),.10+.02*k,.17+.03*k);isin(g,-.04,.0,(8,12,16,20)[k],.06,(.7,.85,1.0,1.15)[k],.075+.01*k,-160,-20)
def zruh(g,k): # tamamlanmamış halkayı kesen ruh ağzı
    g.arc(0,.02,.74,-28,112,0,0,.125);g.arc(0,.02,.74,152,292,0,0,.125)
    g.poly(yumus([(-1.02,.96),(-.66,.42),(-.16,-.10),(.40,-.62),(1.04,-1.02),(.74,-.42),(.28,.14),(-.30,.62)],9));cut(g,[(-.70,.68),(-.10,.10),(.44,-.42),(.80,-.80)],.040)
    k>0 and E(g,[(-.62,.98),(-.02,.62),(.52,.06),(.86,-.42)],.045,0);k>1 and E(g,[(-1.04,.58),(-.62,.0),(-.10,-.50),(.44,-.88)],.040,0);k>2 and [g.shard(x,y,a,.28,.060) for x,y,a in ((.60,.60,45),(-.60,-.56,225),(.86,.30,20),(-.30,-.84,250))]
def zruh_e(g,k):
    for i in range(5+3*k): q=(i-(4+3*k)/2)*.13;E(g,[(-1.0+q*.8,.92+q*.7),(0+q*.9,.0+q*.9),(1.0+q*.7,-.98+q*.8)],.012,0) if i%2 else g.line((-.9+q,.84+q),(.94+q,-.92+q),0,0,.085+.012*k)
    isin(g,.02,-.02,(8,12,16,20)[k],.05,(.66,.78,.92,1.08)[k],.08)
def zmuhur(g,k): # kırık mühür çemberine saplanmış ağır silah
    for a,b in ((-52,-8),(8,58),(76,104),(122,172),(188,232)): g.arc(0,.34,.80,a,b,0,0,.090) if False else g.taper(np.stack([.92*np.cos(np.radians(np.linspace(a,b,24))),.52+.42*np.sin(np.radians(np.linspace(a,b,24)))],1),0,0,.085)
    g.poly([(0,.70),(-.26,.30),(-.18,.22),(-.30,-.02),(-.15,-.12),(-.13,-.24),(.13,-.24),(.15,-.12),(.30,-.02),(.18,.22),(.26,.30)]);g.line((0,-.20),(0,-1.04),.060,.060);g.poly([(-.36,-.18),(-.12,-.30),(.12,-.30),(.36,-.18),(.13,-.20),(-.13,-.20)]);g.shard(0,-.96,-90,.22,.085);g.poly([(0,.52),(-.09,.24),(0,-.08),(.09,.24)],True)
    B=[((.10,.66),(.30,.72),(.52,.64)),((-.10,.66),(-.30,.74),(-.54,.66)),((.06,.74),(.14,.88),(.06,1.06)),((-.08,.74),(-.24,.90),(-.30,1.06))]
    for b in B[:2+min(2,k)]: g.bolt(b,.060)
    k>0 and [g.shard(q*.62,.16,-90+q*16,.42,.060) for q in (-1,1)];k>1 and [g.shard(q*.90,.18,-90+q*22,.34,.050) for q in (-1,1)];k>2 and [g.shard(q*.38,-.30,-90+q*12,.46,.055) for q in (-1,1)]
def zmuhur_e(g,k): isin(g,0,.56,(9,13,17,22)[k],.06,(.90,1.05,1.2,1.38)[k],.095+.012*k,-178,-2);g.taper(np.stack([.92*np.cos(np.linspace(0,6.28,40)),.52+.42*np.sin(np.linspace(0,6.28,40))],1),.05,.05)
for _f,_e in ((zirade,zirade_e),(zsarsinti,zsarsinti_e),(zgok,zgok_e),(zyaran,zyaran_e),(zruh,zruh_e),(zmuhur,zmuhur_e)): _f.enerji=_e;_f.renk=('120a05','3a2412','fff0c0','ff9c34','a84c12','ffac50');M[_f.__name__]=_f
if __name__=='__main__':
    done={}; rows=list(M.items()); uniq=[]; idx={}
    for n,f in rows:
        if f not in uniq: uniq.append(f)
        idx[n]=uniq.index(f)
    sheet=Image.new('RGB',(S*4,S*len(uniq)))
    for i,f in enumerate(uniq):
        for k in range(4): sheet.paste(icon(f,k),(k*S,i*S))
    sheet.save(os.path.join(O,'yetenekler.webp'),quality=90,method=6); json.dump(dict(size=S,idx=idx),open(os.path.join(O,'yetenekler.json'),'w')); print(sheet.size,os.path.getsize(os.path.join(O,'yetenekler.webp'))//1024,'KB')
