# Kor Diyar ikon atölyesi: bütün modeller burada kodla üretilir, Cycles ile render edilir. Dış model veya doku kullanılmaz.
import bpy,bmesh,math,random,os,sys
from mathutils import Vector as V,Matrix,noise
pi=math.pi;sin=math.sin;cos=math.cos
KOK=os.path.dirname(os.path.abspath(__file__))
def rgb(h):
    if isinstance(h,tuple):return h if len(h)==4 else (*h,1)
    h=h.lstrip('#');f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)
    return (*[f(int(h[i:i+2],16)/255) for i in(0,2,4)],1)
def kar(a,b,t):a,b=rgb(a),rgb(b);return tuple(a[i]*(1-t)+b[i]*t for i in range(3))+(1,)
S=None
def temiz(px=288,ornek=48,poz=-.12,on=70):
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;r=S.render
    r.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=ornek;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.max_bounces=8;c.transmission_bounces=8;c.transparent_max_bounces=8;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=4
    r.resolution_x=r.resolution_y=px;r.film_transparent=True;c.film_transparent_glass=False;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';r.threads_mode='FIXED';r.threads=int(os.environ.get('IS','2'))
    S.view_settings.view_transform='AgX'
    try:S.view_settings.look='AgX - High Contrast'
    except Exception:pass
    S.view_settings.exposure=poz
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;bg=n.get('Background') or n.new('ShaderNodeBackground')
    # Stüdyo: üstte yumuşak kutu, yanlarda şerit ışık, altta koyu zemin. Metalde gerçek yansıma verir.
    tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Generated'],sp.inputs[0]);cr=n.new('ShaderNodeValToRGB');e=cr.color_ramp;e.elements[0].position=.30;e.elements[0].color=(.018,.014,.012,1);e.elements[1].position=.95;e.elements[1].color=(.62,.62,.66,1);x=e.elements.new(.55);x.color=(.10,.095,.10,1)
    m=n.new('ShaderNodeMapRange');m.inputs[1].default_value=-1;l.new(sp.outputs[2],m.inputs[0]);l.new(m.outputs[0],cr.inputs[0]);l.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.75
    alan((-3.2,-3.4,4.6),2.2,520,(1,.93,.82));alan((3.8,2.2,2.6),1.6,420,(.70,.83,1));alan((3.4,-4.2,.6),2.4,on,(1,.88,.76));alan((-3.6,2.6,.4),1.2,150,(1,.72,.45))
    return S
def alan(p,b,g,c):
    d=bpy.data.lights.new('a','AREA');d.size=b;d.energy=g;d.color=c;o=bpy.data.objects.new('a',d);S.collection.objects.link(o);o.location=p;o.rotation_euler=(V((0,0,0))-V(p)).to_track_quat('-Z','Y').to_euler();return o
def isik(p,g,c,r=.1):
    d=bpy.data.lights.new('p','POINT');d.energy=g;d.color=rgb(c)[:3];d.shadow_soft_size=r;o=bpy.data.objects.new('p',d);S.collection.objects.link(o);o.location=p;return o
def cek(yol,yon=(0,-1,.32),pay=1.06,don=0):
    """Nesneleri kadraja tam oturtur ve render eder."""
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();y=V(yon).normalized();q=y.to_track_quat('Z','Y');R=q.to_matrix()@Matrix.Rotation(don,3,'Z');iR=R.inverted();mn=[9e9]*3;mx=[-9e9]*3
    for o in S.objects:
        if o.type not in('MESH','CURVE') or o.hide_render or o.get('kadraj')==0:continue
        ev=o.evaluated_get(dg)
        try:me=ev.to_mesh()
        except Exception:continue
        if me is None:continue
        M=iR@ev.matrix_world.to_3x3();t=iR@ev.matrix_world.translation
        for v in me.vertices:
            p=M@v.co+t
            for i in range(3):mn[i]=min(mn[i],p[i]);mx[i]=max(mx[i],p[i])
        ev.to_mesh_clear()
    c=R@V([(mn[i]+mx[i])/2 for i in range(3)]);g=max(mx[0]-mn[0],mx[1]-mn[1])*pay+2.5*max([0]+[p.settings.hair_length*(.95 if not p.settings.kink_amplitude or p.settings.kink!='CURL' else .5) for o in S.objects for p in o.particle_systems])
    cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co;cd.lens=110;cd.sensor_width=36;d=g*cd.lens/36+ (mx[2]-mn[2])*.35;co.location=c+y*d;co.rotation_euler=R.to_euler()
    # Işıklar ölçeğe göre taşınır: model 2 birim kabul edilir
    k=g/2.2
    for o in S.objects:
        if o.type=='LIGHT' and o.data.type=='AREA' and not o.get('sabit'):o.location=c+(o.location*k);o.data.size*=k;o.data.energy*=k*k
    S.render.filepath=yol;bpy.ops.render.render(write_still=True);renk(yol)
