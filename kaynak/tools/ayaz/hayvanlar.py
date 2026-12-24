import __main__ as H
from __main__ import *
import numpy as np
def benek(P,sc,seed):
    """hücre merkezine uzaklık (gül desen için)"""
    q=P*sc;b=np.floor(q);d=np.full(len(P),9.);d2=d.copy()
    for i in(-1,0,1):
        for j in(-1,0,1):
            for k in(-1,0,1):
                c=b+[i,j,k];h=np.stack([np.modf(np.sin(c@A(127.1,311.7,74.7)*(1+.37*e)+seed)*43758.5453)[0]%1 for e in range(3)],1);x=np.linalg.norm(c+.18+.64*h-q,axis=1);d2=np.where(x<d,d,np.minimum(d2,x));d=np.minimum(d,x)
    return d,d2
gr=lambda P,f,s=0:np.sin(P@A(12.9,7.1,9.7)*f+s)*.5+np.sin(P@A(-6.3,11.8,8.1)*f*1.7+s*2)*.3+np.sin(P@A(5.1,-9.2,14.3)*f*2.9+s)*.2
def lrp(a,b,t): return a+(b-a)*np.clip(t,0,1)[:,None]
def kopek(m,o):
    """Köpekgil gövdesi. o: ölçüler"""
    g=G(o.get('h',.0095));e=o.get('en',1.);b=o.get('bacak',1.);bl=o.get('boy',1.);bas=o.get('bas',1.);bn=o.get('burun',1.);y0=.485*b;zc=.29*bl;zh=-.35*bl
    c=g.c
    c((0,y0+.115,zc),(0,y0+.125,-.02),.188*e,.165*e,.74,.09);c((0,y0+.125,-.02),(0,y0+.13,zh+.03),.158*e,.148*e,.78,.09);c((0,y0-.005,zc+.03),(0,y0+.035,-.04),.135*e,.100*e,.74,.09)   # göğüs kafesi, bel, göğüs altı
    c((.075*e,y0+.10,zc+.02),(.085*e,y0-.06,zc+.06),.088*e,.062*e,.62,.06);c((.070*e,y0+.10,zh),(.080*e,y0-.05,zh+.03),.112*e,.080*e,.60,.07)  # omuz, but
    c((0,y0+.21,zc-.03),(0,y0+.19,zc-.18),.050*e,.05*e,.7,.08);nx=o.get('boyun',0.)
    H_=A(0,y0+.335+nx,zc+.335);c((0,y0+.14,zc+.06),(0,H_[1]-.03,H_[2]-.10),.158*e,.112*e,.82,.10)
    # bacaklar: ön
    c((.090*e,y0-.03,zc+.05),(.088*e,y0*.50,zc+.015),.068*e,.045*e,1,.045);c((.088*e,y0*.50,zc+.015),(.088*e,.105,zc+.030),.044*e,.034*e,1,.03);c((.088*e,.105,zc+.030),(.088*e,.042,zc+.055),.035*e,.038*e,1,.03);c((.088*e,.030,zc+.050),(.088*e,.024,zc+.105),.036*e,.026*e,1.15,.03)
    # arka: uyluk, diz, bilek
    c((.082*e,y0-.02,zh+.04),(.092*e,y0*.60,zh+.10),.092*e,.056*e,.8,.05);c((.092*e,y0*.60,zh+.10),(.090*e,y0*.36,zh-.045),.052*e,.034*e,1,.035);c((.090*e,y0*.36,zh-.045),(.090*e,.055,zh+.005),.034*e,.032*e,1,.025);c((.090*e,.030,zh+.005),(.090*e,.024,zh+.060),.035*e,.025*e,1.15,.03)
    for zz in(zc+.112,zh+.066):
        for u in(-.028,-.010,.010,.028): c((.089*e+u*e,.026,zz-.02),(.089*e+u*e,.020,zz+.006-abs(u)*.4),.0135*e,.012*e,1,.008)
    # baş
    s=bas;c(H_,H_+A(0,.004,.07)*s,.096*s,.080*s,1.0,.05);c(H_+A(.040,-.022,.045)*s,H_+A(.030,-.040,.105)*s,.050*s,.034*s,1,.04);bu=H_+A(0,-.034,.205*bn)*s
    c(H_+A(0,-.012,.075)*s,bu,.058*s,.036*s,.92,.035);c(H_+A(0,-.058,.05)*s,bu+A(0,-.036,-.022)*s,.042*s,.025*s,.86,.022);c(bu+A(0,.008,.004)*s,bu+A(0,.006,.012)*s,.021*s,.018*s,1.05,.014)
    c(H_+A(.031,.036,.075)*s,H_+A(.022,.030,.100)*s,.020*s,.014*s,1,.022)  # kaş
    c(H_+A(.052,-.052,.02)*s,H_+A(.034,-.052,.15)*s,.0075*s,.0045*s,1,.010,oy=True);c(H_+A(0,-.047,.150)*s,bu+A(0,-.026,.03)*s,.0055*s,.006*s,3.2,.008,cift=False,oy=True)
    kt=o.get('kuyruk',1.);q=[(0,y0+.17,zh-.10),(0,y0+.10,zh-.20),(0,y0-.05,zh-.27),(0,y0-.19,zh-.29)]
    for i in range(3): c(q[i],A(*q[i+1])*[1,1,1]+A(0,0,-.03*(kt-1)*i),[.050,.046,.040][i]*(.7+.3*kt),[.046,.040,.022][i]*(.7+.3*kt),1,.03)
    g.orgu(o.get('ucgen',11000));g.Hd=H_;g.bu=bu;g.y0=y0;g.zc=zc;g.zh=zh;g.s=s;return g
