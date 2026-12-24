"""Sv. 55-70 silahları (kademe 10-13). python3 silah3.py ÇIKTI [war13 ...]"""
from silah2 import *
TP=lambda k,a=.26,p=.7:np.clip((1-k)/a,0,1)**p
def ejder(s,L,r,pul,gz,boy,kan=None):
    """Kabartma ejder: pullu gövde, boynuz, bıyık ve pençe."""
    s.snake(L,r,pul,gz); L=np.asarray(L,float);c=L[-1];d=unit(L[-1]-L[-4]); y=np.array([-d[1],d[0],0.])
    for g in (-1,1): t=np.linspace(0,1,9)[:,None]; s.tube(c+d*r*(1.0-3.4*t)+y*g*r*(.6+1.5*t+.8*t**2),r*.30*(1-t[:,0])**.6+.0004,boy,6); s.tube(c+d*r*(3.2-1.6*t)+y*g*r*(.4+2.0*np.sin(t*2)),r*.10*(1-t[:,0])+.0003,boy,5)
    for i in range(6,len(L)-6,5): e=unit(L[i+1]-L[i-1]); s.spike(L[i]+np.array([0,0,np.sign(L[i][2] or 1)*r*.7]),np.array([0,0,np.sign(L[i][2] or 1)])*.8-e,s.A(1),boy,r*.34,r*1.5,5)
def kabza(s,w,ed,tas,y0=-.120,y1=.116,r=.0172): hand(s,w,ed,y0,y1,r); s.lathe([(0,y0-.075),(.017,y0-.066),(.029,y0-.045),(.026,y0-.024),(.017,y0-.004)],ed,14,sx=1.1); s.gemc((0,y0-.082,0),.015,tas,1.5,8)
# ---- savaşçı
def war10(s):
    """Buz Dişi: dev bir dişten yontulmuş, ağzı buzlanmış eğri kılıç."""
    bn,ic,sv=m('d9d2c0',.42,.35,'ridge',False,'7d8a92',.05),crystal('6fc4f4','ffffff'),m('c9d6de',.22,.7,'scroll',False,None,.04,'5c86a4'); cr=crystal('38b4ff','f0fdff'); y=np.linspace(.15,1.16,52);k=(y-.15)/1.01; cx=-.075*np.sin(k*np.pi*.95)+.120*k**2.4; w=(.046+.012*np.sin(np.pi*k))*TP(k,.55,.8)+.0004
    s.blade(y,w,.0125*np.maximum(TP(k,.5),.08),cx,bn,0,.3,17,True); s.blade(y[2:-1],(w*.40)[2:-1],(.0085*np.maximum(TP(k,.5),.06))[2:-1],(cx+w*.86)[2:-1],ic,0,.3,11)
    for i,q in enumerate(np.linspace(.12,.72,6)): j=int(q*51); s.spike([cx[j]-w[j]*.86,y[j],0],[-.85,.55,0],s.A(1),ic,.013-.001*i,.062-.006*i,6,rows=5,flat=.6)
    for q in (.10,.26,.42): j=int(q*51); [s.gemc((cx[j]-.006,y[j],g*.0125),.009-.004*q,cr,1.9,6) for g in (1,-1)]
    kabza(s,B.leather('2a3b4c',False,.8),sv,cr); s.lathe([(0,.108),(.036,.120),(.046,.145),(.034,.172),(0,.186)],sv,18,sz=.6)
    fu=B.feather('eef3f6','9fb2c0')
    for i in range(14): h=i*2*np.pi/14; s.leaf([np.cos(h)*.026,.128,np.sin(h)*.017],[np.cos(h)*.8,-.9,np.sin(h)*.6],[np.cos(h),.3,np.sin(h)],.052+.012*(i%3),.010,fu,7)
    for g in (-1,1):
        t=np.linspace(0,1,16); s.tube(np.stack([g*(.024+.100*np.sin(t*1.7)),.146+.012*np.sin(t*np.pi)+g*.045*t**1.6,0*t],1),.0135*(1-t)**.5+.0010,bn,9); s.gemc((0,.146,g*.028),.0145,cr,1.2,8)