KORDUZ=False
def renk(yol):
    from PIL import Image,ImageEnhance
    i=Image.open(yol).convert('RGBA');a=i.getchannel('A');r=i.convert('RGB');r=ImageEnhance.Color(r).enhance(1.22);r=ImageEnhance.Contrast(r).enhance(1.10);
    if KORDUZ:# akkor turuncu, ekran eğrisinde pembeye kaçmasın
        import numpy as np;q=np.asarray(r).astype(float);w=np.clip((q[...,0]-q[...,2]-70)/50,0,1)*np.clip((q[...,0]-170)/50,0,1);q[...,2]*=1-.75*w;q[...,1]*=1+.05*w;r=Image.fromarray(q.clip(0,255).astype('uint8'))
    i=r.convert('RGBA');i.putalpha(a);i.save(yol)
# ---------- malzeme ----------
def mat(ad='m',renk='#888888',met=0,pur=.5,**k):
    """k: bump, bolcek, trans, sss, sssr, coat, sheen, emis, eg, aniso, kir (oyuklarda koyuluk), asin (kenarda açık metal), leke, desen"""
    m=bpy.data.materials.new(ad);m.use_nodes=True;t=m.node_tree;n=t.nodes;l=t.links;b=n.get('Principled BSDF')
    def gir(ad,v):
        if ad in b.inputs:b.inputs[ad].default_value=v
    c=rgb(renk);gir('Base Color',c);gir('Metallic',met);gir('Roughness',pur)
    for a,s in (('trans','Transmission Weight'),('sss','Subsurface Weight'),('coat','Coat Weight'),('sheen','Sheen Weight'),('ior','IOR'),('aniso','Anisotropic')):
        if a in k:gir(s,k[a])
    if 'sss' in k:gir('Subsurface Radius',k.get('sssr',(.4,.2,.1)));gir('Subsurface Scale',k.get('ssss',.25))
    if 'coat' in k:gir('Coat Roughness',k.get('coatr',.08))
    if 'emis' in k:gir('Emission Color',rgb(k.get('emisr',renk)));gir('Emission Strength',k['emis'])
    tc=n.new('ShaderNodeTexCoord').outputs['Object'];son=None;rk=None
    def N(sc,det=6,ro=.6,vec=tc,dist=0):
        x=n.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=sc;x.inputs['Detail'].default_value=det;x.inputs['Roughness'].default_value=ro;x.inputs['Distortion'].default_value=dist;l.new(vec,x.inputs['Vector']);return x.outputs[0]
    def rampa(giris,*du):
        r=n.new('ShaderNodeValToRGB');e=r.color_ramp;e.elements[0].position=du[0][0];e.elements[0].color=rgb(du[0][1]);e.elements[1].position=du[-1][0];e.elements[1].color=rgb(du[-1][1])
        for p,q in du[1:-1]:e.elements.new(p).color=rgb(q)
        l.new(giris,r.inputs[0]);return r.outputs[0]
    def karis(f,a,bb,tip='MIX'):
        x=n.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type=tip
        if isinstance(f,(int,float)):x.inputs[0].default_value=f
        else:l.new(f,x.inputs[0])
        for i,v in((6,a),(7,bb)):
            if isinstance(v,(tuple,str)):x.inputs[i].default_value=rgb(v)
            else:l.new(v,x.inputs[i])
        return x.outputs[2]
    def olc(vec,s):
        x=n.new('ShaderNodeMapping');x.inputs['Scale'].default_value=s;l.new(vec,x.inputs[0]);return x.outputs[0]
    def bump(h,g,d=.02,onc=None):
        x=n.new('ShaderNodeBump');x.inputs['Strength'].default_value=g;x.inputs['Distance'].default_value=d;l.new(h,x.inputs['Height'])
        if onc:l.new(onc,x.inputs['Normal'])
        return x.outputs[0]
    rk=c
    if 'leke' in k:# renk oynaması
        a,bb,sc=k['leke'];rk=karis(rampa(N(sc,8,.65,dist=.6),(.35,'#000000'),(.68,'#ffffff')),a,bb)
    if 'damar' in k:# lif boyunca damar: (koyu, ölçek, yön)
        d,sc,y=k['damar'];h=N(sc,8,.7,olc(tc,y),1.2);rk=karis(rampa(h,(.38,'#ffffff'),(.62,'#000000')),rk,d);son=bump(h,k.get('damarb',.5),.02,son)
    if 'fres' in k:# (iç renk, kenar rengi, iç ışıma)
        lw=n.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.42;nn=N(2.6,6,.58,dist=1.4);ic=karis(rampa(nn,(.30,'#000000'),(.85,'#ffffff')),k['fres'][0],kar(k['fres'][0],k['fres'][1],.55));rk=karis(rampa(lw.outputs[1],(.18,'#000000'),(.85,'#ffffff')),ic,k['fres'][1]);l.new(rk,b.inputs['Emission Color']);gir('Emission Strength',k['fres'][2])
    if 'desen' in k:son,rk=k['desen'](dict(n=n,l=l,tc=tc,N=N,rampa=rampa,karis=karis,olc=olc,bump=bump),son,rk)
    if k.get('kir',0) or k.get('asin',0):
        ao=n.new('ShaderNodeAmbientOcclusion');ao.samples=6;ao.inputs['Distance'].default_value=k.get('aod',.16)
        if k.get('kir',0):
            f=rampa(ao.outputs[1],(.25,'#ffffff'),(.85,'#000000'));mm=n.new('ShaderNodeMath');mm.operation='MULTIPLY';mm.inputs[1].default_value=k['kir'];l.new(f,mm.inputs[0]);rk=karis(mm.outputs[0],rk,k.get('kirr','#0c0705'))
        if k.get('asin',0):
            bv=n.new('ShaderNodeBevel');bv.samples=6;bv.inputs['Radius'].default_value=k.get('asinr',.03);g=n.new('ShaderNodeNewGeometry');dp=n.new('ShaderNodeVectorMath');dp.operation='DOT_PRODUCT';l.new(bv.outputs[0],dp.inputs[0]);l.new(g.outputs['Normal'],dp.inputs[1]);f=rampa(dp.outputs['Value'],(.90,'#ffffff'),(.985,'#000000'));z=karis(N(14),f,'#000000');mm=n.new('ShaderNodeMath');mm.operation='MULTIPLY';mm.inputs[1].default_value=k['asin'];l.new(z,mm.inputs[0]);rk=karis(mm.outputs[0],rk,k.get('asinc','#e8e2d6'))
    if k.get('bump',0):son=bump(N(k.get('bolcek',18),8,.62),k['bump'],k.get('bd',.02),son)
    if k.get('purn',0):
        x=n.new('ShaderNodeMapRange');l.new(N(k.get('purs',7),6),x.inputs[0]);x.inputs[1].default_value=.3;x.inputs[2].default_value=.7;x.inputs[3].default_value=max(.03,pur-k['purn']);x.inputs[4].default_value=min(1,pur+k['purn']);l.new(x.outputs[0],b.inputs['Roughness'])
    if not isinstance(rk,tuple):l.new(rk,b.inputs['Base Color'])
    if son:l.new(son,b.inputs['Normal'])
    if 'hacim' in k:# saydam taşın içi: renk kalınlıkla koyulaşır
        o=n.get('Material Output');va=n.new('ShaderNodeVolumeAbsorption');va.inputs[0].default_value=rgb(k['hacim'][0]);va.inputs[1].default_value=k['hacim'][1];l.new(va.outputs[0],o.inputs['Volume'])
    return m