def kopek_kurk(m,g,o,renk):
    y0,zc,zh,Hd=g.y0,g.zc,g.zh,g.Hd;kl=o.get('kil',1.);yl=o.get('yele',1.)
    def yon(P,N):
        D=np.tile(A(0,-.28,-1.),(len(P),1));kf=ss(Hd[2]-.05,Hd[2]+.03,P[:,2]);D=lrp(D,A(0,-.1,-1.),kf);bc=ss(y0-.02,y0-.16,P[:,1]);D=lrp(D,A(0,-1.,-.28),bc);ky=(P[:,2]<zh-.09)&(P[:,1]>y0-.32);D[ky]=A(0,-1.,-.35);by=np.exp(-((P[:,2]-(zc+.16))/.14)**2)*(P[:,1]<Hd[1]+.02);return lrp(D,np.stack([np.sign(P[:,0])*.25,np.full(len(P),-.75),np.full(len(P),-.55)],1),by*.8)
    def boy(P):
        L=np.full(len(P),.060*kl);nz=P[:,2];d=np.linalg.norm(P-Hd,axis=1);L*=1-.72*ss(Hd[2]+.02*g.s,Hd[2]+.09*g.s,nz);L[nz>Hd[2]+.13*g.s]=0;L+=.018*np.exp(-((nz-Hd[2])/.05)**2)*(np.abs(P[:,0])>.045*g.s)*(P[:,1]<Hd[1]+.02);L*=1-.55*ss(Hd[2]-.09,Hd[2]+.01,nz)*(P[:,1]>Hd[1]-.06);L*=1-.62*ss(y0-.10,y0-.24,P[:,1])*(nz>zh-.12)
        yb=np.exp(-((nz-(zc+.13))/.13)**2)*ss(y0-.10,y0+.05,P[:,1]);L+=.050*yl*yb*(1-.8*ss(Hd[2]-.02,Hd[2]+.04,nz));L+=.024*yl*np.exp(-((nz-zc+.12)/.2)**2)*ss(y0+.12,y0+.20,P[:,1]);ky=(nz<zh-.10)&(P[:,1]>y0-.34);L=np.where(ky,.075*o.get('kuyruk',1.)*kl,L);bt=np.exp(-((nz-(zh-.03))/.07)**2)*ss(y0*.45,y0*.75,P[:,1])*(P[:,1]<y0+.05);L+=.022*bt;L[(P[:,1]<.05)]=0;return L
    kurk(m,g,renk,int(o.get('tel',6200)*1.35),boy,yon,en=.34,kalk=.26)
def kopek_yuz(m,g,o,kc='8a93a2'):
    m.olc=dict(bas=(g.Hd[2]-.045*g.s,g.Hd[1]-.015),boyun=(g.zc+.09,g.y0+.17),karin=g.y0-.09,sirt=g.y0+.27)
    s=g.s;Hd=g.Hd;bu=g.bu;k=o.get('kulak',1.);kulak(m,g,Hd+A(.052,.070,-.010)*s,(.30,1.,-.10),(.45,0,.9),.040*s*k,.110*s*k,hx(kc),hx('d2ccd0'));goz(m,g,Hd+A(.043,.022,.088)*s,.0135*s,o.get('goz','c9a038'),(.62,.12,.78));kure(m,bu+A(0,.012,.024)*s,.0155*s,hx('0b0a0c'),(1.15,.85,.75));disler(m,g,bu[2]-.012*s,bu[1]-.018*s,.0185*s,.024*s*o.get('dis',1.),.0050*s*(.7+.3*o.get('dis',1.)));pence(m,[(.089*o.get('en',1.),g.zc+.118),(.090*o.get('en',1.),g.zh+.072)],L=.020*o.get('penc',1.),r=.0045*o.get('penc',1.),en=.058*o.get('en',1.))
def kurt_renk(g,ust,yan,alt,yuz,o={}):
    U,Y,B_,F=[hx(x) for x in(ust,yan,alt,yuz)]
    def f(P,N):
        y0=g.y0;t=ss(y0+.02,y0+.20,P[:,1]+gr(P,1.6)*.035)*(P[:,2]<g.Hd[2]+.02)+ss(g.Hd[1]-.01,g.Hd[1]+.05,P[:,1])*(P[:,2]>g.Hd[2]-.02);c=lrp(np.tile(Y,(len(P),1)),U,t);c=lrp(c,B_,ss(y0+.03,y0-.10,P[:,1]+gr(P,1.3,2)*.03)*(P[:,2]>g.zh-.1)*.9);h=ss(g.Hd[2]+.02,g.Hd[2]+.09,P[:,2])*ss(g.Hd[1]+.012,g.Hd[1]-.02,P[:,1]);c=lrp(c,F,h);ky=(P[:,2]<g.zh-.16);c=np.where((ky&(P[:,1]<y0-.12))[:,None],U*.6,c);agz=(np.abs(P[:,1]-(g.bu[1]-.028*g.s))<.007)&(P[:,2]>g.Hd[2]+.06);c[agz]=hx('1a1012')
        return c*(1+.10*gr(P,5.,4))[:,None]
    return f
def buz_sirt(m,g,n,L,z0,z1,x=.05,c='6fb8e8',c2='e6f8ff',seed=2):
    r=np.random.default_rng(seed)
    for i in range(n):
        z=z0+(z1-z0)*(i+r.random()*.6)/n;p=g.yuzey(A(r.normal(0,x),g.y0+.36,z))[0];d=un(A(p[0]*3+r.normal(0,.18),1.,-.65+r.normal(0,.2)));l=L*r.uniform(.55,1.15)*np.sin(np.pi*(.15+.8*(i+.5)/n));t=np.linspace(0,1,5)[:,None];boru(m,p-d*.03+d*(l+.03)*t,np.array([.8,1.,.72,.40,.02])*l*.16,hx(c)*.75,5,c2=hx(c2))
def tilki(m):
    o=dict(en=.80,bacak=.62,boy=.80,bas=.84,burun=.86,kulak=1.02,kuyruk=2.1,kil=1.10,yele=.72,goz='c08a2c',tel=5600,boyun=-.05);g=kopek(m,o);R=kurt_renk(g,'dfe3ea','e9edf3','ffffff','ffffff');f=lambda P,N:lrp(R(P,N),hx('9aa3b2'),.55*np.exp(-((P[:,1]-(g.y0+.26))/.07)**2)*(P[:,2]<g.Hd[2]-.05));govde(m,g,f);kopek_kurk(m,g,o,f);kopek_yuz(m,g,o,'f4f6fa');return atlas(),.92
def kutup(m):
    o=dict(en=1.0,goz='b9862a',dis=1.1);g=kopek(m,o);f=kurt_renk(g,'868e9c','c6ccd6','f2f4f8','f6f7fa');govde(m,g,f);kopek_kurk(m,g,o,f);kopek_yuz(m,g,o,'8a92a0');return atlas(),.92
