"""Silahlardan doğan takım tasarımları. Her fonksiyon tek tasarımdır; aynı kod dört bedene ve iki cinsiyete dikilir (bilesen.py).
Omuzluk ve amblemler takımın kendi silahından kesilir (parca.py)."""
from bilesen import *
tasi=lambda r,i,g=.85:isik(tas(r),i,g,lambda c,H:.5+.5*nz(c,.01))
def nakis(boy=.40,w=.0044,ust=0):return lambda c:tirman(c,5 if c.W>.35 else 2,boy,w,ust=ust if c.W>.35 else 0)
def yaka_tuy(s,P,m=11,boy=.15,gn=.017,yat=.55,k0=.10,ac=(20,160)):
    """Ensede yükselen tüy/bıçak yaka."""
    n=s.aa['Neck'];k=.78 if s.KZ else 1.;K_=[];o=[];Ls=[]
    for an in np.linspace(*ac,m):r=an*D;K_.append((n+np.array([np.cos(r)*k0,-.045,-.030-.058*np.sin(r)])*k,[np.cos(r)*yat,1.,-.40*np.sin(r)-.05]));o.append([-np.cos(r)*.6,.15,1]);Ls.append(boy*k*(.72+.55*np.sin(r)))
    tuyler_(s,K_,np.array(o),Ls,gn*k,s.bone(n[None],Spine2=.86,Neck=.14),P,.26,.005,12)
def kuzgun(s):
    y,top,hm=hz(s);TY=tuy_boya('23222a','7d7686');TK=tuy_boya('3a0a12','c8323c');FE=tuy_kat('2a2833','8a8296',.095);SG=cizili_metal('77717f',.26,koyu=.6);DR=deri('17141a',.46,True,'7a2028');IC=kumas('131217',None,koyu=.4);KI=kumas('5a0a14',nakis(),'c9707a',None,.6,.0028,.12,.4,met=.4);LV=levha('2a2831','8d8696',lambda c:dal(.003,c.H*.14,68,min(c.W*.8,c.H*.6),.0036,1),rough=.28,gen=.009);GM=tasi('d01020','ff2030')
    alt(s,IC,deri('121014',.45,False));gogus(s,FE,SG,'kat',IC);yaka_tuy(s,TY,13,.17,.019,.75);dikyaka(s,DR,SG,.045,0,GM)
    for g in(-1,1):serit(s,[(top-.03 if not s.KZ else top-.075,g*66),(top-.13,g*26),(top-.20,0)],.017*(.7 if s.KZ else 1),DR,SG,.030 if not s.KZ else .016)
    p=nk(s,top-(.20 if not s.KZ else .165),0,.034 if not s.KZ else .020);W=s.wt([p[1]]);s.stud(p,[0,0,1],W,GM,.020*s.q,.7,18);s.ringp(p,[0,0,1],.025*s.q,SG,W,.005*s.q)
    omuz_kat(s,'Left',LV,SG,1.25,2,FE);omuzluk(s,'kuzgun','Left',(.028,.000,.015),(0,-32,4),.38,ham([(172,8,.60,.45)],gain=1.35))
    omuz_kat(s,'Right',LV,SG,1.15,3,FE);tuy_omuz(s,'Right',TY,8,.30,.030,3,P2=TK)
    kemer(s,DR,SG,GM);et(s,180,62,.80,FE,yirtik(.09,3.2),.018,.12,None,30,34);et(s,0,13,.70,KI,sivri(.12),.030,.06,SG,26,12)
    for g in(-1,1):et(s,g*66,34,.52 if not s.KZ else .34,FE,(lambda q,g=g:.05*np.cos(q*11)-.05*(g*q)),.026,.09,None,24,22)
    pelerin(s,FE,None,.84,66,.055,.13,KI,yirtik(.10,3.6))
    kol(s,LV,SG,'zirh',DR);kol_diken(s,TY,((.045,.12),(.085,.105),(.125,.085)),.013,'tuy');bacak(s,LV,SG,DR,LV,diz_bicak(TY,((-1,.07),(0,.105),(1,.07))));son(s)
def kurt(s):
    y,top,hm=hz(s);GU=cizili_metal('d5dae6',.20,koyu=.68);LG=levha('aeb6c8','e8ecf6',lambda c:dal(.003,c.H*.12,66,min(c.W*.85,c.H*.6),.0042,1),'8a94ac',rough=.24,gen=.010);LA=levha('1c3a8c','dfe4f0',lambda c:dal(.003,c.H*.12,66,min(c.W*.85,c.H*.6),.0040,1),rough=.28,gen=.010,cift=True);KU=kumas('1b3478',nakis(),'d9deea','101f4c',.62,.0026,.14,.34,bgen=.024,met=.75);IC=kumas('10162c',None,koyu=.4);DR=deri('2c2622',.5,True,'b9c0d0');KR=kurk_b('6f7482','f4f6fb');GM=tasi('2f7dff','5aa8ff')
    alt(s,IC,deri('1b1614',.45,False),KU,IC);gogus(s,KU if not s.KZ else LA,GU,'kumas')
    if not s.KZ:s.torso_plate(top-.205,top-.010,-80*D,80*D,.030,LA,GU,20,44,lambda q,k:.016*np.exp(-((np.abs(q)-.36)/.24)**2-((k-.35)/.28)**2),.0044,'tblr',(lambda q:-.06*np.exp(-(q/.3)**2)-.02*np.abs(q)**3,lambda q:.10*np.abs(q)**1.4))
    amblem(s,'kurt',top-(.125 if not s.KZ else .150),.150,ham([(100,125,.55,.55)],gain=1.05),(0,-18,0),.046 if not s.KZ else .016)
    omuz_kat(s,'Left',LG,GU,1.30,3,LA);omuzluk(s,'kurt','Left',(.034,.044,.018),(0,-30,6),.34,ham([(100,125,.55,.55)],gain=1.05));omuz_kat(s,'Right',LG,GU,1.45,4,LA)
    for i in range(3):g=-1;A_=s.L['Right']['A'];W=s.bone(A_[None],RightShoulder=.6,RightArm=.4);b=A_+np.array([g*.020,.050,.030-.030*i])*(.7 if s.KZ else 1);s.boynuz([b,b+np.array([g*.050,.050,-.010])*(.7 if s.KZ else 1),b+np.array([g*.075,.125-.015*i,-.030])*(.7 if s.KZ else 1)],.0135*(.7 if s.KZ else 1),W,GU,.8,9)
    kurk_yaka(s,P=KR,boy=.135);dikyaka(s,DR,GU,.030);kemer(s,DR,GU,GM)
    et(s,180,60,.80,KU,yuvar(.10),.018,.12,GU,30,32);et(s,0,14,.66,KU,sivri(.10),.030,.06,GU,26,12);levha_etek(s,LG,GU,((.34,24),(.22,26)),62)
    # kalçada kürk kuşak
    K_=[];o=[];Ls=[];rg=np.random.default_rng(3)
    for j in range(3):
        for d in np.linspace(34,326,58)+rg.uniform(-2,2,58):q=nk(s,y+(.026 if s.KZ else .044)-.012*j,d,(.018 if s.KZ else .034)+.004*j);K_.append((q,yn(d)*(.55-.10*j)+[0,-1,0]+rg.normal(0,.18,3)));o.append(yn(d)+[0,.3,0]);Ls.append(.12*(.75 if s.KZ else 1.15)*rg.uniform(.7,1.2))
    tutamlar(s,K_,o,Ls,.013*(.85 if s.KZ else 1.1),s.bone(s.t.C[:1],Hips=1.),KR)
    pelerin(s,KU,GU,.84,62,.058,.12,kumas('8a94ac',None,koyu=.3),lambda q:.06*np.abs(q))
    kol(s,LG,GU,'zirh',DR);kol_diken(s,GU,((.05,.09),(.09,.10),(.13,.08)),.011);bacak(s,LG,GU,DR,LG,diz_boynuz(GU));son(s)
def geyik(s):
    y,top,hm=hz(s);AL=cizili_metal('c8963c',.24,koyu=.55,uc='f4dc9a');YI=yildizli('0c1230','27306e',1.1);KI=kumas('7a1420',nakis(.3),'e2b45c',None,.55,.0028,.16,.32,met=.7);DR=deri('4a2f1c',.55,True,'d8a850',.8);DK=deri('2c1c12',.55,True,'c89840',.8);LV=levha('5a3a20','d8a850',lambda c:dal(.003,c.H*.10,64,min(c.W*.9,c.H*.7),.0046,1)+dal(.004,c.H*.5,74,c.H*.4,.0036,-1),rough=.42,gen=.010,met=.25);IC=kumas('171a38',None,koyu=.35);GM=tasi('e01a18','ff3a28',1.);BY=ham([(170,8,.70,.50)],gain=1.25)
    alt(s,IC,deri('24170e',.5,False),IC,IC);gogus(s,LV if s.KZ else YI,AL,'kumas');yaka_cap(s,DR,AL,.021)
    amblem(s,'geyik_tas',top-(.150 if not s.KZ else .160),.115,ham([(0,180,.35,.40)],gain=1.15),(0,0,0),.040 if not s.KZ else .020)
    for g in(-1,1):zincir(s,nk(s,top-.02 if not s.KZ else top-.075,g*58,.030*s.q+.004),nk(s,top-(.140 if not s.KZ else .150),g*5,.040*s.q),.028,AL,s.wt([top-.1]),.0036,24,.018)
    for S in LR:omuz_kat(s,S,LV,AL,1.20,3,DR);omuzluk(s,'geyik',S,(.006,.046,-.006),(-8,-14,-20),.46,BY);omuzluk(s,'geyik',S,(.046,.026,.030),(18,-40,-52),.28,BY)
    for S,g in(('Left',1),('Right',-1)):
        A_=s.L[S]['A'];W=s.bone(A_[None],**{S+'Shoulder':.7,S+'Arm':.3})
        for i,(P,l) in enumerate(((YI,.50),(KI,.42),(YI,.36))):kurdele(s,A_+np.array([g*(.030-.030*i),.020,-.062])*(.7 if s.KZ else 1),[g*.10,-1,-.20-.05*i],l*(.72 if s.KZ else 1),.024*(.8 if s.KZ else 1),P,W,.06,20,i*1.4+g)
    dikyaka(s,DR,AL,.040,0,GM);kemer(s,DK,AL,GM)
    et(s,180,70,.84,YI,yuvar(.12),.018,.14,AL,32,34);et(s,0,14,.72,KI,sivri(.13),.030,.07,AL,28,12)
    for g in(-1,1):et(s,g*62,38,.74 if not s.KZ else .38,YI,egik(.22,g),.024,.12,AL,30,26)
    yaprak_etek(s,LV,AL,((40,.11),(58,.15),(78,.17),(98,.15)),.024)
    kol(s,DR,AL,'sargi',LV,DR);bacak(s,LV,AL,DK,DR,diz_tas(GM,AL));son(s)
