"""Sv. 25-50 kask, kalkan, kolye, bilezik, ayakkabı: simge için üç boyutlu modeller. python3 taki.py ÇIKTI [kask4 ...]"""
from silah2 import *
F_=lambda b,t:B.feather(b,t)
TH={4:(m('7c868f',.36,.9,'scroll',dark='23292e'),m('d6c8aa',.5,.5,None,False),B.leather('5a3a26'),crystal('7fdcf5','ffffff')),
 5:(m('211b2d',.24,.8,'ridge',dark='08070b',scale=.05),m('8a62d0',.26,.7,None,False),m('17141d',.28,.8,None),crystal('b04cff','fbeaff')),
 6:(m('d3a044',.22,.6,'rays',dark='6b4517'),m('eabf60',.20,.7,None,False),m('17808a',.28,.6,'scroll',False,None,.09,'f0c868'),crystal('28dada','f4ffff')),
 7:(m('9cc0d8',.22,.6,'scroll',True,None,.10,'f6fcff'),m('e6f0f6',.18,.6,None,False),m('3a6288',.26,.7,None),crystal('58c4ff','ffffff')),
 8:(m('74121a',.24,.9,'scroll',dark='1a0406',scale=.10),m('2a2b30',.32,1.,None,False),m('1d1e22',.34,.9,'ridge',dark='050506',scale=.06),crystal('ff2626','ffe0d0')),
 9:(m('e0a83a',.19,.7,'scroll',dark='6a3f0c',scale=.10),m('f4cc68',.17,.5,None,False),m('18171c',.26,.9,'scroll',True,None,.11,'f0c060'),crystal('ff5a2a','fff0b8'))}
class T3(W2):
    def horn(s,pts,r,paint,n=18):
        p=np.asarray(pts,float);t=np.linspace(0,1,n);u=np.linspace(0,1,len(p));L=np.stack([np.interp(t,u,p[:,k]) for k in range(3)],1);q=gaussian_filter1d(L,1.8,axis=0,mode='nearest');q[0]=L[0];q[-1]=L[-1];s.tube(q,r*(1-t)**.6+.001,paint,10)
    def half(s,prof,paint,a0,a1,edge=None,sx=1.,sz=1.,seg=30,er=.007,c=(0,0,0)):
        p=np.array(prof,float);a=np.linspace(a0,a1,seg)*np.pi/180;P=np.stack([np.sin(a)[None]*p[:,:1]*sx,p[:,1:]*np.ones((1,seg)),np.cos(a)[None]*p[:,:1]*sz],-1)+np.array(c); s.plate(P,s.A(P.shape[0]*seg),paint,edge,er,out=P-np.array([0,1.,0])*P[...,1:2]-np.array([c[0],0,c[2]])+[0,.05,0],edges='tblr'); return P