def war11(s):
    """Fırtına Kılıcı: şimşek yarıklı çift ağız, rüzgâr kanadı siperlik."""
    nv,sv,cr=m('1d3350',.24,.85,'scroll',False,None,.045,'a9d8f4'),m('d5e2ec',.18,.6,None,False),crystal('4fd8ff','ffffff'); y=np.linspace(.16,1.20,56);k=(y-.16)/1.04; w=(.050-.010*np.sin(np.pi*k)+.016*np.exp(-((k-.80)/.10)**2))*TP(k,.20,.8)+.0004
    s.blade(y,w,.0092*np.maximum(TP(k,.25),.08),0*y,steel('b4c8da','ffffff',.24,'62dcff',False,True,'20385a'),0,.3,21)
    zg=np.array([(0,.20),(.010,.30),(-.010,.37),(.012,.48),(-.011,.56),(.010,.68),(-.008,.76),(.006,.88),(0,.98)]); u=np.linspace(0,8,60); Z=np.stack([np.interp(u,range(9),zg[:,0]),np.interp(u,range(9),zg[:,1])],1)
    for g in (1,-1): s.tube(np.c_[Z,np.full(60,g*.0098)],.0030*(1-np.linspace(0,1,60)*.6),cr,6)
    for g in (-1,1):
        for v,l in ((.34,.052),(.52,.044),(.70,.036)): s.flat([(g*.040,v),(g*(.044+l),v+.060),(g*.042,v+.052)][::g],.0055,sv,None,inset=.5)
    kabza(s,wrap('101d30','8fd0ee',.017),sv,cr); s.lathe([(0,.108),(.040,.122),(.050,.150),(.036,.180),(0,.194)],nv,20,sz=.52)
    fe=B.feather('5c84a8','f2fbff',met=.75)
    for g in (-1,1):
        for i in range(5): h=(38-30*i)*np.pi/180; [s.leaf([g*.028,.150,z*.002],[g*np.cos(h),np.sin(h),0],[0,0,z],.170-.018*i,.015,fe,10,cup=-.2) for z in (1,-1)]
        s.stud([0,.152,g*.026],[0,0,g],s.A(1),cr,.019,.9,14); s.tube(arc((0,.152),.024,0,2*np.pi,26)[:-1]+np.array([0,0,g*.0265]),.0040,sv,6,True)
def war12(s):
    """Ejderha Kesen: sırtı dişli geniş ağız, ejder kafatası siperlik."""
    st,bn,rd=m('6b7078',.30,.95,'scroll',False,None,.05,'c8a35a'),m('cbbd9d',.46,.35,None,False),crystal('ff5a1e','ffe9b0'); gd=m('c79a48',.24,.75,None,False); y=np.linspace(.17,1.17,54);k=(y-.17); w=(.062+.022*np.sin(np.pi*np.clip(k*1.05,0,1))**1.5)*TP(k,.22,.75)+.0004; cx=.014*np.sin(k*5)
    s.blade(y,w,.0112*np.maximum(TP(k,.22),.10),cx,steel('a4abb3','ffffff',.28,'ff8a3a',True,True,'35383e'),0,.3,21,True)
    for i,q in enumerate(np.linspace(.10,.80,8)): j=int(q*53); s.flat([(cx[j]-w[j]*.90,y[j]-.022),(cx[j]-w[j]-.036+.012*q,y[j]+.034),(cx[j]-w[j]*.88,y[j]+.022)],.0075,st,None,inset=.55)
    kabza(s,wrap('3a1712','c79a48',.017),gd,rd,-.128,.118,.0178); s.lathe([(0,.108),(.030,.118),(.036,.140),(.026,.160),(0,.170)],gd,16,sz=.7)
    for g in (1,-1):   # kafatası: iki yüzde
        s.lathe([(0,-.050),(.018,-.044),(.030,-.018),(.034,.012),(.026,.040),(0,.050)],bn,16,(0,.158,g*.016),sx=1.05,sz=.42)
        for x in (-1,1): s.stud([x*.0135,.168,g*.0285],[0,.1,g],s.A(1),rd,.0070,.8,10); s.spike([x*.008,.118,g*.022],[x*.1,-1,g*.2],s.A(1),bn,.0050,.026,6); s.spike([x*.018,.124,g*.018],[x*.3,-1,g*.1],s.A(1),bn,.0055,.032,6)
    for g in (-1,1):
        for l,u,q in ((.150,.070,.0150),(.105,-.030,.0120),(.075,.105,.0095)): t=np.linspace(0,1,18); s.tube(np.stack([g*(.024+l*np.sin(t*1.75)),.172+u*t+.030*np.sin(t*np.pi),0*t],1),q*(1-t)**.55+.0010,bn,9)
