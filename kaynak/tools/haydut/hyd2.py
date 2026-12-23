"""İkinci takım: çete reisi, Kara Sis Birliği, sürgün samuraylar, hortlak ve oniler."""
from hyd import *
from zirh import *
def tayt(s,mt,ko=(.008,.026,.040,.030,.020,.012,.009)): return s.salvar(mt,ko,buyu=.07)
def haydut():
    s=H(dict(kas=.86,kilo=.46,yas=.28),{**ASY,'eyebrows/eyebrows-angle-down':.6,'chin/chin-triangle':.5,'nose/nose-hump-incr':.8,'nose/nose-scale-vert-incr':.4,'cheek/l-cheek-volume-decr':1.,'head/head-rectangular':.4,'ears/l-ear-wing-incr':.7,'mouth/mouth-angles-down':.5},kes=.7,c='a07a55',kir=.5,kirli=.9,iz=True,gogus_kil=.2)
    r=np.random.default_rng(71);m=malz();hd=kum('hardal','6b4a1c','8d6a30',kirm=.5);ks=kum('kizil','5e1712','7f261d',kirm=.4);pn=kum('pantolon','2b2a28','403d38',kirm=.45);de=der('deri','2b1b12','4a3121');bz=kum('bez','6d6350','91866d',kirm=.65)
    tayt(s,pn);y=yelek(s,hd,.30,.012,1.0,2.3,.04,1300,.004,18,2.);y.data.materials.append(ks);y.modifiers['k'].material_offset_rim=1
    s.kusak(ks,-.02,.05,.004,520,4);s.uc(ks,((.05,.30,.030,0.),(.080,.22,.026,1.)),0.);s.kemer(de,.004,.028,.013,.004,180);s.toka(m['demir'],.020,o=.026,z=.016)
    for a0,a1 in((30,150),(210,330)): s.etek(hd,-.01,.20,a0,a1,.014,.07,260,.010,.003,.18)
    s.halka('kolsargi','kol','r',.20,.96,.004,bz,360,20,.003,lambda v,h:.005*((v*8+h)%1),2,1.);s.bileklik(de,de);s.sargi(bz);s.ayakkabi(de,de)
    s.bez('maske',ks,lambda c:5.75<c[1]<6.95-.12*min(1,abs(c[0])) and c[2]>-.45 and abs(c[0])<1.2,.006,but=560,yum=16,kal=.003);s.atki(ks,((-.022,.022,1),),380);yele(s,sac_mat('sacm',('0d0a08','3a2c20'),60,3),r,190,.13,.03);s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,0,.3,.03,34)
    balta(s,m,'r',.58,False,1.4);return s
def reis():
    s=H(dict(kas=1.,kilo=.70,yas=.50),{**ASY,'eyebrows/eyebrows-angle-down':1.,'eyebrows/eyebrows-trans-down':.5,'chin/chin-width-incr':.6,'chin/chin-prominent-incr':.7,'chin/chin-cleft-incr':.8,'nose/nose-hump-incr':1.,'cheek/l-cheek-volume-decr':.7,'head/head-square':.5,'neck/neck-scale-horiz-incr':.8,'mouth/mouth-angles-down':.6,'armslegs/l-upperarm-muscle-incr':.6,'torso/torso-scale-horiz-incr':.3},kes=.45,c='8d6246',dov=d_kabile,kir=.3,kirli=.9,iz=True,gogus_kil=.6)
    r=np.random.default_rng(72);m=malz();ks=kum('kizil','4d0f0d','751d17',kirm=.3);si=kum('siyah','17151a','2a272b',kirm=.3);de=der('deri','23140d','40281a');d2=der('deri2','4a2f1c','6d4a2e')
    s.salvar(si,(.013,.056,.092,.070,.042,.020,.013),buyu=.12);y=yelek(s,ks,.70,.014,.9,1.80,.03,1300,.007,18,3.);y.data.materials.append(m['tunc']);y.modifiers['k'].material_offset_rim=1;kurk(s,sac_mat('kurkm',('241a12','7a6248'),90,6),r,300,.062)
    for a0,a1 in((26,150),(154,206),(210,334)): e=s.etek(ks,.0,.34,a0,a1,.018,.12,300,.010,.004,.06);e.data.materials.append(m['tunc']);e.modifiers['k'].material_offset_rim=1
    s.kusak(si,-.04,.05,.005,480,4);s.kemer(d2,-.022,.028,.016,.007,300);s.toka(m['tunc'],.052,o=.034);[s.toka(m['tunc'],.018,x_,.003,o=.032,but=90) for x_ in(-.10,.10)]
    for x in 'lr': s.halka('kolluk','kol',x,.12,.95,[.012+.006*(k%3==0) for k in range(18)],de,480,18,.005,None,1,1.);[s.halka('bant','kol',x,t-.05,t+.05,.018,m['tunc'],90,5,.004) for t in(.22,.82)];s.halka('pazu','pazu',x,.52,.66,.006,m['tunc'],110,8,.004)
    baldirlik(s,de,m['tunc']);s.ayakkabi(de,de,.014);s.sac(sac_mat('sacm',('0c0a09','35281f'),60,3),ks,r,h=1.1);s.sakal(sac_mat('sakalm',('0f0b09','3a2c22'),30,8),r,190,(.030,.024,.010),.10,54,1.0,.050,34,.026,.008)
    pala(s,m,'r',.94);pala(s,m,'l',.94);return s