dome_=[(.012,.560),(.09,.548),(.16,.515),(.215,.460),(.245,.390),(.255,.310),(.255,.230)]
def kask(s,t):
    b,e,c,g=TH[t]; dark=m('0a0a0c',.8,.2,None,False); s.lathe([(0,.50),(.19,.44),(.232,.33),(.232,.05),(.17,-.02)],dark,24)
    if t==4: # kurt: kürk etekli deri başlık, dişler
        s.lathe(dome_,b,30); s.half([(.262,.33),(.268,.20),(.262,.06),(.235,-.03)],c,62,298,e); s.half([(.262,.36),(.270,.29)],e,-180,180,None); s.flat([(-.03,.40),(.03,.40),(.028,.16),(0,.10),(-.028,.16)],.014,b,e,.006,z=.262)
        for q in (-1,1): s.horn([[q*.20,.42,.06],[q*.33,.47,.06],[q*.40,.62,.02],[q*.34,.76,-.02]],.042,e); s.leaf([q*.12,.50,-.02],[q*.4,1,-.1],[0,.1,1],.20,.060,F_('6b625a','d8d0c4'),10,cup=.5)
        for i in range(26): a=(66+228*i/25)*np.pi/180; s.leaf([np.sin(a)*.25,-.0,np.cos(a)*.25],[np.sin(a)*.35,-1,np.cos(a)*.35],[np.sin(a),.2,np.cos(a)],.15,.030,F_('5a524c','ddd6cb'),6)
        for i in range(7): x=(i-3)*.045; s.spike([x,.285,.255-abs(x)*.25],[0,-1,.1],s.A(1),e,.011,.05)
    if t==5:
        s.lathe([(.012,.60),(.07,.585),(.14,.535),(.20,.47),(.24,.385),(.256,.30),(.256,.22)],b,8); s.half([(.262,.32),(.270,.16),(.255,.0),(.21,-.09)],c,38,322,e); s.flat([(-.10,.30),(0,.36),(.10,.30),(.085,.22),(.03,.13),(0,.02),(-.03,.13),(-.085,.22)],.018,b,e,.006,z=.262)
        for x,y,r in ((.045,.275,.018),(.078,.292,.013),(.025,.315,.012),(.055,.330,.010)): [s.stud([q*x,y,.282],[0,0,1],s.A(1),g,r,.9,10) for q in (-1,1)]
        for q in (-1,1):
            for k,(h,l) in enumerate(((.95,.36),(.55,.34),(.15,.30),(-.25,.24))): s.horn([[q*.19,.40-.05*k,.02],[q*(.30+.02*k),.50+.10*h,.04],[q*(.30+l*.45),.42+.22*h,.06],[q*(.28+l*.5),.18+.22*h,.12]],.020,e if k%2 else b)
            s.horn([[q*.05,.06,.24],[q*.075,-.02,.29],[q*.03,-.10,.30]],.018,e)
    if t==6: # sivri tepelik, zincir enselik
        s.lathe([(.004,.80),(.012,.74),(.022,.70),(.040,.62),(.10,.545),(.19,.45),(.243,.35),(.252,.26)],b,32,twist=lambda a,y:.035*np.cos(a*12)*(y<.60)); s.gemc((0,.80,0),.026,g,1.6,8); s.half([(.262,.33),(.272,.26),(.262,.19)],c,-180,180,e); s.half([(.255,.20),(.262,.06),(.275,-.12)],B.chain('b89a5a',.022),52,308,e); s.lathe([(.020,.62),(.034,.64),(.020,.66)],e,14)
        s.flat([(-.022,.30),(.022,.30),(.018,.08),(.034,.03),(0,.0),(-.034,.03),(-.018,.08)],.012,b,e,.005,z=.272); s.stud([0,.265,.275],[0,0,1],s.A(1),g,.034,.7,14); s.tube(arc((0,.265),.040,0,2*np.pi,26)[:-1]+[0,0,.274],.007,e,6,True)
        for i in range(3): s.leaf([(i-1)*.012,.32,.27],[(i-1)*.35,1,-.12],[0,0,1],.27-.04*abs(i-1),.034,F_('17808a','eafcff'),11)
    if t==7:
        s.lathe(dome_,b,6); s.half([(.262,.34),(.272,.18),(.258,.0),(.20,-.08)],c,44,316,e); s.half([(.268,.37),(.280,.30),(.268,.25)],e,-180,180,None)
        for i in range(9): a=(i-4)*21*np.pi/180; l=.30-.045*abs(i-4); s.spike([np.sin(a)*.245,.32,np.cos(a)*.245],[np.sin(a)*.35,1,np.cos(a)*.25],s.A(1),g if i%2==0 else e,.034,l,6,rows=5)
        s.gemc((0,.31,.285),.032,g,1.5,6); 
        for q in (-1,1): s.leaf([q*.20,.26,.12],[q*.55,.75,-.75],[q*1.,.1,.5],.40,.060,b,10,cup=.2); s.leaf([q*.21,.20,.12],[q*.70,.35,-.75],[q*1.,.1,.5],.30,.048,e,10,cup=.2)
    if t==8:
        s.lathe(dome_,b,28); s.half([(.262,.40),(.282,.25),(.285,.08),(.250,-.06),(.20,-.12)],b,-84,84,e,er=.010); s.half([(.262,.34),(.274,.10),(.262,-.05)],c,84,276,e); s.flat([(-.17,.235),(-.03,.205),(-.03,.180),(-.16,.195)],.03,dark,None,z=.262); s.flat([(.17,.235),(.03,.205),(.03,.180),(.16,.195)],.03,dark,None,z=.262)
        for k in range(4): [s.flat([(q*.035,.11-.045*k),(q*.13,.125-.045*k),(q*.13,.108-.045*k),(q*.035,.092-.045*k)][::q],.02,dark,None,z=.278) for q in (-1,1)]
        s.flat([(-.018,.52),(.018,.52),(.024,.16),(0,-.10),(-.024,.16)],.02,e,None,z=.285)
        for q in (-1,1): s.horn([[q*.21,.38,.02],[q*.38,.40,.02],[q*.47,.56,.06],[q*.40,.78,.12]],.060,e); s.spike([q*.10,.52,.0],[q*.3,1,0],s.A(1),e,.024,.13,6)
        s.spike([0,.55,0],[0,1,-.1],s.A(1),e,.030,.19,6); s.gemc((0,.40,.275),.028,g,1.3,8)
    if t==9:
        s.lathe(dome_,b,32); s.half([(.262,.33),(.274,.16),(.262,-.02),(.21,-.10)],c,46,314,e,er=.009); s.half([(.268,.38),(.284,.31),(.268,.25)],c,-180,180,e)
        for i in range(13): a=(i-6)*14*np.pi/180; l=(.34 if i%2==0 else .22)*(1-.05*abs(i-6)); s.spike([np.sin(a)*.18,.44+np.cos(a)*.06,.12],[np.sin(a),np.cos(a),-.05],s.A(1),e,.022,l,6,flat=.5)
        s.stud([0,.36,.268],[0,0,1],s.A(1),b,.075,.5,20); s.stud([0,.36,.30],[0,0,1],s.A(1),g,.040,.8,14); s.tube(arc((0,.36),.075,0,2*np.pi,30)[:-1]+[0,0,.272],.010,e,7,True); s.flat([(-.022,.27),(.022,.27),(.018,.10),(0,.04),(-.018,.10)],.014,b,e,.006,z=.272)
        for q in (-1,1):
            for k in range(6): h=(74-24*k)*np.pi/180; s.leaf([q*.245,.24-.012*k,.08],[q*np.cos(h)*.8,np.sin(h),-.35],[q*.7,.1,1],.36-.032*k,.036,B.feather('d09a34','fff4cc',met=.7),10)
