"""python3 pisir.py k1 ...: koşumu birleştirir, ağırlık verir, 2048 atlasa pişirir, /tmp/at/<ad>.glb ve dokuları yazar"""
import sys,time;sys.path.insert(0,'/tmp/at');sys.path.insert(0,'/home/claude/kor-diyar/kaynak/tools/at')
from dene import *
import bmesh,numpy as np
from PIL import Image
from mathutils import Vector as V
PX=2048
def isle(ad):
    t0=time.time();h=ac();S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.render.threads_mode='FIXED';S.render.threads=2
    at=bpy.data.objects['Mesh_0'];arm=bpy.data.objects['purebind_armature'];Q.yap(None,Q.TAKIM[ad](Q.malz()));bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    gad=[g.name for g in at.vertex_groups];agir=[{gad[g.group]:g.weight for g in v.groups if g.weight>.004} for v in at.data.vertices];bv=BVHTree.FromObject(h,dg);pol=[tuple(p.vertices) for p in h.data.polygons];ko=[v.co.copy() for v in h.data.vertices]
    def yuzey(p):
        q,n,i,d=bv.find_nearest(p);a,b,c=pol[i][:3];A,B,C=ko[a],ko[b],ko[c];w=mathutils_bary(q,A,B,C);o={}
        for vi,k in zip((a,b,c),w):
            for g,x in agir[vi].items():o[g]=o.get(g,0)+x*k
        return o
    ZN=[(-1.10,'head'),(-.86,'neck2'),(-.62,'neck_02'),(-.45,'chest'),(-.17,'spine2')]
    def kural(k,p):
        if k=='eyer':return {'spine2':.55,'spine_02':.45}
        if k=='bas':
            if p.y<=ZN[0][0] or p.z>1.72:return {'head':1}
            for (a,x),(b,y) in zip(ZN,ZN[1:]):
                if p.y<=b:t=(p.y-a)/(b-a);return {x:1-t,y:t}
            return {'spine2':1}
        w=yuzey(p)
        if k=='kumas':
            o={}
            for g,x in w.items():
                y={'rearLwr.L':'rearUpr.L','rearLwr.R':'rearUpr.R','rearHorselink.L':'rearUpr.L','rearHorselink.R':'rearUpr.R','frontLwr.L':'frontUpr.L','frontLwr.R':'frontUpr.R','tail_01':'hips','tail1':'hips','tail_03':'hips'}.get(g,g)
                if 'rearUpr' in y:o['hips']=o.get('hips',0)+x*.45;x*=.55
                if 'frontUpr' in y or 'frontLeg' in y:o['chest']=o.get('chest',0)+x*.5;x*=.5
                o[y]=o.get(y,0)+x
            return o
        return {({'tail_01':'hips','tail1':'hips'}.get(g,g)):x for g,x in w.items()}
    L=[]
    for o in [o for o in bpy.data.objects if o.get('kural')]:
        if not o.data.vertices or (o.data.materials and o.data.materials[0].name.startswith('kcam')):continue
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);me.transform(o.matrix_world);y=bpy.data.objects.new('p',me);S.collection.objects.link(y);k=o['kural']
        if 'p' not in me.uv_layers:me.uv_layers.new(name='p')
        for i,v in enumerate(me.vertices):
            w=sorted(kural(k,v.co).items(),key=lambda x:-x[1])[:4];s=sum(x for _,x in w) or 1
            for g,x in w:(y.vertex_groups.get(g) or y.vertex_groups.new(name=g)).add([i],x/s,'REPLACE')
        L.append(y)
    for o in [o for o in bpy.data.objects if o.get('kural')]:bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();T=L[0];T.name=ad;ham=sum(len(p.vertices)-2 for p in T.data.polygons)
    if ham>Q.UCGEN[ad]:
        x=T.modifiers.new('d','DECIMATE');x.ratio=Q.UCGEN[ad]/ham;x.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    T.data.shade_smooth()
    # aynı malzeme kopyalarını birleştir
    u=T.data.uv_layers.new(name='atlas');T.data.uv_layers.active=u;u.active_render=True;bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.0015,area_weight=.6,correct_aspect=True,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.0018,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
    print(ad,'üçgen',ham,'->',len(T.data.polygons),'malzeme',len(T.data.materials),round(time.time()-t0),flush=True)
    R={}
    for k,sr in(('renk',1),('nor',0),('pur',0),('met',0)):
        im=bpy.data.images.new(ad+k,PX,PX,alpha=False,float_buffer=False);im.colorspace_settings.name='sRGB' if sr else 'Non-Color';R[k]=im
    ms=list({m.name:m for m in T.data.materials if m}.values())
    for m in ms:
        n=m.node_tree.nodes;x=n.new('ShaderNodeTexImage');x.name='HEDEF';x.select=True;n.active=x;b=n.get('Principled BSDF');e=n.new('ShaderNodeEmission');e.name='YAY';m['c']=1
    S.render.bake.margin=6;S.render.bake.use_selected_to_active=False
    def bagla(m,soket):
        n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];e=n['YAY'];o=n['Material Output'];s=b.inputs[soket]
        for q in list(e.inputs[0].links):l.remove(q)
        if s.links:l.new(s.links[0].from_socket,e.inputs[0])
        else:v=s.default_value;e.inputs[0].default_value=tuple(v)[:3]+(1,) if hasattr(v,'__len__') else (v,v,v,1)
        l.new(e.outputs[0],o.inputs['Surface'])
    for k,sok in(('renk','Base Color'),('pur','Roughness'),('met','Metallic'),('nor',None)):
        for m in ms:
            m.node_tree.nodes['HEDEF'].image=R[k];m.node_tree.nodes.active=m.node_tree.nodes['HEDEF']
            if sok:bagla(m,sok)
            else:m.node_tree.links.new(m.node_tree.nodes['Principled BSDF'].outputs[0],m.node_tree.nodes['Material Output'].inputs['Surface'])
        S.cycles.samples={'renk':20,'nor':6}.get(k,4);bpy.ops.object.select_all(action='DESELECT');T.select_set(True);bpy.context.view_layer.objects.active=T;bpy.ops.object.bake(type='EMIT' if sok else 'NORMAL');im=R[k];im.filepath_raw=f'/tmp/at/{ad}_{k}.png';im.file_format='PNG';im.save();print(' ',k,round(time.time()-t0),flush=True)
    p=np.asarray(Image.open(f'/tmp/at/{ad}_pur.png').convert('L'));q=np.asarray(Image.open(f'/tmp/at/{ad}_met.png').convert('L'));Image.fromarray(np.stack([np.full_like(p,255),p,q],2)).save(f'/tmp/at/{ad}_orm.png')
    # tek malzemeli dışa aktarım, atın kemik ölçüsünde
    nm=bpy.data.materials.new('kosum');T.data.materials.clear();T.data.materials.append(nm)
    for l in [l for l in T.data.uv_layers if l.name!='atlas']:T.data.uv_layers.remove(l)
    T.data.transform(arm.matrix_world.inverted()@Matrix.Scale(1/Q.OL,4));T.parent=arm;a=T.modifiers.new('a','ARMATURE');a.object=arm
    bpy.ops.object.select_all(action='DESELECT');T.select_set(True);arm.select_set(True);bpy.ops.export_scene.gltf(filepath=f'/tmp/at/{ad}_ham.glb',use_selection=True,export_animations=False,export_materials='PLACEHOLDER',export_yup=True,export_normals=True,export_tangents=False,export_rest_position_armature=True);print(' bitti',round(time.time()-t0),flush=True)
def mathutils_bary(p,a,b,c):
    u,v,w=b-a,c-a,p-a;d00,d01,d11,d20,d21=u.dot(u),u.dot(v),v.dot(v),w.dot(u),w.dot(v);d=d00*d11-d01*d01
    if abs(d)<1e-14:return 1,0,0
    y=(d11*d20-d01*d21)/d;z=(d00*d21-d01*d20)/d;return 1-y-z,y,z
if __name__=='__main__':
    for a in sys.argv[1:]:isle(a)
