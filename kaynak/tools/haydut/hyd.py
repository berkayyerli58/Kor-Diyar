import os
import sys;from silah import *
ASY={'cheek/l-cheek-bones-incr':.7,'head/head-age-incr':.35}
def okcu():
    s=H(dict(kas=1.,kilo=.58,yas=.34),{**ASY,'eyebrows/eyebrows-angle-down':.7,'chin/chin-width-incr':.4,'chin/chin-prominent-incr':.25,'nose/nose-scale-horiz-incr':.35,'cheek/l-cheek-volume-decr':.45,'eyes/l-eye-height2-incr':.9,'head/head-square':.25,'armslegs/l-lowerarm-muscle-incr':.35,'armslegs/l-upperarm-shoulder-muscle-incr':.3,'mouth/mouth-angles-down':.35,'neck/neck-scale-horiz-incr':.3},kes=.62,c='94694f',dov=d_kabile,kir=.32,kirli=.9,iz=True)
    r=np.random.default_rng(4);m=malz();kz=boya('kizil','571612','7a231b',7,(.82,.95),0,.5,300,120,kirm=.40,sheen=.2);de=boya('deri','2f1d12','4e3220',9,(.42,.72),0,.8,260,0,'120b07',.5,'8a6440');d2=boya('deri2','3d2717','5d3e27',9,(.45,.75),0,.8,240,0,'120b07',.45,'97714a');ip=boya('ip','6b5a44','8d7a5e',10,(.8,.95),0,.8,400)
    s.salvar(boya('pantolon','2c211a','3d2f25',6,(.80,.95),0,.45,300,140,kirm=.45,sheen=.15));s.kusak(kz);s.kemer(de);s.toka(m['tunc'],o=.020);s.uc(kz);s.atki(kz);s.bileklik(de,d2,ip)
    for x in 'lr': s.halka('pazu','pazu',x,.60,.68,.003,kz,110,6,.003,lambda v,h:.002*np.abs(np.sin(v*9+h*14)))
    s.sargi(d2);s.ayakkabi(de,d2)
    s.sac(sac_mat('sacm',('0c0a09','3a2c22'),60,3),kz,r);s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),34,8),r)
    sadak(s,de,m,boya('tuy','8a7f6c','c4b69c',20,(.6,.8),0,.3),r);yay(s,m);return s
def kum(ad,a,b,**k): return boya(ad,a,b,k.pop('o',7),(.80,.96),0,.5,300,k.pop('d',130),kirm=k.pop('kirm',.42),sheen=.15,**k)
def der(ad,a,b,**k): return boya(ad,a,b,9,(.42,.74),0,.8,250,0,'120b07',.5,k.pop('as_','8a6440'))
def desenli(mt,M,fn,renk,S=2048):
    """Kumaşın üstüne gövde uzayında işleme boyar."""
    P,_=harita(M,S);A=np.dstack([np.ones((S,S,3),'f4')*hx(renk),np.clip(fn(P),0,1)]);T=mt.node_tree;N=T.nodes;t=N.new('ShaderNodeTexImage');t.image=resim(mt.name+'_ds',A);B=N['Principled BSDF'];l=B.inputs['Base Color'].links[0];m=N.new('ShaderNodeMix');m.data_type='RGBA';T.links.new(t.outputs[1],m.inputs[0]);T.links.new(l.from_socket,m.inputs[6]);T.links.new(t.outputs[0],m.inputs[7]);T.links.new(m.outputs[2],B.inputs['Base Color']);return mt