def kalkan(s,t):
    b,e,c,g=TH[t]; ci=lambda r,n=36:[(np.cos(a)*r,np.sin(a)*r) for a in np.linspace(0,2*np.pi,n,endpoint=False)]
    def bowl(R_,h,p,n=36,pr=None): s.lathe([(0,h),(R_*.35,h*.88),(R_*.65,h*.60),(R_*.88,h*.22),(R_,0)],p,n,rot=np.array([[1.,0,0],[0,0,-1],[0,1,0]]),twist=pr)
    if t==4:
        bowl(.44,.10,c); s.tube(arc((0,0),.44,0,2*np.pi,61)[:-1],.026,b,9,True)
        for k in range(4): a=k*np.pi/4; d=np.array([np.cos(a),np.sin(a)]);n=np.array([-d[1],d[0]]); u=np.linspace(-.43,.43,19); z=.108*(1-(np.abs(u)/.44)**2)+.006; P=np.stack([np.concatenate([d*q+n*w,[zz]]) for q,zz in zip(u,z) for w in (-.022,.022)]).reshape(19,2,3); s.plate(np.concatenate([P[:,:1],P.mean(1,keepdims=True)+[0,0,.008],P[:,1:]],1),s.A(57),b,e,.005,out=np.tile([0,0,1.],(19,3,1)),edges='lr')
        s.stud([0,0,.10],[0,0,1],s.A(1),b,.115,.8,24); s.tube(arc((0,0),.118,0,2*np.pi,36)[:-1]+[0,0,.104],.012,e,7,True); s.spike([0,0,.17],[0,0,1],s.A(1),e,.04,.12)
        for i in range(16): a=i*np.pi/8+.2; s.stud([np.cos(a)*.385,np.sin(a)*.385,.036],[0,0,1],s.A(1),e,.018,.9,8)
        for i in range(5): s.leaf([(i-2)*.055,-.42,.02],[(i-2)*.18,-1,0],[0,0,1],.24-.03*abs(i-2),.032,F_('4a423c','e4dccf'),9)
    if t==5:
        s.flat([(0,.52),(.20,.40),(.38,.44),(.40,.12),(.30,-.22),(0,-.56),(-.30,-.22),(-.40,.12),(-.38,.44),(-.20,.40)],.07,b,e,.014,inset=.62); s.stud([0,-.06,.066],[0,0,1],s.A(1),c,.115,.75,18); s.stud([0,.10,.066],[0,0,1],s.A(1),c,.070,.8,16)
        for q in (-1,1):
            for k,(x,y) in enumerate(((.26,.33),(.31,.14),(.29,-.10),(.20,-.32))): s.horn([[q*.05,.09-.03*k,.08],[q*x*.62,y*.65+.10,.15],[q*x,y,.075]],.020,e)
            s.stud([q*.028,.135,.112],[0,0,1],s.A(1),g,.016,.9,10); s.stud([q*.055,.118,.100],[0,0,1],s.A(1),g,.011,.9,10)
        s.gemc((0,-.07,.150),.042,g,1.5,6)
    if t==6:
        bowl(.46,.12,b); s.tube(arc((0,0),.46,0,2*np.pi,61)[:-1],.022,e,9,True); a=np.linspace(0,2*np.pi,61)[None]; r=np.array([.30,.33,.37,.40])[:,None]; P=np.stack([np.cos(a)*r,np.sin(a)*r,(.125*(1-(r/.46)**2)+.014)*np.ones_like(a)],-1); s.plate(P,s.A(244),c,e,.009,out=np.tile([0,0,1.],(4,61,1)),edges='tb')
        for i in range(8): h=i*np.pi/4; s.spike([np.cos(h)*.05,np.sin(h)*.05,.118],[np.cos(h),np.sin(h),-.16],s.A(1),e if i%2==0 else c,.050,.235 if i%2==0 else .165,4,rows=5,flat=.6)
        s.stud([0,0,.115],[0,0,1],s.A(1),g,.060,.7,16); [s.stud([np.cos(h)*.35,np.sin(h)*.35,.072],[0,0,1],s.A(1),g,.020,.8,10) for h in np.arange(8)*np.pi/4+np.pi/8]
    if t==7:
        s.flat([(0,.58),(.13,.40),(.36,.46),(.34,.14),(.42,-.02),(.24,-.26),(0,-.62),(-.24,-.26),(-.42,-.02),(-.34,.14),(-.36,.46),(-.13,.40)],.085,b,e,.013,inset=.5); s.flat([(0,.36),(.17,.08),(0,-.40),(-.17,.08)],.12,c,e,.010,inset=.5); s.gemc((0,.04,.10),.085,g,2.0,6)
        for q in (-1,1): s.spike([q*.33,.42,0],[q*.6,1,0],s.A(1),g,.042,.22,6,rows=5); s.spike([q*.38,-.02,0],[q*1,-.15,0],s.A(1),g,.036,.17,6,rows=5); s.spike([q*.20,.24,.075],[q*.7,.8,.35],s.A(1),g,.030,.15,6,rows=5)
    if t==8:
        s.flat([(-.30,.56),(0,.50),(.30,.56),(.40,.40),(.36,.0),(.24,-.36),(0,-.66),(-.24,-.36),(-.36,.0),(-.40,.40)],.075,c,e,.020,inset=.7); s.flat([(-.21,.42),(0,.38),(.21,.42),(.27,.28),(.24,.0),(.15,-.28),(0,-.48),(-.15,-.28),(-.24,.0),(-.27,.28)],.105,b,e,.012,inset=.7)
        s.flat([(-.035,.44),(.035,.44),(.03,-.50),(0,-.56),(-.03,-.50)],.135,e,None,inset=.6); s.stud([0,.08,.12],[0,0,1],s.A(1),e,.095,.7,8); s.stud([0,.08,.17],[0,0,1],s.A(1),g,.048,.8,12); s.spike([0,-.10,.12],[0,-.2,1],s.A(1),e,.03,.10)
        for q in (-1,1): s.horn([[q*.30,.50,0],[q*.40,.60,0],[q*.40,.74,.03]],.040,e); s.spike([q*.37,.05,0],[q*1,.15,0],s.A(1),e,.034,.13,6); s.spike([q*.26,-.32,0],[q*1,-.4,0],s.A(1),e,.028,.12,6)
    if t==9:
        s.flat([(0,.60),(.12,.50),(.34,.52),(.42,.34),(.40,.0),(.28,-.32),(0,-.62),(-.28,-.32),(-.40,.0),(-.42,.34),(-.34,.52),(-.12,.50)],.075,b,e,.018,inset=.75); s.flat([(0,.44),(.24,.38),(.30,.24),(.28,.0),(.19,-.25),(0,-.46),(-.19,-.25),(-.28,.0),(-.30,.24),(-.24,.38)],.100,c,e,.011,inset=.75)
        for i in range(16): h=i*np.pi/8; s.spike([np.cos(h)*.06,.05+np.sin(h)*.06,.11],[np.cos(h),np.sin(h),-.08],s.A(1),e,.026,.20 if i%2==0 else .12,6,flat=.5)
        s.stud([0,.05,.10],[0,0,1],s.A(1),b,.095,.6,24); s.stud([0,.05,.145],[0,0,1],s.A(1),g,.055,.8,16)
        for q in (-1,1): [s.leaf([q*.36,.30-.09*k,-.01],[q*np.cos((50-30*k)*np.pi/180),np.sin((50-30*k)*np.pi/180),0],[0,0,1],.26-.03*k,.042,B.feather('d09a34','fff4cc',met=.7),10) for k in range(4)]
