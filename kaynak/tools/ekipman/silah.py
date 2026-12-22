import sys,numpy as np
from govde import *; import boya as B; from yaz import write
from boya import C,mixc,flat,noise,ss as sst,scroll
O=sys.argv[1]
class W(Model):
    def __init__(s):
        s.parts=[];s.b=type('b',(),dict(bones=['x'],ix=lambda q,n:0))()
    A=lambda s,n:np.ones((n,1))
    def lathe(s,prof,paint,seg=24,c=(0,0,0),sx=1,sz=1,twist=None,rot=None):
        p=np.array(prof,float); a=np.linspace(0,2*np.pi,seg+1); r=p[:,0][:,None]*(np.ones_like(a)[None] if twist is None else 1+twist(a[None],p[:,1][:,None])); P=np.stack([np.cos(a)[None]*r*sx,p[:,1][:,None]*np.ones_like(r),np.sin(a)[None]*r*sz],-1); ax=np.stack([0*r,P[...,1],0*r],-1); N=P-ax+np.array([0,1e-4,0]); L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
        if rot is not None:P=P@rot.T;N=N@rot.T
        P=P+np.array(c); s.grid(P,np.stack([a[None]*p[:,0].max()*.99*np.ones_like(r),(L.max()-L)[:,None]*np.ones_like(r)],-1),s.A(P.shape[0]*P.shape[1]),paint,out=N,closed=True)
    def tube(s,line,r,paint,sides=9,closed=False,flat=1.):
        line=np.asarray(line,float);n=len(line);T=unit(np.gradient(line,axis=0)) if not closed else unit(np.roll(line,-1,0)-np.roll(line,1,0)); o=np.cross(T,[0,0,1.]); o=np.where(np.linalg.norm(o,axis=1,keepdims=True)<.1,[1.,0,0],o);o=unit(o);b=np.cross(T,o); r=np.broadcast_to(r,(n,)); a=np.linspace(0,2*np.pi,sides+1); P=line[:,None]+(np.cos(a)[None,:,None]*o[:,None]+np.sin(a)[None,:,None]*b[:,None]*flat)*r[:,None,None]
        if closed:P=np.concatenate([P,P[:1]]);line=np.concatenate([line,line[:1]]);r=np.r_[r,r[0]]
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(line,axis=0),axis=1))]; s.grid(P,np.stack(np.broadcast_arrays(a[None]*r.max(),L[:,None]),-1),s.A(P.shape[0]*P.shape[1]),paint,out=P-line[:,None],closed=True)
    def blade(s,ys,w,t,cx,paint,fuller=0,fw=.3,cols=17,single=False):
        """İki yüzlü ağız; ortada oluk, kenarda bilenmiş pah."""
        x=np.linspace(-1,1,cols)[None]; w,t,cx=[np.asarray(v)[:,None] for v in (w,t,cx)]; z=np.where(np.abs(x)>.72,(1-np.abs(x))/.28*.62,.62+.38*(1-(np.abs(x)/.72)**2)); 
        if single: z=np.where(x>.45,(1-x)/.55,1-.10*(.45-x)); z=np.where(x<-.92,(1+x)/.08*.86,z)
        z=z-fuller*np.exp(-(x/fw)**4); Y=ys[:,None]*np.ones_like(x); X=cx+x*w
        for g in (1,-1):
            P=np.stack([X,Y,g*z*t],-1); U=np.stack([x*w+w.max(),(ys.max()-ys)[:,None]*np.ones_like(x)],-1); s.grid(P,U,s.A(P.shape[0]*P.shape[1]),paint,out=np.tile([0,0,float(g)],P.shape[:2]+(1,)))
    def slab(s,poly,th,paint,z=0,bevel=.004,n=None):
        """Kalın levha: yarım genişliği x=f(y) ya da iki kenar eğrisi (iç, dış)."""
        a,b=[np.asarray(p,float) for p in poly]; k=np.linspace(0,1,7)[None,:,None]; Q=a[:,None]*(1-k)+b[:,None]*k; h=th*np.sqrt(np.clip(1-(2*k[...,0]-1)**4,0,1))
        for g in (1,-1):
            P=np.concatenate([Q[...,:1],Q[...,1:2],(z+g*h)[...,None]*np.ones((Q.shape[0],1,1))],-1); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff((a+b)/2,axis=0),axis=1))]; wd=np.linalg.norm(b-a,axis=1); s.grid(P,np.stack([(k[...,0]-.5)*wd[:,None]+wd.max()/2,L[:,None]*np.ones((1,7))],-1),s.A(P.shape[0]*7),paint,out=np.tile([0,0,float(g)],P.shape[:2]+(1,)))
    def gemc(s,c,r,paint,sy=1.6,seg=6): s.lathe([(0,-r*sy),(r*.86,-r*.25*sy),(r,.1*r*sy),(r*.55,r*.62*sy),(0,r*sy)],paint,seg,c)
