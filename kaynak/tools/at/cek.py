import bpy,sys,math
sys.path.insert(0,'/home/claude/kor-diyar/kaynak/tools/ikon3d')
import lib
from mathutils import Vector as V
lib_S=None
def studyo(px,py,orn=24):
    S=bpy.context.scene;r=S.render;r.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=orn;c.use_denoising=True;c.max_bounces=5;r.resolution_x=px;r.resolution_y=py;r.film_transparent=False;r.threads_mode='FIXED';r.threads=2
    S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
    w=bpy.data.worlds.get('w') or bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes.get('Background');bg.inputs[0].default_value=(.42,.46,.52,1);bg.inputs[1].default_value=.9
    for n,(p,e,b) in {'k':((-3,-3,4),260,1.6),'r':((3,3,3),220,1.4)}.items():
        d=bpy.data.lights.new(n,'AREA');d.energy=e;d.size=b;o=bpy.data.objects.new(n,d);S.collection.objects.link(o);o.location=p;o.rotation_euler=(V((0,0,.6))-V(p)).to_track_quat('-Z','Y').to_euler()
def kare(yol,yon,hedef,olcek):
    S=bpy.context.scene;cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);S.collection.objects.link(co);S.camera=co;cd.type='ORTHO';cd.ortho_scale=olcek;y=V(yon).normalized();co.location=V(hedef)+y*6;co.rotation_euler=y.to_track_quat('Z','Y').to_euler();S.render.filepath=yol;bpy.ops.render.render(write_still=True)
