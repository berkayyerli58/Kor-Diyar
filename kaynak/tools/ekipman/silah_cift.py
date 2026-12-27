"""Savaşçının çift el silahları (229): c0..c13. python3 silah_cift.py ÇIKTI [c0 c5 ...]
Yarım ölçekte çizilir, yazarken iki katına çıkar. y=0 sağ avuç, y=-.17 sol avuç; ağız +y, tek ağızlı silahta keskin yan +x.
Özgün çizimdir; başka oyundan model, doku ya da çizgi alınmamıştır."""
from silah_nin2 import *
import silah_nin2 as S2
AIL=[
 dict(ad='Acemi Kargısı',ana='8b9298',ikinci='45494e',sus='8f969c',deri='4a3220',tas=None,ener=None,desen='yok'),
 dict(ad='Kır Demiri',ana='9aa0a4',ikinci='54504a',sus='a08a5c',deri='5a3c24',tas=None,ener=None,desen='cizik'),
 dict(ad='Bozkır Dişi',ana='a9a49a',ikinci='4b3a26',sus='b0803e',deri='3c2718',tas='c8742a',ener=None,desen='damar'),
 dict(ad='Kara Nöbet',ana='3a3f46',ikinci='22262c',sus='8d98a4',deri='1b1c20',tas='5f86a8',ener=None,desen='pul'),
 dict(ad='Kurt Kıran',ana='7d8890',ikinci='343c44',sus='c2ccd4',deri='2c2a2c',tas='58c0d8',ener='58c0d8',desen='cizik'),
 dict(ad='Kızıl Hilal',ana='b4aca6',ikinci='5e1016',sus='c69a50',deri='2a1012',tas='ff2c30',ener='e02428',desen='damar'),
 dict(ad='Gece Yaran',ana='22355e',ikinci='141c34',sus='c4d0de',deri='12162a',tas='6fa8ff',ener='4a86ff',desen='kivrim'),
 dict(ad='Fırtına Dişi',ana='c2ccd6',ikinci='2c4a58',sus='dbe4ec',deri='1c2e38',tas='38e0d8',ener='30d8d0',desen='simsek'),
 dict(ad='Altın Hüküm',ana='dda844',ikinci='17244e',sus='ecc060',deri='141a34',tas='c81c30',ener='ffd070',desen='kivrim'),
 dict(ad='Ejder Ocağı',ana='4a3c36',ikinci='2a1f1c',sus='a8602c',deri='1c1210',tas='ff6a1c',ener='ff5a14',desen='kor'),
 dict(ad='Ay Demiri',ana='d4dce6',ikinci='5c7090',sus='eef3f8',deri='2c3a54',tas='5cb4ff',ener='58b0ff',desen='halka'),
 dict(ad='Gök Muhafızı',ana='2e3442',ikinci='1b2030',sus='e0b04c',deri='161a28',tas='48c8ff',ener='58d0ff',desen='tuy'),
 dict(ad='Kıyamet Baltası',ana='4c4648',ikinci='262224',sus='8a8488',deri='181416',tas='ff3a18',ener='ff3a18',desen='kor'),
 dict(ad='Kor İmparatoru',ana='1e1b20',ikinci='6a0e16',sus='e2ac48',deri='140e10',tas='ff5a1c',ener='ff6a20',desen='halka')]
for _q in AIL:_q['astar']=_q['sus']
SET[:]=AIL
def sim(R): R=list(R);return R+[(-p[0],)+tuple(p[1:]) for p in R[::-1]]
def kaydir(P,k,y0,ky=None): return [(p[0]*k,y0+(p[1]-y0)*(ky or k))+tuple(p[2:]) for p in P]
SY,SR=-.200,.0085
def govde(s,r,boya,ust=.235,halka=(.045,-.045,-.125),sargi=True,k=1.):
    """Sap: iki avucun yerinde deri sargı, aralarda bilezik."""
    s.lathe([(SR*k*.96,SY),(SR*k,-.10),(SR*k,.10),(SR*k*1.05,ust)],boya,14)
    if sargi:
        for a,b in((-.040,.040),(-.196,-.130)):
            s.lathe([(SR*k,a),(SR*k*1.12,a+.004),(SR*k*1.10,(a+b)/2),(SR*k*1.12,b-.004),(SR*k,b)],r.sap,14)
            for y in np.arange(a+.009,b-.006,.0125):s.tube(np.stack([np.cos(np.linspace(0,2*np.pi,15)[:-1])*SR*1.13*k,y+.0030*np.sin(np.linspace(0,2*np.pi,15)[:-1]),np.sin(np.linspace(0,2*np.pi,15)[:-1])*SR*1.13*k],1),.0012,r.sap,5,True)
    for y in halka:s.lathe([(SR*k,y-.006),(SR*1.42*k,y-.003),(SR*1.42*k,y+.003),(SR*k,y+.006)],r.sus_,16)
