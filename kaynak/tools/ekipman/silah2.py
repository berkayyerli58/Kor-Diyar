"""Sv. 25-50 silahları: her kademede farklı bir silah biçimi. python3 silah2.py ÇIKTI [war4 mag7 ...]"""
from silah import *
R=np.random.default_rng(5)
class W2(W):
    def leaf(s,c,d,o,l,w,paint,n=9,curl=0.,cup=.3):
        d=unit(np.asarray(d,float));o=unit(np.asarray(o,float)-d*(np.asarray(o,float)@d));x=np.cross(d,o);t=np.linspace(0,1,n)[:,None];q=np.linspace(-1,1,5)[None];wd=w*np.sin(np.pi*np.clip(t*.84+.14,0,1))**.75
        P=np.asarray(c)+d*(t*l)[...,None]+x*(q*wd)[...,None]+o*(curl*t**2-cup*w*q**2)[...,None]; s.grid(P,np.stack([(q+1)*w*np.ones_like(t),t*l*np.ones_like(q)],-1),s.A(n*5),paint,out=np.broadcast_to(o,P.shape))
    def flat(s,pts,th,paint,edge=None,er=.003,z=0,inset=.55):
        """Dış çizgisi verilen, ortası kalın kenarı ince bıçak levhası."""
        p=np.asarray(pts,float);u=np.linspace(0,1,len(p)+1);p2=np.concatenate([p,p[:1]]);n=len(p)*6; t=np.linspace(0,1,n+1);L=np.stack([np.interp(t,u,p2[:,k]) for k in (0,1)],1); c=p.mean(0); k=np.array([0,.30,inset,.86,1.])[:,None]; h=np.array([1,1,.92,.45,.03])[:,None]*th
        for g in (1,-1): Q=c+(L[None]-c)*k[...,None]; P=np.concatenate([Q,(z+g*h*np.ones((1,n+1)))[...,None]],-1); UV=Q-L.min(0); UV=np.stack([UV[...,0],np.ptp(L[:,1])-UV[...,1]],-1); s.grid(P,UV,s.A(5*(n+1)),paint,out=np.tile([0,0,float(g)],(5,n+1,1)),closed=True)
        if edge is not None: s.tube(np.concatenate([L[:-1],np.full((n,1),z)],1),er,edge,6,True)
    def snake(s,L,r,paint,eye):
        L=gaussian_filter1d(np.asarray(L,float),1.6,axis=0,mode='nearest');n=len(L);t=np.linspace(0,1,n); s.tube(L,r*np.clip(t*3.5,.08,1)**.7,paint,10); c=L[-1];d=unit(L[-1]-L[-3]);u=unit(np.array([0,1.,0])-d*d[1]) if abs(d[1])<.9 else np.array([0,0,1.]);v=np.cross(d,u);k=np.linspace(0,1,8)[:,None];b=np.linspace(0,2*np.pi,13)[None];wd=r*np.interp(k,[0,.3,.6,.85,1],[.9,1.6,1.25,.75,.1]);hh=r*np.interp(k,[0,.3,.6,.85,1],[.9,1.1,.8,.45,.08]);H=c+d*(k*r*4.4)[...,None]+v*(np.cos(b)*wd)[...,None]+u*(np.sin(b)*hh)[...,None]; s.grid(H,np.stack(np.broadcast_arrays(b*r,k*r*4.4),-1),s.A(8*13),paint,out=H-(c+d*(k*r*4.4)[...,None]),closed=True)
        for g in (-1,1): s.stud(c+d*r*2.1+v*g*r*.95+u*r*.65,v*g+u*.6,s.A(1),eye,r*.32,.9,8); s.spike(c+d*r*3.7+v*g*r*.42-u*r*.25,-u+d*.25,s.A(1),m('e8dcc0',.3,.3,None,False),r*.13,r*1.2)
hand=lambda s,w,ed,y0=-.115,y1=.115,r=.0165:(grip(s,w,y0,y1,r),[s.lathe([(r,q-.007),(r*1.5,q),(r,q+.007)],ed,16) for q in (y0,y1)])
# ---- savaşçı
def war4(s):
    """Bozkurt Baltası: sakallı tek ağız, arkada pençe."""
    wd,st,br=B.leather('4a3324',False,.7),m('8c96a0',.32,.9,'runes',dark='1d2226',scale=.05),m('9a8a72',.36,.8,None,False); y=np.linspace(-.20,.93,20); s.lathe([(.0155*(1+.10*np.exp(-((v+.19)/.04)**2)),v) for v in y],wd,14,sx=1.25,sz=.95); grip(s,wrap('3a281c','a08a68'),-.105,.12,.0175)
    for v in (-.115,.13,.55,.61): s.lathe([(.0195,v-.009),(.024,v),(.0195,v+.009)],br,14,sx=1.2)
    s.lathe([(0,-.235),(.020,-.222),(.027,-.200),(.018,-.178)],br,14,sx=1.2); s.lathe([(.020,.63),(.031,.665),(.033,.76),(.031,.845),(.022,.885),(.016,.94),(0,.965)],st,16,sx=1.15,sz=.80)
    s.flat([(.020,.845),(.085,.872),(.150,.925),(.215,.935),(.232,.860),(.236,.770),(.222,.680),(.190,.600),(.150,.555),(.140,.615),(.105,.665),(.020,.690)],.0135,steel('9aa4ae','f0f5f9',0,None,True,False),None,inset=.70)
    s.flat([(.030,.825),(.105,.845),(.150,.800),(.135,.745),(.095,.715),(.030,.705)],.0175,st,br,.0032,inset=.80)
    for k,(yy,l) in enumerate(((.835,.115),(.770,.145),(.705,.105))): t=np.linspace(0,1,14); s.tube(np.stack([-(.022+l*t),yy+.018*np.sin(t*np.pi)-.055*t**2,0*t],1),.0145*(1-t)**.6+.0008,st if k==1 else br,9,flat=.7)
    for g in (1,-1): s.stud([.0,.765,g*.022],[0,0,g],s.A(1),br,.020,.5,14)
    for i in range(3): s.leaf([-.018,.625-.004*i,.004*(i-1)],[-.25+.2*i,-1,.12*(i-1)],[0,0,1],.13-.02*i,.014,B.feather('d8d2c6','4a423c'),9)