def sarmasik(P):
    """Kıvrılan dal ve yaprak işlemesi (özgün)."""
    x,y,z=np.abs(P[...,0]),P[...,1],P[...,2];o=np.zeros_like(x);yan=np.arctan2(x,z*np.sign(z+1e-6)*np.sign(z)+0*z)
    for k,(y0,a,f) in enumerate(((1.9,1.0,0),(3.0,1.15,1.7),(4.1,1.05,3.1),(.9,1.1,4.4))):
        cx=1.12+.14*np.sin(f);dx,dy=(x-cx),(y-y0);r=np.hypot(dx,dy);th=np.arctan2(dy,dx)+f;sp=np.abs(((th/(2*np.pi)+np.log(r*3+1e-3)*.55)%1)-.5)*r*1.6;o=np.maximum(o,ss(.050,.024,sp)*ss(.60,.52,r)*ss(.02,.06,r));lf=np.abs(np.sin(th*3+r*6));o=np.maximum(o,ss(.90,.97,lf)*ss(.40,.46,r)*ss(.62,.56,r))
    return o*(np.abs(P[...,0])<2.0)
def yelek(s,mt,ac=.42,off=.010,alt=1.0,kol=1.62,buyu=.03,but=1300,kal=.005,kare=22,bend=2.):
    fn=lambda c:alt<c[1]<6.05 and abs(c[0])<(kol+.10*(c[1]<3.2)*3) and not(c[2]>.15 and abs(c[0])<ac+.16*max(0,c[1]-4.3)) and not(c[1]>5.35 and abs(c[0])<.72) and not(abs(c[0])>2.4 and c[1]<2.1)
    u,F,U=s.bolge(fn);P=kenar_duz(s.V[u]+s.N[u]*off,F)
    for i,p_ in enumerate(P):
        l,m_=s.yuzey(p_);h=(p_-l)@m_
        if h<off: P[i]=p_+m_*(off-h)
    o=ekle('yelek',P,F,U,mt);y=s.V0[u][:,1];x=np.abs(s.V0[u][:,0]);s.simule(o,[float(np.clip(ss(4.0,4.9,y[i]),0,1)) for i in range(len(u))],kare,buyu,bend,.6,0,None);q=o.modifiers.new('k','SOLIDIFY');q.thickness=kal;q.offset=1;o.modifiers.move(1,0);s.katman('ust',o);return s.reg(o,'oto',but)
def yol_serit(s,ad,pts,w,mt,off=.010,but=140,kemik='oto',kal=.005):
    """Noktalardan geçen, yüzeye yatan şerit (yaka, kayış)."""
    pts=np.array(pts);n=40;t=np.linspace(0,len(pts)-1,n);L=gf(np.stack([np.interp(t,range(len(pts)),pts[:,j]) for j in range(3)],1),3,axis=0,mode='nearest');P=np.zeros((n,5,3));T_=un(np.gradient(L,axis=0))
    for i in range(n):
        q=L[i];b=None
        for T in s.agac():
            h=T.ray_cast(Vector((q[0],q[1]-.5,q[2])) if ad!='arka' else Vector((q[0],q[1]+.5,q[2])),Vector((0,1 if ad!='arka' else -1,0)),1.)
            if h[0] is not None and (b is None or (h[0][1]<b[0][1])): b=h
        p=np.array(b[0]) if b else q;nn=np.array(b[1]) if b else np.array([0,-1,0]);nn=nn*np.sign(nn@np.array([0,-1. if ad!='arka' else 1,0])+1e-9);x=un(np.cross(T_[i],nn));P[i]=[p+nn*(off-.004*abs(k)**2)+x*w*k for k in np.linspace(-1,1,5)]
    P=gf(P,2,axis=0,mode='nearest');V,F,U=izgara(P);o=ekle(ad,V,F,np.array(U)*[1,8],mt);q=o.modifiers.new('k','SOLIDIFY');q.thickness=kal;o.modifiers.new('s','SUBSURF').render_levels=1;return s.reg(o,kemik,but)