def yaka(s,r,y=.225,R_=.0165,h=.030,p=None): s.lathe([(SR,y-h),(R_*.80,y-h*.9),(R_*.72,y-h*.45),(R_,y-h*.15),(R_*1.08,y+.004),(R_*.86,y+.012),(R_*.70,y+.018)],p or r.sus2,20,sz=.92)
def arka(s,r,tur=0,b=1.):
    y=SY
    s.lathe([(SR,y+.012),(.0140*b,y+.006),(.0140*b,y-.002),(.0100*b,y-.010),(0,y-.012)],r.sus_,16)
    if tur==1:s.lathe([(0,y-.044*b),(.0110*b,y-.032*b),(.0135*b,y-.022*b),(.0090*b,y-.010*b),(.006,y)],r.duz2,14)
    if tur==2: levha(s,sim([(.004,y-.002,1),(.024*b,y-.016),(.030*b,y-.034,1),(.013*b,y-.040),(0,y-.072*b,1)]),.0062,agizb(r.q['ana'],'f2f4f8',.006,None,'yok'),.006);s.gemc((0,y-.024,0),.0075*b,r.tas_ if r.q['tas'] else r.sus_,1.2,8)
    if tur==3:
        levha(s,sim([(.004,y-.004,1),(.026*b,y-.006),(.050*b,y-.026,1),(.026*b,y-.030),(.018*b,y-.046),(0,y-.078*b,1)]),.0075,r.A2,.006);tas2(s,r,0,y-.028,.0090*b,.0085,12);[boynuz(s,[(g*.008,y+.002),(g*.030*b,y+.006),(g*.040*b,y+.026)],.0050,r.sus_) for g in(1,-1)]
def alev(s,r,P,rr=.0030,z=.0105,p=None): [s.tube(egri(P,40)+Z_*q*z,rr*np.linspace(1,.35,40),p or r.tas_,7) for q in(1,-1)]
def suslu(s,r,P,rr=.0024,z=.0095,ince=.35): kenarli(s,P,rr,r.sus_,z,ince,34)
def cift(f): f(1);f(-1)
def ay(g,P): return [(g*p[0],)+tuple(p[1:]) for p in P][::1 if g>0 else -1]
def c0(s,r):
    """Dövme demir, yaprak ağızlı kısa boylu kargı; koyu ahşap sap."""
    govde(s,r,ahsap('3a2616','5e4028'),.250,(.047,-.047));P=sim([(.012,.246,1),(.050,.300),(.064,.370),(.052,.480),(.026,.590),(0,.690,1)])
    levha(s,P,.0085,agizb('858c93','d2d8de',.015,None,'yok',koyu='3a3e44'),.015);s.lathe([(.0115,.200),(.0135,.215),(.0120,.250),(.0075,.330),(.0035,.470),(0,.560)],m('6e757c',.38,.5,None,False),14,sz=1.05)
    cift(lambda g:levha(s,ay(g,[(.010,.236,1),(.040,.226),(.058,.244,1),(.036,.254),(.012,.258,1)]),.0075,r.duz2,.004));yaka(s,r,.216,.0145,.022,r.duz2);arka(s,r,1,.9)
    [s.tube(np.stack([np.cos(a:=np.linspace(0,2*np.pi,15)[:-1])*.0130,.196+i*.005+0*a,np.sin(a)*.0130],1),.0020,r.sap,5,True) for i in range(4)]
