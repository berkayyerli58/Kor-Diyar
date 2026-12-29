"""Yuva oranında ekipman simgeleri (263): zırh ve kısa silah 1×2, uzun silah 1×3. Oyundaki GLB'lerden, oyun dışında çizilir.
python3 simge_yuva.py ÇIKTI [ad ...]   ad: war_silah_t3, war_cift_t0, mag_silah_t5, spi_silah_t2, nin_silah_t1, nin_yay_t4, war_zirh_t6 ...
Silah, yuvanın köşegenine en büyük sığacağı eğimde durur; esnetme ve kırpma yoktur. Boyutlar: 128×256 ve 128×384."""
import bpy,sys,math,os
from mathutils import Vector,Matrix
import numpy as np
from PIL import Image,ImageFilter
KOK=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','oyun','assets');out=sys.argv[1];ist=set(sys.argv[2:]);N=int(os.environ.get('ORNEK','20'))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=N;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.render.film_transparent=True;sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=-.22;sc.render.use_persistent_data=False
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];bg.inputs[1].default_value=1.35;tc=nt.nodes.new('ShaderNodeTexCoord');gr=nt.nodes.new('ShaderNodeTexGradient');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,math.pi/2,0);cr=nt.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.07,.07,.10,1);cr.color_ramp.elements[1].color=(.92,.94,1,1);nt.links.new(tc.outputs['Generated'],mp.inputs[0]);nt.links.new(mp.outputs[0],gr.inputs[0]);nt.links.new(gr.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0])
def isik(p,e,s,c):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
# ana, yan dolgu, iki yandan ince kenar ışığı, önden yumuşak dolgu
isik((-2.2,-2.6,2.6),185,1.2,(1,.95,.88));isik((2.8,-1.2,.6),110,.8,(.78,.87,1));isik((.6,2.6,2.2),260,1,(1,.98,.95));isik((-2.6,1.8,.2),150,.7,(1,.93,.82));isik((-.5,-4.5,.8),240,3.2,(1,1,1))
cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=bpy.data.objects.new('c',cam);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
def liste():
    for t in range(14):
        for s in ('war','mag','spi'):
            f=f'{KOK}/silah/{s}_t{t}.glb'
            if t==0:f={'war':f'{KOK}/models/war_sword_lv01.glb','mag':os.environ.get('MAG0','')}.get(s)
            if f and os.path.exists(f):yield f'{s}_silah_t{t}',f,3 if s=='mag' else 2,s
        yield f'war_cift_t{t}',f'{KOK}/silah/war_c{t}.glb',3,'cift'
        yield f'nin_silah_t{t}',f'{KOK}/silah/nin_h{t}.glb',2,'hancer'
        yield f'nin_yay_t{t}',f'{KOK}/silah/nin_y{t}.glb',2,'yay'
        for s in ('war','mag','spi','nin'):yield f'{s}_zirh_t{t}',f'{KOK}/armor/{s}_armor_t{t}.glb',2,'zirh'
def nokta(ms):
    dg=bpy.context.evaluated_depsgraph_get();L=[]
    for o in ms:
        e=o.evaluated_get(dg);me=e.data;a=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',a);a=a.reshape(-1,3);m=np.array(e.matrix_world);L.append(a@m[:3,:3].T+m[:3,3])
    return np.concatenate(L)
