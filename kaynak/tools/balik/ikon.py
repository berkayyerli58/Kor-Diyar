"""Balıkçılık simgeleri: her balık ve eşya burada modellenir, boyanır ve küçük boyda çizilir. Hazır görsel kullanılmaz.
   python3 ikon.py [ad ...]  ->  /tmp/bi/<ad>.png"""
import bpy,numpy as np,sys,math,os
from mathutils import Vector
from scipy.ndimage import gaussian_filter as gf
B=192
def hx(h): c=np.array([int(h[i:i+2],16) for i in(0,2,4)])/255;return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def sah():
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=True;S.cycles.max_bounces=5;S.render.resolution_x=S.render.resolution_y=B;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.46,.55,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.0
    for p,e,s,c in(((-2.4,-3.2,3.4),330,1.6,(1,.93,.82)),((3.2,-1.5,1.2),70,2.2,(.7,.82,1)),((.5,2.6,2.6),150,1.4,(1,.95,.88))):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=p;o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.12;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);o.location=(0,-6,1.1);o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler();S.camera=o
def res(ad,A,veri=False):
    A=np.asarray(A,'f4');h,w=A.shape[:2];
    if A.shape[2]==3: A=np.concatenate([A,np.ones((h,w,1),'f4')],2)
    i=bpy.data.images.new(ad,w,h,alpha=True,float_buffer=True);i.colorspace_settings.name='Non-Color' if veri else 'Linear Rec.709';i.pixels.foreach_set(A[::-1].astype('f4').ravel());return i
def mat(c='888888',r=.5,m=0.,dok=None,kab=None,em=0.,cam=0.,coat=0.,alfa=False,gur=0.,gs=14.,kabg=.3,ince=0.):
    M=bpy.data.materials.new('m');M.use_nodes=True;T=M.node_tree;P=T.nodes['Principled BSDF'];P.inputs['Roughness'].default_value=r;P.inputs['Metallic'].default_value=m;P.inputs['Coat Weight'].default_value=coat;P.inputs['Transmission Weight'].default_value=cam;P.inputs['Subsurface Weight'].default_value=ince
    if dok is not None:
        t=T.nodes.new('ShaderNodeTexImage');t.image=res('d',dok);T.links.new(t.outputs[0],P.inputs['Base Color']);alfa and T.links.new(t.outputs[1],P.inputs['Alpha'])
        if em: T.links.new(t.outputs[0],P.inputs['Emission Color']);P.inputs['Emission Strength'].default_value=em
    else:
        C=(*hx(c),1);P.inputs['Base Color'].default_value=C
        if gur:
            n=T.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=gs;n.inputs['Detail'].default_value=6;k=T.nodes.new('ShaderNodeTexCoord');T.links.new(k.outputs['Object'],n.inputs['Vector']);x=T.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=(*hx(c)*(1-gur),1);x.inputs[7].default_value=(*np.minimum(1,hx(c)*(1+gur*.8)),1);T.links.new(n.outputs['Fac'],x.inputs[0]);T.links.new(x.outputs[2],P.inputs['Base Color'])
            b=T.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=kabg;b.inputs['Distance'].default_value=.03;T.links.new(n.outputs['Fac'],b.inputs['Height']);T.links.new(b.outputs[0],P.inputs['Normal'])
        if em: P.inputs['Emission Color'].default_value=C;P.inputs['Emission Strength'].default_value=em
    if kab is not None:
        t=T.nodes.new('ShaderNodeTexImage');t.image=res('k',np.repeat(kab[...,None],3,2),True);b=T.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.55;b.inputs['Distance'].default_value=.03;T.links.new(t.outputs[0],b.inputs['Height']);T.links.new(b.outputs[0],P.inputs['Normal'])
    return M
def ag(V,F,mt,uv=None,sub=0,don=None,yer=(0,0,0),ol=1.,kalin=0.):
    m=bpy.data.meshes.new('o');m.from_pydata([tuple(map(float,v)) for v in np.asarray(V)],[],[tuple(map(int,f)) for f in F]);m.polygons.foreach_set('use_smooth',[True]*len(F));
    if uv is not None: L=m.uv_layers.new();uv=np.asarray(uv);L.data.foreach_set('uv',uv[[l.vertex_index for l in m.loops]].astype('f4').ravel())
    m.materials.append(mt);o=bpy.data.objects.new('o',m);bpy.context.scene.collection.objects.link(o);o.location=yer;o.scale=(ol,)*3 if np.isscalar(ol) else ol
    if don: o.rotation_euler=don
    if kalin: k=o.modifiers.new('k','SOLIDIFY');k.thickness=kalin
    if sub: s=o.modifiers.new('s','SUBSURF');s.render_levels=sub
    return o
