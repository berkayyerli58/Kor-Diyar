"""Üçüncü takım: yaratıklar, kadın savaşçılar, hortlaklar ve dört bölge patronu. Hepsi özgün tasarım."""
from hyd2 import *
def kabuk_sirt(s,mt,mk):
    """Kaplumbağa kabuğu: bombeli, plakalı."""
    c=s.J['Spine1']+np.array([0,.085,.03]);n,m=30,49;f=np.linspace(0,np.pi/2,n)[:,None];a=np.linspace(0,2*np.pi,m)[None];X=np.cos(f)**.75*np.cos(a)*.205;Z=np.cos(f)**.75*np.sin(a)*.285;Y=np.sin(f)*.135
    pl=np.zeros_like(X);mr=[(0,0),(0,.13),(0,-.13)]+[(.12*g,z) for g in(-1,1) for z in(.075,-.075,.20,-.20)]
    D=np.sort(np.stack([np.hypot(X-x,(Z-z)*.95) for x,z in mr],-1),-1);kn=D[...,1]-D[...,0];Y=Y+.012*ss(.0,.022,kn)-.006;P=np.stack([X+c[0],Y+c[1],Z+c[2]],-1);V,F,U=izgara(P);o=ekle('kabuk',V,F,np.array(U)*[3,2],mt);o.modifiers.new('s','SUBSURF').render_levels=2;s.reg(o,'Spine1',900)
    w=np.linspace(0,2*np.pi,49)[:-1];b=np.linspace(0,2*np.pi,11)[:-1];Q=np.stack([np.stack([c[0]+np.cos(w)*(.207+.014*np.cos(q)),np.full(48,c[1]-.004+.017*np.sin(q)),c[2]+np.sin(w)*(.287+.014*np.cos(q))],1) for q in b]);V,F,U=izgara(np.concatenate([Q,Q[:1]]),True);s.reg(ekle('kabukkenar',V,F,np.array(U)*[12,1],mk),'Spine1',260)
def gaga(s,mt,l=.075,kanca=.018,y0=6.98,g=1.):
    """Yüzün önüne oturan gaga: üst ve alt parça."""
    k=on_nokta(s,.036,6.80);b=np.array([0,k[1]+.010,k[2]+.002])
    for ust in(1,0):
        n,m=18,17;t=np.linspace(0,1,n)[:,None];a=np.linspace(0,np.pi,m)[None]*(1 if ust else -1);r=(1-t**1.7)**.75;X=np.cos(a)*(.049*g)*r;Y=-t*l*(1 if ust else .84);Z=np.sin(a)*(.058 if ust else .026)*g*r-(kanca*t**3 if ust else 0)-(.004*t)-(0 if ust else .001);P=np.stack(np.broadcast_arrays(b[0]+X,b[1]+Y,b[2]+Z),-1);V,F,U=izgara(P);o=ekle('gaga',V,F,U,mt);q=o.modifiers.new('k','SOLIDIFY');q.thickness=.004;o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'Head',150)
def tuyler(s,mt,noktalar,l,w,but_ad,kemik):
    L=[]
    for p,d,nn,ll in noktalar: t=np.linspace(0,1,6)[:,None];y=p+un(d)*ll*l*t+np.array([0,0,-1.])*(.10*ll*l)*t**2;x=un(np.cross(np.gradient(y,axis=0),nn));L.append((y,x,w*np.array([.55,.95,1.,.95,.75,.2])))
    s.reg(kartlar(but_ad,L,mt),kemik,0,'kart')
def tuy_mat(ad,a,b):
    S=512;v,u=np.mgrid[0:S,0:S]/S;x=np.abs(u-.5)*2;kn=np.sqrt(np.clip(1-((v-.55)/.56)**2,0,1))*.92;r=np.random.default_rng(4);yar=np.zeros((S,S))
    for _ in range(7): q=r.uniform(.25,.95);yar=np.maximum(yar,np.exp(-((v-q-.35*x)/.008)**2)*(x>.35))
    A=np.zeros((S,S,4),'f4');cz=.5+.5*np.sin((v-.5*x)*260);A[...,:3]=hx(a)+(hx(b)-hx(a))*np.clip(.25+.45*cz*.5+.5*(1-x)*.4,0,1)[...,None];A[...,:3]*=(1-.35*np.exp(-(x/.05)**2))[...,None];A[...,3]=((x<kn)&(yar<.5)).astype('f4')
    mt=bpy.data.materials.new(ad);T,B=node(mt);t=T.nodes.new('ShaderNodeTexImage');t.image=resim(ad,A);T.links.new(t.outputs[0],B.inputs['Base Color']);T.links.new(t.outputs[1],B.inputs['Alpha']);B.inputs['Roughness'].default_value=.5;return mt
def kanat(s,mt,kem,l=.62,aci=.55):
    """Omuzdan açılan iki kanat: kemik kolu ve sıra sıra tüy."""
    for g in(1,-1):
        o=s.J['Spine2']+np.array([g*.07,.115,.05]);yol=np.array([[0,0,0],[g*.16,.10,.17],[g*.36,.17,.20],[g*.58,.20,.05]])*l/.62+o;t=np.linspace(0,3,26);E=gf(np.stack([np.interp(t,range(4),yol[:,j]) for j in range(3)],1),2.5,axis=0,mode='nearest');s.reg(s.boru('kanatkol',E,.017*(1-np.linspace(0,1,26)*.7),kem,9),'Spine2',120);N=[]
        for sira,(k,ll,of) in enumerate(((20,1.,0.),(18,.66,.008),(16,.38,.015))):
            for i in range(k): q=i/(k-1);p=E[int(q*25)]+np.array([0,-of,0]);d=np.array([g*(.10+1.05*q**1.5),.10+.05*q,-1.+.62*q**2]);N.append((p,d,np.array([.1*g,-1,.1]),ll*(.62+.42*np.sin(np.pi*(.18+.62*q)))))
        tuyler(s,mt,N,l*.92,.034*l/.62,'kanat','Spine2')
def tirnak(s,mt,l=.034,yer='lr'):
    for x in yer:
        S_={'l':'Left','r':'Right'}[x];wr,d,n_,yan,mid=s.elb[S_]
        if x in s._kav:
            for q in(-.030,-.010,.010,.030): p=s.G[x]['c']+yan*q-n_*.004+d*.012;t=np.linspace(0,1,8)[:,None];y=p+(d*.9+n_*.25)*l*t+n_*.35*l*t**2;s.reg(s.boru('tirnaky',y,.0055*(1-np.linspace(0,1,8)**1.5)+.0004,mt,7),S_+'Hand',28)
def kulak(s,mt,ic,y0=7.95,x=.060,h=.075,w=.034):
    for g in(-1,1):
        b=on_nokta(s,g*x*.8,y0)+np.array([0,.045,.012]);n=8;m=13;t=np.linspace(0,1,n)[:,None];a=np.linspace(-1,1,m)[None];r=(1-t**1.4);X=b[0]+g*.012*t+a*w*r;Y=b[1]+.016*(a**2)*r+.01*t;Z=b[2]+h*t+0*a;V,F,U=izgara(np.stack([X,Y,Z],-1));o=ekle('kulak',V,F,U,mt);q=o.modifiers.new('k','SOLIDIFY');q.thickness=.006;o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'Head',70)