def war5(s):
    """Örümcek Dişi: iç içe iki kavisli kara diş."""
    dk,vi=m('1b1722',.26,.8,'scroll',False,None,.05,'8a5ad0'),m('6d48a8',.28,.7,None,False); cr=crystal('9a3cff','f3e2ff')
    for w0,x0,b,top,z in ((.030,.000,.190,1.10,0),(.017,.048,.150,.80,0)):
        y=np.linspace(.15,top,40);k=(y-.15)/(top-.15); tp=np.clip((1-k)/.75,0,1)**.75; cx=x0-.055*np.sin(k*np.pi*.9)+b*k**2.6; w=w0*tp*(1+.10*np.sin(k*np.pi*9)**4*(k<.8))+.0005; s.blade(y,w,.0085*np.maximum(tp,.10),cx,steel('3b3547','d9c4ff',0,'a45cff',False,True,'1a1622'),0,.3,19,True)
    hand(s,wrap('16121c','7d55c0',.018),vi); s.gemc((0,-.150,0),.022,cr,1.35,7); 
    for i in range(6): h=i*np.pi/3; t=np.linspace(0,1,12); s.tube(np.stack([np.cos(h)*(.012+.020*np.sin(t*np.pi)),-.120-.062*t,np.sin(h)*(.012+.020*np.sin(t*np.pi))],1),.0050*(1-t)**.5+.0008,vi,6)
    s.lathe([(0,.112),(.036,.122),(.044,.146),(.034,.172),(0,.186)],dk,18,sz=.60)
    for g in (-1,1):
        for l,u,d_ in ((.115,.080,.05),(.130,.020,.03),(.110,-.050,-.02),(.075,-.095,-.05)): t=np.linspace(0,1,16); s.tube(np.stack([g*(.030+l*np.sin(t*np.pi*.62)),.148+u*np.sin(t*np.pi*.5)-.085*t**2.2,0*t],1),.0095*(1-t)**.55+.0010,dk if l>.12 else vi,8)
        for zz in (.026,-.026): s.gemc((g*.013,.160,zz),.0075,cr,1.1,6); s.gemc((g*.024,.147,zz*.9),.0050,cr,1.1,6)
def war6(s):
    """Güneş Yatağanı: geniş, içe kavisli altın kakmalı ağız."""
    gd,iv,tq,gm=m('d8a244',.24,.7,None,False),m('e4d8ba',.35,.6,'scroll',False,None,.045,'b9862e'),m('17808a',.28,.7,'scroll',False,None,.04,'f0c868'),crystal('22d0d0'); y=np.linspace(.15,1.08,46);k=(y-.15)/.93; tp=np.clip((1-k)/.22,0,1)**.62; w=(.026+.044*np.exp(-((k-.72)/.24)**2))*tp+.0005; cx=.050*np.sin(k*np.pi*1.0)-.010+.13*np.clip(k-.62,0,1)**1.5; cx=cx-.045*np.sin(k*np.pi*2)*(1-k)
    s.blade(y,w,.0072*np.maximum(tp,.12),cx,steel('b9b8b2','fff8e6',0,'e8b850',True,True),0,.3,21,True); s.tube(np.stack([cx-w*.93,y,0*y],1)[1:-4],.0042,gd,7)
    grip(s,m('e4d8ba',.45,.6,None,False),-.10,.112,.0170); [s.lathe([(.0172,v-.006),(.0225,v),(.0172,v+.006)],gd,16,sx=1.15) for v in (-.10,-.047,.006,.059,.112)]
    t=np.linspace(0,1,18); s.tube(np.stack([-.004+.052*np.sin(t*1.9)*t,-.100-.070*t+.020*t**2,0*t],1),.0185*(1-.35*t),gd,12); s.gemc((.050,-.160,0),.017,gm,1.0,8)
    s.lathe([(0,.108),(.034,.118),(.042,.140),(.030,.166),(0,.178)],tq,18,sz=.60)
    for g in (-1,1): t=np.linspace(0,1,18); s.tube(np.stack([g*(.020+.100*np.sin(t*1.75)),.140-g*.060*t**1.6+.012*np.sin(t*np.pi),0*t],1),.0125*(1-.35*t),gd,9,flat=.8); s.stud([g*.122,.140-g*.058,0],[g,0,0],s.A(1),tq,.015,.9,12)
    for g in (1,-1): s.stud([0,.142,g*.024],[0,0,g],s.A(1),gm,.015,.7,12); s.tube(arc((0,.142),.018,0,2*np.pi,24)[:-1]+np.array([0,0,g*.0245]),.0034,gd,6,True)
    for i in range(5): v=.62+.075*i; j=np.argmin(np.abs(y-v)); 
