import sys;sys.path.insert(0,'/tmp/hyd')
from insan import *;import bpy,math
M=kur(dict(kas=1.,kilo=.48,yas=.30),{'eyebrows/eyebrows-angle-down':.7,'chin/chin-width-incr':.4,'nose/nose-scale-horiz-incr':.4,'cheek/l-cheek-bones-incr':.6})
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mesh(n,g):
    f=[q for q,a in zip(M['F'],M['G']) if g(a)];ft=[q for q,a in zip(M['FT'],M['G']) if g(a)];u=np.unique(np.concatenate(f));m={v:i for i,v in enumerate(u)};P=M['V'][u]*.1;P=np.stack([P[:,0],-P[:,2],P[:,1]],1);me=bpy.data.meshes.new(n);me.from_pydata(P.tolist(),[],[[m[v] for v in q] for q in f]);L=me.uv_layers.new(name='UV');L.data.foreach_set('uv',M['T'][np.concatenate(ft)].astype('f4').ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o,P
b,P=mesh('govde',lambda a:a=='body');b.modifiers.new('s','SUBSURF').render_levels=2
e,_=mesh('goz',lambda a:a in('helper-l-eye','helper-r-eye'))
mt=bpy.data.materials.new('ten');mt.use_nodes=True;B=mt.node_tree.nodes['Principled BSDF'];B.inputs['Base Color'].default_value=(.38,.20,.12,1);B.inputs['Roughness'].default_value=.48;B.inputs['Subsurface Weight'].default_value=.15;B.inputs['Subsurface Radius'].default_value=(.01,.003,.0015);b.data.materials.append(mt)
print('boy',P[:,2].min(),P[:,2].max())
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.38,.42,1);w.node_tree.nodes['Background'].inputs[1].default_value=.5
def isik(p,e,s,c): l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=s;l.color=c;o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=p;o.rotation_euler=(__import__('mathutils').Vector((0,0,P[:,2].mean()))-o.location).to_track_quat('-Z','Y').to_euler()
isik((-2.2,-2.4,1.6),220,1.2,(1,.93,.85));isik((2.6,-1,.8),60,2,(.7,.8,1));isik((.8,2.4,1.6),160,1,(1,1,1))
S.render.engine='CYCLES';S.cycles.samples=24;S.cycles.use_denoising=True;S.view_settings.view_transform='AgX'
c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(c);S.camera=c
def cek(f,pos,tar,lens,W,H): c.location=pos;c.rotation_euler=(__import__('mathutils').Vector(tar)-c.location).to_track_quat('-Z','Y').to_euler();c.data.lens=lens;S.render.resolution_x=W;S.render.resolution_y=H;S.render.filepath=f;S.render.image_settings.file_format='JPEG';bpy.ops.render.render(write_still=True)
z0,z1=P[:,2].min(),P[:,2].max();m=(z0+z1)/2
cek('/tmp/hyd/a.jpg',(1.6,-5.2,m+.2),(0,0,m),60,520,760);cek('/tmp/hyd/b.jpg',(.35,-1.1,z1-.12),(0,0,z1-.14),70,600,760)