def beyazpence(m):
    o=dict(en=1.10,bacak=1.03,boy=1.04,bas=1.08,kulak=.92,yele=1.7,kil=1.15,goz='5ab6e8',dis=1.5,penc=1.7,tel=6800);g=kopek(m,o);R=kurt_renk(g,'4c5566','7a8496','b2bac7','c8ced8')
    def f(P,N): c=R(P,N);c=lrp(c,hx('f2f6fb'),ss(g.y0*.62,g.y0*.42,P[:,1]+gr(P,2.)*.03)*(P[:,2]>g.zh-.13));d=np.abs(P[:,0]-.045-.2*(P[:,1]-g.Hd[1]))+99*(P[:,2]<g.Hd[2]+.0);return lrp(c,hx('b9907f'),(d<.004).astype(float)*.8)
    govde(m,g,f);kopek_kurk(m,g,o,f);kopek_yuz(m,g,o,'566072');return atlas(),.92
def alfa(m):
    o=dict(en=1.22,bacak=1.0,boy=1.06,bas=1.22,burun=.96,kulak=.80,yele=2.2,kil=1.2,goz='8ff0ff',dis=2.7,penc=1.9,tel=7200);g=kopek(m,o);f=kurt_renk(g,'2c3542','4a5668','7f8b9c','95a0b0');govde(m,g,f);kopek_kurk(m,g,o,f);kopek_yuz(m,g,o,'333d4b');buz_sirt(m,g,26,.19,g.zh-.02,g.zc+.20,.055);return atlas(),.90
def fenrag(m):
    o=dict(en=1.34,bacak=1.0,boy=1.08,bas=1.30,burun=1.0,kulak=.86,yele=3.0,kil=1.5,goz='4ad8ff',dis=2.4,penc=2.3,tel=9000,ucgen=14000);g=kopek(m,o);R=kurt_renk(g,'dbe6f2','eef3f9','ffffff','ffffff')
    def f(P,N): c=R(P,N);return lrp(c,hx('5f9fd4'),.75*np.exp(-((P[:,1]-(g.y0+.30))/.06)**2)*(P[:,2]<g.Hd[2]-.06)+.35*ss(.16,.05,P[:,1]))
    govde(m,g,f);kopek_kurk(m,g,o,f);kopek_yuz(m,g,o,'e8eef6');buz_sirt(m,g,16,.15,g.zc-.10,g.zc+.20,.10,seed=5)
    for s in(1,-1): # zincir artığı: kopmuş boyun halkası
        pass
    a=np.linspace(0,2*np.pi,37);c0=A(0,g.y0+.23,g.zc+.15);d=un(A(0,.62,.78));u=A(1,0,0);v=np.cross(d,u);L=c0+np.cos(a)[:,None]*u*.175+np.sin(a)[:,None]*v*.225;boru(m,L,np.full(37,.016),hx('2a2f38'),8)
    for i in range(0,36,4): p=L[i];q=un(p-c0);t=np.linspace(0,1,5)[:,None];boru(m,p+q*.055*t,.013*(1-t[:,0]**1.5)+.0005,hx('8c97a6'),6)
    return atlas(),.90
def leopar(m):
    g=G(.0095);c=g.c;y0=.455;zc=.34;zh=-.42
    c((0,y0+.09,zc),(0,y0+.08,-.05),.172,.155,.78,.09);c((0,y0+.08,-.05),(0,y0+.10,zh+.02),.152,.152,.82,.09);c((0,y0-.01,zc),(0,y0-.01,-.10),.10,.085,.8,.09);c((.080,y0+.10,zc),(.092,y0-.05,zc+.05),.092,.070,.66,.06);c((.075,y0+.09,zh),(.085,y0-.05,zh+.04),.115,.088,.64,.07)
    Hd=A(0,y0+.205,zc+.30);c((0,y0+.10,zc+.05),(0,Hd[1]-.015,Hd[2]-.07),.118,.090,.86,.08)
    c((.095,y0-.04,zc+.045),(.095,y0*.48,zc+.01),.062,.046,1,.045);c((.095,y0*.48,zc+.01),(.095,.09,zc+.03),.045,.037,1,.03);c((.095,.040,zc+.035),(.095,.034,zc+.115),.050,.042,1.18,.035)
    c((.088,y0-.03,zh+.05),(.098,y0*.58,zh+.12),.090,.056,.8,.05);c((.098,y0*.58,zh+.12),(.096,y0*.34,zh-.03),.050,.034,1,.035);c((.096,y0*.34,zh-.03),(.096,.05,zh+.01),.034,.034,1,.025);c((.096,.036,zh+.005),(.096,.032,zh+.080),.046,.038,1.18,.035)
    for zz in(zc+.128,zh+.092):
        for u in(-.036,-.013,.013,.036): c((.096+u,.032,zz-.02),(.096+u,.026,zz+.010-abs(u)*.4),.0175,.016,1,.008)
    c(Hd,Hd+A(0,.006,.045),.094,.084,1.04,.05);c(Hd+A(.045,-.018,.050),Hd+A(.034,-.030,.085),.040,.034,1,.035);bu=Hd+A(0,-.022,.128);c(Hd+A(0,-.004,.055),bu,.050,.034,1.0,.032);c(Hd+A(.016,-.034,.112),bu+A(.016,-.014,.004),.026,.024,1,.018);c(Hd+A(0,-.062,.06),bu+A(0,-.046,-.018),.034,.022,.95,.02);c(Hd+A(0,.030,.070),bu+A(0,.018,.004),.020,.016,1.3,.02)
    c(Hd+A(0,-.052,.120),bu+A(0,-.032,.03),.005,.005,5,.008,cift=False,oy=True);kb=Hd+A(.058,.056,-.006)
    q=[(0,y0+.12,zh-.11),(0,y0+.03,zh-.24),(0,y0-.16,zh-.36),(0,y0-.29,zh-.52),(0,y0-.27,zh-.68),(0,y0-.17,zh-.78)]
    for i in range(5): c(q[i],q[i+1],[.050,.050,.053,.056,.055][i],[.050,.053,.056,.055,.042][i],1,.03)
    g.orgu(12500);g.Hd=Hd;g.bu=bu;g.y0=y0;g.zc=zc;g.zh=zh;g.s=1.
    def f(P,N):
        c=np.tile(hx('d6d8dc'),(len(P),1));c=lrp(c,hx('b4b8c0'),ss(y0+.08,y0+.20,P[:,1]));c=lrp(c,hx('f0f1f2'),ss(y0+.02,y0-.09,P[:,1])*(np.abs(P[:,0])<.075)*(P[:,2]>zh)*.9);c=lrp(c,hx('eceef0'),ss(Hd[2]+.03,Hd[2]+.10,P[:,2])*ss(Hd[1]+.0,Hd[1]-.03,P[:,1]))
        kf=P[:,2]>Hd[2]-.10;bc=P[:,1]<y0-.13;ky=P[:,2]<zh-.16;d,d2=benek(P*[1,1,.92],11.5,3.);gul=np.exp(-((d-.33)/.095)**2)*(gr(P,9.,1)>-.42)+.22*(d<.25);dk,_=benek(P,24.,8.);nok=(dk<.30).astype(float);hal=ss(.35,.62,np.abs(((P[:,2]*8.5)%1)-.5)*2);k=np.where(kf|bc,nok*.85,np.where(ky,hal,gul));k*=np.where((P[:,1]<y0-.05)&(np.abs(P[:,0])<.07),.3,1)*(1-ss(Hd[2]+.085,Hd[2]+.11,P[:,2]));c=lrp(c,hx('17171a'),k*.92);kul=(P[:,1]>Hd[1]+.066)&(P[:,2]>Hd[2]-.05);c[kul&(N[:,2]<.2)]=hx('1a1a1e');return c
    govde(m,g,f)
    def boy(P): L=np.full(len(P),.030);L*=1-.85*ss(Hd[2]+.02,Hd[2]+.09,P[:,2]);L=np.where(P[:,2]<zh-.13,.046,L);L=np.where((P[:,1]<y0-.02)&(np.abs(P[:,2])<.32),.040,L);L=np.where(P[:,1]<y0-.16,.014,L);L[(P[:,1]<.05)|((P[:,1]>Hd[1]+.066)&(P[:,2]>Hd[2]-.05))]=0;return L
    def yon(P,N): D=np.tile(A(0,-.25,-1.),(len(P),1));return lrp(D,A(0,-1.,-.3),ss(y0-.04,y0-.14,P[:,1]))
    kurk(m,g,f,7600,boy,yon,en=.62,kalk=.22)
    kulak(m,g,Hd+A(.066,.066,-.010),(.45,1.,-.05),(.35,0,.95),.040,.052,hx('2a2a2e'),hx('d8cfca'),1.,.008,0)
    m.olc=dict(bas=(Hd[2]-.05,Hd[1]-.01),boyun=(zc+.08,y0+.13),karin=y0-.06,sirt=y0+.23)
    goz(m,g,Hd+A(.040,.022,.090),.0140,'8fb8a8',(.42,.1,.9));kure(m,bu+A(0,.010,.030),.013,hx('5a3438'),(1.25,.75,.7));disler(m,g,bu[2]+.010,bu[1]-.026,.0165,.022,.0045);pence(m,[(.096,zc+.140),(.096,zh+.104)],L=.018,r=.0045,en=.078,renk='d8d0c0')
    for s in(1,-1):
        for i in range(5): p=g.yuzey(bu+A(.022*s,-.010-.004*(i%3),.012-.006*i))[0];t=np.linspace(0,1,5)[:,None];boru(m,p+A(s*.10,.004*(2-i),-.01*i)*t+A(0,-.03,0)*t**2,.0011*(1-t[:,0])+.0003,A(1,1,1),4)
    return atlas(.9),.90
