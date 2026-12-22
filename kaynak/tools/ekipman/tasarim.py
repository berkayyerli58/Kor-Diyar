import sys,os,numpy as np
from zirh import *; M=B
O=sys.argv[1]; SRC=sys.argv[2]; ONLY=sys.argv[3:] 
LR=('Left','Right')
def breast(s,y0,y1,off,paint,edge,ridge=.012,span=88,pec=.010,back=True,n=20,neck=.045,er=.005):
    sh=lambda q,k:ridge*np.exp(-(q/.10)**2)*(1-.55*np.abs(k-.45))+pec*(np.exp(-((np.abs(q)-.38)/.24)**2-((k-.33)/.22)**2))+.004*k
    cut=(lambda q:-neck*np.exp(-(q/.30)**2)-.030*np.abs(q)**3,lambda q:-.030*np.exp(-(q/.25)**2)+.012*np.abs(q))
    r=s.torso_plate(y0,y1,-span*D,span*D,off,paint,edge,n,34,sh,er,'tblr',cut)
    if back: s.torso_plate(y0,y1-.012,(180-span)*D,(180+span)*D,off,paint,edge,n-4,30,lambda q,k:.006*np.exp(-(q/.12)**2),er,'tblr',(lambda q:-.02*np.exp(-(q/.35)**2)-.02*np.abs(q)**3,lambda q:0*q))
    return r
def frontpt(s,y,th,off): t=np.array([s.ty(y)]);h=np.array([th*D]); return s.t.pos(t,h,s.t.r(t,h)+off)[0]
def war1(s):
    st,br,le=M.metal('8f9aa6',.36,.7,None),M.metal('a9793f',.38,.8,None,False),M.leather('4a2f1d'); eng=M.metal('8f9aa6',.33,.7,'scroll',scale=.06)
    y=s.hip; s.under(M.chain(),M.chain(),M.leather('2e221a',False),M.leather('3a2516',False)); a=s.b.at; top=a['Spine2'][1]+.045
    breast(s,y+.155,top,.017,eng,br)
    for k in range(3): s.torso_plate(y+.045+.036*k,y+.095+.036*k,-168*D,168*D,.0135+.0016*(2-k),st,br,5,46,edges='b',er=.0032)
    s.belt(y+.035,.05,.022,le,br,br)
    for c in (-34,34,-82,82,-128,128,180): s.skirt(y+.02,y-.17 if abs(c)<100 else y-.15,(c-24)*D,(c+24)*D,.03,M.lamellar('8792a0','7a2a1c'),br,9,9,cut=lambda q:-.02*(1-q**2))
    s.neck(M.leather('3a2516',False),br)
    for S in LR:
        s.dome(S,[(4,46,.006,eng),(42,72,.008,st),(68,98,.010,st)],st,br); s.bracer(S,st,br); s.greave(S,eng,br); s.sabaton(S,st,br); s.knee(S,eng,br); l=s.L[S]; s.strap(l['leg'],l['ml'],S+'leg',.17,.03,.007,le)
    s.collar(top-.055,s.hm+.012,55*D,.014,.016,st,br,cut=lambda q:-.012*np.cos(q*np.pi))
