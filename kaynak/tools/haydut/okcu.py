from kit import *
import time;t0=time.time()
S=sahne()
K=Kisi(dict(kas=1.,kilo=.58,yas=.34),{'eyebrows/eyebrows-angle-down':.7,'chin/chin-width-incr':.4,'chin/chin-prominent-incr':.25,'nose/nose-scale-horiz-incr':.35,'cheek/l-cheek-bones-incr':.7,'cheek/l-cheek-volume-decr':.45,'eyes/l-eye-height2-incr':.55,'head/head-square':.25,'head/head-age-incr':.35,'armslegs/l-lowerarm-muscle-incr':.35,'armslegs/l-upperarm-shoulder-muscle-incr':.3,'mouth/mouth-angles-down':.35,'neck/neck-scale-horiz-incr':.3},kes=.62,c='94694f',dov=d_kabile,kir=.32,kirli=.9,iz=True)
V0=K.V0;rng=np.random.default_rng(4)
# ---- malzemeler
kumas=boya('pantolon','2c211a','3d2f25',6,(.80,.95),0,.45,300,140,kirm=.45,sheen=.15);kizil=boya('kizil','571612','7a231b',7,(.82,.95),0,.5,300,120,kirm=.40,sheen=.2);deri=boya('deri','2f1d12','4e3220',9,(.42,.72),0,.8,260,0,'120b07',.5,'8a6440');deri2=boya('deri2','3d2717','5d3e27',9,(.45,.75),0,.8,240,0,'120b07',.45,'97714a');demir=boya('tunc','6d5530','8c6f41',14,(.28,.55),1,.4,200,0,'17110a',.5,'d8b878',pas=None);ip=boya('ip','6b5a44','8d7a5e',10,(.8,.95),0,.8,400,0,kirm=.4)
# ---- şalvar: gövdeden kopyalanır, şişirilir, kumaş simülasyonuyla dökülür
bel,paca=1.05,-5.35
u,F,U=K.bolge(lambda c:paca<c[1]<bel and abs(c[0])<3.2);y=V0[u][:,1]
def bol(y): return np.interp(y,[-5.5,-5.0,-4.2,-2.2,-.6,.4,1.0],[.012,.050,.080,.060,.036,.018,.012])
P=K.V[u]+K.N[u]*bol(y)[:,None]
sal=ekle('salvar',P,F,U,kumas)
g=sal.vertex_groups.new(name='pin');uy=np.unique(np.round(y,3))
e_={}
for f in F:
    for a,b in zip(f,f[1:]+f[:1]): k=(min(a,b),max(a,b));e_[k]=e_.get(k,0)+1
kn_=set(v for k,c in e_.items() if c==1 for v in k) # açık kenarlar: bel ve paça
for i in range(len(P)): g.add([i],1. if i in kn_ else (.35 if y[i]>.60 or y[i]<-5.15 else 0.),'REPLACE')
sb=sal.modifiers.new('s','SUBSURF');sb.levels=sb.render_levels=2;bpy.context.view_layer.objects.active=sal;sal.select_set(True);bpy.ops.object.modifier_apply(modifier='s')
Q=np.array([v.co for v in sal.data.vertices]);cx=K.j('l-knee')
zb=C3(np.array([[0,0,0]]))[0,2]
yb=np.interp(Q[:,2],np.sort(K.V[u][:,2]),np.sort(y)) # kabaca rest yüksekliği
co=K.ob.modifiers.new('c','COLLISION');K.ob.collision.thickness_outer=.004;K.ob.collision.cloth_friction=12
cl=sal.modifiers.new('cl','CLOTH');q=cl.settings;q.quality=7;q.mass=.35;q.tension_stiffness=12;q.compression_stiffness=12;q.shear_stiffness=4;q.bending_stiffness=.35;q.shrink_min=-.11;q.vertex_group_mass='pin';q.pin_stiffness=1.;cl.collision_settings.distance_min=.004;cl.collision_settings.collision_quality=3
for f in range(1,46): S.frame_set(f)
dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(sal.evaluated_get(dg));sal.modifiers.clear();sal.data=me;me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));q=sal.modifiers.new('k','SOLIDIFY');q.thickness=.003;sal.modifiers.new('s','SUBSURF').render_levels=1
K.ob.modifiers.clear();S.frame_set(1);print('salvar',time.time()-t0,len(me.vertices),flush=True)
# ---- halka parçalar: ekseni verilen uzuv çevresine şerit sarar
SB=BVHTree.FromPolygons([v.co[:] for v in sal.data.vertices],[p.vertices[:] for p in sal.data.polygons])
def kesit(c,ax,hedef,n=72,r=.4):
    """c merkezli, ax'a dik kesitte yüzeyin yarıçapları"""
    ax=ax/np.linalg.norm(ax);x=np.cross(ax,[0,1,0]);x/=np.linalg.norm(x);z=np.cross(x,ax);a=np.linspace(0,2*np.pi,n,endpoint=False);D=np.cos(a)[:,None]*z+np.sin(a)[:,None]*x;R=[]
    for d in D:
        m=0
        for T in hedef:
            h=T.ray_cast(Vector(c+d*r),Vector(-d),r)
            if h[0] is not None: m=max(m,r-h[3])
        R.append(m)
    R=np.array(R);k=R>0;R=np.where(k,R,R[k].mean() if k.any() else .05);return R,D