def lider():
    s=H(dict(kas=.92,kilo=.42,yas=.72),{**ASY,'head/head-age-incr':.9,'eyebrows/eyebrows-angle-down':.8,'chin/chin-triangle':.4,'nose/nose-scale-vert-incr':.6,'nose/nose-hump-incr':.6,'cheek/l-cheek-volume-decr':1.,'cheek/l-cheek-inner-decr':.6,'eyes/l-eye-height2-incr':.7,'head/head-rectangular':.4},kes=.45,c='95704f',kir=.2,kirli=.5,sac='6f6a62',iz=True,gogus_kil=.1)
    r=np.random.default_rng(73);m=malz();ye=kum('yesil','26331f','3d4d2d',kirm=.4);kr=kum('krem','8d8268','a99d80',kirm=.4);de=der('deri','2c1c12','4a3221');sm=boya('saman','8a6f3f','b39558',30,(.8,.96),0,.9,260,60,kirm=.4)
    tayt(s,kum('pantolon','3b3426','544b37'),(.010,.046,.074,.056,.034,.016,.011));kaftan(s,ye,kr)
    for a0,a1 in((10,120),(124,236),(240,350)): e=s.etek(ye,.02,.46,a0,a1,.016,.16,420,.013,.004,.03);e.data.materials.append(kr);e.modifiers['k'].material_offset_rim=1
    s.kusak(kr,-.030,.060,.012,520,5);s.uc(kr,((.050,.40,.030,0.),(.020,.32,.026,1.)),0.)
    s.omuz_=0
    for x in 'lr': s.halka('kolsargi','kol',x,.42,.97,.005,kr,360,20,.003,lambda v,h:.0045*((v*6+h)%1),2,1.)
    s.sargi(kr);s.ayakkabi(de,de);s.sac(sac_mat('sacm',('5a554e','c9c3b6'),60,3),ye,r);s.sakal(sac_mat('sakalm',('5a554e','cfc9bc'),34,8),r,120,(.060,.070,.010),.0,60,.34,.045,40,.034,.008)
    katana(s,m,'r',1.12,1.15);return s
def sis():
    s=H(dict(kas=.84,kilo=.42,yas=.25),{**ASY,'eyebrows/eyebrows-angle-down':.8,'cheek/l-cheek-volume-decr':.8,'head/head-oval':.4,'nose/nose-scale-horiz-decr':.2},kes=.4,c='8f7157',kir=.3,kirli=.3,gogus_kil=0)
    r=np.random.default_rng(74);m=malz();ko=kum('duman','25282e','3b4048',kirm=.35);k2=kum('duman2','15171b','25282d',kirm=.3);mo=kum('mor','3a2a4a','54406a',kirm=.3);de=der('deri','1b1512','33281f')
    tayt(s,k2);kaftan(s,ko,k2,kol=3.75);[s.etek(ko,.01,.26,a0,a1,.014,.10,280,.012,.004,.22) for a0,a1 in((6,96),(100,176),(184,260),(264,354))]
    s.kusak(mo,-.020,.046,.012,480,4);s.uc(mo,((.050,.36,.028,0.),),0.);s.kemer(de,.002,.026,.020,.004,160);yol_serit(s,'kayis',[[.13,0,s.J['Neck'][2]-.02],[.04,0,s.J['Spine2'][2]+.02],[-.11,0,s.wc[2]+.07]],.017,de,.010,160)
    for x in 'lr': s.halka('kolsargi','kol',x,.35,.97,.010,k2,380,22,.003,lambda v,h:.005*((v*8+h)%1),2,1.)
    s.sargi(k2);s.ayakkabi(de,de);s.bez('maske',k2,lambda c:5.75<c[1]<7.02-.10*min(1,abs(c[0])) and c[2]>-.45 and abs(c[0])<1.2,.006,but=520,yum=16,kal=.003);kukuleta(s,ko);s.atki(ko,((-.026,.032,2),(.0,.024,6)),620)
    s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,0,.3,.03,34);orak(s,m,'r');orak(s,m,'l');return s
