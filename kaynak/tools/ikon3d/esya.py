# Sv. 40+ kask, kalkan, ayakkabı, bilezik, kolye: 4 Kurt Dişi · 5 Kara Örümcek · 6 Sultan · 7 Buzul · 8 Kan Şövalyesi · 9 Güneş
from lib import *
from scipy.interpolate import PchipInterpolator as PC
def tema(t):
    """ana yüzey, ikinci yüzey, kenar metali, taş rengi"""
    if t==4:return DERI('#54301a'),CELIK(desen=cekic(7,.5)),CELIK(),'#8fc8e8'
    if t==5:return mat('kitin','#1c1628',.55,**dict(pur=.24,purn=.10,coat=1,coatr=.05,bump=.12,bolcek=9,asin=.8,asinc='#7a58c0',kir=.6,leke=('#2a2140','#100c18',4))),mat('kitin2','#3a2458',.6,pur=.3,coat=.9,coatr=.08,bump=.25,bolcek=12,kir=.7,asin=.7,asinc='#a884ea'),mat('mor','#7a54bc',1,pur=.26,purn=.1,kir=.8,kirr='#0c0418',asin=.9,asinc='#d0b4ff',bump=.06),'#9a3cf0'
    if t==6:return ALTIN(pur=.27),mat('mine','#04564c',.35,pur=.18,coat=1,coatr=.04,bump=.05,kir=.75,kirr='#011410',leke=('#066a5c','#023830',5)),ALTIN(),'#28c8b8'
    if t==7:return mat('mavi','#33536e',1,pur=.30,purn=.12,kir=.85,kirr='#040a12',asin=.9,asinc='#d8f0ff',bump=.08,leke=('#42667f','#1a3046',4)),GUMUS(desen=cekic(8,.35)),GUMUS(),'#7fd8ff'
    if t==8:return mat('kizil','#a01216',.75,pur=.26,purn=.10,coat=.8,coatr=.06,kir=.85,kirr='#080101',asin=.8,asinc='#e8705a',bump=.08,leke=('#b4181a','#6a0a0e',5)),DEMIR(renk='#4a4a52',leke=('#565660','#2c2c32',5)),DEMIR(renk='#3e3e46',leke=('#4a4a54','#26262c',5)),'#ff2a22'
    return ALTIN(pur=.22),mat('kara','#141216',.7,pur=.32,kir=.7,asin=.7,asinc='#8a7a58',desen=pul(20,.6)),ALTIN(),'#ff9a1e'
def tuy(L,w,m,sap=None):# ince kuş teleği biçimli metal tüy, +Z yönünde
    P=[(0,0),(w*.55,L*.16),(w*.95,L*.42),(w*.92,L*.68),(w*.50,L*.90),(0,L),(-w*.35,L*.86),(-w*.62,L*.62),(-w*.60,L*.36),(-w*.32,L*.12)];o=levha([(p.x,p.y) for p in bez([(x,z,0) for x,z in P+[P[0]]],40)][:-1],w*.34,m,w*.15,2);q=[o]
    q.append(tup([(0,-w*.18,L*.04),(0,-w*.21,L*.5),(0,-w*.10,L*.94)],[w*.13,w*.10,w*.03],sap or m,8))
    for i in range(7):
        z=L*(.18+.10*i);q+=[tup([(0,-w*.17,z),(w*.62,-w*.15,z+L*.14)],w*.035,sap or m,5),tup([(0,-w*.17,z),(-w*.40,-w*.15,z+L*.12)],w*.035,sap or m,5)]
    return q
def tasi(q,M):
    bpy.context.view_layer.update()
    for o in (q if isinstance(q,list) else [q]):o.matrix_world=M@o.matrix_world
def orumcek(p,s,g,b,c,M=None):# mücevher örümcek, önü -Y
    q=[]
    def B(o):q.append(o);return o
    B(kure((0,-.10,-.20),.21,g,(.9,.8,1.15)));B(kure((0,-.12,.13),.14,g,(1,.85,1)));B(kure((0,-.12,.30),.085,g,(1,.8,.9)))
    n=len(S_().objects);tasla(c,.12,.13,8,p=(0,-.25,-.20),rot=(pi/2,0,0));q+=list(S_().objects)[n:]
    for x in(-.035,.035):B(kure((x,-.19,.33),.022,KOR(c,2.5),alt=2))
    for s1 in(-1,1):
        B(tup(bez([(s1*.03,-.15,.36),(s1*.07,-.18,.45),(s1*.02,-.20,.50)],8),lambda t:.024*(1-t)+.003,b,8))
        for i,(a,h,e) in enumerate(((.95,.42,.72),(.42,.30,.40),(-.22,.24,-.34),(-.72,.36,-.95))):
            x=.62-.04*i;B(tup(bez([(s1*.08,-.11,.12-.05*i),(s1*.32,-.24,.12+a*.42),(s1*(x),-.16,.06+a*.62),(s1*(x+.10),.02,.02+e*.98)],20),lambda t:.034*(1-.72*t)+.003,b,10));B(kure((s1*.32,-.24,.12+a*.42),.036,b,alt=2))
    tasi(q,Matrix.Translation(p)@(M or Matrix())@Matrix.Scale(s,4));return q
S_=lambda:bpy.context.scene
def gunes(p,R,m,c,n=16,rot=(0,0,0)):
    q=[levha(yildiz(n,R,R*.60),R*.12,m,R*.05,1)];o=levha(yildiz(n,R*.84,R*.52,pi/2+pi/n),R*.10,m,R*.04,1);o.location.y=-R*.07;q+=[o,levha(daire(R*.50,40),R*.24,m,R*.08),tup([(x,-R*.12,z) for x,z in daire(R*.42,40)],R*.05,m,8,kapali=True)];k=len(S_().objects);tasla(c,R*.33,R*.34,10,p=(0,-R*.14,0),rot=(pi/2,0,0),m=.35);q+=list(S_().objects)[k:]
    from mathutils import Euler;tasi(q,Matrix.Translation(p)@Euler(rot).to_matrix().to_4x4());return q