def kolye(s,t):
    b,e,c,g=TH[t]; a=np.linspace(-.5*np.pi+.16,1.5*np.pi-.16,54); L=np.stack([np.cos(a)*.40,.28+np.sin(a)*.46,-.10*np.sin(a)],1)
    if t in (4,8): # baklalı zincir
        for i in range(0,54): d=unit(L[min(i+1,53)]-L[max(i-1,0)]);x=np.array([0,0,1.]) if i%2 else unit(np.cross(d,[0,0,1.])); q=np.linspace(0,2*np.pi,13)[:-1]; s.tube(L[i]+(np.cos(q)[:,None]*d*1.35+np.sin(q)[:,None]*x)*.023,.0078,e if t==4 else TH[8][1],6,True)
    else: s.tube(L,.0125,e,8); [s.stud(L[i],[0,0,1],s.A(1),e if i%6 else g,.024 if i%6 else .034,1.,9) for i in range(1,54,2 if t==6 else 3)]
    if t==4: [s.horn([[x,-.17-.02*(x==0),0],[x*1.15,-.30,.01],[x*1.05+.03,-.44+abs(x)*.6,.02]],.040-.05*abs(x),e) for x in (-.20,-.105,0,.105,.20)]; [s.lathe([(.030,-.012),(.040,0),(.030,.012)],b,12,(x,-.165+abs(x)*.25,0)) for x in (-.20,-.105,0,.105,.20)]; s.gemc((0,-.10,.02),.040,g,1.2,8)
    if t==5:
        s.stud([0,-.36,.0],[0,0,1],s.A(1),c,.125,.9,20); s.stud([0,-.19,0],[0,0,1],s.A(1),c,.075,.9,16); s.gemc((0,-.37,.10),.052,g,1.5,6)
        for q in (-1,1): [s.horn([[q*.05,-.20-.03*k,.02],[q*(.17+.02*k),y0,.05],[q*(.24+.01*k),y1,0]],.016,e) for k,(y0,y1) in enumerate(((-.03,-.12),(-.13,-.27),(-.30,-.42),(-.42,-.60)))]; s.stud([q*.026,-.150,.055],[0,0,1],s.A(1),g,.014,.9,8)
    if t==6:
        for i in range(8): h=i*np.pi/4+np.pi/2; s.spike([0,-.30,0],[np.cos(h),np.sin(h),0],s.A(1),b if i%2==0 else c,.060,.26 if i%2==0 else .18,4,rows=5,flat=.6)
        s.tube(arc((0,-.30),.165,0,2*np.pi,45)[:-1],.011,e,7,True); s.stud([0,-.30,.02],[0,0,1],s.A(1),g,.062,.9,16); [s.gemc(((i-1)*.09,-.60+.03*abs(i-1),0),.024,g,2.0,6) for i in range(3)]
    if t==7:
        s.gemc((0,-.33,0),.095,g,2.5,6); s.tube(np.array([[-.10,-.24,.0],[0,-.15,.02],[.10,-.24,0],[.115,-.34,0],[0,-.56,0],[-.115,-.34,0]]),.014,e,8,True); [s.spike([q*.09,-.22,0],[q*np.cos(h),np.sin(h),.1],s.A(1),g if k%2 else e,.026,.15-.02*k,6,rows=5) for q in (-1,1) for k,h in enumerate((.9,.25,-.4))]
    if t==8:
        x=np.linspace(-2.45,2.45,40);th=np.cos(x/2.6)**.8; o=np.stack([np.sin(x)*.21,-.33-np.cos(x)*.21],1); n_=np.stack([np.sin(x)*(.21-.085*th),-.31-np.cos(x)*(.21-.085*th)],1); s.slab((n_,o),.022,b); s.gemc((0,-.30,.02),.060,g,1.7,8); s.tube(np.array([[0,-.14,0],[0,-.22,.01]]),.010,e,6); [s.spike([np.sin(q)*.21,-.33-np.cos(q)*.21,0],[np.sin(q),-np.cos(q),0],s.A(1),e,.020,.085,6) for q in (-1.2,-.6,0,.6,1.2)]
    if t==9:
        for i in range(24): h=i*np.pi/12; s.spike([np.cos(h)*.12,-.32+np.sin(h)*.12,0],[np.cos(h),np.sin(h),0],s.A(1),e,.024,.17 if i%2==0 else .10,6,flat=.5)
        s.stud([0,-.32,0],[0,0,1],s.A(1),b,.145,.4,28); s.tube(arc((0,-.32),.145,0,2*np.pi,45)[:-1]+[0,0,.008],.013,e,7,True); s.stud([0,-.32,.045],[0,0,1],s.A(1),g,.070,.9,18); [s.stud([np.cos(h)*.108,-.32+np.sin(h)*.108,.040],[0,0,1],s.A(1),g,.016,.9,8) for h in np.arange(8)*np.pi/4]