def war13(s):
    """KIYAMET KILICI: kara dövme gövde, gümüş ejderler, kızıl damar."""
    bk,sv,rd=m('17171b',.30,.95,'scroll',False,None,.05,'8f969e'),m('cfd6dc',.20,.75,None,False),crystal('ff1e18','ffd8b0'); pul=B.scales('b8c0c8','ffffff',.008,.75); y=np.linspace(.18,1.30,64);k=(y-.18)/1.12; w=(.058+.012*np.sin(np.pi*k)-.012*np.exp(-((k-.10)/.05)**2)+.014*np.exp(-((k-.84)/.07)**2))*TP(k,.17,.8)+.0004
    s.blade(y,w,.0108*np.maximum(TP(k,.22),.08),0*y,steel('5b5f69','eef3f8',.40,'ff3020',False,False,'1b1b21'),0,.3,23)
    # ortadaki kızıl çatlak ve yan damarlar
    rs=np.random.default_rng(13);u=np.linspace(0,1,46);x=.0065*np.sin(u*23)+.0045*np.sin(u*51+1)
    for g in (1,-1):
        s.tube(np.stack([x,.20+.98*u,np.full(46,g*.0106)*np.maximum(TP(u,.2),.2)],1),.0040*(1-.6*u),rd,6)
        for i in range(5,42,5): d=1 if i%2 else -1; t=np.linspace(0,1,7); s.tube(np.stack([x[i]+d*t*.036*(1-u[i]*.4),.20+.98*u[i]+.050*t+.006*np.sin(t*9),g*(.0104-.0040*t)],1),.0021*(1-t)+.0004,rd,5)
        t=np.linspace(0,1,64); L=np.stack([.026*np.sin(t*np.pi*2*1.6)*(1-.35*t),.23+.60*t,g*(.0140+.005*np.cos(t*np.pi*2*1.6))],1); ejder(s,L,.0118,pul,rd,sv)
    for g in (-1,1):
        for v,l in ((.27,.050),(.345,.036)): s.flat([(g*.044,v),(g*(.046+l),v+.052),(g*(.050+l*.45),v+.018),(g*.046,v+.046)][::g],.0075,bk,sv,.0018,inset=.55)
    kabza(s,wrap('1a0b0c','a81c1c',.016),sv,rd,-.140,.120,.0182); [s.spike([np.cos(h)*.022,-.190,np.sin(h)*.022],[np.cos(h)*.7,-1,np.sin(h)*.7],s.A(1),sv,.0062,.044,6,bend=[-np.cos(h)*.012,0,-np.sin(h)*.012]) for h in np.arange(5)*2*np.pi/5]
    s.lathe([(0,.104),(.044,.118),(.058,.146),(.050,.176),(.026,.204),(0,.214)],bk,22,sz=.50)
    for g in (-1,1):
        t=np.linspace(0,1,40); ejder(s,np.stack([g*(.030+.128*np.sin(t*1.75)),.150-.030*np.sin(t*np.pi*1.2)+.060*t**2,.004*np.sin(t*9)],1),.0125,pul,rd,sv)
        t=np.linspace(0,1,16); s.tube(np.stack([g*(.026+.085*np.sin(t*1.8)),.128-.050*t,0*t],1),.0100*(1-t)**.55+.0010,bk,8)
        s.stud([0,.154,g*.0285],[0,0,g],s.A(1),rd,.023,.95,18); s.tube(arc((0,.154),.028,0,2*np.pi,30)[:-1]+np.array([0,0,g*.029]),.0045,sv,7,True); [s.spike([np.cos(h)*.030,.154+np.sin(h)*.030,g*.027],[np.cos(h),np.sin(h),g*.2],s.A(1),sv,.0052,.022,5) for h in np.arange(8)*np.pi/4]