# ---------------- KASK ----------------
def kask(t):
    A,B,K,c=tema(t)
    # r(z): miğfer kesiti. İnsan başı oranı: gövde aşağı doğru hafif açılır, ense kısmı uzar.
    PR={4:[(-.86,.62),(-.5,.645),(0,.70),(.35,.62),(.62,.42),(.78,.17),(.82,.0)],5:[(-.92,.44),(-.5,.585),(0,.70),(.36,.64),(.66,.44),(.86,.18),(.92,0)],6:[(-.30,.68),(0,.70),(.30,.655),(.62,.44),(.88,.20),(1.10,.07),(1.30,0)],7:[(-.94,.48),(-.5,.60),(0,.69),(.36,.62),(.64,.42),(.80,.17),(.85,0)],8:[(-.96,.52),(-.5,.62),(0,.69),(.34,.64),(.60,.45),(.76,.19),(.82,0)],9:[(-.94,.46),(-.5,.595),(0,.70),(.36,.63),(.66,.43),(.84,.17),(.90,0)]}[t]
    f=PC([z for z,_ in PR],[r for _,r in PR]);z0,z1=PR[0][0],PR[-1][0];dr=1.14
    yu=lambda a,z,e=0:V(((float(f(z))+e)*sin(a),-(float(f(z))+e)*dr*cos(a),z))
    on=lambda x,z,e=0:yu(math.asin(max(-1,min(1,x/max(.05,float(f(z)))))),z,e)
    n=128;H=72;vs=[];fs=[]
    for i in range(H+1):
        z=z0+(z1-z0)*(1-(1-i/H)**1.35)
        for j in range(n):
            p=yu(j/n*2*pi,z)
            if t==6:p.x*=1+.028*cos(j/n*2*pi*20)*(z>.16)*min(1,(z-.16)*6);p.y*=1+.028*cos(j/n*2*pi*20)*(z>.16)*min(1,(z-.16)*6)
            if i==0 and t!=6:p.z-=.14*max(0,-cos(j/n*2*pi))**2
            vs.append(p)
    for i in range(H):
        for j in range(n):fs.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    ana=A if t in(5,6,7,8) else (B if t==4 else A);o=ag(vs,fs,ana);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();degis(o,'SOLIDIFY',thickness=.05,offset=-1)
    # yüz açıklığı
    AC={4:[(-.40,.06),(-.12,.13),(0,.10),(.12,.13),(.40,.06),(.38,-.20),(.30,-.55),(.24,-1.3),(-.24,-1.3),(-.30,-.55),(-.38,-.20)],
        5:[(-.44,.12),(-.20,.02),(-.07,-.10),(.07,-.10),(.20,.02),(.44,.12),(.42,-.10),(.16,-.24),(.10,-.50),(.13,-1.4),(-.13,-1.4),(-.10,-.50),(-.16,-.24),(-.42,-.10)],
        7:[(-.42,.08),(-.10,.03),(0,-.08),(.10,.03),(.42,.08),(.40,-.13),(.15,-.22),(.11,-.50),(.16,-1.4),(-.16,-1.4),(-.11,-.50),(-.15,-.22),(-.40,-.13)],
        9:[(-.41,.09),(-.12,.05),(0,-.02),(.12,.05),(.41,.09),(.40,-.14),(.17,-.24),(.12,-.52),(.18,-1.4),(-.18,-1.4),(-.12,-.52),(-.17,-.24),(-.40,-.14)]}
    kes=[AC[t]] if t in AC else [[(s*.07,.02),(s*.44,.09),(s*.45,-.02),(s*.09,-.09)] for s in(-1,1)] if t==8 else []
    if t==8:kes+=[[(s*(.12+.09*i)-.022,-.30-.03*i),(s*(.12+.09*i)+.022,-.30-.03*i),(s*(.12+.09*i)+.022,-.66+.03*i),(s*(.12+.09*i)-.022,-.66+.03*i)] for s in(-1,1) for i in range(3)]
    for L in kes:
        k=levha(L,1.4,K,.001,0);k.location.y=-.95;k.modifiers.clear();bm=bmesh.new();bm.from_mesh(k.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0015);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(k.data);bm.free();k.hide_render=True;k['kadraj']=0;b=o.modifiers.new('b','BOOLEAN');b.operation='DIFFERENCE';b.solver='EXACT';b.object=k
        if len(L)>4:
            P=[]
            for a,b1 in zip(L,L[1:]+L[:1]):
                for q in range(8):
                    x=a[0]+(b1[0]-a[0])*q/8;z=a[1]+(b1[1]-a[1])*q/8
                    if z>z0+.02:P.append(on(x,z,.008))
                    elif P and P[-1] is not None:P.append(None)
            i=P.index(None);P=[p for p in P[i:]+P[:i] if p is not None];tup(P,.036,K,12)
        else:tup([on(x,z,.008) for x,z in [(L[i][0]+(L[(i+1)%4][0]-L[i][0])*q/6,L[i][1]+(L[(i+1)%4][1]-L[i][1])*q/6) for i in range(4) for q in range(6)]],.022 if abs(L[0][0]-L[1][0])>.1 else .012,K,8,kapali=True)
    # içerisi karanlık
    ic=kure((0,.06,-.12),.60,mat('ic','#050404',0,pur=1),(.98,1.08,1.25),4)
    def cember(z,w,m,e=.02,a0=0,a1=2*pi):
        N=72;v=[]
        for q in range(N+1):
            a=a0+(a1-a0)*q/N
            for h,ee in((-w/2,0),(-w/2,e),(w/2,e),(w/2,0)):v.append(yu(a,z+h,ee))
        fc=[(4*q+j,4*q+(j+1)%4,4*q+4+(j+1)%4,4*q+4+j) for q in range(N) for j in range(4)];pah(ag(v,fc,m),.010,2,40)
    def kenar():# alt çember
        N=96;tup([yu(q/N*2*pi,z0,.0)+V((0,0,-.14*max(0,-cos(q/N*2*pi))**2)) for q in range(N) if t not in AC or abs(math.remainder(q/N*2*pi,2*pi))>.32],.038,K,10,kapali=t not in AC)
    if t!=6:kenar()
    sirt=lambda w,z,e,m:tup([yu(0,q,e) for q in [z+(z1-z)*(1-(1-k/24)**2) for k in range(25)]]+[yu(pi,q,e) for q in [z1-(z1+.5)*(k/24)**2 for k in range(1,25)]],w,m,12)
    if t==4:
        cember(.20,.15,A,.03);cember(.29,.03,K,.045);cember(.11,.03,K,.045);sirt(.05,.25,.01,K)
        for a in(pi/2,-pi/2):tup([yu(a,.24+(z1-.24)*(1-(1-k/20)**2),.008) for k in range(21)],.040,K,10)
        for q in range(16):kure(tuple(yu(q/16*2*pi,.20,.045)),.026,K,alt=2)
        nz=levha([(-.05,.24),(.05,.24),(.065,-.10),(.085,-.24),(0,-.33),(-.085,-.24),(-.065,-.10)],.05,K,.018);nz.location.y=-.83
        bo=FILDISI('#d8c49a',damar=('#5a3c1c',2.4,(5,5,1.2)),damarb=.4)
        for s in(-1,1):
            tup(bez([(s*.62,-.05,.34),(s*.92,-.10,.38),(s*1.14,-.16,.62),(s*1.12,-.22,.98),(s*.96,-.26,1.18)],36),lambda t:.15*(1-t)**.75+.004,bo,22);tup(bez([(s*.60,-.05,.335),(s*.76,-.07,.345)],4),[.165,.165,.16,.155,.15],K,24)
        ku=kure((0,.05,-.90),.70,mat('p','#5a4632',0,pur=.9),(1,1.12,.20),5);bm=bmesh.new();bm.from_mesh(ku.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y<-.80 and abs(v.co.x)<.30],context='VERTS');bm.to_mesh(ku.data);bm.free();kil(ku,1500,.10,'#4a3a2c','#a89478',.0060,yon=(0,-.01,-.02),cocuk=14,yc=.05)
        for i in range(7):
            x=-.42+.14*i;p=on(x,.10,.06);tup(bez([p,p+V((0,-.02,-.09)),p+V((x*.05,.015,-.17))],8),lambda t:.030*(1-t)+.003,FILDISI(),10)
    if t==5:
        sirt(.045,.36,.012,B)
        for s in(-1,1):
            for i in range(4):# örümcek bacakları miğferi sarar
                a0=.30+.18*i;P=[yu(s*a0*.7,.42+.02*i,.03),yu(s*(a0+.35),.50-.06*i,.20),yu(s*(a0+.80),.34-.16*i,.27),yu(s*(a0+1.05),-.02-.20*i,.10)];tup(bez(P,26),lambda t:.052*(1-.75*t)+.004,B,12);kure(tuple(P[1]),.056,K,alt=2)
        orumcek(yu(0,.42,.03),.62,A,K,c,Matrix.Rotation(-.42,4,'X'));cember(-.30,.05,K,.02,.62,2*pi-.62);cember(-.62,.05,K,.02,.42,2*pi-.42)
        for s in(-1,1):tup(bez([(s*.16,-.70,-.60),(s*.20,-.86,-.78),(s*.12,-.92,-1.02)],14),lambda t:.055*(1-t)+.004,K,12)
    if t==6:
        cember(.02,.30,B,.03);cember(.18,.05,K,.05);cember(-.14,.05,K,.05)
        for q in range(24):kure(tuple(yu(q/24*2*pi,.18,.06)),.024,K,alt=2)
        for q in range(12):# çini lale
            a=q/12*2*pi;p=yu(a,.02,.042)
            for s in(-1,1):tup([yu(a+x*1.2,.02+z,.040) for x,z in spiral((s*.075,-.01),.065,1.2,s,-pi/2)],.010,K,6)
        L=len(S_().objects);tasla(c,.11,.12,8,p=(0,-.88,.03),rot=(pi/2,0,0),m=.3);tup([(x,-.87,.03+z) for x,z in daire(.125,28)],.026,K,8,kapali=True)
        kure((0,0,1.30),.07,K,alt=3);tup([(0,0,1.32),(0,0,1.58)],lambda t:.035*(1-t)+.003,K,12)
        nz=levha([(-.035,.30),(.035,.30),(.045,-.30),(.13,-.40),(.09,-.52),(0,-.60),(-.09,-.52),(-.13,-.40),(-.045,-.30)],.045,K,.016);nz.location.y=-.865
        zr=mat('zr','#b08838',1,pur=.34,desen=halka(16,1.0),kir=.7,kirr='#1a0c02')# zincir peçe
        N=90;v=[];Z=16
        for i in range(Z+1):
            z=-.18-.74*i/Z
            for q in range(N+1):a=.62+(2*pi-1.24)*q/N;r=.69+.05*i/Z+.018*sin(a*14)*i/Z;v.append((r*sin(a),-r*dr*cos(a)+.03*i/Z,z-.12*max(0,-cos(a))*(i/Z)))
        degis(ag(v,[(i*(N+1)+q,i*(N+1)+q+1,(i+1)*(N+1)+q+1,(i+1)*(N+1)+q) for i in range(Z) for q in range(N)],zr),'SOLIDIFY',thickness=.03)
        for q in range(0,N+1,3):kure(v[Z*(N+1)+q],.026,K,alt=2)
        for s in(-1,1):# yanaklık
            y=levha([(s*x,z) for x,z in [(-.16,.10),(.16,.12),(.17,-.20),(.06,-.50),(-.10,-.44),(-.18,-.16)]],.05,B,.018);yer(y,(s*.585,-.46,-.22),(0,0,s*.86));y=levha([(s*x*.62,z*.62-.05) for x,z in [(-.16,.10),(.16,.12),(.17,-.20),(.06,-.50),(-.10,-.44),(-.18,-.16)]],.05,K,.018);yer(y,(s*.600,-.485,-.22),(0,0,s*.86))
        for i,(dx,h) in enumerate(((0,.62),(-.12,.50),(.12,.50))):
            q=tuy(h,.09,mat('ty','#0a7a6a',.2,pur=.3,coat=.8,kir=.6),K);tasi(q,Matrix.Translation((dx*.5,-.80,.24))@Matrix.Rotation(dx*2.2,4,'Y')@Matrix.Rotation(.22,4,'X'))
    if t==7:
        sirt(.050,.22,.012,K);cember(.24,.10,K,.03);b=BUZ('#c0e8ff')
        for i in range(13):
            a=-1.9+3.8*i/12;h=.62-.30*abs(i-6)/6-(.14 if i%2 else 0);p=yu(a,.24,.02);kristal(h,.085 if i%2==0 else .06,b,p,(p.x*.42,p.y*.42,1),i,6,.45)
        L=len(S_().objects);tasla(c,.12,.15,4,p=(0,-.86,.25),rot=(pi/2,0,0),m=.35)
        for s in(-1,1):
            for i in range(3):kristal(.50-.09*i,.075,b,yu(s*1.35,.02-.17*i,.0),(s*1,.25,.55-.25*i),20+i)
            for z in(-.36,-.60):tup([yu(s*(.36+q*.05),z+.10*sin(q*.42),.012) for q in range(17)],lambda t:.022*sin(pi*t)+.004,K,8)
    if t==8:
        bo=mat('kb','#0e0c0d',.2,pur=.26,coat=.6,damar=('#3a2a26',2.6,(5,5,1.2)),damarb=.5,asin=.5)
        for s in(-1,1):
            tup(bez([(s*.58,-.02,.34),(s*.96,-.06,.34),(s*1.22,-.12,.62),(s*1.16,-.18,1.04),(s*.92,-.22,1.32)],40),lambda t:.16*(1-t)**.75+.004,bo,22);tup(bez([(s*.56,-.02,.34),(s*.78,-.04,.335)],4),[.18,.18,.175,.17,.16],K,24)
        sirt(.055,-.02,.016,K);cember(.17,.09,K,.03);tup([yu(0,-.12-.8*k/12,.016) for k in range(13)],.040,K,10)
        for q in range(14):kure(tuple(yu(q/14*2*pi+.22,.17,.04)),.026,K,alt=2)
        for i in range(5):p=yu(0,.36+.10*i,.0);
        for i in range(5):a=-.0;z=[.42,.60,.74,.81][min(i,3)];
        for k,(yy,zz) in enumerate(((-.62,.46),(-.40,.68),(-.12,.82),(.18,.80),(.44,.64))):tup([(0,yy,zz),(0,yy*1.35,zz+.24)],lambda t:.055*(1-t)+.003,K,10)
        tasla(c,.085,.10,6,p=(0,-.83,.17),rot=(pi/2,0,0),m=.6)
        for s in(-1,1):tup([yu(s*(.72+x),-.44+z,.012) for x,z in spiral((0,0),.17,1.5,s,0)],.017,K,8)
    if t==9:
        cember(.22,.12,B,.028);cember(.29,.03,K,.045);cember(.15,.03,K,.045);sirt(.045,.30,.010,K)
        for i in range(17):
            a=-1.55+3.1*i/16;h=.74-.26*abs(i-8)/8-(.22 if i%2 else 0);p=yu(a,.28,.03);tup([p,p+V((p.x*.62,p.y*.30,1)).normalized()*h],lambda t:.040*(1-t)+.002,K,8,duz=(1,.6))
        gunes((0,-.90,.24),.25,K,c,14)
        for s in(-1,1):
            for i in range(6):q=tuy(.86-.09*i,.115,ALTIN(pur=.2),K);tasi(q,Matrix.Translation((s*.66,-.02+.03*i,-.02-.085*i))@Matrix.Rotation(s*(.52+.17*i),4,'Y')@Matrix.Scale(-1 if s<0 else 1,4,(1,0,0)))
            tup([yu(s*(.70+x),-.50+z,.010) for x,z in spiral((0,0),.17,1.5,s,0)],.016,B,8)
