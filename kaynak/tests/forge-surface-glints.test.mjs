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
 assert.equal(stars.geometry.attributes.position.count,11);assert.equal(stars.material.vertexShader,api.shader);assert.equal(glow.group.children.length,1);
 assert.equal(stars.geometry.attributes.bend.array.every(v=>v===0),true);api.drop(holder);assert.equal(holder.children.length,1);
});
function stripImages(b){
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),bin=b.subarray(28+b.readUInt32LE(12));
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['images','textures','samplers','materials'])delete j[k];
 let d=Buffer.from(JSON.stringify(j));d=Buffer.concat([d,Buffer.alloc((4-d.length%4)%4,32)]);
 const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+d.length+bin.length,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,d,bh,bin]);
}
test('real sword, axe and dagger GLBs use a single 4/7/11 particle batch',async()=>{
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 for(const [id,cls,start] of [['war_t3','war',.21],['war_t4','war',.55],['nin_h0','nin',.07],['nin_h0','asn',.07]]){
  const b=stripImages(readFileSync(new URL('../../oyun/assets/silah/'+id+'.glb',import.meta.url)));
  const loaded=await new Promise((resolve,reject)=>loader.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',resolve,reject));
  const holder=new THREE.Group();holder.add(loaded.scene);const end=new THREE.Box3().setFromObject(loaded.scene,true).max.y;
  holder.userData={bladeAxis:V(0,1,0),bladeStart:start,bladeEnd:end};
  for(const [plus,n] of [[7,4],[8,7],[9,11]]){
   const fx=api.make(holder,plus,cls),p=fx.group.children[0].geometry.attributes.position;
   assert.equal(fx.group.children.length,1);assert.equal(p.count,n);assert.equal(fx.group.children[0].material.vertexShader,api.shader);
   for(let i=0;i<n;i++)assert.ok(p.getY(i)>=start-.003&&p.getY(i)<=end+.003,id);
   api.drop(holder);assert.equal(holder.children.length,1);
  }
 }
});

test('purple blade has a violet highlight; neutral steel stays near white',()=>{
 for(const color of [0x822adc,0x989898]){
  const holder=new THREE.Group();
  holder.add(new THREE.Mesh(new THREE.BoxGeometry(.04,1,.03),new THREE.MeshStandardMaterial({color})));
  holder.userData={bladeAxis:V(0,1,0),bladeStart:.05,bladeEnd:.55};
  const mat=api.make(holder,9,'asn').group.children[0].material;
  const {c,h}=mat.uniforms;
  if(color===0x822adc){
   for(const {value:v} of [c,h])assert.ok(v.b>v.r&&v.r>v.g);
  }else assert.ok(c.value.getHSL({}).s<.20);
  api.drop(holder);
 }
});
test('armor uses a lower, graduated star budget',()=>{
 const source=readFileSync(new URL('../src/game_gear_stars.js',import.meta.url),'utf8');
 const looks=Function(source.slice(0,source.indexOf('const KD_ASTAR_VS'))+';return KD_ARMOR_STAR')();
 assert.deepEqual([7,8,9].map(p=>looks[p].n),[12,20,30]);
});

test('textured blade reads a saturated accent only once and ignores gray texels',()=>{
 let reads=0;
 const pixels=new Uint8ClampedArray(24*24*4);
 for(let i=0;i<576;i++)pixels.set(i<70?[145,51,215,255]:[120,120,120,255],i*4);
 const document={createElement:()=>({getContext:()=>({drawImage(){},getImageData(){reads++;return {data:pixels}}})})};
 const tone=Function('THREE','document',src.slice(src.indexOf('const kdGlintMaps'),src.indexOf('function kdForgeGlowMake'))+';return kdWeaponGlintTone')(THREE,document);
 const holder=new THREE.Group();
 holder.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({map:new THREE.Texture({width:64,height:64})})));
 for(let i=0;i<2;i++){const {c}=tone(holder,{});assert.ok(c.b>c.r&&c.r>c.g)}
 assert.equal(reads,1)
});

test('armor glints follow the equipped skin across gold, violet, blue and green, preserving low intensity',()=>{
 const tone=Function('THREE',src.slice(src.indexOf('const kdGlintMaps'),src.indexOf('function kdForgeGlowMake'))+';return kdGearGlintTone')(THREE);
 const skin=new THREE.SkinnedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial());
 for(const hex of [0xe7b525,0x9338df,0x2166b9,0x219b60]){
  skin.material.color.setHex(hex);
  const expected=skin.material.color.getHSL({},THREE.SRGBColorSpace).h;
  const result=tone(skin,{n:12,size:.089});
  assert.equal(result.n,12);assert.equal(result.size,.089);
  assert.ok(Math.abs(result.c.getHSL({},THREE.SRGBColorSpace).h-expected)<.01);
  assert.ok(Math.abs(result.h.getHSL({},THREE.SRGBColorSpace).h-expected)<.055)
 }
 const armor=readFileSync(new URL('../src/game_gear_stars.js',import.meta.url),'utf8');
 assert.ok(armor.includes('kdGearGlintTone(a.skin,L)'));
 assert.ok(armor.includes('mix(c,h,'));
});
