import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {MeshoptSimplifier} from 'meshoptimizer';
const read=p=>fs.readFileSync(new URL(p,import.meta.url)),src=read('../src/game_model_pipeline.js').toString(),perf=read('../src/game_perf.js').toString(),lod=perf.slice(perf.indexOf('function simplifyGeo('),perf.indexOf('async function buildCharLOD('));
const api=new Function('THREE','SkeletonUtils','MeshoptSimplifier','ANISO','qk',src+lod+';return {inspect:kdInspectModel,read:kdReadGLB,can:kdCanIndexLOD,lod:kdLODLevel,simplify:simplifyGeo,compatible:kdEquipmentCompatibility,attach:kdAttachCompatibleEquipment,pbr:kdPbrMaterial,pack:kdReadMapPack}')(THREE,SkeletonUtils,MeshoptSimplifier,16,'high');
const ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
function geometryOnly(b){const jlen=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+jlen)),bin=b.subarray(28+jlen);for(const m of j.meshes)for(const p of m.primitives)delete p.material;for(const k of ['materials','textures','images','samplers'])delete j[k];let d=Buffer.from(JSON.stringify(j));d=Buffer.concat([d,Buffer.alloc((4-d.length%4)%4,32)]);const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+d.length+bin.length,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return ab(Buffer.concat([h,d,bh,bin]))}
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
test('actual uploaded character and animal GLBs pass structural admission, without any optimization/animation',async()=>{
 for(const n of ['warrior','mage','spirit','assassin','../meshy/saber','../meshy/fox','../meshy/cat_real','../meshy/rabbit','../meshy/pig','../meshy/ram_curly','../meshy/npc_darksteel']){
  const character=!n.startsWith('..'),raw=read('../../oyun/assets/chars/'+(character?'meshy_':'')+n+'.glb');assert.equal(api.read(ab(raw)).asset.version,'2.0');const g=await loader.parseAsync(geometryOnly(raw),'');const report=api.inspect(g,character?'humanoid':'native');assert.deepEqual(report.errors,[],n+' '+report.errors);console.log(n,report.vertices,report.bones,report.triangles,report.warnings);
 }
});
test('GLB integrity, PBR color channels and invalid geometry are detected',()=>{
 assert.throws(()=>api.read(new ArrayBuffer(8)));const geometry=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshStandardMaterial({map:new THREE.Texture(),normalMap:new THREE.Texture(),metalnessMap:new THREE.Texture()});api.pbr(m);assert.equal(m.map.colorSpace,THREE.SRGBColorSpace);assert.equal(m.normalMap.colorSpace,THREE.NoColorSpace);assert.equal(m.metalnessMap.anisotropy,8);const scene=new THREE.Group();scene.add(new THREE.Mesh(geometry,m));geometry.attributes.position.setX(0,NaN);assert.ok(api.inspect({scene}).errors.some(x=>x.includes('NaN')));assert.ok(api.inspect({scene},'humanoid').errors.some(x=>x.includes('iskeletsiz')))
});
test('LOD leaves source data, morphs, draw ranges and material partitions intact',async()=>{
 await MeshoptSimplifier.ready;const g=new THREE.PlaneGeometry(4,4,64,64),orig=g.index.count;
 const l=api.simplify(g,.55,.02);assert.ok(l&&l.index.count<orig);assert.equal(l.attributes.position,g.attributes.position);assert.equal(g.index.count,orig);
 g.morphAttributes.position=[g.attributes.position.clone()];assert.equal(api.can(g),false);assert.equal(api.simplify(g,.5,.02),null);
 g.morphAttributes={};g.addGroup(0,20,0);g.addGroup(20,orig-20,1);assert.equal(api.can(g),false);g.clearGroups();g.setDrawRange(3,orig-3);assert.equal(api.can(g),false);assert.equal(api.lod(0,1,2),0);assert.equal(api.lod(80,1,0),2);assert.equal(api.lod(29,1,0),0);assert.equal(api.lod(29,1,1),1)
});
test('60 independent animated characters share original geometry; CPU stress sample',async()=>{
 const raw=read('../../oyun/assets/chars/meshy_spirit.glb'),g=await loader.parseAsync(geometryOnly(raw),'');const walk=g.animations.find(c=>c.name==='walk');const actors=Array.from({length:60},()=>{const r=SkeletonUtils.clone(g.scene),mix=new THREE.AnimationMixer(r);mix.clipAction(walk).play();let mesh;r.traverse(o=>{if(o.isSkinnedMesh)mesh=o});return {r,mix,mesh}});
 assert.equal(new Set(actors.map(a=>a.mesh.geometry)).size,1);assert.equal(new Set(actors.map(a=>a.mesh.skeleton)).size,60);const start=performance.now();for(let i=0;i<120;i++)for(const a of actors){a.mix.update(1/60);a.r.updateMatrixWorld(true);a.mesh.skeleton.update()}const ms=(performance.now()-start)/120;console.log('60 actors CPU pose only, ms/frame:',ms.toFixed(2));assert.ok(Number.isFinite(ms));assert.ok(actors.every(a=>a.mesh.skeleton.boneMatrices.every(Number.isFinite)));
 const gear=SkeletonUtils.clone(g.scene);assert.equal(api.compatible(actors[0].r,gear).ok,true);let sk;gear.traverse(o=>{if(o.isSkinnedMesh)sk=o});sk.skeleton.boneInverses=sk.skeleton.boneInverses.map(m=>m.clone());sk.skeleton.boneInverses[0].elements[12]+=2;assert.equal(api.compatible(actors[0].r,gear).ok,false);assert.throws(()=>api.attach(actors[0].r,gear),/Bind pose/)
});

test('all eleven original-derived texture packs have validated WebP channels and increased dimensions',()=>{
 for(const n of ['cat_real','rabbit','pig','fox','ram_curly','saber','npc_chronicler','npc_darksteel','npc_green','npc_peasant','npc_wanderer']){
 const b=read('../../oyun/assets/meshy/hq/'+n+'.kdm'),{meta,base}=api.pack(ab(b));assert.ok(meta.maps.length>=3,n);for(const m of meta.maps){assert.equal(b.toString('ascii',base+m.offset,base+m.offset+4),'RIFF');assert.equal(b.toString('ascii',base+m.offset+8,base+m.offset+12),'WEBP');assert.ok(m.width<=m.original[0]);if(m.key==='normalMap')assert.ok(m.width>=768);if(m.key==='map')assert.ok(m.width>=1024);if(m.key==='metalnessMap')assert.ok(m.width>=512)}
 }
});