def kaftan(s,mt,ic,but=2000,kol=3.75,buyu=.05,genis=.022):
    fn=lambda c:.95<c[1]<6.05 and abs(c[0])<kol and not(c[1]>5.45 and abs(c[0])<.72) and not(c[0]<4 and abs(c[0])>2.6 and c[1]<.6)
    u,F,U=s.bolge(fn);x=np.abs(s.V0[u][:,0]);y=s.V0[u][:,1];P=s.V[u]+s.N[u]*(.011+genis*ss(2.0,3.6,x))[:,None];P=kenar_duz(P,F,12);o=ekle('kaftan',P,F,U,mt);k=s.acik(F);s.simule(o,[1. if (y[i]>5.1 and x[i]<1.2) or (i in k and x[i]>3) or y[i]<1.05 else .12 for i in range(len(u))],30,buyu,.6,.4,.003,'ust');s.reg(o,'oto',but);nk=s.J['Neck'];b=s.wc+up*.05
    for sg in(1,-1): yol_serit(s,'yaka',[[sg*.060,0,nk[2]+.030],[sg*.052,0,nk[2]-.03],[sg*.010,0,nk[2]-.13],[-sg*.05,0,b[2]+.13],[-sg*.095,0,b[2]+.02]],.019,ic,.006 if sg>0 else .012,150)
def baldirlik(s,mt,mt2,but=420):
    s.bez('baldirlik',mt,lambda c:-6.95<c[1]<-4.35 and c[2]>-.05+.0*c[1] and abs(c[0])<3,.012,'oto',but,10,.005,0.,1)
    for x in 'lr': [s.halka('kayis','baldir',x,t-.03,t+.03,.012,mt2,70,4,.003) for t in(.48,.82)]
def d_dalga(P):
    """Göğüs ve sırtta dalga kıvrımları (özgün)."""
    x,y,z=P[...,0],P[...,1],P[...,2];a=np.abs(x);o=d_kabile(P)*0;
    for cx,cy,r0,f in ((1.05,4.35,.62,.3),(.62,3.75,.44,2.),(1.35,3.55,.42,4.),(.75,4.85,.34,5.1)): dx,dy=a-cx,y-cy;r=np.hypot(dx,dy);th=np.arctan2(dy,dx)+f;q=((th/(2*np.pi)-np.log(r+1e-3)*.42)%1);w=.13*ss(.02,.3,r);o=np.maximum(o,ss(w,w*.7,np.abs(q-.5)*r*1.5)*ss(r0,r0*.9,r)*ss(.02,.05,r))
    return np.maximum(o*ss(5.3,5.1,y)*ss(2.9,3.1,y),d_kabile(P))
def satir_():
    s=H(dict(kas=1.,kilo=.74,yas=.42),{**ASY,'eyebrows/eyebrows-angle-down':1.,'eyebrows/eyebrows-trans-down':.4,'chin/chin-width-incr':.8,'chin/chin-prominent-incr':.5,'nose/nose-scale-horiz-incr':.9,'nose/nose-hump-incr':.5,'eyes/l-eye-height2-incr':.6,'head/head-square':.7,'head/head-fat-incr':.3,'neck/neck-scale-horiz-incr':.8,'mouth/mouth-angles-down':.6,'mouth/mouth-scale-horiz-incr':.5},kes=.45,c='855a41',kir=.55,kirli=1.,iz=True,gogus_kil=.9)
    r=np.random.default_rng(11);m=malz();kz=kum('kizil','6a1a14','8a2a1e');de=der('deri','2a1a11','473020');d2=der('deri2','3a2618','573a26');bz=kum('bez','6d6350','91866d',kirm=.65);pn=kum('pantolon','2f3520','434a2c',kirm=.5)
    s.salvar(pn,(.012,.056,.095,.072,.042,.020,.012),buyu=.13);s.kemer(de,-.040,.045,.007,.008,320);s.toka(m['tunc'],.048,o=.021);s.etek(der('deri3','35221a','50362a'),-.02,.20,24,96,.014,.05,170,.004,.004,.12);s.etek(der('deri3','35221a','50362a'),-.02,.20,-96,-24,.014,.05,170,.004,.004,.12);s.etek(de,-.02,.17,128,232,.014,.05,170,.004,.004,.10);s.uc(kz,((.0,.33,.045,.6),),0.);s.atki(kz)
    for x in 'lr': s.halka('kolsargi','kol',x,.05,.96,.004,bz,520,26,.003,lambda v,h:.0050*((v*9+h)%1)+.001*np.sin(h*25+v*40),2,1.);s.halka('bant','kol',x,.72,.86,.012,de,90,5,.004)
    s.sargi(bz);s.ayakkabi(de,d2);s.bandana(kz);s.sakal(sac_mat('sakalm',('0f0b09','3a2a20'),30,8),r,230,(.030,.022,.012),.18,54,1.12,.05,34,.022,.0085)
    satir(s,m);return s
