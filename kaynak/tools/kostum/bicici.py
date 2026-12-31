"""Kızıl Biçici (erkek): kan camı omuzlar, göğsü saran kaburga tokalar, pençe kemer, uzun kızıl palto. Silahları: Kızıl Biçici, Kemik Ejder, Kuzgun Orağı, Kızıl Tutulma."""
from kit import *
KEM,KAN,KOYU,KOR='d8cdb8','8e0f22','1d1012','ff5a2c'
def kancam(taban=KAN,uc='ff4a58',isi=.55):
    """Kan camı: koyu lekeli derin kırmızı, kenara doğru açılır; içinde ince kor çatlaklar."""
    t,u,k,e=C(taban),C(uc),C('2a0308'),C(KOR)
    def f(c):
        n,g=nz(c,.045,3),nz(c,.012,3);m=c.e/max(1e-6,min(c.W,c.H)*.5);le=B.ss(.52,.60,n)*B.ss(.10,.35,m);col=B.mixc(flat_(c,t*.95),u,np.clip(B.ss(.42,.0,m)*.85+.25*(g-.5),0,1));col=B.mixc(col,k,le*.88)
        d=np.abs(nz(c,.075,2)-.5);ca=B.ss(.014,.004,d)*B.ss(.40,.60,nz(c,.10));kb=B.ss(.0042,.0016,c.e);H=-ca*.0010+kb*.0012-le*.0006;col=B.mixc(col,C('ffb08a'),ca*.75);col=B.mixc(col,u,kb*.6);c.isi=(e*ca[...,None]*.9+u*(B.ss(.35,.0,m)*.16*isi)[...,None]);return col,np.clip(.13+.12*g+.25*le,.08,.6),np.full_like(n,.25),Hm(c,H)
    return f
def kemik(taban=KEM,rough=.46):
    """Eski kemik: uzunlamasına çizgili, çukurları koyu, ucu parlak."""
    t,k=C(taban),C('4a3a30')
    def f(c):
        n,g=nz(c,.03,3),nz(c,.004,2);y=c.v/c.H;r=.5+.5*np.sin(c.x/max(c.W,1e-6)*46+n*9);H=(r-.5)*.0006+(g-.5)*.0004;le=np.clip(.55*B.ss(.60,.38,n)+.35*(1-r)*.6+.45*B.ss(.80,1.,y),0,1);col=B.mixc(flat_(c,t)*(.86+.24*n)[...,None],k,le*.72);return col,np.clip(rough+.18*(g-.5)-.10*r,.2,.8),np.full_like(n,.08),Hm(c,H)
    return f
