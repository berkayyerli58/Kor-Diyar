"""At koşumları: parçalar atın gerçek yüzeyine ışınla oturtulur. Birim metre (at 2.74 kat büyütülür), burun -Y, sağ +X, yukarı +Z.
   Dış varlık yok; at modeli kullanıcının Meshy dosyasıdır."""
import sys,os;K=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(K,'../ikon3d'))
from lib import *
import lib
from mathutils.bvhtree import BVHTree
OL=2.74;D='/tmp/at/'
BV=None;ATN=None;PAR={}
def hazirla(bv):
    global BV;BV=bv
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
gs=lambda x,m,s:math.exp(-((x-m)/s)**2)
def ilk(o,d,uz=1.2,son=False):
    """içten dışa ilk (ya da yakındaki son) yüzey"""
    p=V(o);d=V(d).normalized();b=None;t=0
    for _ in range(8 if son else 1):
        h=BV.ray_cast(p+d*(t+1e-4),d,uz)
        if h[0] is None:break
        r=(h[0]-V(o)).length
        if b and r-b>.16:break
        b=r;t=r
    return b
# ---- gövde ekseni ----
def gvM(y):return V((0,y,1.27+.02*sm(-.4,.3,y)))
def gov(y,a,e=0,son=False):
    """a: 0 sırt, + sağ yan, pi karın"""
    c=gvM(y);d=V((sin(a),0,cos(a)));r=ilk(c,d,.9,son);return c+d*((r or .3)+e)
def izgara(f,NU,NV,m,kal=.012,uv=True,yumus=0,ad='p',delik=None,kapaliv=False):
    """f(u,v)->nokta. uv: desen koordinatı 'p' katmanına yazılır"""
    P=[[V(f(i/NU,j/NV)) for j in range(NV+1)] for i in range(NU+1)]
    for _ in range(yumus):
        Q=[r[:] for r in P]
        for i in range(1,NU):
            for j in range(1,NV):Q[i][j]=P[i][j]*.4+(P[i-1][j]+P[i+1][j]+P[i][j-1]+P[i][j+1])*.15
        P=Q
    vs=[p for r in P for p in r];fs=[];uvs=[]
    for i in range(NU):
        for j in range(NV):
            u,w=(i+.5)/NU,(j+.5)/NV
            if delik and delik(u,w):continue
            a=i*(NV+1)+j;fs.append((a,a+1,a+NV+2,a+NV+1));uvs.append([(i/NU,j/NV),(i/NU,(j+1)/NV),((i+1)/NU,(j+1)/NV),((i+1)/NU,j/NV)])
    me=bpy.data.meshes.new(ad);me.from_pydata([tuple(v) for v in vs],[],fs);L=me.uv_layers.new(name='p');k=0
    for f_,q in zip(me.polygons,uvs):
        for li,c in zip(f_.loop_indices,q):L.data[li].uv=(c[0],1-c[1])
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    # dışa baksın: gövde merkezinden uzağa
    bm.faces.ensure_lookup_table();bm.normal_update();c=sum((v.co for v in bm.verts),V())/len(bm.verts);s=sum((f.normal.dot(f.calc_center_median()-V((0,f.calc_center_median().y,min(c.z,1.27 if c.y>-.75 else c.z-.05)))) for f in bm.faces))
    if s<0:bmesh.ops.reverse_faces(bm,faces=bm.faces)
    bm.to_mesh(me);bm.free();o=nesne(me,m,True,ad)
    if kal:degis(o,'SOLIDIFY',thickness=kal,offset=1,use_rim=True)
    return o
def kenar(P,r,m,kapali=False,seg=7,duz=(1,1)):return tup(P,r,m,seg,kapali=kapali,duz=duz)
def kayis(P,N,w,k,m):
    """yüzeyi izleyen yassı kayış: P noktalar, N dış yön"""
    P=[V(p) for p in P];vs=[];n=len(P)
    for i,p in enumerate(P):
        t=(P[min(n-1,i+1)]-P[max(0,i-1)]).normalized();nn=V(N[i]).normalized();nn=(nn-t*nn.dot(t)).normalized();s=t.cross(nn)
        for a,b in((-1,0),(-1,.7),(-.8,1),(.8,1),(1,.7),(1,0)):vs.append(p+s*a*w/2+nn*b*k)
    fs=[(6*i+j,6*i+(j+1)%6,6*i+6+(j+1)%6,6*i+6+j) for i in range(n-1) for j in range(6)]+[tuple(range(6)),tuple(range(6*n-6,6*n))];return ag(vs,fs,m)
