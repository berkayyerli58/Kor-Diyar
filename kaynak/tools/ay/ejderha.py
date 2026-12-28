"""Ay Işığı'nın doğu ejderhası. Özgün model; bütün biçimler burada sayıyla tanımlıdır.
   python3 tools/ay/ejderha.py  →  tools/ay/ejderha.blend (düzenlenebilir kaynak) ve oyun/assets/vfx/ay_ejder.bin
   +Z yüzün baktığı yön. z>0 baş, z<0 gövde. Oyunda gövde bir eğri boyunca köşe gölgelendiricisinde bükülür. """
import bpy,bmesh,numpy as np,json,struct,os,sys,math
B=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(B,'../../../oyun/assets/vfx/ay_ejder.bin')
bpy.ops.wm.read_factory_settings(use_empty=True)
L=[] # (ad, köşeler, yüzler, ton, çene, bağ)  ton: 0 pul 1 karın 2 kemik 3 göz 4 yele/bıyık 5 ağız içi
def loft(R,n=18,us=2.0,kapa=True):
    V=[];F=[]
    for x,z,w,t,b in R: # x kayma, z, yarım en, üst, alt
        for i in range(n):
            a=2*math.pi*i/n;c,s=math.cos(a),math.sin(a);q=lambda v:math.copysign(abs(v)**(2/us),v)
            m,h=(t+b)/2,(t-b)/2;V.append((x+w*q(c),m+h*q(s),z))
    k=len(R)
    for j in range(k-1):
        for i in range(n): a,b=j*n+i,j*n+(i+1)%n;F.append((a,b,b+n,a+n))
    if kapa: F.append(tuple(range(n))[::-1]);F.append(tuple((k-1)*n+i for i in range(n)))
    return V,F
def tup(P,r,n=6,yas=1.): # eğri boyunca incelen tüp; yas: kesit basıklığı
    P=np.array(P,float);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;up=np.array([0,1,0.]);V=[];F=[]
    for p,t,q in zip(P,T,r):
        a=np.cross(up,t);a=a/(np.linalg.norm(a)+1e-9) if np.linalg.norm(a)>1e-3 else np.array([1,0,0.]);b=np.cross(t,a)
        for i in range(n): h=2*math.pi*i/n;V.append(tuple(p+a*math.cos(h)*q+b*math.sin(h)*q*yas))
    for j in range(len(P)-1):
        for i in range(n): a,b=j*n+i,j*n+(i+1)%n;F.append((a,b,b+n,a+n))
    F.append(tuple(range(n))[::-1]);F.append(tuple((len(P)-1)*n+i for i in range(n)));return V,F
def bez(P,n=9):
    P=[np.array(p,float) for p in P];o=[]
    for t in np.linspace(0,1,n):
        Q=P
        while len(Q)>1: Q=[a*(1-t)+b*t for a,b in zip(Q,Q[1:])]
        o.append(Q[0])
    return o
def kure(c,r,rot=(0,0,0)):
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=14,v_segments=9,radius=1);from mathutils import Matrix,Euler,Vector
    M=Matrix.Translation(c)@Euler(rot).to_matrix().to_4x4()@Matrix.Diagonal((*r,1));V=[tuple(M@v.co) for v in bm.verts];F=[tuple(v.index for v in f.verts) for f in bm.faces];bm.free();return V,F
def nesne(ad,parcalar):
    V=[];F=[]
    for v,f in parcalar: k=len(V);V+=v;F+=[tuple(i+k for i in q) for q in f]
    m=bpy.data.meshes.new(ad);m.from_pydata(V,[],F);m.update();o=bpy.data.objects.new(ad,m);bpy.context.scene.collection.objects.link(o)
    bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(m);bm.free();return o
def uygula(o,*mods):
    bpy.context.view_layer.objects.active=o
    for tip,ay in mods:
        m=o.modifiers.new(tip,tip)
        for k,v in ay.items(): setattr(m,k,v)
        with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o]): bpy.ops.object.modifier_apply(modifier=m.name)