def tilki_maske(s,mt,kz):
    """Sivri burunlu, kulaklı porselen maske."""
    fn=lambda c:6.12<c[1]<7.78 and c[2]>.15 and abs(c[0])<.92 and not(((abs(c[0])-.34)/.20)**2+((c[1]-7.20-.12*(abs(c[0])-.34))/.055)**2<1)
    s.bez('yuzmaske',mt,fn,.012,but=520,yum=22,kal=.004,dal=.0);b=on_nokta(s,0,6.88);n,m=14,20;t=np.linspace(0,1,n)[:,None];a=np.linspace(0,2*np.pi,m,endpoint=False)[None];r=(.036*(1-t)**.8+.008*(1-t**4));P=np.stack(np.broadcast_arrays(b[0]+np.cos(a)*r*1.05,b[1]+.014-t*.062,b[2]+np.sin(a)*r*.80-.006*t),-1);V,F,U=izgara(P,True);o=ekle('burun',V,F,U,mt);o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'Head',130)
    k=torna('burunuc',[(0,-.007),(.007,-.004),(.008,.001),(0,.006)],boya('burunk','0b0909','1a1616',14,(.2,.4)),12);P=np.array([v.co for v in k.data.vertices]);k.data.vertices.foreach_set('co',(P+[b[0],b[1]-.050,b[2]+.002]).astype('f4').ravel());s.reg(k,'Head',40);kulak(s,mt,kz,7.98,.075,.092,.030)
    for g in(-1,1):
        for y,l,dz in((6.98,.040,.010),(6.86,.044,.0),(6.74,.036,-.012)): p=on_nokta(s,g*.034,y,-.014);t=np.linspace(0,1,8)[:,None];q=np.array([p+np.array([g*l*u,.030*u**1.5,dz*u]) for u in t[:,0]]);s.reg(s.boru('biyik',q,.0028*(1-np.linspace(0,1,8)**2)+.0006,kz,6),'Head',24)
        s.reg(s.boru('kas',np.array([on_nokta(s,g*x_,y,-.015) for x_,y in((.018,7.42),(.034,7.47),(.052,7.58))]),np.array([.0045,.0055,.001]),kz,6),'Head',24)
    s.reg(s.boru('alin',np.array([on_nokta(s,0,y,-.015) for y in(7.45,7.58,7.72)]),np.array([.002,.006,.001]),kz,6),'Head',24)
def ylevha(o,p,s,kemik,but): P=np.array([v.co for v in o.data.vertices]);o.data.vertices.foreach_set('co',(np.stack([P[:,0],P[:,2],P[:,1]],1)+p).astype('f4').ravel());return s.reg(o,kemik,but)
def yuv_kalkan(s,m,mt,x='l',r=.27):
    c,ax=s.kol(x);sg=1 if x=='l' else -1;p=c+ax*.62+np.array([sg*.075,0,0]);n=16;a=np.linspace(0,2*np.pi,49)[:-1];f=np.linspace(0,1,n);L=[]
    for q in f: L.append(np.stack([p[0]+sg*(.055*(1-q**2)+.008*np.exp(-((q-.72)/.05)**2)+.03*np.exp(-(q/.18)**2))+0*a,p[1]+np.cos(a)*r*max(q,.004),p[2]+np.sin(a)*r*max(q,.004)],1))
    levha(s,'kalkan',L,mt,{'l':'Left','r':'Right'}[x]+'ForeArm',420,.008,True,(4,3));e=np.stack([p[0]+0*a,p[1]+np.cos(a)*r,p[2]+np.sin(a)*r],1);b=np.linspace(0,2*np.pi,9)[:-1];d=un(e-p);Q=[e+d*np.cos(w)*.011+np.array([1,0,0])*np.sin(w)*.011 for w in b];V,F,U=izgara(np.array(Q+[Q[0]]),True);s.reg(ekle('kalkankenar',V,F,np.array(U)*[1,20],m['demir']),{'l':'Left','r':'Right'}[x]+'ForeArm',260)
def kanca_el(s,m,x='r',g=1.):
    """Bileğe takılı dev çengel."""
    t=np.linspace(0,1,40);an=-.5+t*4.0;R_=.105*g;cx=np.where(t<.22,0,0.)+R_*(1-np.cos(np.clip((t-.22)/.78,0,1)*3.9))*1.;cy=.06+.18*g*np.clip(t/.22,0,1)+R_*np.sin(np.clip((t-.22)/.78,0,1)*3.9)*1.25;L=np.stack([cx,cy,0*t],1);yerlestir(s,s.boru('kanca',L,(.019*(1-np.clip((t-.62)/.38,0,1)**1.6)+.001)*g,m['celik'],12,.75),x,None,320);yerlestir(s,torna('kancakovan',[(0,-.09),(.030,-.085),(.040,-.03),(.042,.03),(.034,.065),(.024,.085),(0,.088)],m['demir'],20),x,None,180);kabza(s,x,-.12,-.03,.017,m)
def uc_dis(s,m,x='r'):
    """Üç dişli zıpkın."""
    yerlestir(s,torna('sapu',[(0,-.60)]+[(.0150+.001*np.sin(i*1.7),-.60+1.70*i/40) for i in range(41)]+[(0,1.10)],m['agac'],12),x,None,220);yerlestir(s,torna('kovan',[(0,1.0),(.021,1.005),(.023,1.06),(.014,1.11),(0,1.11)],m['tunc'],16),x,None,90)
    for g in(-1,0,1): L=np.array([[g*.0,1.07,0],[g*.060,1.10,0],[g*.075,1.17,0],[g*.068,1.30+.09*(g==0),0]]);t=np.linspace(0,3,16);L=np.stack([np.interp(t,range(4),L[:,j]) for j in range(3)],1);yerlestir(s,s.boru('dis3',L,.0095*(1-np.linspace(0,1,16)**3)+.0006,m['celik'],8,.8),x,None,80)
    for q in(-.10,.35): yerlestir(s,torna('sar',[(0,q-.05)]+[(.0172+.0015*(i%2),q-.05+.10*i/12) for i in range(13)]+[(0,q+.05)],m['sap'],12),x,None,56)
# ==== yeni türler
def tilki():
    s=H(dict(kas=.62,kilo=.42,yas=.12,kadin=True),{'cheek/l-cheek-bones-incr':.4,'head/head-oval':.4},kes=.3,c='c9a184',kizar=.5,kir=0.,kirli=0.,sakal=0.,gogus_kil=0)
    s.belr=.245;r=np.random.default_rng(91);m=malz();be=kum('beyaz','b9b0a0','ded6c6',kirm=.12);kz=kum('kizil','7a1512','a5261d',kirm=.12);si=kum('siyah','1b181b','2f2a2e',kirm=.2);po=boya('porselen','cfc6b6','ece5d8',8,(.18,.35),0,.15,120,0,kirm=.12);kb=boya('kboya','8a1712','a8241b',10,(.2,.4),0,.1)
    tayt(s,kz,(.010,.050,.082,.064,.040,.018,.012));kaftan(s,be,kz,kol=3.75);[s.etek(kz,.02,.62,a0,a1,.018,.24,420,.018,.004,.03) for a0,a1 in((8,88),(92,176),(184,268),(272,352))]
    s.kusak(si,-.030,.085,.012,620,6);s.uc(kz,((.0,.44,.030,0.),(.045,.36,.024,1.2)),.03);tilki_maske(s,po,kb)
    for x in 'lr': s.halka('kolluk','kol',x,.45,.97,.008,si,280,16,.003,lambda v,h:.004*((v*6+h)%1),2,1.)
    s.sargi(be);s.ayakkabi(si,si);yele(s,sac_mat('sacm',('0a0809','2a2224'),70,3),r,300,.44,-.11,-.02);katana(s,m,'r',.90,1.,m['tunc']);return s