def nisan():
    s=H(dict(kas=.72,kilo=.36,yas=.22),{**ASY,'eyebrows/eyebrows-angle-down':.5,'head/head-invertedtriangular':.5,'cheek/l-cheek-volume-decr':.9,'eyes/l-eye-corner2-up':.6},kes=.35,c='9d7f64',kir=.2,kirli=.2,gogus_kil=0)
    r=np.random.default_rng(75);m=malz();ma=kum('gece','1a2433','2b3a50',kirm=.3);gr=kum('gri','4a4d52','66696e',kirm=.4);k2=kum('duman2','14161b','24272d',kirm=.3);de=der('deri','2a1e17','483629')
    tayt(s,k2,(.008,.022,.034,.026,.018,.011,.009));kaftan(s,ma,gr);[s.etek(ma,.0,.20,a0,a1,.014,.07,240,.008,.004,.12) for a0,a1 in((14,116),(122,238),(244,346))]
    s.kusak(gr,-.024,.040,.012,460,5);s.kemer(de,-.004,.018,.020,.004,150);s.toka(m['demir'],.016,o=.036,z=.007);pelerin(s,ma,.92,.24,.05,.024,9)
    s.halka('omuzluk','pazu','l',-.02,.30,[.026-.004*q for q in range(8)],de,220,8,.006,None,1,2.,None,.12)
    for x in 'lr': s.halka('kolluk','kol',x,.30,.96,[.010+.003*(k%2) for k in range(14)],de,300,14,.004)
    baldirlik(s,de,m['demir']);s.ayakkabi(de,de);s.bez('maske',gr,lambda c:5.75<c[1]<7.02-.10*min(1,abs(c[0])) and c[2]>-.45 and abs(c[0])<1.2,.006,but=520,yum=16,kal=.003);kukuleta(s,ma,.020,.86,6.4);s.atki(ma,((-.024,.030,3),),420)
    s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,0,.3,.03,34);sadak(s,de,m,boya('tuy','1c1c20','3b3b42',20,(.6,.8),0,.3),r);yay(s,m,1.12);return s
def suikast():
    s=H(dict(kas=.82,kilo=.30,yas=.18),{**ASY,'eyebrows/eyebrows-angle-down':1.,'cheek/l-cheek-volume-decr':.8,'eyes/l-eye-corner2-up':.9,'head/head-oval':.6},kes=.45,c='a08468',kir=.1,kirli=.1,gogus_kil=0)
    r=np.random.default_rng(76);m=malz();si=kum('siyah','0f1014','1e2026',kirm=.15);ki=kum('kan','57100f','7c1c19',kirm=.2);de=der('deri','17110f','2c2320')
    tayt(s,si,(.006,.012,.016,.013,.010,.008,.007));u=yelek(s,si,.02,.008,.9,3.72,.02,1700,.003,10,2.)
    s.kusak(ki,-.022,.030,.006,460,5);s.uc(ki,((.060,.46,.024,0.),(.085,.38,.020,1.4)),0.);s.kemer(de,-.052,-.030,.012,.004,140)
    for g in(-1,1): yol_serit(s,'kayis',[[g*.12,0,s.J['Neck'][2]-.02],[0,0,s.J['Spine2'][2]-.0],[-g*.10,0,s.wc[2]+.06]],.013,de,.006 if g>0 else .011,150)
    for x in 'lr': s.halka('kolluk','kol',x,.10,.96,[.007+.0035*(k%2) for k in range(20)],de,420,20,.004);s.halka('kolplaka','kol',x,.30,.80,[.014,.018,.020,.020,.018,.014],m['demir'],160,6,.003);s.halka('pazu','pazu',x,.70,.80,.006,ki,100,6,.003,lambda v,h:.002*np.abs(np.sin(v*9+h*14)))
    s.sargi(si,tur=10);s.ayakkabi(si,de,0,420,.005);s.bez('maske',si,lambda c:c[1]>5.75 and not(c[2]>.7 and abs(c[0])<.72 and 6.98<c[1]<7.55),.006,but=760,yum=18,kal=.003)
    a=np.array([0,-.18,1.]);ck=s.V[:s.nb][(np.abs(s.V0[:s.nb,1]-7.80)<.12)].mean(0);s.serit('alinbag',[ck+up*z for z in np.linspace(-.013,.013,7)],[a]*7,.012,ki,'Head',240,.003,2.,None,1,.2,[s.bvh]);b=np.array([0,s.V[:s.nb][s.V0[:s.nb,1]>7.0][:,1].max()+.018,ck[2]])
    for g,l in((-1,.34),(1,.28)): t=np.linspace(0,1,16)[:,None];q=np.linspace(-1,1,7)[None];P=np.stack([b[0]+g*(.006+.040*t)+q*(.009+.008*t),b[1]+.045*np.sin(t*2.2)+.005*np.sin(q*3+t*8),np.broadcast_to(b[2]-l*t,(16,7))+0*q],-1);V,F,U=izgara(P);o=ekle('kuyruk',V,F,U,ki);o.modifiers.new('k','SOLIDIFY').thickness=.002;o.modifiers.new('s','SUBSURF').render_levels=1;s.reg(o,'kuyruk',70)
    s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,0,.3,.03,30);katana(s,m,'r',.50,1.05,m['demir']);katana(s,m,'l',.50,1.05,m['demir']);return s