# ---------------- KALKAN ----------------
def cerceve(tip,n=160):
    if tip=='yuvarlak':return daire(1,n)
    K={'orumcek':[(0,1.12),(.30,.94),(.80,1.04),(.84,.40),(.72,-.18),(.40,-.72),(0,-1.18)],'buz':[(0,1.14),(.26,.86),(.74,1.0),(.70,.52),(.92,.16),(.60,-.36),(.34,-.84),(0,-1.26)],'kan':[(0,1.0),(.34,.92),(.86,1.10),(.80,.46),(.76,-.10),(.46,-.70),(0,-1.24)],'gunes':[(0,1.12),(.36,1.0),(.70,.90),(.86,.52),(.80,-.10),(.50,-.70),(0,-1.18)]}[tip]
    O=[]
    P=K+[(-x,z) for x,z in K[1:-1][::-1]]+[K[0]];k=n//(len(P)-1)
    for i,(a,b) in enumerate(zip(P,P[1:])):
        for q in range(k):
            s=q/k;x=a[0]+(b[0]-a[0])*s;z=a[1]+(b[1]-a[1])*s;d=V((x,z));m=.045*sin(pi*s);O.append((x+m*(b[1]-a[1])*-1 if 0 else x+m*x,z+m*z*.6))
    return O