def steel(base='b9c2cb',edge='eef4f8',fuller=0,glow=None,wave=True,rune=False,dark=None):
    b,e=C(base),C(edge)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.03,c.rng);st=cv2_blur(noise(c.h,c.w,3,c.rng,2)); k=np.abs(c.x)/(c.W/2); col=flat(c.h,c.w,b)*(.72+.22*n+.35*(st-.5))[...,None]; ed=sst(.70,.80,k); col=mixc(col,e,ed*.75); hm=sst(.02,.0,np.abs(k-(.70+.03*np.sin(c.v*180)+.02*np.sin(c.v*77)))) if wave else 0*n; col=mixc(col,e,hm*.6); R=.26+.16*(st-.5)-.08*ed; M=np.ones_like(n); H=-hm*.2+0*n
        if dark is not None: d=sst(.42,.34,k); col=mixc(col,C(dark)*(.7+.5*n)[...,None],d)
        if fuller: d=sst(fuller,fuller*.7,k); col=col*(1-.5*d)[...,None]
        if rune:
            gy=(c.v/.045)%1;j=np.floor(c.v/.045);q=(np.sin(j*12.9)*43758.5)%1;w_=c.W/2; L=np.maximum(sst(.05,.025,np.abs(np.abs(c.x)/w_-.09-.05*q))*(np.abs(gy-.5)<.36),sst(.045,.02,np.abs((gy-.5)-(c.x/w_)*(3.2 if True else 0)*(1 if True else 1)*(np.where(q>.5,1,-1))))*(np.abs(c.x)/w_<.15)); L=L*sst(.02,.06,c.v)*sst(c.H,c.H-.05,c.v); g=C(glow or 'ffb060'); col=mixc(col,np.clip(g*1.15,0,1),L); R=R*(1-L)+.5*L;M=M*(1-L);H=H-L*.9
        nick=sst(.80,.92,noise(c.h,c.w,c.ppm*.006,c.rng,2))*ed; col=col*(1-.35*nick)[...,None]; return col,np.clip(R,.13,.9),M,H
    return f
def cv2_blur(a):
    import cv2; return cv2.GaussianBlur(a.astype(np.float32),(0,0),sigmaX=.6,sigmaY=9)
def wrap(base,cord,pitch=.016):
    b,k=C(base),C(cord)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.02,c.rng);u=c.u/c.W; d=np.minimum(np.abs(((c.v/pitch+u*2)%1)-.5),np.abs(((c.v/pitch-u*2)%1)-.5)); L=sst(.20,.10,d); col=mixc(flat(c.h,c.w,b),k,L)*(.7+.5*n)[...,None]; return col,.78-.1*L,0*n,L*1.6
    return f
def crystal(base,core='ffffff'):
    b,w=C(base),C(core)
    def f(c):
        n=noise(c.h,c.w,c.ppm*.014,c.rng,3); v=sst(.05,.0,np.abs(n-.5)); return mixc(flat(c.h,c.w,b)*(.75+.7*n)[...,None],w,v*.6+.15*n),np.full_like(n,.10),np.zeros_like(n)+.05,v*.5
    return f