def toka(p,n,t,m,s=.030):# prinç toka
    n=V(n).normalized();t=(V(t)-n*V(t).dot(n)).normalized();b=n.cross(t);p=V(p)+n*.014
    kenar([p+t*x*s+b*z*s*.8 for x,z in((-1,-1),(1,-1),(1.15,0),(1,1),(-1,1),(-1.15,0))],s*.16,m,True,6);kenar([p-t*s,p+t*s*1.1],s*.11,m,seg=5)
def halka(p,n,r,k,m):
    q=V(n).normalized().to_track_quat('Z','Y');kenar([V(p)+q@V((cos(a)*r,sin(a)*r,0)) for a in [i/16*2*pi for i in range(16)]],k,m,True,7)
def percin(p,n,r,m):
    n=V(n).normalized();q=n.to_track_quat('Z','Y');o=torna([(0,r*.62),(r*.5,r*.52),(r*.88,r*.28),(r,0)],m,10);o.matrix_world=Matrix.Translation(V(p))@q.to_matrix().to_4x4();return o
# ---- desenli malzeme ----
def oyma(res,renk,met,pur,kab=.6,tekrar=(1,1)):
    def f(o,son,rk):
        n,l=o['n'],o['l'];uv=n.new('ShaderNodeUVMap');uv.uv_map='p';im=n.new('ShaderNodeTexImage');im.image=bpy.data.images.load(D+res,check_existing=True);im.image.colorspace_settings.name='Non-Color';l.new(o['olc'](uv.outputs[0],(*tekrar,1)),im.inputs[0]);k=im.outputs[0];b=n.get('Principled BSDF')
        for ad,v in(('Metallic',met),('Roughness',pur)):
            x=n.new('ShaderNodeMix');x.data_type='FLOAT';l.new(k,x.inputs[0]);x.inputs[2].default_value=b.inputs[ad].default_value;x.inputs[3].default_value=v;l.new(x.outputs[0],b.inputs[ad])
        w=n.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=160;l.new(o['tc'],w.inputs['Vector']);alt=o['karis'](w.outputs[0],kar(renk,'#000000',.35),renk)
        return o['bump'](k,kab,.012,son),o['karis'](k,rk,alt)
    return f
def ikili(a,b):
    def f(o,son,rk):son,rk=a(o,son,rk);return b(o,son,rk)
    return f