def pence_():
    s=H(dict(kas=.98,kilo=.42,yas=.22),{**ASY,'eyebrows/eyebrows-angle-down':1.,'chin/chin-triangle':.4,'chin/chin-prominent-incr':.3,'cheek/l-cheek-volume-decr':.9,'cheek/l-cheek-inner-decr':.5,'eyes/l-eye-height2-incr':.7,'eyes/l-eye-corner2-up':.5,'nose/nose-scale-horiz-incr':.1,'head/head-oval':.4,'mouth/mouth-angles-down':.6},kes=.75,c='9b7152',dov=d_dalga,kir=.22,kirli=.35,iz=True,gogus_kil=.0)
    r=np.random.default_rng(21);m=malz();kz=kum('kizil','571612','7a231b');de=der('deri','2a1a12','443022');lc=kum('lacivert','171d33','252e4c',kirm=.35);ko=kum('koyu','1b1a1c','2b2a2d')
    s.salvar(lc,(.010,.040,.066,.052,.032,.016,.011),buyu=.10);s.kusak(kz,.0,.066,.004,520,4);s.uc(kz,((.050,.36,.026,0.),(.075,.28,.024,1.)),.02);s.kemer(de,.012,.034,.012,.004,180);s.toka(m['demir'],.022,o=.026,z=.022)
    s.etek(lc,-.005,.22,60,140,.014,.07,240,.010,.003,.25);s.etek(lc,-.005,.22,220,300,.014,.07,240,.010,.003,.25)
    for x in 'lr':
        s.halka('zirhkol','kol',x,.10,.90,[.010+.004*(k%2) for k in range(16)],m['demir'],520,16,.004,None,1,1.);[s.halka('bant','kol',x,t-.05,t+.05,.018,de,80,4,.003) for t in(.24,.76)];s.halka('pazu','pazu',x,.56,.74,.003,kz,200,14,.003,lambda v,h:.0045*((v*4+h)%1),1)
    s.sargi(ko);s.ayakkabi(ko,de);tb=r;s.sac(sac_mat('sacm',('0b0909','35281f'),60,3),kz,r,h=1.15);c0=1;s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,46,(.016,.016,.004),0,30,.24,.03,34,.024,.006)
    a=s;n=7;ck=s.V[:s.nb][(np.abs(s.V0[:s.nb,1]-7.75)<.12)].mean(0);s.serit('alinbag',[ck+up*z for z in np.linspace(-.014,.014,n)],[np.array([0,-.22,1.])]*n,.004,kz,'Head',240,.003,2.,None,1,.2,[s.bvh]);pence(s,m,de);return s