def arc(c,r,a0,a1,n=24,sx=1.): a=np.linspace(a0,a1,n);return np.stack([c[0]+np.cos(a)*r*sx,c[1]+np.sin(a)*r,0*a],1)
m=B.metal
def grip(s,w,y0,y1,r=.0165,sx=1.15): s.lathe([(r*.96,y0),(r*1.04,(y0+y1)/2),(r*.96,y1)],w,16,sx=sx,sz=.92)
def war1(s):
    br,st=m('b0803f',.36,.8,None,False),m('8f98a2',.33,.7,'scroll',False,None,.04); y=np.r_[np.linspace(.155,.80,22),np.linspace(.82,.935,8)]; k=(y-.155)/.78; w=.031*(1-.22*k); tp=np.clip((.935-y)/.12,0,1)**.62; s.blade(y,w*tp+.0004,.0062*(1-.35*k)*np.maximum(tp,.12),0*y,steel('b4bdc7','f0f5f9',.26),.40,.28)
    grip(s,wrap('3a2416','8a6236'),-.105,.115); s.lathe([(0,-.165),(.017,-.158),(.026,-.138),(.024,-.118),(.015,-.104),(.018,-.098)],br,18,sz=.75); s.lathe([(.018,.108),(.023,.116),(.020,.126)],br,16)
    for g in (-1,1): t=np.linspace(0,1,12); L=np.stack([g*(.008+.098*t),.135+.020*t**2,0*t],1); s.tube(L,.0105*(1-.25*t)+.004*np.exp(-((t-1)/.1)**2),br,8,flat=.8); s.stud(L[-1],[g,.3,0],s.A(1),br,.014,.8,10)
    s.lathe([(.0,.118),(.024,.122),(.030,.136),(.024,.152),(.0,.160)],st,16,sz=.62)
def war2(s):
    bz,rd=m('c08a44',.32,.8,None,False),m('8c1f1a',.30,.7,'scroll',False,None,.045,'e0a85a'); y=np.r_[np.linspace(.155,.84,26),np.linspace(.86,1.00,10)]; k=(y-.155)/.845; cx=-.030*np.sin(k*1.5)+.115*k**2.4; w=.033+.020*np.exp(-((k-.72)/.18)**2)-.004*k; tp=np.clip((1.-y)/.17,0,1)**.55; s.blade(y,w*tp+.0004,.0068*(1-.35*k)*np.maximum(tp,.12),cx-(1-tp)*-.030,steel('a9b1ba','f4f7fa',0,'ffc070',True,False),0,.3,19,True)
    # sırtta alev oluğu
    grip(s,wrap('5a1512','c9964c',.018),-.11,.115); s.lathe([(.018,.106),(.026,.114),(.022,.128)],bz,16); s.lathe([(.017,-.100),(.024,-.108),(.020,-.118)],bz,16)
    a=arc((.006,-.142),.026,0,2*np.pi,22)[:-1]; s.tube(a,.0068,bz,8,True); s.gemc((.006,-.142,0),.014,crystal('c2231c'),1.2)
    for g in (-1,1): t=np.linspace(0,1,14); L=np.stack([g*(.012+.085*np.sin(t*1.9)),.128+g*.012*t+.075*t**1.8*(1 if g>0 else -.8),0*t],1); s.tube(L,.0125*(1-t)**.6+.0022,bz,9,flat=.7)
    s.lathe([(0,.112),(.030,.118),(.037,.134),(.030,.152),(.0,.164)],rd,18,sz=.55); s.stud([0,.135,.020],[0,0,1],s.A(1),crystal('d8301f'),.012,.7,10); s.stud([0,.135,-.020],[0,0,-1],s.A(1),crystal('d8301f'),.012,.7,10)