# ---- kara büyücü
def yuzuk(s,c,r,q,p,paint,w=.0050,n=57): a=np.linspace(0,2*np.pi,n)[:-1]; s.tube(np.stack([np.cos(a)*r*np.cos(q),c+np.sin(a)*r*np.cos(p),np.cos(a)*r*np.sin(q)+np.sin(a)*r*np.sin(p)],1),w,paint,7,True)
def mag10(s):
    """Buzul Ruh Asası: buz sarkıtlarından çiçek açmış uç, içinde ruh taşı."""
    ic,sv,wd,cr=crystal('7cc9f5','ffffff'),m('c4d4e0',.20,.7,'scroll',False,None,.045,'55809e'),B.leather('39485a',False,.7),crystal('24a4ff','f6ffff'); shaft(s,wd,sv,r=.0142,rings=(-.58,-.30,-.12,.14,.44)); s.lathe([(.014,.58),(.030,.62),(.026,.67),(.044,.715),(.030,.75),(0,.765)],sv,12)
    for i in range(6): h=i*np.pi/3; t=np.linspace(0,1,14); s.tube(np.stack([np.cos(h)*(.018+.092*np.sin(t*2.3)),.735+.250*t,np.sin(h)*(.018+.092*np.sin(t*2.3))],1),.0125*(1-t)**.55+.0010,sv if i%2 else ic,7)
    s.gemc((0,.880,0),.046,cr,1.75,6)
    for i in range(9): h=i*2*np.pi/9+.2; s.spike([np.cos(h)*.026,.745,np.sin(h)*.026],[np.cos(h)*1.1,.35+.5*(i%3),np.sin(h)*1.1],s.A(1),ic,.0125,.085+.03*(i%3),6,rows=5)
    for i in range(7): h=i*2*np.pi/7; s.spike([np.cos(h)*.030,.700,np.sin(h)*.030],[np.cos(h)*.35,-1,np.sin(h)*.35],s.A(1),ic,.0080,.060+.025*(i%2),6)
    s.spike([0,-.76,0],[0,-1,0],s.A(1),ic,.016,.110,6,rows=5)
def mag11(s):
    """Fırtına Hâkimi Asası: girdap halkası içinde yakalanmış şimşek."""
    nv,sv,cr=m('223c60',.24,.85,'scroll',False,None,.045,'b6e2fa'),m('dbe7f0',.18,.6,None,False),crystal('58dcff','ffffff'); shaft(s,nv,sv,r=.0145,rings=(-.62,-.36,-.12,.12,.36,.54)); c=.925; s.lathe([(.015,.58),(.034,.62),(.028,.66),(.046,.70),(.030,.74),(0,.755)],nv,16)
    for i in range(3): t=np.linspace(0,1,46);h=i*2*np.pi/3+t*np.pi*2.1; r=.020+.128*np.sin(t*np.pi*.80); s.tube(np.stack([np.cos(h)*r,.735+.330*t,np.sin(h)*r],1),.0115*(1-t)**.55+.0012,sv if i else nv,8)
    st=steel('a8c4dc','ffffff',0,None,False); s.flat([(-.018,.80),(.020,.895),(-.006,.905),(.030,1.00),(.004,1.008),(.016,1.16),(-.028,1.00),(-.004,.985),(-.038,.895),(-.012,.878)],.0135,cr,None,inset=.5)
    yuzuk(s,c,.158,.35,.25,sv,.0052); yuzuk(s,c,.150,-.9,.1,nv,.0045); [s.gemc((np.cos(h)*.158*np.cos(.35),c+np.sin(h)*.153,np.cos(h)*.054+np.sin(h)*.039),.0125,cr,1.5,6) for h in np.arange(4)*np.pi/2+.4]
    for g in (-1,1): [s.leaf([g*.018,.655,z*.003],[g*np.cos(a),np.sin(a),0],[0,0,z],.115-.02*k,.013,B.feather('4d759c','eefaff',met=.7),9,cup=-.2) for k,a in enumerate((.35,-.15,-.6)) for z in (1,-1)]