def yagma():
    s=H(dict(kas=1.,kilo=.50,yas=.30),{**ASY,'eyebrows/eyebrows-angle-down':.8,'chin/chin-width-incr':.3,'chin/chin-prominent-incr':.5,'chin/chin-cleft-incr':.4,'nose/nose-scale-horiz-decr':.2,'nose/nose-hump-incr':.4,'cheek/l-cheek-volume-decr':.6,'eyes/l-eye-height2-incr':.6,'head/head-rectangular':.5,'neck/neck-scale-horiz-incr':.2},kes=.60,c='9c6e50',kir=.20,kirli=1.1,gogus_kil=.25)
    r=np.random.default_rng(31);m=malz();lc=kum('lacivert','141d36','222f50',kirm=.42);de=der('deri','33201a','4f362a');d2=der('deri2','3f2b1d','5f442f');kr=desenli(kum('krem','8f8468','ab9f81',kirm=.48,d=160),s.M,sarmasik,'4a5a34');bo=kum('bordur','24352c','34483b')
    s.salvar(lc,(.012,.054,.090,.070,.042,.020,.012),buyu=.12);s.kusak(lc,-.01,.055,.003,420,4);y=yelek(s,kr,.44);y.data.materials.append(bo);y.modifiers['k'].material_offset_rim=1
    for a0,a1 in((24,150),(210,336)): e=s.etek(kr,.02,.27,a0,a1,.016,.10,460,.010,.004,.05);e.data.materials.append(bo);e.modifiers['k'].material_offset_rim=1
    s.kemer(de,-.022,.052,.014,.006,320);s.toka(m['tunc'],.050,o=.032,z=.015);s.toka(m['tunc'],.022,.085,.015,o=.028,but=150);s.toka(m['tunc'],.022,-.085,.015,o=.028,but=150);s.bileklik(de,d2)
    baldirlik(s,m['demir'],de);s.sargi(d2,'baldir',.44,.99,6,300);s.ayakkabi(de,d2,.012);s.sac(sac_mat('sacm',('0c0a09','35281f'),60,3),lc,r,150,0);s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.004,0,0),0,38,.3,.02,34,.015,.0055)
    s.sapka(hasir_mat('hasir','a5844f','c3a468'),der('kenar','4b3520','6b4e30'),.265,.125,-.13,ip=de,sivri=1.0);pala(s,m,b=1.);return s
def gurz():
    s=H(dict(kas=1.,kilo=.80,yas=.45),{**ASY,'eyebrows/eyebrows-angle-down':1.,'chin/chin-width-incr':1.,'chin/chin-prominent-incr':.6,'nose/nose-scale-horiz-incr':1.,'eyes/l-eye-height2-incr':.4,'head/head-square':.9,'head/head-fat-incr':.4,'neck/neck-scale-horiz-incr':1.2,'armslegs/l-upperarm-muscle-incr':.7,'armslegs/l-lowerarm-muscle-incr':.8,'armslegs/l-upperarm-shoulder-muscle-incr':.8,'armslegs/l-hand-scale-incr':.5,'torso/torso-scale-horiz-incr':.6},kes=.45,c='80553c',dov=d_kabile,kir=.45,kirli=1.1,iz=True,gogus_kil=.8)
    r=np.random.default_rng(41);m=malz();lc=kum('lacivert','161f3a','25304f',kirm=.42);de=der('deri','2b1b12','4a3121');d2=der('deri2','1e1410','33231a');d3=der('deri3','3b2718','5a3e28')
    s.salvar(lc,(.014,.062,.110,.085,.050,.024,.014),buyu=.13,paca=-5.0);y=yelek(s,de,.62,.014,1.0,1.70,.02,1300,.008,18,6.);y.data.materials.append(d2);y.modifiers['k'].material_offset_rim=1
    for a0,a1,l in((22,74,.30),(80,132,.28),(138,222,.27),(228,280,.28),(286,338,.30)): e=s.etek(d3,.0,l,a0,a1,.018,.09,190,.003,.006,.10)
    s.kemer(d2,-.045,.055,.016,.009,340);s.toka(m['tunc'],.066,o=.036);[s.halka('omuzluk','pazu',x,-.02+.13*k,.20+.13*k,[.030-.006*q for q in range(6)],d3 if k%2 else de,170,6,.006,None,1,2.,None,.12) for x in 'lr' for k in range(2)]
    for x in 'lr': s.halka('kolsargi','kol',x,.10,.95,.006,de,420,14,.006,None,1,1.);[s.halka('bant','kol',x,t-.05,t+.05,.016,d2,80,4,.004) for t in(.22,.52,.82)];s.halka('demirbaldir','baldir',x,.26,1.0,[.018+.012*(1-q/13)+.005*(q%4==0) for q in range(14)],m['demir'],420,14,.006,None,1,2.,None,.14)
    s.ayakkabi(m['demir'],d2,0,460,.012);s.sakal(sac_mat('sakalm',('0f0b09','3a2c22'),30,8),r,240,(.036,.030,.012),.18,54,1.12,.055,34,.024,.009);s.sac(sac_mat('sacm',('0c0a09','35281f'),60,3),de,r,130,0)
    s.sapka(hasir_mat('hasir','6e5a3c','8f774f'),der('kenar','3a2918','574028'),.32,.17,-.10,ip=d2,sivri=1.08,kirik=.010);kanabo(s,m);return s