def kurtpost():
    s=H(dict(kas=1.,kilo=.60,yas=.35),{**ASY,'eyebrows/eyebrows-angle-down':1.,'chin/chin-width-incr':.7,'nose/nose-scale-horiz-incr':.6,'head/head-rectangular':.4,'neck/neck-scale-horiz-incr':.7,'armslegs/l-upperarm-muscle-incr':.5},kes=.5,c='8a5f43',dov=d_kabile,kir=.6,kirli=1.,iz=True,gogus_kil=.8)
    r=np.random.default_rng(92);m=malz();po=boya('post','4a4038','75685a',12,(.8,.97),0,.9,200,0,kirm=.4);de=der('deri','2a1a11','473020');pn=kum('pantolon','33271c','4d3c2b',kirm=.5);kem=boya('kemik','a8987a','cdbf9f',14,(.35,.6),0,.6,120,kirm=.5)
    s.salvar(pn,(.012,.050,.084,.064,.040,.020,.013),buyu=.11);[s.etek(po,.0,l,a0,a1,.022,.09,300,.014,.008,.3) for a0,a1,l in((-30,36,.30),(44,140,.24),(148,216,.32),(222,322,.24))];s.kemer(de,-.036,.034,.026,.009,320);s.toka(kem,.040,o=.040)
    kukuleta(s,po,.024,.80,6.75);kulak(s,po,de,7.98,.080,.075,.034);kurk(s,sac_mat('kurkm',('2a231d','8b7d6c'),90,6),r,360,.070)
    L=[]
    for i in r.choice([i for i,c in enumerate(s.fc) if c[1]>7.0 and c[2]<.9 or (c[1]>7.75)],150): c=s.V[s.F[i]].mean(0);nn=s.N[s.F[i]].mean(0);p=c+nn*.030;d=un(np.array([p[0]*2,.5,-.35])+nn*.7+r.normal(0,.2,3));t=np.linspace(0,1,4)[:,None];y=p+d*.050*(.7+.6*r.random())*t;L.append((y,un(np.cross(np.gradient(y,axis=0),nn)),.018*(1-.4*t[:,0])))
    s.reg(kartlar('kurkbas',L,bpy.data.materials['kurkm']),'Head',0,'kart')
    for g in(-1,1): b=on_nokta(s,g*.032,7.74,-.030);s.reg(s.boru('kurtdis',np.array([b,b+[0,-.010,-.018],b+[0,-.006,-.036]]),np.array([.007,.005,.0008]),kem,8),'Head',36)
    s.bileklik(po,de);s.halka('pazu','pazu','l',.5,.66,.005,de,110,8,.004);s.sargi(po,off=.010);s.ayakkabi(de,de);s.sakal(sac_mat('sakalm',('0f0b09','3a2c22'),30,8),r,210,(.030,.024,.010),.16,54,1.1,.05,34,.024,.008);balta(s,m,'r',.50,False,1.3);balta(s,m,'l',.50,False,1.3);return s
def gures():
    s=H(dict(kas=.80,kilo=1.,yas=.35),{**ASY,'stomach/stomach-pregnant-incr':.75,'head/head-fat-incr':1.2,'head/head-round':.6,'neck/neck-scale-horiz-incr':1.6,'cheek/l-cheek-volume-incr':1.,'eyebrows/eyebrows-angle-down':.9,'armslegs/l-upperarm-fat-incr':.6,'armslegs/l-hand-scale-incr':.9,'torso/torso-scale-horiz-incr':1.,'torso/torso-scale-depth-incr':.4,'armslegs/l-upperleg-fat-incr':.6},kes=.25,c='ad7f5c',dov=d_dalga,kir=.3,kirli=.4,gogus_kil=.2)
    r=np.random.default_rng(93);m=malz();ip=boya('ip','a89a7c','d0c4a6',30,(.85,.97),0,.9,220,60,kirm=.3);mv=kum('mor','2c2350','453a74',kirm=.25);kg=boya('kagit','c8bfa8','e6dfcc',10,(.85,.95),0,.2);de=der('deri','2b1b12','4a3121')
    s.salvar(mv,(.012,.040,.052,.022,.012,.010,.010),paca=-2.9,buyu=.05,but=1500);s.kusak(mv,-.085,.050,.012,620,5);[s.etek(mv,-.06,.42,a0,a1,.020,.08,360,.010,.006,.0) for a0,a1 in((-22,22),)]
    c=s.wc+up*.02;R,D=s.kesit(c,s.BA,None,72,.4);w=np.linspace(0,2*np.pi,240);j=(w/(2*np.pi)*72)%72;Rj=np.interp(j,np.arange(73),np.r_[gf(R,3,mode='wrap'),R[0]]);Dj=np.stack([np.interp(j,np.arange(73),np.r_[D[:,q],D[0,q]]) for q in range(3)],1)
    for ph in(0,2.09,4.19): L=c+Dj*(Rj+.030+.014*np.cos(w*22+ph))[:,None]+up*(.014*np.sin(w*22+ph))[:,None];s.reg(s.boru('halat',L[:-1],.017,ip,7),'Hips',420)
    for a in(-38,-14,14,38):
        p=c+np.array([np.sin(np.radians(a))*.25,-.06,-.03]);f=s.on(p[0],-.02,.045);z=[0,-.05,-.055,-.10,-.105,-.15];xs=[0,.022,0,.022,0,.022];q=[np.stack([np.linspace(-.022,.022,4)+f[0]+xs[k]-.011,np.full(4,f[1]-.004*k),np.full(4,f[2]+z[k])],1) for k in range(6)];levha(s,'kagit',q,kg,'Hips',26,.0015)
    for x in 'lr': s.halka('elsargi','kol',x,.55,1.02,.005,ip,360,16,.004,lambda v,h:.006*((v*6+h)%1),2,1.);s.halka('ayakhalka','baldir',x,.78,.92,.008,de,120,6,.005)
    s.sac(sac_mat('sacm',('0c0a09','35281f'),60,3),ip,r,h=1.35);s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,30,.3,.03,34,.016,.006)
    for x in 'lr': # demir muşta
        for q in(-.032,-.011,.011,.032): yerlestir(s,s.boru('musta',np.array([[.0,q,-.040],[.0,q,-.062],[0,q,-.082]]),np.array([.013,.012,.002]),m['demir'],8),x,None,34)
        yerlestir(s,s.boru('mustabar',np.array([[0,-.050,-.046],[0,0,-.050],[0,.050,-.046]]),.011,m['demir'],8),x,None,60)
    return s