def mag12(s):
    """Karanlık Hükümdar Asası: kara taç, mor alev taşı, zincirler."""
    dk,sv,vi=m('1a1620',.28,.92,'scroll',False,None,.05,'8a63c8'),m('a7a3b4',.24,.8,None,False),crystal('8a2cff','f2dcff'); shaft(s,dk,sv,r=.0150,rings=(-.60,-.40,-.16,.16,.40)); s.lathe([(.015,.52),(.032,.56),(.026,.61),(.050,.665),(.064,.72),(.050,.752),(0,.765)],dk,10)
    for i in range(8):
        h=i*np.pi/4; q=1 if i%2==0 else .62; t=np.linspace(0,1,16); d=np.array([np.cos(h),0,np.sin(h)]); s.tube(d*(.054+.055*np.sin(t*2.5))[:,None]+np.array([0,1.,0])*(.725+.310*q*t)[:,None],.0140*(1-t)**.6+.0010,dk if i%2==0 else sv,7)
        i%2==0 and s.gemc(tuple(d*.110+np.array([0,.800,0])),.0110,vi,1.6,6)
    s.gemc((0,.895,0),.050,vi,1.5,8); yuzuk(s,.895,.086,0,1.35,sv,.0040,41)
    for g in (-1,1): 
        a=np.linspace(0,1,12); Q=np.stack([g*(.060+.012*np.sin(a*np.pi)),.700-.170*a,0*a+.004],1); [s.tube(arc((0,0),.0085,0,2*np.pi,11)[:-1][:,[0,1,2] if n%2 else [2,1,0]]+q,.0021,sv,5,True) for n,q in enumerate(Q)]; s.gemc((g*.060,.505,.004),.013,vi,2.0,6)
    s.spike([0,-.76,0],[0,-1,0],s.A(1),sv,.014,.120,6,rows=5)
def mag13(s):
    """SONSUZ GECE ASASI: havada süzülen mistik kristal, gümüş pençeler, dönen halka."""
    bk,sv,vi=m('131018',.27,.95,'scroll',False,None,.05,'9d6ae0'),m('d2d2de',.18,.75,None,False),crystal('7a18ff','ffffff'); pu=m('3a1d5c',.24,.9,'scroll',False,None,.045,'c79bff'); shaft(s,bk,sv,r=.0152,rings=(-.64,-.44,-.18,.18,.44)); c=.960
    t=np.linspace(0,1,90); [s.tube(np.stack([np.cos(t*np.pi*8+q)*.0180,.18+.36*t,np.sin(t*np.pi*8+q)*.0180],1),.0028,sv,5) for q in (0,np.pi)]
    s.lathe([(.015,.54),(.038,.58),(.030,.625),(.056,.68),(.074,.735),(.058,.765),(.020,.775),(0,.775)],pu,14)
    for i in range(5):   # pençe
        h=i*2*np.pi/5+.3;d=np.array([np.cos(h),0,np.sin(h)]);t=np.linspace(0,1,24); R_=.060+.100*np.sin(t*np.pi*.80); s.tube(d*R_[:,None]+np.array([0,1.,0])*(.735+.330*t)[:,None],.0165*(1-t)**.65+.0009,sv if i%2==0 else bk,9); s.stud(d*.136+np.array([0,.85,0]),d,s.A(1),vi,.0095,.9,8)
        s.spike(d*.150+np.array([0,.88,0]),d+np.array([0,-.4,0]),s.A(1),sv,.0070,.040,6)
    s.gemc((0,c,0),.052,vi,2.0,6); [s.gemc((np.cos(h)*.066,c+.05*np.sin(h*2+1),np.sin(h)*.066),.0110,vi,2.2,5) for h in np.arange(6)*np.pi/3]
    a=np.linspace(0,2*np.pi,65); 
    for r,q,z in ((.205,.30,.0065),(.180,-.42,.0048)): yuzuk(s,c-.010,r,0,np.pi/2-q,sv if z>.006 else pu,z,65)
    for i in range(10): h=i*np.pi/5; p=np.array([np.cos(h)*.205,c-.010+np.sin(h)*.205*np.sin(.30),np.sin(h)*.205*np.cos(.30)]); s.gemc(tuple(p),.0105 if i%2 else .0070,vi if i%2 else sv,1.8,6)
    cl=B.cloth('1b0f2b','scroll','a47ae6',.05,band=.02)
    for g in (-1,1): t=np.linspace(0,1,16)[:,None];q=np.linspace(-1,1,5)[None]; P=np.stack([g*(.024+.050*t+.014*np.sin(t*5))+q*.016*(1-.3*t),.600-.34*t+0*q,.014*np.sin(t*7+g)+0*q],-1); s.plate(P,s.A(80),cl,sv,.0020,out=np.tile([0,0,1.],(16,5,1)),edges='lrb')
    s.lathe([(0,-.86),(.012,-.84),(.024,-.80),(.020,-.77),(.014,-.745)],pu,10); s.gemc((0,-.87,0),.018,vi,2.0,6)
