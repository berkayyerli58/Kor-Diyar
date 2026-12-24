import bpy,sys,math,json
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];src,out=a[0],a[1];views=json.loads(a[2]);res=json.loads(a[3]) if len(a)>3 else [500,900]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.render.resolution_x,s.render.resolution_y=res
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.78,.85,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.1
l=bpy.data.lights.new('l','SUN');l.energy=2.5;lo=bpy.data.objects.new('l',l);lo.rotation_euler=(.8,.2,.5);s.collection.objects.link(lo)
c=bpy.data.cameras.new('c');c.type='ORTHO';co=bpy.data.objects.new('c',c);s.collection.objects.link(co);s.camera=co
s.view_settings.view_transform='Standard';s.render.image_settings.file_format='JPEG'
for i,(yaw,cx,cy,cz,sc) in enumerate(views):
    r=math.radians(yaw);d=Vector((math.sin(r),-math.cos(r),0));co.location=Vector((cx,cy,cz))+d*5;co.rotation_euler=(math.pi/2,0,r);c.ortho_scale=sc
    s.render.filepath=f'{out}_{i}.jpg';bpy.ops.render.render(write_still=True)
