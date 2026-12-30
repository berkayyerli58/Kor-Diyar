import sys;sys.path.insert(0,'/tmp/at');sys.path.insert(0,'/home/claude/kor-diyar/kaynak/tools/at')
from cek import *;import kosum as Q,lib
from mathutils.bvhtree import BVHTree
from mathutils import Matrix
import traceback
def ac(koyu=False):
    bpy.ops.wm.open_mainfile(filepath='/tmp/at/at.blend');lib.S=bpy.context.scene;bpy.data.objects.remove(bpy.data.objects['Icosphere']);arm=bpy.data.objects['purebind_armature'];arm.data.pose_position='REST';at=bpy.data.objects['Mesh_0']
    bpy.context.view_layer.update();me=at.data.copy();me.transform(Matrix.Scale(Q.OL,4)@at.matrix_world);h=bpy.data.objects.new('at',me);bpy.context.scene.collection.objects.link(h);at.hide_render=True;bpy.context.view_layer.update();Q.hazirla(BVHTree.FromObject(h,bpy.context.evaluated_depsgraph_get()));return h
def koyu(h):
    import os,numpy as np
    from PIL import Image
    if not os.path.exists('/tmp/at/koyu.png'):
        a=np.asarray(Image.open('/tmp/at/Image_0.png').convert('RGB')).astype(np.float32)/255;l=a@np.array([.3,.59,.11],np.float32);sat=a.max(2)-a.min(2);kah=np.clip((sat-.10)/.18,0,1)[...,None]
        ton=np.stack([l*.40+.012,l*.335+.010,l*.32+.012],2)*(.75+.5*l[...,None]);gri=a*np.where(l>.45,.62,1)[...,None];o=ton*kah+gri*(1-kah);Image.fromarray((o.clip(0,1)*255).astype('uint8')).save('/tmp/at/koyu.png')
    m=h.data.materials[0].copy();h.data.materials[0]=m
    for n in m.node_tree.nodes:
        if n.type=='TEX_IMAGE' and n.image.name.startswith('Image_0'):n.image=bpy.data.images.load('/tmp/at/koyu.png')
T={k:(lambda M,k=k:Q.yap(M,Q.TAKIM[k](M))) for k in Q.TAKIM}
if __name__=='__main__':
    for t in sys.argv[1:]:
        h=ac();
        if t=='kl':koyu(h)
        studyo(800,640,16)
        try:T[t](Q.malz())
        except Exception:traceback.print_exc()
        print(t,sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH' and o.name not in('at','Mesh_0')))
        kare(f'/tmp/at/k_{t}_1.png',(.9,-.75,.35),(0,-.1,1.12),3.1);kare(f'/tmp/at/k_{t}_2.png',(.75,.8,.55),(0,-.1,1.12),3.1)