def mizrak():
    s=H(dict(kas=1.,kilo=.88,yas=.48),{**ASY,'eyebrows/eyebrows-angle-down':1.,'eyebrows/eyebrows-trans-down':.6,'chin/chin-width-incr':.9,'chin/chin-prominent-incr':.8,'nose/nose-scale-horiz-incr':.7,'nose/nose-hump-incr':.7,'eyes/l-eye-height2-incr':.5,'head/head-square':.6,'head/head-fat-incr':.6,'neck/neck-scale-horiz-incr':1.4,'mouth/mouth-angles-down':.8,'armslegs/l-upperarm-muscle-incr':.9,'armslegs/l-lowerarm-muscle-incr':.9,'armslegs/l-upperarm-shoulder-muscle-incr':.9,'armslegs/l-hand-scale-incr':.5,'torso/torso-scale-horiz-incr':.7},kes=.5,c='946548',dov=d_dalga,kir=.40,kirli=.9,iz=True,gogus_kil=.6)
    r=np.random.default_rng(61);m=malz();pas=kum('pas','5a2d1a','7b4426',kirm=.48);kr=kum('kara','1c1a1b','2f2c2c',kirm=.4);pn=kum('pantolon','3a3127','564a3a',kirm=.48);de=der('deri','2b1b12','4a3121');d2=der('deri2','3d2a1b','5b412b');bz=kum('bez','6d6350','91866d',kirm=.6)
    s.salvar(pn,(.014,.064,.112,.088,.052,.024,.014),buyu=.14);y=yelek(s,pas,.66,.014,1.0,1.95,.03,1300,.007,20,3.);y.data.materials.append(kr);y.modifiers['k'].material_offset_rim=1
    for a0,a1 in((40,150),(210,320)): e=s.etek(pas,.0,.24,a0,a1,.018,.09,300,.008,.005,.08);e.data.materials.append(kr);e.modifiers['k'].material_offset_rim=1
    s.kusak(kr,-.050,.075,.006,520,4);s.kemer(d2,-.030,.040,.018,.007,320);s.uc(kr,((.050,.34,.036,0.),(.085,.26,.032,1.1)),-.02);s.halka('omuzluk','pazu','l',-.02,.22,[.030-.006*q for q in range(6)],d2,180,6,.006,None,1,2.,None,.12);s.halka('omuzluk','pazu','l',.13,.36,[.025-.004*q for q in range(6)],de,170,6,.006,None,1,2.,None,.12)
    for x in 'lr': s.halka('kolsargi','kol',x,.30,.96,.004,bz,420,20,.003,lambda v,h:.0050*((v*7+h)%1),2,1.);s.halka('bant','kol',x,.10,.26,.014,de,110,5,.005)
    s.sargi(bz);s.ayakkabi(de,d2,.012);s.sakal(sac_mat('sakalm',('0f0b09','3a2c22'),30,8),r,60,(.030,.022,.008),.0,54,.34,.055,34,.030,.009)
    glaive(s,m);return s