def bronz(s):
    y,top,hm=hz(s);BR=cizili_metal('a88a52',.28,koyu=.5,uc='e8d29a');LM=lamel('3a3330','b0905a','8c1f1a',.026,.056);LMk=lamel('8a1c18','c8a466','e0c080',.024,.050,.36,.55);LV=levha('4a4036','c8a868',aynen(meander,lambda c:dal(.004,c.H*.16,66,min(c.W*.8,c.H*.5),.0044,1)),rough=.30,gen=.011,cift=True);KI=kumas('6e1512',meander,'c8a466','2a0c0a',.66,.0026,.08,.36,bgen=.026,met=.6);IC=kumas('241210',None,koyu=.4);DR=deri('241a14',.5,True,'b0905a');IP=cizili_metal('8c1f1a',.7,0.,koyu=.7);BO=ham([(170,8,.6,.45)],gain=1.5)
    alt(s,IC,deri('1a120d',.5,False),KI,KI);gogus(s,LM,BR,'kat',IC)
    if not s.KZ:s.torso_plate(top-.175,top-.006,-74*D,74*D,.040,LV,BR,18,44,lambda q,k:.014*np.exp(-((np.abs(q)-.36)/.24)**2),.0050,'tblr',(lambda q:-.03*np.exp(-(q/.3)**2),lambda q:.10*np.abs(q)**1.5))
    for S in LR:
        omuz_kat(s,S,LV,BR,1.5,0);s.lames(S,3 if s.KZ else 4,[LMk,LM],BR,.018 if s.KZ else .030,.12 if s.KZ else .22,.018 if not s.KZ else .012,.020,96 if not s.KZ else 84,.0036,.0);omuzluk(s,'bronz',S,(.004,.050,.012),(0,-42 if S=='Left' else -42,-4),.40 if S=='Left' else .34,BO)
    # düğümlü ipek bağlar
    _,o=kemer(s,DR,BR,None,.085)
    for d in(-10,0,10):
        L=np.array([nk(s,y+.055*s.q+.012*np.sin(k*.9+d),k,o+.008) for k in np.linspace(-178,178,60)]);s.trim(L,np.concatenate([s.wt([p[1]]) for p in L]),IP,.0058*(.7 if s.KZ else 1),sides=6)
    p=nk(s,y+.050*s.q,0,o+.014);W=s.wt([p[1]])
    for a_ in(-50,50,-130,130):e=np.array([np.sin(a_*D),np.cos(a_*D),0]);s.boynuz([p,p+e*.030*s.q+[0,0,.012],p+e*.052*s.q],.0095*s.q,W,IP,.8,7)
    for g in(-1,1):kurdele(s,p+[g*.010,-.008,0],[g*.12,-1,.10],.24*(.8 if s.KZ else 1),.012,IP,kisi(s,p+[g*.02,0,0]),.02,14,g)
    levha_etek(s,LM,BR,((.46,27),(.32,29),(.18,31)),60,.026,-.0,.014);levha_etek(s,LMk,BR,((.40,20),(.24,22)),140,.022,-.0,.012);et(s,0,14,.60,KI,lambda q:0*q,.028,.05,BR,24,12);et(s,180,40,.70,KI,lambda q:0*q,.016,.10,BR,28,22)
    dikyaka(s,LM,BR,.055,40*D if not s.KZ else 0);kol(s,LV,BR,'zirh',DR);bacak(s,LV,BR,DR,LM,diz_boynuz(BR,.011));son(s)
def anka(s):
    y,top,hm=hz(s);GU=cizili_metal('e4e0dc',.18,koyu=.70);AL=cizili_metal('e0a850',.20,koyu=.66);LV=levha('f0ece8','e0b060',lambda c:dal(.003,c.H*.12,66,min(c.W*.85,c.H*.6),.0042,1),'c8542a',rough=.22,gen=.010,met=.6);AT=tuy_boya('b8240e','ffc860',.35);AK=tuy_boya('f0e6da','ffb050',.4);KI=kumas('a81c10',nakis(),'ffd080',None,.5,.0030,.20,.30,met=.7);TU=kumas('e8702a',nakis(.3),'fff0c0',None,.5,.0030,.22,.28,met=.5);IC=kumas('3a0e0a',None,koyu=.4);BE=deri('e8e0d6',.42,True,'d8a050');GM=tasi('ff3a10','ff7a28',1.);AN=ham([(168,12,.70,.72)],gain=1.12)
    alt(s,IC,deri('2a100a',.42,False),KI,IC);gogus(s,LV,AL,'levha',KI)
    for S in LR:omuz_kat(s,S,LV,AL,1.15,2);omuzluk(s,'anka',S,(.034,.020,.030),(0,112,-10),.60,AN);tuy_omuz(s,S,AT,6,.17,.024,2,(60,-40),-.10,AK,(.020,.010,.010))
    p=nk(s,top-(.140 if not s.KZ else .160),0,.046 if not s.KZ else .020);W=s.wt([p[1]]);s.stud(p,[0,0,1],W,GM,.024*s.q,.7,18);s.ringp(p,[0,0,1],.030*s.q,AL,W,.0058*s.q)
    # göğüste kanat açan tüyler
    K_=[];o=[];Ls=[]
    for g in(-1,1):
        for a_,l in((62,.10),(38,.135),(14,.145),(-12,.12)):e=np.array([g*np.cos(a_*D),np.sin(a_*D),-.18]);K_.append((p+e*.026*s.q,e));o.append([g*.2,.1,1]);Ls.append(l*s.q*(1 if not s.KZ else .95))
    tuyler_(s,K_,np.array(o),Ls,.0155*s.q,W,AT,.05,.004,10)
    dikyaka(s,BE,AL,.045,0,GM);yaka_tuy(s,AK,11,.13,.016,.6);kemer(s,BE,AL,GM)
    # alev tüylerinden etek ve uzun kuyruk
    for j,(l,P,n0) in enumerate(((.46,AT,20),(.33,AK,18),(.21,AT,16))):
        K_=[];o=[];Ls=[]
        for d in np.linspace(34,326,n0+(4 if not s.KZ else 0)):q=nk(s,y+(.018 if s.KZ else .040),d,(.016 if s.KZ else .030)+.006*j);K_.append((q,yn(d)*(.30-.03*j)+[0,-1,0]));o.append(yn(d)+[0,.28,0]);Ls.append(l*(.62 if s.KZ else 1)*(1+.45*np.exp(-((d-180)/50)**2)))
        tuyler_(s,K_,np.array(o),Ls,.030*(.85 if s.KZ else 1.2),s.bone(s.t.C[:1],Hips=.7,LeftUpLeg=.15,RightUpLeg=.15),P,.16,.006,12)
    et(s,0,13,.66,KI,sivri(.12),.034,.06,AL,26,12)
    for g in(-1,1):
        q=nk(s,y+.02,180+g*14,.030);[kurdele(s,q+[g*.02*i,0,0],[g*(.10+.07*i),-1,-.34],(.74-.08*i)*(.74 if s.KZ else 1),.024,(KI,TU)[i%2],s.bone(q[None],Hips=1.),.07,22,i+g) for i in range(2)]
    if not s.KZ:et(s,180,64,.80,KI,yirtik(.10,2.6),.016,.13,AL,30,30)
    kol(s,LV,AL,'zirh',BE);kol_diken(s,AT,((.045,.12),(.085,.10),(.125,.08)),.013,'tuy');bacak(s,LV,AL,BE,LV,diz_bicak(AT,((-1,.065),(0,.10),(1,.065)),.013,GM));son(s)
def sovalye(s):
    y,top,hm=hz(s);AL=cizili_metal('e6b850',.16,koyu=.70,uc='fff2c0');LV=levha('f6f2ea','e6b850',lambda c:dal(.003,c.H*.12,66,min(c.W*.85,c.H*.6),.0044,1),'c9a050',rough=.18,gen=.012,met=.75,cift=True);LA=levha('d8a840','fff0b8',lambda c:dal(.003,c.H*.14,66,min(c.W*.8,c.H*.55),.0038,1),'a87820',rough=.20,gen=.009);BY=kumas('f4efe6',nakis(),'d8a840','e6b850',.52,.0026,.14,.20,bgen=.020,met=.85);IC=kumas('e8e0d0',None,koyu=.25);BE=deri('d8c8a8',.42,True,'c89838');GM=tasi('ffb020','ffc040',.95);GP=ham([(14,28,.70,.80)],gain=1.12)
    alt(s,IC,BE,IC,IC);gogus(s,LV,AL,'levha',BY);amblem(s,'gunes',top-(.130 if not s.KZ else .160),.215,GP,(0,0,90),.034 if not s.KZ else .010)
    for S in LR:
        omuz_kat(s,S,LV,AL,1.65,4,LA)
        for i,(l,rx) in enumerate(((.50,-26),(.40,-52),(.30,-78))):omuzluk(s,'gunes_kanat',S,(.020+.014*i,.046-.010*i,-.030+.012*i),(-14,20,rx+12),l,GP)
    hale(s,AL,.185,.0075,[(d,.115 if i%3==0 else .062,.014 if i%3==0 else .010) for i,d in enumerate(np.linspace(-14,194,19))],(GM,(20,90,160)),(0,.06,-.120));dikyaka(s,LA,AL,.055,0,GM);kemer(s,LA,AL,GM,.085)
    levha_etek(s,LV,AL,((.44,26),(.31,28),(.18,30)),62);et(s,180,56,.76,BY,yuvar(.06),.018,.12,AL,30,30);et(s,0,15,.64,BY,sivri(.09),.030,.06,AL,26,12);pelerin(s,BY,AL,.88,62,.060,.13,kumas('d8a840',None,koyu=.3,ipek=.2),lambda q:.05*np.abs(q))
    kol(s,LV,AL,'zirh',BE);bacak(s,LV,AL,BE,LV,diz_tas(GM,AL));son(s)