def cellat():
    s=H(dict(kas=1.,kilo=.98,yas=.45),{**ASY,'neck/neck-scale-horiz-incr':1.4,'stomach/stomach-pregnant-incr':.35,'armslegs/l-upperarm-muscle-incr':1.,'armslegs/l-lowerarm-muscle-incr':.9,'armslegs/l-hand-scale-incr':.6,'torso/torso-scale-horiz-incr':.8},kes=.35,c='8c6a52',kir=.75,kirli=.9,iz=True,gogus_kil=1.)
    r=np.random.default_rng(77);m=malz();cv=kum('cuval','4a3c28','6b593d',kirm=.75,d=90);de=der('deri','20130d','3a2418');d2=der('deri2','3e2516','5e3c24');ko=kum('koyu','1f1b19','34302c',kirm=.5);ip=boya('ip','6b5a44','8d7a5e',10,(.8,.95),0,.8,400)
    s.salvar(ko,(.014,.060,.100,.080,.048,.022,.014),buyu=.12);e=s.etek(d2,.10,.66,-46,46,.020,.10,420,.006,.006,.10);s.etek(de,-.0,.30,60,150,.016,.08,240,.006,.005,.15);s.etek(de,-.0,.30,210,300,.016,.08,240,.006,.005,.15)
    s.kemer(de,-.045,.040,.026,.010,340);s.toka(m['demir'],.058,o=.044);
    for g in(-1,1): yol_serit(s,'kayis',[[g*.17,0,s.J['Neck'][2]-.05],[g*.02,0,s.J['Spine2'][2]-.03],[-g*.15,0,s.wc[2]+.06]],.026,de,.008 if g>0 else .015,220)
    s.toka(m['demir'],.040,0,s.J['Spine2'][2]-s.wc[2]-.03,o=.030,kemik='Spine2')
    for x in 'lr': s.halka('kolluk','kol',x,.08,.96,[.014+.006*(k%4==0) for k in range(18)],de,460,18,.006);zincir(s,m['demir'],'kol',x,.60,.026)
    s.halka('omuzluk','pazu','r',-.06,.30,[.040-.004*q for q in range(8)],m['demir'],260,8,.007,None,1,2.,None,.13);s.halka('omuzluk2','pazu','r',.20,.46,[.032-.003*q for q in range(6)],m['demir'],200,6,.006,None,1,2.,None,.13)
    baldirlik(s,de,m['demir']);s.ayakkabi(de,de,0,440,.012);cuval(s,cv,ip);s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,0,.3,.03,2);balta(s,m,'r',1.02,True,1.55);return s
def komutan():
    s=H(dict(kas=1.,kilo=.56,yas=.40),{**ASY,'eyebrows/eyebrows-angle-down':1.,'chin/chin-prominent-incr':.5,'cheek/l-cheek-volume-decr':.6,'head/head-square':.3,'neck/neck-scale-horiz-incr':.4},kes=.4,c='8f6c52',kir=.1,kirli=.3,iz=True,gogus_kil=0)
    r=np.random.default_rng(78);m=malz();ci=cila('cila','121318','24262e');mo=kum('mor','3d2358','5b3a7d',kirm=.2,d=60);si=kum('siyah','131318','24242b',kirm=.2);de=der('deri','1a1311','302520')
    s.salvar(si,(.010,.044,.072,.056,.034,.017,.012),buyu=.09);kaftan(s,si,mo);govde_zirhi(s,ci,mo,6);etek_zirh(s,ci,mo);s.kusak(mo,-.018,.030,.022,420,5);s.uc(mo,((.05,.34,.026,0.),(.075,.28,.022,1.)),0.)
    [omuzlevha(s,ci,mo,x) for x in 'lr'];kol_zirh(s,ci,mo);baldir_zirh(s,ci,mo);s.ayakkabi(si,de);pelerin(s,mo,.98,.25,.03,.034,12)
    yuz_maskesi(s,ci,m['tunc'],True,.010);b=on_nokta(s,.045,7.95);boynuz(s,m['celik'],[b+[0,.012,-.004],b+[.030,-.012,.030],b+[.052,-.010,.085],b+[.046,.012,.140]],.013);ck=s.V[:s.nb][(np.abs(s.V0[:s.nb,1]-7.85)<.12)].mean(0);s.serit('alinlik',[ck+up*z for z in np.linspace(-.020,.022,7)],[np.array([0,-.2,1.])]*7,[.007,.009,.010,.010,.010,.009,.007],ci,'Head',260,.004,2.,None,1,.2,[s.bvh])
    yele(s,sac_mat('sacm',('0a0908','2d2622'),60,3),r,230,.34,.02);s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,0,.3,.03,34);katana(s,m,'r',.98,1.2);return s
