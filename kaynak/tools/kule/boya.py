"""Yüzey boyaları: kömürleşmiş deri, boynuz, obsidyen, demir, zar. Yükseklik aynı işlevlerden çıkar."""
from yont import *
KORR=[(0,hx('000000')),(.25,hx('4a0800')),(.55,hx('e03a04')),(.8,hx('ff9a28')),(1,hx('ffe9b0'))]
def rampa(t,R):
    t=np.clip(t,0,1);x=[a for a,_ in R];return np.stack([np.interp(t,x,[c[i] for _,c in R]) for i in range(3)],-1).astype('f4')
def boya(ten=('1b1512','3a2a22'),acik='6a5040',hucre=((.075,.0075,.006),(.026,.0022,.003)),isi=None,kor=KORR,kirik=.5,boynuz=('17100c','6b5238'),uc='0b0807',tas=('0c0b0e','2c2a33'),demir=('1d1b1a','4a4541'),pas='4a2413',zar=('2a0c0a','6a1f14'),goz='ffb040',dis=('c9b48c','7a5c3a'),kum=('3a1512','651f18'),ten_ro=(.52,.80),kan=.0,seed=1,cizik=.0,ek=None,isi2=None,kir='0a0706',parlak=1.,puruz=1.,et=0.,damar='5a2024'):
    def f(C):
        P,N,m,ao,kn=C['P'],C['N'],C['m'],C['ao'],C['kn'];n=len(P);gv=C['F'][np.isin(C['F'][:,0],np.unique(C['F']))];T=[serp(C['V'],gv,h[0],seed+i) for i,h in enumerate(hucre)]
        is_=lambda k:m==k
        H0=(isi(P) if isi else np.zeros(n))*1.;H0=np.clip(H0,0,1);deri=is_(0)|is_(8)
        mm={k:is_(k) for k in range(12)}
        gen=lambda q:np.clip(.10+2.3*(n3(q,5.,seed+5,3)-.30),.12,1.5)
        bk=.62
        def yuk(Q):
            o=np.zeros(len(Q),'f4');a=mm[0]
            if a.any():
                q=Q[a];w=gen(q);h=np.zeros(len(q));ec=1-et*(1-np.clip(H0[a]*1.6,0,1))*.90
                for i,(b,d,g) in enumerate(hucre):e,_=voronoi(q,0,T[i],seed+i*7,bk);h+=ec*(-d*np.exp(-(e/(g*w*(1+.35*H0[a]*(i==0))))**2)+d*.45*(1-np.exp(-e/(b*.16))))
                if et:vn=np.abs(n3(q+.02*n3(q,9.,seed+81,2)[:,None],5.5,seed+80,3)-.5);h+=et*(.0030*np.exp(-(vn/.016)**2)*ss(.42,.60,n3(q,3.,seed+82,2))-.0042*(1-np.abs(n3(q*A(.6,1.7,.6),15.,seed+83,3)*2-1))**7+.004*(n3(q,18.,seed+84,2)-.5))
                rg=1-np.abs(n3(q,26.,seed+8,3)*2-1);h+=-.0028*rg**5*puruz+.0024*(n3(q,55.,seed+9,2)-.5)*puruz+.0013*(n3(q,190.,seed+10,2)-.5)*puruz;o[a]=h
            a=mm[1]|mm[8]
            if a.any():q=Q[a];o[a]=.0030*(n3(q*A(1,.22,1),75.,seed+11,3)-.5)+.0022*(n3(q,30.,seed+12,2)-.5)-.0016*ss(.60,.70,n3(q*A(1,.16,1),60.,seed+13,2))
            a=mm[2]
            if a.any():q=Q[a];o[a]=.010*(n3(q,11.,seed+14,2)-.5)+.0025*np.abs(n3(q,34.,seed+15,2)*2-1)+.0008*n3(q,160.,seed+16,1)
            a=mm[3]|mm[9]
            if a.any():q=Q[a];o[a]=.0060*(n3(q,24.,seed+17,2)-.5)-.0030*ss(.56,.66,n3(q,38.,seed+18,3))+.0009*n3(q,210.,seed+19,1)-.0014*ss(.030,.0,np.abs(n3(q*A(1,.12,1),16.,seed+20,1)-.5))
            a=mm[4]
            if a.any():o[a]=.0012*n3(Q[a]*A(1,.2,1),120.,seed+21,2)
            a=mm[7]
            if a.any():
                q=Q[a];e,_=voronoi(q,0,Tz,seed+31,.5);o[a]=.0022*np.exp(-(e/.0040)**2)*ss(.35,.65,n3(q,6.,seed+32,2))+.0020*(n3(q,60.,seed+22,3)-.5)+.0009*(n3(q,200.,seed+23,1)-.5)
            a=mm[10]
            if a.any():q=Q[a];o[a]=.0020*(n3(q*A(1,.25,1),90.,seed+24,2)-.5)+.0011*(n3(q*A(1,.06,1),420.,seed+26,1)-.5)+.0011*(n3(q*A(.06,1,.06),420.,seed+27,1)-.5)+.006*(n3(q*A(1,.35,1),16.,seed+25,3)-.5)
            return o.astype('f4')
        Tz=serp(C['V'],gv,.090,seed+50) if mm[7].any() else None
        col=np.zeros((n,3),'f4');ro=np.full(n,.7,'f4');me=np.zeros(n,'f4');em=np.zeros((n,3),'f4');n1,n2,n4=n3(P,3.2,seed+40,3),n3(P,13.,seed+41,3),n3(P,70.,seed+42,2)
        a=mm[0]
        if a.any():
            q=P[a];c=mix(hx(ten[0])[None],hx(ten[1]),ss(.30,.72,n1[a]*.6+n2[a]*.4));c=mix(c,hx(acik)[None],np.clip(ss(.03,.30,kn[a])*.65+ss(.62,.8,n2[a])*.18,0,.85));c=mix(c,hx(kir)[None],ss(.0,-.35,kn[a])*.65);w=gen(q);cr=np.zeros(a.sum())
            for i,(b,d,g) in enumerate(hucre):
                e,ic=voronoi(q,0,T[i],seed+i*7,bk);k=np.exp(-(e/(g*w*(1+.35*H0[a]*(i==0))))**2)
                if i==0:cr=k;c=c*(1-.18*(1-et)+.36*(1-et)*np.random.default_rng(seed).random(ic.max()+1)[ic])[:,None];ke=e
                c=mix(c,hx(kir)[None],k*(.85 if i==0 else .5)*(1-et*(1-np.clip(H0[a]*1.6,0,1))*.9))
            if et:vn=np.abs(n3(q+.02*n3(q,9.,seed+81,2)[:,None],5.5,seed+80,3)-.5);c=mix(c,hx(damar)[None],et*.6*np.exp(-(vn/.022)**2)*ss(.42,.60,n3(q,3.,seed+82,2)));c=mix(c,c*A(1.18,.72,.68),et*ss(.50,.72,n3(q,4.6,seed+85,3)));c=mix(c,c*A(.92,.98,.72),et*.7*ss(.55,.75,n3(q,3.4,seed+86,3)));c=mix(c,hx(kir)[None],et*.55*(1-np.abs(n3(q*A(.6,1.7,.6),15.,seed+83,3)*2-1))**7)
            h=H0[a]*ss(.28,.62,n3(q,5.5,seed+60,2)+.35*H0[a]);g=np.clip(cr**1.25*h*1.15*np.clip(w*1.1,0,1),0,1);hal=np.exp(-ke/(hucre[0][2]*2.6))*h;em[a]=rampa(g*.80+.16*hal*(cr<.5),kor)*np.clip(g*1.5+hal*.35,0,1)[:,None];c=mix(c,hx('7a2208')[None],hal*.35);c=c*(.88+.26*n4[a])[:,None];col[a]=c;ro[a]=ten_ro[0]+(ten_ro[1]-ten_ro[0])*n2[a]+.10*cr-.10*ss(.05,.3,kn[a])
            if kan:bl=ss(.56,.66,n3(q,4.2,seed+70,3))*kan;col[a]=mix(col[a],hx('3a0604')[None],bl*.8);ro[a]=ro[a]*(1-.55*bl)
        for k in(1,8):
            a=mm[k]
            if a.any():q=P[a];st=n3(q*A(1,.18,1),85.,seed+11,3);c=mix(hx(boynuz[0])[None],hx(boynuz[1]),ss(.25,.75,st*.6+n1[a]*.5-.05));c=mix(c,hx(kir)[None],ss(.02,-.3,kn[a])*.7);c=mix(c,hx(acik)[None],ss(.06,.4,kn[a])*.35);col[a]=c if k==1 else c*.55;ro[a]=.34+.30*st
        a=mm[2]
        if a.any():
            q=P[a];c=mix(hx(tas[0])[None],hx(tas[1]),ss(.35,.75,n1[a]*.5+n2[a]*.5)+ss(.08,.45,kn[a])*.9);col[a]=c*(.85+.3*n4[a])[:,None];ro[a]=.30+.38*n2[a];cz=1-np.abs(n3(q,6.5,seed+61,2)*2-1);g=ss(.968,.998,cz)*ss(.45,.62,n3(q,4.,seed+65,2))*.72*(np.clip(isi2(q),0,1) if isi2 else H0[a]);em[a]=rampa(g,kor)*np.clip(g*1.4,0,1)[:,None]
        a=mm[3]
        if a.any():q=P[a];ps=ss(.48,.66,n3(q,9.,seed+43,4)+.25*ss(0,-.3,kn[a]));c=mix(hx(demir[0])[None],hx(demir[1]),.35*n2[a]+ss(.04,.35,kn[a]));col[a]=mix(c,hx(pas)[None]*(.6+.8*n4[a])[:,None],ps*.85);me[a]=.92*(1-ps*.85);ro[a]=.34+.22*n2[a]+.35*ps-.10*ss(.05,.3,kn[a])
        a=mm[4]
        if a.any():q=P[a];col[a]=mix(hx(dis[0])[None],hx(dis[1]),ss(.2,.7,n2[a]*.5+(1-ao[a])*1.1));ro[a]=.28
        a=mm[5]
        if a.any():col[a]=hx('100500');em[a]=hx(goz)[None]*(.75+.5*n2[a])[:,None];ro[a]=.2
        a=mm[6]
        if a.any():col[a]=mix(hx('2a0806')[None],hx('5a140c'),n2[a]);ro[a]=.28;gg=H0[a]*ss(.4,.7,n2[a]);em[a]=rampa(gg*.7,kor)*gg[:,None]
        a=mm[7]
        if a.any():q=P[a];e,_=voronoi(q,0,Tz,seed+31,.5);v=np.exp(-(e/.006)**2);c=mix(hx(zar[0])[None],hx(zar[1]),ss(.3,.75,n1[a]*.7+n2[a]*.3));v=v*ss(.35,.65,n3(q,6.,seed+32,2));c=mix(c,hx(zar[0])[None]*.35,v*.55);col[a]=c*(.8+.4*n4[a])[:,None];ro[a]=.46+.3*n2[a];g=H0[a]*ss(.5,.95,v)*ss(.42,.62,n3(q,5.,seed+62,2));em[a]=rampa(g*.75,kor)*g[:,None]
        a=mm[9]
        if a.any():q=P[a];g=.16+.80*ss(.40,.74,n3(q,11.,seed+63,4)*.7+.3*(1-np.abs(n3(q,7.,seed+64,3)*2-1))-.10);col[a]=hx('1a0804');em[a]=rampa(g,kor);ro[a]=.6
        a=mm[10]
        if a.any():q=P[a];c=mix(hx(kum[0])[None],hx(kum[1]),ss(.3,.7,n1[a]));c=c*(.72+.28*n3(q*A(1,.06,1),420.,seed+26,1)+.28*n3(q*A(.06,1,.06),420.,seed+27,1))[:,None];c=mix(c,hx(kir)[None],ss(.02,-.3,kn[a])*.6);col[a]=mix(c,hx(kir)[None],ss(.48,.74,n3(q,7.,seed+28,4))*.75);ro[a]=.92
        if ek:col,ro,me,em=ek(C,col,ro,me,em)
        return np.clip(col*parlak,0,1),np.clip(ro,.08,1),me,em,yuk
    return f