def war7(s):
    """Buz Kristali: kırık buz gibi köşeli, saydam ağız."""
    ic,sv,cr=crystal('7cc8f2','ffffff'),m('dbe7ef',.20,.6,None,False),crystal('2f9cff','eaffff');orn=m('7ea6c4',.24,.7,'scroll',False,None,.045,'f4fbff')
    s.flat([(-.034,.15),(-.052,.32),(-.030,.37),(-.060,.55),(-.036,.62),(-.052,.82),(-.020,.98),(.012,1.19),(.030,.99),(.058,.86),(.034,.70),(.062,.56),(.034,.44),(.050,.28),(.030,.15)],.0145,ic,None,inset=.42)
    s.blade(np.linspace(.15,1.02,20),.013*np.clip((1.02-np.linspace(.15,1.02,20))/.2,0,1)**.6+.0004,.0195*np.clip((1.02-np.linspace(.15,1.02,20))/.3,.05,1),0*np.linspace(0,1,20),steel('c8dbe8','ffffff',0,'6fd0ff',False,True,'5a86a8'),0,.3,9)
    hand(s,wrap('1c3350','cfe2ee',.018),sv); s.gemc((0,-.158,0),.024,cr,1.8,6); [s.spike([np.cos(h)*.012,-.128,np.sin(h)*.012],[np.cos(h)*.8,-1,np.sin(h)*.8],s.A(1),sv,.0065,.045,6) for h in np.arange(5)*2*np.pi/5]
    s.lathe([(0,.110),(.034,.120),(.040,.142),(.030,.166),(0,.178)],orn,6,sz=.62)
    for g in (-1,1):
        for a_,l,r in ((8,.155,.019),(40,.115,.015),(-28,.095,.0135)): h=a_*np.pi/180; s.spike([g*.018,.142,0],[g*np.cos(h),np.sin(h),0],s.A(1),ic if a_!=40 else sv,r,l,6,rows=5,flat=.7)
        s.gemc((0,.144,g*.026),.015,cr,1.3,6)
def war8(s):
    """Kan Ayıran: kancalı, dev kasap ağzı."""
    bk,rd=m('26272c',.32,1.,None,False),m('6a1016',.26,.9,'scroll',False,'160406',.05); cr=crystal('ff2020','ffd0c0')
    s.flat([(-.050,.17),(-.056,.40),(-.090,.44),(-.058,.50),(-.062,.76),(-.100,.81),(-.060,.87),(-.050,1.10),(-.066,1.24),(.030,1.17),(.084,1.06),(.092,.80),(.080,.55),(.066,.36),(.082,.29),(.050,.25),(.040,.17)],.0125,steel('50525a','e4e6ea',0,None,True,False,None),None,inset=.74)
    s.flat([(-.030,.18),(-.034,.60),(-.032,1.02),(.010,1.00),(.036,.86),(.034,.55),(.020,.18)],.0168,rd,bk,.0036,inset=.82)
    for v in (.32,.50,.68,.86): 
        for g in (1,-1): s.stud([.0,v,g*.0165],[0,0,g],s.A(1),bk if v!=.68 else cr,.012,.8,8)
    hand(s,wrap('1a1214','7a1a1e',.017),bk,-.150,.118,.0180); s.lathe([(0,-.225),(.018,-.212),(.030,-.190),(.026,-.165),(.018,-.150)],bk,8); s.gemc((0,-.190,.022),.010,cr,1.2,8); s.gemc((0,-.190,-.022),.010,cr,1.2,8); s.spike([0,-.215,0],[0,-1,0],s.A(1),bk,.013,.055,6)
    s.lathe([(0,.110),(.044,.122),(.052,.146),(.040,.176),(0,.190)],rd,8,sz=.55)
    for g in (-1,1): t=np.linspace(0,1,16); s.tube(np.stack([g*(.030+.130*t),.146+.020*np.sin(t*np.pi)-.075*t**2,0*t],1),.0185*(1-t)**.5+.001,bk,8,flat=.75); s.spike([g*.075,.155,0],[g*.35,1,0],s.A(1),bk,.012,.075,6); s.spike([g*.105,.138,0],[g*.3,-1,0],s.A(1),bk,.009,.045,6)
def war9(s):
    """İmparator Kılıcı: ortası açık çift ağız, güneş siperlik."""
    gd,orn,bk=m('ecbb52',.20,.6,None,False),m('d39a30',.21,.8,'scroll',False,'6a3f0c',.045),m('17161b',.28,.9,'scroll',False,None,.045,'f0c060'); cr=crystal('ff3a22','fff0b8'); y=np.linspace(.17,1.24,60);k=(y-.17)/1.07; tp=np.clip((1-k)/.26,0,1)**.7
    for g in (-1,1): op=.020*np.sin(np.pi*np.clip((k-.06)/.56,0,1))**.7; w=(.024+.009*np.sin(np.pi*k)**2)*tp+.0004; s.blade(y,w,.0092*np.maximum(tp,.10),g*(op+w*.86),steel('e9d9ae','fffbe8',0,'ff9a3a',False,False),0,.3,13)
    s.tube(np.array([[0,v,0] for v in np.linspace(.18,.80,12)]),.0055,gd,8)
    for v,r in ((.30,.012),(.43,.015),(.56,.015),(.68,.012)): s.gemc((0,v,0),r,cr,1.9,8)
    s.flat([(-.030,.80),(0,.755),(.030,.80),(.020,.93),(0,1.06),(-.020,.93)],.0125,orn,gd,.0028,inset=.7)
    hand(s,wrap('5e0f16','ecc060',.017),gd,-.135,.118,.0175); s.lathe([(0,-.225),(.016,-.215),(.032,-.190),(.027,-.165),(.018,-.140)],orn,18); s.gemc((0,-.232,0),.014,cr,1.5,8)
    for i in range(8): h=i*np.pi/4; s.spike([np.cos(h)*.026,-.186,np.sin(h)*.026],[np.cos(h),-.7,np.sin(h)],s.A(1),gd,.007,.034,6)
    s.lathe([(0,.104),(.046,.120),(.060,.150),(.046,.182),(.020,.206),(0,.214)],bk,22,sz=.46)
    for g in (-1,1):
        fe=B.feather('d09a34','fff0bc',met=.8)
        for i in range(6): u=i/5; h=(58-92*u)*np.pi/180; s.leaf([g*.030,.150,0],[g*np.cos(h),np.sin(h),0],[0,0,1],.190*(1-.30*u),.0165,fe,10,cup=-.18); s.leaf([g*.030,.150,-.001],[g*np.cos(h),np.sin(h),0],[0,0,-1],.190*(1-.30*u),.0165,fe,10,cup=-.18)
        s.stud([0,.152,g*.0275],[0,0,g],s.A(1),cr,.022,.8,16); s.tube(arc((0,.152),.027,0,2*np.pi,28)[:-1]+np.array([0,0,g*.028]),.0045,gd,6,True)
        for i in range(12): h=i*np.pi/6; s.spike([np.cos(h)*.029,.152+np.sin(h)*.029,g*.027],[np.cos(h),np.sin(h),g*.15],s.A(1),gd,.0048,.020,5)
