# Bölge malzemeleri, cevherler ve akçe
from lib import *
O_=lambda:list(bpy.context.scene.objects)
def rulo(koy,uc):
    # rulo yapılmış post: dışı kürk, ucu deri, iple bağlı
    n=150;H=30;P=[]
    for s in range(n+1):t=s/n*2*pi*2.6;r=.44-.046*t/(2*pi)*2.2;P.append((cos(t+.6)*r,sin(t+.6)*r))
    d=DERI('#b08a62',pur=.8,leke=('#c09a72','#6a4628',3),kir=.9);ag([(x,y*1.0,z) for z in(-.92,.92) for x,y in [(p[0]*.985,p[1]*.985) for p in P]],[(j,j+1,n+2+j,n+1+j) for j in range(n)],d).rotation_euler=(0,pi/2,0);degis(O_()[-1],'SOLIDIFY',thickness=.05,offset=-1)
    v=[];K=64
    for i in range(H+1):
        z=-.90+1.8*i/H
        for j in range(K):a=j/K*2*pi;r=.465*(1-.16*math.exp(-((abs(z)-.42)/.07)**2))+.012*noise.noise(V((cos(a)*2,sin(a)*2,z*3)));v.append((z,cos(a)*r,sin(a)*r))
    o=ag(v,[(i*K+j,i*K+(j+1)%K,(i+1)*K+(j+1)%K,(i+1)*K+j) for i in range(H) for j in range(K)],mat('k',kar(koy,'#000000',.4),0,pur=.9));kil(o,2600,.10,koy,uc,.0050,yon=(.02,0,-.02),cocuk=16,yc=.035)
    ip=DERI('#5a2e16',bump=.5)
    for x in(-.42,.42):
        for e in(-.035,.035):tup([(x+e+.01*sin(a*3),cos(a)*.47,sin(a)*.47) for a in [q/48*2*pi for q in range(48)]],.036,ip,8,kapali=True)
        for s in(-1,1):tup(bez([(x,-.47,.08),(x+s*.10,-.62,.02),(x+s*.14,-.62,-.20)],14),.028,ip,8)
        kure((x,-.52,.08),.065,ip,alt=3)
def top_kumas(c):
    # kızıl kumaş topu: sarılmış kumaş, altın şeritli açık uç
    m=mat('kz',c,0,pur=.62,sheen=.04,kir=.5,kirr=kar(c,'#000000',.9),desen=orgu(150,.35),leke=(kar(c,'#ffffff',.06),kar(c,'#000000',.35),2.5));a=ALTIN(bump=.4,bolcek=50);n=260;P=[]
    for s in range(n+1):t=s/n*2*pi*5.5;r=.46-.052*t/(2*pi);P.append((cos(-t-pi/2)*r,sin(-t-pi/2)*r))
    Q=bez([(P[0][0],P[0][1],0),(.30,-.50,0),(.62,-.40,0),(.90,-.56,0),(1.18,-.44,0),(1.42,-.54,0)],50);P=[(p.x,p.y) for p in Q[::-1]]+P[1:];N=len(P);H=24;v=[]
    for h in range(H+1):
        z=-.92+1.84*h/H
        for j,(x,y) in enumerate(P):w=max(0,x-.45);v.append((x+.02*sin(z*5)*w,z+.05*w*sin(x*7),y+.05*w*sin(z*6+x*4)))
    F=[(h*N+j,h*N+j+1,(h+1)*N+j+1,(h+1)*N+j) for h in range(H) for j in range(N-1)];o=ag(v,F,m);degis(o,'SOLIDIFY',thickness=.022)
    for h in(1,3,H-3,H-1):tup([V(v[h*N+j])+V((0,0,.016 if j<50 else 0))*1 for j in range(0,96)],.016,a,6)
    for j in range(0,H+1):p=V(v[j*N]);tup(bez([p,p+V((.07,0,-.02)),p+V((.13,.01,-.07))],6),.014,a,5)
    for x in(.0,):
        tup([(cos(q)*.50,-.0,sin(q)*.50) for q in [k/50*2*pi for k in range(50)]],.040,a,10,kapali=True)
def post(koy,uc,cizgi=None,boy=.13,deri=False):
    # hayvan derisi çerçevesi: boyun, dört ayak, kuyruk kökü
    K=[(0,1.02),(.17,.95),(.24,.74),(.50,.80),(.80,.92),(.86,.72),(.62,.50),(.50,.22),(.52,-.16),(.66,-.42),(.90,-.70),(.74,-.90),(.44,-.74),(.20,-.72),(.07,-1.0),(0,-1.04)];K=K+[(-x,z) for x,z in K[1:-1][::-1]];L=[(p[0],p[1]) for p in bez([(x,z,0) for x,z in K+[K[0]]],150)][:-1]
    vs=[];fs=[];n=len(L);H=16
    for i in range(H+1):
        q=1-i/H
        for x,z in L:
            X,Z=x*q,z*q;vs.append((X,.10*sin(X*3.1+.6)*cos(Z*2.3)+.16*X*X+.05*sin(Z*6),Z))
    for i in range(H):
        for j in range(n):fs.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    m=DERI('#8a5a38' if not deri else koy,bump=.6 if deri else .3);o=ag(vs,fs,m);degis(o,'WELD',merge_threshold=.004)
    if o.data.polygons[40].normal.y>0:o.data.flip_normals()
    if deri:
        degis(o,'SOLIDIFY',thickness=.075,offset=0);pah(o,.02,2,30);ip=mat('ip','#d8b384',0,.7,bump=.3,bolcek=60)
        for k in range(0,n,4):
            a=V(vs[n+k]);b=V(vs[2*n+k]);tup([a+V((0,-.06,0)),(a+b)/2+V((0,-.085,0)),b+V((0,-.06,0))],.014,ip,8)
        d=DEMIR()
        for x,z in((0,.62),(.0,-.5),(.34,.42),(-.34,.42),(.36,-.36),(-.36,-.36)):kure((x,.10*sin(x*3.1+.6)*cos(z*2.3)+.16*x*x+.05*sin(z*6)-.05,z),.055,BRONZ(),(1,.6,1),3)
        return
    def renk(n,l):
        g=n.new('ShaderNodeTexCoord');w=n.new('ShaderNodeTexWave');w.bands_direction='Z';w.inputs['Scale'].default_value=1.55;w.inputs['Distortion'].default_value=5.5;w.inputs['Detail'].default_value=2.5;w.inputs['Detail Scale'].default_value=1.4;l.new(g.outputs['Object'],w.inputs['Vector']);r=n.new('ShaderNodeValToRGB');e=r.color_ramp;e.elements[0].position=.24;e.elements[0].color=rgb(cizgi);e.elements[1].position=.36;e.elements[1].color=rgb(koy);l.new(w.outputs[0],r.inputs[0]);return r.outputs[0]
    kil(o,2600,boy,renk if cizgi else koy,uc,.0050,yon=(0,-.02,-.05),cocuk=16,yc=.035)
