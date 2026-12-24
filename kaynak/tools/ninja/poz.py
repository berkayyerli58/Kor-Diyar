# python3 poz.py -- glb out '[[clip,frac,yaw,pitch],...]'
import bpy,sys,json,math
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=a[0]);s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.samples=8;s.render.resolution_x,s.render.resolution_y=450,600;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.78,.85,1)
l=bpy.data.lights.new('l','SUN');l.energy=2.5;lo=bpy.data.objects.new('l',l);lo.rotation_euler=(.8,.2,.5);s.collection.objects.link(lo);c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);s.collection.objects.link(co);s.camera=co;c.lens=60;s.view_settings.view_transform='Standard';s.render.image_settings.file_format='JPEG'
ar=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
for o in bpy.data.objects:
    if o.type=='MESH' and o.name.startswith('Ico'):o.hide_render=True
V=json.loads(a[2]);fs=[]
for i,(cl,fr,yaw,pt) in enumerate(V):
    ac=bpy.data.actions[cl];ar.animation_data.action=ac;ar.animation_data.action_slot=ac.slots[0]
    for t in ar.animation_data.nla_tracks:t.mute=True
    f=ac.frame_range[0]+(ac.frame_range[1]-ac.frame_range[0])*fr;s.frame_set(int(f),subframe=f%1)
    r=math.radians(yaw);p=math.radians(pt);d=Vector((math.sin(r)*math.cos(p),-math.cos(r)*math.cos(p),math.sin(p)));co.location=Vector((0,0,.88))+d*4;co.rotation_euler=(math.pi/2-p,0,r);s.render.filepath=f'/tmp/nin/pz_{i}.jpg';bpy.ops.render.render(write_still=True)
from PIL import Image
n=len(V);k=min(n,5);W=Image.new('RGB',(450*k,600*((n+k-1)//k)))
for i in range(n):W.paste(Image.open(f'/tmp/nin/pz_{i}.jpg'),(i%k*450,i//k*600))
W.save(a[1])