# ---- kara büyücü
def mag4(s):
    """Ak Kurt Asası: budaklı dal, geyik boynuzu, asılı muskalar."""
    wd,bn=B.leather('5a4431',False,.75),m('d9ccae',.55,.5,None,False); cr=crystal('7fdcf5','ffffff');le=B.leather('3a281c'); v=np.linspace(-.78,.72,46); L=np.stack([.010*np.sin(v*7),v,.008*np.sin(v*9+1)],1); s.tube(L,.0150+.0028*np.sin(v*37)*np.sin(v*11)+.006*np.clip((v-.55)/.17,0,1),wd,12); s.lathe([(0,-.80),(.017,-.785),(.020,-.75),(.015,-.71)],bn,12)
    for q in (-.10,.12,.50): s.lathe([(.0165,q-.030),(.0195,q-.015),(.0195,q+.015),(.0165,q+.030)],le,12,(.010*np.sin(q*7),0,.008*np.sin(q*9+1)))
    for g in (-1,1):
        t=np.linspace(0,1,22);M_=np.stack([g*(.012+.135*np.sin(t*2.0)),.70+.30*t,0*t+.012*np.sin(t*3)],1); s.tube(M_,.0135*(1-t)**.6+.0010,bn,9)
        for q,l,a_ in ((.25,.095,35),(.48,.105,60),(.70,.075,95)): i=int(q*21);h=a_*np.pi/180; u=np.linspace(0,1,10); s.tube(M_[i]+np.stack([g*np.cos(h)*l*u+g*.01*u**2,np.sin(h)*l*u,0*u],1),.0090*(1-u)**.6+.0008,bn,8)
    s.gemc((0,.835,0),.036,cr,1.9,6); [s.tube(np.array([[np.cos(h)*.012,.72,np.sin(h)*.012],[np.cos(h)*.036,.775,np.sin(h)*.036],[np.cos(h)*.030,.835,np.sin(h)*.030],[np.cos(h)*.012,.880,np.sin(h)*.012]]),[.007,.0055,.004,.001],wd,6) for h in np.arange(4)*np.pi/2+.4]
    fe=B.feather('e8e4da','3d3835')
    for i,(x,l) in enumerate(((-.030,.15),(-.012,.19),(.014,.17),(.034,.13))): s.leaf([x,.640,.012*(i%2)],[x*3,-1,.1*(i%2)],[0,0,1],l,.016,fe,9)
    for x in (-.05,.05): s.tube(np.linspace([x*.3,.66,0],[x,.56,.01],5),.002,le,5); s.spike([x,.565,.01],[0,-1,0],s.A(1),bn,.009,.055,bend=[x*.2,0,0])
def mag5(s):
    """Ağ Asası: örümcek bacaklarının tuttuğu ağ çemberi."""
    dk,vi,cr=m('1d1826',.28,.8,'scroll',False,None,.045,'8d62d8'),m('8f7cc0',.26,.7,None,False),crystal('a43cff','f8e8ff'); shaft(s,dk,vi,rings=(-.45,-.18,.18,.48)); c=(0,.90); s.lathe([(.013,.66),(.030,.70),(.024,.745),(0,.76)],dk,8)
    s.tube(arc(c,.140,0,2*np.pi,57)[:-1],.0085,dk,8,True)
    for r in (.050,.080,.112): 
        n=16; a=np.linspace(0,2*np.pi,n*3+1)[:-1]; q=r*(1-.10*np.abs(np.sin(a*4))); s.tube(np.stack([np.cos(a)*q,c[1]+np.sin(a)*q,0*a],1),.0017,vi,5,True)
    for i in range(8): h=i*np.pi/4; d=np.array([np.cos(h),np.sin(h),0]); s.tube(np.linspace(np.array([*c,0])+d*.02,np.array([*c,0])+d*.138,4),.0020,vi,5)
    for i in range(8): h=(i+.5)*np.pi/4; d=np.array([np.cos(h),np.sin(h),0]); o=np.array([-d[1],d[0],0])*(1 if np.cos(h)>0 else -1); t=np.linspace(0,1,14)[:,None]; P=np.array([*c,0])+d*(.138+.135*np.sin(t*np.pi*.62))-o*(-.0*t)+np.array([0,-1.,0])*(.085*t**2.2)+np.array([0,0,1.])*(.0*t); s.tube(P,.0105*(1-t[:,0])**.6+.0008,dk if i%2 else vi,8)
    s.lathe([(0,.838),(.030,.852),(.042,.885),(.036,.930),(.018,.955),(0,.96)],cr,14); s.lathe([(0,.950),(.018,.955),(.021,.972),(0,.990)],dk,12)
    for g in (1,-1): [s.stud([x,.972,g*.018],[0,0,g],s.A(1),cr,.0050,.9,6) for x in (-.008,.008)]