def yun(c):
    o=kure((0,0,0),.72,mat('y',c,0,.9),(1,.9,.88),5)
    for x,y,z,r in((-.5,.05,-.18,.42),(.52,.0,-.2,.44),(.1,-.35,-.28,.46),(-.18,-.1,.34,.44),(.34,-.05,.28,.40)):kil(kure((x,y,z),r,mat('y',c,0,.9),(1,1,1),4),500,.10,c,kar(c,'#ffffff',.3),.0065,.045,3,cocuk=14,yc=.02,tohum=int(r*100))
    kil(o,900,.10,c,kar(c,'#ffffff',.3),.0065,.045,3,cocuk=14,yc=.02)
def ipek():
    a=AHSAP('#2a1a16',(9,9,1));c=mat('ipek','#b99fe0',0,.28,sheen=.8,aniso=.7,kir=.75,kirr='#1a0f28',coat=.3)
    for z in(-.72,.72):o=torna([(0,-.07),(.50,-.07),(.54,-.03),(.54,.03),(.50,.07),(0,.07)],a);o.location.z=z;pah(o,.015,2)
    P=[];n=1500;random.seed(3)
    for i in range(n):
        t=i/n;z=math.asin(.999*sin(t*2*pi*4.5))/(pi/2);r=.33+.075*(1-abs(z)**3)+.02*sin(i*.37);a=t*2*pi*52;P.append((cos(a)*r,sin(a)*r,z*.60))
    torna([(0,-.63),(.31,-.63),(.37,-.3),(.39,0),(.37,.3),(.31,.63),(0,.63)],c);tup(P,.016,c,6)
    tup(bez([(.28,-.28,-.30),(.42,-.45,-.62),(.30,-.62,-.95),(.62,-.55,-1.02),(.9,-.5,-.86)],50),.014,c,6)
def kuyruk(c):
    P=bez([(.62,0,-.86),(.30,0,-.62),(-.02,0,-.25),(-.10,0,.22),(.12,0,.62),(.46,0,.86)],60);R=lambda t:.05+.21*sin(pi*min(1,t*1.02))**.8*(.55+.5*t);o=tup(P,R,mat('k',c,0,.9),24)
    def renk(n,l):
        g=n.new('ShaderNodeTexCoord');s=n.new('ShaderNodeSeparateXYZ');l.new(g.outputs['Object'],s.inputs[0]);r=n.new('ShaderNodeValToRGB');e=r.color_ramp;e.elements[0].position=.30;e.elements[0].color=rgb('#7a2c0c');e.elements[1].position=.90;e.elements[1].color=rgb('#f4ead8');x=e.elements.new(.45);x.color=rgb('#b8501a');x=e.elements.new(.66);x.color=rgb('#c8641e');x=e.elements.new(.84);x.color=rgb('#e8cfae');mr=n.new('ShaderNodeMapRange');mr.inputs[1].default_value=-1.1;mr.inputs[2].default_value=1.1;l.new(s.outputs[2],mr.inputs[0]);l.new(mr.outputs[0],r.inputs[0]);return r.outputs[0]
    kil(o,2600,.19,renk,None,.0052,yon=(.015,0,.04),cocuk=16,yc=.09,rast=.05);tup([(.62,0,-.86),(.70,0,-.98)],[.055,.045],DERI('#7a2a1a'));torna([(.05,-.05),(.085,-.03),(.085,.03),(.05,.05)],BRONZ()).location=(.60,0,-.84)
def dis(c='#e2d2ac',m=None,egri=.5,kalin=.26,kok=True,p=(0,0,0),s=1,ry=0,basit=False):
    P=bez([(0,0,.95),(-.10*egri*2,0,.45),(-.05,0,-.1),(.20*egri*2,0,-.60),(.52*egri*2,0,-.98)],50);R=lambda t:kalin*(1.02*(1-t**1.7)**.8+.012)*(1-.10*sin(t*9)*(1-t)*.4)*(.82+.18*min(1,t*5));o=tup(P,R,m or FILDISI(c,damar=(kar(c,'#7a5228',.6),2.2,(7,7,.8)),damarb=.25),28,duz=(1,.86));yer(o,p,(0,ry,0),s)
    if kok:
        e=mat('kok','#7a4a34',0,.6,kir=.7,bump=.8,bolcek=9,leke=('#8a5a40','#3a1a10',4));q=tup([P[0]+V((0,0,.05)),P[1]*.35+P[0]*.65,P[1]*.7+P[0]*.3],[kalin*.86,kalin*.99,kalin*.93],e,28,duz=(1.05,.92));yer(q,p,(0,ry,0),s)
    return o