def kappa():
    s=H(dict(kas=.80,kilo=.55,yas=.6),{**ASY,'head/head-age-incr':1.,'head/head-round':1.,'eyebrows/eyebrows-angle-down':1.2,'eyebrows/eyebrows-trans-forward':1.,'nose/nose-volume-decr':1.,'nose/nose-scale-depth-decr':1.,'cheek/l-cheek-bones-incr':1.2,'cheek/l-cheek-volume-incr':.6,'ears/l-ear-scale-decr':1.,'eyes/l-eye-scale-incr':1.,'stomach/stomach-pregnant-incr':.3,'armslegs/l-hand-scale-incr':1.,'armslegs/l-foot-scale-incr':1.},kes=.9,c='4a583c',kizar=-.4,kir=.7,kirli=0,sakal=0,kas_kil=0,sac='23301c',gogus_kil=0)
    goz_boya(s,'d9b53a','2a1a08','080502');r=np.random.default_rng(94);m=malz();kb=boya('kabukm','2f3018','55552c',9,(.35,.6),0,.9,120,0,'14140a',.5,'8a8450');ke=boya('kenarm','6b5c34','938150',12,(.4,.65),0,.7,140);gg=boya('gagam','a08a45','c8ae62',14,(.3,.5),0,.4,140,kirm=.4);yo=kum('yosun','2a3420','44512f',kirm=.6);ip=boya('ip','5c5236','7b6f4c',20,(.85,.97),0,.9,220)
    s.salvar(yo,(.010,.030,.040,.018,.010,.008,.008),paca=-2.9,buyu=.05,but=1300);[s.etek(yo,.0,l,a0,a1,.014,.07,240,.016,.003,sv) for a0,a1,l,sv in((-30,30,.30,.35),(44,130,.22,.4),(150,214,.26,.4),(226,320,.22,.4))];s.kemer(ip,-.02,.03,.014,.007,300)
    kabuk_sirt(s,kb,ke);gaga(s,gg,.105,.014,0,1.05)
    for g in(-1,1): yol_serit(s,'askı',[[g*.12,0,s.J['Neck'][2]-.02],[g*.115,0,s.J['Spine2'][2]-.02],[g*.10,0,s.wc[2]+.09]],.016,ip,.008,120)
    tb=s.bas_tepe();a=np.linspace(0,2*np.pi,41)[:-1];levha(s,'tabak',[np.stack([np.cos(a)*q,tb[1]-.030+np.sin(a)*q,np.full(40,tb[2]+z)],1) for q,z in((.002,.004),(.045,.005),(.062,.012),(.070,.020),(.066,.022))],ke,'Head',200,.004,True);levha(s,'su',[np.stack([np.cos(a)*q,tb[1]-.030+np.sin(a)*q,np.full(40,tb[2]+.0135)],1) for q in(.002,.058)],boya('su','3a5a58','5f8a84',6,(.04,.10),0,.05),'Head',60,.001,True)
    L=[]
    for i in range(120): w=r.uniform(0,2*np.pi);p0=np.array([np.cos(w)*.066,tb[1]-.030+np.sin(w)*.066,tb[2]+.006]);
    for i in range(130):
        w=r.uniform(0,2*np.pi);
        if abs(w-1.5*np.pi)<.55: continue
        d=np.array([np.cos(w),np.sin(w),-.25]);t=np.linspace(0,1,6)[:,None];y=np.array([0,tb[1]-.030,tb[2]+.008])+np.array([np.cos(w),np.sin(w),0])*.060+d*.085*t+np.array([0,0,-1.])*.075*t**1.8;L.append((y,un(np.cross(np.gradient(y,axis=0),d)),.015*(1-.4*t[:,0])))
    s.reg(kartlar('sac',L,sac_mat('sacm',('10160c','3a4a26'),50,3)),'Head',0,'kart');tirnak(s,ke);uc_dis(s,m,'r');return s
def tengu():
    s=H(dict(kas=.96,kilo=.44,yas=.5),{**ASY,'eyebrows/eyebrows-angle-down':1.5,'eyebrows/eyebrows-trans-forward':1.,'cheek/l-cheek-bones-incr':1.,'nose/nose-volume-decr':.6,'head/head-age-incr':.6,'ears/l-ear-shape-pointed':1.},kes=.7,c='4a4248',kizar=-.3,kir=.4,kirli=.2,sakal=0,sac='0c0b0e',gogus_kil=0)
    goz_boya(s,'e0a020','b03a08','050302');r=np.random.default_rng(95);m=malz();gg=boya('gagam','5a4a1c','8c7430',14,(.25,.45),0,.4,140,kirm=.2);kr=kum('krem','8b7a55','ac9a72',kirm=.35);tu=kum('turuncu','8a3a12','b3571f',kirm=.3);de=der('deri','1d1613','352a24');ty=tuy_mat('tuym','08080b','2c2c38');kem=boya('kemik','2a2528','4a4246',14,(.35,.6),0,.6,120)
    s.salvar(kr,(.012,.052,.088,.068,.042,.019,.012),buyu=.11);y=yelek(s,kr,.34,.012,1.0,2.4,.04,1200,.004,18,2.);[s.etek(kr,-.01,.20,a0,a1,.014,.07,240,.010,.003,.15) for a0,a1 in((20,160),(200,340))];s.kusak(tu,-.030,.045,.006,520,5);s.uc(tu,((.05,.34,.030,0.),(.08,.27,.026,1.)),0.)
    for g in(-1,1): yol_serit(s,'yuzuk',[[g*.10,0,s.J['Neck'][2]-.01],[g*.085,0,s.J['Spine2'][2]],[g*.06,0,s.wc[2]+.07]],.016,tu,.010,120);[s.reg(s.boru('ponpon',on_nokta(s,g*x_,y_,-.022)+np.array([[0,0,-.016],[0,-.006,0],[0,0,.016]]),np.array([.006,.021,.006]),tu,10),'Spine2',50) for x_,y_ in((.092,5.0),(.080,4.1))]
    gaga(s,gg,.150,.040,0,1.0);kanat(s,ty,kem);L=[]
    for i in r.choice([i for i,c in enumerate(s.fc) if c[1]>6.2 and (c[2]<.75 or c[1]>7.7) and abs(c[0])<1.3],230): c=s.V[s.F[i]].mean(0);nn=s.N[s.F[i]].mean(0);L.append((c+nn*.003,np.array([c[0]*2,.75,-.35])+nn*.35+r.normal(0,.12,3),nn,.8+.5*r.random()))
    tuyler(s,ty,L,.085,.017,'bastuy','boyun');nk=s.J['Neck'];L=[]
    for i in range(110): w=r.uniform(0,2*np.pi);d=np.array([np.cos(w),np.sin(w),0]);p,nn=s.yuzey(nk+d*.12-up*.05*r.random(),.012);L.append((p,d*.8+np.array([0,0,-.7]),nn,.8+.5*r.random()))
    tuyler(s,ty,L,.105,.022,'yakatuy','Spine2')
    for x in 'lr': s.halka('kolluk','kol',x,.30,.96,[.008+.003*(k%2) for k in range(14)],de,300,14,.004)
    s.sargi(kr);s.ayakkabi(de,de);tirnak(s,gg,.028);kargi(s,m,'r',m['kizil']);return s