def c1(s,r):
    """Kır Demiri: enli, pratik kesim başı; küt sırt, iri perçinler."""
    govde(s,r,ahsap('4a3018','7a5530'),.300,(.047,-.047))
    levha(s,[(-.040,.262,1),(-.052,.330),(-.050,.450),(-.036,.560,1),(-.020,.610,1),(.030,.664),(.086,.690,1),(.094,.600),(.098,.480),(.090,.360),(.066,.276,1),(.030,.292),(0,.262)],.0100,agizb('90969b','dfe4e8',.022,None,'cizik',koyu='3c3a36'),.022,delik=[[(-.026,.500,1),(-.012,.480),(.004,.500,1),(-.010,.530)]])
    levha(s,[(-.034,.240,1),(-.044,.300),(-.036,.420,1),(.010,.420,1),(.030,.330),(.022,.240,1)],.0145,r.duz2,.004);[s.stud([x,y,q*.0145],[0,0,q],s.A(1),r.sus_,.0070,.7,10) for x,y in((-.018,.270),(-.022,.330),(-.018,.392),(.006,.300),(.004,.360)) for q in(1,-1)]
    yaka(s,r,.246,.0165,.030);arka(s,r,1,1.1)
def c2(s,r):
    """Bozkır Dişi: uzun kavisli tek ağız, tunç pençe yuva."""
    govde(s,r,ahsap('33200f','5a3a1e'),.260)
    levha(s,[(-.026,.250,1),(-.052,.330),(-.058,.430),(-.040,.540),(.010,.650),(.104,.742,1),(.086,.640),(.078,.540),(.086,.450,1),(.064,.440,1),(.070,.350),(.050,.276),(.020,.250,1)],.0095,agizb('aca79c','f4f0e6',.020,None,'damar',koyu='4a3a26'),.020)
    suslu(s,r,[(-.030,.270),(-.050,.350),(-.050,.440),(-.026,.550),(.030,.650)],.0036,.0060);cift(lambda g:boynuz(s,[(g*.012,.236),(g*.046,.226),(g*.066,.252),(g*.058,.292)],.0085,r.sus_))
    levha(s,[(-.030,.226,1),(-.040,.270),(-.022,.320,1),(0,.296),(.024,.330,1),(.042,.270),(.030,.226,1)],.0135,r.iki,.004);tas2(s,r,0,.262,.0095,.0135);yaka(s,r,.226,.0165);arka(s,r,2,.85)
def c3(s,r):
    """Kara Nöbet: düz omuzlu kara çelik levha, geniş kanat çengeller, ağır denge topuzu."""
    govde(s,r,m('2a2d33',.45,.5,'ridge',False,None,.02),.260)
    P=sim([(.018,.262,1),(.054,.290),(.078,.330,1),(.062,.346),(.066,.470),(.078,.560,1),(.052,.600),(.028,.670),(0,.736,1)]);levha(s,P,.0088,agizb('3c424a','c6d2de',.013,None,'yok',koyu='14161a'),.013);levha(s,kaydir(P,.60,.270,.84),.0125,agizb('23272d','8d98a4',.005,'8d98a4','pul',.05,None,1,'0c0e11'),.005)
    cift(lambda g:levha(s,ay(g,[(.014,.232,1),(.060,.226),(.100,.262),(.112,.330,1),(.088,.290),(.056,.268),(.014,.266,1)]),.0105,agizb('4a525c','d6e0ea',.007,None,'yok',koyu='16181c'),.007))
    tas2(s,r,0,.262,.0115,.0140,8);yaka(s,r,.232,.0180,.034);s.lathe([(0,SY-.052),(.016,SY-.046),(.0215,SY-.028),(.016,SY-.010),(SR,SY)],r.duz2,8);[s.spike([np.cos(a)*.018,SY-.028,np.sin(a)*.018],[np.cos(a),0,np.sin(a)],s.A(1),r.sus_,.0060,.018,6) for a in np.arange(4)*np.pi/2]