def tavdis():
    # üç küçük kemirgen dişi, deri sicimle bağlı
    m=FILDISI('#eadcba',damar=('#8a6a3c',2.4,(7,7,.7)),damarb=.2,coat=.5,coatr=.1);ip=DERI('#5a2e16',bump=.6)
    for x,y,r,s in((-.42,.06,.42,.92),(.03,-.08,.04,1.05),(.46,.06,-.36,.88)):
        P=bez([(.10,0,.62),(.0,0,.30),(-.06,0,-.10),(-.02,0,-.52),(.14,0,-.86)],40);n=len(O_());tup(P,lambda t:(.10+.075*sin(pi*min(1,t*1.1+.12)))*(1 if t<.72 else max(.04,1-((t-.72)/.28)**1.5*.97)),m,28,duz=(1,.72))
        for z,kl in((.44,.034),(.37,.034),(.30,.034)):tup([(.045+cos(a)*.165,sin(a)*.14,z+.02*cos(a)) for a in [k/30*2*pi for k in range(30)]],kl,ip,8,kapali=True)
        M=Matrix.Translation((x,y,0))@Matrix.Rotation(r,4,'Y')@Matrix.Scale(s,4);bpy.context.view_layer.update()
        for o in O_()[n:]:o.matrix_world=M@o.matrix_world
    tup(bez([(-.95,.10,.92),(-.55,.02,.55),(-.16,-.05,.42),(.08,-.10,.50),(.36,-.04,.40),(.66,.02,.55),(1.0,.10,.86)],60),.040,ip,10)
    for x,z in((-.95,.92),(1.0,.86)):kure((x,.10,z),.075,AHSAP('#6e2a18',pur=.3),alt=3)
def boynuz(c,buz=False):
    m=FILDISI(c,damar=(kar(c,'#2a180a',.70),2.2,(5,5,1.0)),damarb=.9,pur=.5,sss=.06,coat=.10,bump=.35,bolcek=12) if not buz else mat('db','#8fa9bb',0,pur=.32,damar=('#24384a',2.2,(5,5,1.0)),damarb=.8,kir=.7,kirr='#0a1420',coat=.7,coatr=.1)
    A=bez([(.02,0,-1.0),(-.26,.02,-.66),(-.52,.03,-.20),(-.58,0,.30),(-.38,-.04,.76),(.06,-.02,1.08)],70);tup(A,lambda t:.190*(1-.72*t)+.006+.008*sin(t*40),m,24)
    uc=[]
    for i,q,r,b in((7,[(.16,-.20,-.62),(.44,-.30,-.36),(.52,-.28,.02)],.120,0),(26,[(-.22,-.18,.0),(.10,-.24,.20),(.24,-.20,.56)],.115,0),(44,[(-.70,.0,.72),(-.86,.02,1.0)],.090,0),(54,[(-.16,-.04,.98),(-.18,-.02,1.32)],.085,0),(42,[(-.24,-.10,.52),(.18,-.12,.64),(.40,-.08,.90)],.095,0)):
        P=bez([A[i]]+q,34);tup(P,lambda t,r=r:r*(1-.94*t**1.2)+.004,m,18);uc.append(P)
    o=kaya(.30,m,3,5,5,.30,(1.1,1.05,.42));o.location=(.02,0,-.98);random.seed(5)
    for i in range(16):a=i/16*2*pi;o=kaya(random.uniform(.05,.08),m,i,5,3,.2);o.location=(.02+cos(a)*.29,sin(a)*.27,-.95+random.uniform(-.03,.04))
    if buz:
        b=BUZ('#c8ecff');random.seed(8)
        for P in [A]+uc:
            for k in range(3,len(P)-6,7 if P is A else 9):p=P[k];kristal(random.uniform(.20,.36),random.uniform(.045,.075),b,p+V((0,-.08,-.04)),(random.uniform(-.6,.6),-.7,random.choice((-1,-.8,.8))),k*3)
        kr=mat('kar','#eaf4fb',0,pur=.7,sss=.4,sssr=(.3,.4,.5),bump=.6,bolcek=20)
        for k in range(26,62,5):o=kaya(.13*(1-k/110),kr,k,3,3,.12,(1.3,1,.5));o.location=A[k]+V((0,-.02,.13*(1-k/90)))
def pence(c,buz=False):
    kl=c if not buz else '#c3d6e2';pd=kaya(.62,mat('pt',kar(kl,'#000000',.5),0,.9),2,5,5,.08,(1.18,.9,.72));pd.location=(0,.15,.52);m=mat('tr','#1a1412',0,.22,coat=.5,coatr=.1,damar=('#5a4634',2.0,(6,6,.9)),damarb=.3) if not buz else BUZ('#bfe6ff',trans=.6)
    for i,x in enumerate((-.54,-.19,.18,.53)):
        s=1-.12*abs(i-1.5);P=bez([(x*.9,-.22,.42),(x*1.04,-.52,.24),(x*1.12,-.66,-.16),(x*1.10,-.56,-.60*s),(x*1.02,-.34,-.92*s)],32);tup(P,lambda t:.145*(1-t**1.5)**.75+.004,m,20,duz=(1,.8));b=kure((x*.95,-.24,.42),.23,mat('pt',kar(kl,'#000000',.5),0,.9),(1,1.05,.95),4);kil(b,420,.11,kl,kar(kl,'#ffffff',.25),.0055,yon=(0,-.02,-.05),cocuk=14,yc=.03,tohum=i)
    kil(pd,1500,.16,kl,kar(kl,'#ffffff',.25),.0055,yon=(0,-.03,.0),cocuk=16,yc=.05)
