"""Ninja ekipman simgeleri, oyundaki GLB'lerden. python3 simge_nin.py SILAH_KLASORU ZIRH_KLASORU ÇIKTI"""
import bpy,sys,math,os
from mathutils import Vector,Matrix
SK,ZK,out=sys.argv[1:4];S=320;_a=sys.argv
sys.argv=['x',out,str(S),'24'];exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'simge.py')).read().split('for f in sys.argv[4:]')[0]);sys.argv=_a
sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=-.30
from PIL import Image,ImageFilter
L=[(f'{SK}/nin_h{t}.glb','silah',t) for t in range(14)]+[(f'{SK}/nin_y{t}.glb','yay',t) for t in range(14)]+[(f'{ZK}/nin_armor_t{t}.glb','zirh',t) for t in range(14)]
for f,tur,t in L:
    once=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);yeni=[o for o in bpy.data.objects if o not in once];ms=[o for o in yeni if o.type=='MESH' and not o.name.startswith('Icosphere')]
    for o in yeni:
        if o.name.startswith('Icosphere'):o.hide_render=True
        if o.type=='ARMATURE':o.data.pose_position='REST'
    R=Matrix.Rotation(math.radians(-24),4,'Z') if tur=='zirh' else Matrix.Rotation(math.radians(42 if tur=='silah' else 38),4,'Y')@Matrix.Rotation(math.radians(12),4,'Z')
    for o in yeni:
        if o.parent is None:o.matrix_world=R@o.matrix_world
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();P=[o.evaluated_get(dg).matrix_world@v.co for o in ms for v in o.evaluated_get(dg).data.vertices];lo=[min(p[i] for p in P) for i in range(3)];hi=[max(p[i] for p in P) for i in range(3)]
    if tur=='zirh':
        h=hi[2]-lo[2];alt=hi[2]-h*.66;Q=[p for p in P if p.z>alt];x0=min(p.x for p in Q);x1=max(p.x for p in Q);co.location=((x0+x1)/2,-6,(hi[2]+alt)/2);cam.ortho_scale=max(x1-x0,hi[2]-alt)*1.03
    else:co.location=((lo[0]+hi[0])/2,-6,(lo[2]+hi[2])/2);cam.ortho_scale=max(hi[0]-lo[0],hi[2]-lo[2])*1.03
    p=f'/tmp/_sim.png';sc.render.image_settings.file_format='PNG';sc.render.filepath=p;bpy.ops.render.render(write_still=True)
    i=Image.open(p).convert('RGBA').resize((160,160),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,60,2));i.save(f'{out}/nin_{tur}_t{t}.webp',quality=90,method=6)
    for o in yeni:bpy.data.objects.remove(o,do_unlink=True)
