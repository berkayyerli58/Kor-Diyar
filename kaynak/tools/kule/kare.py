"""Stüdyo görüntüsü: python3 kare.py model.glb çıktı.jpg [klip kare]"""
import bpy,sys,math
from mathutils import Vector
import numpy as np
def kur():
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=10;S.cycles.use_denoising=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.16,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55;return S
def cek(glb,out,kareler=(((.55,-1,.12),1.),((-.9,.9,.25),1.)),W=440,Hh=540,isi=1.,klip=None,t=0.,sp=10,yakin=None):
    S=kur();S.cycles.samples=sp;S.cycles.max_bounces=4;S.cycles.diffuse_bounces=2;S.cycles.glossy_bounces=2;bpy.ops.import_scene.gltf(filepath=glb);o=[x for x in S.objects if x.type=='MESH' and not x.name.startswith('Ico')][0]
    if klip:
        ar=[x for x in S.objects if x.type=='ARMATURE'][0];ac=[a for a in bpy.data.actions if a.name.startswith(klip)][0];ar.animation_data_create();ar.animation_data.action=ac
        try:ar.animation_data.action_slot=ac.slots[0]
        except Exception:pass
        S.frame_set(int(t*24))
    dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);P=np.array([(e.matrix_world@v.co)[:] for v in e.to_mesh().vertices]);lo,hi=P.min(0),P.max(0);c=(lo+hi)/2;R=np.linalg.norm(hi-lo)/2
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,lo[2]));m=bpy.data.materials.new('z');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.045,.042,.04,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.75;bpy.context.object.data.materials.append(m)
    for p,en,s,cl in(((-1.5,-2.,1.9),150,1.3,(1,.86,.7)),((2.4,-.6,.8),45,2.,(.55,.7,1)),((.6,2.4,1.9),240,1.,(1,.55,.3)),((-2.2,1.6,1.),90,1.,(.5,.65,1))):
        l=bpy.data.lights.new('a','AREA');l.energy=en*R*R*isi;l.size=s*R;l.color=cl;q=bpy.data.objects.new('a',l);S.collection.objects.link(q);q.location=Vector(c)+Vector(p)*R;q.rotation_euler=(Vector(c)-q.location).to_track_quat('-Z','Y').to_euler()
    cm=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cm);S.camera=cm;fs=[]
    for i,(d,z) in enumerate(kareler):
        h=Vector(c) if yakin is None else Vector((lo+(hi-lo)*np.array(yakin))[:]);cm.location=h+Vector(d).normalized()*R*3.9/z;cm.rotation_euler=(h-cm.location).to_track_quat('-Z','Y').to_euler();cm.data.lens=62;S.render.resolution_x=W;S.render.resolution_y=Hh;S.render.image_settings.file_format='PNG';S.render.filepath=f'{out}.{i}.png';bpy.ops.render.render(write_still=True);fs.append(f'{out}.{i}.png')
    import cv2;cv2.imwrite(out,np.hstack([cv2.imread(f) for f in fs]),[1,90]);import os;[os.remove(f) for f in fs]
if __name__=='__main__':
    a=sys.argv
    if len(a)>3 and a[3]=='bas':cek(a[1],a[2],yakin=(.5,.5,float(a[4]) if len(a)>4 else .74),kareler=(((.5,-1,.02),2.7),((-.35,-1,-.1),2.7)));sys.exit()
    cek(a[1],a[2],klip=a[3] if len(a)>3 else None,t=float(a[4]) if len(a)>4 else 0.)