def ayi(m):
    g=G(.0105);c=g.c;y0=.50;zc=.32;zh=-.36
    c((0,y0+.17,zc),(0,y0+.17,-.02),.205,.215,.86,.12);c((0,y0+.17,-.02),(0,y0+.18,zh),.210,.205,.86,.12);c((0,y0+.05,zc),(0,y0+.03,-.15),.15,.16,.9,.12);c((.12,y0+.16,zc),(.135,y0-.05,zc+.04),.130,.098,.74,.09);c((.115,y0+.15,zh),(.130,y0-.05,zh+.03),.150,.110,.74,.09)
    Hd=A(0,y0+.26,zc+.42);c((0,y0+.18,zc+.08),(0,Hd[1]-.01,Hd[2]-.08),.165,.108,.86,.10)
    c((.140,y0-.03,zc+.035),(.140,y0*.46,zc+.02),.098,.078,1,.06);c((.140,y0*.46,zc+.02),(.140,.09,zc+.03),.077,.066,1,.05);c((.140,.052,zc+.02),(.140,.042,zc+.125),.076,.058,1.12,.05);c((.135,y0-.03,zh+.05),(.142,y0*.50,zh+.08),.122,.086,.9,.06);c((.142,y0*.50,zh+.08),(.140,.10,zh+.01),.082,.064,1,.05);c((.140,.050,zh-.03),(.140,.042,zh+.105),.066,.056,1.15,.05)
    for zz in(zc+.150,zh+.128):
        for u in(-.056,-.028,0,.028,.056): c((.140+u,.042,zz-.03),(.140+u,.034,zz+.008-abs(u)*.4),.021,.019,1,.012)
    c(Hd,Hd+A(0,.004,.07),.112,.094,.94,.06);c(Hd+A(.045,-.03,.03),Hd+A(.034,-.04,.09),.050,.036,1,.05);bu=Hd+A(0,-.028,.215);c(Hd+A(0,-.004,.08),bu,.068,.045,.90,.04);c(Hd+A(0,-.062,.05),bu+A(0,-.040,-.03),.044,.027,.85,.03);c(Hd+A(.034,.038,.082),Hd+A(.024,.030,.11),.019,.014,1,.025);c(Hd+A(0,-.054,.14),bu+A(0,-.030,.03),.006,.007,4,.009,cift=False,oy=True)
    kb=Hd+A(.070,.064,-.030)
    c((0,y0+.16,zh-.17),(0,y0+.10,zh-.24),.045,.030,1,.03);g.orgu(12000);g.Hd=Hd;g.bu=bu;g.y0=y0;g.zc=zc;g.zh=zh;g.s=1.15
    def f(P,N): c=lrp(np.tile(hx('efe8d8'),(len(P),1)),hx('fbf7ec'),ss(y0,y0+.35,P[:,1]+gr(P,1.5)*.08));c=lrp(c,hx('cdbf9e'),.45*ss(y0-.02,y0-.26,P[:,1]+gr(P,2.)*.07));agz=(np.abs(P[:,1]-(bu[1]-.030))<.008)&(P[:,2]>Hd[2]+.12);c[agz]=hx('1a1012');return lrp(c,hx('6a625c'),ss(bu[2]-.03,bu[2]+.03,P[:,2])*.6)*(1+.08*gr(P,6.))[:,None]
    govde(m,g,f)
    def boy(P): L=np.full(len(P),.062);L*=1-.92*ss(Hd[2]+.03,Hd[2]+.12,P[:,2]);L*=1-.5*ss(Hd[2]-.16,Hd[2]-.02,P[:,2]);L=np.where((P[:,1]<y0+.02)&(P[:,1]>y0-.20),L*1.55,L);L=np.where(P[:,1]<.16,.030,L);L[P[:,1]<.055]=0;return L
    def yon(P,N): D=np.tile(A(0,-.55,-1.),(len(P),1));return lrp(D,A(0,-1.,-.2),ss(y0+.05,y0-.10,P[:,1]))
    kurk(m,g,f,9600,boy,yon,en=.36,kalk=.2);m.olc=dict(bas=(Hd[2]-.05,Hd[1]-.01),boyun=(zc+.12,y0+.22),karin=y0-.10,sirt=y0+.37);kulak(m,g,Hd+A(.078,.074,-.035),(.50,1.,-.1),(.35,0,.95),.036,.050,hx('f2ead6'),hx('cdbba6'),1.,.012,0);goz(m,g,Hd+A(.043,.024,.104),.0125,'2a1a10',(.6,.1,.8));kure(m,bu+A(0,.012,.034),.022,hx('0a090b'),(1.15,.85,.75));disler(m,g,bu[2]+.0,bu[1]-.018,.022,.036,.008);pence(m,[(.140,zc+.166),(.140,zh+.142)],L=.052,r=.0095,n=5,en=.122);return atlas(),.92
