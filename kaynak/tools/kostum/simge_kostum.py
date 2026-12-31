"""Kostüm simgeleri: gerçek 3B modelden, saydam zemin. python3 simge_kostum.py [id ...]"""
import bpy,sys,os,re,math,json
from mathutils import Vector,Matrix
from PIL import Image
K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..');D=K+'/oyun/assets/kostum/';O=K+'/oyun/assets/ui/'
T=re.findall(r"\{id:'(\w+)',no:\d+,(?:cins:'(\w)'|cls:'(\w+)'),tur:'(\w+)',(yay:1,)?",open(K+'/kaynak/src/kostum_veri.js').read())
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=True;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=-.45
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.42,.45,.52,1);W.node_tree.nodes['Background'].inputs[1].default_value=.75
for p,e,s,c in(((-2.2,-2.6,2.6),190,1.2,(1,.95,.88)),((2.8,-1.2,.6),110,.8,(.75,.86,1)),((.3,2.6,2.2),240,1,(1,.98,.95)),((-.5,-4.5,.8),200,3.2,(1,1,1))):
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','AREA'));l.data.energy=e;l.data.size=s;l.data.color=c;l.location=p;l.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(l)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));cam.data.type='ORTHO';cam.rotation_euler=(math.pi/2,0,0);S.collection.objects.link(cam);S.camera=cam
for id,cins,cls,tur,yay in T:
    if sys.argv[1:] and id not in sys.argv[1:]:continue
    zirh=tur=='zirh';f=D+id+({'e':'_war','k':'_spi'}[cins] if zirh else '')+'.glb'
    ham=f.replace(D,'/root/isler/kostum/cikti/')# sıkıştırılmamış asıl dosya ve renk eşlerinin tam kopyası burada
    if os.path.exists(ham):f=ham
    if not os.path.exists(f):print('yok',id);continue
    h=2 if zirh or cls in('nin','spi') or cls=='war' and not yay else 3;once=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);y=[o for o in bpy.data.objects if o not in once]
    for o in y:
        if o.name.startswith('Icosphere'):o.hide_render=True
        if o.type=='ARMATURE':o.data.pose_position='REST'
    R=Matrix.Rotation(math.radians(22),4,'Z') if zirh else Matrix.Rotation(math.radians(0),4,'Z')@Matrix.Rotation(math.radians(18 if h==2 else 12),4,'Y')
    for o in y:
        if o.parent is None:o.matrix_world=R@o.matrix_world
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();P=[o.evaluated_get(dg).matrix_world@v.co for o in y if o.type=='MESH' and not o.hide_render for v in o.evaluated_get(dg).data.vertices]
    lo=[min(p[i] for p in P) for i in(0,1,2)];hi=[max(p[i] for p in P) for i in(0,1,2)];cam.location=((lo[0]+hi[0])/2,-6,(lo[2]+hi[2])/2);b=max((hi[2]-lo[2])*1.03,(hi[0]-lo[0])*h*1.03);S.render.resolution_x,S.render.resolution_y=256,256*h;cam.data.ortho_scale=b;S.render.filepath='/tmp/sg/_s%d.png'%os.getpid();bpy.ops.render.render(write_still=True)
    Image.open('/tmp/sg/_s%d.png'%os.getpid()).convert('RGBA').resize((128,128*h),Image.LANCZOS).save(O+'kos_'+id+'.webp','WEBP',quality=90,method=6);print(id,h,flush=True)
    for o in y:bpy.data.objects.remove(o,do_unlink=True)