def malz():
    M={}
    M['deri']=DERI('#54290f',pur=.46,bump=.30,bolcek=90,coat=.05,asin=.22,asinc='#a8703c',leke=('#653414','#2c1306',7),asinr=.006,aod=.05)
    M['deri2']=DERI('#2e130b',pur=.42,bump=.30,bolcek=90,coat=.05,asin=.22,asinc='#7a4626',leke=('#3c1a10','#120604',7),asinr=.006,aod=.05)
    M['ip']=mat('ip','#c9a26a',0,pur=.7,bump=.4,bolcek=200)
    M['pirinc']=BRONZ(asinr=.005,aod=.04,bolcek=60,leke=('#b88a46','#7a5426',12))
    M['celik']=CELIK(asinr=.006,aod=.05,bolcek=40,leke=('#8c929a','#565b63',9),desen=cekic(26,.25))
    M['celiko']=mat('celiko','#868c95',1,pur=.34,purn=.12,purs=14,kir=.8,kirr='#0b0a0a',aod=.05,asin=.7,asinr=.006,asinc='#f0f2f6',bump=.06,bolcek=50,leke=('#8f959e','#585d66',9),desen=oyma('d_metal.png','#b58a48',1,.30,.9))
    M['altin']=ALTIN(asinr=.005,aod=.04,bolcek=60)
    M['altino']=mat('altino','#b9bfc8',1,pur=.26,purn=.08,purs=14,kir=.8,kirr='#120a04',aod=.05,asin=.7,asinr=.006,asinc='#ffffff',bump=.04,bolcek=50,desen=oyma('d_metal.png','#e6b04a',1,.22,1.1))
    M['kara']=mat('kara','#2c2d33',1,pur=.34,purn=.12,purs=14,kir=.75,kirr='#030303',aod=.05,asin=.85,asinr=.006,asinc='#9aa0aa',bump=.10,bolcek=45,leke=('#34353c','#191a1e',9))
    M['karao']=mat('karao','#2a2b31',1,pur=.32,purn=.12,purs=14,kir=.75,kirr='#030303',aod=.05,asin=.85,asinr=.006,asinc='#9aa0aa',bump=.08,bolcek=45,leke=('#33343b','#17181c',9),desen=oyma('d_metal.png','#c08a34',1,.26,1.2))
    ku=lambda c,res,ip:mat('ku',c,0,pur=.86,bump=.35,bolcek=260,kir=.45,kirr=kar(c,'#000000',.85),aod=.07,leke=(c,kar(c,'#000000',.55),3),desen=oyma(res,ip,.8,.38,1.0))
    M['kece']=mat('kece','#5a4632',0,pur=.92,sheen=.2,bump=.7,bolcek=120,kir=.6,aod=.06,leke=('#6a543e','#392a1c',7),desen=oyma('d_serit.png','#a5623a',0,.85,.4,(1,1)))
    M['kadim']=ku('#063f46','d_kadim.png','#d9a848');M['lider']=ku('#5e0408','d_lider.png','#dba23e')
    M['yele']=mat('tug','#6a0408',0,pur=.6,leke=('#8a0a10','#2c0204',14),bump=.8,bolcek=60)
    return M
# ================= PARÇALAR =================
YS=(-.17,.33) # eyerin ön ve arka sınırı (gövde ekseninde)
def ortu_alt(m,pr,y0=-.26,y1=.42,a=1.35,e=.018):# eyer altı keçe
    f=lambda u,v:gov(y0+(y1-y0)*u,(2*v-1)*a*(1-.05*abs(2*u-1)**6),e+.004*sin(u*40)*sin(v*30));o=izgara(f,30,44,m,.012,yumus=2)
    C=[f(0,q/30) for q in range(31)]+[f(q/20,1) for q in range(21)]+[f(1,1-q/30) for q in range(31)]+[f(1-q/20,0) for q in range(21)];kenar([p+(p-gvM(p.y)).normalized()*.006 for p in C[::1]],.010,pr,True,6)