def ayna(vf): v,f=vf;return [(-x,y,z) for x,y,z in v],[q[::-1] for q in f]
def cift(vf): return [vf,ayna(vf)]
KAY=[] # (nesne, ton, çene, bağ kipi, hedef yüz)
# ---- kafatası: kaynaştırılmış tek yüzey
kafa=[loft([(0,-.42,.37,.36,-.40),(0,-.15,.43,.45,-.38),(0,.10,.49,.54,-.27),(0,.32,.50,.58,-.15),(0,.52,.42,.51,-.11),(0,.70,.32,.38,-.09),(0,.90,.265,.285,-.08),(0,1.12,.25,.24,-.08),(0,1.30,.275,.255,-.09),(0,1.45,.285,.285,-.09),(0,1.57,.22,.23,-.06),(0,1.64,.10,.13,.0)],22,2.5)]
for p in (kure((.275,.495,.62),(.10,.062,.24),(.34,.26,0)),kure((.155,.262,1.46),(.088,.070,.12),(0,.3,0)),kure((.40,.05,.30),(.13,.16,.27)),kure((.34,.17,.72),(.07,.05,.20),(0,.22,0)),kure((.205,-.075,1.38),(.06,.05,.12))): kafa+=cift(p)
kafa+=[kure((0,.355,1.02),(.07,.05,.34)),kure((0,.60,.30),(.10,.09,.32))]
# kaş ve elmacık dikenleri, boynuz kökleri
kafa+=cift(tup(bez([(.34,.55,.50),(.47,.68,.32),(.60,.74,.02)],7),np.linspace(.085,.012,7)))+cift(tup(bez([(.44,.02,.30),(.62,.0,.10),(.80,.12,-.26)],7),np.linspace(.12,.012,7)))+cift(tup(bez([(.42,-.12,.22),(.56,-.20,.02),(.66,-.16,-.30)],6),np.linspace(.09,.010,6)))
k=nesne('kafa',kafa);uygula(k,('REMESH',dict(mode='VOXEL',voxel_size=.021)),('SMOOTH',dict(factor=.6,iterations=5)));KAY.append((k,0,0,'z',2600))
cene=[loft([(0,-.08,.33,-.12,-.33),(0,.14,.37,-.15,-.40),(0,.40,.335,-.17,-.37),(0,.72,.245,-.165,-.32),(0,1.05,.205,-.15,-.29),(0,1.30,.19,-.14,-.28),(0,1.44,.13,-.14,-.24),(0,1.50,.05,-.16,-.21)],20,2.4)]+cift(kure((.31,-.26,.20),(.10,.11,.20)))+[kure((0,-.31,1.34),(.09,.07,.13))]
c=nesne('cene',cene);uygula(c,('REMESH',dict(mode='VOXEL',voxel_size=.021)),('SMOOTH',dict(factor=.6,iterations=4)));KAY.append((c,0,1,'z',900))
# ---- ağız: dil, dişler
KAY.append((nesne('dil',[tup(bez([(0,-.15,.20),(0,-.10,.75),(0,-.05,1.10),(0,.02,1.34)],9),[.13,.14,.135,.125,.11,.09,.07,.045,.01],8,.35)]),5,1,'z',0))
def dis(x,y,z,h,r,yon): return tup([(x,y,z),(x*1.01,y+yon*h*.55,z-.01),(x*.98,y+yon*h,z-.05*h/.1*.3)],[r,r*.72,.002],6)
ust=[];alt=[]
for z,h in ((1.44,.16),(1.27,.085),(1.13,.10),(.98,.075),(.84,.09),(.70,.07),(.56,.06)): x=np.interp(z,[.4,.7,.95,1.2,1.45],[.36,.285,.235,.225,.215]);ust+=cift(dis(x,-.06,z,h*1.15,.026,-1))
for z,h in ((1.34,.15),(1.18,.075),(1.03,.09),(.88,.07),(.74,.08),(.60,.06)): x=np.interp(z,[.4,.7,1.05,1.35],[.30,.225,.185,.150]);alt+=cift(dis(x,-.16,z,h*1.15,.024,1))
KAY.append((nesne('ust_dis',ust),2,0,'z',0));KAY.append((nesne('alt_dis',alt),2,1,'z',0))
KAY.append((nesne('goz',cift(kure((.338,.372,.668),(.046,.050,.088),(0,.34,0)))),3,0,'z',0))
# ---- çatallı boynuz ve kulak
ana=bez([(.20,.55,.18),(.30,.86,-.06),(.34,1.02,-.52),(.58,1.42,-.98)],13);r=np.linspace(.082,.012,13)*(1+.13*np.cos(np.arange(13)*3.1))
boynuz=cift(tup(ana,r,8))+cift(tup(bez([ana[5],(.50,1.10,-.36),(.66,1.32,-.34)],7),np.linspace(.050,.008,7),7))+cift(tup(bez([ana[8],(.36,1.28,-.72),(.30,1.52,-.70)],6),np.linspace(.040,.007,6),6))
KAY.append((nesne('boynuz',boynuz),2,0,'z',0))
KAY.append((nesne('kulak',cift(tup(bez([(.42,.40,.14),(.64,.52,-.06),(.86,.50,-.40)],8),[.03,.075,.10,.10,.085,.06,.03,.004],8,.30))),4,0,'z',0))
# ---- bıyık, sakal, yele
bi=cift(tup(bez([(.25,.10,1.40),(.62,.02,1.62),(1.02,-.18,1.18),(1.06,.30,.40),(1.52,.52,-.35)],20),np.linspace(.034,.005,20),6))+cift(tup(bez([(.24,.03,1.26),(.50,-.22,1.20),(.72,-.36,.70),(.98,-.20,.15)],14),np.linspace(.022,.004,14),5))
KAY.append((nesne('biyik',bi),4,0,'z',0))
rng=np.random.default_rng(7);sak=[]
for i in range(11):
    x=(i-5)*.052;z=1.28-abs(i-5)*.11;u=.40+.22*rng.random();sak.append(tup(bez([(x,-.27,z),(x*1.5,-.27-u*.5,z-.08),(x*1.9,-.30-u,z-.36)],7),[.030,.036,.034,.028,.020,.011,.002],5,.4))
