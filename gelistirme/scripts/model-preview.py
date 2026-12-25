"""Read-only 3D asset inspection and four-camera render; input is never saved."""
import argparse, json, math, sys
from pathlib import Path
import bpy
from mathutils import Vector

def main():
    p=argparse.ArgumentParser()
    p.add_argument("input")
    p.add_argument("output")
    p.add_argument("--frame",type=int,default=1)
    p.add_argument("--resolution",type=int,default=640)
    p.add_argument("--report-only",action="store_true")
    args=p.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    src=Path(args.input).resolve()
    out=Path(args.output).resolve()
    if not src.is_file() or src.suffix.lower() not in (".glb",".gltf",".fbx"):
        p.error("input must be an existing GLB, glTF or FBX")
    if not 128<=args.resolution<=2048: p.error("resolution 128..2048")
    out.mkdir(parents=True,exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if src.suffix.lower()==".fbx": bpy.ops.import_scene.fbx(filepath=str(src))
    else: bpy.ops.import_scene.gltf(filepath=str(src))
    original=list(bpy.context.scene.objects)
    meshes=[x for x in original if x.type=="MESH"]
    if not meshes: raise RuntimeError("No meshes found")
    scene=bpy.context.scene
    scene.frame_set(args.frame)
    bpy.context.view_layer.update()
    deps=bpy.context.evaluated_depsgraph_get()
    points=[]
    data=[]
    for obj in meshes:
        evaluated=obj.evaluated_get(deps)
        points.extend(evaluated.matrix_world @ Vector(c) for c in evaluated.bound_box)
        obj.data.calc_loop_triangles()
        skinned=any(m.type=="ARMATURE" for m in obj.modifiers)
        data.append({"name":obj.name,"vertices":len(obj.data.vertices),"triangles":len(obj.data.loop_triangles),
            "material_slots":len(obj.material_slots),"skinned":skinned,
            "zero_weight_vertices":sum(not any(g.weight>1e-6 for g in v.groups) for v in obj.data.vertices) if skinned else None})
    low=Vector(tuple(min(v[i] for v in points) for i in range(3)))
    high=Vector(tuple(max(v[i] for v in points) for i in range(3)))
    center=(low+high)/2
    radius=max((v-center).length for v in points)
    radius=max(radius,.01)
    report={"input":src.name,"frame":args.frame,"mesh_count":len(meshes),"triangles":sum(x["triangles"] for x in data),
        "bounds_min":list(low),"bounds_max":list(high),"meshes":data,
        "armatures":[{"name":a.name,"bone_count":len(a.data.bones),"bones":[b.name for b in a.data.bones]} for a in original if a.type=="ARMATURE"],
        "actions":[{"name":a.name,"frames":list(a.frame_range)} for a in bpy.data.actions],
        "note":"Preview uses imported pose/NLA at selected frame. Review rig, textures, clipping and game compatibility separately."}
    (out/"report.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    if args.report_only: return
    scene.render.engine="CYCLES"
    scene.cycles.device="CPU"
    scene.cycles.samples=12
    scene.cycles.use_denoising=False
    scene.render.resolution_x=args.resolution
    scene.render.resolution_y=args.resolution
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    scene.world=bpy.data.worlds.new("Preview")
    scene.world.use_nodes=True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value=(.18,.18,.18,1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value=.65
    def aim(obj, target): obj.rotation_euler=(target-obj.location).to_track_quat("-Z","Y").to_euler()
    for i,(offset,power,size) in enumerate([((3,-4,5),1000,4),((-4,-2,3),500,4),((1,4,5),850,3)]):
        bpy.ops.object.light_add(type="AREA",location=center+Vector(offset)*radius)
        light=bpy.context.object
        light.data.energy=power*radius**2
        light.data.shape="DISK"
        light.data.size=size*radius
        aim(light,center)
    bpy.ops.object.camera_add()
    cam=bpy.context.object
    scene.camera=cam
    cam.data.type="ORTHO"
    cam.data.ortho_scale=2.35*radius
    cam.data.clip_start=max(radius*.001,.0001)
    cam.data.clip_end=radius*30
    # Blender glTF import converts Y-up into Z-up. Front convention: -Y.
    for name,vec in [("front",(0,-1,.08)),("right",(1,0,.08)),("back",(0,1,.08)),("left",(-1,0,.08))]:
        cam.location=center+Vector(vec).normalized()*radius*4
        aim(cam,center)
        scene.render.filepath=str(out/(name+".png"))
        bpy.ops.render.render(write_still=True)
    print("Preview files:",out)
if __name__=="__main__": main()