def oz(c,tur):
    # cam küre içinde dönen öz; orman özünü kök, ayaz özünü buz tutar
    kure((0,0,.12),.62,mat('cam','#ffffff',0,pur=.0,trans=1,ior=1.10,coat=1,coatr=.0),alt=5);random.seed(5);k0=kar(c,'#000000',.15)
    kure((0,0,.12),.56,nur(kar(c,'#000000',.55),.55,.75),alt=5);kure((0,0,.12),.36,nur(k0,1.1,.62),alt=5);kure((0,0,.12),.17,nur(kar(c,'#ffffff',.5),2.4,.5),alt=4)
    for i in range(7):
        a=i/7*2*pi;P=[]
        for k in range(34):
            t=k/33;r=(.50-.10*(i%3))*sin(pi*(.10+.82*t));b=a+t*(2.4+.8*(i%2));P.append((cos(b)*r,sin(b)*r,.12+(.50-.08*(i%3))*cos(pi*(.08+.86*t))))
        tup(P,lambda t:.040*sin(pi*t)**1.5+.001,nur(c,1.5,.55),10)
    for i in range(26):v=V([random.gauss(0,1) for _ in range(3)]).normalized()*random.uniform(.25,.54);kure(v+V((0,0,.12)),random.uniform(.008,.018),KOR(kar(c,'#ffffff',.4),2.4),alt=1)
    isik((0,0,.12),26,c)
    if tur=='orman':
        m=mat('kok','#5a3e24',0,pur=.75,damar=('#160c05',2.4,(5,5,1)),damarb=1,kir=.8,bump=.7,bolcek=11,asin=.4,asinc='#a07a4a');ya=mat('yap','#3f7a1e',0,pur=.38,sss=.25,sssr=(.2,.5,.1),coat=.4,bump=.3,bolcek=9,leke=('#5a9a2a','#244a10',4));yo=mat('yos','#4a6a1e',0,pur=.9,sheen=.6,bump=1,bolcek=30)
        for i in range(7):
            a=i/7*2*pi+.25;P=bez([(cos(a+1.0)*.14,sin(a+1.0)*.14,-1.0),(cos(a+.6)*.36,sin(a+.6)*.36,-.74),(cos(a)*.65,sin(a)*.65,-.24),(cos(a-.3)*.70,sin(a-.3)*.70,.16),(cos(a-.7)*.52,sin(a-.7)*.52,.56)],44);tup(P,lambda t,i=i:.125*(1-t)**.75+.010+.012*sin(t*26+i),m,14)
            for q in((24,34) if i%2 else (30,)):
                p=P[q];Y=[(q2.x,q2.y) for q2 in bez([(x,z,0) for x,z in [(0,0),(.11,.10),(.14,.24),(.07,.40),(0,.52),(-.07,.40),(-.14,.24),(-.11,.10),(0,0)]],30)][:-1];n=len(O_());levha(Y,.016,ya,.006);tup([(0,-.012,.02),(0,-.016,.46)],.008,ya,5);L=O_()[n:];M=Matrix.Translation(p+V((p.x*.10,p.y*.10,0)))@Matrix.Rotation(random.uniform(-1.0,1.0),4,'Y')@Matrix.Rotation(random.uniform(-.5,.3),4,'X')
                bpy.context.view_layer.update()
                for o in L:o.matrix_world=M@o.matrix_world
        for i in range(12):a=random.uniform(0,6.28);r=random.uniform(.1,.38);o=kaya(random.uniform(.05,.11),yo,i,3,3,.35,(1.3,1.1,.6));o.location=(cos(a)*r,sin(a)*r,-.84+r*.3)
    else:
        b=BUZ('#c8ecff')
        for i in range(13):
            a=i/13*2*pi;kristal(.60+.40*(i%3)/2,.145,b,(cos(a)*.34,sin(a)*.34,-.94),(cos(a)*.66,sin(a)*.66,.95),i)
        kaya(.46,TAS('#4a5a68'),6,8,4,.15,(1,1,.4)).location=(0,0,-.90)
def parca(c):# hudut parçası: oyma rünlü sınır taşı
    L=[(-.42,-.92),(.10,-1.0),(.46,-.70),(.40,-.1),(.56,.38),(.24,.94),(-.10,.72),(-.36,.98),(-.52,.42),(-.44,-.2)];m=TAS('#6a6470',bump=.55,bolcek=9);o=levha(L,.36,m,.05,3);degis(o,'SUBSURF',levels=0,render_levels=0)
    k=KOR('#5a14ff',1.6);G=[[(0,.55),(0,-.60)],[(0,.55),(.24,.28),(0,.05)],[(0,-.02),(-.24,-.22),(0,-.42)],[(-.22,.36),(-.22,.10)]]
    for g in G:
        P=[(x-.02,-.190,z) for x,z in g];tup([(x,y-.030,z) for x,y,z in (P if len(P)==2 else bez(P,10))],.024,k,10);tup([(x,y+.022,z) for x,y,z in (P if len(P)==2 else bez(P,10))],.056,mat('oy','#120e16',0,.9),10)
    for i,(x,z,r) in enumerate(((.62,-.82,.15),(-.68,-.78,.12),(.72,.72,.09))):kaya(r,m,20+i,7,4,.15).location=(x,-.05,z)