from scipy.ndimage import gaussian_filter1d as gf
def serit(ad,cs,axs,off,mt,hedef,kal=.004,sm=1.5,kab=None,sub=1,r=.4):
    P=[]
    for i,(c,ax) in enumerate(zip(cs,axs)): R,D=kesit(np.array(c),np.array(ax),hedef,72,r);R=gf(R,sm,mode='wrap');o=(off[i] if np.ndim(off) else off);P.append(c+D*(R+o+(kab(i/(len(cs)-1),np.linspace(0,1,len(R),endpoint=False)) if kab else 0))[:,None])
    V,F,U=izgara(np.array(P),True);ob=ekle(ad,V,F,np.array(U)*[8,1],mt);q=ob.modifiers.new('k','SOLIDIFY');q.thickness=kal;q.offset=1;q2=ob.modifiers.new('b','BEVEL');q2.width=.0012;q2.segments=2;q2.limit_method='ANGLE';ob.modifiers.new('s','SUBSURF').render_levels=sub;return ob,np.array(P)
B=K.bvh;hip=K.j('pelvis');up=np.array([0,0,1.])
zw=K.V[u][y>.85][:,2].mean();wc=np.array([0,hip[1]*.5,zw])
n=10;serit('kemer',[wc+up*z for z in np.linspace(-.030,.032,n)],[up+[0,-.06,0]]*n,.006,deri,[B,SB],.006)
serit('kusak',[wc+up*z for z in np.linspace(.024,.066,8)],[up+[0,-.06,0]]*8,.003,kizil,[B,SB],.004,kab=lambda v,h:.005*np.abs(np.sin(v*np.pi*3+h*9)))
# toka
R,D=kesit(wc,up+np.array([0,-.06,0]),[B,SB]);f0=wc+D[np.argmin(D[:,1])]*(R[np.argmin(D[:,1])]+.013)
a=np.linspace(0,2*np.pi,49)[:-1];tk=[]
for r,d in ((.0,.010),(.012,.009),(.020,.006),(.026,.008),(.032,.007),(.035,.0)): tk.append(np.stack([f0[0]+np.cos(a)*r*1.15,f0[1]-d+0*a,f0[2]+np.sin(a)*r],1))
V,F,U=izgara(np.array(tk),True);ekle('toka',V,F,U,demir).modifiers.new('s','SUBSURF').render_levels=2
# sarkan kuşak ucu
for (dx,l,w,ph) in ((-.045,.34,.032,0.),(-.012,.27,.028,1.3)):
    t=np.linspace(0,1,40)[:,None];q=np.linspace(-1,1,14)[None];X=f0[0]+dx+q*w*(.55+.45*t**.4)+.012*np.sin(t*4+ph);Z=f0[2]-.008-l*t+.0*q;Yy=f0[1]-.012-.018*np.sin(np.pi*np.clip(t*1.1,0,1))+.010*np.sin(q*4.4+t*3+ph)*ss(0,.25,t)
    P=np.stack(np.broadcast_arrays(X,Yy,Z),-1)
    for i in range(40):
        for j in range(14):
            h=SB.ray_cast(Vector((P[i,j,0],-1,P[i,j,2])),Vector((0,1,0)),2)
            if h[0] is not None: P[i,j,1]=min(P[i,j,1],h[0][1]-.006-.004*(1+np.sin(j*1.3+ph)))
    P[...,1]=gf(P[...,1],2,axis=0,mode='nearest');V,F,U=izgara(P);o=ekle('uc',V,F,U,kizil);k=o.modifiers.new('k','SOLIDIFY');k.thickness=.0025;o.modifiers.new('s','SUBSURF').render_levels=1