def iz(P,kap=True):
    P=np.asarray(P,float);n,m=P.shape[:2];i=np.arange(n*m).reshape(n,m);k=np.arange(m if kap else m-1);F=[(i[a,b],i[a,(b+1)%m],i[a+1,(b+1)%m],i[a+1,b]) for a in range(n-1) for b in k];return P.reshape(-1,3),F
def boru(L,r,mt,k=12,**q):
    L=np.asarray(L,float);r=np.broadcast_to(r,len(L));T=np.gradient(L,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;a=np.linspace(0,2*np.pi,k,endpoint=False);n=np.array([0,0,1.]) if abs(T[0,2])<.9 else np.array([1.,0,0]);R=[]
    for p,t,rr in zip(L,T,r): n=n-t*n.dot(t);n/=np.linalg.norm(n)+1e-9;b=np.cross(t,n);R.append(p+rr*(np.cos(a)[:,None]*n+np.sin(a)[:,None]*b))
    V,F=iz(R);m=len(V);V=np.r_[V,[L[0],L[-1]]];F+=[(m,(i+1)%k,i) for i in range(k)]+[(m+1,m-k+i,m-k+(i+1)%k) for i in range(k)];return ag(V,F,mt,**q)
def torna(pr,mt,k=40,**q):
    a=np.linspace(0,2*np.pi,k,endpoint=False);P=np.array([[(r*math.cos(x),r*math.sin(x),z) for x in a] for r,z in pr]);V,F=iz(P);return ag(V,F,mt,**q)
def kure(r,mt,**q): t=np.linspace(-np.pi/2,np.pi/2,25);return torna(list(zip(np.cos(t)*r,np.sin(t)*r)),mt,**q)
def kutu(a,b,c,mt,pah=.02,**q):
    o=ag([(x*a/2,y*b/2,z*c/2) for x in(-1,1) for y in(-1,1) for z in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],mt,**q);m=o.modifiers.new('b','BEVEL');m.width=pah;m.segments=3;o.data.polygons.foreach_set('use_smooth',[False]*6);return o
def cek(ad):
    bpy.context.scene.render.filepath=f'/tmp/bi/{ad}.png';bpy.ops.render.render(write_still=True)
# ---------------- balıklar
# h: yükseklik, w: kalınlık, tp: tepe yeri, ku: kuyruk sapı, bas: burun küt/sivri, renkler: sırt, yan, karın, yüzgeç
D=dict(h=.17,w=.55,tp=.36,ku=.045,burun=.55,sirt='5c6a4e',yan='a9ab8a',kar='e6e2d2',yuz='8a7a58',pul=26,metal=.25,ruf=.30,kuyruk=.24,cat=.75,sy=(.30,.62,.13,1.),boyut=1.)
BAL=dict(
 hamsi=dict(h=.095,w=.6,ku=.028,burun=.35,sirt='2f5568',yan='b9ccd2',kar='eef2f2',yuz='9fb0b4',pul=40,metal=.55,ruf=.2,sy=(.44,.58,.08,1.),serit=('d9eef4',.10,.05)),
 istavrit=dict(h=.125,ku=.022,burun=.45,sirt='3d6650',yan='bccabb',kar='f2f0e6',yuz='a9a267',pul=38,metal=.5,ruf=.22,sy=(.32,.80,.09,1.),cizgi='7d8a6a'),
 dere=dict(h=.13,sirt='5a5233',yan='a3925f',kar='ddd2ac',yuz='b08a4c',benek=('2f2a18',70,.010,.9)),
 kizilkanat=dict(h=.205,sirt='56633f',yan='c9b770',kar='efe6c6',yuz='d43a1c',pul=24,metal=.35),
 kucuk_sazan=dict(h=.19,sirt='66552c',yan='b99a55',kar='e9d9ae',yuz='a4713a',pul=18,biyik=1,sy=(.30,.72,.12,1.)),
 gumus=dict(h=.085,w=.6,ku=.026,burun=.35,sirt='7d8f8b',yan='dfe8ea',kar='ffffff',yuz='c6d2d2',pul=42,metal=.75,ruf=.14,sy=(.52,.66,.08,1.),serit=('ffffff',.02,.06)),
 kaya=dict(h=.165,w=.95,tp=.22,ku=.05,burun=1.1,sirt='4d3a26',yan='8b6d45',kar='c9b083',yuz='6e5230',pul=30,metal=0,ruf=.55,leke=('2b1f14',14,.07),sy=(.26,.70,.14,.6),kuyruk=.20,cat=.15),
 kefal=dict(h=.155,w=.7,burun=.8,sirt='4a5550',yan='a8b1a4',kar='ebe8da',yuz='9b5a3d',pul=20,metal=.4),
 sazan=dict(h=.215,w=.7,sirt='5e4a22',yan='bd9545',kar='ecd79c',yuz='9b5b2b',pul=16,biyik=1,sy=(.28,.74,.13,1.)),
 ot_sazani=dict(h=.155,w=.7,burun=.75,sirt='4c5534',yan='a3a572',kar='e8e4c4',yuz='6d6a47',pul=17,sy=(.36,.56,.13,1.)),
 aynali=dict(h=.225,w=.72,sirt='4a3a20',yan='9c7a44',kar='dcc48e',yuz='75502c',pul=0,biyik=1,ayna=1,sy=(.28,.74,.13,1.)),
 sudak=dict(h=.145,burun=.42,sirt='56603a',yan='b1b184',kar='ece9d4',yuz='a39a62',pul=32,bant=('36401f',8,.55),sy2=1,agiz=1),
 tekir=dict(h=.165,burun=.8,sirt='a8402c',yan='e08a62',kar='f7dcc6',yuz='e9b04a',pul=20,biyik=2,serit=('f0c04a',.0,.035),sy2=1),
 palamut=dict(h=.165,w=.75,ku=.020,burun=.40,sirt='24415f',yan='a9bcc8',kar='f1f3f2',yuz='51626f',pul=0,metal=.55,ruf=.2,egik=('162a42',9),kuyruk=.26,cat=1.,sy2=1),
 zargana=dict(h=.055,w=.8,tp=.5,ku=.018,burun=.2,sirt='2f6a58',yan='b9d3c8',kar='eff5ee',yuz='7da393',pul=0,metal=.5,ruf=.2,gaga=.34,sy=(.74,.92,.06,1.),kuyruk=.13),
 alabalik=dict(h=.16,burun=.6,sirt='4a4a22',yan='b8984a',kar='f0dfae',yuz='b0883e',benek=('201a10',95,.011,1.),benek2=('c7341e',22,.013),sy=(.38,.58,.11,1.)),
 levrek=dict(h=.17,burun=.5,sirt='41525a',yan='b9c4c6',kar='f5f5ef',yuz='7f8a88',pul=30,metal=.55,ruf=.2,sy2=1,agiz=1),
 yayin=dict(h=.155,w=.95,tp=.16,ku=.035,burun=1.25,sirt='4a4838',yan='8f8a68',kar='e0d8ba',yuz='3f3c30',pul=0,metal=0,ruf=.25,biyik=3,leke=('23231c',22,.05),sy=(.30,.38,.07,1.),uzunalt=1,kuyruk=.15,cat=.1,coat=.6),
 somon=dict(h=.175,burun=.5,sirt='3f5661',yan='b7b4ae',kar='f3ece2',yuz='7a7f7e',pul=34,metal=.5,ruf=.2,benek=('20262a',46,.009,1.2),cene=1),
 buyuk_sudak=dict(h=.17,burun=.42,sirt='3f4a2a',yan='98a068',kar='e7e3c2',yuz='8c7f3e',pul=30,bant=('27311a',9,.7),sy2=1,agiz=1,disli=1),
 gokkusagi=dict(h=.165,burun=.6,sirt='47693f',yan='bcc7b0',kar='f4f1e6',yuz='8c9a72',serit=('e2566e',-.02,.075),benek=('1b2317',120,.008,1.),metal=.4,sy=(.38,.58,.11,1.)),
 turna=dict(h=.105,w=.8,tp=.45,ku=.032,burun=.32,sirt='3c4a22',yan='8d9850',kar='e2dfb4',yuz='9a6a30',pul=36,benek=('d6d68a',80,.012,.1),sy=(.70,.86,.12,1.),agiz=1,duz=1),
 kadife=dict(h=.205,w=.7,burun=.8,sirt='37401d',yan='7f8038',kar='c9a94c',yuz='3a3a20',pul=38,metal=.15,sy=(.38,.58,.14,.5),cat=.2),
 lufer=dict(h=.17,burun=.6,sirt='2f5a62',yan='a9c0bf',kar='f0f3ef',yuz='6f8c84',pul=34,metal=.5,ruf=.2,sy2=1,agiz=1,disli=1,cat=.9),
 altin_sudak=dict(h=.155,burun=.42,sirt='9a6a10',yan='f0bc3a',kar='ffe9a0',yuz='e58e1c',pul=28,metal=.7,ruf=.2,bant=('b87a12',8,.45),sy2=1,agiz=1),
 gumus_sazan=dict(h=.215,w=.65,burun=.9,sirt='6d7f8e',yan='dfe9f1',kar='ffffff',yuz='8fa3b4',pul=22,metal=.85,ruf=.14,sy=(.36,.58,.14,1.)),
 kizil_alabalik=dict(h=.17,burun=.6,sirt='7a1a10',yan='e0461f',kar='ffb27a',yuz='f0e2cf',benek=('ffd9a0',55,.011,.6),metal=.35,sy=(.38,.58,.11,1.)),
 gece_levregi=dict(h=.17,burun=.5,sirt='1a2050',yan='4456a8',kar='8290c4',yuz='202a58',pul=30,metal=.6,ruf=.18,sy2=1,agiz=1,benek=('b9ccff',30,.006,1.),goz='ffe07a'),
 mavi_koi=dict(h=.19,w=.75,sirt='2f6fb4',yan='a9d3f0',kar='f7fbff',yuz='dcecf8',pul=16,biyik=1,koi=('1f5aa8',),sy=(.30,.68,.12,1.),yel=1),
 sakura_koi=dict(h=.19,w=.75,sirt='fff3f3',yan='ffeef0',kar='ffffff',yuz='ffd3dc',pul=16,biyik=1,koi=('f0708e',),sy=(.30,.68,.12,1.),yel=1),
 altin_koi=dict(h=.195,w=.75,sirt='d88a10',yan='ffc42e',kar='fff0a8',yuz='ffd868',pul=15,biyik=1,metal=.75,ruf=.2,sy=(.30,.68,.13,1.),yel=1),
 kristal_somon=dict(h=.175,burun=.5,sirt='6fd0f0',yan='c6f2ff',kar='ffffff',yuz='a6e6fb',pul=22,metal=.1,ruf=.06,cam=.55,isik=.12,cene=1),
 ay_isigi=dict(h=.21,w=.5,sirt='7f8fe0',yan='dfe6ff',kar='ffffff',yuz='b9c6ff',pul=24,metal=.4,ruf=.15,isik=.28,hilal=1,sy=(.22,.74,.24,1.6),yel=1,kuyruk=.34),
 hayalet=dict(h=.21,w=.65,sirt='7d9a94',yan='cfe6df',kar='f4fffb',yuz='a8cbc2',pul=16,cam=.35,isik=.16,biyik=1,sy=(.28,.74,.18,1.2),yirt=1,goz='c8fff0'),
 kor_yuzgeci=dict(h=.175,sirt='1c1210',yan='4a2016',kar='9a3c18',yuz='ff6a1a',pul=20,metal=.2,ruf=.35,catlak='ff7a1c',yisik=1.4,sy=(.26,.72,.20,1.5),goz='ffd060'),
 ejder_sazani=dict(h=.205,w=.78,sirt='7a1010',yan='d8481c',kar='ffd27a',yuz='ffb52e',pul=13,metal=.45,ruf=.25,biyik=4,boynuz=1,sy=(.20,.80,.19,1.),diken=1,yel=1,kuyruk=.32),
 imparator_koi=dict(h=.20,w=.78,sirt='fff8ec',yan='fffaf0',kar='ffffff',yuz='ffe6b0',pul=14,biyik=1,koi=('c81e1e','18151a'),tac=1,sy=(.28,.72,.17,1.2),yel=1,kuyruk=.34),
 goksel_fener=dict(h=.25,w=.95,tp=.34,ku=.06,burun=1.2,sirt='202a70',yan='4456b8',kar='7b86d0',yuz='6f8cff',pul=0,ruf=.35,fener=1,benek=('ffe9a0',50,.008,1.),disli=1,agiz=1,sy=(.36,.70,.14,1.),goz='ffe9a0',kuyruk=.20),
 kadim_nehir=dict(h=.18,w=.95,tp=.25,ku=.05,burun=.7,sirt='5a5236',yan='b39a5c',kar='e2d29a',yuz='8a6a30',pul=0,ruf=.6,plaka=1,biyik=1,sy=(.62,.80,.11,1.),kuyruk=.26,cat=.9),
 hukumdar=dict(h=.215,w=.8,sirt='06343c',yan='14949a',kar='8ff0dc',yuz='1fd2c0',pul=13,metal=.55,ruf=.2,tac=2,diken=1,biyik=4,boynuz=1,sy=(.18,.82,.22,1.2),yel=1,kuyruk=.38,yisik=.55,goz='ffd860',altinkenar=1))
def balik(ad,pis=False):
    q={**D,**BAL[ad]};q['h']*=1.26;r=np.random.default_rng(sum(map(ord,ad)));n=64;m=48;x=np.linspace(0,1,n)
    # gövde kesiti: burundan kuyruğa
    tp=q['tp'];on=np.clip(x/tp,0,1);ar=np.clip((x-tp)/(1-tp),0,1);p=np.where(x<tp,(1-(1-on)**2)**(q['burun']*.9+.12),1-(1-q['ku']/q['h'])*(ar**1.55*(1.55-.55*ar)));H=q['h']*np.clip(p,.02,1);W=H*q['w']*np.where(x<tp,1.,1-.45*ar)
    X=.92-1.52*x;dc=.012*np.sin(x*3.1)*(1 if not q.get('duz') else 0);a=np.linspace(0,2*np.pi,m,endpoint=False);P=np.stack([np.repeat(X[:,None],m,1),np.sin(a)[None]*W[:,None]*np.abs(np.sin(a))[None]**.05,np.cos(a)[None]*H[:,None]*np.where(np.cos(a)>0,1.,1.06)+dc[:,None]],-1)
    P[...,1]+=.10*(np.clip(x-.55,0,1)[:,None])**1.5  # kuyruk hafif kıvrık
    TX=768;TY=512;U,Vv=np.meshgrid(np.linspace(0,1,TX),np.linspace(0,1,TY));ac=np.cos(Vv*2*np.pi);C=lambda k:hx(q[k])
    s1=np.clip((ac+.05)/.75,0,1)[...,None]**1.1;s2=np.clip((-ac-.05)/.55,0,1)[...,None];A=C('yan')*(1-s1)+C('sirt')*s1;A=A*(1-s2)+C('kar')*s2;K=np.zeros((TY,TX))
    gg=gf(r.normal(0,1,(TY,TX)),14,mode='wrap');gg/=gg.std();A=A*(1+.07*gg[...,None])
    z=ac*np.interp(U,x,H)  # gerçek yükseklik
    def leke_(sy,b,sinir=None):
        M=np.zeros((TY,TX))
        for _ in range(sy): cx,cz=r.uniform(.2,.95),r.uniform(-.15,.95)*q['h'];bb=b*r.uniform(.6,1.4);M=np.maximum(M,np.exp(-(((U-cx)*1.52)**2+(z-cz)**2)/bb**2*(1+.5*gg)))
        return M
    if q['pul']:
        N=q['pul'];u=U*N*1.6;v=Vv*N*2;sat=np.floor(u);v2=v+.5*(sat%2);fu=u-sat-.0;fv=v2-np.floor(v2)-.5;dd=np.hypot((fu-.0)*1.05,fv*1.1);kn=np.clip((dd-.42)/.35,0,1);K+=(1-np.abs(dd-.30))*.9;mask=(np.clip((U-.20)/.04,0,1))[...,None];A=A*(1-.38*(kn[...,None])*mask+.10*mask)
        K*=np.clip((U-.20)/.04,0,1)
    if 'serit' in q: c,zz,w=q['serit'];e=np.exp(-((z-zz*q['h']*4)/(w*.6))**2)[...,None]*np.clip((U-.12)/.1,0,1)[...,None]*.85;A=A*(1-e)+hx(c)*e
    if 'cizgi' in q: e=np.exp(-((z-.015-.03*np.sin(U*4))/.006)**2)[...,None]*.7;A=A*(1-e)+hx(q['cizgi'])*e
    if 'bant' in q: c,k,g=q['bant'];e=(np.clip(np.sin(U*k*2*np.pi+gg*.5)*1.6,0,1)*np.clip((ac+.35)/.5,0,1)*np.clip((U-.18)/.08,0,1))[...,None]*g;A=A*(1-e)+hx(c)*e
    if 'egik' in q: c,k=q['egik'];e=(np.clip(np.sin((U*1.5+z*2.2)*k*2*np.pi)*2.2-.5,0,1)*np.clip((ac-.05)/.25,0,1)*np.clip((U-.25)/.06,0,1))[...,None]*.85;A=A*(1-e)+hx(c)*e
    if 'leke' in q: c,k,b=q['leke'];e=np.clip(leke_(k,b)*1.3,0,1)[...,None]*.75;A=A*(1-e)+hx(c)*e
    if 'koi' in q:
        for i,c in enumerate(q['koi']):
            M=np.zeros((TY,TX))
            for cx in ((.10,.36,.60,.84) if i==0 else (.24,.52,.74)): M=np.maximum(M,1.25-np.hypot((U-cx-r.normal(0,.015))*1.52/(.15 if i==0 else .07),(ac-1)*(.72 if i==0 else 1.1))+.16*gg)
            e=np.clip(M*6,0,1)[...,None];A=A*(1-e)+hx(c)*(1+.06*gg[...,None])*e
    for k in('benek','benek2'):
        if k in q:
            c,sy,b=q[k][:3];M=np.zeros((TY,TX))
            for _ in range(sy): cx,cz=r.uniform(.16,.98),r.uniform(-.35,.98)*q['h'];cz=cz*np.interp(cx,x,H)/q['h'];M=np.maximum(M,np.clip(1.6-np.hypot((U-cx)*1.52,z-cz)/(b*r.uniform(.7,1.3)),0,1))
            e=M[...,None]*.92;A=A*(1-e)+hx(c)*e
    if 'ayna' in q:
        for _ in range(26): cx,cz=r.uniform(.24,.95),r.choice([.55,-.05,-.6])*q['h']*.8+r.normal(0,.012);cz*=np.interp(cx,x,H)/q['h'];d=np.hypot((U-cx)*1.52,z-cz)/(.034*r.uniform(.75,1.3));e=np.clip((1.05-d)*8,0,1)[...,None];A=A*(1-e)+(hx('f2dfae')*(1-.45*np.clip(d,0,1)[...,None]))*e;K=np.maximum(K,np.sqrt(np.clip(1-d**2,0,1)))
    if 'plaka' in q: u=U*13;fu=u-np.floor(u);e=(np.clip(1-np.abs(fu-.5)*2,0,1)**.35);K+=e*1.4*np.clip(1-np.abs(ac-.55)*1.4,0,1)+e*.8*np.clip(1-np.abs(ac+.25)*2.2,0,1);A=A*(.55+.55*e[...,None])
    if 'catlak' in q: w=gf(r.normal(0,1,(TY,TX)),9,mode='wrap');w/=w.std();e=np.clip(1-np.abs(w)*7,0,1)[...,None]*np.clip((U-.1)/.1,0,1)[...,None];A=A*(1-e)+hx(q['catlak'])*1.4*e
    # solungaç ve ağız
    so=np.exp(-(((U-.205)-.035*(1-ac**2))/.006)**2)*np.clip((.85-np.abs(ac))/.2,0,1);A=A*(1-.55*so[...,None]);K-=so*1.2
    ag_=np.exp(-((ac-(-.12-(.5*U*8 if q.get('agiz') else .2)))/.07)**2)*np.clip((.075-U)/.02,0,1);A=A*(1-.7*ag_[...,None]);K-=ag_
    if pis:
        A=A*.35+hx('8a4a1c')*.55*(1+.25*gg[...,None]);e=np.clip(np.sin((U*1.3+z*.9)*46)*3-1.7,0,1)[...,None]*.85;A=A*(1-e)+hx('1c0d06')*e
    V,F=iz(P);uv=np.stack([np.repeat(x[:,None],m,1),np.repeat((a/(2*np.pi))[None],n,0)],-1).reshape(-1,2)
    # uv dikişi için son sütun kopyası
    P2=np.concatenate([P,P[:,:1]],1);V,F=iz(P2,False);uv=np.stack([np.repeat(x[:,None],m+1,1),np.repeat(np.linspace(0,1,m+1)[None],n,0)],-1).reshape(-1,2);uv[:,1]=1-uv[:,1]
    L=[ag(V,F,mat(dok=np.clip(A,0,1),kab=K*.5,r=.42 if pis else q['ruf'],m=0 if pis else q['metal'],coat=.25 if pis else q.get('coat',.35),cam=0 if pis else q.get('cam',0),em=0 if pis else q.get('isik',0)),uv)]
    # yüzgeçler: ışınlı ince yapraklar
    def yuzgec(kok,uc,yir=0.,al=.96):
        kok,uc=np.asarray(kok,float),np.asarray(uc,float);k=len(kok);g=9;t=np.linspace(0,1,g)[None,:,None];Pq=kok[:,None]*(1-t)+uc[:,None]*t;Pq[...,1]+=.012*np.sin(np.linspace(0,9,k))[:,None]*t[...,0]
        V,F=iz(Pq,False);uv=np.stack([np.repeat(np.linspace(0,1,k)[:,None],g,1),np.repeat(np.linspace(0,1,g)[None],k,0)],-1).reshape(-1,2);uu,vv=np.meshgrid(np.linspace(0,1,256),np.linspace(1,0,96));isn=.5+.5*np.cos(uu*2*np.pi*max(8,k*.55));T=hx('5a2c10' if pis else q['yuz'])[None,None]*(.55+.60*isn[...,None])*(1.05-.25*vv[...,None]);
        if q.get('altinkenar') and not pis: e=np.clip((vv-.86)*12,0,1)[...,None];T=T*(1-e)+hx('ffd060')*e
        if q.get('koi') and not pis and len(q['koi'])==2: T=T*(1-.5*vv[...,None])+hx('ffffff')*.5*vv[...,None]
        a_=np.clip(al-(.30+yir)*vv**2*(1-isn)*1.3,0,1)*(vv<1-.10*(1-isn)-yir*.35*np.abs(np.sin(uu*23)));T=np.concatenate([np.clip(T,0,1),a_[...,None]],2)
        return ag(V,F,mat(dok=T,r=.4,alfa=True,em=0 if pis else q.get('yisik',q.get('isik',0)),ince=0),uv)
    yr=.55 if q.get('yirt') else 0.;yk=lambda t,g=1:np.stack([np.interp(t,x,X),np.interp(t,x,.10*np.clip(x-.55,0,1)**1.5),np.interp(t,x,H*np.where(g>0,1,-1.06)+dc)-.01*g],-1)
    a0,a1,yh,arka=q['sy'];t=np.linspace(a0,a1,26);u=np.linspace(0,1,26);
    if q.get('sy2'): t1=np.linspace(a0,a0+(a1-a0)*.72,20);kk=yk(t1);hh=q['h']*.62*np.clip(np.sin(np.pi*np.linspace(.12,1,20)**.7),.05,1)*(1-.16*(np.arange(20)%2));yuzgec(kk,kk+np.stack([-.05-.05*np.linspace(0,1,20),0*hh,hh],1),.25);t2=np.linspace(a0+(a1-a0)*.80,.86,16);kk=yk(t2);hh=q['h']*.48*(1-.65*np.linspace(0,1,16));yuzgec(kk,kk+np.stack([0*hh-.07,0*hh,hh],1))
    else: kk=yk(t);pr=np.clip(np.sin(np.pi*(u*.86+.14)**.62),.10,1)*(1-.35*u);di=1-.18*(np.arange(26)%2) if q.get('diken') else 1;yuzgec(kk,kk+np.stack([-(.05+.09*u)*arka,0*u,yh*pr*di],1),yr)
    ku=np.linspace(-1,1,31);b=yk(np.array([.985]))[0];mrk=np.array([b[0],b[1],dc[-1]]);kt=q['kuyruk'];yel=1.35 if q.get('yel') else 1.
    kk=np.stack([np.full(31,mrk[0]+.015),np.full(31,mrk[1]),mrk[2]+ku*q['ku']*1.05],1);uc=np.stack([mrk[0]-kt*(1-q['cat']*.48*(1-np.abs(ku)**1.2))*(1+.10*(np.abs(ku)>.8)),mrk[1]+.05*np.abs(ku),mrk[2]+ku*kt*.80*yel**.5*(1.06-.06*ku**2)],1);yuzgec(kk,uc,yr)
    t=np.linspace(.62,.98 if q.get('uzunalt') else .80,18) if not q.get('uzunalt') else np.linspace(.42,.97,28);u=np.linspace(0,1,len(t));kk=yk(t,-1);kk[:,2]+=.02;yuzgec(kk,kk+np.stack([-.05-.05*u,0*u,-(.10 if q.get('uzunalt') else q['h']*.62)*yel*np.clip(1-.62*u,.2,1)],1),yr)
    for xx,bb in((.44,.55),): t=np.linspace(xx,xx+.055,12);u=np.linspace(0,1,12);kk=yk(t,-1);kk[:,1]-=.03;kk[:,2]+=.03;yuzgec(kk,kk+np.stack([-.07-.03*u,0*u-.03,-q['h']*bb*yel*(1-.5*u)],1),yr)
    g0=.235;zz=-q['h']*.30;t=np.linspace(0,1,14);wy=-np.interp(g0,x,W)*.94;kk=np.stack([np.interp(g0,x,X)-.0*t,np.full(14,wy)-.004,zz+(.5-t)*.075],1);yuzgec(kk,kk+np.stack([-(.21-.07*t)*yel,-.05-.03*t,-.02-.16*t*yel+.03],1),yr)
    # göz
    ex=.105 if q['burun']<.9 else .10;gx=np.interp(ex,x,X);gh=np.interp(ex,x,H);gr=.026+.05*q['h'];gy=-np.interp(ex,x,W)*.83;gz=gh*.34
    if pis: kure(gr*.8,mat('d8cdb8',.5),yer=(gx,gy,gz))
    else: kure(gr,mat(q.get('goz','d9b24a'),.15,.3,em=.9 if 'goz' in q else 0),yer=(gx,gy,gz),ol=(1,.55,1));kure(gr*.58,mat('050505',.05,coat=1.),yer=(gx,gy-gr*.36,gz),ol=(1,.5,1));kure(gr*.16,mat('ffffff',.1,em=2.),yer=(gx+gr*.22,gy-gr*.70,gz+gr*.26))
    if pis: return
    bm=mat(q['sirt'],.4);by=q.get('biyik',0);ag0=np.array([X[2],-W[3]*.8,-H[3]*.5])
    if by:
        for i,(dx,dz,l) in enumerate({1:[(-.02,-.075,1),(.01,-.05,.6)],2:[(-.05,-.17,1),(-.02,-.16,1)],3:[(.16,.10,3.),(-.10,-.14,2.),(-.02,-.13,1.5)],4:[(.10,.10,3.4),(-.10,-.16,2.6)]}[by]):
            t=np.linspace(0,1,14)[:,None];L_=ag0+np.array([dx,-.04,dz])*l*t+np.array([-.10,0,-.04])*l*(t**2)*(.8 if by>2 else .2)+np.array([0,0,.03])*np.sin(t*7)*(by>=3);boru(L_,(.011-.008*t[:,0])*(1.1 if by>2 else .8),mat('ffcf6a',.3,.6) if by==4 else bm,8)
    if 'gaga' in q: t=np.linspace(0,1,10)[:,None];[boru(np.array([X[1]-.02,0,z0])+np.array([q['gaga'],0,z1])*t,.014*(1-.85*t[:,0]),bm,8) for z0,z1 in((.006,.006),(-.012,-.004))]
    if 'cene' in q: t=np.linspace(0,1,8)[:,None];boru(np.array([X[2]-.02,0,-H[2]*.8])+np.array([.055,0,.03])*t,.020*(1-.7*t[:,0]),bm,10)
    if 'disli' in q:
        for i in range(5): boru(np.array([X[2+i]-.004,-W[2+i]*.75,-H[2+i]*.30])+np.array([0,-.004,-.038])*np.linspace(0,1,4)[:,None],np.array([.007,.005,.003,.0005]),mat('fbf5e2',.2),6)
    if 'boynuz' in q:
        am=mat('e8b040',.25,.9)
        for yy in(-.05,.03): t=np.linspace(0,1,12)[:,None];boru(np.array([.72,yy,q['h']*.70])+np.array([-.20,0,.20])*t+np.array([-.10,0,-.03])*t**2,.020*(1-.92*t[:,0]),am,10);boru(np.array([.65,yy,q['h']*.70+.075])+np.array([.02,0,.10])*t,.011*(1-.9*t[:,0]),am,8)
    if q.get('tac'):
        am=mat('ffc83a',.18,1.);k=5;cx,cz=.74,q['h']*(.76 if q['tac']==1 else .80);b=.07 if q['tac']==1 else .095
        a=np.linspace(0,2*np.pi,40,endpoint=False);zt=(.045+.06*np.abs(np.cos(a*k/2))**1.5)*(b/.07);P_=np.stack([np.stack([cx+np.cos(a)*b*g,np.sin(a)*b*.8*g,cz+w-(cx+np.cos(a)*b-.74)*.45],1) for g,w in((1,-.02),(1.02,.01),(1.16,zt))]);V,F=iz(P_);ag(V,F,am,kalin=.012);[kure(.013,mat('e02a2a' if i%2 else '30d0ff',.05,coat=1.,em=.5),yer=(cx+math.cos(w)*b*1.05,math.sin(w)*b*.86,cz+.012-(math.cos(w)*b)*.45)) for i,w in enumerate(np.linspace(np.pi*1.05,np.pi*1.95,4))]
    if 'fener' in q: t=np.linspace(0,1,18)[:,None];boru(np.array([.66,0,q['h']*.78])+np.array([.10,0,.30])*t+np.array([.22,0,-.22])*t**2.2,.011*(1-.4*t[:,0]),bm,8);kure(.062,mat('ffe9a0',.2,em=5.),yer=(.98,0,q['h']*.78+.08));kure(.10,mat('fff0b0',.2,em=.35,cam=1.),yer=(.98,0,q['h']*.78+.08))
    if 'hilal' in q: a=np.linspace(-1.9,1.9,20);boru(np.stack([.20+.075*np.cos(a),np.full(20,-.118),.02+.075*np.sin(a)],1),.017*np.cos(a/2.1),mat('f8fbff',.2,em=1.6),8)
def don_hepsi(don,yer=(0,0,0),ol=1.):
    e=bpy.data.objects.new('e',None);bpy.context.scene.collection.objects.link(e)
    for o in list(bpy.context.scene.objects):
        if o.type=='MESH' and not o.parent: o.parent=e
    e.rotation_euler=don;e.location=yer;e.scale=(ol,)*3;return e
def balik_ik(ad): balik(ad);b={'zargana':.93,'goksel_fener':.88,'ejder_sazani':.95,'hukumdar':.92,'imparator_koi':.95}.get(ad,1.);don_hepsi((0,math.radians(-24),math.radians(-7)),(-.03,0,-.02),b*.98)
if __name__=='__main__':
    ad=sys.argv[1:] or list(BAL)
    os.makedirs('/tmp/bi',exist_ok=True)
    for a in ad: sah();balik_ik(a);cek(a);print(a,flush=True)