def halka(sc=26,g=.8,yon=(1,1,1)):# zincir örgü / pul dokusu
    def f(o,son,rk):
        v=o['n'].new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=sc;v.inputs['Randomness'].default_value=0;o['l'].new(o['olc'](o['tc'],yon),v.inputs['Vector']);h=o['rampa'](v.outputs['Distance'],(.1,'#000000'),(.34,'#ffffff'),(.55,'#000000'));return o['bump'](h,g,.03,son),o['karis'](o['rampa'](v.outputs['Distance'],(.36,'#000000'),(.6,'#ffffff')),rk,'#080607')
    return f
def cekic(sc=9,g=.5):# dövme metal
    def f(o,son,rk):
        v=o['n'].new('ShaderNodeTexVoronoi');v.feature='SMOOTH_F1';v.inputs['Scale'].default_value=sc;o['l'].new(o['tc'],v.inputs['Vector']);return o['bump'](v.outputs['Distance'],g,.05,son),rk
    return f
def orgu(sc=90,g=.6):# kumaş dokuma
    def f(o,son,rk):
        a=[]
        for y in ('X','Z'):
            w=o['n'].new('ShaderNodeTexWave');w.bands_direction=y;w.inputs['Scale'].default_value=sc/6;w.inputs['Distortion'].default_value=.8;o['l'].new(o['tc'],w.inputs['Vector']);a.append(w.outputs[0])
        h=o['karis'](.5,a[0],a[1]);return o['bump'](h,g,.015,son),o['karis'](o['rampa'](h,(.2,'#ffffff'),(.55,'#000000')),rk,kar(rk,'#000000',.55) if isinstance(rk,tuple) else '#1a0f0a')
    return f