# ---- boyun bezi: kalın, bükülmüş iki tur
nk=K.j('neck');
for tur,(dz,rr,th,sd) in enumerate(((-.030,1.30,.034,1),(.006,1.02,.028,5))):
    na=130;nb=28;a=np.linspace(0,2*np.pi,na,endpoint=False);b=np.linspace(0,2*np.pi,nb,endpoint=False);c=np.array([0,nk[1]-.004,nk[2]+dz])
    ax=up+np.array([0,-.32,0]);R,D=kesit(c,ax,[B],na,.115);R=gf(np.minimum(R,.088),5,mode='wrap');P=np.zeros((na,nb,3));axn=ax/np.linalg.norm(ax)
    for i in range(na):
        t_=th*(1+.16*np.sin(a[i]*3+sd)+.10*np.sin(a[i]*7+sd*2));fold=1+.16*np.sin(b*5+a[i]*2.6+sd)+.09*np.sin(b*9-a[i]*4+sd)+.05*np.sin(b*14+a[i]*9);P[i]=c+D[i]*(R[i]+t_*.62)+(np.cos(b)*t_*.78*fold)[:,None]*D[i]+(np.sin(b)*t_*1.0*fold)[:,None]*axn
    i=np.arange(na*nb).reshape(na,nb);F=[(i[r,k],i[(r+1)%na,k],i[(r+1)%na,(k+1)%nb],i[r,(k+1)%nb]) for r in range(na) for k in range(nb)];U=[p for r in range(na) for k in range(nb) for p in ((r/na*9,k/nb*2),((r+1)/na*9,k/nb*2),((r+1)/na*9,(k+1)/nb*2),(r/na*9,(k+1)/nb*2))];ekle('atki',P.reshape(-1,3),F,U,kizil).modifiers.new('s','SUBSURF').render_levels=2
print('bez',time.time()-t0,flush=True)
# ---- bileklikler, kol bandı, baldır sargısı, çarık
for sd in 'lr':
    el,wr=K.j(f'{sd}-elbow'),K.j(f'{sd}-hand');ax=wr-el;L_=np.linalg.norm(ax);T=np.linspace(.44,.93,14);serit('bilek',[el+ax*t for t in T],[ax]*14,[.004+.004*(x-.5)**2*4 for x in np.linspace(0,1,14)],deri,[B],.004,1.,r=.085)
    for t in (.50,.86): serit('bant',[el+ax*(t+d) for d in (-.022,-.008,.008,.022)],[ax]*4,.0095,deri2,[B],.003,1.,r=.085)
    for t in (.62,.70,.78):
        R,D=kesit(el+ax*t,ax,[B],60,.085);p=el+ax*t+D*(gf(R,1,mode='wrap')+.0105)[:,None];cu=[];an=ax/L_
        for w_ in np.linspace(0,2*np.pi,9)[:-1]: cu.append(p+D*(np.cos(w_)*.0022)+an*(np.sin(w_)*.0022))
        V,F,U=izgara(np.array(cu+[cu[0]]),True);ekle('ip',V,F,U,ip)
    sh=K.j(f'{sd}-shoulder');ax=el-sh;serit('pazu',[sh+ax*t for t in np.linspace(.60,.68,6)],[ax]*6,.003,kizil,[B],.003,1.,kab=lambda v,h:.002*np.abs(np.sin(v*9+h*14)),r=.085)
    kn,an_=K.j(f'{sd}-knee'),K.j(f'{sd}-ankle');ax=an_-kn;nn=26
    serit('sargi',[kn+ax*t for t in np.linspace(.36,.99,nn)],[ax+np.array([.03,.05,0])]*nn,.004,deri2,[B],.003,1.2,kab=lambda v,h:.0055*(((v*8+h)%1)),sub=2,r=.105)
    serit('paca',[kn+ax*t for t in np.linspace(.33,.385,6)],[ax]*6,.004,deri,[B,SB],.004,1.5,r=.105)