def kunoici():
    s=H(dict(kas=.66,kilo=.36,yas=.10,kadin=True),{'cheek/l-cheek-bones-incr':.6,'head/head-oval':.6,'eyes/l-eye-corner2-up':.8,'eyebrows/eyebrows-angle-down':.4},kes=.3,c='c39c80',kizar=.5,kir=0.,kirli=0.,sakal=0.,gogus_kil=0)
    s.belr=.245;r=np.random.default_rng(96);m=malz();mo=kum('mor','2a1838','43285a',kirm=.12);si=kum('siyah','121116','23212a',kirm=.12);ag=kum('gumus','6f7078','92939c',kirm=.15);de=der('deri','191215','2f2529')
    tayt(s,si,(.006,.012,.016,.013,.010,.008,.007));yelek(s,si,.02,.008,.9,3.72,.02,1700,.003,10,2.)
    yelek(s,mo,.10,.016,1.0,1.75,.03,1200,.004,14,2.);[s.etek(mo,.0,l,a0,a1,.014,.08,260,.010,.003,.2) for a0,a1,l in((26,120,.30),(126,234,.36),(240,334,.30))];s.kusak(ag,-.028,.060,.014,520,6);s.kemer(de,.006,.026,.026,.004,150);s.uc(ag,((.055,.44,.022,0.),(.080,.36,.018,1.4)),0.)
    for x in 'lr': s.halka('kolluk','kol',x,.20,.96,[.009+.0035*(k%2) for k in range(18)],de,400,18,.004);s.halka('kolplaka','kol',x,.40,.84,[.015,.019,.020,.018,.014],m['demir'],130,5,.003);s.halka('uyluk','baldir',x,.10,.30,.012,mo,140,6,.004)
    s.halka('omuzluk','pazu','r',-.02,.26,[.024-.004*q for q in range(8)],de,200,8,.006,None,1,2.,None,.12);s.sargi(si,tur=10);s.ayakkabi(de,de,0,420,.005)
    s.bez('maske',mo,lambda c:5.75<c[1]<6.98-.10*min(1,abs(c[0])) and c[2]>-.45 and abs(c[0])<1.2,.006,but=520,yum=18,kal=.003);s.atki(mo,((-.024,.026,3),),420);yele(s,sac_mat('sacm',('0a080b','2c2230'),70,3),r,260,.30,-.10,-.02);tb=s.bas_tepe();L=[]
    for i in range(70): w=r.uniform(0,2*np.pi);t=np.linspace(0,1,9)[:,None];y=tb+np.array([np.cos(w)*.010,.045+np.sin(w)*.010,.0])+np.array([np.cos(w)*.05,.16+.03*np.sin(w),.055])*np.sin(t*1.9)+up*-.50*t**1.8*(.7+.4*r.random());L.append((y,un(np.cross(np.gradient(y,axis=0),[np.cos(w),np.sin(w)+.3,0])),.015*(1-.5*t[:,0])))
    s.reg(kartlar('kuyruk',L,bpy.data.materials['sacm']),'boyun',0,'kart');pence(s,m,de);return s
def hsamuray():
    s=H(dict(kas=.75,kilo=.05,yas=.8),{**ASY,'head/head-age-incr':1.,'cheek/l-cheek-volume-decr':1.4,'cheek/l-cheek-inner-decr':1.2,'cheek/l-cheek-bones-incr':1.2,'nose/nose-volume-decr':.8,'eyes/l-eye-height2-incr':1.,'head/head-rectangular':.5,'chin/chin-prominent-incr':.6},kes=1.3,c='8a8a7c',kizar=-.4,kir=.9,kirli=0,sakal=.1,sac='2c2d2a',iz=True,gogus_kil=0)
    goz_boya(s,'ff7a30','ffc060');r=np.random.default_rng(97);m=malz();pas=boya('pasli','20242a','3a4048',9,(.5,.8),.6,.9,90,0,'15100c',.6,'6a7078','4f3320');ip=kum('bag','2c4a4a','44696a',kirm=.6,d=50);bz=kum('kefen','4b4c50','68696c',kirm=.7);de=der('deri','221b17','3a302a')
    tayt(s,bz,(.009,.034,.052,.040,.026,.014,.010));[s.etek(bz,.0,l,a0,a1,.012,.09,240,.014,.003,sv) for a0,a1,l,sv in((-30,34,.48,.3),(150,216,.52,.35))];govde_zirhi(s,pas,ip,5);etek_zirh(s,pas,ip,((40,96),(100,146),(218,262),(268,322)),4,.27);s.kemer(de,-.01,.024,.022,.006,220);omuzlevha(s,pas,ip,'r',6,66,.58);omuzlevha(s,pas,ip,'l',3,60,.30);kol_zirh(s,pas,ip,'r');baldir_zirh(s,pas,ip)
    s.halka('kolsargi','kol','l',.10,.95,.003,bz,380,20,.003,lambda v,h:.0055*((v*7+h)%1),2,1.);s.sargi(bz,t0=.2,tur=9,off=.003);s.ayakkabi(de,de);yele(s,sac_mat('sacm',('1e201f','6d716c'),46,3),r,150,.38,-.09,-.02);h=mihfer(s,pas,ip,m['demir'],3);b=np.array([.012,h['cy']-h['ry']-.010,h['zb']+.020]);boynuz(s,m['demir'],[b,b+[.034,-.014,.030],b+[.070,-.008,.075],b+[.090,.004,.130]],.012,halka=0);s.sakal(sac_mat('sakalm',('3a3d38','7d8377'),20,8),r,1,(.03,0,0),0,0,.3,.04,10);katana(s,m,'r',1.10,1.3,m['demir']);return s
def gaki():
    s=H(dict(kas=.30,kilo=0.,yas=1.),{**ASY,'head/head-age-incr':1.5,'head/head-scale-vert-incr':.6,'head/head-back-scale-depth-incr':.8,'stomach/stomach-pregnant-incr':.95,'cheek/l-cheek-volume-decr':1.8,'cheek/l-cheek-inner-decr':1.6,'cheek/l-cheek-bones-incr':1.6,'nose/nose-volume-decr':1.,'nose/nose-scale-depth-decr':.8,'eyes/l-eye-scale-incr':1.2,'eyebrows/eyebrows-angle-down':1.4,'eyebrows/eyebrows-trans-forward':1.2,'mouth/mouth-scale-horiz-incr':1.4,'ears/l-ear-shape-pointed':1.8,'ears/l-ear-scale-incr':1.4,'armslegs/l-hand-scale-incr':1.6,'armslegs/l-foot-scale-incr':.8,'armslegs/l-lowerarm-scale-vert-incr':1.,'chin/chin-triangle':1.},kes=1.6,c='8d8f6a',kizar=-.6,kir=1.,kirli=0,sakal=0,kas_kil=0,sac='4b4e38',iz=True,gogus_kil=0)
    goz_boya(s,'f2e6a0','c01808','200000');r=np.random.default_rng(98);m=malz();pa=kum('pacavra','3a3226','5a4f3d',kirm=.85);kem=boya('kemik','a8987a','cdbf9f',14,(.35,.6),0,.6,120,kirm=.6);tr=boya('tirnakm','2a241a','4a4030',14,(.3,.5),0,.4)
    s.salvar(pa,(.008,.022,.028,.014,.008,.007,.007),paca=-2.7,buyu=.04,but=1200);[s.etek(pa,-.01,l,a0,a1,.012,.06,240,.018,.003,sv) for a0,a1,l,sv in((-26,30,.36,.5),(50,140,.24,.6),(156,220,.40,.55),(236,318,.20,.6))];s.kusak(pa,-.02,.03,.004,380,4)
    s.halka('bez1','kol','l',.35,.85,.003,pa,240,14,.003,lambda v,h:.005*((v*5+h)%1),1,1.);s.halka('bez2','baldir','r',.35,.80,.003,pa,240,14,.003,lambda v,h:.005*((v*5+h)%1),1,1.)
    for x in 'lr': zincir(s,m['demir'],'kol',x,.90,.010,22)
    dis(s,kem,-.022,.0045,.012,6.86);dis(s,kem,.020,.0045,.020,6.78);yele(s,sac_mat('sacm',('2f3024','8b8d72'),26,3),r,70,.30,-.09,.10);tirnak(s,tr,.075);return s