def yarasa(s):
    y,top,hm=hz(s);KE=levha('f2eee8','a81420',lambda c:[yay([[c.W*.10,c.H*.06],[c.W*.30,c.H*.5],[c.W*.08,c.H*.95]],.0036,.0008)],'b01422',rough=.34,gen=.007,met=.05);KB=cizili_metal('f0ebe4',.34,koyu=.72,met=.05,uc='b01020',uca=.58);SY=deri('14101a',.36,True,'8a1420',.3);PU=pul('1c1620','5a1420',.030,.34,.4);KI=kumas('8c0f1c',nakis(.3),'2a0408',None,.55,.0030,.16,.42,met=.1);IC=kumas('100c14',None,koyu=.4,rough=.6,ipek=.1);GM=tasi('e01020','ff2038');YA=ham([(172,6,.55,.55)],gain=1.0,met=.15)
    alt(s,PU if not s.KZ else SY,deri('100c12',.40,False),SY,SY);gogus(s,SY,KB,'kumas')
    amblem(s,'yarasa',top-(.130 if not s.KZ else .150),.300,YA,(0,0,0),.040 if not s.KZ else .014,pk=1.6);amblem(s,'yarasa',top-.16,.26,YA,(0,0,0),.034 if not s.KZ else .020,180)
    # kemik kaburgalar
    for i,(h,l) in enumerate(((.225,1.),(.180,.95),(.135,.88))):
        for g in(-1,1):
            u=np.linspace(0,1,13);L=np.array([nk(s,y+(h-.02 if s.KZ else h)-.032*k**1.5+.016*np.sin(np.pi*k),g*(66*(1-k)**1.1+10),(.020 if not s.KZ else .012)+.008*np.sin(np.pi*k)) for k in u]);s.boynuz(L,lambda t_:.0095*s.q*(.62+.55*np.sin(np.pi*np.clip(t_*.9+.08,0,1)))*(1-t_**5),s.wt([y+h]),KB,.78,8,n=20)
    for S in LR:
        omuz_kat(s,S,KE,KB,1.15,3);omuzluk(s,'yarasa_kanat',S,(.010,.040,.000),(0,24,6),.52,YA);omuzluk(s,'yarasa_kanat',S,(.024,.018,.030),(10,-30,-26),.34,YA);uzuvda(s,'yarasa_kanat',S,'arm',.055,90,.24,YA,(0,0,60))
    dikyaka(s,SY,KB,.050,0,GM);kemer(s,SY,KB,None,.050);amblem(s,'yarasa',y+(.050 if not s.KZ else .030),.150,YA,(0,0,0),.036 if not s.KZ else .020)
    # yarasa kanadı pelerin: ucu oyuklu, içinden kemik parmaklar iner
    oy=lambda q:.15*(1-np.abs(((np.abs(q)*3.0)%1)-.5)*2)**.8*(np.abs(q)<1.01);pelerin(s,kumas('1a0a12',lambda c:[yay([[c.W*q,0],[c.W*q*1.02,c.H]],.0030,.0010) for q in(.0,.167,.333,.49)],'d8d0c8',None,.6,.0024,.12,.4,met=.05),None,.62,66,.052,.17,KI,oy,34,46)
    for g in(-1,1):et(s,g*38,12,.52 if not s.KZ else .36,KI,yirtik(.10,1.6),.024,.07,None,24,12);et(s,g*108,20,.46 if not s.KZ else .34,KI,yirtik(.12,2.1),.022,.10,None,24,16)
    kol(s,KE,KB,'zirh',SY);bacak(s,KE,KB,SY,KE,diz_boynuz(KB,.013));son(s)
def seytan(s):
    y,top,hm=hz(s);DE=cizili_metal('3a3236',.32,koyu=.5,uc='c03018',uca=.7);DB=cizili_metal('1f181a',.34,koyu=.5,halka=.012,uc='7a1c12',uca=.6);AK=lambda c:[yay([[c.W*.05,c.H*.05],[c.W*.26,c.H*.30],[c.W*.10,c.H*.55],[c.W*.28,c.H*.95]],.0030,.0010),yay([[c.W*.26,c.H*.30],[c.W*.44,c.H*.42]],.0022,.0006)]
    def rn(taban,kenar):
        p=levha(taban,kenar,AK,'ff4a1c',rough=.38,gen=.012)
        def f(c):q=p(c);h,m=kabart(c,AK(c));c.isi=C('ff3a14')*(m*(c.e>.013)*.95)[...,None];return q
        return f
    LV=rn('241c20','5a4a4c');DR=deri('1c1214',.5,True,'8a2c1c');IC=kumas('0f0b0d',None,koyu=.4);KI=kumas('4a0d0c',nakis(.35),'ff6a30',None,.66,.0030,.08,.42,met=.2);GM=tasi('ff3010','ff4a18',1.);SE=ham([(170,14,.70,.55)],gain=1.35)
    alt(s,IC,deri('120c0d',.45,False));gogus(s,LV,DE,'levha',DR);amblem(s,'seytan',top-(.150 if not s.KZ else .160),.250,SE,(0,0,0),.040 if not s.KZ else .010,pk=1.6)
    for S in LR:
        omuz_kat(s,S,LV,DE,1.70,3);omuzluk(s,'seytan_agiz',S,(.075,.050,-.006),(0,186,-42),.44,SE);A_=s.L[S]['A'];g=1 if S=='Left' else -1;W=s.bone(A_[None],**{S+'Shoulder':.6,S+'Arm':.4});k=.68 if s.KZ else 1.
        for z,h in((.055,.10),(.0,.14),(-.055,.12)):b=A_+np.array([g*.002,.060,z])*k;s.boynuz([b,b+np.array([g*.010,h*.55,z*.2])*k,b+np.array([g*-.010,h,z*.3])*k],.0155*k,W,DB,.9,9)
    n=s.aa['Neck'];k=.76 if s.KZ else 1.
    for g in(-1,1):b=n+np.array([g*.085,-.045,-.085])*k;s.boynuz([b,b+np.array([g*.080,.070,-.055])*k,b+np.array([g*.110,.190,-.040])*k,b+np.array([g*.055,.285,.010])*k],.0270*k,s.bone(b[None],Spine2=.92,Neck=.08),DB,.95,12,n=26)
    dikyaka(s,DR,DE,.040,0,GM);kemer(s,DR,DE,None,.095);amblem(s,'seytan',y+(.050 if not s.KZ else .026),.190,SE,(0,0,0),.036 if not s.KZ else .018)
    et(s,0,17,.62,KI,yirtik(.11,2.2),.026,.06,None,28,16);et(s,180,40,.76,KI,yirtik(.13,2.7),.018,.12,None,30,24);levha_etek(s,LV,DE,((.36,24),(.24,26),(.13,28)),68,.026,-.095);yaprak_etek(s,DE,None,((36,.10),(100,.14),(124,.15)),.017)
    kol(s,LV,DE,'zirh',DR);kol_diken(s,DB,((.035,.09),(.075,.10),(.115,.09),(.150,.07)),.013);bacak(s,LV,DE,DR,LV,diz_boynuz(DB,.016));son(s)
def zincir_(s):
    y,top,hm=hz(s);DM=cizili_metal('6a686e',.34,koyu=.5);ZN=cizili_metal('8a888e',.32,halka=.011,koyu=.5)
    RU=lambda c:[yay([[c.W*.10,c.H*(.10+.22*i)],[c.W*(.16+.10*(i%2)),c.H*(.16+.22*i)],[c.W*.10,c.H*(.24+.22*i)]],.0026,.0016) for i in range(4)]+[yay([[c.W*.04,c.H*.06],[c.W*.04,c.H*.94]],.0018,.0012)]
    def rn(t,k_):
        p=levha(t,k_,RU,'ff3a34',rough=.42,gen=.010)
        def f(c):q=p(c);h,m=kabart(c,RU(c));c.isi=C('ff2a28')*(m*(c.e>.011)*.9)[...,None];return q
        return f
    LV=rn('4a4a54','9a98a4');DR=deri('4a3a32',.62,True,'8a7a6a',1.);DK=deri('1b1716',.60,True,'6a5a50',1.);IC=kumas('1a1818',None,koyu=.4);KU=kumas('4a1a18',None,'8a2a26',None,.85,.0036,.0,.5);SA=kumas('7a6e62',None,koyu=.5,rough=.9);GM=tasi('d01818','ff3030');CA=ham([(170,8,.55,.45)],gain=1.5)
    alt(s,IC,DK,SA,SA);gogus(s,DR,DM,'kumas')
    # tek omuzdan inen kayış zırh ve çapraz zincirler
    serit(s,[(top-.02 if not s.KZ else top-.07,60),(top-.10,30),(y+.16,-14),(y+.08,-52)],.050*(.62 if s.KZ else 1),LV,DM,.022 if not s.KZ else .014);serit(s,[(top-.02,120),(top-.10,150),(y+.16,194),(y+.08,232)],.050*(.62 if s.KZ else 1),LV,DM,.022 if not s.KZ else .014)
    W=s.wt([top-.12])
    for i in range(4 if not s.KZ else 3):zincir(s,nk(s,top-.03-.030*i-(.045 if s.KZ else 0),-62,.026*s.q+.004),nk(s,y+.20-.034*i,48,.028*s.q+.004),.014,ZN,W,.0056,34,.024*s.q+.003);zincir(s,nk(s,top-.03-.030*i,-118,.026),nk(s,y+.20-.034*i,-228,.028),.014,ZN,W,.0056,34,.024*s.q+.003)
    omuz_kat(s,'Left',LV,DM,1.75,4);omuzluk(s,'canavar','Left',(.024,.060,.026),(0,-30,38),.40,CA)
    A_=s.L['Left']['A'];Wl=s.bone(A_[None],LeftShoulder=.6,LeftArm=.4);[s.boynuz([A_+np.array([x,.070,z])*(.7 if s.KZ else 1),A_+np.array([x+.03,.13,z*1.1])*(.7 if s.KZ else 1),A_+np.array([x+.02,.185,z*1.3])*(.7 if s.KZ else 1)],.0145*(.7 if s.KZ else 1),Wl,DM,.9,9) for x,z in((-.01,-.055),(.03,-.030),(-.02,-.01))]
    # öbür kol zincir sargılı
    tb=s.L['Right']['arm'];s.dome('Right',[(4,66,.012,DR)],DR,DM,size=1.05*(.66 if s.KZ else 1),er=.0038,psi=150,off=.014*(.6 if s.KZ else 1));u=np.linspace(0,1,70);T=tb.elbow-.10*s.q+u*(tb.len-tb.elbow+.04*s.q);H=u*2*np.pi*6;L=tb.pos(T,H,tb.r(T,H)+(.018 if not s.KZ else .012));w=np.clip((T-tb.elbow+.03)/.06,0,1)[:,None];s.trim(L,s.bone(L,RightArm=1.)*(1-w)+s.bone(L,RightForeArm=1.)*w,ZN,.0068*(.75 if s.KZ else 1),sides=6)
    dikyaka(s,DK,DM,.060,0,GM);kemer(s,DK,DM,None,.105);amblem(s,'canavar',y+(.055 if not s.KZ else .030),.150,CA,(0,-20,45),.030 if not s.KZ else .016)
    et(s,0,24,.74,DR,yirtik(.05,2.3),.028,.07,DM,28,18);et(s,180,66,.78,KU,yirtik(.13,3.1),.018,.13,None,32,34)
    for g in(-1,1):et(s,g*70,22,.50 if not s.KZ else .32,DK,yirtik(.06,1.7),.026,.09,DM,22,16);zincir(s,nk(s,y+.03,g*20,.040*s.q+.006),nk(s,y+.03,g*96,.040*s.q+.006),.075*s.q+.02,ZN,s.bone(s.t.C[:1],Hips=1.),.0060,26)
    for S in('Left',):s.bracer(S,LV,DM,off=.014 if not s.KZ else .009,ridge=.010,flare=.012)
    if s.KZ:eldiven(s,'Left',DK,DM,s.L['Left']['arm'].elbow*.62,off=.0035);eldiven(s,'Right',DK,DM,tb.elbow*.62,off=.0035)
    bacak(s,LV,DM,DK,LV,diz_boynuz(DM,.014));son(s)
