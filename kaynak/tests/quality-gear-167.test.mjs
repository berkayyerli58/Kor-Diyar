import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const iron=read('../src/game_iron_sword.js'),armor=read('../src/game_armor.js'),loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function model(path){
 const raw=fs.readFileSync(new URL('../../oyun/assets/'+path+'.glb',import.meta.url)),n=raw.readUInt32LE(12),j=JSON.parse(raw.subarray(20,20+n)),bin=raw.subarray(28+n);for(const m of j.meshes)for(const p of m.primitives??[])delete p.material;for(const k of ['images','textures','samplers','materials'])delete j[k];let json=Buffer.from(JSON.stringify(j));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);
 const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+json.length+bin.length,8);h.writeUInt32LE(json.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);
 const data=Buffer.concat([h,json,bh,bin]);return new Promise((r,j)=>loader.parse(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'',r,j));
}
test('forged raised marks on actual original weapon surfaces do not change blade length',async()=>{
 const f=new Function('THREE','mergeGeometries','reg',part(iron,'function kdForgedRelief','function kdTierWeapon')+';return kdForgedRelief')(THREE,mergeGeometries,m=>m);
 let count=0;
 for(const [cls,id,start,end] of [['war','war_t7',.17,1.16],['mag','mag_t7',.72,1.18],['spi','spi_t7',.29,.52],['nin','nin_h7',.07,.42]]){
  const g=await model('silah/'+id),root=g.scene;root.traverse(o=>{if(o.isMesh)o.material.side=THREE.DoubleSide});const before=new THREE.Box3().setFromObject(root),d=f(root,cls,7,start,end);
  console.log('weapon',id,!!d);if(!d)continue;count++;
  const after=new THREE.Box3().setFromObject(root);assert.ok(Math.abs(after.max.y-before.max.y)<.009&&Math.abs(after.min.y-before.min.y)<.009);
  assert.ok(d.geometry.attributes.position.count<=144);assert.ok(d.geometry.attributes.position.array.every(Number.isFinite));
 }assert.ok(count>=3);
});
test('upper-tier clasps follow native armor skeleton weights in all four supplied class meshes',async()=>{
 const f=new Function('THREE','mergeGeometries',part(armor,'function kdArmorClasp','function kdArmorAsset')+';return kdArmorClasp')(THREE,mergeGeometries);
 let count=0;
 for(const [cls,headMin] of [['war',1.365],['mag',1.61],['spi',1.39],['nin',1.49]]){
  const g=await model('armor/'+cls+'_armor_t7');let body;g.scene.traverse(o=>{if(o.isSkinnedMesh)body=o});assert.ok(body);const detail=f(body,{cls,headMin,tier:7});console.log(cls,!!detail);if(!detail)continue;count++;
  const {position,skinWeight,skinIndex}=detail.attributes;assert.ok(position.count<=72&&position.count>0);
  for(let i=0;i<position.count;i++){assert.ok(position.getZ(i)>.0);assert.ok(Math.abs(skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i)-1)<.01);for(let j=0;j<4;j++)assert.ok(skinIndex.getComponent(i,j)<body.skeleton.bones.length)}
 }assert.ok(count>=3);
});
