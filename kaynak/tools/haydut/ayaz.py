"""Ayaz Dağları'nın iki ayaklıları: kuzey yağmacıları, yetiler, buz golemi, donmuş ordu ve Buz Kralı. Özgün tasarım."""
from hyd3 import *
import hyd2
from scipy.spatial import ConvexHull
def post_(ad,a,b): return boya(ad,a,b,12,(.82,.97),0,.9,200,0,kirm=.35)
def kurk_govde(s,mt,rng,n,l,fn=None,w=.030,ad='govdekurk',kalk=.45):
    """Bütün gövdeyi kaplayan tüy: aşağı akar, eklemlerle birlikte bükülür. fn(c)->0..1 uzunluk çarpanı"""
    k=[];q=[]
    for i,c in enumerate(s.fc):
        u=fn(c) if fn else 1.
        if u>.02: P=s.V[s.F[i]];k.append((i,u));q.append(np.linalg.norm(np.cross(P[1]-P[0],P[2]-P[0]))+1e-9)
    q=np.array(q);L=[]
    for j in rng.choice(len(k),n,p=q/q.sum()):
        i,u=k[j];e=rng.random(len(s.F[i]));e/=e.sum();c=(s.V[s.F[i]]*e[:,None]).sum(0);nn=s.N[s.F[i]].mean(0);d=un(np.array([c[0]*.6,.10,-1.])+rng.normal(0,.22,3));d=un(d-nn*(d@nn)+nn*kalk);ll=l*u*rng.uniform(.65,1.2);t=np.linspace(0,1,4)[:,None];y=c-nn*.004+d*ll*t-up*ll*.22*t**2;L.append((y,un(np.cross(np.gradient(y,axis=0),nn)),w*min(1.2,.5+u*.6)*(1-.35*t[:,0])))
    s.reg(kartlar(ad,L,mt),'oto',0,'kart')
def tas(s,c,R,mt,kemik,but,seed,ax=None,bv=.006,n=26):
    """Yontulmamış taş ya da buz kütlesi: rastgele noktaların dış kabuğu."""
    r=np.random.default_rng(seed);p=r.normal(size=(n,3));p=un(p)*r.uniform(.82,1.08,(n,1))*np.array(R)
    if ax is not None: a=un(ax);x=un(np.cross(a,[0,1,.01]));y=np.cross(a,x);p=p@np.stack([x,y,a])
    h=ConvexHull(p);m=p.mean(0);F=[]
    for f in h.simplices:
        a_,b_,c_=p[f];F.append(tuple(f) if np.cross(b_-a_,c_-a_)@(a_-m)>0 else tuple(f[::-1]))
    o=ekle('tas',p+np.array(c),F,None,mt,False);
    if bv: q=o.modifiers.new('b','BEVEL');q.width=bv;q.segments=2;q.limit_method='ANGLE';q.angle_limit=.25
    return s.reg(o,kemik,but)
def buzdiken(s,mt,p,d,l,r,kemik,but=26,e=5):
    d=un(d);t=np.array([0,.25,.62,.88,1.]);o=s.boru('buz',np.array(p)-d*l*.12+d*l*1.1*t[:,None],r*np.array([.8,1.,.72,.40,.02]),mt,e);
    for f in o.data.polygons: f.use_smooth=False
    return s.reg(o,kemik,but)
