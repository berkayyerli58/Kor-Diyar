import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const src=readFileSync(new URL('../src/game_forge_glow.js',import.meta.url),'utf8');
const api=new Function('THREE',src.slice(0,src.indexOf('{const old=tickWeaponAura;'))+';return {sample:kdBladeYildiz,make:kdForgeGlowMake,drop:kdForgeGlowDrop,shader:KD_BOW_STAR_VS}')(THREE);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
test('glints cling to the transformed blade, not the handle or imaginary center line',()=>{
 const holder=new THREE.Group();holder.position.set(5,3,7);holder.rotation.z=.4;
 const inner=new THREE.Group();holder.add(inner);
 const blade=new THREE.Mesh(new THREE.BoxGeometry(.06,.6,.025,2,8,2),new THREE.MeshBasicMaterial());
 blade.position.set(.24,.45,0);inner.add(blade);
 const grip=new THREE.Mesh(new THREE.BoxGeometry(.07,.16,.07),new THREE.MeshBasicMaterial());inner.add(grip);
 const a=new THREE.BufferGeometry(),b=new THREE.BufferGeometry();
 assert.ok(api.sample(holder,a,24,V(0,1,0),.15,.75));
 assert.ok(api.sample(holder,b,24,V(0,1,0),.15,.75));
 const p=a.attributes.position;assert.equal(p.count,24);assert.deepEqual(p.array,b.attributes.position.array);
 for(let i=0;i<p.count;i++){assert.ok(p.getX(i)>.20&&p.getX(i)<.28);assert.ok(p.getY(i)>=.147&&p.getY(i)<=.753)}
 assert.ok(!api.sample(holder,new THREE.BufferGeometry(),24,V(0,1,0),2,3));
 holder.userData={bladeAxis:V(0,1,0),bladeStart:.15,bladeEnd:.75};
 const glow=api.make(holder,9,'war'),stars=glow.group.children[0];
 assert.equal(stars.geometry.attributes.position.count,24);assert.equal(stars.material.vertexShader,api.shader);assert.equal(glow.group.children.length,1);
 assert.equal(stars.geometry.attributes.bend.array.every(v=>v===0),true);api.drop(holder);assert.equal(holder.children.length,1);
});
function stripImages(b){
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),bin=b.subarray(28+b.readUInt32LE(12));
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['images','textures','samplers','materials'])delete j[k];
 let d=Buffer.from(JSON.stringify(j));d=Buffer.concat([d,Buffer.alloc((4-d.length%4)%4,32)]);
 const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+d.length+bin.length,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,d,bh,bin]);
}
test('real sword, axe and dagger GLBs use a single 9/15/24 particle batch',async()=>{
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 for(const [id,cls,start] of [['war_t3','war',.21],['war_t4','war',.55],['nin_h0','nin',.07],['nin_h0','asn',.07]]){
  const b=stripImages(readFileSync(new URL('../../oyun/assets/silah/'+id+'.glb',import.meta.url)));
  const loaded=await new Promise((resolve,reject)=>loader.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',resolve,reject));
  const holder=new THREE.Group();holder.add(loaded.scene);const end=new THREE.Box3().setFromObject(loaded.scene,true).max.y;
  holder.userData={bladeAxis:V(0,1,0),bladeStart:start,bladeEnd:end};
  for(const [plus,n] of [[7,9],[8,15],[9,24]]){
   const fx=api.make(holder,plus,cls),p=fx.group.children[0].geometry.attributes.position;
   assert.equal(fx.group.children.length,1);assert.equal(p.count,n);assert.equal(fx.group.children[0].material.vertexShader,api.shader);
   for(let i=0;i<n;i++)assert.ok(p.getY(i)>=start-.003&&p.getY(i)<=end+.003,id);
   api.drop(holder);assert.equal(holder.children.length,1);
  }
 }
});