def samuray():
    s=H(dict(kas=.92,kilo=.50,yas=.38),{**ASY,'eyebrows/eyebrows-angle-down':.7,'chin/chin-width-incr':.3,'cheek/l-cheek-volume-decr':.4,'head/head-square':.3},kes=.4,c='9c7455',kir=.25,kirli=.6,iz=True,gogus_kil=0)
    r=np.random.default_rng(79);m=malz();ci=cila('cila','3a1512','5c241c');ip=kum('bag','8a7a52','ab9a6e',kirm=.35,d=50);la=kum('lacivert','1a2334','2b3850',kirm=.4);de=der('deri','2a1d15','463325')
    s.salvar(la,(.011,.048,.078,.060,.036,.018,.012),buyu=.10);kaftan(s,la,ip);govde_zirhi(s,ci,ip,6);etek_zirh(s,ci,ip);s.kusak(ip,-.018,.026,.022,380,4);[omuzlevha(s,ci,ip,x) for x in 'lr'];kol_zirh(s,m['demir'],de);baldir_zirh(s,m['demir'],de);s.sargi(ip,t0=.30,off=.003);s.ayakkabi(de,de)
    h=mihfer(s,ci,ip,m['tunc'],4);b=np.array([.012,h['cy']-h['ry']-.010,h['zb']+.020]);boynuz(s,m['tunc'],[b,b+[.030,-.014,.035],b+[.062,-.010,.090],b+[.078,.0,.150]],.010,halka=0);yuz_maskesi(s,ci,m['tunc'],True,.009);s.atki(la,((-.024,.020,2),),320)
    s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,0,.3,.03,34);katana(s,m,'r',.88);return s
def hortlak():
    s=H(dict(kas=.55,kilo=.02,yas=.85),{**ASY,'head/head-age-incr':1.,'eyebrows/eyebrows-angle-down':.9,'cheek/l-cheek-volume-decr':1.3,'cheek/l-cheek-inner-decr':1.2,'cheek/l-cheek-bones-incr':1.2,'eyes/l-eye-height2-incr':1.2,'nose/nose-scale-horiz-decr':.5,'nose/nose-volume-decr':.7,'chin/chin-triangle':.6,'mouth/mouth-scale-vert-decr':.6,'stomach/stomach-tone-incr':.8},kes=1.35,c='7c8573',kizar=-.5,kir=.9,kirli=.2,sac='3a3f3a',iz=True,gogus_kil=0,sakal=.2)
    goz_boya(s,'cfe6c0','e9ffd2');r=np.random.default_rng(80);m=malz();pas=boya('pasli','35302a','4f4439',9,(.55,.85),.7,.9,90,0,'1a120c',.6,'7a6a56','5e3419');bz=kum('kefen','5d5b4c','7d7a68',kirm=.8);ip=kum('bag','4a1c18','6a2f28',kirm=.6,d=50);de=der('deri','2b2018','463729')
    tayt(s,bz,(.008,.026,.036,.028,.020,.013,.009));[s.etek(bz,.0,l,a0,a1,.012,.08,220,.012,.003,sv) for a0,a1,l,sv in((-20,40,.42,.35),(52,120,.30,.3),(130,220,.46,.4),(236,318,.26,.5))];s.kusak(bz,-.02,.04,.004,440,5)
    govde_zirhi(s,pas,ip,5,z0=.030);omuzlevha(s,pas,ip,'l',4);etek_zirh(s,pas,ip,((32,82),(146,214),(278,322)),3,.20)
    for x,t in(('r',.92),('l',.70)): s.halka('kolsargi','kol',x,.25,t,.003,bz,360,20,.003,lambda v,h:.0055*((v*7+h)%1),2,1.)
    s.halka('pazusargi','pazu','r',.35,.80,.003,bz,240,12,.003,lambda v,h:.005*((v*4+h)%1),1,1.);s.sargi(bz,t0=.20,tur=9);s.ayakkabi(de,de,0,420,.004);yele(s,sac_mat('sacm',('2a2c28','8d9386'),46,3),r,210,.34,-.09,-.02);s.sakal(sac_mat('sakalm',('3a3d38','7d8377'),20,8),r,26,(.030,.040,.012),0,14,.3,.04,10,.024,.006)
    sadak(s,de,m,boya('tuy','3a3a34','5d5d52',20,(.6,.8),0,.3),r);yay(s,m,1.24);return s