def giy(s):
    KIZ=s.cls=='spi';s.bacak_ince(*((.97,.90,.80,.86) if KIZ else (.94,.88,.80,.84)));y,a,top=s.anc();t=s.t;hm=s.hm;kb=min(1.,(y+.02)/.955);KN,KM=kancam(),kemik();SG=cizili_metal('a89c8c',.30,koyu=.6);GM=isik(tas('ff1a30'),'ff3040',.85,lambda c,H:.45+.5*nz(c,.01))
    nak=lambda c:tirman(c,5 if c.W>.35 else 2,.46,.0046,ust=.10 if c.W>.35 else 0)
    PA=kumas('5a0d1a',nak,'1c0508',None,.62,.0030,.16,.45,met=.1);PB=kumas('6e1020',nak,'c9a184',None,.60,.0030,.14,.40,met=.55);IC=kumas('120a0c',None,koyu=.4);YE=deri('1b1214',.46,True,'7a4a42');DR=deri('241416',.50,True,'8a6a58');BA=deri('170f11',.45,True,'5a2a2e')
    if not KIZ:
        s.under(IC,YE,BA,deri('140d0f',.42,False))
        # palto gövdesi: önü V açık, altında siyah yelek
        s.torso_plate(y+.06,hm-.012,-180*D,180*D,.008,YE,None,22,60,None,.003,'')
        for g in(-1,1):s.torso_plate(y+.02,top+.012,g*13*D if g>0 else -180*D,180*D if g>0 else -13*D,.020,PA,SG,26,34,lambda q,k:.006*np.exp(-((k-.3)/.25)**2),.0040,'tblr',(lambda q,g=g:-.02*np.clip(-g*q,0,1)**2,lambda q:0*q))
    else:
        kiz_taban(s,YE,deri('140d0f',.42,False));s.corset(y+.026,top-.050,YE,SG,.0095,.050,low=.052,back=.13,bust=.012,er=.0032,lace=cizili_metal('a01828',.5,0.,koyu=.8))
    # göğsü saran kaburga tokalar: her biri yandan gelir, ortada kan taşına uzanır
    for i,(h,l,r0,an) in enumerate(((top-.045,1.,.0125,66),(top-.095,.98,.0130,68),(top-.148,.92,.0125,68),(top-.200,.84,.0110,66),(top-.248,.74,.0095,62))):
        for g in(-1,1):
            u=np.linspace(0,1,14);h=h-(.052 if KIZ else 0);r0=r0*(.62 if KIZ else 1);A_=g*(an*(1-u)**1.15+4.5);Y=h+.030*np.sin(u*np.pi)*(1-u)-.034*u**1.6;L=np.array([frontpt(s,Y[k],A_[k],(.015 if KIZ else .030)+.010*(.6 if KIZ else 1)*np.sin(np.pi*u[k])) for k in range(14)]);s.boynuz(L,lambda t_,r0=r0:r0*(.62+.55*np.sin(np.pi*np.clip(t_*.9+.08,0,1)))*(1-t_**5),s.wt([h]),KM,.78,9,n=26)
            q=L[0];o=[np.sin(A_[0]*D),0,np.cos(A_[0]*D)];s.stud(q,o,s.wt([h]),SG,.0095*l*(.6 if KIZ else 1),.8,10)
        if i<4:p=frontpt(s,h-.036-(.052 if KIZ else 0),0,.019 if KIZ else .036);W=s.wt([h]);s.stud(p,[0,0,1],W,GM,.0085-.0009*i,1.,10);s.ringp(p,[0,0,1],.0108-.0009*i,SG,W,.0026,18)
    # yüksek yaka: kan camından dilimler, dış yüzünde kemik diken
    n=a['Neck']
    for j,an in enumerate(np.linspace(8,172,11)):
        r=an*D;kk_=.80 if KIZ else 1.;h=(.165+.060*np.sin(r)**2)*kk_;b=n+np.array([np.cos(r)*.100,-.050,-.026-.064*np.sin(r)])*kk_;d=np.array([np.cos(r)*.52,1.,-.34*np.sin(r)]);o=np.array([-np.cos(r),.12,.9]);W=s.bone(b[None],Spine2=.85,Neck=.15);s.kanatcik([b,b+unit(d)*h*.55+[np.cos(r)*.020,0,-.016*np.sin(r)],b+unit(d)*h],.0255*kk_,W,KN,o,14,7,.005,.007,KM,.0024,uc=.75,bel=.5)
        if j%2==0:s.boynuz([b+unit(d)*h*.10+[np.cos(r)*.010,0,-.012*np.sin(r)],b+unit(d)*h*.55+[np.cos(r)*.034,0,-.030*np.sin(r)],b+unit(d)*h*1.14+[np.cos(r)*.016,0,-.014*np.sin(r)]],.0085,W,KM,.8,8)
    s.collar(hm-.035,hm+.006,0,.012,.016,YE,SG,5,36);p=frontpt(s,hm-.030,0,.020);W=s.bone(p[None],Neck=.6,Spine2=.4);s.stud(p,[0,0,1],W,GM,.0135,.9,14);s.ringp(p,[0,0,1],.0165,KM,W,.0045,24)
    # omuz: üst üste geniş kan camı ağızlar, aralarından çıkan kemik pençeler
    for S,g in(('Left',1),('Right',-1)):
        A_=s.L[S]['A'];W=s.bone(A_[None],**{S+'Shoulder':.60,S+'Arm':.40});bu=(1.12 if g>0 else .92)*(.74 if KIZ else 1);ql=.74 if KIZ else 1.
        for k,(l,gn,yu,on,yy) in enumerate(((.230,.050,.62,-.30,.050),(.200,.046,.30,.10,.040),(.165,.040,.02,.42,.026))):
            b=A_+[g*(.004+.012*k),yy*ql,.020*(k-1)*1.6];d=unit(np.array([g*1.,yu,on*-.55]));e=b+d*l*bu;m=b+d*l*bu*.55+[0,.040*bu,0];s.kanatcik([b-d*.050,b+d*.030+[0,.018,0],m,e+[g*.006,.020*bu*(1-k*.5),0]],gn*bu,W,KN,unit(np.array([g*-.25,1.,.35*(k-1)+.25])),18,9,.009,.014,KM,.0036,uc=.55,bel=.62)
        for k,(z,h,ac) in enumerate(((.058,.120,.9),(.0,.165,1.),(-.058,.130,.9))):h=h*ql;ac=ac*ql;b=A_+[g*-.012,.050*ql,z*ql];s.boynuz([b,b+[g*.030*ql,h*.55,z*.20],b+[g*.090*ac,h*.88,z*.45],b+[g*.165*ac*bu,h*.70,z*.60]],.0150*bu,W,KM,.85,9)
        q=A_+[g*.006,.064*ql,.040*ql];s.stud(q,[g*.2,.8,.6],W,GM,.0145,.9,14);s.ringp(q,[g*.2,.8,.6],.0178,SG,W,.0036)
        s.lames(S,2,[KN],KM,.022,.088,.014,.011,82,.0028,.014) if KIZ else s.lames(S,3,[KN],KM,.045,.160,.018,.012,84,.0034,.018)
        if KIZ:eldiven(s,S,YE,SG,s.L[S]['arm'].elbow*.62,off=.0035)
        gg=s.L[S]['sg'];tb=s.L[S]['arm'];s.bracer(S,KN,KM,off=.0075 if KIZ else .009,ridge=.010,flare=.006,t0=.105,t1=.026,cut=(lambda q:-.055*np.exp(-((q-.35)/.22)**2),lambda q:0*q))
        for f,l in((.14,.085),(.30,.070),(.46,.055)):
            tt=tb.elbow+.030+(tb.len-tb.elbow-.06)*f;hh=np.array([(90 if gg>0 else -90)*D]);b=tb.pos(np.array([tt]),hh,tb.r(np.array([tt]),hh)+.010)[0];c0=tb.pos(np.array([tt]),hh,np.array([0.]))[0];o=unit(b-c0);yk=unit(tb.pos(np.array([tt-.05]),hh,np.array([0.]))[0]-c0);s.boynuz([b-o*.006,b+o*l*.45+yk*l*.30,b+o*l*.62+yk*l*1.05],.0085,s.bone(b[None],**{S+'ForeArm':1.}),KM,.85,8)
    # kemer: pençe toka
    s.torso_plate(y+(.010 if KIZ else .020),y+(.056 if KIZ else .095),-np.pi,np.pi,.016 if KIZ else .030,DR,SG,5,60,edges='tb',er=.0038);p=frontpt(s,y+.033,0,.024) if KIZ else frontpt(s,y+.056,0,.040);W=s.wt([y+.05]);t_=.66 if KIZ else 1.;s.stud(p,[0,0,1],W,GM,.0225*t_,.7,18);s.ringp(p,[0,0,1],.0275*t_,SG,W,.0050*t_)
    for i in range(6):
        r=(i*60+30)*D;e=np.array([np.cos(r),np.sin(r),0]);v=np.array([-np.sin(r),np.cos(r),0]);s.boynuz([p+e*.062*t_,p+(e*.052+v*.016+[0,0,.012])*t_,p+(e*.026+v*.010+[0,0,.020])*t_,p+(e*.012+[0,0,.020])*t_],.0085*t_,W,KM,.8,8)
    for g in(-1,1):
        for x,l in((34,.110),(56,.140),(80,.120)):q=frontpt(s,y+.050,g*x,.036);o=np.array([np.sin(g*x*D),0,np.cos(x*D)]);s.kanatcik([q+[0,.026,0],q+o*.020-[0,l*.4,0],q+o*.014-[0,l,0]],.0200,s.wt([y]),KN,o,12,7,.005,.008,KM,.0020,uc=.7,bel=.45)
    # palto etekleri: önü tam açık, arkası ortadan yırtmaçlı; ucu tırtıklı
    def et(c0,w,l,p_,uc,off,fl,n=32,m=24,ed=SG,lg=.34,wv=.014):
        l*=kb;k=len(s.parts);s.skirt(y+.045,y-l,(c0-w)*D,(c0+w)*D,fl,p_,ed,n,m,off=off,leg=lg,mid=True,shin=.18,er=.0034,cut=uc,wave=wv);s.parts[k]['kumas']=np.repeat(np.linspace(0,1,n)**1.6,m)
    dis=lambda q,f:.050*np.abs(((q*f+.25)%1)-.5)*2
    if not KIZ:
        for g in(-1,1):et(g*112,64,.80,PA,(lambda q,g=g:.16*np.clip(-g*q,0,1)**1.4+dis(q,3.5)),.024,.135,34,34);et(g*108,56,.76,IC,(lambda q,g=g:.16*np.clip(-g*q,0,1)**1.4),.019,.125,24,22,None)
        for g in(-1,1):et(g*66,20,.44,PB,(lambda q,g=g:-.06*(1-np.abs(q))+.05*g*q),.038,.090,22,14)
        for S in LR:K.greave(s,S,KN,KM,off=.0065,ridge=.010,top=.030,bot=.05,span=66,cut=(lambda q:-.070*np.clip(1-np.abs(q),0,1)**1.4,lambda q:-.02*(1-np.abs(q))));s.sabaton(S,DR,SG,.0045,4,78,.0022);tb=s.L[S]['leg'];b=tb.pos(np.array([tb.knee-.012]),np.array([0.]),tb.r(np.array([tb.knee-.012]),np.array([0.]))+.012)[0];s.boynuz([b-[0,.030,0],b+[0,.010,.022],b+[0,.070,.010]],.0125,s.bone(b[None],**{S+'UpLeg':.5,S+'Leg':.5}),KM,.8,9)
    else:
        # palto beli saran, önü ve yanları açık; bacak açıkta kalır
        for g in(-1,1):et(g*140,38,.56,PA,(lambda q,g=g:.16*np.clip(-g*q,0,1)**1.3+dis(q,2.5)),.020,.120,32,26);et(g*138,33,.52,IC,(lambda q,g=g:.16*np.clip(-g*q,0,1)**1.3),.015,.112,22,18,None)
        et(0,10,.54,PB,lambda q:-.09*(1-np.abs(q)),.018,.045,24,10,SG,.42,.004)
        for S in LR:
            tb=s.L[S]['leg'];cizme(s,S,YE,SG,tb.knee-.150,off=.0065,top_cut=.050);K.greave(s,S,KN,KM,off=.0085,ridge=.011,top=.026,bot=.05,span=70,cut=(lambda q:-.080*np.clip(1-np.abs(q),0,1)**1.4,lambda q:-.02*(1-np.abs(q))));b=tb.pos(np.array([tb.knee-.012]),np.array([0.]),tb.r(np.array([tb.knee-.012]),np.array([0.]))+.015)[0];Wk=s.bone(b[None],**{S+'UpLeg':.5,S+'Leg':.5})
            for q,l_ in((-1,.050),(0,.080),(1,.050)):s.boynuz([b+[q*.012,-.022,-.004],b+[q*.022,.010,.016],b+[q*.026,l_,.008]],.0095,Wk,KM,.8,8,n=12)
            s.strap(tb,s.L[S]['ml'],S+'leg',tb.knee-.205,.014,.004,DR,SG);s.sabaton(S,DR,SG,.0028,4,72,.0020)
    s.ayak_ince(.82,.90)
if __name__=='__main__':uret('war',0,giy,ad='bicici_zirh_war')