def bzirh():# kırık buz zırhı: çatlak plaka ve buz
    m=mat('zp','#a8c4da',.55,.28,purn=.14,kir=.8,kirr='#08121c',asin=.8,asinc='#e6f6ff',desen=catlak(2.6,1,'#0c1620'),bump=.1,leke=('#c0d2e0','#7a96b0',4));b=BUZ('#c4eaff');g=GUMUS()
    n=40;H=30;vs=[];fs=[];L=lambda z:.72-.18*z*z+.05*sin(z*14)*(z<0)
    for i in range(H+1):
        z=-1+2*i/H
        for j in range(n+1):
            u=-1+2*j/n;w=.70+.16*z-.28*max(0,-z)**2+(.06*noise.noise(V((z*5,u>0,0))) if abs(u)>.98 else 0);zz=z*.92+(.12*noise.noise(V((u*4,3,1))) if i==0 else 0)+(.10*(abs(u)**2) if i==H else 0);vs.append((u*w,-.42*(1-u*u)**.6-.10*max(0,.5-abs(u)),zz))
    for i in range(H):
        for j in range(n):
            if (j>29 and i<9-(j-29)*.2) or (i>25 and 13<j<18):continue
            a=i*(n+1)+j;fs.append((a,a+1,a+n+2,a+n+1))
    o=ag(vs,fs,m);degis(o,'SOLIDIFY',thickness=.075,offset=1);pah(o,.018,2,35);tup([(0,-.555,z/20*1.5-.75) for z in range(21)],.045,g,10)
    for i,(x,z,h,d) in enumerate(((.42,-.52,.62,(.5,-.5,-.6)),(.56,-.40,.5,(.9,-.4,-.2)),(.30,-.66,.5,(.1,-.4,-1)),(-.40,.74,.62,(-.5,-.4,1)),(-.18,.80,.5,(.1,-.4,1)),(-.62,.62,.42,(-1,-.3,.5)))):kristal(h,.13,b,(x,-.30,z),d,i)
def kumas(c,ip='#d9b98a',altin=False):# katlanmış yırtık kumaş, kenarı saçaklı
    m=mat('kms',c,0,.85,sheen=.12,kir=.35,kirr=kar(c,'#000000',.7),desen=orgu(110,.7),leke=(kar(c,'#ffffff',.08),kar(c,'#000000',.45),3));n=110;H=110;vs=[];fs=[];sil=set();random.seed(4)
    for i in range(H+1):
        for j in range(n+1):
            u=-1+2*j/n;w=-1+2*i/H;y=.20*sin(u*7+w*1.6+.5*sin(w*4))+.09*sin(u*3.1-w*3.4)+.05*sin(w*9+u*2)+.06*noise.noise(V((u*3,w*3,1)));vs.append((u*.86+.07*sin(w*3),y+.10*u*u,w*.86+.05*sin(u*4)))
    for i in range(H):
        for j in range(n):
            u=-1+2*(j+.5)/n;w=-1+2*(i+.5)/H;e=max(abs(u),abs(w));k=noise.noise(V((u*5,w*5,2)))*.16+noise.noise(V((u*14,w*14,5)))*.07
            if e>.90+k or (u-.42)**2/.018+(w+.30-(u-.42)*.6)**2/.07<1+k*4 or (u+.5)**2/.012+(w-.42)**2/.02<1+k*4:continue
            a=i*(n+1)+j;fs.append((a,a+1,a+n+2,a+n+1))
    o=ag(vs,fs,m);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    # sınır köşelerinden iplikler
    B=[v.co.copy() for v in bm.verts if v.is_boundary];bm.to_mesh(o.data);bm.free();o.data.shade_smooth();degis(o,'SOLIDIFY',thickness=.022);degis(o,'SUBSURF',levels=1,render_levels=1);im=mat('ip',kar(c,'#ffffff',.18),0,.8)
    for p in random.sample(B,min(len(B),170)):
        d=V((p.x,0,p.z)).normalized()*random.uniform(.05,.17)+V((random.uniform(-.05,.05),random.uniform(-.06,.06),random.uniform(-.09,.02)));tup(bez([p,p+d*.5+V((.012,0,.01)),p+d],5),.0055,im,5)
    if altin:
        a=ALTIN();yuz=lambda u,w:V((u*.86+.07*sin(w*3),.20*sin(u*7+w*1.6+.5*sin(w*4))+.09*sin(u*3.1-w*3.4)+.05*sin(w*9+u*2)+.06*noise.noise(V((u*3,w*3,1)))+.10*u*u-.03,w*.86+.05*sin(u*4)))
        for s in(-1,1):
            for b0 in(0,pi):tup([yuz(x,z) for x,z in spiral((s*.20*(1 if b0 else -1),.05+.28*(1 if b0 else -1)),.20,1.3,s,b0)],.017,a,8)
def bicak(pasli=True):
    if pasli:m=mat('pas','#8a6a52',1,.55,purn=.2,leke=('#7c7670','#6a3014',4),bump=.55,bolcek=16,kir=.9,kirr='#1c0a04',asin=.7,asinc='#d8c8b8')
    else:m=mat('kad','#b9a878',1,.30,purn=.14,leke=('#c8ccd0','#7a6844',5),bump=.2,bolcek=14,kir=.9,kirr='#120c05',asin=.8,asinc='#fff4d8')
    # ucu kırık bıçak: iki yüzlü, omurgalı
    R=[(-.02,.62),(-.62,.40),(-.05,.05),(.42,.0)];L=[];n=26;sag=[];sol=[]
    for i in range(n+1):
        t=i/n;z=-.42+1.42*t;w=.25-.03*t+(.02 if i%7==3 and pasli else 0)*((-1)**i);sag.append((w+.05*t*t,z));sol.append((-w+.12*t*t,z))
    kir=[(.18,1.10),(.05,.92),(-.02,1.13),(-.10,.98)];L=sag+kir+sol[::-1];o=levha(L,.13,m,.055,1);
    fu=mat('oluk','#241a14' if pasli else '#3a3222',1,.6,bump=.4);tup([(.0+.08*(k/20)**2,-.058,-.36+1.05*k/20) for k in range(21)],.028,fu,8,duz=(1,.5))
    if pasli:
        a=AHSAP('#4a2c18',(8,8,1));P=[(0,0,-.46),(0,0,-1.05)];tup(bez([(0,0,-.44),(.01,0,-.7),(0,0,-1.06)],20),lambda t:.115+.018*sin(t*9),a,20);d=DERI('#5a3420')
        tup([(cos(q*.8)*.135,sin(q*.8)*.135,-.50-.46*q/70) for q in range(71)],.022,d,8);g=levha([(-.36,-.06),(.36,-.06),(.40,0),(.36,.06),(-.36,.06),(-.40,0)],.20,m,.03);g.location.z=-.43
    else:
        a=ALTIN();g=levha([(-.52,.10),(-.34,-.02),(-.12,-.07),(.12,-.07),(.34,-.02),(.52,.10),(.46,.17),(.26,.08),(0,.10),(-.26,.08),(-.46,.17)],.20,a,.035);g.location.z=-.46;tup([(cos(q*.8)*.10,sin(q*.8)*.10,-.56-.40*q/60) for q in range(61)],.030,DERI('#3a1a18'),8);tup([(0,0,-.5),(0,0,-1.0)],.09,DERI('#3a1a18'),16);kure((0,0,-1.04),.14,a);tasla('#ff5a3a',.10,.12,8,p=(0,-.12,-.42),rot=(pi/2,0,0))
        for s in(-1,1):tup([(x*.9+.02,-.066,z) for x,z in spiral((s*.075,.02),.075,1.2,s,-pi/2)],.010,a,6)