o,_=K.kabuk('carik',lambda c:c[1]<-7.0,lambda v:.006+.006*ss(-7.9,-8.1,v[:,1]),deri,.003,14,2)
# ---- saç: tepeye taranmış kartlar + topuz
sacm=sac_mat('sac',('0c0a09','3a2c22'),90,3);kep=boya('sackep','0b0908','16110d',30,(.45,.6),0,.6,200)
tb=K.V[np.argmax(K.V[:K.nb,2])].copy();tb=np.array([0,tb[1]+.028,tb[2]+.004]) # topuz kökü
sf2=lambda c: c[1]>6.2 and abs(c[0])<1.4 and c[1]>sac_cizgi(c[0],c[2])+.02
K.kabuk('sackep',lambda c:c[1]>6.2 and abs(c[0])<1.4 and c[1]>sac_cizgi(c[0],c[2])+.10,.0014,kep,.0004,4,1)
ku=[c for c in K.fc[[i for i,c in enumerate(K.fc) if sf2(c) and c[1]>6]]]
kf=[i for i,c in enumerate(K.fc) if sf2(c) and c[1]>6];cent=np.array([K.V[K.F[i]].mean(0) for i in kf]);L=[]
ix=rng.choice(len(cent),900)
for i in ix:
    p=cent[i]+rng.normal(0,.004,3);yol=[];n=12;hedef=tb+np.array([rng.normal(0,.006),rng.normal(0,.006),0]);tt=np.linspace(0,min(1,.55+rng.random()*.6),n)
    for t in tt:
        q=p+(hedef-p)*t;q=q+up*.05*np.sin(np.pi*t)*np.linalg.norm(hedef-p)/.15;s_,nn=K.yuzey(q,.0045+.004*t+rng.random()*.002);yol.append(s_*(1-ss(.85,1,t))+hedef*ss(.85,1,t))
    y_=np.array(yol);y_=gf(y_,1.,axis=0,mode='nearest');T_=np.gradient(y_,axis=0);nn=np.array([K.yuzey(q)[1] for q in y_]);x=np.cross(T_,nn);x/=np.linalg.norm(x,axis=1,keepdims=True)+1e-9;L.append((y_,x,np.full(n,.009+.004*rng.random())))
kartlar('sac',L,sacm)
L=[]
for i in range(130): # topuz: yukarı kıvrılıp düğüme dönen tutamlar
    a=rng.uniform(0,2*np.pi);R_=.022+.010*rng.random();n=14;t=np.linspace(0,1,n);w_=a+t*(2.4+rng.random());h=.004+.040*np.sin(np.pi*t*.92)*(.7+.5*rng.random());r=R_*np.sin(np.pi*np.clip(t*.94+.06,0,1))**.6;y_=tb+np.stack([np.cos(w_)*r,np.sin(w_)*r+.006,h],1);T_=np.gradient(y_,axis=0);o_=y_-(tb+[0,.006,.018]);x=np.cross(T_,o_);x/=np.linalg.norm(x,axis=1,keepdims=True)+1e-9;L.append((y_,x,np.full(n,.0075)))
for i in range(26): # dağınık uçlar
    a=rng.uniform(0,2*np.pi);n=10;t=np.linspace(0,1,n);l=.035+.03*rng.random();d=np.array([np.cos(a)*.8,np.sin(a)*.6+.5,.9]);y_=tb+[0,.006,.03]+d*l*t[:,None]+np.array([0,.3,-1])*(l*t**2)[:,None]*1.0;T_=np.gradient(y_,axis=0);x=np.cross(T_,[0,0,1.]);x/=np.linalg.norm(x,axis=1,keepdims=True)+1e-9;L.append((y_,x,.006*(1-.6*t)))