def war3(s):
    gd,bk=m('dca548',.26,.8,None,False),m('1e1f25',.30,.9,'scroll',False,None,.05,'e2b050'); y=np.r_[np.linspace(.17,.92,34),np.linspace(.94,1.09,10)]; k=(y-.17)/.92; w=.045*(1-.18*k)+.007*np.abs(np.sin(k*np.pi*3.5))**.6*(k<.80)+.016*np.exp(-(k/.07)**2); tp=np.clip((1.09-y)/.19,0,1)**.75; s.blade(y,w*tp+.0004,.0082*(1-.3*k)*np.maximum(tp,.12),0*y,steel('9aa2ab','fbf3e2',0,'ff8a2a',False,True,'24252c'),.22,.22,19)
    grip(s,wrap('1a1a1e','c4903c',.018),-.125,.12,.0170); 
    for q in (-.118,.112): s.lathe([(.018,q-.008),(.025,q),(.018,q+.008)],gd,16)
    s.lathe([(0,-.195),(.014,-.180),(.028,-.158),(.024,-.138),(.017,-.124)],bk,16,sz=.8)
    for a in range(5): h=a*2*np.pi/5; s.spike(np.array([np.cos(h)*.021,-.150,np.sin(h)*.017]),[np.cos(h),-.55,np.sin(h)],s.A(1),gd,.007,.030)
    for g in (-1,1):
        for j,(l,u,r) in enumerate(((.150,.085,.0145),(.112,.030,.0115),(.080,-.030,.0095))): t=np.linspace(0,1,15); L=np.stack([g*(.014+l*t**.85),.140-.014*j+u*t**1.7+.012*np.sin(t*np.pi),0*t],1); s.tube(L,r*(1-t)**.62+.0014,gd if j!=1 else bk,9,flat=.75)
        s.stud([g*.030,.150,.021],[0,0,1],s.A(1),gd,.008,.7,8);s.stud([g*.030,.150,-.021],[0,0,-1],s.A(1),gd,.008,.7,8)
    s.lathe([(0,.108),(.038,.120),(.050,.143),(.040,.170),(.018,.196),(0,.204)],bk,20,sz=.50)
    for g in (1,-1): s.stud([0,.146,g*.024],[0,0,g],s.A(1),crystal('ff6a1c','ffe9a0'),.018,.75,14); s.tube(arc((0,.146),.0215,0,2*np.pi,26)[:-1]+np.array([0,0,g*.0255]),.0038,gd,6,True)
def shaft(s,wood,ring,y0=-.735,y1=.70,r=.0135,rings=()):
    y=np.linspace(y0,y1,24); s.lathe([(r*(1+.07*np.sin(v*31)+.05*np.sin(v*13)),v) for v in y],wood,12); s.lathe([(0,y0-.050),(.006,y0-.042),(.017,y0-.010),(.019,y0+.015),(.014,y0+.045)],ring,14)
    for q in rings: s.lathe([(r,q-.014),(r*1.55,q-.008),(r*1.75,q),(r*1.55,q+.008),(r,q+.014)],ring,14)
def mag1(s):
    wd,sv,cr=B.leather('4a3527',False,.7),m('c3ccd8',.26,.7,None,False),crystal('3fa4ff','eaf6ff'); shaft(s,wd,sv,rings=(-.30,.28,.62)); s.lathe([(.013,.69),(.024,.715),(.030,.745),(.020,.765),(.0,.77)],sv,16)
    a=arc((0,.885),.115,-np.pi*.5+.12,np.pi*1.5-.95,40); t=np.linspace(0,1,40); s.tube(a,.0135*np.sin(np.pi*np.clip(t*.9+.09,0,1))**.7+.0015,sv,9,flat=.75); s.gemc((0,.885,0),.040,cr,1.75,6)
    for g in (-1,1): L=np.linspace(0,1,10)[:,None]; s.tube(np.array([g*.012,.76,0])+np.concatenate([g*.030*np.sin(L*np.pi),L*.062,0*L],1),.0048,sv,6)
    for h,p in ((.9,1.0),(2.2,1.0),(4.4,.96)): s.gemc((np.cos(h)*.115,.885+np.sin(h)*.115,0),.013,cr,1.8,6)