def c4(s,r):
    """Kurt Kıran: köşeli geniş ağız, dişli sırt; siperlikte kurt başı."""
    govde(s,r,ahsap('201a18','3a302c'),.260)
    levha(s,[(-.024,.262,1),(-.056,.300),(-.086,.352,1),(-.060,.366,1),(-.090,.430,1),(-.062,.444,1),(-.088,.512,1),(-.056,.522,1),(-.066,.590,1),(-.020,.640),(.040,.744,1),(.066,.640),(.106,.560,1),(.094,.440),(.100,.330,1),(.060,.300),(.024,.262,1)],.0100,agizb('828d96','eef4f8',.018,'c2ccd4','cizik',.05,'58c0d8',.5,'2a3036'),.018)
    alev(s,r,[(-.010,.330),(-.018,.420),(-.006,.520),(.026,.620)],.0034,.0106);kr=m('97a2aa',.34,.6,'ridge',False,'3a4148',.012)
    for q in(1,-1): # kurt başı: alın, burun, kulak, göz
        s.stud([0,.262,q*.008],[0,0,q],s.A(1),kr,.0260,.75,14);s.spike([0,.262,q*.020],[0,-.9,q*.55],s.A(1),kr,.0140,.040,8);cift(lambda g:(s.spike([g*.016,.278,q*.014],[g*.35,1,q*.15],s.A(1),kr,.0090,.040,6),s.stud([g*.0095,.262,q*.0258],[g*.3,0,q],s.A(1),r.tas_,.0036,.9,8)))
    cift(lambda g:boynuz(s,[(g*.018,.246),(g*.052,.232),(g*.078,.250),(g*.084,.290)],.0095,kr));yaka(s,r,.226,.0175);arka(s,r,2,.95)
def c5(s,r):
    """Kızıl Hilal: büyük hilal kesim kenarı, koyu kızıl çekirdek."""
    govde(s,r,m('3a1014',.5,.4,'ridge',False,'14080a',.02),.330)
    a=np.linspace(-78,96,18)*D;cx,cy=-.060,.480;dis=[(cx+.196*np.cos(q),cy+.236*np.sin(q)) for q in a];ic=[(cx+.020+.108*np.cos(q),cy+.010+.150*np.sin(q)) for q in a[::-1]]
    levha(s,[dis[0]+(1,)]+dis[1:-1]+[dis[-1]+(1,)]+ic[1:-1],.0090,agizb('b8b0aa','fbf6f2',.020,None,'yok',koyu='5a1a1c'),.020)
    levha(s,[(-.030,.262,1),(-.062,.330),(-.074,.440),(-.060,.560),(-.020,.690,1),(.012,.610),(.056,.560,1),(.034,.500),(.052,.420,1),(.026,.350),(.024,.262,1)],.0130,agizb('661018','e0b060',.007,'c69a50','damar',.05,'e02428',.8,'1c0608'),.007)
    [levha(s,[(.012,y-.016,1),(.050,y-.012+k*.5),(.112,y-.014+k,1),(.112,y+.016+k,1),(.050,y+.014+k*.5),(.012,y+.016,1)],.0115,r.sus2,.004) for y,k in((.372,-.020),(.572,.018))];levha(s,[(-.056,.360,1),(-.104,.340),(-.128,.380,1),(-.100,.386),(-.112,.430,1),(-.066,.430,1)],.0085,r.A2,.006)
    tas2(s,r,-.012,.470,.0150,.0150,14);cift(lambda g:boynuz(s,[(g*.012,.240),(g*.040,.234),(g*.056,.262)],.0075,r.sus_));yaka(s,r,.234,.0180);arka(s,r,2,1.)
def c6(s,r):
    """Gece Yaran: lacivert çelik, gümüş pahlı, iki yanı kademeli dar uzun ağız."""
    govde(s,r,m('1a2444',.4,.5,'ridge',False,'0a0e1c',.02),.260)
    P=sim([(.020,.258,1),(.044,.300),(.074,.324,1),(.058,.360),(.064,.430),(.092,.476,1),(.068,.500),(.060,.590),(.030,.680),(0,.768,1)]);levha(s,P,.0088,agizb('2a4070','eaf2fc',.014,None,'yok',koyu='0e1630'),.014);levha(s,kaydir(P,.58,.262,.86),.0125,agizb('16203e','c4d0de',.005,'c4d0de','kivrim',.055,'4a86ff',.7,'060a18'),.005)
    alev(s,r,[(0,.330),(0,.450),(0,.560),(0,.660)],.0036,.0132)
    cift(lambda g:(levha(s,ay(g,[(.012,.226,1),(.052,.206),(.094,.216),(.122,.268,1),(.094,.250),(.076,.276,1),(.060,.254),(.014,.268,1)]),.0110,r.iki,.005),suslu(s,r,[(g*.014,.232),(g*.056,.216),(g*.092,.224),(g*.118,.260)],.0028,.0086)))
    tas2(s,r,0,.250,.0130,.0150,14);yaka(s,r,.222,.0180);arka(s,r,3,.9)