def maske():
    s=H(dict(kas=.80,kilo=.40,yas=.25),{**ASY,'eyebrows/eyebrows-angle-down':.6,'eyes/l-eye-height2-incr':.8,'cheek/l-cheek-volume-decr':.5,'head/head-oval':.5},kes=.3,c='9a7053',kir=.15,kirli=.3,gogus_kil=0)
    r=np.random.default_rng(51);m=malz();kh=kum('kahve','3f2b1d','5a4030',kirm=.38);kr=kum('krem','8d8268','a99d80',kirm=.4);mv=kum('mavi','20376a','2f4d8c',kirm=.28);ko=kum('koyu','17181c','26272c',kirm=.2);de=der('deri','2c1c12','4a3221');d2=der('deri2','3d2a1b','5b412b')
    s.salvar(kum('pantolon','241d19','352b25'),(.010,.036,.056,.044,.028,.014,.010),buyu=.08);kaftan(s,kh,kr)
    for a0,a1 in((8,100),(104,256),(260,352)): e=s.etek(kh,.02,.40,a0,a1,.014,.14,420,.012,.004,.04);e.data.materials.append(kr);e.modifiers['k'].material_offset_rim=1
    s.kusak(mv,-.020,.058,.012,520,4);s.uc(mv,((.045,.36,.028,0.),(.018,.28,.026,1.2)),0.);s.kemer(de,.006,.030,.024,.004,180);s.toka(m['tunc'],.020,o=.042,z=.018,but=140)
    for x in 'lr': s.halka('kolsargi','kol',x,.42,.97,.005,ko,360,20,.003,lambda v,h:.0045*((v*6+h)%1),2,1.);s.halka('bant','kol',x,.55,.68,.012,de,90,5,.004)
    s.halka('omuzluk','pazu','r',-.02,.22,[.026-.005*q for q in range(6)],de,180,6,.005,None,1,2.,None,.13);s.halka('omuzluk','pazu','r',.13,.36,[.022-.003*q for q in range(6)],d2,170,6,.005,None,1,2.,None,.12)
    s.sargi(kr);s.ayakkabi(de,d2);s.bez('maske',ko,lambda c:5.75<c[1]<7.05-.10*min(1,abs(c[0])) and c[2]>-.45 and abs(c[0])<1.2,.006,but=620,yum=16,kal=.003);s.atki(ko,((-.022,.026,1),(.004,.022,5)),600);s.sac(sac_mat('sacm',('0c0a09','35281f'),60,3),ko,r,130,0);s.sakal(sac_mat('sakalm',('0d0a08','2e2119'),30,8),r,1,(.001,0,0),0,0,.3,.03,34)
    s.sapka(hasir_mat('hasir','7d5434','9c6c44'),der('kenar','3a2918','574028'),.235,.165,-.07,ip=ko,sivri=1.04);sadak(s,de,m,boya('tuy','2c4274','8d95a8',20,(.6,.8),0,.3),r);yay(s,m,1.22);return s
def dene(ad,s):
    s.ob.modifiers.clear();s.ob.modifiers.new('s','SUBSURF').render_levels=2;bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/hyd/{ad}.blend')
    if os.environ.get('HIZ'): print('BITTI',ad,flush=True);return
    z0,z1=s.V[:s.nb,2].min(),s.V[:s.nb,2].max();m=(z0+z1)/2;isiklar(m+.2)
    cek(f'/tmp/hyd/{ad}_1.jpg',(1.5,-4.4,.35),(0,0,.0),82,620,900,22);cek(f'/tmp/hyd/{ad}_2.jpg',(.36,-1.15,z1-.12),(0,0,z1-.13),75,560,900,22);cek(f'/tmp/hyd/{ad}_3.jpg',(-2.2,3.9,.35),(0,0,.0),82,620,900,18)
    from PIL import Image
    I=Image.new('RGB',(1800,900));[I.paste(Image.open(f'/tmp/hyd/{ad}_{i}.jpg'),(x,0)) for i,x in((1,0),(2,620),(3,1180))];I.save(f'/tmp/hyd/{ad}.jpg',quality=90);print('BITTI',ad,round(time.time()-T0),flush=True)
if __name__=='__main__':
    import traceback
    for a in sys.argv[1:]:
        S=sahne()
        try: s=globals().get(a+'_',globals().get(a))();print('parca',len(s.par),round(time.time()-T0),flush=True);import pickle;pickle.dump(dict(V=s.V,W=s.W,J=s.J,nb=s.nb,F=s.F,kiris=getattr(s,'kiris',None),kx=getattr(s,'kiris_x',None),G=s.G),open(f'/tmp/hyd/{a}.pkl','wb'));dene(a,s)
        except Exception: traceback.print_exc();print('HATA',a,flush=True)