def catlak(sc=5,g=.9,renk='#120c0a'):
    def f(o,son,rk):
        v=o['n'].new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=sc;o['l'].new(o['karis'](.12,o['tc'],o['N'](4)),v.inputs['Vector']);h=o['rampa'](v.outputs[0],(0,'#000000'),(.05,'#ffffff'));return o['bump'](h,g,.03,son),o['karis'](o['rampa'](v.outputs[0],(.0,'#ffffff'),(.035,'#000000')),rk,renk)
    return f
def pul(sc=22,g=.7):
    def f(o,son,rk):
        v=o['n'].new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=sc;o['l'].new(o['tc'],v.inputs['Vector']);return o['bump'](v.outputs['Distance'],-g,.03,son),o['karis'](o['rampa'](v.outputs['Distance'],(.3,'#000000'),(.75,'#ffffff')),rk,'#0a0604')
    return f
ALTIN=lambda **k:mat('altin','#e2ae4e',1,**{**dict(pur=.24,purn=.10,kir=.62,kirr='#3a1c06',asin=.6,asinc='#ffe9a8',bump=.05,bolcek=30),**k})
BRONZ=lambda **k:mat('bronz','#9a6a34',1,**{**dict(pur=.36,purn=.14,kir=.9,kirr='#170b04',asin=.7,asinc='#eec27a',bump=.10,bolcek=24,leke=('#a87338','#6a4320',5)),**k})
CELIK=lambda **k:mat('celik','#8f949c',1,**{**dict(pur=.32,purn=.14,kir=.85,kirr='#0b0a0a',asin=.6,asinc='#f2f4f8',bump=.08,bolcek=26,leke=('#9aa0a8','#5e636b',4)),**k})
GUMUS=lambda **k:mat('gumus','#c8d0da',1,**{**dict(pur=.24,purn=.10,kir=.85,kirr='#141820',asin=.6,asinc='#ffffff',bump=.05,bolcek=26),**k})
DEMIR=lambda **k:mat('demir',k.pop('renk','#33333a'),1,**{**dict(pur=.38,purn=.14,kir=.8,kirr='#050505',asin=.85,asinc='#a2a6b0',bump=.16,bolcek=20,leke=('#3c3c44','#1d1d22',5)),**k})
DERI=lambda c='#6a3f22',**k:mat('deri',c,0,**{**dict(pur=.52,purn=.12,kir=.8,kirr='#120703',asin=.45,asinc=kar(c,'#d9a878',.55),bump=.35,bolcek=46,leke=(kar(c,'#ffffff',.06),kar(c,'#000000',.5),4),coat=.12,coatr=.35),**k})
AHSAP=lambda c='#6b4020',y=(1,9,9),**k:mat('ahsap',c,0,**{**dict(pur=.55,damar=(kar(c,'#000000',.72),3.2,y),damarb=.55,kir=.85,kirr='#0c0502',asin=.35,asinc=kar(c,'#e8c090',.5),bump=.12,bolcek=30,coat=.10,coatr=.3),**k})
FILDISI=lambda c='#e2d2ac',**k:mat('fil',c,0,**{**dict(pur=.30,sss=.25,sssr=(.5,.3,.15),kir=.7,kirr='#3a2210',coat=.25,coatr=.15,bump=.10,bolcek=14,leke=(c,kar(c,'#8a6236',.55),3)),**k})
BUZ=lambda c='#a9dcf8',**k:mat('buz',c,0,**{**dict(pur=.035,trans=.72,ior=1.34,bump=.10,bolcek=3.5,fres=(kar(c,'#063f78',.80),kar(c,'#ffffff',.72),.08),coat=1,coatr=.02,asin=1,asinc='#ffffff',asinr=.03,kir=.35,kirr='#052848'),**k})
def nur(c,g=2,kn=.45):# kenara doğru eriyen ışık
    m=bpy.data.materials.new('nur');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;e=n.new('ShaderNodeEmission');e.inputs[0].default_value=rgb(c);e.inputs[1].default_value=g;t=n.new('ShaderNodeBsdfTransparent');x=n.new('ShaderNodeMixShader');w=n.new('ShaderNodeLayerWeight');w.inputs[0].default_value=kn;l.new(w.outputs[1],x.inputs[0]);l.new(e.outputs[0],x.inputs[1]);l.new(t.outputs[0],x.inputs[2]);l.new(x.outputs[0],n.get('Material Output').inputs[0]);return m