def mag2(s):
    wd,bn,cr,gm=B.leather('1f2a22',False,.62),m('b3a582',.50,.9,None,False),crystal('2fe08a','eafff2'),m('2f4a3c',.34,.8,'runes',False,None,.05,'6dffb0'); y=np.linspace(-.735,.72,40)
    s.lathe([(0,-.79),(.008,-.78),(.018,-.745),(.014,-.70)],bn,12); s.lathe([(.0135,v) for v in (-.70,-.2,.2,.60)],wd,12)
    for ph in (0,np.pi): v=np.linspace(-.62,.66,90); q=np.abs(v)>.13; L=np.stack([np.cos(v*19+ph)*.0165,v,np.sin(v*19+ph)*.0165],1); 
    for lo,hi in ((-.64,-.17),(.17,.64)):
        for ph in (0,np.pi): v=np.linspace(lo,hi,50); s.tube(np.stack([np.cos(v*21+ph)*.0155,v,np.sin(v*21+ph)*.0155],1),.0052,gm,6)
    s.lathe([(.014,.62),(.030,.65),(.036,.69),(.024,.73),(0,.74)],bn,14)
    for i in range(5): h=i*2*np.pi/5; t=np.linspace(0,1,16); R=.026+.082*np.sin(t*np.pi*.88)**1.0; L=np.stack([np.cos(h+.5*t)*R,.70+.30*t,np.sin(h+.5*t)*R],1); s.tube(L,.0135*(1-t)**.6+.0015,bn,8)
    s.gemc((0,.855,0),.044,cr,1.7,7); s.gemc((0,1.03,0),.012,cr,2.,6)
def mag3(s):
    gd,bk,cr,rd=m('e0aa42',.24,.7,None,False),m('231a1e',.30,.9,'scroll',False,None,.045,'eab850'),crystal('ff4a22','ffe7a8'),m('8a1c1c',.3,.6,'scroll',False,None,.045,'e8b552'); shaft(s,bk,gd,r=.0140,rings=(-.52,-.30,.27,.45,.63)); s.lathe([(.014,.64),(.034,.67),(.028,.70),(.042,.735),(.030,.77),(0,.785)],rd,18)
    c=(0,.905); s.tube(arc(c,.105,0,2*np.pi,49)[:-1],.0095,gd,8,True); s.tube(arc(c,.080,0,2*np.pi,41)[:-1],.0042,gd,6,True)
    for i in range(12):
        h=i*np.pi/6+np.pi/12; l=.085 if i%2 else .048
        if np.sin(h)<-.75: continue
        d=np.array([np.cos(h),np.sin(h),0]); s.spike(np.array([*c,0])+d*.106,d,s.A(1),gd,.0115,l,flat=.55)
    for g in (-1,1): t=np.linspace(0,1,18); L=np.stack([g*(.020+.150*np.sin(t*1.75)),.74+.02*t+.20*t**2.2,0*t],1); s.tube(L,.013*(1-t)**.55+.0014,gd,9,flat=.7); L2=L*[.78,1,1]-[0,.030,0]; s.tube(L2,.009*(1-t)**.55+.0012,rd,8,flat=.7)
    s.gemc((c[0],c[1],0),.052,cr,1.35,8)
    for h in (0,np.pi/2,np.pi,1.5*np.pi): s.gemc((np.cos(h)*.080,.905+np.sin(h)*.080,0),.010,cr,1.7,6)