KAY.append((nesne('sakal',sak),4,1,'z',0));yele=[]
for h in range(4):
    n=9 if h<3 else 7
    for i in range(n):
        a=math.radians(-28+236*(i+.5*(h%2))/(n-.5));z=-.02-.30*h;rr=.44-.01*h;u=(.95+.45*rng.random())*(1-.10*h);kal=.22+.16*rng.random()
        c_,s_=math.cos(a),math.sin(a);yele.append(tup(bez([(rr*c_*.9,rr*s_*.9+.03,z+.05),((rr+kal)*c_,(rr+kal)*s_+.05,z-u*.30),((rr+kal*1.1)*c_,(rr+kal)*s_+.06,z-u*.72),((rr+kal*1.9)*c_,(rr+kal*1.7)*s_+.10,z-u*1.05)],8),[.050,.075,.078,.070,.056,.040,.022,.003],5,.36))
KAY.append((nesne('yele',yele),4,0,'z',0))
# ---- gövde
Z=np.concatenate([np.linspace(-.30,-6.4,58),np.linspace(-6.55,-9.0,20)]);rad=np.interp(-Z,[.3,1.2,2.6,4.4,6.4,8.0,9.0],[.385,.445,.455,.385,.255,.12,.02])
KAY.append((nesne('govde',[loft([(0,z,q,q*.98,-q*.92) for z,q in zip(Z,rad)],14,2.15)]),0,0,'z',0))
fin=[]
for z in np.arange(-1.0,-8.4,-.27):
    q=np.interp(-z,[.3,1.2,2.6,4.4,6.4,8.0,9.0],[.385,.445,.455,.385,.255,.12,.02]);h=(.30 if z>-6.4 else .26)*(.8+.35*rng.random());fin.append(tup(bez([(0,q*.90,z),(0,q+h*.55,z-.08),(0,q+h,z-.34)],5),[.075,.062,.045,.026,.002],5,2.0))
KAY.append((nesne('sirt',fin),4,0,'z',0))
kuy=[tup(bez([(0,0,-8.55),(.16*math.cos(a),.16*math.sin(a)+.02,-9.1),(.34*math.cos(a),.34*math.sin(a),-9.75),(.10*math.cos(a),.44*math.sin(a),-10.2)],8),[.03,.06,.07,.065,.052,.036,.02,.003],5,.5) for a in np.radians(np.arange(20,380,45))]
KAY.append((nesne('kuyruk',kuy),4,0,'z',0))
def bacak(z0,o,yan):
    om=np.array((.36,-.16,z0));diz=np.array((.74*o,-.42*o,z0-.34*o));bil=np.array((.70*o+.06,-.80*o-.02,z0+.16*o));P=bez([om,(om+diz)/2+np.array((.06,.06,0)),diz],5);Q=bez([diz,(diz+bil)/2+np.array((.05,0,-.04)),bil],5)
    L_=[tup(P,np.array([.20,.19,.165,.13,.115])*o,8),tup(Q,np.array([.118,.105,.085,.07,.075])*o,8)];T=[]
    for i,(dx,dz) in enumerate(((-.17,.24),(.02,.32),(.20,.24),(.05,-.22))): e=bil+np.array((dx,-.10,dz))*o;L_.append(tup(bez([bil,bil+np.array((dx*.6,.03,dz*.6))*o,e],5),np.array([.055,.05,.045,.04,.034])*o,6));T.append(tup(bez([e,e+np.array((dx*.35,.0,dz*.36))*o,e+np.array((dx*.45,-.15,dz*.44))*o],5),np.array([.036,.032,.024,.014,.002])*o,6))
    return L_,T