# ---- ay ışığı: savaş çanları
def can(s,body,ring,gem,sap,prof,rib=0,sap_r=.0172,alt=True):
    """Uzun saplı, ağır gövdeli savaş çanı."""
    s.lathe([(0,-.205),(.018,-.192),(.026,-.170),(.020,-.150),(.0170,-.135),(sap_r,.0),(sap_r+.001,.128),(.027,.145),(.019,.165)],sap,16); s.gemc((0,-.212,0),.018,gem,1.6,8)
    for y in (-.130,-.045,.055,.135): s.lathe([(.0175,y-.010),(.028,y-.005),(.030,y),(.028,y+.005),(.0175,y+.010)],ring,16)
    s.lathe(prof,body,48,twist=(lambda a,y:.05*np.cos(a*rib)*(y>.24)) if rib else None)
C1=[(.018,.155),(.032,.178),(.054,.196),(.078,.222),(.088,.262),(.084,.310),(.090,.368),(.112,.420),(.140,.462),(.150,.486),(.140,.496),(.116,.470),(.074,.380),(0,.300)]
def spi10(s):
    """Buz Çiçeği Çanı: buz taç yapraklı kalın çan."""
    ic,sv,g,cr=m('9cc8e0',.20,.6,'scroll',True,'447a9c',.05,'ffffff'),m('e4eef4',.18,.6,None,False),crystal('2aa0ff','f4ffff'),crystal('9adcff','ffffff'); can(s,ic,sv,g,wrap('24394c','cfe6f2',.017),C1,6); [s.tube(ring_(r,y),.0055,sv,6,True) for r,y in ((.090,.262),(.093,.368),(.149,.484))]
    for i in range(8): petal(s,H_(i,8),.300,.190,.100,.080,.046,ic,sv,.5,12); petal(s,H_(i,8,.5),.345,.170,.112,.095,.034,cr,sv,.6,11)
    for i in range(8): h=H_(i,8,.5); s.spike([np.cos(h)*.146,.480,np.sin(h)*.146],[np.cos(h)*.6,1,np.sin(h)*.6],s.A(1),cr,.0110,.075 if i%2 else .050,6,rows=5)
    s.gemc((0,.450,0),.036,g,2.2,6); [s.spike([np.cos(h)*.024,-.180,np.sin(h)*.024],[np.cos(h),-.9,np.sin(h)],s.A(1),cr,.007,.040,6) for h in np.arange(6)*np.pi/3]