def firtina(s):
    y,top,hm=hz(s);CE=cizili_metal('b4c4e0',.22,koyu=.66,uc='9ad0ff',uca=.6);SM=lambda c:[yay([[c.W*.06,c.H*.02],[c.W*.24,c.H*.22],[c.W*.10,c.H*.34],[c.W*.32,c.H*.58],[c.W*.16,c.H*.70],[c.W*.30,c.H*.98]],.0026,.0008),yay([[c.W*.32,c.H*.58],[c.W*.46,c.H*.66]],.0018,.0005)]
    def sm(t,k_,m_=1.):
        p=levha(t,k_,SM,'7ac4ff',rough=.26,gen=.010,met=m_)
        def f(c):q=p(c);h,m=kabart(c,SM(c));c.isi=C('4aa8ff')*(m*(c.e>.011)*1.)[...,None];return q
        return f
    LV=sm('2a4c98','c8d8f4');PU=pul('21418a','86b4f0',.036,.24,sivri=.8,sirt=.9);IC=kumas('101c38',None,koyu=.4);DR=deri('18233c',.45,True,'5a90d0');KU=kumas('1f3f90',SM,'a8d4ff','101c3c',.55,.0028,.16,.38,met=.5);GM=tasi('4aa0ff','6abcff',1.);FI=ham([(98,116,.38,.60)],gain=1.45,guc=1.1)
    alt(s,IC,deri('0c0e14',.42,False),IC,IC);gogus(s,PU,CE,'palto',IC)
    for g in(-1,1):amblem(s,'firtina',top-(.125 if not s.KZ else .150),.190,FI,(0,g*22,0),.034 if not s.KZ else .012,g*20,ayna=g<0)
    for S in LR:omuz_kat(s,S,LV,CE,1.55,3,PU);omuzluk(s,'firtina',S,(.016,.036,.010),(-20,-34,-8),.46,FI);uzuvda(s,'firtina_kol',S,'arm',.020,60,.21,FI,(0,0,0));uzuvda(s,'firtina_kol',S,'leg',.02,20,.30,FI,(0,0,0),.016)
    yaka_tuy(s,sm('2a4c98','c0dcff'),9,.16,.024,.55);dikyaka(s,DR,CE,.045,0,GM);kemer(s,DR,CE,GM)
    for g in(-1,1):et(s,g*110,62,.84,PU,(lambda q,g=g:.16*np.clip(-g*q,0,1)**1.4+.045*np.abs(((q*3.4)%1)-.5)*2),.022,.14,CE,32,34);et(s,g*60,16,.44 if not s.KZ else .30,LV,sivri(.09),.036,.07,CE,18,12)
    et(s,0,13,.62,KU,sivri(.13),.030,.06,CE,26,12)
    kol(s,LV,CE,'zirh',DR);bacak(s,LV,CE,DR,LV,diz_bicak(LV,((-1,.06),(0,.10),(1,.06)),.014,GM));son(s)
def saat(s):
    y,top,hm=hz(s);PR_=cizili_metal('c89a4e',.24,koyu=.6);LV=levha('b8863c','f0d090',cark,'6a4818',rough=.28,gen=.009);LM=levha('8fb4d8','d8b060',cark,'f4fbff',rough=.24,gen=.008,met=.6);LA=kumas('1e3352',cark,'e0b868','b88a40',.58,.0024,.14,.32,bgen=.018,met=.85);YL=kumas('e8e0cc',lambda c:tirman(c,3,.2,.0030),'c89a4e',None,.55,.0018,.10,.18,met=.6);VE=kumas('5a3420',cark,'e0b868',None,.6,.0018,.08,.3,met=.8);IC=kumas('efe8da',None,koyu=.2);DR=deri('4a2c1a',.46,True,'d8b060',.6);GM=tasi('6abcf0','8ad0ff',.9);SA=ham([(98,112,.28,.70)],gain=1.12)
    alt(s,IC,DR,kumas('2a2420',None,koyu=.35),IC);gogus(s,LA if not s.KZ else VE,PR_,'palto',VE)
    # fırfırlı boyunbağı ve düğmeler
    for i in range(3):p=nk(s,(hm-.045 if not s.KZ else top-.055)-.026*i*s.q,0,.024*s.q+.006);[s.kanatcik([p,p+np.array([g*.020,-.014,.010])*s.q*1.3,p+np.array([g*(.034+.006*i),-.046,.004])*s.q*1.3],.015*s.q*1.2,s.wt([p[1]]) if s.KZ else s.bone(p[None],Spine2=.8,Neck=.2),YL,[0,.2,1],8,5,.003,.003,None,uc=.4,bel=.6) for g in(-1,0,1)]
    for i in range(5):
        for g in(-1,1):p=nk(s,top-.13-.042*i*(1 if not s.KZ else .8)-(.03 if s.KZ else 0),g*5.5,.016*s.q+.004);s.stud(p,[g*.1,0,1],s.wt([p[1]]),PR_,.0068*s.q*1.2,.7,10)
    amblem(s,'saat',top-(.115 if not s.KZ else .150),.120,SA,(0,0,0),.036 if not s.KZ else .018,38)
    omuz_kat(s,'Right',LV,PR_,1.25,2,LM);omuzluk(s,'saat','Right',(.020,.072,.0),(0,-20,-10),.36,SA);omuz_kat(s,'Left',LV,PR_,1.55,4,LM)
    for k_,z in((.052,.034),(.036,-.030),(.026,.070)):# sol omuzda üst üste çarklar
        A_=s.L['Left']['A'];W=s.bone(A_[None],LeftShoulder=.6,LeftArm=.4);k=.68 if s.KZ else 1.;c=A_+np.array([.040,.070+(.02 if z<0 else 0),z])*k;o=unit(np.array([.55,.80,.25]));x=unit(np.cross(o,[0,0,1.]));v=np.cross(o,x);s.ringp(c,o,k_*k,PR_,W,.0068*k,30);s.ringp(c,o,k_*.5*k,PR_,W,.0050*k,20);s.stud(c,o,W,GM if z>.05 else PR_,k_*.28*k,.7,12)
        for a_ in np.arange(0,2*np.pi,np.pi/6):e=x*np.cos(a_)+v*np.sin(a_);s.boynuz([c+e*k_*.45*k,c+e*k_*.98*k,c+e*k_*1.24*k],.0062*k,W,PR_,.9,5,n=6)
    c,W=hale(s,PR_,.200,.0052,(),(GM,(20,60,120,160)),(0,.045,-.125),(0,360));k=.78 if s.KZ else 1.
    for R_,ti in((.158,28),(.232,-22)):a_=np.linspace(0,2*np.pi,60);L=np.stack([np.cos(a_)*R_*k,np.sin(a_)*R_*k*np.cos(ti*D),np.sin(a_)*R_*k*np.sin(ti*D)-.02],1)+c;s.trim(L,np.repeat(W,60,0),PR_,.0036*k,out=np.tile([0,0,1.],(60,1)),sides=5)
    dikyaka(s,YL,PR_,.050);kemer(s,DR,PR_,GM,.070)
    for g in(-1,1):et(s,g*132,46,.84,LA,egik(.34,g),.022,.12,PR_,32,28);zincir(s,nk(s,y+.05*s.q,g*12,.036*s.q+.004),nk(s,y+.06*s.q,g*62,.036*s.q+.004),.050,PR_,s.bone(s.t.C[:1],Hips=1.),.0036,22)
    if s.KZ:et(s,0,60,.34,LM if 0 else YL,lambda q:.03*np.cos(q*16),.020,.13,PR_,20,34,.40,.020)
    else:et(s,0,40,.20,LA,lambda q:-.03*np.cos(q*3.14),.026,.05,PR_,12,26)
    kol(s,LV,PR_,'zirh',DR);bacak(s,LV,PR_,DR,LV,diz_tas(GM,PR_));son(s)