def c7(s,r):
    """Fırtına Dişi: üst üste şimşek levhaları, turkuaz dikiş."""
    govde(s,r,m('28424e',.4,.5,'ridge',False,'101c22',.02),.260)
    levha(s,[(-.022,.258,1),(-.080,.350,1),(-.046,.356,1),(-.104,.470,1),(-.058,.470,1),(-.088,.590,1),(-.030,.560,1),(.030,.770,1),(.044,.600,1),(.096,.620,1),(.058,.490,1),(.108,.496,1),(.058,.360,1),(.086,.346,1),(.022,.258,1)],.0085,agizb('c4ced8','ffffff',.014,None,'yok',koyu='4c6474'),.014)
    levha(s,[(-.014,.264,1),(-.050,.346,1),(-.020,.356,1),(-.062,.452,1),(-.024,.456,1),(-.040,.540,1),(.004,.500,1),(.026,.670,1),(.030,.520,1),(.056,.528,1),(.024,.410,1),(.056,.410,1),(.014,.264,1)],.0130,agizb('2c4a58','dbe4ec',.006,'dbe4ec','simsek',.05,'30d8d0',1.,'0e1a20'),.006)
    for q in(1,-1):s.tube(np.array([[-.004,.300,0],[.012,.360,0],[-.022,.400,0],[.006,.460,0],[-.008,.492,0],[.018,.540,0],[.024,.630,0]])+Z_*q*.0142,.0032,r.tas_,6)
    cift(lambda g:levha(s,ay(g,[(.012,.224,1),(.060,.214,1),(.112,.262,1),(.078,.260,1),(.104,.306,1),(.046,.274,1),(.012,.268,1)]),.0125,r.iki,.005));tas2(s,r,0,.248,.0130,.0150,6);yaka(s,r,.222,.0180);arka(s,r,2,1.1)
def c8(s,r):
    """Altın Hüküm: lacivert mineli iri altın ağız, kıvrım uçlar, kakma taş."""
    govde(s,r,m('17244e',.38,.5,'ridge',False,'080c1c',.02),.270)
    P=sim([(.024,.284,1),(.060,.312),(.074,.360),(.062,.400),(.080,.450),(.070,.500),(.090,.560),(.082,.606),(.126,.650),(.122,.704,1),(.090,.690),(.056,.690),(.040,.720,1),(.018,.716),(0,.790,1)])
    levha(s,P,.0090,agizb('e2ae4a','fff0c0',.013,None,'yok',koyu='6a4210',puruz=.20,ayna=.12),.013);levha(s,kaydir(P,.70,.300,.88),.0130,agizb('16244e','f0c860',.0055,'ecc060','kivrim',.060,None,1,'070b1c',.22,.14),.0055)
    ic=boyar(tasb('ffe8b0',1.1),lambda c,rr:np.clip(np.array([1.,.86,.55],np.float32)*(.35+.6*rr[0].mean(-1))[...,None],0,1));[s.tube(egri([(0,.350),(0,.470),(0,.590),(0,.690)],40)+Z_*q*.0132,.0072*np.sin(np.linspace(.35,2.9,40))**.7,ic,10,flat=.55) for q in(1,-1)]
    cift(lambda g:(levha(s,ay(g,[(.010,.236,1),(.044,.214),(.080,.226),(.100,.262),(.092,.300),(.066,.310,1),(.074,.280),(.058,.258),(.034,.262),(.030,.300,1),(.010,.300,1)]),.0135,r.sus2,.005),suslu(s,r,[(g*.034,.290),(g*.074,.306),(g*.092,.352),(g*.076,.398)],.0040,.0050),boynuz(s,[(g*.070,.620),(g*.112,.640),(g*.134,.690),(g*.112,.716)],.0060,r.sus_,z=0)))
    s.lathe([(0,.236),(.026,.246),(.034,.272),(.026,.300),(0,.312)],r.sus2,22,sz=.62);tas2(s,r,0,.272,.0165,.0200,16);tas2(s,r,0,.326,.0075,.0145,10);yaka(s,r,.226,.0190,.038);arka(s,r,3,1.1)