for ad,f,span,tur in liste():
    if ist and ad not in ist:continue
    if os.path.exists(f'{out}/{ad}.webp') and not ist:continue
    once=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);yeni=[o for o in bpy.data.objects if o not in once];ms=[o for o in yeni if o.type=='MESH' and not o.name.startswith('Icosphere')]
    for o in yeni:
        if o.name.startswith('Icosphere'):o.hide_render=True
        if o.type=='ARMATURE':o.data.pose_position='REST'
    ust=[o for o in yeni if o.parent is None];ilk=[o.matrix_world.copy() for o in ust]
    def koy(R):
        for o,m in zip(ust,ilk):o.matrix_world=R@m
        bpy.context.view_layer.update()
    # metre dışındaki modeller 1,6 birime indirilir, yoksa kamera düzlemi keser
    P=nokta(ms);boy=float(np.ptp(P,axis=0).max())
    if boy>4:k_=Matrix.Translation(-Vector((P.min(0)+P.max(0))/2*1.6/boy))@Matrix.Scale(1.6/boy,4);yat=Matrix.Rotation(math.radians(90),4,'Y') if np.ptp(P[:,0])>np.ptp(P[:,2]) else Matrix();ilk=[yat@k_@m for m in ilk];bpy.context.view_layer.update()
    if tur=='zirh':koy(Matrix.Rotation(math.radians(-20),4,'Z'))
    else:
        z=Matrix.Rotation(math.radians({'war':16,'cift':16}.get(tur,26 if tur!='yay' else 8)),4,'Z');koy(z);P=nokta(ms);en=(0,0)
        for g in range(0,37):
            a=math.radians(g);x=P[:,0]*math.cos(a)+P[:,2]*math.sin(a);y=-P[:,0]*math.sin(a)+P[:,2]*math.cos(a);k=1/max(np.ptp(x),np.ptp(y)/span)
            if k>en[0]*1.004:en=(k,g)
        koy(Matrix.Rotation(math.radians(en[1]),4,'Y')@z)
        if tur=='hancer':# çift hançer: ikincisi arkada, ters eğimde
            g=max(12,min(20,en[1]));koy(Matrix.Rotation(math.radians(g),4,'Y')@z);ek=[]
            P=nokta(ms);kay=np.ptp(P[:,0])*.30
            for o in ms:
                c=o.copy();c.parent=None;c.matrix_world=Matrix.Translation((kay,.25,-.0))@Matrix.Scale(-1,4,(1,0,0))@o.matrix_world;sc.collection.objects.link(c);ek.append(c)
            yeni+=ek;ms=ms+ek;bpy.context.view_layer.update()
    P=nokta(ms);lo=P.min(0);hi=P.max(0);W=hi[0]-lo[0];H=hi[2]-lo[2];co.location=((lo[0]+hi[0])/2,-6,(lo[2]+hi[2])/2);S=2;gx,gy=128*S,128*span*S;sc.render.resolution_x,sc.render.resolution_y=gx,gy
    cam.ortho_scale=max(H,W*span)/.972;p=f'/tmp/_yuva_{os.getpid()}.png';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.filepath=p;bpy.ops.render.render(write_still=True)
    a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255;al=a[...,3];c=a[...,:3];m=al>.6;Y=c@np.array([.2126,.7152,.0722],np.float32)
    # koyu ayrıntı siyaha gömülmez: yalnız gölgeler açılır, parlak uç ve renk oranı korunur
    med=float(np.percentile(Y[m],55)) if m.any() else .4;gam=float(np.clip(math.log(.36)/math.log(max(.05,med)),.62,1.05));Y2=np.where(Y>0,Y**gam,0);oran=np.clip(Y2/np.maximum(Y,1e-3),.8,3.2);c=np.clip(c*oran[...,None],0,1);g=c.mean(-1,keepdims=True);c=np.clip(g+(c-g)*1.10,0,1)
    i=Image.fromarray((np.dstack([c,al])*255+.5).astype(np.uint8),'RGBA')
    pm=np.asarray(i).astype(np.float32);pm[...,:3]*=pm[...,3:]/255;i=Image.fromarray(pm.astype(np.uint8),'RGBA').resize((128,128*span),Image.LANCZOS);q=np.asarray(i).astype(np.float32);q[...,:3]=np.clip(q[...,:3]*255/np.maximum(q[...,3:],1),0,255);i=Image.fromarray(q.astype(np.uint8),'RGBA')
    r,gk,b,al=i.split();rgb=Image.merge('RGB',(r,gk,b)).filter(ImageFilter.UnsharpMask(1.1,70,2));i=Image.merge('RGBA',(*rgb.split(),al));i.save(f'{out}/{ad}.webp',quality=91,method=6);print('simge',ad,span,flush=True)
    for o in yeni:bpy.data.objects.remove(o,do_unlink=True)
    bpy.ops.outliner.orphans_purge(do_recursive=True)