def eyer(M,tur):
    """1: sade deri eyer, 2: yüksek kaşlı savaş eyeri, 3: lider eyeri"""
    d=M['deri'] if tur<3 else M['deri2'];pr=M['pirinc'] if tur<2 else M['altin'] if tur==3 else M['pirinc'];y0,y1=YS;hk,ha=[(.055,.034),(.100,.066),(.115,.090)][tur-1]
    def yuk(u,q):# q: 0 sırt ortası, 1 kenar
        on=hk*gs(u,.04,.10)*(1-sm(.10,.62,q));ar=ha*gs(u,.99,.13)*(1-sm(.12,.62,q));otur=.035+.012*sm(.2,.5,u)*(1-sm(.5,.8,u))*-1;return otur*(1-sm(.75,1,q)*.55)+on+ar
    def f(u,v):
        q=abs(2*v-1);a=(2*v-1)*(.92-.10*gs(u,.0,.2)+.06*gs(u,.55,.3));y=y0+(y1-y0)*u
        p=gov(y,a*.999,.030+yuk(u,q));p.x*=1+.05*gs(u,.97,.2)*(q>.2);return p
    o=izgara(f,40,44,d,.022,yumus=1);degis(o,'SUBSURF',levels=0,render_levels=0)
    # kaş ve arka kaş kenar bağı
    for u in(0,1):kenar([f(u,.22+.56*q/28)+V((0,(-.004 if u==0 else .004),.012)) for q in range(29)],lambda t:.012+.006*sin(pi*t),pr if tur>1 else d,seg=9)
    for v in(.0,1):kenar([f(q/30,v)+V((.012*(2*v-1),0,-.004)) for q in range(31)],.008,M['ip'],seg=5)
    if tur>=2:# kaşlarda metal plaka ve perçin
        for u,b in((.015,-1),(.985,1)):
            for v in(.34,.42,.5,.58,.66):p=f(u,v);percin(p+V((0,b*.008,.012)),(p.x*.3,b,.35),.012,pr)
        halka(f(0,.5)+V((0,-.015,.02)),(0,1,.3),.030 if tur==2 else .036,.007,pr)
    # yan etekler
    for s in(-1,1):
        def g(u,v,s=s):a=.80+.98*v;y=y0+.05+(y1-y0-.13)*(u*(1-.24*v)+.10*v)-.05*v;return gov(y,s*a,.040-.008*v+.010*sin(pi*u)*(1-v))
        izgara(g,18,18,d,.014,yumus=2);C=[g(0,q/18) for q in range(19)]+[g(q/18,1) for q in range(1,19)]+[g(1,1-q/18) for q in range(1,19)];C=[p+V((s*.012,0,0)) for p in C]
        for q in range(0,len(C)-1,2):kenar([C[q].lerp(C[q+1],.1)+(V((s*.3,(y0+y1)/2,1.0))-C[q]).normalized()*.014,C[q].lerp(C[q+1],.9)+(V((s*.3,(y0+y1)/2,1.0))-C[q+1]).normalized()*.014],.0028,M['ip'],seg=4)
        # üzengi kayışı ve üzengi
        ys=y0+.16;A=[gov(ys,s*(.80+.12*k),.062) for k in range(9)];b=A[-1];B=A+[V((s*max(abs(b.x),.335),ys-.01,b.z-.07*k)) for k in range(1,4)];kayis(B,[V((s,0,.15))]*len(B),.032,.007,d);toka(B[3],(s,0,.2),(0,0,1),pr,.022);c=B[-1]+V((0,0,-.085))
        U=[(0,.085),(.032,.066),(.052,.02),(.060,-.045),(.052,-.066),(-.052,-.066),(-.060,-.045),(-.052,.02),(-.032,.066)];kenar(bez([c+V((s*.004,y,z)) for y,z in U+[U[0]]],36)[:-1],.0085,pr if tur>1 else M['celik'],True,8);kutu(tuple(c+V((0,0,-.066))),(.052,.108,.012),pr if tur>1 else M['celik'],.004)
    # kolan: karnı sarar
    for dy in((.0,) if tur==1 else (-.03,.05)):
        Y=y0+.10+dy;A=[pi*.44+(2*pi-pi*.88)*k/40 for k in range(41)];kayis([gov(Y,a,.016) for a in A],[V((sin(a),0,cos(a))) for a in A],.060 if tur==1 else .045,.008,d)
        for s in(-1,1):a=s*pi*.50;toka(gov(Y,a,.022),(s,0,0),(0,0,1),pr,.026)
# ---- baş ----
P0=V((0,-1.045,1.905));P1=V((0,-1.375,1.545));AX=(P1-P0).normalized();YN=V((0,AX.z,-AX.y));YN=YN if YN.y<0 else -YN;YN=(YN-AX*YN.dot(AX)).normalized()
def bas(s,a,e=0,son=False):
    """s: 0 tepe, 1 burun; a: 0 alın, + sağ"""
    c=P0.lerp(P1,s)-YN*.025;d=(YN*cos(a)+V((1,0,0))*sin(a));r=ilk(c,d,.4,son);return c+d*((r or .10)+e)