def c9(s,r):
    """Ejder Ocağı: ocak ağızlı ejder, dilinden kor çelik çıkar."""
    govde(s,r,m('2a1c16',.5,.4,'ridge',False,'0c0806',.02),.250)
    levha(s,[(-.026,.300,1),(-.066,.350),(-.092,.420,1),(-.066,.438,1),(-.098,.510,1),(-.068,.522,1),(-.084,.600,1),(-.040,.610),(.004,.690),(.090,.776,1),(.090,.660),(.122,.590,1),(.092,.566,1),(.124,.470,1),(.092,.454,1),(.104,.360),(.062,.310),(.026,.300,1)],.0115,agizb('2c2422','b87a4c',.016,None,'kor',.055,'ff5a14',1.2,'070403',.48,.28),.016,delik=[[(.006,.390,1),(-.014,.450),(.004,.500,1),(-.008,.560),(.018,.620,1),(.026,.550),(.016,.500,1),(.028,.440)]])
    s.tube(egri([(.006,.380),(.006,.500),(.018,.630)],30),.0080*np.sin(np.linspace(.3,2.9,30)),r.tas_,8);pul=m('6a4430',.34,.6,'ridge',False,'1c100a',.012);bn=m('c89a5c',.34,.4,'ridge',False,'5a3a1c',.02)
    cift(lambda g:ejderbas(s,(g*.030,.300,0),(g*.55,.85,0),.0190,pul,bn,r.tas_,bn,up=(-g,.4,0)));s.lathe([(.012,.216),(.034,.236),(.040,.268),(.030,.300),(.014,.316)],pul,18,sz=.62);[s.spike([g*.034,y,0],[g*1.,-.25,0],s.A(1),bn,.0070,.034,6,flat=.7) for g in(1,-1) for y in(.238,.262)]
    tas2(s,r,0,.264,.0140,.0215,12);yaka(s,r,.220,.0190,.036);arka(s,r,3,1.05)
def c10(s,r):
    """Ay Demiri: çift ağızlı açık gümüş; ortası oyuk, içinde asılı ay."""
    govde(s,r,m('8c9ab0',.32,.6,'ridge',False,'3a4860',.02),.260)
    P=sim([(.020,.262,1),(.070,.300),(.104,.372),(.108,.440,1),(.080,.450),(.078,.540),(.092,.610,1),(.060,.640),(.034,.710),(0,.780,1)]);levha(s,P,.0090,agizb('d6dee8','ffffff',.015,None,'yok',koyu='7c90ae'),.015,delik=[sim([(0,.350),(.036,.386),(.040,.440),(0,.486,1)])[:-1]])
    levha(s,sim([(.010,.496,1),(.034,.530),(.036,.590),(.016,.660),(0,.716,1)]),.0130,agizb('5c7090','eef3f8',.005,'eef3f8','halka',.05,'58b0ff',.9,'1c2840'),.005);a=np.linspace(-60,240,16)*D;O=[(.0405*np.cos(q),.424+.052*np.sin(q)) for q in a];I_=[(.005+.028*np.cos(q),.432+.036*np.sin(q)) for q in a[::-1]]
    levha(s,[O[0]+(1,)]+O[1:-1]+[O[-1]+(1,)]+I_[1:-1],.0085,r.tas_,.003);cift(lambda g:(alev(s,r,[(g*.046,.318),(g*.072,.380),(g*.062,.460),(g*.054,.560),(g*.036,.650)],.0026,.0100),levha(s,ay(g,[(.012,.230,1),(.050,.212),(.090,.236),(.098,.290,1),(.078,.262),(.050,.250),(.012,.268,1)]),.0110,r.sus2,.005)))
    tas2(s,r,0,.262,.0130,.0155,14);tas2(s,r,0,.330,.0060,.0120,10);yaka(s,r,.224,.0185,.036);arka(s,r,3,1.05)