def mag6(s):
    """Çöl Yıldızı Asası: altın kadran içinde sekiz köşeli yıldız."""
    gd,wh,tq,cr=m('dca844',.22,.7,None,False),m('e8dec4',.38,.6,'ridge',False,'a8823c',.05),m('178590',.28,.7,None,False),crystal('28dada','f4ffff'); shaft(s,wh,gd,r=.0142,rings=(-.60,-.36,-.12,.12,.36,.58)); c=(0,.915)
    s.lathe([(.014,.62),(.026,.65),(.040,.72),(.030,.755),(0,.77)],tq,8); 
    for g in (-1,1): t=np.linspace(0,1,20); a=-np.pi/2+g*t*np.pi*.80; s.tube(np.stack([np.cos(a)*.155,c[1]+np.sin(a)*.155,0*a],1),.0135*(1-t)**.45+.0012,gd,10,flat=.8)
    s.tube(arc(c,.112,0,2*np.pi,45)[:-1],.0052,gd,7,True)
    for i in range(8): h=i*np.pi/4+np.pi/2; d=np.array([np.cos(h),np.sin(h),0]); l=.104 if i%2==0 else .072; s.spike(np.array([*c,0])+d*.012,d,s.A(1),gd if i%2==0 else tq,.022,l,4,rows=5,flat=.75)
    s.gemc((*c,0),.030,cr,1.0,8); s.gemc((0,1.100,0),.017,cr,1.6,8); s.lathe([(.004,1.06),(.010,1.075),(.004,1.082)],gd,8)
    cl=B.cloth('17727a','brocade','e2bd6c',.05,band=.02)
    for g in (-1,1): t=np.linspace(0,1,14)[:,None];q=np.linspace(-1,1,5)[None]; P=np.stack([g*(.020+.030*t+.018*np.sin(t*5))+q*.014,.640-.26*t+0*q,.010*np.sin(t*7+g)+0*q],-1); s.plate(P,s.A(70),cl,gd,.0020,out=np.tile([0,0,1.],(14,5,1)),edges='lrb')
def mag7(s):
    """Fırtına Asası: şimşek biçimli üç çatal."""
    sv,nv,cr=m('d3e0ec',.20,.6,None,False),m('284a78',.26,.8,'scroll',False,None,.05,'cfe6fa'),crystal('58d8ff','ffffff'); shaft(s,nv,sv,rings=(-.50,-.14,.14,.52)); s.lathe([(.014,.62),(.034,.66),(.040,.70),(.022,.74),(0,.75)],nv,6)
    z=lambda pts,w:s.flat(pts,.0105,steel('b6c8d8','ffffff',0,None,False),None,inset=.5)
    s.flat([(-.014,.86),(.016,.93),(-.004,.945),(.026,1.03),(.006,1.045),(.014,1.20),(-.016,1.04),(.002,1.022),(-.026,.95),(-.006,.935),(-.030,.87)],.0125,steel('b6c8d8','ffffff',0,None,False),None,inset=.5)
    for g in (-1,1):
        t=np.linspace(0,1,14); s.tube(np.stack([g*(.012+.118*np.sin(t*1.6)),.715+.105*t**1.3,0*t],1),.0150*(1-.45*t),sv,9,flat=.8)
        P=np.array([(.112,.80),(.150,.86),(.128,.885),(.166,.95),(.140,.97),(.150,1.10),(.110,.985),(.134,.962),(.098,.895),(.120,.872),(.090,.825)]); P[:,0]*=g; s.flat(P if g>0 else P[::-1],.0115,steel('b6c8d8','ffffff',0,None,False),None,inset=.5)
        s.spike([g*.085,.750,0],[g*.8,-.9,0],s.A(1),sv,.011,.070,6)
    s.gemc((0,.800,0),.043,cr,1.15,8); [s.tube(np.stack([np.cos(a:=np.linspace(0,2*np.pi,33)[:-1])*.056,.800+np.sin(a)*.056*np.sin(q),np.sin(a)*.056*np.cos(q)],1),.0034,sv,6,True) for q in (.35,-.75)]
