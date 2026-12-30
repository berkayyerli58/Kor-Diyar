import bpy,math,sys
sys.path.insert(0,'/home/claude/kor-diyar/kaynak/tools/ikon3d')
from mathutils import Vector as V
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/root/isler/Meshy_AI_Chestnut_Thunder_20261229_animate.glb')
for o in bpy.data.objects:print(o.name,o.type,o.parent and o.parent.name,[round(x,3) for x in o.location],[round(x,3) for x in o.dimensions],o.scale[:])
for i in bpy.data.images:print(i.name,i.size[:]);i.file_format='PNG';i.filepath_raw='/tmp/at/'+i.name.replace(' ','_')+'.png';i.save()
for a in bpy.data.actions:print(a.name,a.frame_range[:])
arm=next(o for o in bpy.data.objects if o.type=='ARMATURE');print([ (b.name,[round(x,3) for x in (arm.matrix_world@b.head_local)]) for b in arm.data.bones])
bpy.ops.wm.save_as_mainfile(filepath='/tmp/at/at.blend')
