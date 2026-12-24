import bpy,math
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='/tmp/nin/ninja.glb');s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
ar=[o for o in bpy.data.objects if o.type=='ARMATURE'][0];ar.data.pose_position='REST'
m=bpy.data.materials.new('s');m.use_nodes=True;n=m.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputMaterial');e=n.nodes.new('ShaderNodeEmission');g=n.nodes.new('ShaderNodeLayerWeight');g.inputs[0].default_value=.28;r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.045,.038,.030,1);r.color_ramp.elements[1].color=(.52,.44,.33,1);n.links.new(g.outputs['Facing'],r.inputs[0]);n.links.new(r.outputs[0],e.inputs[0]);n.links.new(e.outputs[0],o.inputs[0])
for q in bpy.data.objects:
    if q.type=='MESH':
        q.hide_render=q.name.startswith('Ico')
        for sl in q.material_slots:sl.material=m
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1.80;co=bpy.data.objects.new('c',c);co.location=(0,-5,-.10);co.rotation_euler=(math.pi/2,0,0);s.collection.objects.link(co);s.camera=co;s.render.resolution_x=560;s.render.resolution_y=1200;s.render.filepath='/tmp/nin/sil.png';bpy.ops.render.render(write_still=True)
from PIL import Image
a=Image.open('/tmp/nin/sil.png');a=a.crop(a.getbbox());a=a.resize((int(a.size[0]*629/a.size[1]),629),Image.LANCZOS);a.save('/home/claude/kor-diyar/oyun/assets/ui/siluet_nin.webp',quality=88);print(a.size)