def ametist(s):
    y,top,hm=hz(s);AL=cizili_metal('d2a860',.20,koyu=.62,uc='ffe8b0');LV=levha('4a2088','d8b068',lambda c:dal(.003,c.H*.12,66,min(c.W*.85,c.H*.6),.0044,1)+dal(.004,c.H*.55,72,c.H*.36,.0034,-1),'7a40c8',rough=.22,gen=.011,met=.8,cift=True);KA=kumas('3a1666',nakis(.46,.0050,.12),'e0b868','1c0a38',.50,.0032,.20,.36,bgen=.026,met=.85);KL=kumas('7038b8',nakis(.3),'f0d090',None,.48,.0030,.22,.30,met=.7);IC=kumas('1a0c2c',None,koyu=.4);DR=deri('24123c',.42,True,'c8a058');GM=tasi('9a3cff','b060ff',1.)
    def kr(c):
        k=c.v/c.H;n=nz(c,.02);fa=np.abs(((c.x/(c.W/2)*1.5+.25)%1)-.5)*2;col=B.mixc(flat_(c,C('5a1cb0')),C('e8ccff'),np.clip(.10+.62*k+.35*(fa>.62)+.25*(n-.5),0,1));c.isi=C('9040ff')*(.55*(.3+.8*k)*(.6+.8*n))[...,None];return col,np.clip(.10+.10*n,.06,.35),np.full_like(n,.2),Hm(c,fa*.0010)
    AM=ham([(128,152,.45,.45)],gain=1.12)
    alt(s,IC,deri('1c0e30',.42,False),KL,IC);gogus(s,LV,AL,'levha',KA)
    for S in LR:omuz_kat(s,S,LV,AL,1.45,3);omuzluk(s,'ametist',S,(.012,.040,.004),(0,-10,-24),.44,AM);omuzluk(s,'ametist',S,(.030,.018,.030),(24,-30,-58),.32,AM);omuzluk(s,'ametist',S,(-.004,.034,-.040),(-26,20,-8),.36,AM)
    amblem(s,'ametist_tac',top-(.150 if not s.KZ else .165),.270,AM,(0,0,0),.040 if not s.KZ else .014,pk=1.6)
    n=s.aa['Neck'];k=.78 if s.KZ else 1.
    for an in np.linspace(24,156,9):r=an*D;b=n+np.array([np.cos(r)*.105,-.050,-.034-.060*np.sin(r)])*k;d=unit(np.array([np.cos(r)*.62,1.,-.34*np.sin(r)]));h=(.13+.10*np.sin(r)**2)*k;s.kanatcik([b,b+d*h*.45,b+d*h],.0180*k,s.bone(b[None],Spine2=.88,Neck=.12),kr,[-np.cos(r)*.5,.1,1],8,5,.009,.011,None,uc=.55,bel=.7)
    dikyaka(s,DR,AL,.050,0,GM);kemer(s,LV,AL,GM,.085)
    et(s,180,72,.88,KA,yuvar(.06),.018,.16,AL,34,36);et(s,0,14,.74,KL,sivri(.12),.032,.07,AL,28,12)
    if not s.KZ:[et(s,g*60,44,.86,KA,egik(.10,g),.022,.14,AL,32,28) for g in(-1,1)]
    else:[et(s,g*76,26,.30,KL,sivri(.05),.022,.10,AL,18,16) for g in(-1,1)]
    yaprak_etek(s,kr,None,((30,.11),(48,.15),(68,.18),(90,.19),(114,.17),(138,.14)),.018,.050,.022);pelerin(s,KA,AL,.90,64,.060,.14,KL,lambda q:.04*np.abs(q)) if not s.KZ else None
    kol(s,KA,AL,'genis',KL) if not s.KZ else kol(s,LV,AL,'zirh',DR);
    if not s.KZ:
        for S in LR:s.bracer(S,LV,AL,off=.012,ridge=.010,flare=.008,t0=.09,t1=.030)
    bacak(s,LV,AL,DR,LV,diz_bicak(kr,((-1,.055),(0,.085),(1,.055)),.012,GM));son(s)
def tutulma(s):
    y,top,hm=hz(s);SI=cizili_metal('4a3438',.28,koyu=.5,uc='c0404a',uca=.6);KS=kumas('1a0e12',nakis(.46,.0046,.10),'b8202c','3a060e',.58,.0032,.14,.42,bgen=.024,met=.35);KK=kumas('8c0c1a',nakis(.36),'2a0408',None,.50,.0032,.20,.40,met=.1);LV=levha('2a1a1e','a03038',lambda c:[cizgi_daire(0,c.H*.42,min(c.W,c.H)*.24,.0030,40,-60,220),cizgi_daire(min(c.W,c.H)*.07,c.H*.38,min(c.W,c.H)*.17,.0022,30,-40,200)],'8a1020',rough=.26,gen=.010);IC=kumas('0e080a',None,koyu=.4);DR=deri('180e10',.44,True,'a02830');GM=tasi('e00c1c','ff2436',1.);TU=ham([(170,8,.70,.45)],gain=1.35);dam=lambda c:isik(tas('d00a18'),'ff2030',.7)(c)
    alt(s,IC,deri('120a0c',.42,False),IC,IC);gogus(s,KS if not s.KZ else LV,SI,'kumas');yaka_cap(s,KK,SI,.034)
    # sırtta asılı duran büyük tutulma
    amblem(s,'tutulma',top+(.075 if not s.KZ else .10),.62,TU,(0,0,0),.120 if not s.KZ else .085,180,1.5,'sirt',.74)
    amblem(s,'tutulma',top-(.150 if not s.KZ else .165),.190,TU,(0,0,0),.040 if not s.KZ else .022)
    for S,g in(('Left',1),('Right',-1)):
        omuz_kat(s,S,LV,SI,1.45,2)
        A_=s.L[S]['A'];W=s.bone(A_[None],**{S+'Shoulder':.6,S+'Arm':.4});k=.70 if s.KZ else 1.
        for j,(R_,ti) in enumerate(((.115,20),(.085,-14))):# hilal omuz yayı
            a_=np.linspace(-30,205,26)*D;L=A_+np.stack([g*(np.cos(a_)*R_+.030),np.sin(a_)*R_+.040,np.full(26,.012-.040*j)+np.cos(a_)*R_*np.sin(ti*D)],1)*k;s.boynuz(L,lambda t_,R_=R_:.0165*k*np.sin(np.pi*np.clip(t_*.96+.02,0,1))**.8+.0012,W,SI if j else KKm(),.5,8,n=26)
        for i in range(3):p=A_+np.array([g*(.070+.016*i),-.010-.012*i,.030-.028*i])*k;zincir(s,p,p-np.array([0,.045+.012*i,0])*k,.0,SI,W,.0024,6);s.stud(p-np.array([0,.055+.012*i,0])*k,[g*.4,0,1],W,dam,.0080*k,1.6,8)
    kemer(s,KK,SI,GM,.095)
    for g in(-1,1):kurdele(s,nk(s,y+.03,g*7,.044*s.q+.004),[g*.10,-1,.08],.46*(.72 if s.KZ else 1),.020,KK,kisi(s,nk(s,y+.03,g*7,.04)),.03,18,g)
    et(s,180,74,.90,KS,lambda q:.05*np.cos(q*9.4)+.04,.018,.17,SI,34,38);et(s,0,14,.76,KK,sivri(.11),.030,.07,SI,28,12)
    if not s.KZ:[et(s,g*58,44,.88,KS,egik(.06,g),.022,.15,SI,32,28) for g in(-1,1)]
    else:[et(s,g*70,24,.34,KK,egik(-.12,g),.020,.09,SI,20,16) for g in(-1,1)]
    dikyaka(s,KK,SI,.045,0,GM);kol(s,KS,SI,'genis',KK)
    for S in LR:s.bracer(S,LV,SI,off=.010 if not s.KZ else .006,ridge=.006,flare=.004,t0=.095,t1=.026)
    bacak(s,LV,SI,DR,LV,diz_tas(GM,SI));son(s)
def KKm():return isik(tas('b00c1c'),'ff2030',.35)
def hilal(s):
    y,top,hm=hz(s);GU=cizili_metal('8a78c8',.22,koyu=.6,uc='e8dcff');YM=yildizli('1a0a48','5a28b0',1.3);YB=yildizli('0c1450','2f5ad0',1.2);LV=levha('3a2470','c8b8f4',lambda c:[cizgi_daire(0,c.H*.42,min(c.W,c.H)*.22,.0030,40,-70,250),cizgi_daire(0,c.H*.42,min(c.W,c.H)*.13,.0020,30)]+[np.stack([np.cos(a)*np.linspace(.0,min(c.W,c.H)*.30,10),c.H*.42+np.sin(a)*np.linspace(.0,min(c.W,c.H)*.30,10),np.linspace(.0030,.0006,10)],1) for a in np.arange(0,2*np.pi,np.pi/4)],'6a3cc0',rough=.22,gen=.010);IC=kumas('120a2a',None,koyu=.35);KB=kumas('e6dcf6',lambda c:tirman(c,3,.2,.0030),'9a78e0',None,.45,.0024,.16,.18,met=.4);DR=deri('1c1238',.42,True,'a890e8');GM=tasi('b04cff','d080ff',1.);HI=ham([(105,165,.40,.50)],gain=1.12,guc=1.1)
    alt(s,IC,DR,YB,IC);gogus(s,YM if not s.KZ else LV,GU,'kumas');yaka_cap(s,KB,GU,.030);amblem(s,'pusula',top-(.150 if not s.KZ else .165),.200,HI,(0,0,0),.044 if not s.KZ else .024)
    for S in LR:omuz_kat(s,S,LV,GU,1.35,3);omuzluk(s,'hilal',S,(.030,.050,-.004),(-6,150,-8),.56,HI);omuzluk(s,'hilal',S,(.050,.006,.034),(10,140,-46),.30,HI)
    c,W=hale(s,GU,.165,.0062,[(d,.070 if i%2==0 else .040,.011) for i,d in enumerate(np.linspace(0,180,9))],(GM,(0,45,90,135,180)),(0,.055,-.115),(-190,10))
    kemer(s,KB,GU,GM,.105)
    for i,g in enumerate((-1,1)):kurdele(s,nk(s,y+.03,150*g,.050*s.q+.004),[g*.22,-1,-.22],.66*(.74 if s.KZ else 1),.030,(KB,YB)[i],s.bone(s.t.C[:1],Hips=1.),.06,22,i)
    et(s,180,76,.88,YM,yuvar(.12),.018,.18,GU,34,38)
    if not s.KZ:[et(s,g*58,46,.88,YM,egik(.16,g),.022,.15,GU,32,28) for g in(-1,1)];et(s,0,15,.74,YB,sivri(.12),.032,.07,GU,28,12)
    else:et(s,34,30,.60,YB,lambda q:-.26*(q+1)/2+.04,.022,.10,GU,28,20);et(s,-52,16,.30,YM,lambda q:.10*(1-q)/2,.020,.08,GU,18,14)
    dikyaka(s,DR,GU,.045,0,GM);kol(s,YM,GU,'genis',KB)
    for S in LR:s.bracer(S,LV,GU,off=.010 if not s.KZ else .006,ridge=.008,flare=.004,t0=.095,t1=.026)
    bacak(s,LV,GU,DR,LV,diz_tas(GM,GU));son(s)