def mamut(m,yavru=False,boss=False):
    g=G(.0125);c=g.c;y0=.56 if not yavru else .50;zc=.30;zh=-.34
    c((0,y0+.20,zc),(0,y0+.20,-.02),.250,.255,.82,.12);c((0,y0+.19,-.02),(0,y0+.11,zh+.02),.250,.225,.82,.12);c((0,y0+.36,zc-.02),(0,y0+.28,-.10),.135,.12,.8,.13);c((0,y0+.02,zc),(0,y0+.0,-.2),.18,.17,.95,.12);c((.135,y0+.10,zc+.02),(.140,y0-.10,zc+.03),.150,.115,.80,.10);c((.130,y0+.08,zh+.02),(.138,y0-.10,zh+.02),.160,.118,.80,.10)
    for z,q in((zc+.03,.0),(zh+.02,.015)): c((.145,y0-.08,z),(.145,y0*.42,z+q),.108,.090,1,.07);c((.145,y0*.42,z+q),(.145,.05,z),.088,.092,1,.05);c((.145,.040,z+.005),(.145,.036,z+.028),.098,.096,1,.03)
    hs=1.18 if yavru else 1.;Hd=A(0,y0+.40-(.05 if yavru else 0),zc+.32);c((0,y0+.25,zc+.10),(0,Hd[1]-.02,Hd[2]-.08),.205,.165,.85,.11);c(Hd,Hd+A(0,.03,.02),.155*hs,.140*hs,.88,.09);c(Hd+A(0,.12,-.03)*hs,Hd+A(0,.165,-.04)*hs,.100*hs,.075*hs,.85,.08);c(Hd+A(.06,-.05,.05)*hs,Hd+A(.055,-.12,.09)*hs,.085*hs,.066*hs,.9,.06)
    H0=Hd+A(0,-.075,.115)*hs;tr=[H0,H0+A(0,-.13,.065),H0+A(0,-.27,.075),H0+A(0,-.40,.045),H0+A(0,-.50,.035),H0+A(0,-.555,.075),H0+A(0,-.545,.125)]
    if yavru: tr=[H0,H0+A(0,-.10,.06),H0+A(0,-.21,.07),H0+A(0,-.29,.05),H0+A(0,-.35,.07),H0+A(0,-.355,.115)]
    n=len(tr);R=np.linspace(.092,.030,n)*(1 if not yavru else .85)
    for i in range(n-1): c(tr[i],tr[i+1],R[i],R[i+1],1,.03)
    c(Hd+A(0,-.15,.05)*hs,Hd+A(0,-.185,.10)*hs,.06*hs,.035*hs,.9,.04);kb=Hd+A(.135,.0,-.03)*hs
    c((0,y0+.12,zh-.20),(0,y0-.10,zh-.27),.026,.014,1,.03);g.orgu(13000);g.Hd=Hd;g.y0=y0;g.zc=zc;g.zh=zh;g.s=1.
    kk=dict(a='a0805f',b='bd9b78',d='745b46') if yavru else dict(a='836650',b='a3846a',d='5f4a3a') if not boss else dict(a='6f7682',b='a9b2bf',d='343a45');a,b,d=[hx(kk[x]) for x in 'abd']
    hort=lambda P:ss(H0[2]-.02,H0[2]+.03,P[:,2])*(P[:,1]<H0[1]+.02)
    def f(P,N): c=lrp(np.tile(a,(len(P),1)),b,ss(y0,y0+.45,P[:,1]+gr(P,1.2)*.10));c=lrp(c,d,ss(y0-.05,y0-.30,P[:,1])*.8);c=lrp(c,hx('6d625c'),hort(P)*.85);c=lrp(c,A(.80,.87,.95),.62*ss(.62,.92,N[:,1]+gr(P,3.)*.28)*(P[:,1]>y0+.18)*(0 if yavru else 1));t_=(P[:,1]<.05)&(N[:,2]>.35);c[t_]=hx('8a8272');return c*(1+.10*gr(P,5.))[:,None]
    govde(m,g,f,1.2);kulak(m,g,Hd+A(.142,.045,-.035)*hs,(.42,-1.,-.12),(.9,0,-.42),.070*hs,.175*hs,b*.9,a*.8,1.,.014,0)
    def boy(P):
        L=np.full(len(P),.085);L+=.13*ss(y0+.14,y0-.02,P[:,1])*(P[:,1]>y0-.24)*(P[:,2]<zc+.22);L+=.05*np.exp(-((P[:,1]-Hd[1]-.16)/.07)**2)*(P[:,2]>Hd[2]-.14);L=np.where(P[:,1]<y0-.20,.055,L);L*=1-.80*hort(P);L[(P[:,1]<.07)]=0
        ku=(np.abs(P[:,0])>.135*hs)&(np.abs(P[:,2]-(Hd[2]-.035))<.09)&(P[:,1]>Hd[1]-.19);L[ku]=.022;return L*(.72 if yavru else 1.15 if boss else 1.)
    def yon(P,N): D=np.tile(A(0,-1.,-.45),(len(P),1));return lrp(D,A(0,-1.,-.10),ss(y0+.10,y0-.1,P[:,1]))
    kurk(m,g,f,8200 if not boss else 9800,boy,yon,en=.40,kalk=.15,egri=.5);goz(m,g,Hd+A(.100,-.02,.085)*hs,.013,'6a3a18' if not boss else '6fe0ff',(.85,.05,.5))
    m.olc=dict(bas=(Hd[2]-.13,Hd[1]-.04),boyun=(zc+.13,y0+.26),karin=y0-.17,sirt=y0+.44,on=zc+.335)
    # fildişleri: kökte kalın, dışa ve yukarı kıvrılan sarmal
    TL=.15 if yavru else .84 if not boss else 1.0;tk=.017 if yavru else .040 if not boss else .050
    for s in(1,-1):
        t=np.linspace(0,1,34);ang=-.95+t*(1.1 if yavru else 3.05);P=np.zeros((34,3));P[0]=Hd+A(.072*s,-.135,.105)*A(1,hs,hs)
        for i in range(1,34): dv=A(s*(.36*np.cos(t[i]*2.9)*(1 if t[i]<.72 else .8)),np.sin(ang[i]),np.cos(ang[i])*.95);P[i]=P[i-1]+un(dv)*TL/33
        r=tk*(1-t**2.2*.93);boru(m,P,r,hx('8f7a55'),12,c2=hx('efe6cc'))
        if boss:
            for i in(9,17): boru(m,P[i-2:i+3],r[i-2:i+3]*1.22,hx('2c323c'),12)
    if boss: buz_sirt(m,g,22,.24,-.30,zc+.12,.10,seed=9)
    for z in(zc+.03,zh+.02):
        for s in(1,-1):
            for u in(-.055,0,.055): kure(m,(.145*s+u,.030,z+.112-abs(u)*.55),.024,hx('9a917e'),(1.1,1.,.6),8,6)
    return atlas(1.),.93