def kmizrak():
    s=H(dict(kas=.96,kilo=.55,yas=.32),{**ASY,'eyebrows/eyebrows-angle-down':.8,'chin/chin-width-incr':.6,'nose/nose-scale-horiz-incr':.4,'head/head-rectangular':.5,'neck/neck-scale-horiz-incr':.5},kes=.4,c='946a4b',kir=.25,kirli=.8,gogus_kil=0)
    r=np.random.default_rng(81);m=malz();ci=cila('cila','7a1410','a3261b');ip=kum('bag','1c1a1c','302d30',kirm=.2,d=50);si=kum('siyah','1b1a1d','2e2c30',kirm=.35);de=der('deri','2a1a12','463021')
    s.salvar(si,(.011,.050,.082,.064,.038,.018,.012),buyu=.10);kaftan(s,si,ip,kol=3.0);govde_zirhi(s,ci,ip,5);etek_zirh(s,ci,ip,((-40,40),(46,134),(140,220),(226,314)),4,.28);s.kemer(de,-.014,.018,.024,.006,240);s.toka(m['tunc'],.034,o=.040);omuzlevha(s,ci,ip,'l',4,60,.42);omuzlevha(s,ci,ip,'r',4,60,.42);kol_zirh(s,ci,ip);baldir_zirh(s,ci,ip);s.ayakkabi(de,de)
    s.sapka(cila('cilas','1a1517','2f2629'),m['tunc'],.225,.105,-.05,ip=ip,sivri=1.25,kirik=.0);s.atki(ip,((-.022,.022,2),),320);s.sac(sac_mat('sacm',('0c0a09','35281f'),60,3),si,r,130,0);s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,60,(.018,.014,.006),0,44,.4,.035,34,.020,.007);kargi(s,m,'r');return s
def _post(ad,a,b,cz):
    mt=boya(ad,a,b,9,(.7,.95),0,.9,320,0,kirm=.3);T=mt.node_tree;N=T.nodes;B=N['Principled BSDF'];w=N.new('ShaderNodeTexWave');w.inputs['Scale'].default_value=9;w.inputs['Distortion'].default_value=6;w.inputs['Detail'].default_value=2;tc=N.new('ShaderNodeTexCoord');T.links.new(tc.outputs['Object'],w.inputs['Vector']);l=B.inputs['Base Color'].links[0].from_socket;x=N.new('ShaderNodeMix');x.data_type='RGBA';rm=N.new('ShaderNodeMapRange');rm.inputs[1].default_value=.62;rm.inputs[2].default_value=.70;T.links.new(w.outputs['Fac'],rm.inputs[0]);T.links.new(rm.outputs[0],x.inputs[0]);T.links.new(l,x.inputs[6]);x.inputs[7].default_value=(*[v**2.2 for v in hx(cz)],1);T.links.new(x.outputs[2],B.inputs['Base Color']);return mt
def oni():
    s=H(dict(kas=1.,kilo=.86,yas=.45),{**ASY,'head/head-age-incr':.9,'eyebrows/eyebrows-angle-down':1.6,'eyebrows/eyebrows-trans-forward':1.3,'forehead/forehead-trans-forward':.6,'chin/chin-width-incr':1.2,'chin/chin-prominent-incr':1.1,'chin/chin-prognathism-incr':.8,'nose/nose-scale-horiz-incr':1.6,'nose/nose-flaring-incr':1.,'nose/nose-base-up':.5,'cheek/l-cheek-bones-incr':1.3,'ears/l-ear-shape-pointed':1.2,'ears/l-ear-scale-incr':.6,'mouth/mouth-scale-horiz-incr':1.1,'mouth/mouth-angles-down':1.,'head/head-square':.8,'neck/neck-scale-horiz-incr':1.6,'armslegs/l-upperarm-muscle-incr':1.1,'armslegs/l-lowerarm-muscle-incr':1.1,'armslegs/l-upperarm-shoulder-muscle-incr':1.,'armslegs/l-hand-scale-incr':.9,'torso/torso-scale-horiz-incr':.9,'torso/torso-muscle-pectoral-incr':.7},kes=1.05,c='7a2b1e',kizar=.2,kir=.45,kirli=.2,iz=True,gogus_kil=.2,sac='1a0d0a')
    goz_boya(s,'e8c23a','b3420e','0a0402');r=np.random.default_rng(82);m=malz();po=_post('post','a8743a','c99755','1a120c');de=der('deri','23150e','3f2819');kem=boya('kemik','a8987a','cdbf9f',14,(.35,.6),0,.6,120,kirm=.5);ko=kum('koyu','241d1a','3a302b',kirm=.5)
    s.salvar(ko,(.012,.040,.050,.020,.010,.008,.008),paca=-2.6,buyu=.06,but=1500);[s.etek(po,-.01,l,a0,a1,.018,.09,340,.012,.007,sv) for a0,a1,l,sv in((-34,34,.44,.25),(40,140,.34,.2),(146,214,.42,.25),(220,320,.34,.2))];s.kemer(de,-.045,.045,.024,.010,360);s.toka(m['tunc'],.062,o=.042)
    for x in 'lr': s.halka('kolbilezik','kol',x,.55,.96,[.012+.007*(k%3==1) for k in range(12)],m['demir'],420,12,.007);s.halka('pazubilezik','pazu',x,.58,.74,.009,m['tunc'],160,8,.006);s.halka('ayakbilezik','baldir',x,.80,.95,[.012,.018,.018,.012],m['demir'],200,4,.007);zincir(s,m['demir'],'kol',x,.46,.012,28)
    b=on_nokta(s,.050,7.92);boynuz(s,kem,[b+[-.004,.022,-.012],b+[.016,-.012,.020],b+[.050,-.020,.075],b+[.056,.004,.145],b+[.036,.020,.190]],.021);dis(s,kem,.036,.0072,.023,6.78);dis(s,kem,.016,.005,.012,6.80)
    # boyunda iri boncuklar
    nk=s.J['Neck'];R,D=s.kesit(nk+up*-.035,np.array([0,-.5,1.]),[s.bvh],72,.17)
    for i in range(22): j=int(i/22*72);p=nk+up*-.035+D[j]*(R[j]+.02)-up*.045*max(0,-D[j][1]);p=s.yuzey(p,.015)[0];o=torna('boncuk',[(0,-.017),(.011,-.013),(.017,0),(.011,.013),(0,.017)],kem if i%4 else m['tunc'],12);P=np.array([v.co for v in o.data.vertices]);o.data.vertices.foreach_set('co',(P+p).astype('f4').ravel());s.reg(o,'Spine2',34)
    yele(s,sac_mat('sacm',('120a08','5a2a1a'),50,3),r,260,.30,.07);s.sakal(sac_mat('sakalm',('120a08','4a2216'),30,8),r,170,(.034,.030,.012),.16,30,1.1,.055,60,.022,.010);kanabo(s,m,'r',1.06);return s