def bilezik(s,t):
    b,e,c,g=TH[t]; Q=(lambda a,b_:np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])@np.array([[np.cos(b_),-np.sin(b_),0],[np.sin(b_),np.cos(b_),0],[0,0,1]]))(.55,.18); H=[.17,.13,.20,.14,.21,.22][t-4]; R0=.40; k0=len(s.parts)
    bd=lambda r0,h,p,tw=None,n=48,y=0:s.lathe([(r0-.012,y-h),(r0+.012,y-h*.96),(r0+.026,y-h*.5),(r0+.030,y),(r0+.026,y+h*.5),(r0+.012,y+h*.96),(r0-.012,y+h),(r0-.024,y),(r0-.012,y-h)],p,n,twist=tw)
    fr=lambda h,y=0,r=R0+.03:(np.array([np.sin(h)*r,y,np.cos(h)*r]),np.array([np.sin(h),0,np.cos(h)]))
    if t==4:
        bd(R0,H,c); [s.tube(ring_(R0+.022,y),.020,b,8,True) for y in (-H,H)]
        for i in range(12): p,o=fr(i*np.pi/6,-.09*(-1)**i); s.spike(p-o*.01,o*.15+[0,(-1)**i,0],s.A(1),e,.030,.17,bend=o*.03)
        for i in range(30): p,o=fr(i*np.pi/15,-H); s.leaf(p-o*.01,o*.5+[0,-1,0],o,.10,.030,F_('5a524c','ddd6cb'),6)
        p,o=fr(.0); s.stud(p,o,s.A(1),b,.075,.6,16); s.gemc(p+o*.045,.036,g,1.1,8)
    if t==5:
        [bd(R0+.012*np.cos(k),.035,b if k%2 else c,None,48,(k-1)*.075) for k in range(3)]; p,o=fr(0,.0,R0+.045); s.stud(p,o,s.A(1),c,.095,.9,18); s.gemc(p+o*.08,.045,g,1.3,6)
        for q in (-1,1): [s.horn([fr(q*.14,y0*.3,R0+.06)[0],fr(q*.45,y0,R0+.15)[0],fr(q*.78,y1,R0+.045)[0]],.018,e) for y0,y1 in ((.17,.20),(.06,.07),(-.06,-.07),(-.17,-.20))]
    if t==6:
        bd(R0,H,b); [s.tube(ring_(R0+.024,y),.016,e,8,True) for y in (-H,-H*.55,H*.55,H)]; bd(R0+.012,H*.42,c)
        for i in range(10): p,o=fr(i*np.pi/5,0,R0+.042); s.stud(p,o,s.A(1),g if i%2==0 else e,.036,.9,12)
    if t==7:
        bd(R0,H,b,lambda a,y:.04*np.abs(np.sin(a*4)),64); [s.tube(ring_(R0+.03,y),.014,e,8,True) for y in (-H,H)]
        for i in range(-4,5): p,o=fr(i*.27,.02); s.spike(p-o*.02,o*.45+[0,1,0],s.A(1),g if i%2==0 else e,.036,.30-.04*abs(i),6,rows=5)
        p,o=fr(0,-.02,R0+.05); s.gemc(p,.052,g,1.5,6)
    if t==8:
        bd(R0,H,b); [s.tube(ring_(R0+.028,y),.024,e,8,True) for y in (-H,H)]
        for i in range(11): p,o=fr(i*2*np.pi/11+.0,0); s.spike(p-o*.02,o,s.A(1),e,.042,.15,6); 
        for i in range(11): p,o=fr((i+.5)*2*np.pi/11,.0); s.stud(p,o,s.A(1),g,.030,.9,10)
    if t==9:
        bd(R0,H,c); [s.tube(ring_(R0+.028,y),.020,e,8,True) for y in (-H,H)]; [s.tube(ring_(R0+.034,y),.010,b,8,True) for y in (-H*.72,H*.72)]
        for q in (-1,1): [s.leaf(fr(q*(.24+.10*k),0,R0+.05)[0],fr(q*(.24+.10*k)+q*1.4)[1]*.8+[0,.75-.42*k,0],fr(q*(.3+.1*k))[1],.34-.03*k,.040,B.feather('d09a34','fff4cc',met=.7),10) for k in range(5)]
        p,o=fr(0,0,R0+.045); s.stud(p,o,s.A(1),b,.12,.5,24); [s.spike(p+(np.array([np.cos(h),np.sin(h),0]))*.10,[np.cos(h),np.sin(h),0],s.A(1),e,.018,.075,6) for h in np.arange(12)*np.pi/6]; s.stud(p+o*.045,o,s.A(1),g,.062,.9,16)
    for p in s.parts[k0:]: p['P']=p['P']@Q.T;p['N']=p['N']@Q.T