def basN(s,a):return YN*cos(a)+V((1,0,0))*sin(a)
def dizgin(M,tur=1):
    d=M['deri'] if tur==1 else M['deri2'];pr=M['pirinc'] if tur==1 else M['altin'];K_=lambda L,w,m=d,e=.005:kayis([bas(s,a,e) for s,a in L],[basN(s,a) for s,a in L],w,.006,m)
    lin=lambda a,b,n=14:[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)]
    for s in(-1,1):
        K_(lin((.12,s*1.05),(.42,s*1.62))+lin((.42,s*1.62),(.80,s*1.55))[1:],.024);p=bas(.82,s*1.55,.012);halka(p,(s,0,0),.036,.006,pr);toka(bas(.36,s*1.52,.010),basN(.36,s*1.52),AX,pr,.017)
        for q in(.30,.52):percin(bas(q,s*1.58,.011),basN(q,s*1.58),.010,pr)
        # gırtlak kayışı
        K_(lin((.14,s*1.15),(.34,s*2.5)),.017)
        # dizgin: gemden eyer kaşına
        a=gov(YS[0]+.0,s*.22,.13);b=V((s*.20,-.62,1.60));kayis(bez([p,V((s*.155,-1.16,1.52)),b,V((s*.17,-.34,1.62)),a],44),[V((s,0,.25))]*45,.018,.005,d)
    K_([(.17,-1.25+2.5*i/24) for i in range(25)],.028);K_([(.64,-pi+2*pi*i/44) for i in range(45)],.028)
    kenar([bas(.83,-1.5,.004),bas(.835,-1.0,.012)*.0+bas(.83,-1.5,.0)*.5+bas(.83,1.5,.0)*.5,bas(.83,1.5,.004)],.007,M['celik'],seg=8)
    for a in(-1.0,-.5,0,.5,1.0):percin(bas(.17,a,.011),basN(.17,a),.012 if a else .017,pr)
def bas_zirh(M,tur):
    """1 yarım çelik alınlık, 2 tam alınlık, 3 altın işlemeli, 4 lider (boynuzlu, tuğlu)"""
    m={1:M['celiko'],2:M['celiko'],3:M['altino'],4:M['karao']}[tur];pr=M['pirinc'] if tur<3 else M['altin'];s1={1:.58,2:.86,3:.86,4:.88}[tur]
    gen=lambda s:(1.02+.30*sm(.12,.34,s)*(1-sm(.52,.8,s)) if tur>1 else .92-.25*s)
    def f(u,v):s=.075+(s1-.075)*u;a=(2*v-1)*gen(s);return bas(s,a,.017+.010*gs(a,0,.12)*(1-.5*u)+(.010*gs(s,.30,.10)*sm(.6,1,abs(a)) if tur>1 else 0))
    goz=lambda u,v:((.075+(s1-.075)*u)-.315)**2/.0052+(abs(2*v-1)*gen(.075+(s1-.075)*u)-1.06)**2/.050<1
    izgara(f,40,40,m,.007,yumus=1,delik=goz if tur>1 else None)
    C=[f(0,q/24) for q in range(25)]+[f(q/30,1) for q in range(1,31)]+[f(1,1-q/24) for q in range(1,25)]+[f(1-q/30,0) for q in range(1,30)];kenar(C,.0075,pr,True,7)
    kenar([f(q/24,.5)+basN(0,0)*.010 for q in range(25)],lambda t:.010-.004*t,pr,seg=7)
    if tur>1:
        for s in(-1,1):# göz halkası
            G=[]
            for q in range(26):
                a=q/26*2*pi;S=.315+.078*cos(a);an=s*(1.06+.235*sin(a));G.append(bas(S,an,.022))
            kenar(G,.0085,pr,True,7)
            for q in(.52,.64,.76):percin(bas(q,s*.80,.024),basN(q,s*.80),.010,pr)
        o=levha(yildiz(8,.052,.024),.016,pr,.007,1);p=bas(.235,0,.040);o.matrix_world=Matrix.Translation(p)@(-YN).to_track_quat('Y','Z').to_matrix().to_4x4();
        n0=len(bpy.data.objects);t=tasla({2:'#3a6ad8',3:'#1fb0a4',4:'#d8180e'}[tur],.021,.026,8,m=.35,p=(0,0,0));L=[x for x in bpy.data.objects if x.location.length<1e-6 and x.data and len(x.data.vertices)==41]
        for x in L:x.matrix_world=Matrix.Translation(p+YN*.012)@YN.to_track_quat('Z','Y').to_matrix().to_4x4()
    if tur>=3:# tuğ yuvası ve tuğ
        p=bas(.085,0,.03);u=(V((0,.10,1))).normalized();o=torna([(.0,-.02),(.026,-.02),(.030,.0),(.018,.02),(.016,.055),(.026,.075),(.022,.09),(.0,.09)],pr,18);o.matrix_world=Matrix.Translation(p)@u.to_track_quat('Z','Y').to_matrix().to_4x4();random.seed(3)
        for k in range(120):
            a=random.uniform(0,2*pi);r=random.uniform(.3,1);d=V((cos(a)*.11*r,sin(a)*.09*r+.11,.02*cos(a*3)));q=p+u*.085;P=bez([q,q+u*.17+d*.30,q+u*.28+d*.9,q+u*.20+d*1.8+V((0,.08,-.10))],9);kenar(P,lambda t:.0095*(1-t)**.5+.0015,M['yele'],seg=4)
    if tur==4:# kara boynuzlar
        bo=mat('boyn','#1a1512',.1,pur=.32,coat=.5,damar=('#4a3a2c',9,(3,3,1)),damarb=.5,kir=.6,aod=.04,asin=.4,asinr=.005)
        for s in(-1,1):
            q=bas(.17,s*.62,.012);kenar(bez([q,q+V((s*.075,-.05,.055)),q+V((s*.12,-.13,.145)),q+V((s*.095,-.17,.255))],22),lambda t:.027*(1-t)**.8+.002,bo,seg=12);halka(q+V((s*.012,-.006,.010)),(s*.8,-.5,.55),.031,.0075,pr)