def hilal(s,c,r,h,paint,edge,th=.0095,k=.34,z=None):
    """Çanın yanında duran hilal: h yatay yön."""
    t=np.linspace(0,1,34);a=np.pi*(.5+.80)-t*np.pi*1.60; o=np.stack([np.cos(a)*r,np.sin(a)*r],1);i_=np.stack([np.cos(a)*r*.80+r*k,np.sin(a)*r*.86],1); f=np.sin(np.pi*np.clip(t*.97+.015,0,1))[:,None]**.5; i_=o+(i_-o)*f; d=np.array([np.cos(h),0,np.sin(h)])
    b=np.cross(d,[0,1.,0])
    for g in (1,-1):
        q=np.linspace(0,1,7)[None,:,None];Q=i_[:,None]*(1-q)+o[:,None]*q; e=th*np.sqrt(np.clip(1-(2*q[...,0]-1)**4,0,1)); P=np.asarray(c)+d*(-Q[...,:1])+np.array([0,1.,0])*Q[...,1:2]+b*(g*e)[...,None]; s.grid(P,np.stack([Q[...,0]+r,Q[...,1]+r],-1),s.A(P.shape[0]*7),paint,out=np.broadcast_to(b*g,P.shape))
    s.tube(np.asarray(c)+d*(-o[:,:1])+np.array([0,1.,0])*o[:,1:2],.0040,edge,6)
def spi11(s):
    """Göksel Ay Çanı: çifte hilalin kucakladığı gök mavisi çan."""
    nv,sv,gd,g=m('27406a',.22,.75,'scroll',True,None,.05,'d9e8f8'),m('dfe8f0',.17,.65,None,False),m('d8b462',.22,.65,None,False),crystal('62d8ff','ffffff'); can(s,nv,gd,g,wrap('16233c','c8d8ea',.017),C1); [s.tube(ring_(r,y),.0060,gd,6,True) for r,y in ((.090,.262),(.093,.368),(.150,.486))]
    for h in (0,np.pi): hilal(s,(np.cos(h)*.155,.350,np.sin(h)*.155),.120,h,sv,gd); s.tube(np.stack([np.cos(h)*np.linspace(.085,.250,6),np.full(6,.350),0*np.linspace(0,1,6)],1),.0080,gd,7)
    for i in range(12): h=H_(i,12); s.stud([np.cos(h)*.088,.292,np.sin(h)*.088],[np.cos(h),0,np.sin(h)],s.A(1),g if i%3==0 else sv,.0095 if i%3==0 else .0055,.8,10)
    for i in range(16): h=H_(i,16); s.spike([np.cos(h)*.148,.488,np.sin(h)*.148],[np.cos(h)*.45,1,np.sin(h)*.45],s.A(1),gd,.0060,.044 if i%2 else .026,6)
    s.gemc((0,.455,0),.034,g,2.0,8)
def spi12(s):
    """Ruh İmparatoriçesi Çanı: taç dilimli, yakut ve fildişi."""
    iv,gd,g,rd=m('ece2d0',.26,.45,'scroll',True,None,.05,'c89a48'),m('dcae54',.20,.65,None,False),crystal('ff3a78','fff0f4'),m('7a1f38',.24,.8,'scroll',False,None,.045,'f0c878'); can(s,iv,gd,g,wrap('4a1424','e0b66a',.017),C1,8); [s.tube(ring_(r,y),.0062,gd,7,True) for r,y in ((.092,.262),(.095,.368),(.151,.486))]
    for i in range(8):
        h=H_(i,8);d=np.array([np.cos(h),0,np.sin(h)]); petal(s,h,.215,.180,.092,.052,.034,rd,gd,.7,12); s.stud(d*.140+np.array([0,.440,0]),d,s.A(1),g,.0115,.9,10)
        t=np.linspace(0,1,12); s.tube(d*(.146+.050*np.sin(t*1.9))[:,None]+np.array([0,1.,0])*(.480+.095*t)[:,None],.0085*(1-t)**.55+.0009,gd,7)
    fe=B.feather('f4ead8','c8425e')
    for i in range(10): h=H_(i,10); s.leaf([np.cos(h)*.040,.190,np.sin(h)*.040],[np.cos(h),-.25,np.sin(h)],[0,1,0],.105,.017,fe,9)
    s.gemc((0,.458,0),.036,g,2.0,8)
    sl=B.cloth('7c1c36','scroll','f0c878',.05,.8,band=.016)
    for q in (-1,1): t=np.linspace(0,1,14)[:,None];w=np.linspace(-1,1,5)[None];P=np.stack([q*(.012+.05*t)+.014*np.sin(t*5+q)+0*w,-.185-.17*t+0*w,w*.012+0*t],-1); s.plate(P,s.A(70),sl,gd,.0018,out=np.tile([1.,0,0],(14,5,1)),edges='lrb')