def okucu():
    m=CELIK(asin=.9);a=AHSAP('#7a4a26',(9,9,1));L=[(0,1.0),(.20,.52),(.40,.02),(.14,.14),(.10,-.06),(-.10,-.06),(-.14,.14),(-.24,.09),(-.21,.24),(-.27,.30),(-.18,.56)]
    o=levha(L,.15,m,.065,1);tup([(0,0,.2),(0,0,-.30)],[.10,.085],m,20);tup([(0,0,-.2),(.0,0,-.86)],.066,a,16)
    for i,(x,y) in enumerate(((.03,.01),(-.03,0),(0,.03),(0,-.03),(.045,-.02))):tup([(x,y,-.8),(x*1.5,y*1.5,-.95-.05*(i%3))],[.024,.003],mat('kiy','#c89a62',0,.7),6)
    tup([(cos(q*.8)*.092,sin(q*.8)*.092,-.12-.22*q/50) for q in range(51)],.016,mat('sic','#c8ad84',0,.7,bump=.3),6)
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH':o.rotation_euler=(0,.62,0)
def cevher(c,tur):
    t={'demir':'#38363a','pembe':'#5a4248','kutup':'#4c5a66','upstone':'#4a3e36'}[tur];
    def yuz(o,son,rk):
        v=o['N'](2.6,8,.62,dist=1.6);f=o['rampa'](v,(.50,'#000000'),(.545,'#ffffff'));return son,o['karis'](f,rk,c)
    m=TAS(t,bump=.8,bolcek=8)
    if tur in('demir','upstone'):
        m=TAS(t,bump=.8,bolcek=8,desen=yuz);met=mat('dm',c,1,.28,purn=.12,bump=.25,bolcek=12,kir=.6,asin=.7,asinc='#ffffff' if tur=='demir' else '#ffe0a8')
        kaya(.86,m,7 if tur=='demir' else 12,13,6,.17,(1.08,.9,.86));random.seed(9)
        for i in range(15):
            a=random.uniform(0,2*pi);h=random.uniform(-.5,.75);r=math.sqrt(max(0,1-h*h))*.80;q=kaya(random.uniform(.10,.24),met,30+i,9,2,.05);q.data.shade_flat();pah(q,.008,1,12);q.location=(cos(a)*r*.98,-abs(sin(a))*r*.80,h*.74)
        if tur=='upstone':
            k=KOR('#ff5a00',1.2);random.seed(2)
            for i in range(5):
                a=random.uniform(-2.4,-.7);z=random.uniform(-.3,.4);P=[]
                for q in range(9):
                    b=a+q*.09;h=z+.10*sin(q*1.7+i)+(q-4)*.05;r=.80*math.sqrt(max(0,1-h*h));P.append((cos(b)*r*1.08,sin(b)*r*.95,h*.84))
                tup(P,lambda t:.020*sin(pi*t)+.003,k,6)
    else:
        kaya(.80,m,5,12,6,.18,(1.1,.9,.62)).location.z=-.36;g=MUCEVHER(c,hacim=(c,1.3),pur=.05) if tur=='pembe' else BUZ('#b6e6ff');random.seed(8)
        for i in range(15):
            a=random.uniform(0,2*pi);r=random.uniform(0,.46);kristal(random.uniform(.55,1.15)*(1.15-r*.9),random.uniform(.10,.19),g,(cos(a)*r,sin(a)*r*.8,-.12),(cos(a)*r*1.5,sin(a)*r*1.2-.12,1),i)
def yildiz(k,R,r,bas=pi/2):return [((R if i%2==0 else r)*cos(bas+i*pi/k),(R if i%2==0 else r)*sin(bas+i*pi/k)) for i in range(2*k)]
def daire(R,n=72):return [(R*cos(i/n*2*pi),R*sin(i/n*2*pi)) for i in range(n)]
def madalyon():
    a=ALTIN(leke=('#c08a38','#7a4c1c',5),pur=.34);levha(daire(.72),.14,a,.05)
    for R,q in((.66,.040),(.50,.018)):tup([(x,-.075,z) for x,z in daire(R)],q,a,10,kapali=True)
    for i in range(24):t=i/24*2*pi;kure((cos(t)*.58,-.075,sin(t)*.58),.026,a,alt=2)
    o=levha(yildiz(8,.42,.20),.10,a,.045,1);o.location.y=-.08;kure((0,-.12,0),.13,DEMIR(),(1,.6,1));L=[(-.05,-.20,.0)]
    for s in(-1,1):b=levha([(-.045,-.44),(.045,-.44),(.05,.30),(0,.50),(-.05,.30)],.05,CELIK(),.02,1);yer(b,(0,-.155,0),(0,s*.72,0))
    kure((0,-.18,0),.10,mat('r','#b8261c',0,.2,coat=1,sss=.2),(1,.6,1));tup([(cos(t/20*2*pi)*.10,0,.80+sin(t/20*2*pi)*.10) for t in range(20)],.032,a,10,kapali=True);zincir(bez([(-.62,.05,1.28),(-.34,0,1.10),(0,-.02,.88),(.34,0,1.10),(.62,.05,1.28)],40),DEMIR(),.062,.019)