def rahip():
    s=H(dict(kas=.96,kilo=.62,yas=.48),{**ASY,'eyebrows/eyebrows-angle-down':1.1,'chin/chin-width-incr':.8,'nose/nose-scale-horiz-incr':.6,'head/head-square':.4,'neck/neck-scale-horiz-incr':.8},kes=.4,c='8f7a66',kizar=-.1,kir=.3,kirli=.7,gogus_kil=0)
    goz_boya(s,'d8c0f0','7a30c0','100018');r=np.random.default_rng(99);m=malz();be=kum('beyaz','8f897c','b8b1a1',kirm=.35);si=kum('siyah','17151a','2b282f',kirm=.3);sa=kum('safran','8a5514','b57825',kirm=.35);de=der('deri','20160f','3a2a1c');kem=boya('boncukm','2a0f0a','4a1c12',12,(.2,.4),0,.3)
    s.salvar(be,(.012,.054,.090,.070,.042,.020,.012),buyu=.11);kaftan(s,si,sa);[s.etek(si,.02,.50,a0,a1,.016,.18,400,.014,.004,.02) for a0,a1 in((8,118),(122,238),(242,352))];s.kusak(sa,-.030,.050,.012,520,5);s.uc(sa,((.045,.40,.030,0.),(.02,.30,.026,1.)),0.);yol_serit(s,'cubbe',[[.15,0,s.J['Neck'][2]-.03],[.05,0,s.J['Spine2'][2]-.01],[-.10,0,s.wc[2]+.06]],.055,sa,.012,300)
    s.bez('kukuleta',be,lambda c:c[1]>5.6 and not(c[2]>.62 and abs(c[0])<.70 and 6.95<c[1]<7.62),.020,but=820,yum=26,kal=.004,dal=.003);s.atki(be,((-.040,.036,4),),420)
    nk=s.J['Neck']
    for i in range(26):
        w=i/26*2*np.pi;p,nn=s.L['ust'].find_nearest(Vector(nk+np.array([np.sin(w)*.15,-np.cos(w)*.15,-.09-.11*max(0,np.cos(w))])))[:2];p=np.array(p)+np.array(nn)*.014;o=torna('boncuk',[(0,-.018),(.012,-.014),(.018,0),(.012,.014),(0,.018)],kem,12);P=np.array([v.co for v in o.data.vertices]);o.data.vertices.foreach_set('co',(P+p).astype('f4').ravel());s.reg(o,'Spine2',34)
    for x in 'lr': s.halka('kolsargi','kol',x,.40,.97,.007,be,360,20,.003,lambda v,h:.0045*((v*6+h)%1),2,1.)
    s.sargi(be);s.ayakkabi(de,de);s.sakal(sac_mat('sakalm',('0f0b09','3a2c22'),30,8),r,1,(.001,0,0),0,0,.3,.03,34);glaive(s,m);return s
def karaoni():
    s=H(dict(kas=1.,kilo=.72,yas=.55),{**ASY,'head/head-age-incr':1.1,'eyebrows/eyebrows-angle-down':1.8,'eyebrows/eyebrows-trans-forward':1.6,'forehead/forehead-trans-forward':.9,'chin/chin-width-incr':1.5,'chin/chin-prognathism-incr':1.2,'nose/nose-scale-horiz-incr':1.2,'nose/nose-scale-depth-decr':.8,'nose/nose-flaring-incr':1.4,'cheek/l-cheek-bones-incr':1.6,'ears/l-ear-shape-pointed':1.6,'mouth/mouth-scale-horiz-incr':1.4,'head/head-square':1.2,'neck/neck-scale-horiz-incr':1.8,'armslegs/l-upperarm-muscle-incr':1.3,'armslegs/l-lowerarm-muscle-incr':1.2,'armslegs/l-hand-scale-incr':1.,'torso/torso-scale-horiz-incr':1.1,'torso/torso-muscle-dorsi-incr':1.},kes=1.2,c='2e2a2c',kizar=-.2,kir=.3,kirli=0,sakal=0,sac='0a0808',iz=True,gogus_kil=0)
    goz_boya(s,'ff5010','ffd040');r=np.random.default_rng(100);m=malz();de=der('deri','2a1712','4a2a20');kem=boya('kemik','6d2018','93382a',14,(.3,.5),0,.6,120,kirm=.4);ci=cila('cila','4a120e','6e2019');ip=kum('bag','16130f','2a241c',kirm=.3,d=50);ko=kum('koyu','1d1613','33261f',kirm=.5);fil=boya('fildisi','b9ab8c','d9ccb0',14,(.3,.5))
    s.salvar(ko,(.012,.056,.094,.072,.044,.020,.012),buyu=.12);etek_zirh(s,ci,ip,((-36,36),(44,136),(144,216),(224,316)),4,.32);s.kemer(de,-.050,.045,.026,.011,360);s.toka(m['demir'],.064,o=.048);[omuzlevha(s,ci,ip,x,5,70,.60,.030) for x in 'lr']
    for g in(-1,1): yol_serit(s,'kayis',[[g*.17,0,s.J['Neck'][2]-.05],[g*.02,0,s.J['Spine2'][2]-.03],[-g*.15,0,s.wc[2]+.06]],.024,de,.008 if g>0 else .015,200)
    for x in 'lr': s.halka('kolluk','kol',x,.10,.96,[.012+.007*(k%4==0) for k in range(18)],m['demir'],460,18,.006)
    baldirlik(s,m['demir'],de);b=on_nokta(s,.056,7.88);boynuz(s,kem,[b+[-.006,.026,-.012],b+[.050,.0,.010],b+[.115,-.030,.030],b+[.150,-.070,.090],b+[.140,-.090,.150]],.026);b=on_nokta(s,0.,7.98);boynuz(s,kem,[b+[0,.030,-.012],b+[0,-.012,.020],b+[0,-.020,.060],b+[0,.0,.100]],.015,0)
    dis(s,fil,.044,.0085,.028,6.74);dis(s,fil,.022,.0055,.012,6.76);yele(s,sac_mat('sacm',('140604','7a1c0c'),50,3),r,260,.36,.09,.02);s.sakal(sac_mat('sakalm',('140604','6a1a0c'),30,8),r,150,(.040,.034,.012),.14,0,1.0,.055,50,.02,.010);kanabo(s,m,'r',.78);kanabo(s,m,'l',.78);return s
