"""Stüdyo ışığında önizleme: python3 bak.py CIKTI.png kostum.glb [beden.glb headMin] [--a açı,açı] [--y bak_y] [--u uzaklık] [--s örnek]"""
import bpy,sys,math,numpy as np,argparse
from mathutils import Vector
p=argparse.ArgumentParser();p.add_argument('out');p.add_argument('glb');p.add_argument('beden',nargs='?');p.add_argument('hm',nargs='?',type=float,default=1.365);p.add_argument('--a',default='0,150');p.add_argument('--y',type=float,default=.90);p.add_argument('--u',type=float,default=3.6);p.add_argument('--s',type=int,default=20);p.add_argument('--b',default='620,900');p.add_argument('--f',type=float,default=55);p.add_argument('--x',type=float,default=0.);a=p.parse_args()
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES'
bpy.ops.import_scene.gltf(filepath=a.glb);K=[o for o in S.objects if o.type=='MESH' and len(o.data.vertices)>200]
for o in S.objects:
    if o.type=='ARMATURE':o.data.pose_position='REST'
bpy.context.view_layer.update();DZ=min((o.matrix_world@v.co).z for o in K for v in o.data.vertices);a.y+=DZ;a.hm+=DZ;print('DZ',DZ)
if a.beden:
    once=set(S.objects);bpy.ops.import_scene.gltf(filepath=a.beden)
    for o in set(S.objects)-once:
        if o.type=='ARMATURE':o.animation_data_clear();[setattr(b,'matrix_basis',b.matrix_basis.Identity(4)) for b in o.pose.bones]
        if o.type=='MESH' and len(o.data.vertices)>5000:
            me=o.data;n=len(me.vertices);c=np.empty(n*3);me.vertices.foreach_get('co',c);W=np.array(o.matrix_world);c=c.reshape(-1,3)@W[:3,:3].T+W[:3,3];g={v.index:v.name for v in o.vertex_groups};el=np.array([any('Hand' in g[q.group] and q.weight>.5 for q in v.groups) for v in me.vertices]);kal=(c[:,2]>a.hm)|el
            import bmesh;bm=bmesh.new();bm.from_mesh(me);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[v for v in bm.verts if not kal[v.index]],context='VERTS');bm.to_mesh(me)
        elif o.type=='MESH':o.hide_render=True
for o in S.objects:
    if o.type=='ARMATURE':o.data.pose_position='REST'
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.30,.34,.42,1);W.node_tree.nodes['Background'].inputs[1].default_value=.55
def isik(t,yer,g,r,b):
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','AREA'));l.data.energy=g;l.data.size=b;l.data.color=r;l.location=yer;l.rotation_euler=(Vector((0,0,a.y))-Vector(yer)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(l);return l
c=bpy.data.objects.new('k',bpy.data.cameras.new('k'));S.collection.objects.link(c);S.camera=c;c.data.lens=a.f;b=[int(v) for v in a.b.split(',')];S.render.resolution_x,S.render.resolution_y=b;S.cycles.samples=a.s;S.cycles.use_denoising=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
from PIL import Image
L=[]
for i,d in enumerate(a.a.split(',')):
    r=math.radians(float(d));yon=lambda x,y,z:(x*math.cos(r)-y*math.sin(r),x*math.sin(r)+y*math.cos(r),z);[bpy.data.objects.remove(o) for o in list(S.objects) if o.type=='LIGHT'];isik(0,yon(-2.2,-2.6,3.2),150,(1,.93,.84),1.4);isik(0,yon(2.8,-1.6,1.6),46,(.72,.84,1),2.);isik(0,yon(1.2,2.8,2.8),190,(.80,.90,1),1.);isik(0,yon(-2.4,2.2,1.4),80,(1,.8,.6),1.)
    q=yon(a.x,-a.u,a.y+.12);c.location=q;c.rotation_euler=(Vector(yon(a.x,0,a.y))-Vector(q)).to_track_quat('-Z','Y').to_euler();S.render.filepath=f'/tmp/v/_b{i}.png';bpy.ops.render.render(write_still=True);L.append(Image.open(S.render.filepath).convert('RGB'))
W=Image.new('RGB',(b[0]*len(L),b[1]));[W.paste(x,(i*b[0],0)) for i,x in enumerate(L)];W.save(a.out,quality=92)