def c11(s,r):
    """Gök Muhafızı: katlı kanat levhalar, koyu çelik gövde, altın kenar."""
    govde(s,r,m('232838',.38,.5,'ridge',False,'0a0c14',.02),.260)
    for k,(sc,th) in enumerate(((1.,.0082),(.80,.0112),(.58,.0142))):
        P=[(.022,.262,1),(.070,.290),(.136,.360,1),(.104,.372),(.134,.446,1),(.098,.456),(.120,.530,1),(.082,.542),(.094,.610,1),(.052,.640),(.026,.710),(0,.800,1)];P=[(x*sc,.262+(y-.262)*(sc if y<.7 else .55+.45*sc))+tuple(q) for x,y,*q in P]
        levha(s,sim(P),th,agizb(('343b4c','232938','e0b04c')[k],('f0c868','c89a40','fff0c0')[k],(.012,.009,.006)[k],('e0b04c','e0b04c','8a5c18')[k],'tuy' if k<2 else 'yok',.055,'58d0ff' if k==1 else None,.6,'0a0c14'),(.012,.009,.006)[k])
    alev(s,r,[(0,.330),(0,.440),(0,.560),(0,.700)],.0046,.0150);cift(lambda g:[levha(s,ay(g,[(.012,.236+.012*j,1),(.040+.020*(2-j),.222+.010*j),(.082+.024*(2-j),.226+.030*j),(.112+.018*(2-j),.262+.030*j,1),(.070,.252+.016*j),(.012,.258+.010*j,1)]),.0120-.002*j,(r.sus2,r.iki,r.sus2)[j],.005) for j in range(3)])
    s.lathe([(0,.232),(.024,.242),(.031,.264),(.024,.288),(0,.298)],r.sus2,20,sz=.66);tas2(s,r,0,.264,.0150,.0195,14);[tas2(s,r,0,y,.0070-.0008*i,.0155,8) for i,y in enumerate((.330,.420,.510))];yaka(s,r,.224,.0190,.038);arka(s,r,3,1.15)
def c12(s,r):
    """Kıyamet Baltası: eşit olmayan iki yüzlü iri balta, kırık dövme metal."""
    govde(s,r,m('2a2426',.5,.4,'ridge',False,'0c0a0a',.02),.640,(.045,-.045,-.125,.200))
    levha(s,[(.010,.400,1),(.060,.420),(.110,.360),(.150,.290,1),(.196,.370),(.212,.480),(.196,.590),(.146,.690,1),(.110,.610),(.060,.560),(.010,.580,1)],.0125,agizb('565052','efe6e2',.026,None,'kor',.055,'ff3a18',1.1,'0c0808',.42,.16),.026,delik=[[(.070,.486,1),(.096,.470),(.120,.494,1),(.098,.516)]])
    levha(s,[(-.010,.420,1),(-.052,.436),(-.080,.396),(-.120,.380,1),(-.112,.430),(-.146,.470,1),(-.112,.500),(-.130,.560,1),(-.080,.556),(-.050,.550),(-.010,.570,1)],.0125,agizb('4a4446','d8ccc6',.018,None,'kor',.055,'ff3a18',.9,'0c0808',.46,.2),.018)
    levha(s,[(-.034,.390,1),(-.040,.490),(-.032,.600,1),(.034,.600,1),(.044,.490),(.034,.390,1)],.0205,plakab('2a2426','8a8488','yok',.05,.005,'ff3a18'),.005);levha(s,sim([(.012,.606,1),(.030,.640),(.022,.700),(0,.790,1)]),.0110,agizb('565052','f4ece8',.010,None,'yok',koyu='1a1416'),.010)
    tas2(s,r,0,.494,.0190,.0230,10);[s.stud([x,y,q*.0210],[0,0,q],s.A(1),r.sus_,.0062,.7,8) for x,y in((-.022,.414),(.024,.414),(-.020,.578),(.022,.578)) for q in(1,-1)];[s.spike([.150+.0*i,y,0],[1,yy,0],s.A(1),r.duz2,.0080,.03,6) for i,(y,yy) in enumerate(((.302,-.9),(.680,.9)))]
    cift(lambda g:boynuz(s,[(g*.014,.366),(g*.044,.346),(g*.050,.306)],.0095,r.sus_));yaka(s,r,.380,.0190,.040);arka(s,r,3,1.2)