TAS=lambda c='#4a494d',**k:mat('tas',c,0,**{**dict(pur=.78,kir=.8,kirr='#080706',bump=.7,bolcek=7,bd=.05,leke=(kar(c,'#ffffff',.08),kar(c,'#000000',.6),5),asin=.3,asinc=kar(c,'#ffffff',.4)),**k})
MUCEVHER=lambda c,**k:mat('muc',c,0,**{**dict(pur=.04,trans=.55,ior=1.5,coat=1,coatr=.02,fres=(kar(c,'#000000',.70),kar(c,'#ffffff',.30),.22),asin=.8,asinc=kar(c,'#ffffff',.7),asinr=.022),**k})
FOLYO=lambda c,g=.12:mat('folyo',kar(c,'#000000',.08),1,.16,emis=g,emisr=c,bump=.05,bolcek=9)
CAM=lambda c:mat('kcam',kar(c,'#ffffff',.55),0,.0,trans=1,ior=1.45,coat=1,coatr=.0)
KOR=lambda c,g=6:mat('kor',c,0,.4,emis=g,emisr=c)
# ---------- geometri ----------
def nesne(me,m,yum=True,ad='o'):
    o=bpy.data.objects.new(ad,me);S.collection.objects.link(o)
    for x in (m if isinstance(m,list) else [m]):me.materials.append(x)
    if yum:me.shade_smooth()
    return o