def spi13(s):
    """ECLİPS, AY TUTULMASI ÇANI: kararan ay diski, dört hilal, turkuaz çekirdek."""
    sv,gd,bk,tq=m('dfe5ea',.16,.75,'scroll',True,None,.055,'8a6a2c'),m('b98a34',.20,.8,None,False),m('16161c',.24,.92,'scroll',False,None,.05,'d9b45c'),crystal('16e6d8','f2fffd'); P_=[(r*1.12,.155+(y-.155)*1.12) for r,y in C1]; can(s,sv,gd,tq,wrap('14161c','c8a04a',.016),P_,0,.0178); [s.tube(ring_(r*1.12,.155+(y-.155)*1.12),.0070,gd,7,True) for r,y in ((.091,.262),(.094,.368),(.151,.486))]
    s.lathe([(.1015,.300),(.1045,.312),(.1015,.350),(.104,.362)],bk,48)
    for i in range(4):
        h=H_(i,4,.5 if False else 0);d=np.array([np.cos(h),0,np.sin(h)]); hilal(s,d*.172+np.array([0,.372,0]),.150 if i%2==0 else .098,h,bk if i%2==0 else sv,gd,.0110); s.tube(np.linspace(d*.095,d*(.172+(.10 if i%2==0 else .060)),6)+np.array([0,.372,0]),.0085,gd,7); s.gemc(tuple(d*(.205 if i%2==0 else .185)+np.array([0,.372,0])),.0170 if i%2==0 else .0120,tq,1.4,8)
    for i in range(8): h=H_(i,8,.5);d=np.array([np.cos(h),0,np.sin(h)]); petal(s,h,.405,.150,.118,.075,.030,sv,gd,.8,12); s.stud(d*.108+np.array([0,.331,0]),d,s.A(1),tq,.0095,.9,10)
    for i in range(24): h=H_(i,24); s.spike([np.cos(h)*.166,.528,np.sin(h)*.166],[np.cos(h)*.55,1,np.sin(h)*.55],s.A(1),gd,.0055,[.060,.026,.038,.026][i%4],6)
    s.gemc((0,.500,0),.046,tq,1.9,10); [s.gemc((np.cos(h)*.075,.515,np.sin(h)*.075),.012,tq,2.0,6) for h in np.arange(6)*np.pi/3]
    for g in (-1,1): t=np.linspace(0,1,18); s.tube(np.stack([g*(.022+.052*np.sin(t*2.6)),-.160-.075*t,0*t],1),.0080*(1-t)**.5+.0010,gd,7)
if __name__=='__main__':
    for c in ('war','mag','spi'):
        for t in range(10,14):
            k=c+str(t)
            if sys.argv[2:] and k not in sys.argv[2:]: continue
            try:
                s=W2(); globals()[k](s); P=np.concatenate([p['P'] for p in s.parts])
                for p in s.parts: p['A']=None
                print(k,P.min(0).round(2),P.max(0).round(2),write(f'{O}/{c}_weapon_t{t}.glb',s.parts,B.bake(s.parts,1536,t,.05),f'KDSilah_{c}_{t}',q=(86,82,82)),flush=True)
            except Exception: import traceback; print(k,'HATA',traceback.format_exc()[-500:],flush=True)