def muhur():
    m=mat('mum','#6c100c',0,.32,sss=.35,sssr=(.6,.08,.04),coat=.7,coatr=.12,bump=.15,bolcek=6,kir=.7,kirr='#1c0202');random.seed(6);L=[((.80+.035*sin(5*t+1)+.04*sin(3*t))*cos(t),(.80+.035*sin(5*t+1)+.04*sin(3*t))*sin(t)) for t in [i/120*2*pi for i in range(120)]];levha(L,.26,m,.12,6);tup([(x,-.125,z) for x,z in daire(.58)],.055,m,12,kapali=True)
    d=mat('mum2','#6e100c',0,.30,sss=.3,coat=.7,coatr=.12,kir=.6);o=levha(daire(.55),.03,d,.01);o.location.y=-.12
    # tuğ ve çapraz kılıç kabartması
    for s in(-1,1):b=levha([(-.05,-.42),(.05,-.42),(.05,-.28),(.14,-.28),(.14,-.21),(.05,-.21),(.045,.30),(0,.46),(-.045,.30),(-.05,-.21),(-.14,-.21),(-.14,-.28),(-.05,-.28)],.07,m,.03);yer(b,(0,-.15,0),(0,s*.70,0))
    k=levha(yildiz(6,.17,.09),.09,m,.03);k.location.y=-.18
    r=mat('krd','#b88a3a',0,.45,sheen=.5,desen=orgu(120,.6),kir=.6)
    for s in(-1,1):
        P=bez([(s*.16,.10,-.55),(s*.24,.06,-.95),(s*.34,.12,-1.28)],14);vs=[];fs=[]
        for i,p in enumerate(P):vs+=[p+V((-.12,0,0)),p+V((.12,.03,0))]
        for i in range(len(P)-1):fs.append((2*i,2*i+1,2*i+3,2*i+2))
        degis(ag(vs,fs,r),'SOLIDIFY',thickness=.02)
def kristaller(c,koyu=False,tohum=3):
    b=BUZ(c) if not koyu else MUCEVHER(c,ior=1.4,hacim=(c,1.5),pur=.06,emis=.25);random.seed(tohum);kristal(1.85,.34,b,(0,0,-.95),(.12,-.05,1),tohum)
    for i in range(9):a=i/9*2*pi+.2;h=random.uniform(.65,1.25);kristal(h,random.uniform(.14,.23),b,(cos(a)*.22,sin(a)*.22,-.95),(cos(a)*.75,sin(a)*.6,1.0),tohum*10+i)
    kaya(.50,TAS('#46545f' if not koyu else '#3a3f58'),8,9,5,.2,(1.15,1,.36)).location.z=-.95
    if koyu:
        for i in range(3):
            k=KOR('#6a90ff',2);tup([(.02+.05*sin(z*3+i),-.05,-.6+z*.13+i*.02) for z in range(9)],lambda t:.016*sin(pi*t)+.002,k,6)