def oni2():
    s=H(dict(kas=1.,kilo=.34,yas=.70),{**ASY,'head/head-age-incr':1.2,'head/head-scale-vert-incr':.6,'eyebrows/eyebrows-angle-down':1.8,'eyebrows/eyebrows-trans-forward':1.4,'chin/chin-triangle':1.,'chin/chin-prominent-incr':1.3,'nose/nose-hump-incr':1.6,'nose/nose-scale-vert-incr':1.,'nose/nose-point-down':1.,'cheek/l-cheek-bones-incr':1.6,'cheek/l-cheek-volume-decr':1.2,'ears/l-ear-shape-pointed':1.5,'ears/l-ear-scale-incr':1.2,'ears/l-ear-wing-incr':.8,'eyes/l-eye-corner2-up':1.2,'mouth/mouth-scale-horiz-incr':.8,'torso/torso-muscle-dorsi-incr':.9,'torso/torso-muscle-pectoral-incr':.8,'armslegs/l-lowerarm-muscle-incr':.8,'armslegs/l-hand-scale-incr':.8,'stomach/stomach-tone-incr':1.},kes=1.2,c='39505f',kizar=-.4,kir=.35,kirli=.1,dov=d_dalga,sac='b9c0c0',gogus_kil=0)
    goz_boya(s,'f0e9d8','e6f6ff','05080a');r=np.random.default_rng(83);m=malz();kem=boya('kemik','4a4038','6d6054',14,(.35,.6),0,.6,120,kirm=.4);si=kum('siyah','1a181c','2d2a30',kirm=.4);al=kum('altinsari','7a5a1e','a37f38',kirm=.35);de=der('deri','1f1613','382a23')
    s.salvar(si,(.012,.058,.096,.074,.044,.020,.012),buyu=.12);s.kusak(al,-.045,.050,.006,560,5);s.uc(al,((.0,.52,.060,0.),(.055,.40,.032,1.2)),0.);[s.etek(si,-.01,.24,a0,a1,.016,.08,260,.010,.004,.30) for a0,a1 in((44,150),(210,316))]
    for x in 'lr': s.halka('kolsargi','kol',x,.20,.96,.005,al,420,22,.003,lambda v,h:.006*((v*8+h)%1),2,1.);s.halka('pazubilezik','pazu',x,.50,.62,.008,m['celik'],140,6,.005);s.halka('ayakbilezik','baldir',x,.84,.96,[.012,.016,.016,.012],m['tunc'],180,4,.006)
    b=on_nokta(s,0.,7.95);boynuz(s,kem,[b+[0,.030,-.014],b+[0,-.020,.030],b+[0,-.034,.100],b+[0,-.006,.190],b+[0,.050,.250]],.026,0,but=260);dis(s,boya('disk','b9ab8c','d9ccb0',14,(.3,.5)),-.034,.0055,.017,6.93)
    # sırtta asılı halka: omuzdan dolanan şeritler
    c=s.J['Spine2']+np.array([0,.20,.10]);w=np.linspace(0,2*np.pi,60);L=np.stack([np.cos(w)*.30,.02*np.sin(w*3)+0*w,np.sin(w)*.30],1)+c;s.reg(s.boru('halo',L,.011,m['tunc'],10),'Spine2',360)
    for i in range(6): a=i/6*2*np.pi+.52;p=c+np.array([np.cos(a)*.30,0,np.sin(a)*.30]);o=torna('davul',[(0,-.030),(.034,-.028),(.044,-.012),(.044,.012),(.034,.028),(0,.030)],de if i%2 else m['tunc'],20);P=np.array([v.co for v in o.data.vertices]);o.data.vertices.foreach_set('co',(P[:,[0,1,2]]+p).astype('f4').ravel());s.reg(o,'Spine2',90)
    yele(s,sac_mat('sacm',('8d9494','e8ecea'),60,3),r,260,.42,.05);s.sakal(sac_mat('sakalm',('8d9494','e8ecea'),34,8),r,120,(.060,.060,.012),0,40,.36,.05,60,.040,.009);balta(s,m,'r',.98,False,1.7,m['celik']);return s