def deniz(s):
    y,top,hm=hz(s);GU=cizili_metal('8ab8b8',.22,koyu=.55,uc='e0fffa');IN=lambda c:(flat_(c,C('f4eee6'))*(.9+.15*nz(c,.01))[...,None],np.full((c.h,c.w),.16,np.float32),np.full((c.h,c.w),.10,np.float32),Hm(c,np.zeros((c.h,c.w),np.float32)));PU=pul('1c6a74','a8f0e4',.034,.22,.9,sivri=.15,sirt=.2);LV=levha('17444e','9ad8d0',dalgali,'2f9a98',rough=.24,gen=.010,met=.85);DA=kumas('0e3a4c',dalgali,'b8f0e6','0a2430',.52,.0032,.18,.36,bgen=.022,met=.5);DT=kumas('3aa8a8',dalgali,'eafffa',None,.46,.0032,.22,.28,met=.4);KO=cizili_metal('e87a6a',.5,0.,halka=.008,koyu=.7);IC=kumas('0a1c26',None,koyu=.4);DR=deri('16323a',.42,True,'8ad0c8');GM=tasi('3ae0d8','70fff0',.9);DE=ham([(82,98,.35,.80)],gain=1.25);ME=ham([(85,100,.35,.70)],gain=1.35)
    alt(s,IC,deri('0c1e26',.42,False),PU,IC);gogus(s,PU,GU,'kat',IC)
    omuz_kat(s,'Left',LV,GU,1.35,3,PU);omuzluk(s,'deniz','Left',(.006,.040,.014),(0,-34,2),.46,DE);omuz_kat(s,'Right',LV,GU,1.35,3,PU);omuzluk(s,'mercan','Right',(.020,.050,.000),(0,170,-20),.50,ME)
    # mercan dalları ve inci dizileri
    rg=np.random.default_rng(7)
    for S,g in(('Left',1),('Right',-1)):
        A_=s.L[S]['A'];W=s.bone(A_[None],**{S+'Shoulder':.65,S+'Arm':.35});k=.70 if s.KZ else 1.
        for i in range(5):
            b=A_+np.array([g*(-.030+.012*i),.040,-.050+.016*i])*k;d=unit(np.array([g*rg.uniform(-.2,.5),1,rg.uniform(-.5,.2)]));l=rg.uniform(.09,.17)*k;e=b+d*l;s.boynuz([b,b+d*l*.5+rg.normal(0,.008,3),e],.0085*k,W,KO,1.,7,n=10)
            for q in(.4,.6,.78):f_=b+d*l*q;s.boynuz([f_,f_+unit(d+rg.normal(0,.8,3))*l*.30,f_+unit(d*1.4+rg.normal(0,.7,3))*l*.50],.0050*k,W,KO,1.,6,n=7)
    for j,(h,sr) in enumerate(((.02,.030),(.02,.058),(.02,.088))):
        a_,b_=[nk(s,top-h-(.045 if s.KZ else 0),g*(50-5*j),.034*s.q) for g in(-1,1)];u=np.linspace(0,1,30-2*j)[:,None];L=a_*(1-u)+b_*u;L[:,1]-=sr*4*(u*(1-u))[:,0]*(s.q+.1)
        for p in L:d=np.degrees(np.arctan2(p[0]-s.t.C[0,0],p[2]-np.interp(p[1],s.t.C[:,1],s.t.C[:,2])));q=nk(s,p[1],d,.030 if not s.KZ else .014);s.stud(q,yn(d),s.wt([q[1]]),IN,.0056*(.8 if s.KZ else 1),1.,6)
    dikyaka(s,DR,GU,.040,0,GM);kemer(s,LV,GU,GM)
    et(s,180,66,.84,DA,lambda q:.045*np.cos(q*11)+.05*np.abs(q),.018,.15,GU,32,36);et(s,0,14,.68,DT,sivri(.11),.032,.07,GU,28,12)
    for g in(-1,1):et(s,g*70,30,.56 if not s.KZ else .34,DT,lambda q:.040*np.cos(q*9),.026,.11,GU,24,20);kurdele(s,nk(s,y+.03,g*112,.040*s.q),[g*.20,-1,-.10],.58*(.74 if s.KZ else 1),.026,DT,s.bone(s.t.C[:1],Hips=1.),.07,20,g)
    yaprak_etek(s,LV,GU,((34,.10),(52,.13),(72,.15),(94,.15)),.030,.045)
    kol(s,LV,GU,'zirh',DR);kol_diken(s,LV,((.04,.10),(.08,.115),(.12,.10)),.016,'tuy');bacak(s,LV,GU,DR,LV,diz_tas(IN,GU));son(s)
def diken(s):
    y,top,hm=hz(s);AL=cizili_metal('c08a58',.24,koyu=.5,uc='f0c898');DK=cizili_metal('2a1a1c',.36,koyu=.5,uc='b01828',uca=.6);LV=levha('1e1518','b8804e',lambda c:tirman(c,2,min(.24,c.H*.8),.0034),'c01028',rough=.28,gen=.009);DR=deri('2a0c12',.46,True,'c08a58');DS=deri('171012',.44,True,'a02838');GU_=kumas('b00c22',None,'d89a60',None,.46,.0040,.24,.50);KI=kumas('6a0a16',lambda c:tirman(c,5 if c.W>.35 else 2,.44,.0044),'d89a60','1a0608',.52,.0030,.18,.40,met=.7);IC=kumas('12090c',None,koyu=.4);GM=tasi('e81028','ff2c44',1.);DI=ham([(168,8,.65,.55)],gain=1.15);YE=kumas('2e4a24',None,koyu=.4,rough=.7)
    def sarmasik(uz,S,t0,t1,tur,r=.0055,faz=0):
        tb=s.L[S][uz];u=np.linspace(0,1,54);T=t0+(t1-t0)*u;H=faz+u*2*np.pi*tur;of=(.013 if s.KZ else .020)+(.006 if uz=='leg' else 0);L=tb.pos(T,H,tb.r(T,H)+of);j=(tb.elbow if uz=='arm' else tb.knee);w=np.clip((T-j+.03)/.06,0,1)[:,None];a_,b_=((S+'Arm',S+'ForeArm') if uz=='arm' else (S+'UpLeg',S+'Leg'));A=s.bone(L,**{a_:1.})*(1-w)+s.bone(L,**{b_:1.})*w;k=.75 if s.KZ else 1.;s.trim(L,A,DK,r*k,sides=6)
        for i in range(3,52,4):o=unit(L[i]-tb.pos(T[i:i+1],H[i:i+1],np.array([0.]))[0]);t_=unit(L[i+1]-L[i-1]);s.boynuz([L[i],L[i]+o*.012*k+t_*.004,L[i]+o*.021*k+t_*.012],.0045*k,A[i:i+1],DK,.9,5,n=5)
    alt(s,IC,deri('16090c',.42,False),DS,DS);gogus(s,LV if s.KZ else DR,AL,'kumas')
    if not s.KZ:s.torso_plate(top-.225,top-.010,-78*D,78*D,.030,LV,AL,20,44,lambda q,k:.016*np.exp(-((np.abs(q)-.36)/.24)**2-((k-.35)/.28)**2),.0044,'tblr',(lambda q:-.07*np.exp(-(q/.25)**2),lambda q:.12*np.abs(q)**1.4));s.torso_plate(top-.23,top-.010,100*D,260*D,.026,LV,AL,16,38,None,.0042,'tblr',(lambda q:-.05*(1-np.abs(q)),lambda q:.08*np.abs(q)))
    amblem(s,'diken',top-(.140 if not s.KZ else .160),.230,DI,(0,0,14),.036 if not s.KZ else .012,pk=1.6)
    for S,g in(('Left',1),('Right',-1)):
        omuz_kat(s,S,LV,AL,1.35,3);omuzluk(s,'diken_agiz',S,(.016,.036,-.004),(0,0,-26),.42,DI);omuzluk(s,'diken_agiz',S,(.034,.022,.026),(16,-20,-58),.34,DI);omuzluk(s,'diken_agiz',S,(-.004,.034,-.036),(-18,14,-4),.32,DI)
        # gül: iç içe açılan yapraklar
        A_=s.L[S]['A'];W=s.bone(A_[None],**{S+'Shoulder':.62,S+'Arm':.38});k=.72 if s.KZ else 1.;c=A_+np.array([g*.012,.062,.050])*k;o=unit(np.array([g*.25,.55,.90]));x=unit(np.cross([0,1.,0],o));v=np.cross(o,x)
        for j,(m_,R_,ac) in enumerate(((3,.018,.25),(5,.030,.62),(6,.044,1.05),(7,.056,1.50))):
            for i in range(m_):a_=i*2*np.pi/m_+j*.7;e=x*np.cos(a_)+v*np.sin(a_);s.kanatcik([c+e*.006*k,c+(e*R_*.62+o*(.030-.006*j))*k,c+(e*R_*(.75+.25*ac)+o*(.040-.013*j))*k],R_*.62*k,W,GU_,unit(o*ac-e*.6),8,7,.002,-.006*k,None,uc=.35,bel=.7)
        sarmasik('arm',S,s.L[S]['arm'].elbow-.12*s.q,s.L[S]['arm'].len-.03,2.6,faz=g);sarmasik('leg',S,s.L[S]['leg'].knee-.17,s.L[S]['leg'].len-.07,2.8,.0062,g)
    dikyaka(s,DS,AL,.045,0,GM);yaka_tuy(s,DK,7,.12,.012,.7);kemer(s,DS,AL,None,.070);amblem(s,'diken',y+(.052 if not s.KZ else .030),.110,DI,(0,0,14),.036 if not s.KZ else .020)
    # gül yaprağı etek
    for j,(l,n0) in enumerate(((.40,9),(.28,9),(.16,10))):
        for d in np.linspace(40+6*j,320-6*j,n0):q=nk(s,y+(.020 if s.KZ else .040),d,(.016 if s.KZ else .030)+.007*j);o=yn(d);l_=l*(.66 if s.KZ else 1.10)*(1+.35*np.exp(-((d-180)/55)**2));k=len(s.parts);s.kanatcik([q+[0,.012,0],q+o*(.050+.012*j)-[0,l_*.5,0],q+o*(.085+.02*j)-[0,l_,0]],.085*(.80 if s.KZ else 1.15)*(1-.14*j),kisi(s,q),GU_ if j!=1 else KI,o+[0,.3,0],14,9,.002,-.012,None,uc=.42,bel=.55)
    et(s,180,50,.78,KI,sivri(-.05),.012,.13,AL,30,26);et(s,0,12,.60,KI,sivri(.12),.034,.06,AL,26,11)
    kol(s,LV,AL,'zirh',DS);bacak(s,LV,AL,DS,LV,diz_bicak(DK,((-1,.05),(0,.08),(1,.05)),.011,GM));son(s)