def kalkan(t):
    A,B,K,c=tema(t);tip={4:'yuvarlak',5:'orumcek',6:'yuvarlak',7:'buz',8:'kan',9:'gunes'}[t];C=cerceve(tip);n=len(C);bo=.30
    yk=lambda q:-bo*(1-q*q)
    def kat(ic,dis,m,e,k=14):# çerçevenin [ic,dis] halkası, kubbeli
        vs=[];fs=[]
        for i in range(k+1):
            q=ic+(dis-ic)*i/k
            for x,z in C:vs.append((x*q,yk(q)-e,z*q))
        for i in range(k):
            for j in range(n):fs.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
        o=ag(vs,fs,m);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();degis(o,'SOLIDIFY',thickness=.05,offset=0);return o
    hal=lambda q,r,m,e=.02:tup([(x*q,yk(q)-e,z*q) for x,z in C],r,m,10,kapali=True)
    P3=lambda x,z,e=.03:(x,yk(min(1,math.hypot(x,z)/max(.1,max(math.hypot(a,b) for a,b in C if abs(math.atan2(b,a)-math.atan2(z,x))<.06) if any(abs(math.atan2(b,a)-math.atan2(z,x))<.06 for a,b in C) else 1)))-e,z)
    hal(1.0,.060,K,.0)
    if t==4:
        kat(.02,1,AHSAP('#5e3a1e',(9,1,1)),0);kat(.82,1,A,.03,4);hal(.82,.022,K,.04)
        for i in range(8):a=i/8*2*pi+pi/8;tup([P3(cos(a)*r,sin(a)*r,.035) for r in [.18+.78*q/14 for q in range(15)]],.040,K,8,duz=(1.4,.7))
        for i in range(24):a=i/24*2*pi;kure(P3(cos(a)*.91,sin(a)*.91,.06),.032,K,alt=2)
        kure((0,-.30,0),.26,B,(1,.62,1));tup([P3(x,z,.05) for x,z in daire(.27,40)],.040,K,10,kapali=True)
        fk=FILDISI()
        for i in range(8):a=i/8*2*pi;p=V(P3(cos(a)*.36,sin(a)*.36,.05));u=V((cos(a),0,sin(a)));tup(bez([p,p+u*.16+V((0,-.06,0)),p+u*.32+V((0,-.02,0))],12),lambda t:.052*(1-t)+.004,fk,12)
        for i in range(5):
            x=-.36+.18*i;z=-math.sqrt(1-x*x);tup(bez([(x*.96,-.03,z*.97),(x*.98,-.06,z-.05)],4),.012,DERI(),6)
            for q in tuy(.46-.05*abs(i-2),.085,mat('ty','#cfc4ae' if i%2 else '#4a3a30',0,pur=.6,kir=.5),FILDISI()):tasi(q,Matrix.Translation((x,-.05,z-.04))@Matrix.Rotation(pi-x*.5,4,'Y')@Matrix.Rotation(pi,4,'Z'))
    if t==5:
        kat(.02,1,A,0);kat(.86,1,B,.025,4);hal(.86,.020,K,.035)
        for q in(.30,.50,.70):# ağ
            hal(q,.009,K,.03)
        for i in range(12):j=int(i*n/12);x,z=C[j];tup([(x*r,yk(r)-.032,z*r) for r in [.1+.76*q/12 for q in range(13)]],.010,K,6)
        orumcek((0,-.26,.05),1.05,A,K,c)
        for j in range(0,n,n//12):x,z=C[j];u=V((x,0,z)).normalized();tup([V((x,0,z)),V((x,0,z))+u*.13+V((0,-.04,0))],lambda t:.045*(1-t)+.003,K,8)
    if t==6:
        kat(.02,1,A,0);kat(.66,.90,B,.030,6);hal(.66,.026,K,.05);hal(.90,.026,K,.05)
        for i in range(16):
            a=i/16*2*pi
            for s in(-1,1):tup([P3(x,z,.06) for x,z in [(cos(a+s*u)*(.78+v),sin(a+s*u)*(.78+v)) for u,v in spiral((.095,0),.080,1.25,1,-pi/2)]],.013,K,6)
        for i in range(8):a=i/8*2*pi+pi/8;tasla('#d84a28' if i%2 else c,.050,.06,8,p=P3(cos(a)*.95,sin(a)*.95,.06),rot=(pi/2,0,0),m=.3)
        o=levha(yildiz(8,.60,.22),.08,K,.035,1);o.location.y=-.32;o=levha(yildiz(8,.40,.17,pi/2+pi/8),.08,B,.03,1);o.location.y=-.35;kure((0,-.34,0),.19,K,(1,.5,1));tasla(c,.13,.15,10,p=(0,-.44,0),rot=(pi/2,0,0),m=.3)
        for i in range(40):a=i/40*2*pi;kure(P3(cos(a)*.62,sin(a)*.62,.045),.020,K,alt=2)
    if t==7:
        kat(.02,1,A,0);kat(.80,1,B,.03,5);hal(.80,.024,K,.045);b=BUZ('#bfe8ff')
        for i,(x,z,h,r) in enumerate(((0,1.10,.42,.10),(.72,.98,.40,.09),(-.72,.98,.40,.09),(.92,.14,.34,.08),(-.92,.14,.34,.08),(.36,-.84,.28,.07),(-.36,-.84,.28,.07),(0,-1.24,.30,.075))):kristal(h,r,b,(x*.93,-.06,z*.93),(x,-.10,z*1.1),i,6,.5)
        for i in range(8):a=i/8*2*pi;kristal(.52 if i%2==0 else .34,.080,b,(cos(a)*.10,-.27,sin(a)*.10-.02),(cos(a),-.22,sin(a)),i+9,6,.6)
        tasla(c,.17,.20,6,p=(0,-.38,-.02),rot=(pi/2,0,0),m=.4);tup([(x,-.37,z-.02) for x,z in daire(.19,30)],.028,K,8,kapali=True)
        for s in(-1,1):
            for z0 in(.52,-.42):tup([P3(s*(.40)+x,z0+z,.035) for x,z in spiral((0,0),.16,1.4,s,0)],.016,K,8)
    if t==8:
        kat(.02,1,A,0);kat(.78,1,B,.03,5);hal(.78,.028,K,.045);kat(.02,.40,B,.03,5);hal(.40,.030,K,.05)
        for j in range(0,n,n//14):x,z=C[j];u=V((x,0,z)).normalized();p=V((x*.9,-.09,z*.9));tup([p,p+u*.10+V((0,-.20,0))],lambda t:.055*(1-t)+.003,K,10)
        w=levha([(-.045,-.92),(0,-1.04),(.045,-.92),(.06,.34),(-.06,.34)],.06,CELIK(asin=.9),.026,1);w.location.y=-.37;g=levha([(-.30,.40),(-.20,.33),(.20,.33),(.30,.40),(.26,.46),(0,.42),(-.26,.46)],.10,K,.03);g.location.y=-.37;tup([(0,-.37,.42),(0,-.35,.74)],.040,DERI('#3a0a0a'),10);kure((0,-.35,.80),.075,K);tasla(c,.12,.14,8,p=(0,-.44,.37),rot=(pi/2,0,0),m=.7)
        for s in(-1,1):tup(bez([(s*.80,0,1.04),(s*1.02,-.04,1.22),(s*1.02,-.08,1.50),(s*.84,-.10,1.66)],24),lambda t:.10*(1-t)**.8+.004,K,14)
    if t==9:
        kat(.02,1,A,0);kat(.02,.72,B,.03,8);hal(.72,.032,K,.045);hal(.88,.016,K,.03)
        for i in range(32):a=i/32*2*pi;r=.66 if i%2==0 else .48;tup([P3(cos(a)*.22,sin(a)*.22,.05),P3(cos(a)*r,sin(a)*r,.05)],lambda t:.030*(1-t)+.004,K,6)
        gunes((0,-.33,0),.36,K,c,16)
        for s in(-1,1):
            for i in range(5):q=tuy(.60-.06*i,.10,ALTIN(pur=.2),K);tasi(q,Matrix.Translation((s*.76,-.02-.012*i,.44-.17*i))@Matrix.Rotation(s*(.70+.20*i),4,'Y')@Matrix.Scale(-1 if s<0 else 1,4,(1,0,0)))
        for j in range(0,n,n//20):x,z=C[j];kure((x*.94,-.09,z*.94),.026,K,alt=2)
# ---------------- AYAKKABI ----------------
def bot(t,A,B,K,c,ayna=False):
    q0=len(S_().objects)
    # kesitler: (merkez y, z, yarı genişlik x, yarı uzunluk, eğim) ; ön -Y
    KS=[(.10,1.02,.30,.34,0),(.10,.72,.275,.31,0),(.10,.40,.235,.255,0),(.09,.14,.205,.225,.05),(.05,-.10,.20,.235,.22),(-.02,-.26,.215,.27,.55),(-.16,-.36,.225,.235,.95),(-.36,-.43,.225,.17,1.25),(-.58,-.47,.205,.13,1.42),(-.76,-.50,.145,.095,1.5),(-.86,-.52,.05,.05,1.55)]
    N=40;U=12;vs=[];fs=[];fl=[PC(range(len(KS)),[k[i] for k in KS]) for i in range(5)];R=(len(KS)-1)*U
    def nk(u,a,e=0):# u: 0 ağız … 10 burun
        y,z,w,l,eg=[float(f(u)) for f in fl];p=V((cos(a)*(w+e),sin(a)*(l+e)*cos(eg),sin(a)*(l+e)*sin(eg)*(1 if 1 else 1)));return V((p.x,y+p.y,max(-.60,z+p.z)))
    for i in range(R+1):
        for j in range(N):vs.append(nk(i/U,j/N*2*pi))
    for i in range(R):
        for j in range(N):fs.append((i*N+j,i*N+(j+1)%N,(i+1)*N+(j+1)%N,(i+1)*N+j))
    fs.append(tuple(range(R*N,R*N+N)));o=ag(vs,fs,A if t!=4 else A);degis(o,'SOLIDIFY',thickness=.03,offset=-1)
    # topuk: ayak arkasını doldurur
    kure((0,.17,-.38),.20,A,(1.02,1.0,1.12),4)
    # taban
    TB=[(0,-.92),(.13,-.84),(.225,-.60),(.225,-.34),(.18,-.08),(.20,.18),(.17,.34),(0,.40)];TB=TB+[(-x,y) for x,y in TB[1:-1][::-1]];ta=levha([(p.x,p.y) for p in bez([(x,y,0) for x,y in TB+[TB[0]]],60)][:-1],.09,DERI('#1e120c',pur=.6),.025);ta.rotation_euler=(-pi/2,0,0);ta.location.z=-.61;ta.scale=(1,-1,1)
    kutu((0,.24,-.69),(.34,.28,.10),DERI('#1e120c'),.03)
    def ck(u,r,m,e=.01,h=1):tup([nk(u,q/48*2*pi,e) for q in range(48)],r,m,10,kapali=True)
    def plaka(u0,u1,m,e,a0=-pi/2-1.25,a1=-pi/2+1.25,k=10):# bacak önü ya da parmak zırhı
        v=[];M=22
        for i in range(k+1):
            u=u0+(u1-u0)*i/k
            for q in range(M+1):
                a=a0+(a1-a0)*q/M;s=abs(2*q/M-1);v.append(nk(u,a,e+.030*(1-s*s)))
        o=ag(v,[(i*(M+1)+q,i*(M+1)+q+1,(i+1)*(M+1)+q+1,(i+1)*(M+1)+q) for i in range(k) for q in range(M)],m);degis(o,'SOLIDIFY',thickness=.035,offset=0);pah(o,.010,2,40)
    def sira(u,m,e,rr=.016):tup([nk(u,-pi/2-1.25+2.5*q/24,e+.030*(1-(2*q/24-1)**2)+.012) for q in range(25)],rr,m,8)
    # ayak önü: u>=5'te üst taraf -> açı +? (eğim döndükçe ön yüz yukarı bakar)
    up=(pi/2) # burunda üst yüz
    def parmak(m,kn,n=5,e=.018):
        for i in range(n):
            u0=4.9+i*.92;v=[];M=20;k=5
            for a1 in range(k+1):
                u=min(9.6,u0+1.05*a1/k)
                for q in range(M+1):a=-1.35+2.7*q/M;v.append(nk(u,pi/2+a if False else -pi/2+a,e+.028*(1-a1/k)) if u<0 else nk(u,(pi/2)+a,e+.030*(1-a1/k)))
            o=ag(v,[(i2*(M+1)+q,i2*(M+1)+q+1,(i2+1)*(M+1)+q+1,(i2+1)*(M+1)+q) for i2 in range(k) for q in range(M)],m);degis(o,'SOLIDIFY',thickness=.028,offset=0);pah(o,.008,2,40);tup([nk(u0,pi/2-1.35+2.7*q/M,e+.045) for q in range(M+1)],.013,kn,8)
    kayis=lambda u,m:(ck(u,.034,m,.012),kutu(tuple(nk(u,0,.045)),(.05,.12,.12),K,.015))
    if t==4:
        for u in(1.5,2.5,3.4):ck(u-.10,.026,DERI('#2e1a0e'),.012);ck(u+.06,.026,DERI('#2e1a0e'),.012);p=nk(u,-.5,.035);kutu(tuple(p),(.10,.08,.12),K,.018)
        plaka(.9,3.1,B,.03,-pi/2-.75,-pi/2+.75);parmak(B,K,4);b=torna([(.30,-.12),(.36,0),(.30,.12)],mat('p','#4a3828',0,pur=.9),40);b.location=(0,.10,.98);b.scale=(1,1.14,1);kil(b,1000,.20,'#4a3a2c','#b09c80',.0060,yon=(0,0,-.07),cocuk=14,yc=.05)
        for i in range(3):p=nk(1.0+.62*i,-pi/2,.06);tup(bez([p,p+V((0,-.10,-.04)),p+V((0,-.13,-.16))],10),lambda t:.040*(1-t)+.004,FILDISI(),10)
    if t==5:
        ck(.02,.036,K);plaka(.35,3.7,B,.028,-pi/2-.95,-pi/2+.95,16);parmak(B,K,5)
        for i in range(4):
            u=.55+.80*i;sira(u,K,.04)
            for s in(0,pi):p=nk(u,s,.02);tup(bez([p,p+V((cos(s)*.18,.04,.12)),p+V((cos(s)*.30,.12,-.02)),p+V((cos(s)*.26,.14,-.16))],16),lambda t:.036*(1-t)+.004,K,10)
        tasla(c,.085,.10,6,p=tuple(nk(.55,-pi/2,.085)),rot=(pi/2,0,0),m=.4);tup(bez([nk(9.8,pi/2,.0),nk(9.8,pi/2,.0)+V((0,-.14,.10)),nk(9.8,pi/2,0)+V((0,-.16,.26))],12),lambda t:.05*(1-t)+.004,K,10)
    if t==6:
        ck(.02,.045,K);ck(.55,.026,K);ck(4.3,.028,K)
        yv=lambda a,z:nk(z,a,.022)
        for k in range(8):
            for u in(1.2,2.2,3.2):
                a=k/8*2*pi+(u-1.2)*.4
                for s in(-1,1):tup([nk(u+zz*2.6,a+x*3.0,.014) for x,zz in spiral((s*.075,0),.07,1.2,s,-pi/2)],.011,K,6)
        for k in range(12):tasla(c if k%2 else '#d84a28',.036,.04,6,p=tuple(nk(.28,k/12*2*pi,.03)),rot=(pi/2,0,k/12*2*pi+pi/2),m=.3)
        P=bez([(0,-.76,-.50),(0,-.98,-.48),(0,-1.16,-.32),(0,-1.18,-.10),(0,-1.04,-.02),(0,-.98,-.12)],30);tup(P,lambda t:.115*(1-t)+.026,K,16);kure(tuple(P[-1]),.050,mat('tq',c,0,pur=.2,coat=1));parmak(K,K,4,.010)
    if t==7:
        ck(.02,.036,K);plaka(.25,3.7,B,.030,-pi/2-.95,-pi/2+.95,16);sira(.25,K,.04);sira(3.7,K,.04);parmak(B,K,5);b=BUZ('#bfe8ff')
        for i in range(9):a=i/9*2*pi;p=nk(.05,a,.02);kristal(.36 if i%2 else .24,.060,b,p,(p.x*.7,(p.y-.1)*.7,1),i,6,.5)
        for i in range(4):p=nk(.75+.75*i,-pi/2,.05);kristal(.30-.04*i,.058,b,p,(0,-1,.65),20+i,6,.6)
        for i in range(3):p=nk(5.6+1.3*i,pi/2,.03);kristal(.20,.045,b,p,(0,-.35,1),30+i,6,.6)
        ck(4.0,.030,K)
    if t==8:
        ck(.02,.040,K);parmak(B,K,5)
        for i in range(4):
            plaka(.20+.88*i,1.14+.88*i,A if i%2==0 else B,.052-.006*i,-pi/2-1.3,-pi/2+1.3,6);sira(.20+.88*i,K,.062,.020);p=nk(.62+.88*i,-pi/2,.08);tup([p,p+V((0,-.20,.05))],lambda t:.050*(1-t)+.003,K,10)
            for s in(0,pi):p=nk(.62+.88*i,s,.03);tup([p,p+V((cos(s)*.14,0,.04))],lambda t:.036*(1-t)+.003,K,8)
        ck(4.0,.034,K);tasla(c,.075,.09,8,p=tuple(nk(.34,-pi/2-.0,.105)),rot=(pi/2,0,0),m=.7)
    if t==9:
        ck(.02,.044,K);plaka(.35,3.7,K,.030,-pi/2-.85,-pi/2+.85,16);parmak(K,K,5);ck(4.0,.032,K);p=nk(1.2,-pi/2,.09);gunes(tuple(p),.19,K,c,12)
        for u in(2.0,2.9):sira(u,B,.04,.014)
        for s,sx in((0,1),(pi,-1)):
            for i in range(5):q=tuy(.66-.08*i,.095,ALTIN(pur=.2),K);tasi(q,Matrix.Translation(nk(2.6+.18*i,s+sx*.35,.03))@Matrix.Rotation(-(.30+.24*i),4,'X')@Matrix.Rotation(sx*.30,4,'Y')@Matrix.Rotation(-sx*pi/2*.75,4,'Z'))
    return list(S_().objects)[q0:]
def ayak(t):
    for i,(x,y,r) in enumerate(((-.34,.10,.0),(.40,-.16,-.16))):
        T=tema(t);q=bot(t,*T);tasi(q,Matrix.Translation((x,y,0))@Matrix.Rotation(r,4,'Z'))
# ---------------- BİLEZİK ----------------
def bilezik(t):
    A,B,K,c=tema(t);R=.86;h=.30
    y=lambda a,z,e=0:V(((R+e+.03*(1-(z/h)**2))*sin(a),-(R+e+.03*(1-(z/h)**2))*cos(a),z))
    ban=lambda m,h0,h1,e:pah(torna([(R-.05+e*0,h0),(R+e+.03*(1-(h0/h)**2),h0),(R+e+.03,(h0+h1)/2),(R+e+.03*(1-(h1/h)**2),h1),(R-.05,h1),(R-.05,h0)],m,96),.012,2,50)
    ck=lambda z,r,m,e=0:tup([y(q/96*2*pi,z,e) for q in range(96)],r,m,10,kapali=True)
    if t!=5:ban(A if t!=9 else B,-h,h,0);ck(h,.046,K);ck(-h,.046,K)
    if t==4:
        ck(.17,.016,K,.012);ck(-.17,.016,K,.012);ip=mat('ip','#c8a878',0,pur=.7,bump=.3,bolcek=60)
        for i in range(30):
            a=i/30*2*pi
            for z in(.235,-.235):tup([y(a-.03,z-.03,.012),y(a+.03,z+.03,.012)],.012,ip,6)
        for i in range(14):
            a=(i-6.5)*.21
            if abs(i-6.5)<1:continue
            p=y(a,.10,.02);tup(bez([p,y(a,-.05,.08),y(a,-.24,.03)],12),lambda t:.052*(1-t)+.004,FILDISI(),12);kure(tuple(p),.055,K,alt=2)
        o=levha(daire(.21,40),.07,K,.025);o.location=y(0,0,.05);tasla(c,.125,.14,8,p=tuple(y(0,0,.09)),rot=(pi/2,0,0),m=.3)
        for i in range(8):a=i/8*2*pi;kure((cos(a)*.175,-R-.12,sin(a)*.175),.022,K,alt=2)
    if t==5:
        for i in range(5):tup([(( R+.03*sin(q/120*2*pi*3+i*1.3))*sin(q/120*2*pi),-(R+.03*sin(q/120*2*pi*3+i*1.3))*cos(q/120*2*pi),-.24+.12*i+.05*sin(q/120*2*pi*2+i)) for q in range(120)],.062,A if i%2==0 else B,12,kapali=True)
        orumcek((0,-R-.05,-.02),.98,A,K,c)
    if t==6:
        ban(B,-.155,.155,.022);ck(.16,.026,K,.02);ck(-.16,.026,K,.02)
        for i in range(48):kure(tuple(y(i/48*2*pi,.235,.012)),.026,K,alt=2);kure(tuple(y(i/48*2*pi,-.235,.012)),.026,K,alt=2)
        for i in range(12):
            a=(i+.5)/12*2*pi
            for s in(-1,1):tup([y(a+x*1.15,z,.034) for x,z in spiral((s*.085,0),.08,1.3,s,-pi/2)],.012,K,6)
        for i in range(12):
            a=i/12*2*pi;r=.115 if i==0 else .062;tasla('#d84a28' if i%2 else c,r,r*1.1,8,p=tuple(y(a,0,.05)),rot=(pi/2,0,a),m=.3);tup([y(a+x/R,z,.045) for x,z in daire(r*1.15,24)],.018,K,8,kapali=True)
    if t==7:
        b=BUZ('#bfe8ff');ban(B,-.10,.10,.02);ck(.11,.018,K,.02);ck(-.11,.018,K,.02)
        for i in range(17):a=(i-8)*.23;d=y(a,0)-V((0,0,0));kristal(.42-.022*abs(i-8)-(.13 if i%2 else 0),.062,b,y(a,-.02 if i%2 else .02,.0),(d.x*.75,d.y*.75,1 if i%2==0 else -1),i,6,.55)
        tasla(c,.16,.19,6,p=tuple(y(0,0,.11)),rot=(pi/2,0,0),m=.45);tup([(x,-R-.14,z) for x,z in daire(.18,30)],.030,K,8,kapali=True)
    if t==8:
        ck(.0,.030,K,.02)
        for i in range(24):
            a=i/24*2*pi;p=y(a,.0,.02);u=V((sin(a),-cos(a),0));tup([p,p+u*.23],lambda t:.060*(1-t)+.003,K,10)
            if i%2:tasla(c,.045,.05,6,p=tuple(y(a,.15,.02)),rot=(pi/2,0,a),m=.7)
            else:tasla(c,.045,.05,6,p=tuple(y(a,-.15,.02)),rot=(pi/2,0,a),m=.7)
        o=levha([(-.22,.18),(0,.27),(.22,.18),(.18,-.10),(0,-.28),(-.18,-.10)],.08,K,.03);o.location=y(0,0,.06);tasla(c,.125,.14,8,p=tuple(y(0,.02,.11)),rot=(pi/2,0,0),m=.7)
    if t==9:
        ck(.20,.016,K,.012);ck(-.20,.016,K,.012)
        for i in range(14):
            a=(i+.5)/14*2*pi
            for s in(-1,1):tup([y(a+x*1.15,z,.018) for x,z in spiral((s*.085,0),.10,1.4,s,-pi/2)],.014,K,6)
        gunes(tuple(y(0,0,.09)),.32,K,c,16)
        for s in(-1,1):
            for i in range(4):
                q=tuy(.58-.07*i,.095,ALTIN(pur=.2),K);a=s*.26;tasi(q,Matrix.Translation(y(a,-.02-.055*i,.05))@Matrix.Rotation(a*1.8,4,'Z')@Matrix.Rotation(s*(1.12+.16*i),4,'Y')@Matrix.Scale(-1 if s<0 else 1,4,(1,0,0)))
# ---------------- KOLYE ----------------
def kolye(t):
    A,B,K,c=tema(t);zm={4:DEMIR(),5:DEMIR(renk='#2a2233'),6:ALTIN(),7:GUMUS(),8:DEMIR(),9:ALTIN()}[t]
    for s in(-1,1):zincir(bez([(s*.16,-.02,.40),(s*.44,.0,.70),(s*.70,.05,1.10),(s*.66,.12,1.50),(s*.36,.18,1.74)],40),zm,.078,.024)
    tup(bez([(-.36,.18,1.74),(0,.20,1.80),(.36,.18,1.74)],10),.034,zm,10)
    if t==4:
        P=bez([(-.62,.0,.86),(-.36,-.03,.52),(0,-.04,.38),(.36,-.03,.52),(.62,0,.86)],30)
        for i,j in enumerate((3,7,11,15,19,23,27)):
            p=P[j];s=1-.13*abs(i-3);torna([(.075*s,-.05),(.095*s,-.02),(.095*s,.06),(.05*s,.09)],K,20).location=p;tup(bez([p,p+V(((i-3)*.01,-.05,-.36*s)),p+V(((i-3)*.05+.05,-.02,-.80*s))],16),lambda t,s=s:.085*s*(1-t**1.6)**.8+.004,FILDISI('#e6dcc2'),16)
        tasla(c,.10,.12,8,p=(0,-.13,.42),rot=(pi/2,0,0),m=.3);tup([(x,-.12,.42+z) for x,z in daire(.115,24)],.024,K,8,kapali=True)
    if t==5:orumcek((0,-.02,-.10),1.12,A,K,c)
    if t==6:
        levha(daire(.46),.09,K,.035).location=(0,0,-.06);o=levha(daire(.36),.05,B,.015);o.location=(0,-.045,-.06);tup([(x,-.06,z-.06) for x,z in daire(.40)],.020,K,8,kapali=True);o=levha(yildiz(8,.36,.13),.06,K,.025,1);o.location=(0,-.07,-.06);tasla(c,.13,.15,10,p=(0,-.11,-.06),rot=(pi/2,0,0),m=.3)
        for i in range(8):a=i/8*2*pi+pi/8;tasla('#d84a28',.038,.04,6,p=(cos(a)*.29,-.075,sin(a)*.29-.06),rot=(pi/2,0,0),m=.3)
        for i in range(24):a=i/24*2*pi;kure((cos(a)*.475,0,sin(a)*.475-.06),.032,K,alt=2)
        for i in(-1,0,1):zincir([(i*.22,0,-.50+.07*abs(i)),(i*.22,0,-.74+.10*abs(i))],K,.040,.012);o=tasla(c,.085,.13,8,p=(i*.22,-.02,-.86+.10*abs(i)),rot=(pi/2,0,0),m=.3,sekil=[(cos(a)*(1-.4*max(0,sin(a))),sin(a)*1.3) for a in [(j+.5)/12*2*pi for j in range(12)]])
        kure((0,0,.42),.07,K,alt=3)
    if t==7:
        b=BUZ('#a8e0ff');D=[(0,.62),(.30,.16),(.20,-.46),(0,-.94),(-.20,-.46),(-.30,.16)][::-1];tasla(c,1,.42,6,p=(0,-.03,-.10),rot=(pi/2,0,0),sekil=D,m=.28)
        for s in(-1,1):
            tup(bez([(0,-.06,.54),(s*.26,-.08,.28),(s*.36,-.06,.02),(s*.22,-.08,-.22)],24),lambda t:.052*(1-.6*t),K,10);tup(bez([(s*.34,-.04,.06),(s*.56,-.02,.22),(s*.52,0,.40),(s*.40,-.02,.34)],18),lambda t:.034*(1-.6*t),K,8)
            for i in range(3):kristal(.40-.08*i,.060,b,(s*(.26-.03*i),.02,.28-.17*i),(s,-.1,.75-.55*i),i,6,.55)
        torna([(.05,.0),(.09,.03),(.08,.10),(.04,.13)],K,20).location=(0,-.03,.46)
    if t==8:
        P=[(cos(a)*.52,-.02,sin(a)*.52-.10) for a in [pi/2+.55+(2*pi-1.10)*q/60 for q in range(61)]];tup(P,lambda t:.125*sin(pi*min(1,max(0,t)))**.65+.006,A,18,duz=(1,.6));tup([(p[0]*1.10,p[1]-.01,(p[2]+.10)*1.10-.10) for p in P[8:-8]],.022,K,8)
        for i in range(9):a=-pi/2+(i-4)*.42;u=V((cos(a),0,sin(a)));p=V((0,-.02,-.10))+u*.60;tup([p,p+u*.24],lambda t:.050*(1-t)+.003,K,10)
        tasla(c,1,.24,6,p=(0,-.06,-.08),rot=(pi/2,0,0),sekil=[(0,.34),(.17,.06),(.11,-.20),(0,-.34),(-.11,-.20),(-.17,.06)][::-1],m=.6);tup([(x,-.06,z-.08) for x,z in [(0,.37),(.19,.06),(.125,-.21),(0,-.37),(-.125,-.21),(-.19,.06)]],.026,K,8,kapali=True);tup([(0,-.03,.42),(0,-.05,.28)],.034,K,8)
    if t==9:
        gunes((0,-.02,-.12),.60,K,c,20)
        for s in(-1,1):
            for i in range(3):q=tuy(.54-.08*i,.085,ALTIN(pur=.2),K);tasi(q,Matrix.Translation((s*.20,.05,.22-.03*i))@Matrix.Rotation(s*(.72+.26*i),4,'Y')@Matrix.Scale(-1 if s<0 else 1,4,(1,0,0)))
        zincir([(0,0,-.70),(0,0,-.84)],K,.04,.012);tasla(c,.10,.16,8,p=(0,-.02,-.98),rot=(pi/2,0,0),m=.35,sekil=[(cos(a)*(1-.4*max(0,sin(a))),sin(a)*1.3) for a in [(j+.5)/12*2*pi for j in range(12)]])
IS={**{f'ic_kask_t{t}':((lambda t=t:kask(t)),(-.42,-1,.16)) for t in range(4,10)},**{f'ic_kalkan_t{t}':((lambda t=t:kalkan(t)),(-.40,-1,.12)) for t in range(4,10)},**{f'ic_ayak_t{t}':((lambda t=t:ayak(t)),(-1,-.72,.42)) for t in range(4,10)},**{f'ic_bilezik_t{t}':((lambda t=t:bilezik(t)),(-.12,-1,.55)) for t in range(4,10)},**{f'ic_kolye_t{t}':((lambda t=t:kolye(t)),(-.18,-1,.12)) for t in range(4,10)}}
ISIK=(.42,210)