def kalp():
    # donmuş et rengi kalp, üstü buz kabuk ve kristal
    me=bpy.data.metaballs.new('mb');me.resolution=.04;me.render_resolution=.04;mo=bpy.data.objects.new("mb",me);bpy.context.scene.collection.objects.link(mo)
    for x,y,z,r in((-.25,0,.28,.52),(.27,0,.24,.50),(0,-.03,-.05,.55),(.05,0,-.38,.40),(.10,0,-.66,.26)):e=me.elements.new();e.co=(x,y,z);e.radius=r*1.45
    bpy.context.view_layer.update();M=bpy.data.meshes.new_from_object(mo.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(mo);M.materials.clear()
    et=mat('et','#7a1420',0,pur=.22,sss=.25,sssr=(.6,.08,.06),coat=1,coatr=.05,bump=.55,bolcek=5,bd=.04,kir=.8,kirr='#1a0206',leke=('#8e1c28','#3a1a4a',2.6));o=nesne(M,et);D=mat('dm','#7c3a52',0,pur=.25,coat=1,coatr=.06,sss=.2,sssr=(.5,.1,.15),leke=('#94506a','#3a2a5a',4),bump=.3,bolcek=8,kir=.6)
    for p,q,r in(((-.12,-.05,.62),(-.42,-.02,1.10),.14),((.12,.0,.62),(.16,.0,1.18),.18),((.36,.05,.52),(.68,.05,.94),.11)):
        P=bez([p,(V(p)+V(q))/2+V((.03,0,.04)),q],14);tup(P,lambda t,r=r:r*(1-.14*t),D,22);y=(P[-1]-P[-2]).normalized();u=y.orthogonal().normalized();w=y.cross(u);tup([V(q)+(u*cos(t)+w*sin(t))*r*.80 for t in [i/18*2*pi for i in range(18)]],.038,D,10,kapali=True);tup([V(q)+y*.004,V(q)+y*.012],r*.66,mat('dl','#16040a',0,pur=.4),18)
    def yz(a,z,e=.008):
        h=o.ray_cast(V((a,-3,z)),V((0,1,0)));return h[1]+V((0,-e,0)) if h[0] else None
    for G,r in(([(0,.55),(-.12,.2),(-.05,-.1),(.04,-.4),(.09,-.70)],.032),([(-.12,.2),(-.34,.10),(-.50,-.02)],.022),([(-.05,-.1),(-.24,-.26),(-.34,-.44)],.020),([(.02,.28),(.24,.12),(.46,.10)],.022),([(.04,-.3),(.24,-.22),(.40,-.10)],.018)):
        P=[yz(p.x,p.y) for p in bez([(x,z,0) for x,z in G],24)];P=[p for p in P if p]
        if len(P)>3:tup(P,lambda t,r=r:r*(1-.7*t),D,8)
    b=BUZ('#c4eaff');random.seed(12)
    for i in range(24):# buz alttan yukarı sarar
        a=random.uniform(-.62,.62);z=random.uniform(-.92,-.05 if abs(a)<.3 else .30);p=yz(a*(.55 if z<-.4 else 1),z,-.06)
        if p:kristal(random.uniform(.26,.52),random.uniform(.07,.13),b,p,(p.x*1.5+random.uniform(-.2,.2),-.75,random.uniform(-.7,.5)),i)
    kr=mat('kar','#eaf4fb',0,pur=.7,sss=.4,sssr=(.3,.4,.5),bump=.6,bolcek=20)
    for x,z,r in((-.30,.60,.17),(-.10,.66,.12),(.44,.50,.14),(-.48,.42,.11)):
        p=yz(x,z,.0)
        if p:kaya(r,kr,int(r*100),3,4,.12,(1.4,1,.5)).location=p+V((0,.05,.04))
def akce():
    a=ALTIN(pur=.26);random.seed(3)
    def para(p,r):
        o=[levha(daire(.42),.085,a,.025)];o.append(tup([(x,-.042,z) for x,z in daire(.365)],.020,a,8,kapali=True));y=levha(yildiz(8,.25,.11),.04,a,.018,1);y.location.y=-.045;o.append(y);z=kure((0,-.05,0),.07,a,(1,.6,1),3);M=Matrix.Translation(p)@r.to_matrix().to_4x4()
        for q in o:q.matrix_world=M@q.matrix_basis
    from mathutils import Euler as Eu
    for k,(x,y,n) in enumerate(((-.42,.12,4),(.40,.22,6),(.0,-.32,3),(.02,.55,7))):
        for i in range(n):para((x+random.uniform(-.03,.03),y+random.uniform(-.03,.03),-.6+i*.092),Eu((-pi/2+random.uniform(-.05,.05),0,random.uniform(0,3)),'XYZ'))
    para((-.62,-.52,-.32),Eu((-.45,.2,-.25)));para((.62,-.50,-.30),Eu((-.35,-.4,.35)))
IS={
 'mz_tavsan':(lambda:rulo('#6e4a28','#b59468'),(-.55,-1,.42),.25),'mz_tavdis':(tavdis,(-.25,-1,.15)),'mz_yun':(lambda:yun('#a89c84'),(0,-1,.35)),'mz_tilki':(lambda:kuyruk('#c8601e'),(0,-1,.1)),
 'mz_domuz':(lambda:(dis('#e0cd9e',egri=.95,kalin=.25,p=(-.22,0,0),ry=.0),dis('#d6c090',egri=.95,kalin=.21,p=(.36,.28,.1),s=.84,ry=-.1)),(0,-1,.15)),'mz_geyik':(lambda:boynuz('#a8957a'),(0,-1,.1)),
 'mz_kurt':(lambda:(dis('#e9e4d6',egri=.55,kalin=.22,p=(-.3,0,.05),ry=.14),dis('#ded6c2',egri=.55,kalin=.17,p=(.34,.2,.16),s=.76,ry=-.12)),(0,-1,.15)),'mz_ayi':(lambda:pence('#5a3820'),(0,-1,.12)),
 'mz_kaplan':(lambda:post('#b4560f','#d08030','#0a0503',boy=.075),(0,-1,.25)),'mz_orman':(lambda:oz('#7dff5a','orman'),(0,-1,.18)),'mz_hudut':(lambda:parca('#b48aff'),(-.35,-1,.18)),
 'mz_kumas':(lambda:kumas('#7a4f34'),(-.2,-1,.35)),'mz_bicak':(lambda:bicak(True),(-.3,-1,.15),.75),'mz_okucu':(okucu,(-.25,-1,.2)),'mz_demir':(lambda:cevher('#9aa0aa','demir'),(0,-1,.4)),
 'mz_madalyon':(madalyon,(-.3,-1,.15)),'mz_muhur':(muhur,(-.25,-1,.2)),'mz_kizil':(lambda:top_kumas('#8e0806'),(.55,-1,.62)),'mz_deri':(lambda:post('#7a4a28','#7a4a28',deri=True),(-.25,-1,.25)),
 'mz_silah':(lambda:bicak(False),(-.3,-1,.15),.75),'mz_gulcan':(lambda:cevher('#ff4f8a','pembe'),(0,-1,.35)),'frost':(lambda:kristaller('#a8defc'),(0,-1,.2)),'mz_dpence':(lambda:pence('#9cc0d8',True),(0,-1,.12)),
 'mz_kpost':(lambda:post('#8c9cab','#d8e4ee',boy=.11),(0,-1,.25)),'mz_bdis':(lambda:(dis(m=BUZ('#bfe8ff',trans=.75,bump=.2),egri=.8,kalin=.27,p=(-.2,0,0)),dis(m=BUZ('#bfe8ff',trans=.75,bump=.2),egri=.8,kalin=.2,p=(.4,.25,.1),s=.8)),(0,-1,.15)),
 'mz_dboynuz':(lambda:boynuz('#8fa8b8',True),(0,-1,.1)),'mz_ayaz':(lambda:oz('#5ac8ff','ayaz'),(0,-1,.18)),'mz_bzirh':(bzirh,(-.45,-1,.2)),'mz_kadimb':(lambda:kristaller('#5a7cff',True,5),(0,-1,.2)),'mz_kalp':(kalp,(-.15,-1,.1)),
 'mz_kutup':(lambda:cevher('#b4e6ff','kutup'),(0,-1,.35)),'mz_ag':(ipek,(-.2,-1,.35),.45),'upstone':(lambda:cevher('#d08a48','upstone'),(0,-1,.4)),'akce':(akce,(0,-1,.75))}

ISIK=(.12,170)
