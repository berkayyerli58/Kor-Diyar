import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

const src=readFileSync(new URL('../src/game_ninja.js',import.meta.url),'utf8');
const section=src.slice(src.indexOf('const KD_NIN_BLADE_ROOT='),src.indexOf('function kdNinSilah('));
const api=new Function('THREE','KD_GEAR_TIERS',section+';return {root:KD_NIN_BLADE_ROOT,factor:kdNinBladeFactor,y:kdNinBladeY,stretch:kdNinStretchBlade}')(THREE,14);
test('48 cm grip scale remains unchanged and only the blade grows within a bounded factor',()=>{
 for(let tier=0;tier<14;tier++)for(const len of [.40,.49,.58,.65]){
  const tip=len-.09,f=api.factor(len,tip,tier),k=Math.min(1,(.485+.0012*tier)/len);
  assert.ok(f>=1&&f<=1.28);
  for(const y of [-.1,0,.07,.105])assert.equal(api.y(y,f),y);
  assert.ok(api.y(tip,f)>tip);
  assert.ok((api.y(tip,f)+.09)*k<=.555+.0025*tier+1e-9);
 }
 assert.equal(api.factor(0,.3,0),1);
 assert.equal(api.factor(NaN,.3,0),1);
});
function noImages(b){
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),bin=b.subarray(28+b.readUInt32LE(12));
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['images','textures','samplers','materials'])delete j[k];
 let data=Buffer.from(JSON.stringify(j));data=Buffer.concat([data,Buffer.alloc((4-data.length%4)%4,32)]);
 const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+data.length+bin.length,8);h.writeUInt32LE(data.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,data,bh,bin]);
}
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
test('all 14 real dagger GLBs retain grip vertices, vertex/triangle counts and blade-tip consistency',async()=>{
 for(let tier=0;tier<14;tier++){
  const raw=noImages(readFileSync(new URL('../../oyun/assets/silah/nin_h'+tier+'.glb',import.meta.url)));
  const loaded=await new Promise((resolve,reject)=>loader.parse(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'',resolve,reject));
  const inner=new THREE.Group();inner.add(loaded.scene);inner.updateMatrixWorld(true);
  const before=new THREE.Box3().setFromObject(inner,true),len=before.max.y-before.min.y,f=api.factor(len,before.max.y,tier),records=[];
  inner.traverse(o=>{if(o.isMesh){const attr=o.geometry.attributes.position,v=new THREE.Vector3(),samples=[];for(let i=0;i<attr.count;i++){v.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld);if(v.y<=api.root+.000001||i%19===0)samples.push([i,v.clone()])}records.push({o,samples,count:attr.count,index:o.geometry.index?.count,original:o.geometry})}});
  assert.ok(f>1,'tier '+tier);
  api.stretch(inner,f);inner.updateMatrixWorld(true);
  for(const {o,samples,count,index,original} of records){
   assert.equal(o.geometry.attributes.position.count,count);assert.equal(o.geometry.index?.count,index);assert.notEqual(o.geometry,original);
   const v=new THREE.Vector3();
   for(const [i,p] of samples){v.fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld);assert.ok(Math.abs(v.x-p.x)<2e-5&&Math.abs(v.z-p.z)<2e-5&&Math.abs(v.y-api.y(p.y,f))<2e-5,'tier '+tier+' vertex '+i)}
  }
  const after=new THREE.Box3().setFromObject(inner,true);
  assert.ok(Math.abs(after.max.y-api.y(before.max.y,f))<2e-5);
  assert.ok(Math.abs(after.min.y-before.min.y)<2e-5);
 }
});
