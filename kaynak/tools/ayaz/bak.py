import bpy,sys,math,numpy as np
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=14;sc.cycles.use_denoising=True;sc.render.resolution_x=620;sc.render.resolution_y=470
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.55,.70,1);w.node_tree.nodes['Background'].inputs[1].default_value=.8
L=bpy.data.objects.new('g',bpy.data.lights.new('g','SUN'));L.data.energy=3.2;L.rotation_euler=(.8,.25,.7);sc.collection.objects.link(L);cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;sc.view_settings.view_transform='Standard'
for f in sys.argv[2:]:
    for o in [o for o in sc.objects if o.type in('MESH','EMPTY')]: bpy.data.objects.remove(o)
    bpy.ops.import_scene.gltf(filepath=f);ob=[o for o in sc.objects if o.type=='MESH'][0]
    for mt in ob.data.materials:
        n=mt.node_tree
        if not [x for x in n.nodes if x.type=='VERTEX_COLOR']:
            B=n.nodes['Principled BSDF'];s=B.inputs['Base Color'];src=s.links[0].from_socket;v=n.nodes.new('ShaderNodeVertexColor');v.layer_name=ob.data.color_attributes[0].name;mx=n.nodes.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1;n.links.new(src,mx.inputs[1]);n.links.new(v.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],s)
    bb=np.array([ob.matrix_world@Vector(c) for c in ob.bound_box]);c=bb.mean(0);r=np.linalg.norm(bb.max(0)-bb.min(0))/2
    for i,(az,el,k) in enumerate(((.95,.12,2.6),(.25,.05,1.75))):
        d=np.array([math.sin(az),-math.cos(az),math.tan(el)]);t=c.copy()
        if i: t=c+np.array([0,-r*.45,r*.16])
        cam.location=t+d/np.linalg.norm(d)*r*k;cam.rotation_euler=(Vector(t)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=42;sc.render.filepath=f'{sys.argv[1]}/{f.split("/")[-1][:-4]}_{i}.png';bpy.ops.render.render(write_still=True)
