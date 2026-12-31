"""Binek simgeleri: gerçek 3B modelden, saydam zemin 256x256. python3 simge.py takım…"""
import bpy,sys,math
from mathutils import Vector as V,Matrix
from PIL import Image
O='/home/claude/kor-diyar/oyun/assets/ui/'
for t in sys.argv[1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=True;S.cycles.max_bounces=3;S.render.film_transparent=True;S.view_settings.view_transform='Standard';S.view_settings.exposure=-.25;S.render.resolution_x=S.render.resolution_y=320
    W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.45,.48,.55,1);W.node_tree.nodes['Background'].inputs[1].default_value=.85
    for p,e in(((-2,-2.6,2.6),3.4),((2.8,-1.2,.6),1.6),((.3,2.6,2.2),3.6)):
        d=bpy.data.lights.new('l','SUN');d.energy=e;d.angle=.3;o=bpy.data.objects.new('l',d);S.collection.objects.link(o);o.rotation_euler=V(p).to_track_quat('Z','Y').to_euler()
    bpy.ops.import_scene.gltf(filepath=f'/root/binek/ham/{t}.glb');arm=next(o for o in bpy.data.objects if o.type=='ARMATURE');a=bpy.data.actions.get('idle') or next(x for x in bpy.data.actions if 'idle' in x.name);arm.animation_data_create();arm.animation_data.action=a
    if hasattr(arm.animation_data,'action_slot') and a.slots:arm.animation_data.action_slot=a.slots[0]
    S.frame_set(1);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();m=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.vertices)>500];P=[(o.evaluated_get(dg).matrix_world@v.co) for o in m for v in o.evaluated_get(dg).data.vertices]
    for q in m[0].data.materials[0].node_tree.nodes:
        if q.type=='BSDF_PRINCIPLED':q.inputs['Emission Strength'].default_value=1.4
    y=V((-.82,-1,.34)).normalized();R=y.to_track_quat('Z','Y').to_matrix();I=R.transposed();Q=[I@p for p in P];lo=[min(q[i] for q in Q) for i in(0,1)];hi=[max(q[i] for q in Q) for i in(0,1)];c=R@V(((lo[0]+hi[0])/2,(lo[1]+hi[1])/2,0));cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co;cd.type='ORTHO';cd.ortho_scale=max(hi[0]-lo[0],hi[1]-lo[1])*1.03;co.location=c+y*12;co.rotation_euler=R.to_euler();S.render.filepath='/tmp/_sb.png';bpy.ops.render.render(write_still=True)
    i=Image.open('/tmp/_sb.png').convert('RGBA');i=i.crop(i.getbbox());s=max(i.size);j=Image.new('RGBA',(s,s));j.paste(i,((s-i.width)//2,(s-i.height)//2));j.resize((192,192),Image.LANCZOS).save(O+f'kos_{t}_binek.webp','WEBP',quality=90,method=6);print('OK',t,flush=True)