def buz_mat(ad='buz',a='4d86b4',b='cfe8f6'): return boya(ad,a,b,6,(.10,.32),0,.35,60,0,'2b5a86',.3,'f2fbff')
def don(s,bz,rng,n=26,l=.07):
    """Omuz, dirsek ve kemerden sarkan buz sarkıtları"""
    for g,S in((-1,'Right'),(1,'Left')):
        a=s.J[S+'Arm'];
        for i in range(n//4): p=a+np.array([g*rng.uniform(-.05,.07),rng.uniform(-.08,.08),.055+rng.uniform(-.01,.03)]);buzdiken(s,bz,p,[g*rng.uniform(.2,.9),rng.uniform(-.4,.6),1.],l*rng.uniform(.7,1.6),.012*rng.uniform(.7,1.3),S+'Shoulder')
    for i in range(n//2): w=rng.uniform(0,6.28);f=s.wc+np.array([np.sin(w)*.17,-np.cos(w)*.13,-.05]);buzdiken(s,bz,f,[0,0,-1],l*rng.uniform(.6,1.3),.007,'Hips',18)
def kuzey_ust(s,de,po,kr,r,m,n=420,l=.085):
    s.kemer(de,-.046,.044,.028,.010,340);s.toka(m['tunc'],.050,o=.044);kurk(s,kr,r,n,l);s.sargi(po,off=.010);s.ayakkabi(de,de,0,430,.012)
def yagmaci():
    s=H(dict(kas=.92,kilo=.55,yas=.40),{**ASY,'eyebrows/eyebrows-angle-down':.9,'chin/chin-width-incr':.7,'nose/nose-scale-horiz-incr':.5,'neck/neck-scale-horiz-incr':.6},kes=.45,c='a8785c',kizar=1.3,kir=.35,kirli=1.,sac='5a3818',gogus_kil=.3)
    r=np.random.default_rng(201);m=malz();po=post_('post','5a4c40','8c7a66');de=der('deri','2a1b12','4c3422');yu=kum('yun','3a4a5a','56697c',kirm=.35);ya=kum('pantolon','2e2a28','48423e',kirm=.4)
    s.salvar(ya,(.013,.052,.082,.062,.040,.020,.013),buyu=.11);kaftan(s,yu,ya,kol=3.6);y=yelek(s,de,.34,.022,1.0,1.5,.03,1400,.009,14,3.);[s.etek(po,.0,l,a0,a1,.024,.10,320,.012,.008,.22) for a0,a1,l in((-34,30,.28),(40,138,.24),(146,214,.30),(222,318,.24))]
    kr=sac_mat('kurkm',('4a3c30','cdbfa8'),90,6);kuzey_ust(s,de,po,kr,r,m);kukuleta(s,po,.026,.84,6.7);s.bileklik(po,de);s.sakal(sac_mat('sakalm',('3a2210','a8713a'),34,8),r,230,(.050,.060,.012),.16,60,1.1,.05,40,.028,.009);yuv_kalkan(s,m,boya('tahta','4a3320','7a5836',7,(.5,.8),0,.8,140,0,'1a0f08',.5,'b08a5a'),'l',.31);pala(s,m,'r',1.1);return s
def baltaci():
    s=H(dict(kas=1.,kilo=.78,yas=.48),{**ASY,'eyebrows/eyebrows-angle-down':1.1,'chin/chin-width-incr':1.,'nose/nose-scale-horiz-incr':.8,'neck/neck-scale-horiz-incr':1.2,'armslegs/l-upperarm-muscle-incr':.9,'armslegs/l-lowerarm-muscle-incr':.8,'torso/torso-scale-horiz-incr':.6},kes=.6,c='a87a60',kizar=1.2,dov=d_kabile,kir=.4,kirli=.8,sac='1f1a18',iz=True,gogus_kil=.9)
    r=np.random.default_rng(202);m=malz();po=post_('post','3a3636','66605e');de=der('deri','1f1510','3e2a1c');ya=kum('pantolon','3a2a20','584234',kirm=.45);kem=boya('kemik','b0a184','d6c9ab',14,(.35,.6),0,.6,120,kirm=.4)
    s.salvar(ya,(.014,.058,.094,.072,.044,.022,.014),buyu=.12);[s.etek(po,-.01,l,a0,a1,.024,.11,360,.014,.009,.25) for a0,a1,l in((-36,36,.42),(44,140,.32),(148,212,.44),(220,316,.32))];kr=sac_mat('kurkm',('17151a','8c8a92'),90,6);kuzey_ust(s,de,po,kr,r,m,620,.110)
    for g in(-1,1): yol_serit(s,'kayis',[[g*.17,0,s.J['Neck'][2]-.05],[g*.02,0,s.J['Spine2'][2]-.03],[-g*.15,0,s.wc[2]+.06]],.026,de,.008 if g>0 else .015,200)
    for x in 'lr': s.halka('kolluk','kol',x,.12,.95,[.013+.007*(k%4==0) for k in range(18)],m['demir'],440,18,.006);s.halka('pazu','pazu',x,.52,.68,.006,de,110,8,.004)
    h=mihfer(s,m['demir2'],de,m['tunc'],0,.0,14)
    for g in(-1,1): b=np.array([g*.072,h['cy'],h['zb']+.05]);boynuz(s,kem,[b,b+[g*.055,-.01,.012],b+[g*.105,-.03,.060],b+[g*.115,-.055,.130]],.022)
    s.sakal(sac_mat('sakalm',('100d0c','4a4040'),34,8),r,260,(.080,.110,.014),.10,70,1.1,.055,60,.040,.010);balta(s,m,'r',.96,True,1.45);return s
def kuzeynisan():
    s=H(dict(kas=.70,kilo=.38,yas=.24),{**ASY,'eyebrows/eyebrows-angle-down':.5,'head/head-oval':.5,'cheek/l-cheek-bones-incr':.6},kes=.35,c='b08870',kizar=1.3,kir=.2,kirli=.3,sac='6a5030',gogus_kil=0)
    r=np.random.default_rng(203);m=malz();be=post_('beyazpost','a8aab0','dfe2e8');gr=kum('gri','59636f','7d8996',kirm=.3);de=der('deri','33241a','5a4230');ya=kum('pantolon','3c4048','565c66',kirm=.35)
    tayt(s,ya,(.009,.028,.042,.032,.022,.013,.010));kaftan(s,gr,ya,kol=3.7);[s.etek(gr,.0,.34,a0,a1,.016,.10,280,.012,.004,.10) for a0,a1 in((10,116),(122,238),(244,350))];kr=sac_mat('kurkm',('8f939c','fafcff'),90,6);kuzey_ust(s,de,be,kr,r,m,420,.080);pelerin(s,be,.98,.26,.06,.028,17);kukuleta(s,be,.026,.86,6.6);s.bez('maske',gr,lambda c:5.75<c[1]<7.02-.10*min(1,abs(c[0])) and c[2]>-.45 and abs(c[0])<1.2,.007,but=520,yum=16,kal=.003)
    for x in 'lr': s.halka('kolluk','kol',x,.30,.96,[.010+.004*(k%2) for k in range(14)],de,300,14,.005)
    s.sakal(sac_mat('sakalm',('3a2a18','8a6a40'),30,8),r,1,(.001,0,0),0,0,.3,.03,34);sadak(s,de,m,boya('tuy','c8ccd4','f0f2f6',20,(.6,.8),0,.3),r);yay(s,m,1.18);return s
YET={**ASY,'head/head-age-incr':1.4,'eyebrows/eyebrows-angle-down':1.5,'eyebrows/eyebrows-trans-forward':1.9,'forehead/forehead-trans-backward':.8,'chin/chin-width-incr':1.4,'chin/chin-prognathism-incr':1.5,'nose/nose-scale-horiz-incr':1.7,'nose/nose-flaring-incr':1.4,'nose/nose-scale-depth-decr':1.1,'cheek/l-cheek-bones-incr':1.2,'mouth/mouth-scale-horiz-incr':1.6,'head/head-square':.6,'neck/neck-scale-horiz-incr':2.,'armslegs/l-upperarm-muscle-incr':1.3,'armslegs/l-lowerarm-muscle-incr':1.3,'armslegs/l-lowerarm-scale-vert-incr':1.6,'armslegs/l-upperarm-scale-vert-incr':1.2,'armslegs/l-hand-scale-incr':1.9,'armslegs/l-foot-scale-incr':1.4,'torso/torso-scale-horiz-incr':1.5,'torso/torso-scale-depth-incr':1.}
def _yuzsuz(c,a=1.):
    # yüz, göğüs ortası, avuç ve ayak tabanı çıplak kalır
    yz=c[1]>6.35 and c[2]>.72 and abs(c[0])<.80 and c[1]<7.85;go=2.6<c[1]<4.6 and c[2]>.95 and abs(c[0])<.95;el=abs(c[0])>4.35
    return 0. if yz else .30*a if go else .28*a if el or c[1]<-7.4 else 1.
def _yeti(seed,kurkr,ten,goz,l,n,kil=.7,**ek):
    s=H(dict(kas=1.,kilo=kil,yas=.5),{**YET,**ek},kes=1.3,c=ten,kizar=-.5,kir=.25,kirli=0,sakal=0,sac=kurkr[0],iz=True,gogus_kil=0);goz_boya(s,*goz);r=np.random.default_rng(seed);mt=sac_mat('kurkm',kurkr,120,6);kurk_govde(s,mt,r,n,l,lambda c:_yuzsuz(c)*(1.25 if 4.2<c[1]<6.3 else .55 if c[1]>6.3 else 1.),(.0175 if n>5000 else .0225));return s,r
def yeti():
    s,r=_yeti(204,('5a6472','f4f7fa'),'8b949d',('d8f4ff','38a8e8','04101a'),.070,3900);m=malz();kem=boya('kemik','a8987a','d8ccb0',14,(.35,.6),0,.6,120,kirm=.4);tr=boya('tirnakm','23262c','464c56',14,(.3,.5),0,.4)
    dis(s,kem,.040,.0085,.024,6.78);dis(s,kem,-.020,.005,.013,6.90);tirnak(s,tr,.080);yele(s,sac_mat('sacm',('4a5564','f2f5f8'),70,3),r,160,.20,.09,.02)
    for g in(-1,1): b=on_nokta(s,g*.062,7.86);boynuz(s,kem,[b+[0,.024,-.010],b+[g*.030,.004,.014],b+[g*.055,-.004,.050],b+[g*.052,-.020,.088]],.017)
    return s
def grumar():
    s,r=_yeti(205,('2a3038','c4ccd4'),'4c545c',('ffe0a0','ff8a20','200800'),.088,7600,.85,**{'chin/chin-prominent-incr':1.4,'torso/torso-muscle-dorsi-incr':1.3});m=malz();kem=boya('kemik','8c8272','c4b89c',14,(.35,.6),0,.6,120,kirm=.5);tr=boya('tirnakm','121418','2e333c',14,(.3,.5),0,.4);de=der('deri','1c120c','3a2618');bz=buz_mat()
    dis(s,kem,.062,.012,.030,6.76);dis(s,kem,.030,.007,.014,6.78);tirnak(s,tr,.110);yele(s,sac_mat('sacm',('2a3038','e0e6ec'),70,3),r,260,.34,.09,.02);s.sakal(sac_mat('sakalm',('2a3038','d4dce4'),34,8),r,200,(.070,.100,.014),.06,20,1.1,.06,30,.03,.01)
    for g in(-1,1): b=on_nokta(s,g*.058,7.86);boynuz(s,kem,[b+[0,.026,-.012],b+[g*.070,.010,.010],b+[g*.150,-.015,.040],b+[g*.185,-.060,.105],b+[g*.160,-.095,.165]],.030,but=320)
    s.salvar(kum('koyu','1c1a1c','343034',kirm=.4),(.012,.040,.050,.020,.010,.008,.008),paca=-2.4,buyu=.05,but=900)
    s.kemer(de,-.060,.050,.070,.014,380);s.toka(kem,.070,o=.100);[s.etek(post_('post','43372c','6e5c4a'),-.02,.40,a0,a1,.070,.12,360,.014,.010,.3) for a0,a1 in((-34,34),(146,214))]
    # sırtına yapışmış buz kütlesi
    for i in range(20): u=r.uniform(-1,1);p,nn=s.bvh.find_nearest(Vector(s.J['Spine2']+np.array([u*.20,.30,r.uniform(-.10,.16)])))[:2];buzdiken(s,bz,p,np.array(nn)+[u*.3,.2,.9],r.uniform(.10,.24)*(1-.4*abs(u)),.026,'Spine2',30)
    for x in 'lr': s.halka('kolbilezik','kol',x,.62,.92,[.05+.008*(k%3==1) for k in range(10)],m['demir2'],360,10,.010)
    return s
def golem():
    s=H(dict(kas=1.,kilo=.9,yas=.4),{**ASY,'neck/neck-scale-horiz-incr':1.8,'armslegs/l-hand-scale-incr':1.9,'armslegs/l-foot-scale-incr':1.2,'torso/torso-scale-horiz-incr':1.3,'head/head-square':1.5},kes=.8,c='29445e',kizar=-1.,kir=.0,kirli=0,sakal=0,kas_kil=0,sac='29445e',gogus_kil=0);goz_boya(s,'bff4ff','eaffff');r=np.random.default_rng(206)
    bz=buz_mat('buz','2f6a9c','8fc4e4');ka=boya('kaya','232a33','434d59',5,(.75,.95),0,.9,60,0,'14181e',.6,'aab8c6');J=s.J;sd=[300]
    def T(c,R,mt,k,b,ax=None): sd[0]+=1;return tas(s,c,R,mt,k,b,sd[0],ax)
    for S,g in(('Left',1),('Right',-1)):
        a,e,h=J[S+'Arm'],J[S+'ForeArm'],J[S+'Hand'];T(a+[g*.03,.0,.045],(.150,.150,.125),ka,S+'Shoulder',240);T(a*.45+e*.55,(.100,.100,.13),bz,S+'Arm',190,e-a);T(e,(.088,.088,.075),ka,S+'ForeArm',130,h-e);T(e*.55+h*.45,(.122,.118,.13),bz,S+'ForeArm',240,h-e);T(e*.12+h*.88,(.128,.118,.085),ka,S+'ForeArm',200,h-e);d=un(h-e);c=s.G[S[0].lower()]['c'];T(c+d*.01,(.105,.100,.105),bz,S+'Hand',220,d)
        for k in range(4): T(c+d*.075+s.G[S[0].lower()]['g']*(-.055+.037*k),(.026,.030,.050),ka,S+'Hand',46,d)
        u,kn,f=J[S+'UpLeg'],J[S+'Leg'],J[S+'Foot'];T(u*.55+kn*.45,(.130,.130,.19),bz,S+'UpLeg',240,kn-u);T(kn+[0,-.02,0],(.100,.105,.085),ka,S+'Leg',150);T(kn*.45+f*.55,(.118,.118,.17),bz,S+'Leg',240,f-kn);T(f+[0,-.05,-.03],(.105,.165,.070),ka,S+'Foot',200)
        for i in range(5): buzdiken(s,bz,a+[g*r.uniform(.0,.10),r.uniform(-.06,.10),.10],[g*r.uniform(.1,.7),r.uniform(-.2,.6),1.],r.uniform(.12,.26),.028,S+'Shoulder',28)
    T(J['Hips']+[0,0,.0],(.200,.155,.130),ka,'Hips',260);T(J['Spine']*.5+J['Spine1']*.5,(.160,.130,.110),bz,'Spine1',200);T(J['Spine2']+[0,-.02,-.02],(.255,.190,.175),ka,'Spine2',420)
    for g in(-1,1): T(J['Spine2']+[g*.115,-.120,.015],(.130,.090,.115),bz,'Spine2',200)
    T(J['Spine2']+[0,.12,.10],(.21,.12,.16),bz,'Spine2',260);hc=J['Head']+np.array([0,-.02,.085]);T(hc+[0,.03,.03],(.105,.105,.100),ka,'Head',240);T(hc+[0,-.065,.062],(.098,.058,.026),ka,'Head',110);T(hc+[0,-.055,-.075],(.080,.070,.040),bz,'Head',120)
    for g in(-1,1): s.reg(s.boru('goz',np.array([hc+[g*.026,-.108,.012],hc+[g*.055,-.098,.020]]),.0120,boya('isik','9ff0ff','eaffff',3,(.2,.3),0,.0),8),'Head',30)
    # göğüs, karın, kalça ve eklemler: aralıkları dolduran irili ufaklı taşlar
    KE=['Hips','Spine','Spine1','Spine2','Neck']+[S+q for S in('Left','Right') for q in('Shoulder','Arm','ForeArm','UpLeg','Leg')];K=[i for i,c in enumerate(s.fc) if -7.2<c[1]<6.3 and abs(c[0])<4.6];A=[];kn=[]
    for i in r.permutation(K):
        c=s.V[s.F[i]].mean(0)
        if any(np.linalg.norm(c-q)<.056 for q in A): continue
        A.append(c);nn=s.N[s.F[i]].mean(0);w=s.W[s.F[i]].mean(0);kb=KEM[int(np.argmax(w))];q=r.uniform(.046,.082);T(c-nn*.012,(q,q*r.uniform(.7,1.1),.036),bz if r.random()<.42 else ka,kb if kb in KE else 'Spine2',34,nn)
        if len(A)>230: break
    for i in range(9): u=r.uniform(-1,1);buzdiken(s,bz,J['Spine2']+[u*.18,.18,.16],[u*.5,.7,1.],r.uniform(.16,.34)*(1-.3*abs(u)),.034,'Spine2',28)
    return s
OLU={**ASY,'head/head-age-incr':1.,'cheek/l-cheek-volume-decr':1.4,'cheek/l-cheek-inner-decr':1.2,'cheek/l-cheek-bones-incr':1.2,'nose/nose-volume-decr':.7,'eyes/l-eye-height2-incr':1.}
def donmus():
    s=H(dict(kas=.72,kilo=.10,yas=.6),OLU,kes=1.2,c='7f9cb4',kizar=-.6,kir=.4,kirli=.1,sakal=.2,sac='aebccb',iz=True,gogus_kil=0);goz_boya(s,'e8fbff','58d0ff');r=np.random.default_rng(207);m=malz();pas=boya('pasli','34404c','5a6a7a',9,(.45,.8),.6,.9,90,0,'1a222c',.5,'bcd4e8','4a3a30');bz=kum('kefen','4a5666','6c7c8e',kirm=.6);ip=kum('bag','2c3a4a','485a6e',kirm=.5,d=50);de=der('deri','20242a','3c444e');bu=buz_mat()
    tayt(s,bz,(.009,.034,.052,.040,.026,.014,.010));[s.etek(bz,.0,l,a0,a1,.012,.09,240,.014,.003,sv) for a0,a1,l,sv in((-30,34,.40,.4),(60,130,.30,.4),(150,216,.46,.35))];govde_zirhi(s,pas,ip,4);omuzlevha(s,pas,ip,'l',4,62,.42);s.kemer(de,-.02,.024,.022,.006,220);s.halka('kolsargi','kol','l',.15,.95,.003,bz,380,20,.003,lambda v,h:.0055*((v*7+h)%1),2,1.);kol_zirh(s,pas,ip,'r');s.sargi(bz,t0=.2,tur=9,off=.003);s.ayakkabi(de,de)
    yele(s,sac_mat('sacm',('8fa4b8','f4faff'),46,3),r,170,.30,-.09,-.02);s.sakal(sac_mat('sakalm',('8fa4b8','f4faff'),24,8),r,120,(.040,.060,.012),.04,16,.6,.05,14,.024,.007);don(s,bu,r,26,.085);balta(s,m,'r',.66,False,1.3);return s
def muhafiz():
    s=H(dict(kas=.96,kilo=.55,yas=.5),OLU,kes=.7,c='86a4bc',kizar=-.6,kir=.1,kirli=0,sakal=0,sac='c8d6e4',gogus_kil=0);goz_boya(s,'e8fbff','40c0ff');r=np.random.default_rng(208);m=malz();ci=boya('mavicelik','33506e','5a80a4',10,(.28,.5),.5,.35,120,0,'141e2a',.45,'c4e2f8');ip=kum('bag','141c28','28364a',kirm=.2,d=50);la=kum('lacivert','16243e','28406a',kirm=.25);gu=boya('gumus','7a8896','c0ccd8',14,(.2,.4),1,.35,160,0,'1c222a',.4,'f0f6fc');de=der('deri','1a1e26','333c48');bu=buz_mat()
    s.salvar(la,(.011,.050,.080,.062,.038,.018,.012),buyu=.10);kaftan(s,la,gu,kol=3.);govde_zirhi(s,ci,ip,5,gu);etek_zirh(s,ci,ip,((-40,40),(46,134),(140,220),(226,314)),5,.36);s.kemer(de,-.014,.018,.024,.006,240);s.toka(gu,.044,o=.044);[omuzlevha(s,ci,ip,x,6,70,.56,.030) for x in 'lr'];kol_zirh(s,ci,ip);baldir_zirh(s,ci,ip);s.ayakkabi(de,de);h=mihfer(s,ci,ip,gu,5);b=np.array([0,h['cy']-h['ry']*.4,h['zb']+.115]);[buzdiken(s,bu,b+[0,.045*k,-.012*k],[0,.25+.25*k,1.],.17-.03*k,.016,'Head',26) for k in range(4)];yuz_maskesi(s,ci,gu,False,.011);don(s,bu,r,22,.07);s.sakal(sac_mat('sakalm',('8fa4b8','f4faff'),24,8),r,1,(.001,0,0),0,0,.3,.03,4);kargi(s,m,'r',boya('mavitel','2a5a90','4c8ac8',14,(.5,.7)));return s
def sovalye():
    s=H(dict(kas=1.,kilo=.60,yas=.5),OLU,kes=.7,c='7f9cb4',kizar=-.6,kir=.1,kirli=0,sakal=0,sac='c8d6e4',gogus_kil=0);goz_boya(s,'e8fbff','40c0ff');r=np.random.default_rng(209);m=malz();ci=boya('karacelik','1a2430','37485a',10,(.30,.52),.6,.35,120,0,'0c1118',.45,'9cc4e4');ip=kum('bag','5a7088','8aa4bc',kirm=.2,d=50);si=kum('siyah','10161f','202b3a',kirm=.2);gu=boya('gumus','7a8896','c0ccd8',14,(.2,.4),1,.35,160,0,'1c222a',.4,'f0f6fc');de=der('deri','14181f','2a323d');bu=buz_mat()
    s.salvar(si,(.011,.050,.080,.062,.038,.018,.012),buyu=.10);kaftan(s,si,gu,kol=3.);govde_zirhi(s,ci,ip,6,gu);etek_zirh(s,ci,ip,((-38,38),(44,136),(142,218),(224,316)),6,.44);s.kemer(de,-.014,.020,.024,.006,240);s.toka(gu,.050,o=.046);[omuzlevha(s,ci,ip,x,7,76,.62,.034) for x in 'lr'];kol_zirh(s,ci,gu);baldir_zirh(s,ci,gu);s.ayakkabi(ci,de);pelerin(s,kum('pelerinm','1c3a62','2f5a90',kirm=.3),1.08,.28,.08,.040,44,760);kurk(s,sac_mat('kurkm',('8f9fb2','fbfdff'),90,6),r,420,.085);h=mihfer(s,ci,ip,gu,4)
    for g in(-1,1): b=np.array([g*.060,h['cy']-.01,h['zb']+.07]);boynuz(s,gu,[b,b+[g*.050,.02,.035],b+[g*.080,.050,.100],b+[g*.070,.090,.180]],.018)
    yuz_maskesi(s,ci,gu,False,.011);don(s,bu,r,18,.08);s.sakal(sac_mat('sakalm',('8fa4b8','f4faff'),24,8),r,1,(.001,0,0),0,0,.3,.03,4);buzkilic(s,m,bu,gu,1.18,1.);return s
def buzkilic(s,m,bu,gu,b=1.3,g=1.,x='r'):
    """Düz ağızlı iri kılıç; gövdesi çelik, sırtında buz kristali yürür."""
    n=34;y=np.linspace(.085,b,n);k=(y-.085)/(b-.085);w=(.040-.012*k)*g;w=np.where(k>.88,w*np.clip(1-((k-.88)/.12)**1.3,0,1),w)+.0004;yerlestir(s,agiz('buzkilic',y,w,(.0085-.003*k)*g,0*k,boya('buzcelik','6a90b0','c4e2f4',12,(.15,.32),.4,.35,120,0,'3a5a78',.4,'f4fcff'),False,.35,17),x,None,460)
    r=np.random.default_rng(5)
    for i in range(11): q=.13+(b-.28)*i/11;yg=1 if i%2 else -1;yerlestir(s,s.boru('kristal',np.array([[yg*.018*g,q,0],[yg*.048*g,q+.035,r.uniform(-.01,.01)],[yg*(.066+.014*r.random())*g,q+.085,0]]),np.array([.016,.012,.001])*g,bu,5),x,None,24)
    yerlestir(s,s.boru('siper',np.array([[-.125*g,.090,0],[-.070*g,.066,0],[0,.060,0],[.070*g,.066,0],[.125*g,.090,0]]),np.array([.005,.013,.018,.013,.005])*g,gu,10,.8),x,None,150);kabza(s,x,-.24,.056,.0165*g,m);yerlestir(s,torna('topuz',[(0,-.285),(.018,-.278),(.026*g,-.262),(.018,-.245),(0,-.238)],gu,14),x,None,60)
def aerkon():
    s=H(dict(kas=1.,kilo=.62,yas=.80),{**OLU,'eyebrows/eyebrows-angle-down':1.4,'chin/chin-prominent-incr':.8,'chin/chin-width-incr':.5,'neck/neck-scale-horiz-incr':.8,'torso/torso-scale-horiz-incr':.6},kes=.8,c='8fb0c8',kizar=-.6,kir=.05,kirli=0,sac='e8f2fa',iz=True,gogus_kil=0);goz_boya(s,'f0ffff','20b8ff','e0ffff');r=np.random.default_rng(210);m=malz();ci=boya('kralcelik','20384e','3f6484',10,(.22,.42),.6,.35,120,0,'0e1620',.4,'c8ecff');gu=boya('gumus','8a98a8','d4e0ea',14,(.18,.36),1,.35,160,0,'1c222a',.4,'ffffff');ip=kum('bag','7a90a8','aac0d4',kirm=.15,d=50);la=kum('kral','142a4c','24487c',kirm=.2);de=der('deri','161b24','2c3644');bu=buz_mat('buz','4a90c4','d8f0fc')
    s.salvar(la,(.011,.050,.080,.062,.038,.018,.012),buyu=.10);kaftan(s,la,gu,kol=3.2);[s.etek(la,.0,.80,a0,a1,.018,.16,420,.012,.004,.10) for a0,a1 in((-24,24),(150,210))];govde_zirhi(s,ci,ip,7,gu);etek_zirh(s,ci,ip,((30,88),(94,148),(212,266),(272,330)),7,.52);s.kemer(gu,-.020,.026,.026,.008,280);s.toka(gu,.066,o=.052);[omuzlevha(s,ci,ip,x,7,80,.66,.038) for x in 'lr'];kol_zirh(s,ci,gu);baldir_zirh(s,ci,gu);s.ayakkabi(ci,de);pelerin(s,la,1.26,.34,.05,.050,45,900);kurk(s,sac_mat('kurkm',('b0bccc','ffffff'),100,6),r,700,.130)
    # buzdan taç: önde yüksek, yanlara alçalan kristaller
    t=s.V[:s.nb];ck=t[np.abs(s.V0[:s.nb,1]-7.86)<.10].mean(0);s.serit('tacbant',[ck+up*z for z in np.linspace(-.016,.024,8)],[np.array([0,-.12,1.])]*8,[.010,.014,.015,.015,.015,.015,.014,.010],gu,'Head',300,.006,2.,None,1,.2,[s.bvh])
    for i in range(15):
        w=(i/15)*2*np.pi;d=np.array([np.sin(w),-np.cos(w),0]);p,nn=s.bvh.find_nearest(Vector(ck+d*.16))[:2];on=.5+.5*np.cos(w);buzdiken(s,bu,np.array(p)+d*.014+up*.020,up+d*.28,(.085+.125*on**2)*(1. if i%2==0 else .62),.0165,'Head',30)
    for g,S in((-1,'Right'),(1,'Left')):
        for i in range(8): buzdiken(s,bu,s.J[S+'Arm']+[g*(-.05+.022*i),.05-.02*(i%3),.085],[g*(.25+.09*i),.25,1.],.24*(1-.07*i)+.05*(i%2),.024,S+'Shoulder',30)
    yele(s,sac_mat('sacm',('a8b8c8','ffffff'),70,3),r,300,.46,-.09,-.02);s.sakal(sac_mat('sakalm',('b4c4d4','ffffff'),34,8),r,300,(.090,.150,.014),.06,60,1.,.05,70,.040,.010);buzkilic(s,m,bu,gu,1.52,1.55);return s
DEV={**ASY,'head/head-age-incr':1.1,'eyebrows/eyebrows-angle-down':1.5,'eyebrows/eyebrows-trans-forward':1.5,'chin/chin-width-incr':1.6,'chin/chin-prominent-incr':1.2,'nose/nose-scale-horiz-incr':1.3,'cheek/l-cheek-bones-incr':1.,'head/head-square':1.1,'neck/neck-scale-horiz-incr':1.9,'armslegs/l-upperarm-muscle-incr':1.3,'armslegs/l-lowerarm-muscle-incr':1.3,'armslegs/l-hand-scale-incr':1.3,'armslegs/l-foot-scale-incr':.9,'torso/torso-scale-horiz-incr':1.4,'torso/torso-scale-depth-incr':.6}
def trol():
    s=H(dict(kas=.95,kilo=.95,yas=.7),{**DEV,'nose/nose-hump-incr':1.6,'nose/nose-scale-vert-incr':1.6,'nose/nose-point-down':1.2,'ears/l-ear-shape-pointed':1.8,'ears/l-ear-scale-incr':2.,'mouth/mouth-scale-horiz-incr':1.6,'armslegs/l-lowerarm-scale-vert-incr':1.5,'armslegs/l-upperarm-scale-vert-incr':1.,'stomach/stomach-pregnant-incr':.7},kes=1.3,c='6f736c',kizar=-.1,kir=.8,kirli=.1,sakal=.2,sac='2c3a3c',iz=True,gogus_kil=0);goz_boya(s,'f4e8b0','e8a020','180800');r=np.random.default_rng(301);m=malz();po=post_('post','6a6458','a49c8c');de=der('deri','2a1c12','4c3624');kem=boya('kemik','a8987a','d8ccb0',14,(.35,.6),0,.6,120,kirm=.4)
    s.salvar(kum('koyu','2c2a28','484440',kirm=.5),(.012,.040,.050,.020,.010,.008,.008),paca=-2.5,buyu=.06,but=1300);[s.etek(po,-.01,l,a0,a1,.024,.11,340,.014,.009,.3) for a0,a1,l in((-36,36,.40),(44,140,.30),(148,212,.42),(220,316,.30))];s.kemer(de,-.050,.045,.028,.011,340);s.toka(kem,.060,o=.046);kurk(s,sac_mat('kurkm',('5a5850','d4d0c4'),90,6),r,560,.120)
    dis(s,kem,.058,.0115,.030,6.76);dis(s,kem,.024,.006,.013,6.78);tirnak(s,boya('tirnakm','1e2022','3e4246',14,(.3,.5),0,.4),.055,'l');yele(s,sac_mat('sacm',('38484c','c4d4d8'),50,3),r,190,.42,-.06,.02);s.sakal(sac_mat('sakalm',('38484c','c4d4d8'),30,8),r,110,(.05,.09,.012),.05,10,.8,.05,14,.02,.008)
    for x in 'lr': s.halka('kolbilezik','kol',x,.50,.92,[.012+.008*(k%3==1) for k in range(12)],de,360,12,.007)
    for i in range(9): w=i/9*6.28;p,nn=s.bvh.find_nearest(Vector(s.J['Neck']+np.array([np.sin(w)*.16,-np.cos(w)*.18,-.08])))[:2];s.reg(s.boru('disk',np.array([np.array(p)+np.array(nn)*.02,np.array(p)+np.array(nn)*.045+[0,0,-.03],np.array(p)+np.array(nn)*.035+[0,0,-.07]]),np.array([.011,.009,.001]),kem,8),'Spine2',28)
    kanabo(s,m,'r',1.18);return s
def buzdevi():
    s=H(dict(kas=1.,kilo=.72,yas=.62),DEV,kes=1.,c='7d8890',kizar=-.15,kir=.45,kirli=.1,dov=d_kabile,sac='dfeaf4',iz=True,gogus_kil=0);goz_boya(s,'f0fcff','40c0ff','002040');r=np.random.default_rng(302);m=malz();po=post_('post','4a4c54','8c9098');de=der('deri','1c1814','3c3228');kem=boya('kemik','8c8272','c4b89c',14,(.35,.6),0,.6,120,kirm=.4);bz=buz_mat();sa=boya('buzsarkit','7fb4d4','e4f6ff',6,(.1,.3),0,.3,60,0,'3a6a94',.3,'ffffff')
    s.salvar(kum('lacivert','1c2838','33465c',kirm=.4),(.014,.058,.096,.074,.046,.022,.014),buyu=.12);[s.etek(po,-.01,l,a0,a1,.026,.12,380,.015,.010,.3) for a0,a1,l in((-36,36,.52),(44,140,.38),(148,212,.54),(220,316,.38))];s.kemer(de,-.060,.050,.030,.013,380);s.toka(m['demir2'],.076,o=.052);kurk(s,sac_mat('kurkm',('3c4048','d8dce4'),90,6),r,760,.140);s.sargi(po,off=.012);s.ayakkabi(de,de,0,430,.014)
    for x in 'lr': s.halka('kolluk','kol',x,.10,.95,[.014+.009*(k%4==0) for k in range(18)],m['demir2'],460,18,.008);s.halka('pazu','pazu',x,.55,.70,.008,m['tunc'],140,8,.006)
    yele(s,sac_mat('sacm',('9ab0c4','ffffff'),70,3),r,260,.40,-.05,.0);s.sakal(sac_mat('sakalm',('9ab0c4','ffffff'),34,8),r,340,(.100,.190,.015),.08,70,1.1,.06,60,.045,.011);don(s,sa,r,40,.13)
    for i in range(12): u=r.uniform(-1,1);p,nn=s.bvh.find_nearest(Vector(s.J['Head']+np.array([u*.05,-.16,-.02])))[:2];buzdiken(s,sa,np.array(p)+np.array([0,-.03,-.07]),[u*.2,-.1,-1.],r.uniform(.06,.14),.009,'Head',18)
    # gövdesi buz tutmuş ağaç kütüğü
    L=np.array([[.0,-.30,0],[.004,.10,0],[-.004,.55,0],[.006,.95,.004],[0,1.32,0]]);t=np.linspace(0,4,30);Y=np.stack([np.interp(t,range(5),L[:,j]) for j in range(3)],1);yerlestir(s,s.boru('kutuk',Y,np.interp(np.linspace(0,1,30),[0,.35,.62,.92,1],[.022,.026,.062,.098,.070])*(1+.05*np.sin(np.arange(30)*2.1)),m['agac'],14),'r',None,360)
    for i in range(16): w=r.uniform(0,6.28);y=r.uniform(.72,1.28);d=np.array([np.cos(w),r.uniform(-.1,.5),np.sin(w)]);p=np.array([np.cos(w)*.07,y,np.sin(w)*.07]);yerlestir(s,s.boru('kutukbuz',p+un(d)*np.linspace(0,1,4)[:,None]*r.uniform(.09,.19),np.array([.026,.020,.011,.001]),bz,5),'r',None,26)
    return s
def zirhlidev():
    s=H(dict(kas=1.,kilo=.80,yas=.5),DEV,kes=.6,c='7a838a',kizar=-.15,kir=.4,kirli=0,sakal=0,sac='c8d6e4',gogus_kil=0);goz_boya(s,'ffe8d0','ff7a20','301000');r=np.random.default_rng(303);m=malz();ci=boya('devcelik','2a323e','56667a',10,(.32,.55),.6,.4,110,0,'10151c',.5,'b4d0e6','4a3428');gu=boya('tunc2','6a5430','a4824a',14,(.25,.5),1,.4,160,0,'1c140a',.45,'e4c88c');ip=kum('bag','3a2018','6a3a2a',kirm=.3,d=50);la=kum('astar','3c1c1a','6a2f2a',kirm=.35);de=der('deri','1a1410','3a2c22');kem=boya('kemik','7c7262','b8ac90',14,(.35,.6),0,.6,120,kirm=.5);sa=buz_mat('buzsarkit','7fb4d4','e4f6ff')
    s.salvar(la,(.013,.056,.092,.070,.044,.020,.013),buyu=.11);kaftan(s,la,gu,kol=2.8);govde_zirhi(s,ci,ip,5,gu);etek_zirh(s,ci,ip,((-38,38),(44,136),(142,218),(224,316)),5,.40);s.kemer(de,-.040,.034,.030,.010,340);s.toka(gu,.078,o=.054);[omuzlevha(s,ci,ip,x,5,84,.62,.042) for x in 'lr'];kol_zirh(s,ci,ip);baldir_zirh(s,ci,ip);s.ayakkabi(ci,de);pelerin(s,la,1.12,.32,.11,.050,61,860);kurk(s,sac_mat('kurkm',('2c2622','9c8c7c'),90,6),r,680,.130);h=mihfer(s,ci,ip,gu,3)
    for g in(-1,1): b=np.array([g*.074,h['cy'],h['zb']+.05]);boynuz(s,kem,[b,b+[g*.080,-.01,.0],b+[g*.160,-.05,.030],b+[g*.185,-.11,.100],b+[g*.160,-.15,.175]],.034,but=320)
    yuz_maskesi(s,ci,gu,True,.012);s.sakal(sac_mat('sakalm',('7a4020','d08a50'),34,8),r,260,(.080,.150,.014),.05,0,1.,.06,8,.03,.01);don(s,sa,r,24,.10);balta(s,m,'r',1.16,True,2.0);return s
def agacdev():
    s=H(dict(kas=.9,kilo=.45,yas=.9),{**DEV,'armslegs/l-lowerarm-scale-vert-incr':1.6,'armslegs/l-upperarm-scale-vert-incr':1.2,'armslegs/l-hand-scale-incr':2.,'head/head-scale-vert-incr':.8},kes=1.6,c='3a3128',kizar=-1.,kir=.0,kirli=0,sakal=0,kas_kil=0,sac='3a3128',gogus_kil=0);goz_boya(s,'c8f8ff','60d8ff','e8ffff');r=np.random.default_rng(304);ka=boya('kabuk','120d09','33261b',16,(.85,.98),0,1.,46,0,'080604',.8);k2=boya('kabuk2','1c150f','46362a',20,(.85,.98),0,1.,60,0,'0a0806',.75);kr=boya('kar','c8d6e6','ffffff',6,(.8,.95),0,.3,60);bz=buz_mat();J=s.J
    def lif(c0,ax,L,k,n,R0,w):
        ax=un(ax)
        for i in range(n):
            a=i/n*6.28+r.uniform(-.2,.2);x=un(np.cross(ax,[.1,1,.2]));y=np.cross(ax,x);tt=np.linspace(-.12,1.12,12);tw=r.uniform(-1.1,1.1);P=[]
            for t in tt:
                aa=a+tw*t;d=x*np.cos(aa)+y*np.sin(aa);c=c0+ax*L*t;h=s.bvh.ray_cast(Vector(c+d*R0*2.6),Vector(-d),R0*2.6);rr=(R0*2.6-h[3]) if h[0] is not None else R0;P.append(c+d*(min(rr,R0*1.7)+w*.35))
            q=np.linspace(0,1,12);s.reg(s.boru('lif',gf(np.array(P),1.2,axis=0,mode='nearest'),w*(.35+.65*np.sin(np.pi*np.clip(q*.9+.05,0,1)))*r.uniform(.7,1.25),ka if r.random()<.6 else k2,6),k,46)
    for S in('Left','Right'):
        g=1 if S=='Left' else -1;a,e,h=J[S+'Arm'],J[S+'ForeArm'],J[S+'Hand'];u,kn,f=J[S+'UpLeg'],J[S+'Leg'],J[S+'Foot'];lif(a,e-a,np.linalg.norm(e-a),S+'Arm',12,.075,.030);lif(e,h-e,np.linalg.norm(h-e),S+'ForeArm',12,.062,.027);lif(u,kn-u,np.linalg.norm(kn-u),S+'UpLeg',13,.105,.036);lif(kn,f-kn,np.linalg.norm(f-kn),S+'Leg',12,.075,.031)
        for i in range(7): w=i/7*6.28;d=np.array([np.cos(w),np.sin(w)-.2,0]);p=f+[0,0,-.02];s.reg(s.boru('kok',np.array([p+d*.03,p+d*.12+[0,0,-.03],p+d*.23+[0,0,-.075],p+d*.32+[0,0,-.085]]),np.array([.040,.032,.018,.003]),ka,7),S+'Foot',40)
        for i in range(6): # omuzdan yükselen kırık dallar
            b=a+np.array([g*r.uniform(-.06,.06),r.uniform(-.03,.09),.05]);d=un(np.array([g*r.uniform(.1,1.),r.uniform(-.2,.8),1.1]));l=r.uniform(.22,.50);y=np.array([b,b+d*l*.4+r.normal(0,.02,3),b+d*l*.75+r.normal(0,.03,3),b+d*l]);s.reg(s.boru('dal',y,np.array([.030,.022,.013,.002]),ka,7),S+'Shoulder',44)
            for q in range(2): c=y[1+q];dd=un(d+r.normal(0,.7,3));s.reg(s.boru('dalcik',np.array([c,c+dd*l*.22,c+dd*l*.38+[0,0,.02]]),np.array([.012,.007,.001]),k2,5),S+'Shoulder',18)
            buzdiken(s,bz,y[2],[0,0,-1],r.uniform(.05,.11),.008,S+'Shoulder',14)
        tas(s,a+np.array([g*.02,.02,.075]),(.115,.105,.030),kr,S+'Shoulder',70,400+g,bv=.012)
        for q in(-.034,-.011,.011,.034): G_=s.G[S[0].lower()];p=G_['c']+G_['g']*q+G_['d']*.02;s.reg(s.boru('parmak',np.array([p,p+G_['d']*.07+G_['n']*.01,p+G_['d']*.13+G_['n']*.05]),np.array([.017,.012,.002]),ka,6),S+'Hand',30)
    for c,k,L in((J['Hips']+[0,0,-.05],'Hips',.16),(J['Spine']+[0,0,-.02],'Spine1',.22),(J['Spine2']+[0,0,-.10],'Spine2',.26)): lif(c,up,L,k,22,.17,.040)
    hd=J['Head']+np.array([0,-.01,.05]);lif(hd+[0,0,-.02],up,.15,'Head',16,.085,.017)
    for i in range(15): w=i/15*6.28;d=np.array([np.sin(w),-np.cos(w)*.8,0]);b=hd+d*.075+up*.095;l=r.uniform(.14,.34)*(1.15 if i%3==0 else .8);y=np.array([b,b+un(d*.6+up)*l*.45,b+un(d*.8+up)*l*.8+r.normal(0,.015,3),b+un(d+up*1.4)*l]);s.reg(s.boru('tacdal',y,np.array([.017,.012,.007,.001]),ka,6),'Head',30)
    for i in range(16): u=r.uniform(-1,1);b=hd+np.array([u*.055,-.105+.02*abs(u),-.045]);s.reg(s.boru('sakalkok',np.array([b,b+[u*.02,-.02,-.07],b+[u*.03,.0,-.15-.05*r.random()]]),np.array([.011,.008,.001]),k2 if i%2 else ka,5),'Head',20)
    for i in range(12): u=r.uniform(-1,1);p,nn=s.bvh.find_nearest(Vector(J['Spine2']+np.array([u*.2,.3,r.uniform(-.1,.14)])))[:2];buzdiken(s,bz,p,np.array(nn)+[u*.3,.1,1.],r.uniform(.14,.30),.026,'Spine2',26)
    s.wc=getattr(s,'wc',J['Hips']);return s
if __name__=='__main__':
    import traceback,pickle
    for a in sys.argv[1:]:
        S=sahne()
        try: s=globals()[a]();print('parca',len(s.par),round(time.time()-T0),flush=True);pickle.dump(dict(V=s.V,W=s.W,J=s.J,nb=s.nb,F=s.F,kiris=getattr(s,'kiris',None),kx=getattr(s,'kiris_x',None),G=s.G),open(f'/tmp/hyd/{a}.pkl','wb'));kisa(a,s)
        except Exception: traceback.print_exc();print('HATA',a,flush=True)