def boyunluk(M,m,pr,n=6):# yeleyi yarıya kadar örten kayar levhalar
    A=V((0,-1.00,1.80));B=V((0,-.60,1.52));ax=(B-A).normalized();up=V((0,-ax.z,ax.y));up=up if up.z>0 else -up;X=V((1,0,0))
    def bo(t,a,e):
        c=A.lerp(B,t);d=up*cos(a)+X*sin(a);r=ilk(c,d,.45,abs(a)<1.5);return c+d*((r or .15)+e)
    for i in range(n):
        t0=.10+i*.098;f=lambda u,v:bo(t0+.135*u,(2*v-1)*(1.38+.10*sin(pi*u)),.008+.014*u+.012*gs(v,.5,.06))
        izgara(f,6,30,m,.006,yumus=2);kenar([f(1,q/28)+up*.002 for q in range(29)],.0065,pr,seg=6)
        if i==0:kenar([f(0,q/28) for q in range(29)],.0065,pr,seg=6)
        for s in(-1,1):
            for q in(.10,.22):v=.5+s*(.5-q*.5);p=f(.55,v);percin(p+(p-A.lerp(B,t0)).normalized()*.006,(p-A.lerp(B,t0)),.009,pr)
def gogus_noktasi(h,a,e=0,son=False):
    """göğüs: a=0 tam ön, + sağ omuz; h yükseklik"""
    c=V((0,-.36,h));d=V((sin(a),-cos(a),0));r=ilk(c,d,.8,son);return c+d*((r or .3)+e)