def yilan(s):
    y,top,hm=hz(s);YM=cizili_metal('5a7a4a',.26,koyu=.45,uc='c8ff8a',uca=.55);DA=lambda c:[yay([[c.W*.04,c.H*.04],[c.W*.22,c.H*.35],[c.W*.10,c.H*.65],[c.W*.24,c.H*.98]],.0034,.0010),yay([[c.W*.22,c.H*.35],[c.W*.42,c.H*.26]],.0022,.0005),yay([[c.W*.10,c.H*.65],[c.W*.36,c.H*.80]],.0022,.0005)]
    def ze(t,k_):
        p=levha(t,k_,DA,'a8ff40',rough=.20,gen=.009,met=.7)
        def f(c):q=p(c);h,m=kabart(c,DA(c));c.isi=C('7aff20')*(m*(c.e>.010)*.95)[...,None];return q
        return f
    LV=ze('12281a','4a7a3a');PU=pul('17402a','7ac850',.030,.20,.85,sivri=.7,sirt=.9);DR=deri('101c14',.42,True,'6aa850');KU=kumas('0f2a1c',DA,'a0ff58','07140c',.52,.0030,.18,.40,met=.3);IC=kumas('0a140e',None,koyu=.4);GM=tasi('60f020','90ff40',1.);ZE=ham([(30,72,.62,.60)],gain=1.15,guc=1.05);AG=levha('16351f','8adf50',lambda c:[yay([[0,0],[0,c.H]],.0030,.0008)],'6adf30',.18,.005,.6)
    alt(s,PU if not s.KZ else DR,deri('0a120c',.42,False),DR,DR);gogus(s,LV,YM,'kumas')
    if not s.KZ:# parçalı kabuk göğüs
        for i,(a_,b_) in enumerate(((.225,.150),(.165,.095),(.108,.045),(.056,-.004))):s.torso_plate(top-a_-.02,top-b_-.0,-82*D,82*D,.030-.003*i+.010*(i<2),LV,YM,9,42,lambda q,k,i=i:.014*np.exp(-((np.abs(q)-.36)/.24)**2)*(i>1),.0036,'tb',(lambda q:-.045*(1-np.abs(q)),lambda q:.030*np.abs(q)))
    s.torso_plate(top-.24,top-.010,100*D,260*D,.026,LV,YM,16,38,None,.0042,'tblr') if not s.KZ else None
    for S,g in(('Left',1),('Right',-1)):
        omuz_kat(s,S,LV,YM,1.40,3,PU);omuzluk(s,'zehir',S,(.026,.030,-.010),(-8,172,20),.54,ZE);omuzluk(s,'zehir',S,(.044,.010,.030),(10,160,52),.36,ZE)
        A_=s.L[S]['A'];W=s.bone(A_[None],**{S+'Shoulder':.65,S+'Arm':.35});k=.70 if s.KZ else 1.
        for z in(-.045,.0,.045):b=A_+np.array([g*-.020,.055,z])*k;s.boynuz([b,b+np.array([g*.015,.055,z*.3])*k,b+np.array([g*.050,.085,z*.5])*k],.0100*k,W,YM,.85,8)
    n=s.aa['Neck']
    for an in np.linspace(18,162,9):r=an*D;k=.80 if s.KZ else 1.;h=(.155+.105*np.sin(r)**2)*k;b=n+np.array([np.cos(r)*.100,-.050,-.034-.060*np.sin(r)])*k;d=unit(np.array([np.cos(r)*.85,1.,-.30*np.sin(r)]));s.kanatcik([b,b+d*h*.55-[0,0,.018],b+d*h+[0,0,.012]],.0300*k,s.bone(b[None],Spine2=.88,Neck=.12),AG,[-np.cos(r)*.6,.1,1],12,7,.004,.007,None,uc=.62,bel=.55)
    p=nk(s,top-(.150 if not s.KZ else .165),0,.046 if not s.KZ else .018);W=s.wt([p[1]]);s.stud(p,[0,0,1],W,GM,.022*s.q,.8,14);s.ringp(p,[0,0,1],.027*s.q,YM,W,.005*s.q);[s.boynuz([p+np.array([np.cos(a*D),np.sin(a*D),0])*.024*s.q,p+np.array([np.cos(a*D)*.055,np.sin(a*D)*.055,.010])*s.q,p+np.array([np.cos((a+18)*D)*.088,np.sin((a+18)*D)*.088,-.012])*s.q],.0085*s.q,W,YM,.8,8) for a in(20,75,105,160,215,270,325)]
    dikyaka(s,DR,YM,.040,0,GM);kemer(s,DR,YM,GM);levha_etek(s,LV,YM,((.40,24),(.28,26),(.16,28)),64,.024,-.095)
    et(s,180,50,.72,KU,yirtik(.14,1.7),.016,.13,YM,30,28);et(s,0,12,.60,KU,sivri(.14),.030,.06,YM,26,11)
    # kuyruk omurgası
    for i in range(6):q=nk(s,y+.02,180,.030*s.q)+np.array([0,-.075*i*s.q,-.012*i*s.q-.02]);s.boynuz([q,q+np.array([0,-.020,-.040])*s.q,q+np.array([0,.012,-.085+.008*i])*s.q],.0120*s.q,s.bone(q[None],Hips=1.),YM,.7,8)
    kol(s,LV,YM,'zirh',DR);kol_diken(s,AG,((.035,.12),(.080,.14),(.125,.11)),.015,'tuy');bacak(s,LV,YM,DR,LV,diz_bicak(AG,((-1,.06),(0,.10),(1,.06)),.014,GM));son(s)
def buz(s):
    y,top,hm=hz(s);GU=cizili_metal('c4d4e6',.16,koyu=.66,uc='ffffff')
    def kr(c):
        k=c.v/c.H;n=nz(c,.02);fa=np.abs(((c.x/(c.W/2)*1.5+.25)%1)-.5)*2;col=B.mixc(flat_(c,C('2f8fe0')),C('f4fcff'),np.clip(.08+.70*k+.35*(fa>.62)+.25*(n-.5),0,1));c.isi=C('4ab0ff')*(.38*(.3+.8*(1-k))*(.6+.8*n))[...,None];return col,np.clip(.08+.10*n,.05,.3),np.full_like(n,.15),Hm(c,fa*.0012)
    KA_=lambda c:sum([[np.stack([x+np.cos(a)*np.linspace(0,r,10),yy+np.sin(a)*np.linspace(0,r,10),np.linspace(.0030,.0008,10)],1) for a in np.arange(0,np.pi*2,np.pi/3)]+[np.stack([x+np.cos(a)*r*.6+np.cos(a+q)*np.linspace(0,r*.28,6),yy+np.sin(a)*r*.6+np.sin(a+q)*np.linspace(0,r*.28,6),np.full(6,.0014)],1) for a in np.arange(0,np.pi*2,np.pi/3) for q in(-.9,.9)] for x,yy,r in((c.W*.12,c.H-.075,min(.055,c.W*.12+.02)),(c.W*.34,c.H-.055,min(.040,c.W*.1+.01)),(c.W*.22,c.H-.17,.028))],[])
    LV=levha('dfeaf6','8ac4f0',lambda c:dal(.003,c.H*.12,66,min(c.W*.85,c.H*.6),.0040,1),'5aa8e8',rough=.16,gen=.010,met=.7);LB=levha('2a6ab8','d8ecff',lambda c:dal(.003,c.H*.12,66,min(c.W*.85,c.H*.6),.0036,1),rough=.18,gen=.009);KB=kumas('dce8f4',KA_,'5aa4e4','3a78c0',.50,.0028,.16,.20,bgen=.020,met=.5);KM=kumas('2f68b0',KA_,'eaf6ff',None,.48,.0030,.20,.30,met=.6);IC=kumas('b8cce0',None,koyu=.25);DR=deri('8aa4c0',.42,True,'f0f8ff');GM=tasi('4ab4ff','80d0ff',1.);BZ=ham([(98,114,.35,.72)],gain=1.08);KR=kurk_b('b8cadc','ffffff')
    alt(s,IC,deri('6a86a6',.42,False),KB,IC);gogus(s,LV,GU,'levha',KB);amblem(s,'buz_tas',top-(.140 if not s.KZ else .165),.170,BZ,(0,0,0),.040 if not s.KZ else .012)
    for S,g in(('Left',1),('Right',-1)):
        omuz_kat(s,S,LV,GU,1.35,3,LB);omuzluk(s,'buz',S,(.030,.030,-.006),(0,180,-34),.62,BZ);omuzluk(s,'buz',S,(.010,.040,-.040),(-10,160,-62),.48,BZ)
        A_=s.L[S]['A'];W=s.bone(A_[None],**{S+'Shoulder':.62,S+'Arm':.38});k=.72 if s.KZ else 1.
        for a_,z,l in((74,.030,.13),(48,.055,.12),(96,-.010,.10)):r=a_*D;e=unit(np.array([g*np.cos(r),np.sin(r),z*4]));b=A_+np.array([g*.008,.036,z])*k;s.kanatcik([b,b+e*l*.45*k,b+e*l*k],.0165*k,W,kr,[0,.1,1],8,5,.010,.012,None,uc=.55,bel=.7)
    kurk_yaka(s,P=KR,boy=.125);dikyaka(s,LB,GU,.030,0,GM);kemer(s,LB,GU,GM,.080)
    et(s,180,70,.86,KB,yuvar(.08),.018,.16,GU,34,36);et(s,0,14,.72,KM,sivri(.11),.032,.07,GU,28,12)
    if not s.KZ:[et(s,g*60,40,.80,KB,egik(.14,g),.022,.13,GU,30,26) for g in(-1,1)]
    yaprak_etek(s,kr,None,((26,.10),(42,.15),(58,.19),(76,.21),(96,.20),(118,.17),(140,.13)),.017,.050,.022)
    pelerin(s,KM,GU,.88,62,.064,.13,KB,lambda q:.05*np.abs(q))
    kol(s,LV,GU,'zirh',DR);kol_diken(s,kr,((.045,.10),(.085,.12),(.125,.09)),.012,'tuy');bacak(s,LV,GU,DR,LV,diz_bicak(kr,((-1,.06),(0,.095),(1,.06)),.013,GM));son(s)