def mag8(s):
    """Kan Ayı Asası: orak biçimli tek büyük hilal, kuzgun tüyleri."""
    dk,ir,rd,cr=m('1f181b',.30,.9,'scroll',False,None,.05,'b23a30'),m('8d7d74',.32,.9,None,False),steel('6d1a20','ffb8a8',0,None,True),crystal('ff2430','ffe0d8'); shaft(s,dk,ir,r=.0140,rings=(-.56,-.20,.20,.44)); s.lathe([(.014,.60),(.030,.64),(.026,.70),(.038,.74),(.024,.79),(0,.81)],dk,10)
    t=np.linspace(0,1,48);a=np.pi*1.18-t*np.pi*1.28; o=np.stack([.020+np.cos(a)*.205,.895+np.sin(a)*.205],1);i_=np.stack([.050+np.cos(a)*.165,.868+np.sin(a)*.172],1);f=np.sin(np.pi*np.clip(t*.97+.015,0,1))[:,None]**.45;i_=o+(i_-o)*f; s.slab((i_,o),.0105,rd); s.tube(np.concatenate([(i_*.96+o*.04)[4:-5],np.zeros((39,1))],1),.0062,ir,7)
    s.tube(np.array([[0,.78,0],[-.030,.84,0],[-.085,.875,0],[-.150,.890,0]]),[.016,.015,.013,.010],dk,9); s.gemc((.012,.880,0),.034,cr,1.35,9)
    for k in range(5): h=(k*36-162)*np.pi/180; s.tube(np.array([[0,.79,0],[.012+np.cos(h)*.045,.880+np.sin(h)*.062,.020*(-1)**k],[.012+np.cos(h)*.030,.915+np.sin(h)*.030,.026*(-1)**k]]),[.006,.005,.001],ir,6)
    fe=B.feather('0d0b0e','451820')
    for k in range(9): u=(k-4)/4; s.leaf([u*.018,.675,.008*(k%2)],[u*.75,-1,.16*(-1)**k],[0,0,1],.20-.05*abs(u),.020,fe,9)
    L=np.array([[.215,.80,0],[.205,.72,0],[.150,.66,0],[.080,.645,0],[.016,.66,0]]); u=np.linspace(0,4,22);Q=np.stack([np.interp(u,range(5),L[:,j]) for j in range(3)],1); [s.tube(arc((0,0),.0085,0,2*np.pi,11)[:-1][:,[0,1,2] if n%2 else [2,1,0]]+q,.0022,ir,5,True) for n,q in enumerate(Q)]
def mag9(s):
    """Güneş Kâhini Asası: iç içe dönen altın halkalar, güneş çekirdeği, kanatlar."""
    gd,orn,wh,cr=m('ecbc54',.19,.6,None,False),m('d9a038',.20,.7,'scroll',False,'6a430f',.045),m('efe8d6',.28,.5,'scroll',False,None,.05,'dca540'),crystal('ff7a1a','fff6c8'); shaft(s,wh,gd,r=.0148,rings=(-.62,-.40,-.14,.14,.40,.56)); c=(0,.935); s.lathe([(.015,.58),(.036,.61),(.028,.65),(.050,.695),(.036,.735),(0,.75)],orn,20)
    s.tube(arc(c,.165,0,2*np.pi,65)[:-1],.0110,orn,10,True,flat=1.5); s.tube(arc(c,.128,0,2*np.pi,57)[:-1],.0048,gd,7,True)
    for q in (.6,-.6): a=np.linspace(0,2*np.pi,49)[:-1]; s.tube(np.stack([np.cos(a)*.100*np.cos(q),c[1]+np.sin(a)*.100,np.cos(a)*.100*np.sin(q)],1),.0060,gd,7,True)
    s.gemc((*c,0),.050,cr,1.12,12)
    for i in range(16): h=i*np.pi/8+np.pi/2; d=np.array([np.cos(h),np.sin(h),0]); (np.sin(h)>-.93) and s.spike(np.array([*c,0])+d*.172,d,s.A(1),gd,.0120,.088 if i%2==0 else .046,6,flat=.5)
    for i in range(6): h=i*np.pi/3+np.pi/6; s.stud([np.cos(h)*.165,c[1]+np.sin(h)*.165,.013],[0,0,1],s.A(1),cr,.0105,.8,10); s.stud([np.cos(h)*.165,c[1]+np.sin(h)*.165,-.013],[0,0,-1],s.A(1),cr,.0105,.8,10)
    fe=B.feather('dca440','fff6da',met=.6)
    for g in (-1,1):
        for z in (1,-1): [s.leaf([g*.022,.705-.010*k,z*.004],[g*np.cos((40-30*k)*np.pi/180),np.sin((40-30*k)*np.pi/180),0],[0,0,z],.185-.030*k,.021,fe,10,cup=-.2) for k in range(4)]
# ---- ay ışığı
H_=lambda i,n,o=0:(i+o)*2*np.pi/n
def spi4(s):
    """Kiraz Çanı: açan beş yapraklı çiçek."""
    pk,gd,g=m('f0b6c6',.30,.5,'scroll',True,None,.05,'fff4f4'),m('dcb478',.24,.6,None,False),crystal('ff7aa6','fff4f8'); bellbase(s,pk,gd,g,wrap('8f4660','f0d0b8'),0,[(.018,.15),(.024,.19),(.030,.225),(.056,.240),(.070,.270),(.074,.320),(.070,.365),(.060,.385),(.050,.33),(.030,.28),(0,.26)],((.058,.243),(.0745,.318)),(.095,.126)); cl=B.cloth('f3a9bf','wave','fff2f5',.05,.7)
    for i in range(5): petal(s,H_(i,5),.300,.205,.060,.085,.068,cl,gd,.9,14); petal(s,H_(i,5,.5),.330,.180,.048,.050,.052,cl,gd,.7,12)
    for i in range(9): h=H_(i,9); t=np.linspace(0,1,8); L=np.stack([np.cos(h)*(.012+.034*t),.34+.150*t,np.sin(h)*(.012+.034*t)],1); s.tube(L,.0022,gd,5); s.stud(L[-1],[0,1,0],s.A(1),gd,.0065,.9,6)
    for q in (-1,1): t=np.linspace(0,1,14)[:,None];w=np.linspace(-1,1,5)[None];P=np.stack([q*(.018+.035*t+.02*np.sin(t*5))+0*w,-.13-.17*t+0*w,w*.011+.02*np.sin(t*6)],-1); s.plate(P,s.A(70),cl,gd,.0018,out=np.tile([1.,0,0],(14,5,1)),edges='lrb')