for ad,z0,o in (('on',-1.75,.86),('arka',-4.75,.78)):
    A_,T_=bacak(z0,o,1);KAY.append((nesne('bacak_'+ad,sum((cift(q) for q in A_),[])),0,0,z0,0));KAY.append((nesne('pence_'+ad,sum((cift(q) for q in T_),[])),2,0,z0,0))
    KAY.append((nesne('tuy_'+ad,sum((cift(tup(bez([(.70*o,-.42*o,z0-.32*o),(.86*o,-.34*o+.08*i,z0-.62*o),(1.0*o,-.30*o+.17*i,z0-(.92+.1*i)*o)],6),[.035,.05,.045,.034,.02,.003],5,.4)) for i in range(3)),[])),4,0,z0,0))
# ---- iki ayrıntı düzeyi
def topla(oran):
    P,N,A,I=[],[],[],[]
    for o,ton,cn,bag,yuz in KAY:
        d=o.copy();d.data=o.data.copy();bpy.context.scene.collection.objects.link(d);n=len(d.data.polygons);tri=sum(len(p.vertices)-2 for p in d.data.polygons)
        hed=(yuz or tri)*oran[0]
        if oran[0]<1 and o.name in('govde',): hed=tri*max(oran[0],.42)
        if hed<tri*.98: uygula(d,('DECIMATE',dict(ratio=hed/tri)))
        m=d.data;m.calc_loop_triangles()
        for p in m.polygons: p.use_smooth=True
        m.update();k=sum(len(x) for x in P)//1 if False else (len(P));V=np.array([v.co for v in m.vertices]);NN=np.array([v.normal for v in m.vertices])
        for v,q in zip(V,NN): P.append(v);N.append(q);t=ton;A.append((t,cn,v[2] if bag=='z' else bag))
        if ton==0 and o.name in('govde','kafa','cene'): # karın tonu
            for j,(v,q) in enumerate(zip(V,NN)):
                if q[1]<-.55 and (o.name!='kafa'): A[k+j]=(1,cn,A[k+j][2])
                if o.name=='kafa' and q[1]<-.5 and v[1]<-.04 and v[2]>.15: A[k+j]=(5,cn,A[k+j][2])
                if o.name=='cene' and q[1]>.6 and v[2]>.12: A[k+j]=(5,cn,A[k+j][2])
        I+=[tuple(k+i for i in t.vertices) for t in m.loop_triangles];bpy.data.objects.remove(d)
    return np.array(P,np.float32),np.array(N,np.float32),np.array(A,np.float32),np.array(I)
kat=[topla((1,)),topla((.34,))];bas=[];govde=b''
for P,N,A,I in kat:
    assert len(P)<65536;s=float(np.abs(P).max());bas.append(dict(n=len(P),i=I.size,s=s))
    govde+=np.round(P/s*32767).astype('<i2').tobytes()+np.round(A[:,2]/s*32767).astype('<i2').tobytes()
    govde+=np.round(np.clip(np.c_[N,A[:,1]],-1,1)*127).astype('i1').tobytes()+np.c_[A[:,0]].astype('u1').tobytes()
    while len(govde)%4: govde+=b'\0'
    govde+=I.astype('<u2').tobytes()
    while len(govde)%4: govde+=b'\0'
h=json.dumps(bas,separators=(',',':')).encode();h+=b' '*((4-len(h)%4)%4);open(OUT,'wb').write(struct.pack('<4sI',b'AYEJ',len(h))+h+govde)
print([(len(k[0]),len(k[3])) for k in kat],os.path.getsize(OUT)//1024,'KB')
for o in bpy.data.objects: o.rotation_euler=(math.radians(90),0,0)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(B,'ejderha.blend'),compress=True)