def gogus(M,tur):
    """1 deri göğüslük, 2 çelik levha, 3 altın, 4 lider"""
    if tur==1:
        d=M['deri'];pr=M['pirinc'];A=[-1.72+3.44*i/50 for i in range(51)];H=lambda a:1.20+.05*abs(a)**1.4;P=[gogus_noktasi(H(a),a,.012) for a in A];kayis(P,[V((sin(a),-cos(a),0)) for a in A],.075,.010,d)
        for i in range(3,48,4):percin(P[i]+V((sin(A[i]),-cos(A[i]),0))*.011,(sin(A[i]),-cos(A[i]),0),.014,pr)
        for s in(-1,1):
            q=P[-1] if s>0 else P[0];L=[q,gov(-.42,s*1.35,.02),gov(-.30,s*1.0,.03),gov(-.17,s*.72,.06)];kayis(bez(L,16),[V((s,0,.4))]*17,.035,.007,d);kayis(bez([gogus_noktasi(1.27,s*.95,.014),gov(-.52,s*.95,.02),gov(-.45,s*.55,.03)],14),[V((s,0,.5))]*15,.030,.006,d)
        halka(gogus_noktasi(1.20,0,.026),(0,-1,0),.045,.009,pr);o=levha(yildiz(8,.040,.018),.012,pr,.005,1);o.location=gogus_noktasi(1.20,0,.030)
        for k in(-1,0,1):kenar([gogus_noktasi(1.165,k*.12,.024),gogus_noktasi(1.05,k*.14,.030)],lambda t:.010+.014*t,M['yele'],seg=8)
        return
    m={2:M['celiko'],3:M['altino'],4:M['karao']}[tur];pr=M['pirinc'] if tur==2 else M['altin']
    # üç büyük levha: ön ve iki omuz; altlarında kayar etek
    def lev(a0,a1,h0,h1,e,alt=0):
        f=lambda u,v:gogus_noktasi(h1-(h1-h0)*v-.045*alt*sin(pi*v)*0+(-.04*(1-abs(2*u-1)**2)*sm(.5,1,v) if a0<0<a1 else 0),a0+(a1-a0)*u,e+.022*sin(pi*u)**.6*sin(pi*min(1,v*1.05))**.6)
        izgara(f,26,20,m,.008,yumus=1);C=[f(q/20,0) for q in range(21)]+[f(1,q/16) for q in range(1,17)]+[f(1-q/20,1) for q in range(1,21)]+[f(0,1-q/16) for q in range(1,16)];kenar(C,.009,pr,True,7);return f
    f=lev(-.62,.62,1.13,1.47,.030)
    for s in(-1,1):lev(min(s*.58,s*1.62),max(s*.58,s*1.62),1.13,1.43,.022)
    for a in(-.45,-.22,.22,.45):percin(gogus_noktasi(1.425,a,.045),(sin(a),-cos(a),0),.012,pr)
    c=gogus_noktasi(1.31,0,.060)
    if tur==4:
        # lider arması: koç başlı değil, sekiz ışınlı kor armağanı
        for R_,q in((.105,.045),(.078,.034)):o=levha(yildiz(8,R_,q,pi/2 if R_>.1 else pi/2+pi/8),.018,pr,.008,1);o.location=c+V((0,-.012 if R_<.1 else 0,0))
    else:o=levha(yildiz(8,.080,.036),.018,pr,.008,1);o.location=c
    n=set(bpy.data.objects);tasla({2:'#3a6ad8',3:'#1fb0a4',4:'#d8180e'}[tur],.030,.034,10,m=.35,p=tuple(c+V((0,-.030,0))),rot=(pi/2,0,0))
    for s in(-1,1):kayis(bez([gogus_noktasi(1.38,s*1.55,.03),gov(-.36,s*1.05,.03),gov(-.17,s*.78,.06)],14),[V((s,0,.5))]*15,.036,.007,M['deri'] if tur<4 else M['deri2']);kayis(bez([gogus_noktasi(1.45,s*.55,.03),gov(-.56,s*.7,.03),gov(-.50,s*.25,.05),gov(-.50,0,.06)],14),[V((s*.6,-.2,1))]*15,.034,.007,M['deri'] if tur<4 else M['deri2'])
def sagri(M,tur):# sağrı levhaları
    m={2:M['celiko'],3:M['altino'],4:M['karao']}[tur];pr=M['pirinc'] if tur==2 else M['altin']
    for s in(-1,1):
        for i in range(4):
            y0=.40+.115*i;f=lambda u,v:gov(y0+.155*u,s*(.05+(1.28-.09*i)*v),.030+.014*(1-u)+(.0 if v<.9 else -.006));izgara(f,8,24,m,.007,yumus=2);kenar([f(1,q/24)+V((0,.003,.002)) for q in range(25)]+[],.0075,pr,seg=6);kenar([f(q/8,1) for q in range(9)],.0075,pr,seg=6)
            for v in(.30,.62,.92):p=f(.80,v);percin(p+(p-gvM(p.y)).normalized()*.009,p-gvM(p.y),.010,pr)
    kenar([gov(.39+.48*q/20,0,.050) for q in range(21)],lambda t:.016-.004*t,pr,seg=9)