def spi5(s):
    """Gece Feneri: kafesli fener, dört kelebek kanadı."""
    nv,sv,g=m('24244a',.28,.7,'scroll',True,None,.05,'b8bff0'),m('bcc2e2',.22,.6,None,False),crystal('8c9cff','ffffff')
    def wing(c):
        n=B.noise(c.h,c.w,c.ppm*.02,c.rng);v=c.v/c.H;b=B.mixc(B.flat(c.h,c.w,C('241f4c')),C('8465cc'),sst(.1,.9,v));e=np.hypot(c.x*9,(v-.62)*1.);
        for a,z,k in ((.30,.27,'eadcae'),(.22,.19,'15122c'),(.14,.11,'8fb0ff')): b=mixc(b,C(k),sst(a,z,e))
        ve=sst(.004,.001,np.abs(((np.arctan2(c.x,c.v+.02)*7)%1)-.5)*(c.v+.02)*.2);b=mixc(b,C('ded6fa'),ve*.7); return b*(.8+.35*n)[...,None],.5-.2*ve+0*n,.2+.4*ve,ve*1.2
    s.lathe([(0,-.147),(.021,-.126),(.021,-.10),(.016,-.085),(.0165,.0),(.017,.119),(.026,.140),(.040,.175),(.072,.200),(.080,.215),(.070,.226),(0,.230)],nv,8); s.gemc((0,-.152,0),.020,g,1.5,8); [s.lathe([(.017,q-.009),(.028,q),(.017,q+.009)],sv,14) for q in (.095,.126)]
    s.lathe([(0,.245),(.036,.262),(.050,.310),(.050,.370),(.036,.415),(0,.430)],g,10); s.lathe([(.070,.440),(.084,.452),(.074,.472),(.045,.492),(.020,.512),(0,.532)],nv,8)
    for i in range(8): h=H_(i,8);r=.068+.012*0; t=np.linspace(0,1,10); R_=.066+.016*np.sin(t*np.pi); s.tube(np.stack([np.cos(h)*R_,.215+.235*t,np.sin(h)*R_],1),.0042,sv,6)
    for y,r in ((.330,.083),): s.tube(ring_(r,y),.0036,sv,6,True)
    for i in range(4):
        h=H_(i,4);d=np.array([np.cos(h),0,np.sin(h)])
        for up,l,w,y0 in ((.95,.185,.062,.335),(-.35,.115,.044,.290)):
            dd=unit(d+np.array([0,up,0]));o=np.cross(dd,np.cross([0,1.,0],dd));x=np.cross(dd,unit(o));t=np.linspace(0,1,11)[:,None];q=np.linspace(-1,1,9)[None];wd=w*(np.sin(np.pi*np.clip(t*.80+.06,0,1))**.62); P=d*.080+np.array([0,y0,0])+dd*(t*l*(1-.12*q*q))[...,None]+x*(q*wd)[...,None]+unit(o)*(.012*np.sin(t*np.pi))[...,None]; P[...,1]=np.minimum(P[...,1],.535); s.plate(P,s.A(99),wing,sv,.0028,out=np.broadcast_to(unit(o),P.shape),edges='blr')
def fan(s,rib,edge,fe,n,l,w,spread,g,y0=.17,rows=1,f2=None,l2=0):
    """Tüy yelpaze; iki yüzü de tüylü."""
    s.lathe([(0,-.150),(.020,-.128),(.021,-.10),(.016,-.085),(.0165,.0),(.018,.115),(.028,.140),(.034,.170),(.022,.196),(0,.205)],rib,16,sz=.8); s.gemc((0,-.156,0),.019,g,1.4,8); [s.lathe([(.017,q-.009),(.027,q),(.017,q+.009)],edge,14) for q in (-.06,.02,.10)]
    for i in range(n):
        u=(i-(n-1)/2)/((n-1)/2);h=u*spread*np.pi/180;d=np.array([np.sin(h),np.cos(h),0]);z=.0022*(i%2)
        s.tube(np.linspace([0,y0,0],np.array([0,y0,0])+d*l*.62,6),np.linspace(.0042,.0018,6),rib,5)
        for q in (1,-1): s.leaf(np.array([0,y0,q*(.002+z)])+d*.040,d,[0,0,q],(l-.040)*(1-.10*u*u),w,fe,12,curl=.0,cup=.10); f2 is not None and s.leaf(np.array([0,y0,q*(.0065+z)])+d*.030,d,[0,0,q],l2*(1-.10*u*u),w*.80,f2,9,cup=.12)
def spi6(s):
    """Turna Yelpazesi: siyah uçlu beyaz tüyler."""
    bk,gd,g=m('1d1e22',.28,.7,'scroll',False,None,.045,'d9b566'),m('dab25e',.22,.6,None,False),crystal('e8202a','ffe4dc'); fan(s,bk,gd,B.feather('efece4','111115'),13,.350,.030,82,g,.175,1,B.feather('ffffff','e6e2d8'),.200)
    for q in (1,-1): s.stud([0,.185,q*.020],[0,0,q],s.A(1),bk,.034,.35,20); s.tube(arc((0,.185),.034,0,2*np.pi,30)[:-1]+np.array([0,0,q*.021]),.0040,gd,6,True); s.stud([0,.185,q*.030],[0,0,q],s.A(1),g,.014,.8,12)
    rd=B.cloth('a5121f','scroll','f0c776',.05,.75,band=.016)
    for q in (-1,1): t=np.linspace(0,1,16)[:,None];w=np.linspace(-1,1,5)[None];P=np.stack([q*(.014+.05*t)+.018*np.sin(t*5+q)+0*w,-.135-.20*t+0*w,w*.012+0*t],-1); s.plate(P,s.A(80),rd,gd,.0018,out=np.tile([1.,0,0],(16,5,1)),edges='lrb')