def war2(s):
    rd,dk,bz=M.lacquer('7e1a16',None,None),M.metal('2b2a2e',.42,.8,None),M.metal('b98544',.34,.8,None,False); orn=M.lacquer('7e1a16','c9964c','scroll',.075); lam=M.lamellar('7a1c18','d8b878',.022,.034,.34,.25)
    y=s.hip;a=s.b.at;top=a['Spine2'][1]+.045; s.under(M.cloth('241c1e','brocade','5b4636',.06),M.cloth('2a1d1f','brocade','5b4636',.05),M.cloth('1d1a1d'),M.leather('231a17',False))
    breast(s,y+.17,top,.022,orn,bz,ridge=.018,pec=.014,span=92,er=.006); s.torso_plate(y+.20,top-.055,-24*D,24*D,.044,dk,bz,12,14,lambda q,k:.007*(1-q**2),.0045,'tblr',(lambda q:-.02*(1-np.abs(q)),lambda q:-.05*(1-np.abs(q))))
    p=frontpt(s,top-.115,0,.050); s.stud(p,[0,0,1],s.wt([p[1]]),M.gem('c2261a'),.017,.7,14)
    for k in range(4): s.torso_plate(y+.04+.033*k,y+.09+.033*k,-170*D,170*D,.017+.0018*(3-k),rd,bz,5,46,edges='b',er=.0036)
    s.belt(y+.03,.058,.028,M.leather('2a1a14'),bz,bz,M.gem('c2261a'),.036)
    for c,L in ((-38,.25),(38,.25),(-84,.27),(84,.27),(-130,.22),(130,.22)): s.skirt(y+.02,y-L,(c-25)*D,(c+25)*D,.055,lam,bz,12,11,off=.018,er=.0048,cut=lambda q:-.022*(1-np.abs(q)))
    s.skirt(y+.015,y-.36,-13*D,13*D,.035,M.cloth('2a1416','scroll','b98544',.055,band=.02),bz,14,7,off=.026,leg=.5,mid=True); s.skirt(y+.015,y-.40,163*D,197*D,.045,M.cloth('2a1416','scroll','b98544',.055,band=.02),bz,14,9,off=.02,leg=.5,mid=True)
    s.neck(M.cloth('2a1d1f'),bz)
    for S in LR:
        g=s.L[S]['sg']; q=s.dome(S,[(2,44,.012,orn),(38,64,.022,rd),(58,84,.028,rd),(78,104,.030,rd)],rd,bz,size=1.5,er=.0056); P,W,d=q[0]
        for j in (9,15,20): s.spike(P[-1,j],d[-1,j]+[0,.5,0],W[-1,j][None],bz,.010,.042,bend=[0,.016,0])
        s.bracer(S,orn,bz,off=.014,ridge=.011,flare=.014); s.greave(S,orn,bz,off=.014,ridge=.014); s.sabaton(S,rd,bz); s.knee(S,orn,bz,.02,.08,(bz,.013,.040)); s.cuisse(S,lam,bz)
    s.collar(top-.06,s.hm+.03,42*D,.018,.034,rd,bz,cut=lambda q:.018*np.abs(q)**2-.004)