def c13(s,r):
    """Kor İmparatoru: kara çelik, saray altını, koyu kızıl mine; kırık halkadan taç ve ergimiş damar."""
    govde(s,r,m('1c181c',.38,.5,'ridge',False,'080608',.02),.270)
    P=sim([(.026,.300,1),(.072,.318),(.120,.300,1),(.112,.360),(.090,.396),(.122,.440,1),(.096,.476),(.100,.540),(.146,.600),(.150,.672,1),(.112,.650),(.074,.664),(.050,.716,1),(.026,.714),(0,.826,1)])
    levha(s,P,.0090,agizb('221e24','f2c460',.013,'e2ac48','yok',koyu='080608',puruz=.24,ayna=.12),.013);levha(s,kaydir(P,.74,.312,.90),.0128,agizb('6a0e16','e8b450',.0055,'e2ac48','halka',.060,'ff6a20',.7,'1c0406',.24,.14),.0055);levha(s,kaydir(P,.40,.330,.86),.0165,agizb('1a161a','ffe0a0',.0045,None,'kor',.045,'ff6a20',1.1,'060405'),.0045)
    en=boyar(tasb('ff7a28',1.2),lambda c,rr:np.clip(np.array([1.,.46,.12],np.float32)*(.5+.8*rr[0].mean(-1))[...,None],0,1));[s.tube(egri([(0,.370),(.004,.480),(-.004,.590),(0,.720)],44)+Z_*q*.0172,.0056*np.sin(np.linspace(.35,3.0,44))**.8+.0004,en,9,flat=.7) for q in(1,-1)]
    for a0,a1 in((-62,74),(106,242)):
        a=np.linspace(a0,a1,20)*D;O=[(.086*np.cos(q),.272+.070*np.sin(q)) for q in a];I_=[(.060*np.cos(q),.272+.048*np.sin(q)) for q in a[::-1]];levha(s,[O[0]+(1,)]+O[2:-2:3]+[O[-1]+(1,)]+I_[2:-2:3],.0125,plakab('d8a444','2a1c08','yok',.05,.004,'ff6a20'),.0045);[s.spike([.084*np.cos(q*D),.272+.068*np.sin(q*D),0],[np.cos(q*D),np.sin(q*D),0],s.A(1),r.sus_,.0070,.032,6,flat=.8) for q in np.linspace(a0+22,a1-22,3)]
    cift(lambda g:(boynuz(s,[(g*.022,.256),(g*.054,.250),(g*.074,.272)],.0085,r.sus_),suslu(s,r,[(g*.100,.560),(g*.140,.606),(g*.146,.656),(g*.118,.644)],.0044,.0060)))
    s.lathe([(0,.228),(.030,.240),(.040,.272),(.030,.306),(0,.320)],r.sus2,22,sz=.62);tas2(s,r,0,.272,.0205,.0240,16);[tas2(s,r,g*.052,.336,.0070,.0120,8) for g in(1,-1)];yaka(s,r,.222,.0200,.040);yaka(s,r,.120,.0135,.016);arka(s,r,3,1.3)
if __name__=='__main__':
    import json,traceback
    try:ME=json.load(open(f'{O}/cift.json'))
    except Exception:ME={}
    for k in (sys.argv[2:] or ['c%d'%t for t in range(14)]):
        try:
            t=int(k[1:]);s=W2();r=renk(t);r.q=SET[t];r.A2=agizb(SET[t]['ana'],SET[t]['sus'],.006,None,'yok');globals()[k](s,r);P=np.concatenate([p['P'] for p in s.parts])
            for p in s.parts:p['A']=None
            bas={0:.25,5:.26,12:.36}.get(t,.26);mp,em=NS.pisir(s.parts,1024,t,.05)
            for p in s.parts:p['P']=p['P']*2.
            ME[str(t)]=[round(bas*2,3),round(float(P[:,1].max())*2,3),round(float(P[:,1].min())*2,3)];print(k,(P.min(0)*2).round(3),(P.max(0)*2).round(3),NS.yaz(f'{O}/war_c{t}.glb',s.parts,mp,em,f'KDSilah_war_c{t}'),flush=True)
        except Exception:print(k,'HATA',traceback.format_exc()[-700:],flush=True)
    json.dump(ME,open(f'{O}/cift.json','w'))
