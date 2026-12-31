"""Savaşçı 50 · Kadim Ejderha: pul göğüs, göğüste ejderha kalbi, solda ejderha başı, sağda katlı kanat omuzluk, uzun pul etek."""
from kit import *;from cikar import yaz_glb
LAC,LAC2,ALT,ALT2,KOR='1c2c4e','0f1830','c39a4a','8a6428','58c8ff'
def ejder_basi():
    """Yerel uzay: +x burun yönü, +y yukarı, ±z yanlar. Yaklaşık 26 cm."""
    A=lambda *k:np.array(k,float)
    kas=egri([[-.03,.062,.030],[.03,.066,.036],[.075,.044,.028]],10);dis=[]
    for i,x in enumerate(np.linspace(.055,.150,7)):dis.append((A(x,.004,.028-.10*(x-.05)),A(x+.004,-.020-.006*(i in(5,)) ,.027-.10*(x-.05)),.0050))
    for i,x in enumerate(np.linspace(.050,.132,6)):dis.append((A(x+.004,-.046,.024-.09*(x-.05)),A(x+.006,-.022,.025-.09*(x-.05)),.0044))
    boy=[(egri([[-.045,.058,.030],[-.10,.090,.050],[-.165,.082,.070],[-.215,.120,.078]],18),.0185),(egri([[-.05,.030,.050],[-.095,.034,.078],[-.150,.012,.092]],12),.0120),(egri([[-.045,.0,.052],[-.085,-.012,.074],[-.120,-.040,.080]],10),.0090)]
    def f(p):
        q=p.copy();q[...,2]=np.abs(q[...,2]);x,y,z=q[...,0],q[...,1],q[...,2]
        d=elips(q,(-.025,.020,0),(.075,.060,.058));d=birl(d,kap(q,A(.02,.022,0),A(.140,.008,0),.044,.019),.020);d=birl(d,elips(q,(.140,.017,.012),(.022,.015,.013)),.010);d=birl(d,kap(q,A(.045,.030,.026),A(.145,.022,.013),.012,.007),.006) # üst çene, burun
        d=birl(d,boru(q,kas,np.linspace(.010,.007,10)),.012);d=birl(d,kap(q,A(.02,.072,0),A(.12,.036,0),.006,.004),.010);d=birl(d,kap(q,A(.0,.008,.044),A(.07,.004,.032),.014,.008),.014)
        al=kap(q,A(-.03,-.022,.020),A(.118,-.054,.006),.024,.013);al=birl(al,kap(q,A(-.03,-.022,.034),A(.04,-.040,.026),.016,.009),.012);al=birl(al,kap(q,A(.116,-.056,0),A(.122,-.078,0),.010,.002),.010);d=birl(d,al,.010)
        d=cik(d,kap(q,A(.02,-.018,0),A(.17,-.021,0),.013,.020),.006);d=cik(d,elips(q,(.052,.040,.040),(.017,.0105,.012)),.005);d=cik(d,elips(q,(.160,.022,.011),(.006,.0030,.0040)),.004)
        d=np.minimum(d,elips(q,(.050,.040,.031),(.012,.012,.012)));d=birl(d,boru(q,egri([[.03,-.022,0],[.09,-.026,0],[.150,-.012,0]],8),np.linspace(.009,.004,8)),.004)
        for a,b,r in dis:d=np.minimum(d,kap(q,a,b,r,.0008))
        for L,r in boy:t=np.linspace(0,1,len(L));d=birl(d,boru(q,L,r*(1-t)**.72+.0010),.007)
        for i,(x0,h) in enumerate([(-.075,.040),(-.052,.050),(-.026,.046),(.0,.034)]):d=birl(d,kap(q,A(x0,.066,0),A(x0-.040,.074+h,0),.0085,.0010),.007)
        for x0,yy_ in((-.030,.018),(-.040,-.004)):d=birl(d,kap(q,A(x0,yy_,.052),A(x0-.055,yy_-.012,.088),.011,.0010),.008)
        for x0 in(-.04,-.01,.02):d=birl(d,kap(q,A(x0,-.040,.026),A(x0-.034,-.066,.040),.006,.0008),.006)
        d=birl(d,kap(q,A(-.045,.005,0),A(-.095,-.050,0),.046,.030),.030)
        # yüzey: pullar ve kıvrımlar
        u_=x*105+np.floor(y*90)*.5;n=(np.abs((u_%1)-.5)*np.abs(((y*90+z*20)%1)-.5)*4-.35)*.0030;k=np.clip(1-np.abs(x-.0)/.12,0,1)*(y>-.02);k2=np.clip((d+.02)/.02,0,1);r=.0008*np.sin(x*260)*np.clip((x-.08)/.03,0,1)*(y>.0);return d-n*k*np.clip(1-((p[...,0]+.14)/.05)**2*(p[...,0]<-.14),0,1)-r
    def malz(p,n):
        q=p.copy();q[:,2]=np.abs(q[:,2]);x,y,z=q.T;N_=len(q);lac,al,al2,ko=C('24407a'),C(ALT),C(ALT2),C('0a0f1c');c=np.repeat(lac[None],N_,0)*(.70+.5*np.clip(n[:,1:2],0,1));R=np.full(N_,.34);M=np.ones(N_);E=np.zeros((N_,3))
        ho=np.min([boru(q,L,r*(1-np.linspace(0,1,len(L)))**.72+.0010) for L,r in boy],0);sir=np.min([kap(q,np.array([a,.066,0]),np.array([a-.04,.074+h,0]),.0085,.001) for a,h in[(-.075,.040),(-.052,.050),(-.026,.046),(.0,.034)]],0);g=np.clip(1-np.minimum(ho,sir)/.0035,0,1);uz=np.clip((-x-.05)/.16,0,1);c=c*(1-g[:,None])+(al*(.62+.6*uz[:,None]))*g[:,None];c=c*(1-.30*g*(np.sin((x*1.+y*.6)*330)>.35))[:,None]
        ks=np.clip(1-np.minimum(boru(q,kas,np.linspace(.010,.007,10)),kap(q,np.array([.02,.072,0]),np.array([.12,.036,0]),.006,.004))/.004,0,1);c=c*(1-ks[:,None])+al*ks[:,None]
        di=np.min([kap(q,a,b,r,.0008) for a,b,r in dis],0);k=di<.0016;c[k]=C('e8dcc0');M[k]=.0;R[k]=.38;ag=(-kap(q,np.array([.02,-.018,0]),np.array([.17,-.021,0]),.013,.020)>-.0035)&~k;c[ag]=C('300c10');M[ag]=0;R[ag]=.45;E[ag]=C(KOR)*np.clip(1-(x[ag])/.10,0,1)[:,None]*.50
        dl=boru(q,egri([[.03,-.022,0],[.09,-.026,0],[.150,-.012,0]],8),np.linspace(.009,.004,8))<.002;c[dl]=C('7a1a20');E[dl]*=.3;gz=elips(q,(.050,.040,.031),(.0135,.0135,.0135))<.0;c[gz]=C(KOR);E[gz]=C(KOR);M[gz]=0;R[gz]=.12;return c,R,M,E
    return f,malz