# ==== bölge patronları
def gorak():
    s=H(dict(kas=1.,kilo=.84,yas=.75),{**ASY,'head/head-age-incr':.8,'eyebrows/eyebrows-angle-down':1.2,'eyebrows/eyebrows-trans-down':.6,'chin/chin-width-incr':.7,'chin/chin-prominent-incr':.8,'nose/nose-hump-incr':1.,'nose/nose-scale-vert-incr':.5,'cheek/l-cheek-bones-incr':1.,'cheek/l-cheek-volume-decr':.6,'neck/neck-scale-horiz-incr':1.4,'armslegs/l-upperarm-muscle-incr':.9,'armslegs/l-lowerarm-muscle-incr':.8,'armslegs/l-hand-scale-incr':.5,'torso/torso-scale-horiz-incr':.8},kes=.55,c='9a6d4c',kir=.2,kirli=.2,sac='8a8478',iz=True,gogus_kil=.1)
    r=np.random.default_rng(111);m=malz();ba=desenli(kum('bakir','5e2a16','824026',kirm=.35),s.M,sarmasik,'b58a4a');la=kum('lacivert','141f3d','23335a',kirm=.3);be=kum('beyaz','8f897c','b8b1a1',kirm=.35);de=der('deri','2a1a10','4a3020');al=boya('altin','7a5a20','a98440',14,(.25,.5),1,.4,160,0,'1c1208',.45,'e8c888')
    s.salvar(la,(.013,.060,.100,.080,.048,.023,.014),buyu=.13);kaftan(s,la,be,kol=2.2);y=yelek(s,ba,.52,.026,1.0,2.0,.03,1500,.007,16,3.);y.data.materials.append(al);y.modifiers['k'].material_offset_rim=1
    for a0,a1,l in((-24,24,.52),(32,146,.42),(152,208,.46),(214,328,.42)): e=s.etek(ba,.02,l,a0,a1,.022,.13,380,.010,.005,.02);e.data.materials.append(al);e.modifiers['k'].material_offset_rim=1
    s.kemer(de,-.050,.050,.030,.010,360);s.toka(al,.066,o=.052);s.halka('omuzluk','pazu','l',-.06,.34,[.044-.004*q for q in range(8)],m['demir'],280,8,.007,None,1,2.,None,.14);s.halka('omuzluk2','pazu','l',.24,.52,[.034-.003*q for q in range(6)],m['demir'],200,6,.006,None,1,2.,None,.13)
    s.halka('kancakol','kol','r',.10,1.04,[.012+.006*(k%4==0) for k in range(20)],m['demir'],480,20,.007);s.bileklik(de,de);s.sargi(be,t0=.18,tur=12,off=.006);s.ayakkabi(la,de,.02,440,.012)
    s.sakal(sac_mat('sakalm',('8a8478','d8d2c4'),34,8),r,60,(.050,.080,.010),.0,90,.30,.05,60,.075,.009);kanca_el(s,m,'r',1.45);yuv_kalkan(s,m,boya('kalkanm','6a3a16','8f5526',9,(.35,.6),.3,.7,120,0,'1a0f08',.5,'c89a5a'),'l',.30);return s
def daigo():
    s=H(dict(kas=1.,kilo=1.,yas=.42),{**ASY,'head/head-fat-incr':.6,'head/head-square':1.2,'eyebrows/eyebrows-angle-down':1.4,'eyebrows/eyebrows-trans-forward':.8,'chin/chin-width-incr':1.4,'chin/chin-prominent-incr':.8,'nose/nose-scale-horiz-incr':1.2,'neck/neck-scale-horiz-incr':1.8,'stomach/stomach-pregnant-incr':.45,'armslegs/l-upperarm-muscle-incr':1.4,'armslegs/l-lowerarm-muscle-incr':1.3,'armslegs/l-hand-scale-incr':1.,'torso/torso-scale-horiz-incr':1.2,'torso/torso-scale-depth-incr':.4},kes=.45,c='8a5e42',dov=d_kabile,kir=.4,kirli=.6,iz=True,gogus_kil=.7)
    r=np.random.default_rng(112);m=malz();de=der('deri','2b1c10','50361f');ye=kum('yesil','2b3a22','465a34',kirm=.4);bm=boya('bambu','6b6a2c','969242',10,(.35,.6),0,.6,140,0,'2a2410',.4,'c4bc78');ip=boya('ip','6b5a3c','8f7c56',20,(.85,.97),0,.9,220);po=boya('post','3a2a1c','5c4630',12,(.8,.97),0,.9,200,0,kirm=.4)
    s.salvar(ye,(.014,.062,.106,.084,.050,.024,.014),buyu=.13);[s.etek(po,-.02,l,a0,a1,.022,.10,340,.014,.009,.28) for a0,a1,l in((-34,34,.42),(42,138,.34),(146,214,.44),(222,318,.34))];s.kemer(de,-.060,.050,.028,.012,380);s.toka(m['demir'],.072,o=.054)
    # bambu göğüslük: dikey boğumlu çıtalar, iki halatla bağlı
    c0=s.J['Spine1']+up*-.02;R,D=s.kesit(c0,up,None,72,.30);R=gf(R,3,mode='wrap')
    for i in range(30):
        w=(i/30*72+.5)%72;j=int(w);d=D[j]
        if d[1]>.55 and False: continue
        zs=np.linspace(-.13,.19,14);L=[]
        for z in zs: c=c0+up*z;h=None;b=0
        q=[]
        for z in zs:
            c=c0+up*z;rr=0
            for T in s.agac():
                h=T.ray_cast(Vector(c+d*.32),Vector(-d),.32)
                if h[0] is not None: rr=max(rr,.32-h[3])
            q.append(rr)
        q=np.maximum(gf(np.array(q),2,mode='nearest'),.10);L=np.array([c0+up*z+d*(a+.024) for z,a in zip(zs,q)]);rb=.0185*(1+.14*(np.abs(((np.arange(14)*1.0+i%3)%4.5)-0)<.6));s.reg(s.boru('bambu',L,rb,bm,9,.8),'Spine1',110)
    for z in(-.08,.05,.155): s.serit('halat',[c0+up*(z+q) for q in np.linspace(-.010,.010,5)],[up]*5,.044,ip,'Spine1',150,.010,3.,lambda v,h:.004*np.sin(h*220+v*4),1,.30,None,(40,1))
    for g in(-1,1): yol_serit(s,'askı',[[g*.16,0,s.J['Neck'][2]-.05],[g*.14,0,s.J['Spine2'][2]+.02],[g*.13,0,s.J['Spine1'][2]+.10]],.026,de,.012,160)
    for x in 'lr': s.halka('kolluk','kol',x,.06,.96,[.016+.007*(k%4==0) for k in range(20)],de,500,20,.007);s.halka('omuzluk','pazu',x,-.08,.32,[.046-.004*q for q in range(8)],m['demir'],280,8,.008,None,1,2.,None,.14)
    baldirlik(s,m['demir'],de);s.ayakkabi(de,de,0,440,.014);yuz_maskesi(s,m['demir'],m['tunc'],True,.011);s.sac(sac_mat('sacm',('0c0a09','35281f'),60,3),ip,r,h=1.6);s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,0,.3,.03,50);kanabo(s,m,'r',1.32);return s