def general():
    s=H(dict(kas=1.,kilo=.62,yas=.50),{**ASY,'eyebrows/eyebrows-angle-down':1.,'chin/chin-width-incr':.5,'neck/neck-scale-horiz-incr':.6,'torso/torso-scale-horiz-incr':.4},kes=.4,c='8f6a4e',kir=.1,kirli=.3,gogus_kil=0)
    goz_boya(s,'e0b0a0','c2341a','120202');r=np.random.default_rng(84);m=malz();ci=cila('cila','15110f','2a221c');al=boya('altin','8a6420','c39a48',14,(.22,.45),1,.35,160,0,'1c1208',.4,'f0d090');ip=kum('bag','8c1812','b32c20',kirm=.15,d=50);si=kum('siyah','18151a','2b272c',kirm=.2);de=der('deri','20140f','3a261b')
    s.salvar(si,(.012,.052,.086,.066,.040,.019,.013),buyu=.10);kaftan(s,si,al);govde_zirhi(s,ci,ip,7,al);etek_zirh(s,ci,ip,n=5,l=.32);s.kusak(ip,-.018,.030,.024,420,5);s.toka(al,.044,o=.046);[omuzlevha(s,ci,ip,x,6,72,.62,.030) for x in 'lr'];kol_zirh(s,ci,al);baldir_zirh(s,ci,al);s.ayakkabi(ci,de);pelerin(s,ip,1.08,.29,.02,.040,21,760)
    h=mihfer(s,ci,ip,al,6,.003,20);b=np.array([.014,h['cy']-h['ry']-.012,h['zb']+.022]);boynuz(s,al,[b,b+[.045,-.020,.040],b+[.105,-.016,.105],b+[.120,.006,.190],b+[.085,.022,.255]],.014,halka=0,but=240);w=np.linspace(0,2*np.pi,40)[:-1];levha(s,'gunes',[np.stack([np.cos(w)*q*(1+.10*np.cos(w*12)*(q>.03)),np.full(39,b[1]-.010+.004*(q>.03)),b[2]+.030+np.sin(w)*q*(1+.10*np.cos(w*12)*(q>.03))],1) for q in(.001,.014,.022,.034)],al,'Head',160,.004,True);yuz_maskesi(s,cila('cilam','5a1410','7c2219'),al,False,.011);dis(s,al,.020,.005,.018,6.72)
    s.atki(si,((-.026,.022,2),),320);s.sakal(sac_mat('sakalm',('8d9494','e8ecea'),34,8),r,1,(.001,0,0),0,70,.3,.03,4,.050,.010);katana(s,m,'r',1.18,1.35,al);return s
def kisa(ad,s):
    s.ob.modifiers.clear();s.ob.modifiers.new('s','SUBSURF').render_levels=2;bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/hyd/{ad}.blend');z0,z1=s.V[:s.nb,2].min(),s.V[:s.nb,2].max();m=(z0+z1)/2;isiklar(m+.2);cek(f'/tmp/hyd/{ad}_1.jpg',(1.7,-5.0,.35),(0,0,.05),82,520,760,10);cek(f'/tmp/hyd/{ad}_3.jpg',(-2.4,4.4,.35),(0,0,.05),82,520,760,8)
    from PIL import Image
    I=Image.new('RGB',(1040,760));[I.paste(Image.open(f'/tmp/hyd/{ad}_{i}.jpg'),(x,0)) for i,x in((1,0),(3,520))];I.save(f'/tmp/hyd/{ad}.jpg',quality=88);print('BITTI',ad,round(time.time()-T0),flush=True)
if __name__=='__main__':
    import traceback,pickle
    for a in sys.argv[1:]:
        S=sahne()
        try: s=globals()[a]();print('parca',len(s.par),round(time.time()-T0),flush=True);pickle.dump(dict(V=s.V,W=s.W,J=s.J,nb=s.nb,F=s.F,kiris=getattr(s,'kiris',None),kx=getattr(s,'kiris_x',None),G=s.G),open(f'/tmp/hyd/{a}.pkl','wb'));kisa(a,s)
        except Exception: traceback.print_exc();print('HATA',a,flush=True)