kartlar('topuz',L,sacm)
V,F,U=izgara(np.array([np.stack([tb[0]+np.cos(a)*r,tb[1]+.004+np.sin(a)*r,np.full(48,tb[2]+z)],1) for a in [np.linspace(0,2*np.pi,49)[:-1]] for r,z in ((.017,-.002),(.021,.002),(.022,.008),(.019,.012))]),True);ekle('sacbag',V,F,U,kizil).modifiers.new('k','SOLIDIFY').thickness=.003
# ---- kaş, bıyık, sakal tutamları
br=sac_mat('sakal',('0d0a08','2e2119'),46,8);L=[]
yz=[(i,c) for i,c in enumerate(K.fc) if c[2]>.3 and 6.0<c[1]<7.1 and abs(c[0])<1.0]
def yolla(c0,dn,l,w,n=7,kal=.002):
    p,nn=K.yuzey(c0,kal);y_=[p]
    d=dn/np.linalg.norm(dn)
    for k in range(1,n):
        q=y_[-1]+d*l/(n-1);s_,m_=K.yuzey(q,kal+.010*(k/(n-1))**1.3);y_.append(s_ if np.linalg.norm(s_-q)<.02 else q);d=d+np.array([0,0,-.10]);d/=np.linalg.norm(d)
    y_=np.array(y_);T_=np.gradient(y_,axis=0);x=np.cross(T_,nn);x/=np.linalg.norm(x,axis=1,keepdims=True)+1e-9;return (y_,x,w*(1-.35*np.linspace(0,1,n)))
ce=[];
for i,c in yz:
    a=abs(c[0]);ust=6.58+.36*float(ss(.40,.85,a)) # sakal üst çizgisi
    if c[1]<ust and c[1]>6.05 and not(a<.10 and c[1]>6.62): ce.append(i)
for i in rng.choice(ce,560):
    c=K.V[K.F[i]].mean(0)+rng.normal(0,.0025,3);sx=np.sign(c[0]);L.append(yolla(c,np.array([sx*.10+rng.normal(0,.12),-.42,-1.]),.020+.012*rng.random()*(abs(c[0])<.035)+.008*rng.random(),.0050))
ms=K.V[:K.nb][(np.abs(V0[:K.nb,0])<.40)&(V0[:K.nb,1]>6.785)&(V0[:K.nb,1]<6.90)&(V0[:K.nb,2]>1.2)&(V0[:K.nb,2]<1.78)]
for i in range(130):
    c=ms[rng.integers(len(ms))]+rng.normal(0,.0012,3);sx=np.sign(c[0]) if abs(c[0])>.001 else 1;L.append(yolla(c,np.array([sx*(.55+.3*rng.random()),-.12,-.62]),.017+.008*rng.random(),.0040))
kartlar('sakal',L,br)
kb=K.V[:K.nb][(np.abs(V0[:K.nb,0])>.10)&(np.abs(V0[:K.nb,0])<.60)&(np.abs(V0[:K.nb,1]-7.46)<.055)&(V0[:K.nb,2]>.9)];L=[]
for i in range(120): c=kb[rng.integers(len(kb))]+rng.normal(0,.0012,3);sx=np.sign(c[0]);L.append(yolla(c,np.array([sx*1.,0,.30-.5*(abs(c[0])>.040)]),.010+.004*rng.random(),.0022,5,.0012))
kartlar('kas',L,br)
print('sac',time.time()-t0,flush=True)
K.ob.modifiers.new('s','SUBSURF').render_levels=2
bpy.ops.wm.save_as_mainfile(filepath='/tmp/hyd/okcu.blend')
z0,z1=K.V[:K.nb,2].min(),K.V[:K.nb,2].max();m=(z0+z1)/2;isiklar(m+.2)
cek('/tmp/hyd/c1.jpg',(1.5,-4.4,.35),(0,0,.0),88,700,1000,36);cek('/tmp/hyd/c2.jpg',(-2.2,3.9,.35),(0,0,.0),88,700,1000,28);print('r1',time.time()-t0,flush=True)
cek('/tmp/hyd/b.jpg',(.36,-1.15,z1-.12),(0,0,z1-.15),70,680,900,32);print('bitti',time.time()-t0)