def toynakli(m,o):
    """İri toynaklı gövdesi: geyik, misk öküzü, gergedan, domuz. Ölçüler o tablosundan."""
    g=G(o.get('h',.0105));c=g.c;y0=o['y0'];e=o['en'];zc=o['zc'];zh=-o['zh'];kb=o.get('kambur',.0);bk=o['bacak']
    c((0,y0+.13,zc),(0,y0+.13,-.02),.200*e,.195*e,.80,.11);c((0,y0+.13,-.02),(0,y0+.14,zh),.195*e,.180*e,.82,.11);c((0,y0+.22+kb,zc-.02),(0,y0+.20+kb*.4,-.10),.13*e,.12*e,.75,.14);c((0,y0+.02,zc),(0,y0+.03,-.15),.15*e,.14*e,.86,.11)
    c((.10*e,y0+.12,zc+.01),(.105*e,y0-.07,zc+.03),.115*e,.080*e,.70,.08);c((.095*e,y0+.11,zh),(.105*e,y0-.07,zh+.03),.135*e,.090*e,.70,.08)
    Hd=A(0,y0+o['by'],zc+o['bz']);c((0,y0+.17+kb*.6,zc+.07),(0,Hd[1]-.01,Hd[2]-.05),o['boyun'],o['boyun']*.74,.82,.09)
    for z,a in((zc+.02,0),(zh+.03,1)):
        x=.110*e;dz=(.055 if a else -.012);kz=(-.045 if a else .006)
        c((x,y0-.05,z),(x,y0*.52,z+dz),bk*1.55,bk*1.0,1,.05);c((x,y0*.52,z+dz),(x,y0*.30,z+kz),bk*1.0,bk*.78,1,.035);c((x,y0*.30,z+kz),(x,.085,z+kz*.4),bk*.76,bk*.72,1,.03);c((x,.085,z+kz*.4),(x,.045,z+.018),bk*.80,bk*.98,1,.02);c((x,.030,z+.016),(x,.022,z+.040),bk*1.02,bk*1.0,1,.015)
    s=o['bs'];L=o['burun'];c(Hd,Hd+A(0,-.012,.06)*s,.092*s,.080*s,.86,.05);bu=Hd+A(0,o.get('bd',-.085),L)*s;c(Hd+A(0,-.020,.05)*s,bu,.074*s,o.get('br',.046)*s,.86,.04);c(Hd+A(0,-.070,.04)*s,bu+A(0,-.030,-.02)*s,.048*s,.032*s,.84,.03);c(Hd+A(.040,.022,.060)*s,Hd+A(.032,.012,.095)*s,.022*s,.016*s,1,.025)
    c(bu+A(.016,.012,.036)*s,bu+A(.020,.010,.046)*s,.007*s,.006*s,1,.008,oy=True);c(Hd+A(0,-.075,.13)*s,bu+A(0,-.026,.04)*s,.005,.005,4,.008,cift=False,oy=True)
    kt=o.get('kuyruk',.12);c((0,y0+.17,zh-.15*e),(0,y0+.17-kt,zh-.19*e),.024,.012,1,.03)
    g.orgu(o.get('ucgen',12000));g.Hd=Hd;g.bu=bu;g.y0=y0;g.zc=zc;g.zh=zh;g.s=s;U,Y,B_,T_=[hx(x) for x in o['renk']]
    def f(P,N):
        c_=lrp(np.tile(Y,(len(P),1)),U,ss(y0+.10,y0+.32,P[:,1]+gr(P,1.4)*.07));c_=lrp(c_,B_,ss(y0+.02,y0-.14,P[:,1]+gr(P,1.3,2)*.05));c_=lrp(c_,T_,ss(zc+.10,zc+.24,P[:,2])*ss(y0-.10,y0+.05,P[:,1])*o.get('gerdan',.0));c_=lrp(c_,hx(o.get('yuz','2a211c')),ss(bu[2]-.05*s,bu[2]+.03*s,P[:,2])*.75);c_=lrp(c_,A(.80,.87,.95),.55*ss(.66,.95,N[:,1]+gr(P,3.)*.26)*(P[:,1]>y0+.16)*o.get('kar',1.));c_[P[:,1]<.052]=hx('17130f');return c_*(1+.09*gr(P,5.))[:,None]
    govde(m,g,f,1.1)
    def boy(P):
        q=P[:,2];L_=np.full(len(P),o['kil']);L_+=o.get('sacak',0)*ss(y0+.16,y0+.0,P[:,1])*(P[:,1]>y0-.16);L_+=o.get('yele',0)*np.exp(-((q-(zc+.16))/.13)**2)*(P[:,1]<Hd[1]+.05)+o.get('sirt',0)*ss(y0+.25,y0+.32,P[:,1]);L_*=1-.85*ss(Hd[2]+.0*s,Hd[2]+.08*s,q);L_=np.where(P[:,1]<y0-.13,o['kil']*.42,L_);L_[P[:,1]<.09]=0;return L_
    def yon(P,N): D=np.tile(A(0,-o.get('dik',.45),-1.),(len(P),1));return lrp(D,A(0,-1.,-.15),ss(y0+.08,y0-.08,P[:,1]))
    kurk(m,g,f,o['tel'],boy,yon,en=.36,kalk=o.get('kalk',.2),egri=.45)
    kulak(m,g,Hd+A(.080,.035,-.015)*s,o.get('kulakyon',(1.,.30,-.15)),(.2,-.1,1.),.036*s,.105*s,U*.9,hx('9a8478')*.8,1.2);goz(m,g,Hd+A(.062,.012,.070)*s,.0128*s,o.get('goz','3a2412'),(.88,.12,.42))
    m.olc=dict(bas=(Hd[2]-.05*s,Hd[1]-.01),boyun=(zc+.10,y0+.17+kb*.4),karin=y0-.10,sirt=y0+.32+kb*.5);return g