def ayak(s,t):
    b,e,c,g=TH[t]; tall=[.62,.60,.52,.66,.68,.70][t-4]; curl=t==6; toe=[.40,.46,.44,.42,.44,.44][t-4]
    ka=[(0,tall,0,.145,.150),(0,tall*.72,0,.125,.130),(0,tall*.45,0,.108,.112),(0,.17,0,.098,.108),(.045,.095,0,.108,.100),(.15,.065,0,.082,.105),(.27,.055,0,.062,.105),(toe-.02,.045,0,.045,.080),(toe+.03,.040,0,.012,.02)]
    # çizme gövdesi: eğri boyunca elips kesitler
    ka=np.array(ka);u=np.linspace(0,1,34);k=np.linspace(0,1,len(ka));I=np.stack([gaussian_filter1d(np.interp(u,k,ka[:,j]),1.3,mode='nearest') for j in range(5)],1);L=I[:,:3];Tn=unit(np.gradient(L,axis=0));up=np.stack([-Tn[:,1],Tn[:,0],0*Tn[:,0]],1);a=np.linspace(0,2*np.pi,25);P=L[:,None]+np.cos(a)[None,:,None]*up[:,None]*I[:,3][:,None,None]+np.sin(a)[None,:,None]*np.array([0,0,1.])*I[:,4][:,None,None];P[...,1]=np.maximum(P[...,1],.0)
    ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(L,axis=0),axis=1))]; body=B.leather(['5a3a26','1b1722','7a4e2c','24384f','1d1a1c','3a1a16'][t-4],t in (4,6)); s.grid(P,np.stack(np.broadcast_arrays(a[None]*.12,ln[:,None]),-1),s.A(34*25),body,out=P-L[:,None],closed=True)
    so=m('15120f',.7,.2,None,False); x=np.linspace(-.11,toe+.02,16);w=np.interp(x,[-.11,-.05,.05,.16,.28,toe,toe+.02],[.03,.085,.092,.092,.100,.055,.01]); [s.grid(np.stack([np.stack([x,0*x+y,-w],1),np.stack([x,0*x+y,w],1)],1),np.stack([np.stack([x*0,x+.2],1),np.stack([x*0+.2,x+.2],1)],1),s.A(32),so,out=np.tile([0,float(q),0],(16,2,1))) for y,q in ((-.028,-1),(.012,1))]; [s.grid(np.stack([np.stack([x,0*x-.028,q*w],1),np.stack([x,0*x+.012,q*w],1)],1),np.stack([np.stack([x+.2,x*0],1),np.stack([x+.2,x*0+.04],1)],1),s.A(32),so,out=np.tile([0,0,float(q)],(16,2,1))) for q in (-1,1)]
    def cuff(y0,y1,r0,r1,p,a0=-180,a1=180,ed=e,er=.009): s.half([(r1,y1),((r0+r1)/2+.004,(y0+y1)/2),(r0,y0)],p,a0,a1,ed,er=er,seg=32)
    def toeplate(n,p,x0=.06,off=.012): # ayak üstü levhaları
        for j in range(n):
            f=np.linspace(0,1,5);xx=x0+(toe-.02-x0)*(j+f*1.15)/n; hh=np.interp(xx,[0,.05,.15,.27,toe-.02,toe+.03],[.25,.195,.147,.118,.092,.06])+off+.004*(n-j); ww=np.interp(xx,[0,.05,.15,.27,toe-.02,toe+.03],[.105,.108,.110,.110,.088,.03])+off; th=np.linspace(-1.35,1.35,13); Q=np.stack([np.stack([xq+0*th,.02+(h-.02)*np.cos(th)**.8,wq*np.sin(th)],1) for xq,h,wq in zip(xx,hh,ww)]); s.plate(Q,s.A(65),p,e,.007,out=Q-np.array([0,.03,0])*1-np.stack([Q[...,0],0*Q[...,0],0*Q[...,0]],-1),edges='b')
    if t==4:
        [cuff(y,y+.035,.128+.012*k,.130+.012*k,c,ed=None) for k,y in enumerate((.20,.33,.46))]; toeplate(2,b,.20)
        for r in range(3): [s.leaf([np.sin(h)*(.135+.012*r),tall-.03*r+.02,np.cos(h)*(.135+.012*r)],[np.sin(h)*.7,-1 if r else -.6,np.cos(h)*.7],[np.sin(h),.3,np.cos(h)],.16,.034,F_('5a524c','e6dfd4'),7) for h in (np.arange(20)+.5*(r%2))*np.pi/10]
        s.half([(.125,.42),(.133,.30),(.120,.18)],b,20,160,e); s.gemc((.137,.30,.0),.026,g,1.2,8)
    if t==5:
        [cuff(.17+.105*k,.29+.105*k,.122+.007*k,.142+.009*k,b if k%2 else c) for k in range(4)]; toeplate(5,b,.05); [s.horn([[-.10,.22+.11*k,0],[-.20,.26+.11*k,0],[-.23,.17+.11*k,0]],.020,e) for k in range(4)]; s.horn([[toe-.02,.06,0],[toe+.08,.10,0],[toe+.13,.0,0]],.030,e); s.gemc((.150,.47,0),.032,g,1.5,6)
    if t==6:
        cuff(.17,tall+.02,.124,.165,TH[6][2]); cuff(tall-.03,tall+.05,.170,.185,b); toeplate(1,b,.10,.008); q=np.linspace(0,1,20); s.tube(np.stack([toe-.06+.15*np.sin(q*2.7),.050+.20*q**1.3,0*q],1),.045*(1-q)**.55+.006,b,12); s.stud([toe-.06+.15*np.sin(2.7),.255,0],[0,1,0],s.A(1),g,.026,1.,10); [s.stud([.150,.25+.09*i,0],[1,0,0],s.A(1),g,.022,.9,10) for i in range(3)]
    if t==7:
        s.half([(.165,tall+.04),(.146,.45),(.125,.20)],b,12,168,e,er=.011); cuff(.17,tall,.122,.152,c,ed=None); toeplate(3,b,.06); [s.spike([.150*np.sin(h),tall-.02,.150*np.cos(h)],[np.sin(h)*.5,1,np.cos(h)*.5],s.A(1),g,.030,.17,6,rows=5) for h in np.arange(9)*2*np.pi/9]; [s.spike([.13,.24+.12*i,0],[1,.75,0],s.A(1),g,.026,.12,6,rows=5) for i in range(3)]; s.spike([toe-.05,.07,0],[1,.5,0],s.A(1),g,.030,.13,6,rows=5)
    if t==8:
        [cuff(.16+.125*k,.31+.125*k,.130+.006*k,.158+.008*k,b if k%2==0 else c,er=.013) for k in range(4)]; toeplate(4,b,.05,.020); s.half([(.19,.50),(.185,.40),(.16,.32)],e,45,135,None); s.spike([.17,.42,0],[1,.5,0],s.A(1),e,.050,.17,6); [s.spike([-.13,.25+.14*k,0],[-1,.4,0],s.A(1),e,.030,.12,6) for k in range(3)]; [s.spike([toe-.05,.06,q*.045],[1,.15,q*.3],s.A(1),e,.028,.13,6) for q in (-1,0,1)]; s.gemc((.165,.60,0),.032,g,1.3,8)
    if t==9:
        s.half([(.178,tall+.05),(.152,.46),(.128,.18)],b,6,174,e,er=.013); cuff(.17,tall,.124,.158,c,ed=None); toeplate(4,b,.05,.014); fe=B.feather('d09a34','fff4cc',met=.7); [s.leaf([-.04-.02*k,.40-.045*k,.135],[-1,.95-.38*k,.10],[0,0,1],.40-.05*k,.042,fe,10) for k in range(5)]; [s.leaf([-.04,.40-.045*k,-.13],[-1,.95-.38*k,-.10],[0,0,-1],.36-.05*k,.042,fe,10) for k in range(5)]
        s.stud([.150,.50,.05],[1,0,.35],s.A(1),g,.045,.9,14); [s.spike([.150,.50+np.sin(h)*.045,.05+np.cos(h)*.045],[.1,np.sin(h),np.cos(h)],s.A(1),e,.013,.06,6) for h in np.arange(10)*np.pi/5]
if __name__=='__main__':
    for f in (kask,kalkan,kolye,bilezik,ayak):
        for t in range(4,10):
            k=f.__name__+str(t)
            if sys.argv[2:] and k not in sys.argv[2:]: continue
            try:
                s=T3(); f(s,t); [p.update(A=None) for p in s.parts]; print(k,write(f'{O}/{k}.glb',s.parts,B.bake(s.parts,1024,t,.10,),f'KDTaki_{k}',q=(86,82,82)),flush=True)
            except Exception: import traceback; print(k,'HATA',traceback.format_exc()[-500:],flush=True)