LOTUS=[(.018,.15),(.022,.20),(.024,.238),(.051,.244),(.080,.278),(.094,.34),(.100,.38),(.116,.427),(.141,.46),(.136,.474),(.104,.446),(.080,.384),(.064,.29),(0,.262)]
ring_=lambda r,y,n=41:np.stack([np.cos(q:=np.linspace(0,2*np.pi,n)[:-1])*r,0*q+y,np.sin(q)*r],1)
def bellbase(s,body,ring,gem,hand,ribs=0,prof=LOTUS,rings=((.081,.275),(.0945,.323),(.117,.428),(.139,.466)),handrings=(.095,.126,.209)):
    s.lathe([(0,-.147),(.021,-.126),(.021,-.10),(.016,-.085),(.0165,.0),(.017,.119),(.025,.135),(.018,.15)],hand,16)
    for y in handrings: s.lathe([(.017,y-.010),(.027,y-.006),(.029,y),(.027,y+.006),(.017,y+.010)],ring,16)
    s.lathe(prof,body,40,twist=(lambda a,y:.045*np.cos(a*ribs)*(y>.27)) if ribs else None)
    for r,y in rings: s.tube(ring_(r,y),.0055,ring,6,True)
    s.lathe([(.009,.25),(.009,.44)],ring,8); s.gemc((0,-.150,0),.020,gem,1.3,8)
def petal(s,h,y0,l,r0,out,w,paint,edge,curl=.6,n=12):
    t=np.linspace(0,1,n)[:,None];q=np.linspace(-1,1,7)[None]; wd=w*np.sin(np.pi*np.clip(t*.86+.14,0,1))**.8; R=r0+out*t+curl*out*t**3; d=np.array([np.cos(h),0,np.sin(h)]);x=np.array([-np.sin(h),0,np.cos(h)]); P=d*(R-.010*q**2)[...,None]+x*(q*wd)[...,None]+np.array([0,1.,0])*(y0+l*t+0*q)[...,None]; s.plate(P,s.A(n*7),paint,edge,.0032,out=np.broadcast_to(d,P.shape),edges='lr')
def spi1(s):
    ja,sv,g=m('5fae95',.28,.6,'scroll',True,None,.05,'e8f2ec'),m('d8dee2',.24,.6,None,False),crystal('58f0c0','f0fffa'); bellbase(s,ja,sv,g,B.leather('d9d2c0',False),8)
    for i in range(8): petal(s,i*np.pi/4,.245,.215 if i%2 else .26,.088,.055 if i%2 else .080,.036,ja if i%2 else m('cfe3da',.28,.6,None),sv)
    for i in range(4): h=i*np.pi/2+.39; s.gemc((np.cos(h)*.105,.30,np.sin(h)*.105),.012,g,1.7,6)
def spi2(s):
    """Uzun tapınak çanı; onu saran tek büyük hilal."""
    vi,sv,g=m('5a479e',.28,.7,'scroll',True,None,.05,'e6e0f8'),m('d2d4e6',.22,.6,None,False),crystal('a56bff','f6eeff')
    bellbase(s,vi,sv,g,wrap('2a2445','cfd0e6'),0,[(.018,.15),(.022,.20),(.026,.225),(.058,.231),(.071,.250),(.075,.30),(.077,.40),(.084,.450),(.090,.470),(.082,.476),(.068,.44),(.062,.28),(0,.26)],((.060,.234),(.0765,.292),(.0785,.392),(.0885,.470)),(.095,.126))
    for r in range(3): # çan göbekleri
        for i in range(10): h=(i+.5*(r%2))*np.pi/5; d=np.array([np.cos(h),0,np.sin(h)]); s.stud(d*.0755+[0,.315+.027*r,0],d,s.A(1),sv,.0088,1.1,8)
    t=np.linspace(0,1,44); a=np.pi*.80+t*np.pi*1.40; o=np.stack([np.cos(a)*.172,.350+np.sin(a)*.172],1); inn=np.stack([np.cos(a)*.148,.386+np.sin(a)*.150],1); f=np.sin(np.pi*np.clip(t*.98+.01,0,1))[:,None]**.35; inn=o+(inn-o)*f; s.slab((inn,o),.0085,sv); mid=(o*.62+inn*.38)[5:-5]; 
    for z in (.0088,-.0088): s.tube(np.concatenate([mid,np.full((len(mid),1),z)],1),.0026,vi,5)
    for q in (-1,1):
        s.gemc((q*.119,.352,0),.019,g,1.9,6); s.lathe([(.004,.232),(.004,.318)],sv,6,c=(q*.119,0,0)); e=o[0] if q<0 else o[-1]; s.gemc((e[0],e[1]+.014,0),.012,g,2.0,6)
        for k in range(3): s.gemc((q*(.030+.036*k),.196-.012+.020*k-.018,0),.0075,g,1.7,6)