def boynuzlar(m,p,yol,r,c1,c2,nu=11,halka=0):
    for s_ in(1,-1):
        P=np.array([[x*s_,y,z] for x,y,z in yol]);t=np.linspace(0,1,40);k=np.linspace(0,1,len(P));from_=np.stack([np.interp(t,k,P[:,j]) for j in range(3)],1)
        from scipy.ndimage import gaussian_filter1d as gf
        Q=gf(from_,2.2,axis=0,mode='nearest');Q[0]=P[0];rr=r*(1-t**1.8*.95)*(1+halka*np.sin(t*70));boru(m,p*A(s_,1,1)+Q,rr,hx(c1),nu,c2=hx(c2))
def geyik(m):
    o=dict(y0=.60,en=.86,zc=.30,zh=.36,by=.44,bz=.30,boyun=.125,bacak=.034,bs=.92,burun=.225,renk=('8a8f98','a9adb4','6a6d74','f1f3f6'),gerdan=1.,yuz='3a3634',kil=.042,yele=.085,tel=7600,kuyruk=.05,goz='7fd8ff',kar=.6);g=toynakli(m,o);Hd=g.Hd;b=Hd+A(.034,.070,-.010)
    # çatallı dev boynuz: ana dal ve buz tutmuş uçlar
    D=[(0,0,0),(.05,.09,-.07),(.16,.20,-.15),(.27,.36,-.13),(.30,.52,-.03),(.25,.63,.06)];boynuzlar(m,b,D,.021,'6b5a48','bcd8ea')
    for a,d in((D[1],[(0,0,0),(.0,.05,.09),(.01,.13,.17)]),(D[2],[(0,0,0),(.03,.09,.07),(.02,.20,.11)]),(D[3],[(0,0,0),(.07,.06,.05),(.11,.16,.07)]),(D[4],[(0,0,0),(.07,.06,.0),(.11,.15,-.01)]),(D[3],[(0,0,0),(.05,.05,-.07),(.07,.14,-.12)])): boynuzlar(m,b+A(*a),d,.0135,'7a6a58','d8ecf8',8)
    return atlas(),.92
def okuz(m):
    o=dict(y0=.42,en=1.16,zc=.30,zh=.34,by=.20,bz=.30,boyun=.190,bacak=.042,bs=1.08,burun=.200,br=.060,kambur=.10,renk=('86705a','65503f','4a3a2e','8a725c'),gerdan=.4,yuz='8a7a68',kil=.085,sacak=.15,yele=.06,sirt=.03,tel=9400,dik=.9,kalk=.12);g=toynakli(m,o);b=g.Hd+A(.020,.080,.012);boynuzlar(m,b,[(-.01,.012,0),(.07,.018,0),(.135,-.055,.01),(.165,-.135,.05),(.205,-.120,.12),(.235,-.045,.15)],.040,'5f5040','e0d4b8');kure(m,g.Hd+A(0,.088,.022),.05,hx('6a5a48'),(1.25,.55,.9));return atlas(),.95
def domuz(m):
    o=dict(y0=.40,en=1.10,zc=.32,zh=.34,by=.14,bz=.30,boyun=.195,bacak=.036,bs=1.16,burun=.245,bd=-.070,br=.050,kambur=.10,renk=('5c636e','706c6c','4a474c','82828a'),yuz='4a3c3a',kil=.050,sirt=.085,yele=.03,tel=8200,dik=.15,kalk=.42,goz='ffb040',kulakyon=(.55,1.,-.2));g=toynakli(m,o);s=g.s;bu=g.bu;kure(m,bu+A(0,.004,.044)*s,.044*s,hx('6a4c48'),(1.,.92,.42),16,10)
    boynuzlar(m,bu+A(.034,-.036,-.012)*s,[(0,0,0),(.045,-.010,.030),(.080,.045,.050),(.075,.125,.030),(.045,.175,-.010)],.0175,'a89878','f0e8d0');boynuzlar(m,bu+A(.030,-.026,-.055)*s,[(0,0,0),(.045,.010,.015),(.065,.060,.015),(.050,.100,-.005)],.013,'a89878','f0e8d0',9);buz_sirt(m,g,18,.15,-.25,g.zc+.10,.05,seed=12);return atlas(),.93
def gergedan(m):
    o=dict(y0=.44,en=1.28,zc=.33,zh=.38,by=.17,bz=.36,boyun=.205,bacak=.062,bs=1.30,burun=.245,bd=-.090,br=.064,kambur=.09,renk=('a08064','8c6c52','664e3c','a88866'),yuz='4c4038',kil=.070,sacak=.085,sirt=.03,tel=9400,dik=.8,kalk=.13,kulakyon=(.6,1.,-.1));g=toynakli(m,o);s=g.s;bu=g.bu
    for p,L_,r in((bu+A(0,.040,.010)*s,.40,.050),(bu+A(0,.075,-.120)*s,.20,.036)): t=np.linspace(0,1,30)[:,None];boru(m,p+A(0,1.,.62)*L_*t+A(0,.10,-.55)*L_*t**2,r*(1-t[:,0]**1.5*.96),hx('4a4038'),14,c2=hx('b8a88c'),yas=.72)
    return atlas(),.95
