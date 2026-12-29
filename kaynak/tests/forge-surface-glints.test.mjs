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
test('real sword, axe and dagger GLBs use a single 4/7/11 particle batch',async()=>{
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 for(const [id,cls,start] of [['war_t3','war',.21],['war_t4','war',.55],['nin_h0','nin',.07],['nin_h0','asn',.07]]){
  const b=stripImages(readFileSync(new URL('../../oyun/assets/silah/'+id+'.glb',import.meta.url)));
  const loaded=await new Promise((resolve,reject)=>loader.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'',resolve,reject));
  const holder=new THREE.Group();holder.add(loaded.scene);const end=new THREE.Box3().setFromObject(loaded.scene,true).max.y;
  holder.userData={bladeAxis:V(0,1,0),bladeStart:start,bladeEnd:end};
  for(const [plus,n] of [[7,9],[8,15],[9,24]]){
   const fx=api.make(holder,plus,cls),p=fx.group.children[0].geometry.attributes.position;
   assert.equal(fx.group.children.length,1);assert.equal(p.count,n);
   const mat=fx.group.children[0].material;
   assert.ok(mat.uniforms.mistSize.value>.35);
   assert.ok(mat.fragmentShader.includes('vec4 kdStorm('));assert.equal(fx.group.children[0].material.vertexShader,api.shader);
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
// 263: kullanıcı eski +7/+8/+9 parlamasını geri istedi; sayılar 177. sürümün değerleridir
test('armor uses the restored, graduated star budget',()=>{
 const source=readFileSync(new URL('../src/game_gear_stars.js',import.meta.url),'utf8');
 const looks=Function(source.slice(0,source.indexOf('const KD_ASTAR_VS'))+';return KD_ARMOR_STAR')();
 assert.deepEqual([7,8,9].map(p=>looks[p].n),[34,54,82]);
});

test('textured blade reads a saturated accent only once and ignores gray texels',()=>{
 let reads=0;
 const pixels=new Uint8ClampedArray(24*24*4);
 for(let i=0;i<576;i++)pixels.set(i<70?[145,51,215,255]:[120,120,120,255],i*4);
 const document={createElement:()=>({getContext:()=>({drawImage(){},getImageData(){reads++;return {data:pixels}}})})};
 const tone=Function('THREE','document',src.slice(src.indexOf('const kdGlintMaps'),src.indexOf('const KD_STAFF_SPARK_VS'))+';return kdWeaponGlintTone')(THREE,document);
 const holder=new THREE.Group();
 holder.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial({map:new THREE.Texture({width:64,height:64})})));
 for(let i=0;i<2;i++){const {c}=tone(holder,{});assert.ok(c.b>c.r&&c.r>c.g)}
 assert.equal(reads,1)
});

test('armor glints follow the equipped skin across gold, violet, blue and green, preserving low intensity',()=>{
 const tone=Function('THREE',src.slice(src.indexOf('const kdGlintMaps'),src.indexOf('const KD_STAFF_SPARK_VS'))+';return kdGearGlintTone')(THREE);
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

test('13 staff models · tip-bound sparks, short arcs and embers in one batch',async()=>{
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 for(let tier=1;tier<=13;tier++){
  const b=stripImages(readFileSync(new URL('../../oyun/assets/silah/mag_t'+tier+'.glb',import.meta.url)));
  const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  const holder=new THREE.Group();holder.add(scene);
  const box=new THREE.Box3().setFromObject(scene,true),dim=box.getSize(V());
  const key=['x','y','z'].sort((a,b)=>dim[b]-dim[a])[0],axis=V();axis[key]=1;
  const scale=1.75/dim[key];scene.scale.multiplyScalar(scale);scene.position.multiplyScalar(scale);
  scene.position[key]+=1.015-box.max[key]*scale;
  holder.userData={bladeAxis:axis,bladeStart:.1,bladeEnd:1.015};
  holder.rotation.set(.4,-.75,.6);holder.position.set(7,4,3);
  for(const [plus,count,arcs,flames] of [[7,9,0,0],[8,15,1,0],[9,24,2,2]]){
   const fx=api.make(holder,plus,'mag'),points=fx.group.children[0];
   assert.equal(fx.group.children.length,1);assert.ok(points.isPoints);
   const {position,kind}=points.geometry.attributes;
   assert.equal(kind.array.filter(k=>k===3).length,plus-6);
   assert.ok(points.material.uniforms.mistSize.value>.63);
   assert.ok(kind,'staff '+tier);assert.equal(position.count,count);
   assert.equal(kind.array.filter(k=>k===1).length,arcs);
   assert.equal(kind.array.filter(k=>k===2).length,flames);
   for(let i=0;i<count;i++){
    const d=V().fromBufferAttribute(position,i).dot(axis);
    assert.ok(d>=.652&&d<=1.018,'head band '+tier)
   }
   assert.equal(points.material.depthWrite,false);
   api.drop(holder);assert.equal(holder.children.length,1)
  }
 }
});

test('Ay Işığı bell FX stay on the crown in one disposable batch',()=>{
 const fan=readFileSync(new URL('../src/game_fan.js',import.meta.url),'utf8');
 const make=new Function('THREE',fan.slice(fan.indexOf('const KD_FAN_RADIUS='),fan.indexOf('function kdFanMount('))+';return kdMakeFan')(THREE);
 for(let tier=0;tier<=13;tier++){
  const holder=new THREE.Group(),inner=make(tier);holder.add(inner);
  holder.userData={kdFan:true,kdBell:true,bladeStart:.35,bladeEnd:.735};
  holder.rotation.set(.2,-.3,.65);
  for(const [plus,count,arcs,fire,mist] of [[7,13,0,1,2],[8,19,1,2,3],[9,28,3,3,4]]){
   const fx=api.make(holder,plus,'spi'),points=fx.group.children[0];
   assert.equal(fx.group.children.length,1);assert.ok(points.isPoints);
   const {position,kind}=points.geometry.attributes;
   assert.equal(position.count,count);
   for(const [i,num] of [count-arcs-fire-mist,arcs,fire,mist].entries())assert.equal(kind.array.filter(k=>k===i).length,num);
   for(let i=0;i<count;i++)assert.ok(position.getY(i)>.347&&position.getY(i)<.739);
   assert.ok(points.material.uniforms.bellScale.value>1.3);
   assert.ok(points.material.uniforms.mistSize.value>.63);
   assert.ok(points.material.fragmentShader.includes('vec4 kdStorm('));
   assert.ok(points.material.vertexShader.includes('if(bellScale>0.)'));
   assert.ok(points.material.fragmentShader.includes('vKind>2.5'));
   assert.equal(points.material.depthWrite,false);
   api.drop(holder);assert.equal(holder.children.length,1);
  }
 }
});