def abis(s):
    y,top,hm=hz(s);CE=cizili_metal('5a6670',.26,koyu=.5,uc='8af0ec',uca=.6);YV=lambda c:[yay([[c.W*q,c.H*.06],[c.W*(q*.72+.03),c.H*.5],[c.W*q*.42,c.H*.96]],.0034,.0010) for q in(.10,.24,.38)]
    def ab(t,k_):
        p=levha(t,k_,YV,'3ae0d8',rough=.24,gen=.012)
        def f(c):q=p(c);h,m=kabart(c,YV(c));c.isi=C('20d8d0')*(m*(c.e>.013)*.85)[...,None];return q
        return f
    LV=ab('2c343c','8a98a2');PU=pul('30383f','4ad0c8',.040,.24,sivri=.9,sirt=1.);DR=deri('171c20',.44,True,'4aa8a4');ZA=kumas('14383c',YV,'5af0e6','0a1416',.50,.0028,.16,.40,met=.5);IC=kumas('0d1214',None,koyu=.4);GM=tasi('20e0d8','60fff4',1.);AB=ham([(82,96,.50,.55)],gain=1.45,guc=1.05)
    alt(s,IC,deri('0e1214',.42,False));gogus(s,LV,CE,'levha',PU);amblem(s,'abis_orta',top-(.130 if not s.KZ else .150),.250,AB,(0,0,0),.040 if not s.KZ else .012,pk=1.6)
    for S in LR:omuz_kat(s,S,LV,CE,1.75,4,PU);omuzluk(s,'abis',S,(.012,.060,.004),(0,-14,18),.52,AB);omuzluk(s,'abis',S,(.000,.050,-.050),(-14,26,40),.44,AB);uzuvda(s,'abis',S,'arm',.030,90,.24,AB,(0,0,-10));uzuvda(s,'abis_orta',S,'leg',.010,0,.17,AB,(0,0,0),.018)
    n=s.aa['Neck'];k=.78 if s.KZ else 1.
    for g in(-1,1):
        for i in range(3):b=n+np.array([g*(.060+.026*i),-.045-.012*i,-.090+.018*i])*k;s.boynuz([b,b+np.array([g*.030,.075,-.050])*k,b+np.array([g*.060,.165-.030*i,-.045])*k],.0185*k,s.bone(b[None],Spine2=.92,Neck=.08),CE,.8,10)
    dikyaka(s,DR,CE,.060,0,GM);kemer(s,LV,CE,None,.100);amblem(s,'abis_orta',y+(.050 if not s.KZ else .028),.120,AB,(0,0,0),.036 if not s.KZ else .018)
    levha_etek(s,LV,CE,((.46,26),(.33,28),(.20,30)),62,.026,-.085,.013);levha_etek(s,PU,CE,((.42,24),(.26,26)),138,.022,-.085,.012);et(s,0,14,.62,ZA,sivri(.12),.030,.06,CE,26,12);et(s,180,30,.70,ZA,yirtik(.11,1.5),.014,.10,CE,28,18)
    kol(s,LV,CE,'zirh',DR);bacak(s,LV,CE,DR,LV,diz_boynuz(CE,.016));son(s)
def ilahi(s):
    y,top,hm=hz(s);AL=cizili_metal('e2ac3c',.16,koyu=.66,uc='fff0b0');LV=levha('d89a28','ffe49a',lambda c:dal(.003,c.H*.14,66,min(c.W*.85,c.H*.6),.0044,1)+[cizgi_daire(0,c.H*.45,min(c.W,c.H)*.16,.0030)],'a86810',rough=.18,gen=.009,cift=True);TU=kumas('e8761c',meander,'ffe08a','a83a10',.48,.0036,.22,.32,bgen=.024,met=.85);BZ=kumas('fbf4e6',meander,'e2ac3c','e2ac3c',.50,.0032,.16,.18,bgen=.018,met=.85);KR=kumas('b01c1c',meander,'ffd870',None,.48,.0030,.20,.30,met=.85);IC=kumas('f2e6d0',None,koyu=.22);DR=deri('8a4a1c',.48,True,'f0c860');GM=tasi('ff5a18','ffa040',.9);BO=lambda c:(flat_(c,C('7a2a18'))*(.8+.4*nz(c,.01))[...,None],np.full((c.h,c.w),.42,np.float32),np.zeros((c.h,c.w),np.float32),Hm(c,np.zeros((c.h,c.w),np.float32)));IL=ham([(16,28,.72,.86)],gain=1.08)
    alt(s,IC,DR,IC,TU);gogus(s,BZ if not s.KZ else LV,AL,'kumas')
    # tek omuzdan inen turuncu örtü
    for i,o_ in enumerate((0,.0,.0)):serit(s,[(top-.015-.05*i if not s.KZ else top-.070-.03*i,62-8*i),(top-.12-.03*i,20-6*i),(y+.15-.02*i,-30),(y+.07,-74+6*i)],(.044-.006*i)*(.62 if s.KZ else 1),(TU,KR,TU)[i],AL if i==2 else None,(.018+.004*i) if not s.KZ else .012+.003*i)
    serit(s,[(top-.015,120),(top-.12,160),(y+.15,206),(y+.07,254)],.050*(.62 if s.KZ else 1),TU,AL,.020 if not s.KZ else .014)
    # geniş altın gerdanlık ve boncuk dizileri
    if not s.KZ:s.torso_plate(top-.075,hm-.010,-np.pi,np.pi,.030,LV,AL,10,64,lambda q,f:.010*f,.0040,'tb',(lambda q:-.050*np.exp(-(q/.16)**2)-.030*np.exp(-((np.abs(q)-1)/.2)**2),lambda q:0*q));p=nk(s,top-.085,0,.044);W=s.wt([p[1]]);s.stud(p,[0,0,1],W,GM,.017,.8,16);s.ringp(p,[0,0,1],.021,AL,W,.0045)
    else:s.collar(hm-.052,hm+.004,0,.016,.010,LV,AL,8,44)
    for j,(sr,w_) in enumerate(((.085,40),(.125,46))):
        a_,b_=[nk(s,top-.03-(.045 if s.KZ else 0),g*w_,.040*s.q) for g in(-1,1)];u=np.linspace(0,1,26+4*j)[:,None];L=a_*(1-u)+b_*u;L[:,1]-=sr*4*(u*(1-u))[:,0]*(s.q+.12)
        for i,p in enumerate(L):d=np.degrees(np.arctan2(p[0]-s.t.C[0,0],p[2]-np.interp(p[1],s.t.C[:,1],s.t.C[:,2])));q=nk(s,p[1],d,.036 if not s.KZ else .020);s.stud(q,yn(d),s.wt([q[1]]),BO if i%5 else AL,.0078*(.75 if s.KZ else 1),1.,6)
    amblem(s,'ilahi',top+(.115 if not s.KZ else .130),.56,IL,(-6,0,0),.095 if not s.KZ else .070,180,1.5,'sirt',.74)
    for S in LR:omuz_kat(s,S,LV,AL,1.10,2);omuzluk(s,'ilahi',S,(.030,.040,.0),(0,-16 if 0 else 0,-52),.26,IL)
    for S in LR:s.wrap(S,'arm',.095 if not s.KZ else .070,.125 if not s.KZ else .092,LV,AL,.010 if not s.KZ else .005,er=.0028)
    kemer(s,LV,AL,GM,.085)
    # bol dökümlü dhoti ve ön pile
    for g in(-1,1):et(s,g*62,58,.62 if not s.KZ else .30,TU,(lambda q,g=g:.05-.16*np.clip(-g*q,0,1)**1.2),.020,.12,AL,28,32,.62,.026)
    for i,(w,l,P) in enumerate(((17,.72,BZ),(11,.60,KR))):et(s,0,w,l,P,lambda q:.025*np.cos(q*14),.030+.008*i,.07,AL,28,18,.42,.018)
    et(s,180,44 if not s.KZ else 62,.74,BZ,lambda q:.025*np.cos(q*14),.014,.13,AL,30,28,.4,.020)
    for g in(-1,1):kurdele(s,nk(s,y+.05*s.q,g*58,.040*s.q+.004),[g*.16,-1,.06],.60*(.70 if s.KZ else 1),.034,KR if g>0 else TU,s.bone(s.t.C[:1],Hips=1.),.05,20,g,AL)
    for g in(-1,1):p=nk(s,y+.03*s.q,g*30,.050*s.q);W=s.bone(p[None],Hips=1.);zincir(s,p,p-[0,.10*s.q,0],0,AL,W,.0030,8);s.boynuz([p-np.array([0,.095,0])*s.q,p-np.array([0,.125,0])*s.q,p-np.array([0,.150,0])*s.q],lambda t_:.016*s.q*(.35+.65*t_),W,AL,1.,10,n=8)
    kol(s,LV,AL,'zirh',DR);bacak(s,LV,AL,DR,LV,diz_tas(GM,AL));son(s)