def kuro():
    s=H(dict(kas=1.,kilo=.46,yas=.36),{**ASY,'eyebrows/eyebrows-angle-down':1.2,'cheek/l-cheek-volume-decr':1.,'cheek/l-cheek-bones-incr':1.,'head/head-rectangular':.5,'chin/chin-prominent-incr':.6,'eyes/l-eye-corner2-up':.8,'neck/neck-scale-horiz-incr':.5,'torso/torso-muscle-dorsi-incr':.8,'armslegs/l-upperarm-muscle-incr':.5},kes=.7,c='a89686',kizar=-.2,kir=.05,kirli=.2,sac='d8d4d0',iz=True,gogus_kil=0)
    goz_boya(s,'c8a0ff','8020ff','100020');r=np.random.default_rng(113);m=malz();ci=cila('cila','0e0f16','20222e');mo=kum('mor','34164e','552a7a',kirm=.15,d=50);si=kum('siyah','0f0f14','1f1f27',kirm=.15);de=der('deri','141017','29212c');gu=boya('gumus','5a5c68','9a9caa',14,(.2,.4),1,.35,160,0,'14121a',.4,'e0e2f0');ty=tuy_mat('tuym','060609','28243a')
    s.salvar(si,(.011,.048,.080,.062,.038,.018,.012),buyu=.10);kaftan(s,si,mo);govde_zirhi(s,ci,mo,6,gu);etek_zirh(s,ci,mo,((30,86),(92,146),(214,268),(274,330)),6,.46);[s.etek(mo,.0,.62,a0,a1,.016,.12,360,.012,.004,.12) for a0,a1 in((-24,24),)];s.kusak(mo,-.02,.036,.024,460,5);s.toka(gu,.046,o=.046)
    [omuzlevha(s,ci,mo,x,6,70,.60,.030) for x in 'lr'];kol_zirh(s,ci,gu);baldir_zirh(s,ci,gu);s.ayakkabi(si,de);pelerin(s,si,1.10,.27,.09,.040,31,760);N=[];nk=s.J['Neck'];z0=s.J['LeftArm'][2]
    for i in range(230): u=r.uniform(-1,1);q=r.random();p,nn=s.L['ust'].find_nearest(Vector(np.array([u*.23,.10-.12*abs(u)**2,z0+.05-.17*q])))[:2];p=np.array(p)+np.array(nn)*.022;N.append((p,np.array([u*.9,.55,-.85])+r.normal(0,.10,3),np.array(nn),.8+.6*r.random()))
    tuyler(s,ty,N,.16,.028,'omuztuy','Spine2');yuz_maskesi(s,ci,gu,True,.010);b=on_nokta(s,.045,7.95);boynuz(s,gu,[b+[0,.012,-.004],b+[.040,.0,.030],b+[.085,.020,.080],b+[.105,.050,.150]],.013,halka=0);ck=s.V[:s.nb][(np.abs(s.V0[:s.nb,1]-7.85)<.12)].mean(0);s.serit('alinlik',[ck+up*z for z in np.linspace(-.016,.018,7)],[np.array([0,-.2,1.])]*7,[.007,.009,.010,.010,.010,.009,.007],gu,'Head',240,.004,2.,None,1,.2,[s.bvh])
    yele(s,sac_mat('sacm',('9a96a0','f0eef4'),70,3),r,320,.58,-.09,-.02);s.sakal(sac_mat('sakalm',('9a96a0','f0eef4'),30,8),r,1,(.001,0,0),0,0,.3,.03,40);katana(s,m,'r',1.0,1.25,gu);katana(s,m,'l',1.0,1.25,gu);return s
def ryuzen():
    s=H(dict(kas=1.,kilo=.66,yas=.60),{**ASY,'eyebrows/eyebrows-angle-down':1.1,'chin/chin-width-incr':.7,'neck/neck-scale-horiz-incr':.8,'torso/torso-scale-horiz-incr':.6,'armslegs/l-upperarm-muscle-incr':.6},kes=.4,c='8f6a4e',kir=.05,kirli=.2,gogus_kil=0)
    goz_boya(s,'ffb020','ff4000','200400');r=np.random.default_rng(114);m=malz();ye=cila('zumrut','0c2a24','1c4a40');al=boya('altin','8a6420','c39a48',14,(.2,.42),1,.35,160,0,'1c1208',.35,'f0d090');ip=kum('bag','a08a5a','c8b283',kirm=.15,d=50);si=kum('siyah','14171a','262b2e',kirm=.2);de=der('deri','201811','3a2d20');kz=kum('kizil','5a0f0c','7f1d18',kirm=.15);kem=boya('kemik','8a7a50','c0ad78',14,(.25,.45),0,.6,120,kirm=.4)
    s.salvar(si,(.012,.054,.090,.070,.042,.020,.013),buyu=.10);kaftan(s,si,al);govde_zirhi(s,ye,ip,7,al);etek_zirh(s,ye,ip,n=6,l=.40);s.kusak(kz,-.02,.034,.026,460,5);s.toka(al,.056,o=.050);s.uc(kz,((.05,.44,.030,0.),(.08,.36,.026,1.)),0.);[omuzlevha(s,ye,ip,x,7,74,.70,.034) for x in 'lr'];kol_zirh(s,ye,al);baldir_zirh(s,ye,al);s.ayakkabi(ye,de,.02);pelerin(s,kz,1.16,.31,.03,.044,41,800)
    # omuzlarda ejder pulları
    for g in(-1,1):
        for k in range(5): p=s.J[('Left' if g>0 else 'Right')+'Arm']+np.array([g*(-.05+.022*k),.02-.012*k,.075+.010*np.sin(k)]);s.reg(s.boru('diken',np.array([p,p+[g*.030,.020,.040],p+[g*.060,.050,.085]]),np.array([.020,.014,.001]),al,9),('Left' if g>0 else 'Right')+'Shoulder',60)
    h=mihfer(s,ye,ip,al,6,.004,20);b=np.array([.040,h['cy']-h['ry']*.55,h['zb']+.055]);boynuz(s,kem,[b,b+[.050,-.01,.050],b+[.110,.030,.095],b+[.140,.110,.150],b+[.130,.200,.230]],.026,but=320);b=np.array([.028,h['cy']-h['ry']*.2,h['zb']+.085]);boynuz(s,kem,[b,b+[.030,.020,.050],b+[.050,.070,.110],b+[.050,.140,.160]],.015)
    # miğferin önünde ejder başı
    c=np.array([0,h['cy']-h['ry']-.004,h['zb']+.040]);t=np.linspace(0,1,14);s.reg(s.boru('ejder',np.stack([0*t,c[1]+.03-.115*t,c[2]+.018+.030*np.sin(t*2.6)-.010*t],1),.030*(1-.55*t)*(1+.18*np.sin(t*9)),al,14),'Head',240)
    for g in(-1,1): s.reg(s.boru('ejderbiyik',np.array([c+[g*.012,-.070,.014],c+[g*.050,-.095,.010],c+[g*.080,-.075,.045],c+[g*.110,-.080,.050]]),np.array([.005,.004,.0025,.0006]),al,6),'Head',40);s.reg(s.boru('ejdergoz',np.array([c+[g*.018,-.026,.046],c+[g*.021,-.032,.049]]),.0065,m['kizil'],8),'Head',24)
    yuz_maskesi(s,cila('cilam','1a1c1c','30302c'),al,False,.011);dis(s,al,.026,.006,.020,6.72);s.sakal(sac_mat('sakalm',('9a917c','ece4d0'),34,8),r,1,(.001,0,0),0,110,.3,.03,4,.085,.011);katana(s,m,'r',1.32,1.6,al);return s
if __name__=='__main__':
    import traceback,pickle
    for a in sys.argv[1:]:
        S=sahne()
        try: s=globals()[a]();print('parca',len(s.par),round(time.time()-T0),flush=True);pickle.dump(dict(V=s.V,W=s.W,J=s.J,nb=s.nb,F=s.F,kiris=getattr(s,'kiris',None),kx=getattr(s,'kiris_x',None),G=s.G),open(f'/tmp/hyd/{a}.pkl','wb'));kisa(a,s)
        except Exception: traceback.print_exc();print('HATA',a,flush=True)
