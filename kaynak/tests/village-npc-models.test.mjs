import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const src=fs.readFileSync(new URL('../src/game_npc_identity.js',import.meta.url),'utf8');
const code=src.slice(src.indexOf('const KD_NPC_MODELS='),src.indexOf('async function kdLoadVillageNpcs'));
const ctx=vm.createContext({THREE});vm.runInContext(code+'\nthis.api={ids:KD_NPC_MODELS,rig:kdVillageNpcRig}',ctx);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function geometryOnly(b){
 const l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+l)),bin=b.subarray(28+l);
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['materials','textures','images','samplers'])delete j[k];
 let d=Buffer.from(JSON.stringify(j));d=Buffer.concat([d,Buffer.alloc((4-d.length%4)%4,32)]);
 const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+d.length+bin.length,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);
 const all=Buffer.concat([h,d,bh,bin]);return all.buffer.slice(all.byteOffset,all.byteOffset+all.byteLength);
}
test('town services and all gate and patrol NPCs have compact valid geometry, planted feet, rigid faces and separate idle rigs',async()=>{
 assert.equal(Object.keys(ctx.api.ids).length,23);
 for(const id of new Set(Object.values(ctx.api.ids))){
  const buf=fs.readFileSync(new URL('../../oyun/assets/meshy/'+id+'.glb',import.meta.url));assert.ok(buf.length<1500000,id);
  const g=await loader.parseAsync(geometryOnly(buf),'');
  const a=ctx.api.rig(g,id),s=clone(a.scene),m=s.children[0],p=m.geometry.attributes.position;
  assert.ok(m.isSkinnedMesh&&p.count>3000&&m.geometry.index.count/3<=20000,id);assert.notEqual(m.skeleton,a.scene.children[0].skeleton,id);
  assert.ok(Math.abs(m.geometry.boundingBox.min.y)<1e-5&&Math.abs(m.geometry.boundingBox.max.y-1)<1e-5,id);
  const mix=new THREE.AnimationMixer(s),clip=a.animations[0];assert.equal(clip.name,'idle');
  const foot=[],head=[];
  for(let i=0;i<p.count;i++){if(p.getY(i)<.05&&foot.length<15)foot.push(i);if(p.getY(i)>.86&&Math.abs(p.getX(i))<.08&&head.length<15)head.push(i)}
  assert.ok(foot.length&&head.length,id);
  const point=i=>m.getVertexPosition(i,new THREE.Vector3());
  if(id==='npc_dark_knight'){assert.equal(a.animations[1].name,'walk');mix.clipAction(a.animations[1]).play();mix.setTime(.2);s.updateMatrixWorld(true);const mid=foot.map(point);mix.setTime(.4);s.updateMatrixWorld(true);assert.ok(foot.some((i,k)=>point(i).distanceTo(mid[k])>.05));mix.stopAllAction();s.updateMatrixWorld(true)}
  const beforeFoot=foot.map(point),beforeHead=head.map(point);mix.clipAction(clip).play();
  for(let j=0;j<=12;j++){mix.setTime(clip.duration*j/12);s.updateMatrixWorld(true);for(let i=0;i<foot.length;i++)assert.ok(point(foot[i]).distanceTo(beforeFoot[i])<1e-5,id+' foot shift');for(let i=0;i<head.length;i++){assert.ok(point(head[i]).distanceTo(beforeHead[i])<.07,id+' facial motion');assert.ok(Math.abs(point(head[i]).distanceTo(point(head[0]))-beforeHead[i].distanceTo(beforeHead[0]))<1e-5,id+' face deformation')}}
 }
 assert.equal(ctx.api.ids.devriye0,undefined,'devriye muhafızı kaldırıldı');
 assert.equal(ctx.api.ids.demirci,'npc_wastelands');assert.equal(ctx.api.ids.depocu,'npc_wayfarer');assert.equal(ctx.api.ids.tuccar,'npc_slavic');
});