def ag(vs,fs,m,yum=True):
    me=bpy.data.meshes.new('a');me.from_pydata([tuple(v) for v in vs],[],fs);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.update();return nesne(me,m,yum)
def degis(o,tip,**k):
    x=o.modifiers.new(tip,tip)
    for a,b in k.items():setattr(x,a,b)
    return o
def pah(o,g=.02,s=2,a=40):return degis(o,'BEVEL',width=g,segments=s,limit_method='ANGLE',angle_limit=math.radians(a),harden_normals=False)
def yer(o,p=(0,0,0),r=(0,0,0),s=1):
    o.location=p;o.rotation_euler=r;o.scale=(s,s,s) if isinstance(s,(int,float)) else s;return o
def tup(P,R,m,seg=14,uc=True,kapali=False,duz=(1,1)):
    """Eğri boyunca değişen kalınlıkta boru. R: sayı, liste ya da f(t)."""
    P=[V(p) for p in P];n=len(P);T=[((P[(i+1)%n]-P[i-1]) if kapali else (P[min(n-1,i+1)]-P[max(0,i-1)])).normalized() for i in range(n)]
    u=T[0].orthogonal().normalized();vs=[];fs=[]
    for i in range(n):
        if i:u=(u-T[i]*u.dot(T[i])).normalized()
        w=T[i].cross(u);t=i/(n-1);r=R(t) if callable(R) else R[i] if isinstance(R,(list,tuple)) else R
        for j in range(seg):a=j/seg*2*pi;vs.append(P[i]+u*cos(a)*r*duz[0]+w*sin(a)*r*duz[1])
    for i in range(n if kapali else n-1):
        for j in range(seg):a=i*seg+j;b=i*seg+(j+1)%seg;c=((i+1)%n)*seg;fs.append((a,b,c+(j+1)%seg,c+j))
    if uc and not kapali:fs+=[tuple(range(seg)),tuple(range((n-1)*seg,n*seg))]
    return ag(vs,fs,m)
def bez(P,n=32):
    """Catmull-Rom eğrisi"""
    P=[V(p) for p in P];P=[P[0]*2-P[1]]+P+[P[-1]*2-P[-2]];out=[];k=len(P)-3
    for i in range(n+1):
        t=i/n*k;j=min(k-1,int(t));t-=j;a,b,c,d=P[j:j+4];out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out
def torna(pr,m,seg=64,aci=2*pi,yum=True,bas=0):
    """pr: [(r,z)] dönel yüzey"""
    n=len(pr);tam=abs(aci-2*pi)<1e-6;S1=seg if tam else seg+1;vs=[(r*cos(bas+aci*j/seg),r*sin(bas+aci*j/seg),z) for r,z in pr for j in range(S1)];fs=[]
    for i in range(n-1):
        for j in range(seg):b=(j+1)%S1;fs.append((i*S1+j,i*S1+b,(i+1)*S1+b,(i+1)*S1+j))
    o=ag(vs,fs,m,yum);bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bm.to_mesh(o.data);bm.free();return o
def levha(pts,kal,m,pahg=.02,ps=3,delik=None):
    """2B çerçeveden pahlı levha, XZ düzleminde, önü -Y"""
    c=bpy.data.curves.new('l','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(0,kal/2-pahg);c.bevel_depth=pahg;c.bevel_resolution=ps
    for L in [pts]+(delik or []):
        s=c.splines.new('POLY');s.points.add(len(L)-1)
        for i,p in enumerate(L):s.points[i].co=(p[0],p[1],0,1)
        s.use_cyclic_u=True
    o=bpy.data.objects.new('l',c);S.collection.objects.link(o);dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));bpy.data.objects.remove(o);me.transform(Matrix.Rotation(pi/2,4,'X'));me.materials.clear();o=nesne(me,m);degis(o,'EDGE_SPLIT',split_angle=math.radians(38));return o