def kaplan(m):
    g=G(.0098);c=g.c;y0=.50;zc=.34;zh=-.38
    c((0,y0+.12,zc),(0,y0+.10,-.05),.195,.165,.80,.10);c((0,y0+.10,-.05),(0,y0+.10,zh+.02),.158,.155,.82,.10);c((0,y0+.24,zc-.01),(0,y0+.17,-.08),.095,.08,.7,.11);c((0,y0-.01,zc),(0,y0+.0,-.10),.125,.10,.8,.09);c((.095,y0+.12,zc),(.110,y0-.05,zc+.05),.125,.092,.70,.07);c((.085,y0+.09,zh),(.095,y0-.05,zh+.04),.130,.098,.66,.07)
    Hd=A(0,y0+.250,zc+.31);c((0,y0+.15,zc+.06),(0,Hd[1]-.015,Hd[2]-.06),.150,.112,.88,.08)
    c((.112,y0-.04,zc+.045),(.112,y0*.48,zc+.01),.082,.062,1,.05);c((.112,y0*.48,zc+.01),(.112,.09,zc+.03),.060,.050,1,.03);c((.112,.046,zc+.035),(.112,.038,zc+.125),.064,.052,1.16,.04);c((.098,y0-.03,zh+.05),(.110,y0*.58,zh+.12),.100,.064,.8,.05);c((.110,y0*.58,zh+.12),(.108,y0*.34,zh-.03),.058,.042,1,.035);c((.108,y0*.34,zh-.03),(.108,.05,zh+.01),.042,.042,1,.025);c((.108,.042,zh+.005),(.108,.036,zh+.090),.056,.046,1.16,.04)
    for zz in(zc+.148,zh+.112):
        for u in(-.044,-.015,.015,.044): c((.110+u,.038,zz-.02),(.110+u,.030,zz+.012-abs(u)*.4),.021,.019,1,.010)
    c(Hd,Hd+A(0,.010,.055),.112,.098,1.02,.05);c(Hd+A(.054,-.022,.055),Hd+A(.042,-.036,.100),.050,.044,1,.04);bu=Hd+A(0,-.024,.165);c(Hd+A(0,-.002,.065),bu,.062,.046,1.,.035);c(Hd+A(.020,-.038,.140),bu+A(.022,-.016,.002),.034,.031,1,.02);c(Hd+A(0,-.098,.045),bu+A(0,-.090,-.040),.038,.026,.95,.022);c(Hd+A(.034,.046,.070),Hd+A(.026,.036,.115),.022,.017,1,.025)
    c(Hd+A(0,-.066,.125),bu+A(0,-.050,.05),.012,.012,3.6,.012,cift=False,oy=True);c((0,y0+.13,zh-.12),(0,y0+.02,zh-.22),.040,.026,1,.03);g.orgu(13000);g.Hd=Hd;g.bu=bu;g.y0=y0;g.zc=zc;g.zh=zh;g.s=1.2
    def f(P,N):
        c_=lrp(np.tile(hx('a4aeba'),(len(P),1)),hx('7c8896'),ss(y0+.08,y0+.28,P[:,1]));c_=lrp(c_,hx('eef2f6'),ss(y0+.03,y0-.10,P[:,1])*(np.abs(P[:,0])<.10));c_=lrp(c_,hx('e6ebf0'),ss(Hd[2]+.03,Hd[2]+.12,P[:,2])*ss(Hd[1]+.01,Hd[1]-.03,P[:,1]));w=P[:,2]*30+gr(P,2.6)*2.4+P[:,1]*5;bn=np.where(P[:,1]<y0-.12,P[:,1]*46+gr(P,3.)*1.5,w);k=ss(.52,.80,np.sin(bn))*ss(.018,.060,np.abs(P[:,0]))*(1-ss(Hd[2]+.10,Hd[2]+.13,P[:,2]))*(1-.7*ss(y0,y0-.08,P[:,1])*(np.abs(P[:,0])<.09));return lrp(c_,hx('252c38'),k*.88)
    govde(m,g,f)
    def boy(P): L=np.full(len(P),.034);L*=1-.80*ss(Hd[2]+.02,Hd[2]+.10,P[:,2]);L+=.045*np.exp(-((P[:,2]-(zc+.17))/.10)**2)*(P[:,2]<Hd[2]+.03);L=np.where(P[:,1]<y0-.16,.016,L);L[P[:,1]<.06]=0;return L
    def yon(P,N): D=np.tile(A(0,-.30,-1.),(len(P),1));return lrp(D,A(0,-1.,-.3),ss(y0-.04,y0-.14,P[:,1]))
    kurk(m,g,f,8000,boy,yon,en=.5,kalk=.22);m.olc=dict(bas=(Hd[2]-.06,Hd[1]-.01),boyun=(zc+.10,y0+.17),karin=y0-.08,sirt=y0+.29);kulak(m,g,Hd+A(.078,.078,-.012),(.45,1.,-.05),(.35,0,.95),.044,.058,hx('2a303a'),hx('d8cfca'),1.,.008,0)
    goz(m,g,Hd+A(.048,.026,.106),.0155,'7ce8ff',(.42,.1,.9));kure(m,bu+A(0,.014,.040),.017,hx('3a2c34'),(1.25,.75,.7));pence(m,[(.110,zc+.160),(.110,zh+.124)],L=.034,r=.0075,en=.094,renk='d8d0c0')
    for s_ in(1,-1): t=np.linspace(0,1,24)[:,None];boru(m,A((bu[0]+.030)*s_,bu[1]-.030,bu[2]+.012)+A(.02*s_,-1.,.10)*.205*t+A(0,0,-.055)*t**2,.0155*(1-t[:,0]**2*.95)+.0004,hx('c4b490'),12,c2=hx('f6f0dc'),yas=1.35)
    return atlas(.95),.91
TUR=dict(tilki=tilki,kutup=kutup,beyazpence=beyazpence,alfa=alfa,fenrag=fenrag,leopar=leopar,ayi=ayi,yavrumamut=lambda m:mamut(m,True),mamut=mamut,thormak=lambda m:mamut(m,False,True),geyik=geyik,okuz=okuz,domuz=domuz,gergedan=gergedan,kaplan=kaplan)