def sal(M,m,pr,y0,y1,etek,dis=0,puskul=True):
    """örtü: sırttan yanlara serbest düşen kumaş. etek: alt kenar yüksekliği"""
    onk=y1<0;am0=1.05 if onk else 1.30
    def f(u,v):
        s=1 if v>=.5 else -1;q=abs(2*v-1);y=y0+(y1-y0)*u;am=am0;t=q*1.0
        if t<.52:p=gov(y,s*am*t/.52,.022)
        else:
            b=gov(y,s*am,.022);k=(t-.52)/.48;zb=etek+.045*abs(sin(u*pi*6))*(1 if dis else 0)-.05*sin(pi*u);x=abs(b.x)+.045*sin(pi*min(1,k*1.2))*(.6+.4*u)+.030*k*sin(u*24+s)+.014*sin(u*41)*k
            # bacağın üstünde kalsın
            z=b.z+(zb-b.z)*k;r=ilk(V((0,y,z)),V((s,0,0)),.6);x=max(x,(r or 0)+.022);p=V((s*x,y+.02*k*sin(u*17),z))
        return p
    o=izgara(f,46,64,m,.008,yumus=2)
    # desen: v 0..1 iki yana -> her yan 0..1
    L=o.data.uv_layers['p']
    for d in L.data:d.uv=(d.uv[0],1-abs(2*(1-d.uv[1])-1))
    for w in(0,1):
        C=[f(q/60,w) for q in range(61)];kenar([p+V((0,0,.0)) for p in C],.0085,pr,seg=6)
        if puskul:
            for q in range(1,60,3):
                p=C[q];kenar([p,p+V((0,0,-.022))],.0045,pr,seg=5);o2=kenar([p+V((0,0,-.020)),p+V((0,.002,-.045)),p+V((0,.0,-.085))],lambda t:.008+.006*t,pr,seg=7)
    for u in(0,1):kenar([f(u,q/64) for q in range(65)],.0075,pr,seg=6)

# ================= TAKIMLAR =================
def yap(M,L):
    """L: [(kural, işlev)] -> her parçanın nesnelerini kemik kuralıyla etiketler"""
    for kural,f in L:
        n=set(bpy.data.objects);f()
        for o in set(bpy.data.objects)-n:o['kural']=kural
TAKIM={
 'k1':lambda M:[('yuzey',lambda:ortu_alt(M['kece'],M['deri'])),('eyer',lambda:eyer(M,1)),('bas',lambda:dizgin(M,1))],
 'k2':lambda M:[('yuzey',lambda:ortu_alt(M['kece'],M['deri'])),('eyer',lambda:eyer(M,2)),('bas',lambda:dizgin(M,1)),('yuzey',lambda:gogus(M,1))],
 'k3':lambda M:TAKIM['k2'](M)+[('bas',lambda:bas_zirh(M,1))],
 'k4':lambda M:[('yuzey',lambda:ortu_alt(M['kece'],M['deri'])),('eyer',lambda:eyer(M,2)),('bas',lambda:dizgin(M,1)),('yuzey',lambda:gogus(M,2)),('bas',lambda:bas_zirh(M,2)),('yuzey',lambda:sagri(M,2)),('yuzey',lambda:boyunluk(M,M['celiko'],M['pirinc']))],
 'k5':lambda M:[('kumas',lambda:sal(M,M['kadim'],M['altin'],.30,.92,.98))]+TAKIM['k4'](M),
 'k6':lambda M:[('kumas',lambda:sal(M,M['kadim'],M['altin'],.30,.92,.98)),('yuzey',lambda:ortu_alt(M['kece'],M['altin'])),('eyer',lambda:eyer(M,2)),('bas',lambda:dizgin(M,2)),('yuzey',lambda:gogus(M,3)),('bas',lambda:bas_zirh(M,3)),('yuzey',lambda:sagri(M,3)),('yuzey',lambda:boyunluk(M,M['altino'],M['altin']))],
 'kl':lambda M:[('kumas',lambda:sal(M,M['lider'],M['altin'],.28,.93,.86,1)),('kumas',lambda:sal(M,M['lider'],M['altin'],-.64,-.20,.98,1)),('yuzey',lambda:ortu_alt(M['kece'],M['altin'])),('eyer',lambda:eyer(M,3)),('bas',lambda:dizgin(M,2)),('yuzey',lambda:gogus(M,4)),('bas',lambda:bas_zirh(M,4)),('yuzey',lambda:sagri(M,4)),('yuzey',lambda:boyunluk(M,M['kara'],M['altin']))]}
UCGEN={'k1':11000,'k2':15000,'k3':17000,'k4':24000,'k5':29000,'k6':32000,'kl':36000}
