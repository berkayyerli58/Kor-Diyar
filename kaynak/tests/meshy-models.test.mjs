import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// Node cannot decode browser textures; verify their headers separately, then parse
// the exact geometry, skeleton, weights and animation data without image decoding.
function geometryOnly(raw){
 const jlen=raw.readUInt32LE(12), j=JSON.parse(raw.subarray(20,20+jlen));
 assert.equal(j.meshes[0].primitives[0].mode??4,4);
 const bin=raw.subarray(28+jlen);
 assert.equal(j.accessors[j.meshes[0].primitives[0].indices].count/3,30000);
 for(const im of j.images){const v=j.bufferViews[im.bufferView];assert.equal(im.mimeType,'image/jpeg');assert.equal(bin[v.byteOffset],0xff);assert.equal(bin[v.byteOffset+1],0xd8)}
 delete j.images;delete j.textures;delete j.samplers;
 for(const m of j.materials){delete m.normalTexture;delete m.occlusionTexture;delete m.emissiveTexture;delete m.pbrMetallicRoughness.baseColorTexture;delete m.pbrMetallicRoughness.metallicRoughnessTexture;}
 let js=Buffer.from(JSON.stringify(j));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);
 const out=Buffer.alloc(28+js.length+bin.length);out.writeUInt32LE(0x46546c67,0);out.writeUInt32LE(2,4);out.writeUInt32LE(out.length,8);out.writeUInt32LE(js.length,12);out.writeUInt32LE(0x4e4f534a,16);js.copy(out,20);out.writeUInt32LE(bin.length,20+js.length);out.writeUInt32LE(0x004e4942,24+js.length);bin.copy(out,28+js.length);
 return {ab:out.buffer.slice(out.byteOffset,out.byteOffset+out.byteLength),j};
}
for(const name of ['warrior','assassin','mage','spirit']){
 test('Meshy '+name+' skin, clips and finite pose bounds',async()=>{
 const data=fs.readFileSync(new URL('../../oyun/assets/chars/meshy_'+name+'.glb',import.meta.url));
 const {ab,j}=geometryOnly(data);const g=await new Promise((res,rej)=>new GLTFLoader().parse(ab,'',res,rej));
 assert.equal(g.animations.some(a=>a.name==='Idle'),false);
 const names=new Set(g.animations.map(a=>a.name));
 for(const n of ['idle','walk','run','atk1','atk2','atk3','cast','power','hit','death','ride'])assert.ok(names.has(n),n);
 const root=SkeletonUtils.clone(g.scene);let mesh;root.traverse(o=>{if(o.isSkinnedMesh)mesh=o});
 assert.ok(mesh);assert.ok(mesh.skeleton.bones.length>=24);assert.ok(mesh.skeleton.bones.some(b=>b.name.endsWith('RightHand')));
 if(name==='assassin')assert.equal(mesh.skeleton.bones.filter(b=>b.name.includes('ponytail_')).length,6);
 const w=mesh.geometry.attributes.skinWeight;for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.01);
 const mixer=new THREE.AnimationMixer(root);
 for(const clip of g.animations){
  assert.ok(clip.duration>0,clip.name);
  const a=mixer.clipAction(clip);a.reset().setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.play();
  for(const f of [0,.25,.5,.75,.98]){
   mixer.setTime(clip.duration*f);root.updateMatrixWorld(true);
   mesh.computeBoundingBox();const b=mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
   const size=b.getSize(new THREE.Vector3());const pos=b.getCenter(new THREE.Vector3());
   assert.ok([size.x,size.y,size.z,pos.x,pos.y,pos.z].every(Number.isFinite),clip.name);
   assert.ok(Math.max(size.x,size.y,size.z)<3.8 && Math.abs(pos.x)<2 && Math.abs(pos.z)<2,clip.name+' '+size.toArray()+' '+pos.toArray());
  }
  mixer.stopAllAction();
 }
 });
}