def war3(s):
    bk,gd=M.metal('3a3d48',.33,.9,None),M.metal('d2a04a',.28,.7,None,False); sc=M.scales('383b47','c99a48',.026,.32); orn=M.metal('3a3c47',.30,.9,'scroll',True,None,.07,'d8a850'); em=M.gem('ff7a1e',.8)
    y=s.hip;a=s.b.at;top=a['Spine2'][1]+.05; s.under(sc,sc,M.scales('1d1e24','6d5630',.022,.45),M.metal('24242a',.45,.6,None,False))
    breast(s,y+.16,top,.024,orn,gd,ridge=.022,pec=.017,span=94,er=.0068)
    for g in (-1,1):
        for k in range(3): s.torso_plate(y+.19+.035*k,y+.245+.040*k,(g*(14+5*k)-0)*D,(g*(60+6*k))*D,.040-.003*k,gd,None,6,12,lambda q,f:.006*(1-q**2),edges='') if k==9 else None
        p=frontpt(s,top-.05,g*36,.036); s.spike(p,[g*.5,.35,.6],s.wt([p[1]]),gd,.013,.055,bend=[g*.02,.03,0])
    p=frontpt(s,top-.13,0,.050); s.stud(p,[0,0,1],s.wt([p[1]]),em,.023,.7,16); an=np.linspace(0,2*np.pi,24,endpoint=False); s.trim(p+np.stack([np.cos(an)*.028,np.sin(an)*.028,0*an],1),np.repeat(s.wt([p[1]]),24,0),gd,.0055,closed=True)
    for k in range(4): s.torso_plate(y+.035+.034*k,y+.09+.034*k,-172*D,172*D,.018+.002*(3-k),bk,gd,5,46,edges='b',er=.0040,ycut=(lambda q:0*q,lambda q:-.018*np.exp(-(q/.12)**2)))
    s.belt(y+.03,.062,.031,bk,gd,gd,em,.042)
    for c,L in ((-36,.30),(36,.30),(-82,.33),(82,.33),(-128,.28),(128,.28)): 
        s.skirt(y+.02,y-L,(c-26)*D,(c+26)*D,.075,sc,gd,14,12,off=.020,er=.0054,cut=lambda q:-.05*(1-np.abs(q))); s.skirt(y+.03,y-L*.45,(c-22)*D,(c+22)*D,.050,orn,gd,8,11,off=.029,er=.0050,cut=lambda q:-.035*(1-np.abs(q)))
    s.skirt(y+.01,y-.52,150*D,210*D,.075,M.cloth('3a0f10','scroll','d2a04a',.07,band=.026,shade=.35),gd,20,13,off=.018,leg=.55,shin=.25,mid=True); s.skirt(y+.01,y-.42,-14*D,14*D,.05,M.cloth('3a0f10','scroll','d2a04a',.06,band=.024),gd,16,8,off=.028,leg=.5,mid=True)
    s.neck(M.metal('3a3d48',.4,.6,None,False),gd)
    for S in LR:
        g=s.L[S]['sg']; q=s.dome(S,[(0,46,.020,orn),(38,66,.034,sc),(60,86,.040,sc),(80,108,.042,sc)],sc,gd,size=1.9,er=.0068); P,W,d=q[0]
        for j,l in ((8,.075),(14,.115),(20,.075)): s.spike(P[-2,j]-d[-2,j]*.004,d[-2,j]+[0,.75,0],W[-2,j][None],gd if j!=14 else bk,.018 if j==14 else .013,l,bend=[g*-.012,.05,0],rows=9)
        P,W,d=q[2]
        for j in (11,17): s.spike(P[-1,j],d[-1,j]+[0,.2,0],W[-1,j][None],gd,.010,.040,bend=[0,.016,0])
        s.bracer(S,orn,gd,off=.016,ridge=.014,flare=.020,cut=(lambda q:-.03*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.greave(S,orn,gd,off=.017,ridge=.018); s.sabaton(S,bk,gd,.018,6); s.knee(S,orn,gd,.024,.09,(gd,.016,.060)); s.cuisse(S,sc,gd,off=.014)
        tb=s.L[S]['arm']
        for u in (.10,.16): c=tb.pos(np.array([tb.elbow+u]),np.array([90*D]),tb.r(np.array([tb.elbow+u]),np.array([90*D]))+.016)[0]; s.spike(c,[g,.9,-.1],s.bone(c[None],**{S+'ForeArm':1.}),gd,.009,.045,bend=[0,.02,0])
    s.collar(top-.06,s.hm+.045,38*D,.02,.046,orn,gd,cut=lambda q:.022*np.abs(q)**2)
def robe(s,main,edge,under,sash,L,flare,open_=26,shin=.35,back=None,lining=None):
    y=s.hip
    for a0,a1 in ((open_,181),(-181,-open_)): s.skirt(y+.05,y-L,a0*D,a1*D,flare,main,edge,24,30,off=.012,er=.0046,edges='blr',leg=.56,shin=shin,wave=.006,cut=lambda q:0*q)
def mag1(s):
    main=M.cloth('26305c','brocade','8fa3cc',.085,band=.034,shade=.25);pl=M.cloth('26305c','brocade','8fa3cc',.075);sv=M.metal('b9c2d0',.32,.7,None,False);inn=M.cloth('151a2c');gm=M.gem('57b8ff',.7); le=M.leather('2b2430'); y=s.hip;a=s.b.at;top=a['Spine2'][1]+.10
    s.under(inn,inn,inn,le); robe(s,main,sv,inn,None,s.hip*.80,.10)
    s.skirt(y+.03,y-.62,-17*D,17*D,.04,M.cloth('d6d9e2','wave','7f8fb8',.05,band=.03),sv,18,9,off=.016,leg=.5,shin=.2,mid=True)
    s.torso_plate(y+.03,top,-180*D,180*D,.011,pl,sv,22,50,lambda q,k:0*q,.0046,'t',(lambda q:-.05*np.exp(-(q/.12)**2),lambda q:0*q),.5)
    s.torso_plate(y+.17,top+.015,-30*D,30*D,.020,M.cloth('d6d9e2','wave','7f8fb8',.05),sv,14,12,None,.005,'blr',(lambda q:-.02*(1-np.abs(q)),lambda q:-.11*(1-np.abs(q))),.6)
    s.belt(y+.075,.085,.022,M.cloth('b8bfd0','scroll','4f5f94',.045),sv,sv,gm,.034)
    s.neck(M.cloth('d6d9e2'),sv)
    for S in LR:
        tb=s.L[S]['arm']; s.sleeve(S,.05,tb.len-.05,.055,main,sv,.07); s.dome(S,[(6,58,.012,pl),(50,84,.016,pl)],pl,sv,size=1.2,er=.0046); s.bracer(S,le,sv,off=.007,t0=.09,t1=.03)
    s.collar(top-.06,s.hm+.02,24*D,.014,.030,pl,sv); s.strap(s.t,s.mt,'t',s.ty(top-.05),.03,.016,M.metal('b9c2d0',.32,.7,'runes'),sv,56)
def mag2(s):
    main=M.cloth('10231d','brocade','3f8f68',.10,band=.045,shade=.4);pl=M.cloth('122a22','scroll','56b083',.085);bn=M.metal('9c8f73',.52,.9,None,False);dk=M.metal('26332f',.38,.8,'runes',inlay='7dffb0');fe=M.feather('0e1512','2f7a55');gm=M.gem('4dff9a',.9);inn=M.cloth('0c1210');y=s.hip;a=s.b.at;top=a['Spine2'][1]+.10
    s.under(inn,inn,inn,M.leather('17201b',False)); robe(s,main,bn,inn,None,s.hip*.84,.15,34)
    s.skirt(y+.03,y-.70,-20*D,20*D,.05,M.cloth('1a1712','wave','9c8f73',.06,band=.04),bn,18,9,off=.018,leg=.5,shin=.2,mid=True)
    for c in (-58,58,-112,112): s.skirt(y+.05,y-.34,(c-20)*D,(c+20)*D,.085,dk,bn,12,9,off=.026,er=.0046,cut=lambda q:-.09*(1-np.abs(q)))
    s.torso_plate(y+.03,top,-180*D,180*D,.012,pl,bn,22,50,None,.0046,'t',(lambda q:-.05*np.exp(-(q/.12)**2),lambda q:0*q),.5)
    s.torso_plate(y+.15,top-.03,-46*D,46*D,.024,dk,bn,16,20,lambda q,k:.008*(1-q**2),.0055,'tblr',(lambda q:-.03*np.exp(-(q/.3)**2),lambda q:-.08*(1-np.abs(q))),.8)
    p=frontpt(s,top-.14,0,.036); s.stud(p,[0,0,1],s.wt([p[1]]),gm,.021,.8,12)
    s.belt(y+.08,.075,.026,M.leather('1c1a14'),bn,bn,gm,.036)
    s.neck(M.cloth('122a22'),bn)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']; s.sleeve(S,.05,tb.len-.03,.085,main,bn,.10); q=s.dome(S,[(4,50,.02,dk)],dk,bn,size=1.7,er=.0056)
        P,W,d=q[0]; n=P.shape[1]
        for r,(ro,l) in enumerate(((-1,.15),(-3,.12))):
            for j in range(3+r,n-3,2):
                c=P[ro,j];o=unit(d[ro,j]*[1,.25,1]);dn=unit(np.array([0,-1,0])+o*.55); x=unit(np.cross(dn,o)); t=np.linspace(0,1,7)[:,None];q_=np.linspace(-1,1,5)[None]; wd=.021*np.sin(np.pi*np.clip(t*.86+.12,0,1))**.7
                Q=c+dn*(t*l)[...,None]+x*(q_*wd)[...,None]+o*(.010*np.sin(t*np.pi)*(1-q_**2*.6)+.004*(2-r))[...,None]; s.grid(Q,np.stack([(q_+1)*.021*np.ones_like(t),t*l*np.ones_like(q_)],-1),np.repeat(W[ro,j][None],35,0),fe,out=np.broadcast_to(o,Q.shape))
        for j,l in ((10,.07),(15,.10),(20,.07)): s.spike(P[2,j],d[2,j]+[0,.6,0],W[2,j][None],bn,.012,l,bend=[g*-.01,.035,0])
        s.bracer(S,dk,bn,off=.009,t0=.07,t1=.03)
    P,W=s.collar(top-.07,s.hm+.07,34*D,.016,.062,pl,bn,cut=lambda q:.045*np.abs(np.cos(q*np.pi*2.5))-.03)
def mag3(s):
    main=M.cloth('4a0d16','brocade','d9a03c',.11,band=.055,shade=.35);pl=M.cloth('560f19','scroll','e0ac4a',.09);gd=M.metal('dba63f',.27,.7,None,False);dk=M.metal('1c1518',.32,.9,'scroll',True,None,.065,'e8b24c');gm=M.gem('ff4a2a',.9);inn=M.cloth('170b0e');y=s.hip;a=s.b.at;top=a['Spine2'][1]+.10
    s.under(inn,inn,inn,M.leather('1f1112',False)); robe(s,main,gd,inn,None,s.hip*.87,.19,40,.4)
    robe(s,M.cloth('1b1013','brocade','8a2a2a',.08,band=.04),gd,inn,None,s.hip*.52,.13,62,.15)
    s.skirt(y+.03,y-.76,-22*D,22*D,.055,M.cloth('1b1013','scroll','e0ac4a',.085,band=.05),gd,20,10,off=.020,leg=.5,shin=.2,mid=True); s.skirt(y+.05,y-.30,-15*D,15*D,.05,dk,gd,12,9,off=.034,er=.005,cut=lambda q:-.08*(1-np.abs(q)))
    s.torso_plate(y+.03,top,-180*D,180*D,.012,pl,gd,22,50,None,.0046,'t',(lambda q:-.05*np.exp(-(q/.12)**2),lambda q:0*q),.5)
    s.torso_plate(y+.14,top-.02,-70*D,70*D,.024,dk,gd,18,28,lambda q,k:.012*np.exp(-((np.abs(q)-.35)/.25)**2)*(1-k)+.008*np.exp(-(q/.1)**2),.006,'tblr',(lambda q:-.06*np.exp(-(q/.28)**2),lambda q:-.07*(1-np.abs(q))),.85)
    p=frontpt(s,top-.16,0,.044); s.stud(p,[0,0,1],s.wt([p[1]]),gm,.027,.8,14); an=np.linspace(0,2*np.pi,24,endpoint=False); s.trim(p+np.stack([np.cos(an)*.033,np.sin(an)*.033,0*an],1),np.repeat(s.wt([p[1]]),24,0),gd,.0055,closed=True)
    for k in range(6): h=(k*60+30)*D; c=p+np.array([np.cos(h),np.sin(h),0])*.036; s.spike(c,[np.cos(h),np.sin(h),.15],s.wt([p[1]]),gd,.008,.034)
    s.belt(y+.085,.085,.028,dk,gd,gd,gm,.042)
    s.neck(M.cloth('1b1013'),gd)
    for S in LR:
        g=s.L[S]['sg'];tb=s.L[S]['arm']; s.sleeve(S,.05,tb.len-.02,.105,main,gd,.12); q=s.dome(S,[(0,44,.03,dk),(36,68,.045,pl),(60,96,.055,pl)],dk,gd,size=2.1,er=.0062,taper=.1)
        P,W,d=q[0]
        for j,l in ((7,.09),(11,.12),(15,.16),(19,.12),(23,.09)): s.spike(P[-1,j]-d[-1,j]*.004,d[-1,j]*[1,.6,1]+[0,1.1,0],W[-1,j][None],gd,.013,l,bend=[g*.02,.03,0],rows=9,flat=.5)
        c=P[2,15]; s.stud(c,d[2,15],W[2,15][None],gm,.018,.9,12); s.bracer(S,dk,gd,off=.011,t0=.06,t1=.03)
    P,W=s.collar(top-.07,s.hm+.10,40*D,.016,.085,dk,gd,cut=lambda q:.05*np.abs(np.cos(q*np.pi*3.5))-.05*np.abs(q)); W=W.reshape(P.shape[0],P.shape[1],-1)
def spi1(s):
    ja=M.metal('86b8a6',.32,.6,'scroll',True,None,.06,'e6eee8');sv=M.metal('d5dadd',.28,.6,None,False);wh=M.cloth('dfe4e0','wave','8fbfae',.06,band=.024);inn=M.cloth('56766c','brocade','a7cdbf',.05);le=M.leather('d8d3c6');y=s.hip;a=s.b.at;top=a['Spine2'][1]+.03
    s.under(inn,wh and M.cloth('dfe4e0'),M.cloth('3f5a52'),le); breast(s,y+.13,top,.013,ja,sv,ridge=.006,pec=.012,span=84,neck=.035,er=.0042)
    s.torso_plate(y+.045,y+.15,-165*D,165*D,.010,M.lamellar('b9cfc6','4c7f70',.018,.026,.36,.7),sv,7,44,edges='b',er=.0032); s.belt(y+.045,.045,.018,le,sv,sv,M.gem('7fe8c4',.6),.026)
    for c,L in ((-46,.30),(46,.30),(-98,.34),(98,.34)): s.skirt(y+.03,y-L,(c-27)*D,(c+27)*D,.045,wh,sv,13,11,off=.012,cut=lambda q:-.05*(1-np.abs(q)),wave=.003)
    s.skirt(y+.03,y-.46,146*D,214*D,.05,wh,sv,16,14,off=.012,leg=.55,mid=True,wave=.003)
    s.neck(M.cloth('dfe4e0'),sv)
    for S in LR: s.dome(S,[(6,52,.006,ja),(46,80,.008,ja)],ja,sv,size=.9,er=.004); s.bracer(S,ja,sv,off=.008,ridge=.005); s.greave(S,ja,sv,off=.009,ridge=.007,top=.03); s.knee(S,ja,sv,.013,.055)
    s.collar(top-.05,s.hm+.012,50*D,.010,.014,ja,sv)
def spi2(s):
    vi=M.metal('6a5aa8',.30,.7,'scroll',True,None,.06,'e2dcf2');sv=M.metal('cfd0e0',.25,.6,None,False);dk=M.cloth('241f3a','brocade','8c7fcf',.07,band=.03);li=M.cloth('b9b0e0','wave','6a5aa8',.06,band=.024);sc=M.scales('8d84c4','eae6fa',.018,.28);gm=M.gem('b48cff',.9);y=s.hip;a=s.b.at;top=a['Spine2'][1]+.03
    s.under(dk,sc,M.cloth('1c1930'),M.leather('2b2744')); breast(s,y+.14,top,.016,vi,sv,ridge=.010,pec=.015,span=88,neck=.04,er=.0048)
    s.torso_plate(y+.04,y+.16,-168*D,168*D,.012,sc,sv,8,46,edges='b',er=.0036); p=frontpt(s,top-.10,0,.034); s.stud(p,[0,0,1],s.wt([p[1]]),gm,.015,.8,12)
    s.belt(y+.04,.05,.022,M.leather('2b2744'),sv,sv,gm,.03)
    for c,L in ((-42,.36),(42,.36),(-92,.42),(92,.42)): s.skirt(y+.03,y-L,(c-28)*D,(c+28)*D,.065,dk,sv,15,12,off=.013,cut=lambda q:-.07*(1-np.abs(q)),wave=.004,shin=.1); s.skirt(y+.04,y-.17,(c-20)*D,(c+20)*D,.045,vi,sv,8,10,off=.022,cut=lambda q:-.06*(1-np.abs(q)))
    s.skirt(y+.03,y-.62,142*D,218*D,.08,li,sv,20,16,off=.012,leg=.55,shin=.25,mid=True,wave=.004)
    s.neck(M.cloth('241f3a'),sv)
    for S in LR:
        g=s.L[S]['sg']; q=s.dome(S,[(2,48,.012,vi),(42,70,.018,vi),(64,92,.020,sc)],vi,sv,size=1.15,er=.0046); P,W,d=q[0]
        # hilal kanatçık
        for k,(l,j) in enumerate(((.12,15),(.09,11),(.09,19))): s.spike(P[-1,j]-d[-1,j]*.003,d[-1,j]+[0,.9,0],W[-1,j][None],sv,.012,l,bend=[g*-.035,.045,0],rows=10,flat=.35)
        s.bracer(S,vi,sv,off=.010,ridge=.008,flare=.010,cut=(lambda q:-.03*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.greave(S,vi,sv,off=.011,ridge=.011,top=.02); s.sabaton(S,vi,sv,.007,5,80,.0026); s.knee(S,vi,sv,.015,.06,(sv,.010,.034)); s.cuisse(S,sc,sv,off=.009,span=80)
    s.collar(top-.05,s.hm+.022,46*D,.012,.022,vi,sv,cut=lambda q:.012*np.abs(q)**2)
def spi3(s):
    wh=M.metal('ece6d8',.30,.5,'scroll',True,'b08a3e',.065,'d9a53c');gd=M.metal('dfae48',.24,.6,None,False);cl=M.cloth('f0ead9','brocade','d9a53c',.09,band=.036);rd=M.cloth('8a1f2c','scroll','e6b552',.07,band=.034);sc=M.scales('e8ddc4','d9a53c',.018,.26);fe=M.feather('e2b04e','fbf4e2',met=.35);gm=M.gem('ff5a4a',.8);y=s.hip;a=s.b.at;top=a['Spine2'][1]+.03
    s.under(sc,sc,M.cloth('d8cfbb'),M.leather('cdbf9f')); breast(s,y+.14,top,.019,wh,gd,ridge=.012,pec=.018,span=90,neck=.045,er=.0056)
    p=frontpt(s,top-.10,0,.042); s.stud(p,[0,0,1],s.wt([p[1]]),gm,.019,.8,14)
    for g in (-1,1):
        for k,l in enumerate((.085,.07,.055)): s.spike(p+np.array([g*.018,-.004*k,0]),[g,.75-.45*k,.35],s.wt([p[1]]),gd,.009,l,bend=[g*.004,.02,-.012],flat=.4,rows=8)
    for k in range(3): s.torso_plate(y+.04+.034*k,y+.09+.036*k,-170*D,170*D,.013+.002*(2-k),wh if k%2 else sc,gd,5,46,edges='b',er=.0040)
    s.belt(y+.04,.055,.025,rd,gd,gd,gm,.034)
    for c,L in ((-40,.42),(40,.42),(-92,.50),(92,.50)): s.skirt(y+.03,y-L,(c-29)*D,(c+29)*D,.085,cl,gd,17,13,off=.014,cut=lambda q:-.08*(1-np.abs(q)),wave=.004,shin=.15,er=.0046); s.skirt(y+.045,y-.20,(c-21)*D,(c+21)*D,.06,wh,gd,9,11,off=.025,cut=lambda q:-.075*(1-np.abs(q)),er=.0046)
    s.skirt(y+.03,y-.74,138*D,222*D,.11,rd,gd,24,18,off=.013,leg=.55,shin=.3,mid=True,wave=.005,er=.0046); s.skirt(y+.03,y-.48,-13*D,13*D,.05,rd,gd,16,8,off=.022,leg=.5,mid=True)
    s.neck(M.cloth('f0ead9'),gd)
    for S in LR:
        g=s.L[S]['sg']; q=s.dome(S,[(0,46,.016,wh),(40,68,.024,sc),(62,92,.028,sc)],wh,gd,size=1.35,er=.0054); P,W,d=q[0]
        for k in range(7): # kanat biçimli omuzluk
            j=9+k*2;c=P[-2,j]-d[-2,j]*.002;l=.17-.012*abs(k-3)**1.6; up=unit(np.array([g*(.75),.95,0])+d[-2,j]*.45); x=np.array([0,0,1.]);x=unit(x-up*(x@up)); o=np.cross(up,x); t=np.linspace(0,1,8)[:,None];q_=np.linspace(-1,1,5)[None]; wd=.017*np.sin(np.pi*np.clip(t*.84+.14,0,1))**.7
            Q=c+up*(t*l)[...,None]+x*(q_*wd)[...,None]+np.array([g*.05,-.02,0])*(t**2)[...,None]*np.ones((1,5,1))+x*((k-3)*.010*t)[...,None]; s.grid(Q,np.stack([(q_+1)*.017*np.ones_like(t),t*l*np.ones_like(q_)],-1),np.repeat(W[-2,j][None],40,0),fe,out=np.broadcast_to(o,Q.shape))
        s.stud(P[1,15],d[1,15],W[1,15][None],gm,.014,.9,12); s.bracer(S,wh,gd,off=.012,ridge=.010,flare=.016,cut=(lambda q:-.04*np.exp(-((q-.5)/.2)**2),lambda q:0*q)); s.greave(S,wh,gd,off=.013,ridge=.014,top=.01); s.sabaton(S,wh,gd,.008,5,80,.0028); s.knee(S,wh,gd,.017,.065,(gd,.012,.045)); s.cuisse(S,sc,gd,off=.010,span=85)
    s.collar(top-.05,s.hm+.035,42*D,.014,.034,wh,gd,cut=lambda q:.02*np.abs(q)**2)
DEF=dict(war=('warrior',1.365),mag=('mage',1.61),spi=('spirit',1.39))
if __name__=='__main__':
    for c,(f,hm) in DEF.items():
        body=None
        for t in (1,2,3):
            k=c+str(t)
            if ONLY and k not in ONLY: continue
            body=body or Body(f'{SRC}/b_{f}.json',c); s=Suit(c,body,hm); globals()[k](s); size=2048; maps=B.bake(s.parts,size,t); print(k,write(f'{O}/{c}_armor_t{t}.glb',s.parts,maps,f'KDArmor_{c}_{t}',f'{SRC}/{c}_armor_lv01.glb'),flush=True)