def kure(p,r,m,s=(1,1,1),alt=4):
    me=bpy.data.meshes.new('k');bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=alt,radius=1);bm.to_mesh(me);bm.free();o=nesne(me,m);yer(o,p,(0,0,0),(r*s[0],r*s[1],r*s[2]));return o
def kutu(p,b,m,g=.03,s=3):
    x,y,z=[a/2 for a in b];o=ag([(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m);o.location=p;pah(o,g,s,30);return o
def kaya(r,m,tohum=0,kes=9,alt=5,kab=.14,s=(1,1,1)):
    """Kesik yüzlü doğal taş: küre rastgele düzlemlerle kırpılır, üstüne gürültü biner"""
    random.seed(tohum);D=[(V([random.gauss(0,1) for _ in range(3)]).normalized(),random.uniform(.66,.92)) for _ in range(kes)];me=bpy.data.meshes.new('t');bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=alt,radius=1);of=V((tohum*7.3,1.7,3.1))
    for v in bm.verts:
        p=v.co.copy()
        for _ in range(2):
            for d,h in D:
                q=p.dot(d)
                if q>h:p-=d*(q-h)*.96
        p*=1+kab*noise.fractal(p*1.8+of,1,2,5)+kab*.35*noise.noise(p*7+of);v.co=V([p[i]*r*s[i] for i in range(3)])
    bm.to_mesh(me);bm.free();return nesne(me,m)
def kristal(h,r,m,p=(0,0,0),yon=(0,0,1),tohum=0,kose=6,uc=.35,yum=False):
    random.seed(tohum);A=[j/kose*2*pi+random.uniform(-.16,.16) for j in range(kose)];K=[random.uniform(.85,1.12) for _ in range(kose)];vs=[];tx,ty=random.uniform(-.25,.25)*r,random.uniform(-.25,.25)*r
    for z,q in((0,.78),(h*(1-uc),1.0)):
        for j in range(kose):vs.append((cos(A[j])*r*q*K[j],sin(A[j])*r*q*K[j],z+(random.uniform(-.08,.08)*h if z else 0)))
    vs.append((tx,ty,h));fs=[tuple(range(kose))[::-1]]+[(j,(j+1)%kose,kose+(j+1)%kose,kose+j) for j in range(kose)]+[(kose+j,kose+(j+1)%kose,2*kose) for j in range(kose)]
    o=ag(vs,fs,m,yum);pah(o,r*.045,2,10);o.location=p;o.rotation_euler=V(yon).to_track_quat('Z','Y').to_euler();return o
def kil(o,sayi,boy,koy,uc=None,kalin=.006,kivrim=0,dalga=0,rast=.02,yon=(0,0,0),cocuk=14,yc=.05,tohum=1,vg=None,puruz=.35):
    """Gerçek kıl: post, yün ve kuyruk için"""
    m=bpy.data.materials.new('kil');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n.new('ShaderNodeBsdfHairPrincipled');l.new(b.outputs[0],n.get('Material Output').inputs[0]);b.inputs['Roughness'].default_value=puruz
    if 'Random Roughness' in b.inputs:b.inputs['Random Roughness'].default_value=.3
    if callable(koy):l.new(koy(n,l),b.inputs['Color'])
    else:
        hi=n.new('ShaderNodeHairInfo');r=n.new('ShaderNodeValToRGB');e=r.color_ramp;e.elements[0].color=kar(koy,'#000000',.7);e.elements[1].color=rgb(uc or koy);e.elements[1].position=.8;e.elements.new(.35).color=rgb(koy);l.new(hi.outputs['Intercept'],r.inputs[0]);hs=n.new('ShaderNodeHueSaturation');mr=n.new('ShaderNodeMapRange');mr.inputs[3].default_value=.45;mr.inputs[4].default_value=1.05;l.new(hi.outputs['Random'],mr.inputs[0]);l.new(mr.outputs[0],hs.inputs['Value']);l.new(r.outputs[0],hs.inputs['Color']);l.new(hs.outputs[0],b.inputs['Color'])
    o.data.materials.append(m);x=o.modifiers.new('kil','PARTICLE_SYSTEM');s=x.particle_system;t=s.settings;s.seed=tohum;t.type='HAIR';t.use_advanced_hair=True;t.count=sayi;t.hair_step=5;t.hair_length=boy;t.material=len(o.data.materials);t.render_step=5;t.child_type='INTERPOLATED';t.rendered_child_count=cocuk;t.child_length=1;t.clump_factor=.55;t.clump_shape=.1;t.roughness_2=yc;t.roughness_2_size=.6;t.roughness_endpoint=yc*.8;t.brownian_factor=rast;t.root_radius=1;t.tip_radius=.15;t.radius_scale=kalin;t.object_align_factor=yon
    if vg:s.vertex_group_density=vg
    if kivrim:t.kink='CURL';t.kink_amplitude=kivrim;t.kink_frequency=dalga
    return o
def zincir(P,m,r=.05,k=.016,yas=1.9):
    """Gerçek halkalı zincir"""
    P=[V(p) for p in P];L=[0]
    for a,b in zip(P,P[1:]):L.append(L[-1]+(b-a).length)
    ad=r*1.55;n=max(2,int(L[-1]/ad));u=None
    for i in range(n+1):
        d=L[-1]*i/n;j=max(0,min(len(P)-2,next((q for q in range(len(L)-1) if L[q+1]>=d),len(P)-2)));f=(d-L[j])/max(1e-6,L[j+1]-L[j]);p=P[j].lerp(P[j+1],f);t=(P[j+1]-P[j]).normalized();u=t.orthogonal() if u is None else (u-t*u.dot(t));u.normalize();w=t.cross(u);a=u if i%2 else w
        tup([p+t*cos(q/16*2*pi)*r*1.02+a*sin(q/16*2*pi)*r*.62 for q in range(16)],k,m,8,kapali=True)
def tasla(c,r,h,kose=8,m=None,p=(0,0,0),rot=(0,0,0),sekil=None,tabla=.55):
    """Fasetli kesim taş, tablası +Z"""
    if m is None or isinstance(m,(int,float)):# değerli taş: içte parlak yüzler, dışta saydam kabuk
        tasla(c,r*.93,h*.90,kose,FOLYO(c,m or .12),p,rot,sekil,tabla*.62);m=CAM(c)
    B=sekil or [(cos(a),sin(a)) for a in [(j+.5)/kose*2*pi for j in range(kose)]];n=len(B);vs=[]
    for q,z in((tabla,h*.42),(.86,h*.24),(1,.02*h),(.98,-.03*h),(.55,-h*.36)):
        for j in range(n):
            x,y=B[j]
            if q in(.86,.55):x,y=(B[j][0]+B[(j+1)%n][0])/2/ .96,(B[j][1]+B[(j+1)%n][1])/2/.96
            vs.append((x*q*r,y*q*r,z))
    vs.append((0,0,-h*.62));fs=[tuple(range(n))]
    for j in range(n):
        k=(j+1)%n;fs+=[(j,k,n+j),(k,n+k,n+j),(n+j,2*n+k,2*n+j) ,(n+j,n+k,2*n+k),(2*n+j,2*n+k,3*n+k,3*n+j),(3*n+j,3*n+k,4*n+j),(3*n+k,4*n+k,4*n+j),(4*n+j,4*n+k,5*n)]
    o=ag(vs,fs,m,False);pah(o,r*.012,1,8);yer(o,p,rot);return o
def spiral(c,r,tur,yon=1,bas=0,n=40):return [(c[0]+cos(bas+yon*t/n*tur*2*pi)*r*(1-t/n*.88),c[1]+sin(bas+yon*t/n*tur*2*pi)*r*(1-t/n*.88)) for t in range(n+1)]
def yildiz(k,R,r,bas=pi/2):return [((R if i%2==0 else r)*cos(bas+i*pi/k),(R if i%2==0 else r)*sin(bas+i*pi/k)) for i in range(2*k)]
def daire(R,n=72):return [(R*cos(i/n*2*pi),R*sin(i/n*2*pi)) for i in range(n)]