def spi7(s):
    """Buz Nilüferi: saydam yapraklar, ortada kristal kule."""
    ic,sv,g,cr=m('b8dcf0',.18,.5,'scroll',True,'5a94ba',.05,'ffffff'),m('e6f0f6',.18,.5,None,False),crystal('3aa8ff','f4ffff'),crystal('a4e0ff','ffffff'); s.lathe([(0,-.147),(.021,-.126),(.021,-.10),(.016,-.085),(.0165,.0),(.018,.119),(.030,.150),(.050,.185),(.058,.215),(.040,.235),(0,.240)],ic,6); s.gemc((0,-.158,0),.022,g,1.9,6); [s.lathe([(.017,q-.009),(.028,q),(.017,q+.009)],sv,6) for q in (.095,.126)]
    for i in range(6): petal(s,H_(i,6),.200,.150,.050,.120,.052,ic,sv,.55,12); petal(s,H_(i,6,.5),.215,.200,.044,.080,.046,ic,sv,.5,12); petal(s,H_(i,6),.225,.235,.034,.040,.036,ic,sv,.3,12)
    s.gemc((0,.385,0),.034,g,4.2,6)
    for i in range(6): h=H_(i,6,.5); s.spike([np.cos(h)*.026,.25,np.sin(h)*.026],[np.cos(h)*.22,1,np.sin(h)*.22],s.A(1),cr,.013,.17 if i%2 else .125,6,rows=5)
    for i in range(6): h=H_(i,6); s.gemc((np.cos(h)*.165,.330,np.sin(h)*.165),.011,g,2.0,6)
def spi8(s):
    """Yılan Çanı: zümrüt çana dolanmış iki yılan."""
    dk,gd,g=m('0f4a33',.26,.7,'scroll',True,None,.05,'d8b45a'),m('dab050',.22,.6,None,False),crystal('35ffa0','f0fff6'); bellbase(s,dk,gd,g,wrap('0d3527','d2a94e'),0,[(.018,.15),(.024,.19),(.040,.205),(.062,.225),(.072,.265),(.068,.32),(.078,.385),(.104,.430),(.122,.455),(.114,.466),(.086,.430),(.058,.36),(0,.28)],((.043,.207),(.0735,.265),(.0705,.322),(.1205,.458)),(.095,.126)); sc=B.scales('1a8a56','e2f5a8',.011,.2)
    for q in (0,1): t=np.linspace(0,1,80);h=q*np.pi+t*2*np.pi*1.55; r=np.interp(t,[0,.25,.5,.75,.9,1],[.030,.076,.088,.092,.128,.158]);y=np.interp(t,[0,.25,.5,.75,.9,1],[.130,.225,.290,.355,.420,.455]); s.snake(np.stack([np.cos(h)*r,y,np.sin(h)*r],1),.0120,sc,crystal('ff3a22'))
    for i in range(12): h=H_(i,12); s.spike([np.cos(h)*.118,.458,np.sin(h)*.118],[np.cos(h)*.5,1,np.sin(h)*.5],s.A(1),gd,.006,.040 if i%2 else .026,6)
    s.gemc((0,.440,0),.030,g,1.7,8)
def spi9(s):
    """Anka Yelpazesi: alev tüyler, altın güneş göbeği."""
    rd,gd,g=m('a81e1c',.24,.7,'scroll',False,None,.045,'ffd46e'),m('eebb50',.19,.6,None,False),crystal('ffb428','fffbe0'); fan(s,rd,gd,B.feather('ffc850','c01c12',met=.25),15,.365,.029,95,g,.168,1,B.feather('c8231a','ffd870',met=.3),.225)
    f3=B.feather('eaa436','fff4c0',met=.6)
    for q in (1,-1):
        for i in range(11): u=(i-5)/5;h=u*100*np.pi/180; s.leaf([0,.168,q*(.013+.001*(i%2))],[np.sin(h),np.cos(h),0],[0,0,q],.125,.018,f3,8,cup=.1)
        for i in range(8): u=(i-3.5)/3.5;h=u*88*np.pi/180;d=np.array([np.sin(h),np.cos(h),0]); s.stud(np.array([0,.168,q*.0085])+d*.300,[0,0,q],s.A(1),g,.0125,.5,12); s.tube(arc((d[0]*.300,.168+d[1]*.300),.0165,0,2*np.pi,18)[:-1]+np.array([0,0,q*.008]),.0024,gd,5,True)
        s.stud([0,.178,q*.022],[0,0,q],s.A(1),rd,.040,.35,22); s.tube(arc((0,.178),.040,0,2*np.pi,34)[:-1]+np.array([0,0,q*.023]),.0048,gd,6,True); s.stud([0,.178,q*.034],[0,0,q],s.A(1),g,.020,.8,14)
        for i in range(12): h=H_(i,12); s.spike([np.cos(h)*.024,.178+np.sin(h)*.024,q*.033],[np.cos(h),np.sin(h),q*.2],s.A(1),gd,.0045,.017,5)
if __name__=='__main__':
    for c in ('war','mag','spi'):
        for t in range(4,10):
            k=c+str(t)
            if sys.argv[2:] and k not in sys.argv[2:]: continue
            try:
                s=W2(); globals()[k](s)
                P=np.concatenate([p['P'] for p in s.parts])
                for p in s.parts: p['A']=None
                print(k,P.min(0).round(2),P.max(0).round(2),write(f'{O}/{c}_weapon_t{t}.glb',s.parts,B.bake(s.parts,1024 if c!='spi' else 1536,t,.05),f'KDSilah_{c}_{t}',q=(84,80,80)),flush=True)
            except Exception as e:
                import traceback; print(k,'HATA',traceback.format_exc()[-400:],flush=True)