def spi3(s):
    """İki katlı güneş çanı; iki yana açılan altın kanatlar."""
    wh,gd,rd,g,fe=m('efe7d6',.28,.5,'scroll',True,'b08a3e',.05,'dca540'),m('e2ad46',.22,.6,None,False),m('9c2430',.28,.6,'scroll',True,None,.05,'edc062'),crystal('ff5a3c','ffeab8'),B.feather('d9a03a','fff3d6',met=.45)
    bellbase(s,wh,gd,g,wrap('8a1f2c','e6b552'),0,[(.018,.15),(.022,.188),(.046,.194),(.064,.214),(.071,.250),(.088,.262),(.084,.270),(.054,.276),(.060,.290),(.092,.312),(.104,.350),(.110,.400),(.128,.444),(.136,.466),(.128,.474),(.098,.436),(.080,.36),(0,.30)],((.048,.195),(.087,.264),(.094,.313),(.1115,.402),(.1345,.468)),(.095,.126))
    for i in range(8): h=i*np.pi/4+np.pi/8; d=np.array([np.cos(h),0,np.sin(h)]); s.stud(d*.070+[0,.236,0],d,s.A(1),rd,.010,.9,8); s.gemc(tuple(d*.108+[0,.375,0]),.0125,g,1.8,6)
    for i in range(16):
        h=i*np.pi/8; d=np.array([np.cos(h),0,np.sin(h)]); s.spike(d*.134+[0,.464,0],d*.75+[0,1,0],s.A(1),gd,.0075,.052 if i%2 else .030,flat=.6)
    for q in (-1,1): # kanatlar: iki sıra tüy
        for layer,(n_,L0,w0,z) in enumerate(((7,.215,.0215,0.),(5,.135,.0185,.0105),(5,.135,.0185,-.0105))):
            for k in range(n_):
                u=k/(n_-1); an=np.radians(78-88*u); l=L0*(1-.42*u); b=np.array([q*(.104+.004*u),.345-.050*u,z]); d=np.array([q*np.cos(an),np.sin(an),0]); x=np.array([-d[1],d[0],0])*q; t=np.linspace(0,1,10)[:,None]; w=np.linspace(-1,1,5)[None]; wd=w0*np.sin(np.pi*np.clip(t*.84+.14,0,1))**.7
                P=b+d*(t*l)[...,None]+x*(w*wd)[...,None]+np.array([q*.0,1.,0])*(.020*t**2)[...,None]+np.array([0,0,1.])*((z*1.2)*t-(.004*w**2)*(1 if z>=0 else -1)+.0022*(k-n_/2)*(1 if z>=0 else -1))[...,None]; P[...,1]=np.minimum(P[...,1],.545)
                s.grid(P,np.stack([(w+1)*w0*np.ones_like(t),t*l*np.ones_like(w)],-1),s.A(50),fe,out=np.broadcast_to(np.array([0,0,1. if z>=0 else -1.]),P.shape))
        s.tube(np.array([[q*.098,.268,0],[q*.112,.300,0],[q*.116,.345,0],[q*.110,.392,0],[q*.118,.430,0]]),.0085,gd,8); s.gemc((q*.118,.335,0),.016,g,1.6,8)
if __name__=='__main__':
    for c in ('war','mag','spi'):
        for t in (1,2,3):
            k=c+str(t)
            if sys.argv[2:] and k not in sys.argv[2:]: continue
            s=W(); globals()[k](s)
            for p in s.parts: p['A']=None
            print(k,write(f'{O}/{c}_weapon_t{t}.glb',s.parts,B.bake(s.parts,2048,t,.05),f'KDSilah_{c}_{t}',q=(84,80,80)),flush=True)