def giy(s):
    s.bel_ince(.12,.11);y,a,top=s.anc();t=s.t;hm=s.hm
    LV=levha(LAC,ALT,None,rough=.34);SC=pul('2a4886',ALT,.050,.28,sivri=.85,sirt=.9);SCk=pul('24407a',ALT,.032,.30,sivri=.8,sirt=.8);IC=kumas('141a2c',None,koyu=.4);AL=cizili_metal(ALT,.26,koyu=.5);ALp=cizili_metal(ALT,.26,koyu=.35,uc='f0d898');BOY=cizili_metal('3a3f4c',.30,halka=.011,koyu=.45,uc='e6cf98',uca=.5);TR=cizili_metal('b48a40',.28,koyu=.75);DR=deri('241a16')
    for S in LR: s.L[S]['leg'].R*=.82
    s.under(IC,IC,kumas('10131e',None,koyu=.45),deri('17130f',dikis=False))
    # göğüs: alttan üste örten geniş pul kuşakları
    for k in range(6):
        h=(top-y-.03)/6;y1=top-h*k;yy=y1-h*1.42;s.torso_plate(yy,y1,-180*D,180*D,.020+.0016*(5-k)+(.010 if k<3 else 0),SC,None,7,72,lambda q,f,k=k:.007*f**2+(.016*np.exp(-((np.abs(q)-.17)/.10)**2)*(1 if k<3 else .2)),.003,'',(lambda q:0*q,lambda q:-.030*np.exp(-(q/.10)**2)))
    s.torso_plate(top-.045,hm-.004,-180*D,180*D,.014,SCk,TR,8,60,None,.0034,'t')
    # göğüs kemeri: kalbi tutan iki kanat biçimli altın levha
    def isle(c):
        W,H=c.W/2,c.H;return dal(W*.20,H*.52,-14,W*.95,.0052,-1)+dal(W*.18,H*.60,38,W*.62,.0044,1)
    s.torso_plate(top-.185,top-.012,-86*D,86*D,.044,levha(LAC,ALT,isle,rough=.32,gen=.010,cift=True),TR,20,52,lambda q,k:.020*np.exp(-((np.abs(q)-.40)/.24)**2-((k-.45)/.32)**2)+.010*np.exp(-(q/.10)**2),.0042,'tblr',(lambda q:-.030*np.exp(-(q/.22)**2)-.020*np.abs(q)**4,lambda q:.085*np.abs(q)**1.4-.030*np.exp(-(q/.12)**2)+.012*np.cos(q*18)*(np.abs(q)>.25)))
    s.torso_plate(top-.20,top-.012,100*D,260*D,.040,levha(LAC,ALT,isle,rough=.34),TR,16,44,lambda q,k:.012*np.exp(-((np.abs(q)-.35)/.2)**2),.0040,'tblr',(lambda q:-.02*np.abs(q)**4,lambda q:.06*np.abs(q)**1.5-.05*np.exp(-(q/.16)**2)))
    # ejderha kalbi ve onu kavrayan pençeler
    p=frontpt(s,top-.115,0,.066);W=s.wt([p[1]]);s.stud(p-[0,0,.004],[0,.05,1],W,isik(tas(KOR),KOR,.95,lambda c,H:.55+.45*nz(c,.012)),.030,.62,26);s.ringp(p,[0,.05,1],.034,TR,W,.0062,30)
    for g in(-1,1):
        for pts,gn in (((( .030,.012),(.085,.050),(.140,.052),(.182,.020)),.0135),(((.034,-.004),(.090,.004),(.142,-.022),(.168,-.066)),.0125),(((.026,-.022),(.060,-.052),(.092,-.098),(.088,-.150)),.0110)):
            L=np.array([p+[g*x_,y_,0] for x_,y_ in pts]);L[:,2]=[frontpt(s,q[1],np.degrees(np.arctan2(q[0]-t.C[0,0],.135)),.060+.010*(i in(1,2)))[2] for i,q in enumerate(L)];s.kanatcik(L,gn,s.wt([L[1,1]]),ALp,[g*.25,.08,1],18,7,.005,.011,None,uc=.75,bel=.25)
    # belde pençe toka ve pullu kuşak
    s.torso_plate(y+.022,y+.098,-np.pi,np.pi,.040,levha(LAC2,ALT,lambda c:[],rough=.36,gen=.010,cift=True),TR,5,64,edges='tb',er=.0040);p2=frontpt(s,y+.058,0,.050);W2=s.wt([y+.05]);s.stud(p2,[0,0,1],W2,isik(tas(KOR),KOR,.7,lambda c,H:.5+.4*nz(c,.012)),.019,.6,20);s.ringp(p2,[0,0,1],.023,TR,W2,.0052)
    for g in(-1,1):
        for dy,l_,cu in((.020,.110,.018),(.0,.125,0),(-.020,.110,-.018)):s.boynuz([p2+[g*.020,dy*.6,.004],p2+[g*l_*.55,dy+cu,.004],p2+[g*l_,dy*.6+cu*1.5,-.030]],.0088,W2,ALp,.7,8,[0,0,1],14)
    # etek: önde sivri nakışlı kumaş, yanlarda dize inen üç katlı pul levha, arkada kuyruk
    def nak(c):
        W,H=c.W/2,c.H;return sum([dal(.002,H*q,64,min(W*1.5,H*.30),.0046,1) for q in(.08,.30,.50,.68)],[])+[yay([[0,H*.05],[0,H*.95]],.0030,.001)]
    KU=kumas('182440',nak,ALT,'0e1526',.78,.0022,.10,bgen=.022);k0=len(s.parts)
    q_=s.skirt(y+.045,y-.62,-17*D,17*D,.050,KU,TR,26,13,off=.036,leg=.5,mid=True,shin=.15,er=.0036,cut=lambda q:.13*np.abs(q)**1.2-.0);s.parts[k0]['kumas']=np.repeat(np.linspace(0,1,26)**1.5,13)
    k0=len(s.parts);s.skirt(y+.045,y-.74,132*D,228*D,.150,KU,TR,30,24,off=.034,leg=.42,mid=True,shin=.20,wave=.010,er=.0040,cut=lambda q:.22*np.abs(q)**1.1-.10*np.exp(-(q/.10)**2)+.05*np.cos(q*3.1416*3)*.6);s.parts[k0]['kumas']=np.repeat(np.linspace(0,1,30)**1.5,24)
    for g in(-1,1):
        for L_,w_,of,fl in((.46,25,.020,.050),(.335,27,.030,.046),(.205,29,.040,.040)):s.skirt(y+.048,y-L_,(g*66-w_)*D,(g*66+w_)*D,fl,SC,TR,16,18,off=of,leg=.62,er=.0046,cut=lambda q:-.075*np.clip(1-np.abs(q),0,1)**1.2+.012*np.cos(q*9.42))
        for L_,w_,of in((.255,11,.046),(.16,11,.056)):s.skirt(y+.046,y-L_,(g*29-w_)*D,(g*29+w_)*D,.036,LV,TR,11,11,off=of,leg=.6,er=.0040,cut=lambda q:-.055*(1-np.abs(q)))
    # yaka: arkada yükselen pullu yakalık ve sırt dikenleri
    s.collar(top-.030,hm+.020,48*D,.026,.052,SCk,TR,9,40,cut=lambda q:.030*np.exp(-(q/.45)**2)-.004)
    for i,(yy,l_) in enumerate(((top+.010,.085),(top-.06,.105),(top-.13,.110),(top-.20,.095),(top-.27,.075))):
        b=s.t.pos(np.array([min(s.ty(yy),s.t.len*.97)]),np.array([np.pi]),s.t.r(np.array([min(s.ty(yy),s.t.len*.97)]),np.array([np.pi]))+.038)[0];s.boynuz([b+[0,0,.012],b+[0,.018,-l_*.55],b+[0,.060,-l_]],.0165,s.wt([min(yy,s.hip+.38)]),BOY,.55,9,[1,0,0],14)
    # sol omuz: ejderha başı
    f,mz=ejder_basi();Lw=s.L['Left'];M=dondur(0,-62,0)@dondur(0,0,-16);kon=Lw["A"]+np.array([.030,.078,.022]);ol=1.32
    # altında pullu omuz kubbesi
    P,Wd,d=s.dome('Left',[(0,74,.018,SCk)],SCk,TR,size=1.25,er=.0046,psi=165,off=.018)[0]
    s.yontu(f,(-.235,-.115,-.115),(.185,.175,.115),lambda W_:s.bone(W_,LeftShoulder=.45,LeftArm=.55),mz,.0036,6500,lambda q:(q*ol)@M.T+kon,1.25)
    # sağ omuz: katlı kanat
    Rw=s.L['Right'];P,Wd,d=s.dome('Right',[(0,70,.020,levha(LAC,ALT,lambda c:dal(c.W*.06,c.H*.78,-50,c.H*.8,.0050,1),rough=.33,gen=.012,cift=True))],SCk,TR,size=1.45,er=.0050,psi=160,off=.022)[0]
    ko=Rw['A']+np.array([-.020,.062,-.015]);Wr=s.bone(ko[None],RightShoulder=.55,RightArm=.45);zar=levha('162a58','2c4a88',lambda c:[yay([[c.W*q,0],[c.W*(q*.6),c.H]],.0022,.0008) for q in(.12,.26,.40)],'6a92d8',.42,.004,.75);par=[]
    for i,(an,L_) in enumerate(((104,.235),(122,.285),(141,.300),(161,.270),(182,.215))):
        r=an*D;e=np.array([np.cos(r),np.sin(r),-.30-.05*i]);e=unit(e);n_=np.array([0,0,1.]);yan=unit(np.cross(e,n_));b=ko+np.array([-.010*i,-.008*i,-.006*i]);L=egri([b,b+e*L_*.52+yan*-.030,b+e*L_+yan*.022],16);par.append(L);s.boynuz(L,.0125,Wr,BOY,.8,9,[0,0,1],16,.7)
    for i in range(4):
        A_,B_=par[i],par[i+1];tt=np.linspace(0,1,14)[:,None];qq=np.linspace(0,1,8)[None];ia=np.clip((tt*(1-.30*np.sin(np.pi*qq)))*15,0,15);f0=lambda L:np.stack([np.interp(ia,np.arange(16),L[:,k]) for k in range(3)],-1);P=f0(A_)*(1-qq[...,None])+f0(B_)*qq[...,None];P[...,2]-=.012*np.sin(np.pi*qq)*np.sin(np.pi*tt*.9);s.plate(P,np.repeat(Wr,14*8,0),zar,None,out=np.broadcast_to([0,0,1.],P.shape))
    s.stud(ko+[-.004,.0,.030],[-.3,.35,1],Wr,isik(tas(KOR),KOR,.7,lambda c,H:.5+.4*nz(c,.012)),.019,.65,20);s.ringp(ko+[-.004,.0,.030],[-.3,.35,1],.0235,TR,Wr,.0055)
    # kollar
    for S in LR:
        k0=len(s.parts);s.lames(S,4,[SCk,LV],TR,.04,.19,.018,.014,96,.0040,.014);s.bracer(S,levha(LAC,ALT,lambda c:dal(c.W*.10,c.H*.80,-72,c.H*.85,.0042,1),rough=.33,gen=.010,cift=True),TR,off=.016,ridge=.012,flare=.022,cut=(lambda q:-.050*np.exp(-((q-.5)/.22)**2),lambda q:.0*q))
        tb=s.L[S]['arm'];g=1 if S=='Left' else -1
        for u,l_ in((.055,.120),(.105,.100),(.150,.078)):
            b=s.at(S,u,92,.022);ax=unit(s.L[S]['Hn']-s.L[S]['F']);dn=unit(b-(s.L[S]['F']+ax*((b-s.L[S]['F'])@ax)));s.kanatcik([b-ax*.012,b+dn*l_*.45-ax*l_*.30,b+dn*l_*.55-ax*l_*1.02],.0165,s.bone(b[None],**{S+'ForeArm':1.}),ALp,np.cross(ax,dn),12,7,.005,.006,None,uc=.8)
    # bacaklar
    for S in LR:
        s.cuisse(S,SCk,TR,off=.006,span=112,t0=.12,t1=.06);s.greave(S,levha(LAC,ALT,lambda c:dal(.004,c.H*.10,70,c.H*.42,.0048,1)+dal(.004,c.H*.44,70,c.H*.36,.0042,1),rough=.33,gen=.012,cift=True),TR,off=.010,ridge=.012,top=.030,cut=(lambda q:-.070*np.clip(1-np.abs(q),0,1)**1.3,lambda q:-.02*np.abs(q)))
        s.knee(S,LV,TR,.013,.062);k_=s.L[S]['leg'].knee;tb=s.L[S]['leg'];c0=tb.pos(np.array([k_]),np.array([0.]),tb.r(np.array([k_]),np.array([0.]))+.026)[0];Wk=s.bone(c0[None],**{S+'UpLeg':.45,S+'Leg':.55});s.boynuz([c0-[0,.012,.012],c0+[0,.022,.030],c0+[0,.080,.034]],.0170,Wk,ALp,.75,9,[1,0,0],14)
        for g in(-1,1):s.boynuz([c0+[g*.022,-.012,-.012],c0+[g*.044,.010,.004],c0+[g*.056,.055,-.004]],.0105,Wk,ALp,.75,8,[1,0,0],12)
        s.sabaton(S,LV,TR,.008,5,86,.0030);b=s.b;m=b.group(S+'Toe') if b.group(S+'Toe').any() else b.group(S+'Foot');q=b.P[m];zf=np.percentile(q[:,2],99);xm=np.median(q[q[:,2]>zf-.05][:,0]);Wt=s.bone(q[:1],**({S+'ToeBase':1.} if S+'ToeBase' in b.bones else {S+'Foot':1.}))
        for g,l_ in((-1,.060),(0,.078),(1,.060)):s.boynuz([[xm+g*.026,.034,zf-.030],[xm+g*.031,.040,zf+.012],[xm+g*.034,.006,zf-.030+l_+.012]],.0115,Wt,ALp,.8,9,[1,0,0],12)
    s.ayak_ince(.80,.88)
if __name__=='__main__':
    import time;t0=time.time();body=Body('/tmp/arm/b_warrior.json','war');s=Kostum('war',body,1.365);giy(s);print(len(s.parts),'parça',round(time.time()-t0));m=pisir(s.parts,2048);print(yaz_glb('/root/isler/kostum/cikti/war50.glb',s.parts,m,'KDKostum_war_50','/tmp/arm/war_armor_lv01.glb'),round(time.time()-t0));cv2.imwrite('/tmp/v/atlas.jpg',cv2.resize(m[1][...,::-1]*255,(1000,1000)))
