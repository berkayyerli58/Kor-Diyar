"""Silah ve zırh simgesi / önizleme. python3 simge.py ÇIKTI boyut örnek girdi.glb..."""
import bpy,sys,math,os
from mathutils import Vector,Matrix
out,S,N=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=N;sc.cycles.use_denoising=True;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=S;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.55
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes['Background'];bg.inputs[1].default_value=1.5;tc=nt.nodes.new('ShaderNodeTexCoord');gr=nt.nodes.new('ShaderNodeTexGradient');mp=nt.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,math.pi/2,0);cr=nt.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.05,.05,.07,1);cr.color_ramp.elements[1].color=(.9,.92,1,1);nt.links.new(tc.outputs['Generated'],mp.inputs[0]);nt.links.new(mp.outputs[0],gr.inputs[0]);nt.links.new(gr.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0])
def isik(p,e,s,c):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
isik((-2.2,-2.6,2.6),190,1.2,(1,.95,.88));isik((2.8,-1.2,.6),110,.8,(.75,.86,1));isik((.3,2.6,2.2),240,1,(1,.98,.95));isik((-.5,-4.5,.8),260,3.2,(1,1,1))
cam=bpy.data.cameras.new('c');cam.type='ORTHO';co=bpy.data.objects.new('c',cam);co.location=(0,-6,0);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
for f in sys.argv[4:]:
    once=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);yeni=[o for o in bpy.data.objects if o not in once];k=os.path.basename(f)[:-4]
    ust=[o for o in yeni if o.parent is None];ms=[o for o in yeni if o.type=='MESH' and o.name!='Icosphere']
    for o in yeni:
        if o.name.startswith('Icosphere'):o.hide_render=True
    zirh='armor' in k;R=Matrix.Rotation(math.radians(-18 if zirh else 0),4,'Z') if zirh else Matrix.Rotation(math.radians(44),4,'Y')@Matrix.Rotation(math.radians(16 if k.startswith('war') else 28),4,'Z')
    for o in ust:o.matrix_world=R@o.matrix_world
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();P=[]
    for o in ms:
        if o.hide_render:continue
        e=o.evaluated_get(dg);P+=[e.matrix_world@v.co for v in e.data.vertices]
    lo=[min(p[i] for p in P) for i in (0,1,2)];hi=[max(p[i] for p in P) for i in (0,1,2)];co.location=((lo[0]+hi[0])/2,-6,(lo[2]+hi[2])/2);cam.ortho_scale=max(hi[0]-lo[0],hi[2]-lo[2])*1.05
    sc.render.filepath=f'{out}/{k}.png';sc.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
    for o in yeni:bpy.data.objects.remove(o,do_unlink=True)
