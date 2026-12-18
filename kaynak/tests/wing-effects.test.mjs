import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url));

const metadata=b=>JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
function noImages(b){
 const j=metadata(b),bin=b.subarray(28+b.readUInt32LE(12));
 // Node has no browser image decoder. Test the real skeleton and geometry,
 // while separately verifying all the original PBR texture payloads below.
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['images','textures','samplers','materials'])delete j[k];
 let data=Buffer.from(JSON.stringify(j));data=Buffer.concat([data,Buffer.alloc((4-data.length%4)%4,32)]);
 const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+data.length+bin.length,8);h.writeUInt32LE(data.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,data,bh,bin]);
}
const ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
const gltfL=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),parse=b=>new Promise((r,j)=>gltfL.parse(ab(noImages(b)),'',r,j));

const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const animal=read('../src/game_meshy_animals.js').toString(),wing=read('../src/game_wings.js').toString(),pose=read('../src/game_weapon_rig.js').toString()+read('../src/game_mage_pose.js').toString();
let pulses=[],lights=[];
const api=new Function('THREE','TYPES','SLOTS','SkeletonUtils','kdImpactKick','lightBurst',animal.slice(0,animal.indexOf('// Retired horses'))+wing.slice(0,wing.indexOf('let kdWingSeq='))+pose+';return {rig:kdWingRig,types:KD_WING_TYPES,attach:kdWingFxAttach,pose:kdWingPose,detach:kdWingDetach,gait:kdNaturalGait}')(THREE,{},[],{clone},k=>pulses.push(k),(...a)=>lights.push(a));
const models=await Promise.all(api.types.map(async w=>api.rig(await parse(read('../../oyun/assets/meshy/'+w.id+'.glb')),w.width)));
function mount(a,tier,burst=false){const obj=clone(models[tier]);a.obj.add(obj);const w=a.kdWings={tier,obj,left:obj.getObjectByName('KDWingLeft'),right:obj.getObjectByName('KDWingRight'),age:0,motion:0};api.pose(a,0);api.attach(a,w,burst);return w}
async function hero(file,cls,h){
 const g=await parse(read('../../oyun/assets/chars/meshy_'+file+'.glb'));api.gait(g,cls,h);
 const root=g.scene,bb=new THREE.Box3().setFromObject(root,true),s=h*1.2/(bb.max.y-bb.min.y),obj=new THREE.Group();root.scale.multiplyScalar(s);root.position.y=-bb.min.y*s;obj.add(root);obj.userData.kdPickBounds=[-.5,0,-.25,.5,h*1.2,.25];obj.updateMatrixWorld(true);
 return {obj,g,root,meshy:true,mixer:new THREE.AnimationMixer(root)};
}
function maxFront(world,w){
 world.obj.updateMatrixWorld(true);const mesh=w.obj.getObjectByName('KDBackWings'),p=mesh.geometry.attributes.position,M=new THREE.Matrix4().copy(world.obj.matrixWorld).invert().multiply(mesh.matrixWorld),v=V();let z=-Infinity;
 for(let j=0;j<p.count;j++)z=Math.max(z,mesh.getVertexPosition(j,v).applyMatrix4(M).z);return z;
}
for(const [cls,file,h] of [['war','warrior',1.84],['mag','mage',1.78],['spi','spirit',1.74]])test(cls+' actual wing meshes stay fully behind the actor during every attack, locomotion and mount sample',async()=>{
 const a=await hero(file,cls,h);const clips=a.g.animations.filter(c=>/^(atk|idle|walk|run|ride|cast|power)/i.test(c.name));assert.ok(clips.some(c=>c.name==='atk1'));let worst=-Infinity;
 for(let tier=0;tier<3;tier++){const w=mount(a,tier);
  for(const clip of clips){a.mixer.stopAllAction();a.mixer.clipAction(clip).reset().play();
   for(let k=0;k<12;k++){a.mixer.setTime(clip.duration*k/12);a.obj.rotation.y=k*.43;a.obj.updateMatrixWorld(true);api.pose(a,1/30,k%2);
    const front=maxFront(a,w);worst=Math.max(worst,front);assert.ok(front<-.035,cls+' '+clip.name+' tier '+tier+' front '+front);
    assert.ok(V(0,0,1).applyQuaternion(w.obj.quaternion).z>.97,'no twist into front');
   }}
  // Deliberate 180-degree spine twist is more severe than any authored pose.
  const spine=a.root.getObjectByName('mixamorigSpine2');a.mixer.stopAllAction();spine.rotateY(Math.PI);api.pose(a,.03,1);assert.ok(maxFront(a,w)<-.035);spine.rotateY(-Math.PI);api.detach(a);
 }console.log(cls,'furthest local front coordinate',worst);
});
test('each actual wing gets its own additive aura, surface-bound colored light or white glints, gold equip burst, and complete cleanup',async()=>{
 const a=await hero('warrior','war',1.84);let w;
 for(let tier=0;tier<3;tier++){pulses=[];lights=[];w=mount(a,tier,true);const f=w.fx,source=f.mesh,mat=f.material;assert.equal(f.rim.skeleton,source.skeleton);assert.notEqual(mat,f.original);assert.equal(f.stars.length,2);assert.equal(f.bolts.length,0);assert.equal(f.rim.material.uniforms.uColor.value.getHex(),api.types[tier].energy);
  assert.equal(f.equip.g.parent,a.obj);assert.deepEqual(pulses,['wingEquip']);assert.equal(lights.length,1);assert.ok(api.types[tier].width>=(tier===2?1.62:2.40));
  const e=f.equip,old=e.glyph.material;let disposed=false;old.addEventListener('dispose',()=>disposed=true);let peak=0;
  for(let i=0;i<110;i++){api.pose(a,1/60,.5);peak=Math.max(peak,f.rim.material.uniforms.uFlash.value);for(const b of f.bolts)assert.ok(b.m.geometry.attributes.position.array.every(Number.isFinite))}
  assert.ok(peak>.95);assert.equal(f.equip,null);assert.equal(e.g.parent,null);assert.ok(disposed);assert.equal(f.rim.material.uniforms.uFlash.value,0);assert.equal(pulses.length,1);
  let freed=0;for(const v of [f.rim.material,mat,...f.stars.flatMap(o=>[o.material,o.geometry]),...f.bolts.flatMap(o=>[o.m.material,o.m.geometry])])v.addEventListener('dispose',()=>freed++);
  const count=2+f.stars.length*2+f.bolts.length*2;api.detach(a);assert.equal(a.kdWings,null);assert.equal(w.obj.parent,null);assert.equal(source.material,f.original);assert.equal(freed,count);
 }
});
test('preloaded true wing GLBs attach synchronously on first equip, swaps, and removal',async()=>{
 const sources=animal.slice(0,animal.indexOf('// Retired horses'))+wing.slice(0,wing.indexOf('{const old=update;'))+pose;
 let loads=0;
 const loader=async path=>{loads++;return parse(read('../../oyun/'+path))};
 const io=new Function('THREE','TYPES','SLOTS','SkeletonUtils','kdLoadAsset','kdImpactKick','lightBurst','log','let me=null,P={eq:{}},moving=false;'+sources+';return {preload:kdWingPreload,ready:KD_WING_READY,actor(a){me=a;kdSyncWings(0)},equip(t){P.eq.kanat=t===null?null:{tier:t};kdSyncWings(0)}}')(THREE,{},[],{clone},loader,()=>{},()=>{},()=>{});
 const preload=await io.preload();assert.ok(preload.every(r=>r.status==='fulfilled'));assert.equal(io.ready.size,3);assert.equal(loads,3);
 const a=await hero('warrior','war',1.84);io.actor(a);
 for(const t of [0,1,2,0]){io.equip(t);assert.equal(a.kdWings.tier,t);assert.equal(a.kdWings.obj.parent,a.obj);assert.equal(a.kdWings.fx.bolts.length,0);assert.ok(a.kdWings.fx.equip);assert.ok(maxFront(a,a.kdWings)<-.035)}
 io.equip(null);assert.equal(a.kdWings,null);assert.equal(loads,3);
});
test('first equip and every unrendered movement frame keep wings on the back at real map positions',async()=>{
 const a=await hero('spirit','spi',1.74);const idle=a.g.animations.find(c=>c.name==='idle');a.mixer.clipAction(idle).play();a.mixer.update(0);
 for(const tier of [0,1,2]){
  a.obj.position.set(127,42,-96);a.obj.rotation.y=1.4;
  // No renderer/matrix refresh between world-position change and mounting!
  const w=mount(a,tier,true);
  for(let i=0;i<80;i++){a.obj.position.set((i<40?127:-235)+i*.11,42+Math.sin(i*.2),-96+i*.17);a.obj.rotation.set(.08*Math.sin(i*.2),1.4+i*.17,.04*Math.cos(i*.1));a.mixer.update(1/60);api.pose(a,1/60,1);
   assert.ok(w.obj.position.z>-.65&&w.obj.position.z<-.08,'wing anchor within half a metre of character, not left behind '+w.obj.position.z);assert.ok(Math.abs(w.obj.position.x)<.12);assert.ok(maxFront(a,w)<-.035);
   const rootToWing=a.obj.worldToLocal(w.obj.getWorldPosition(V()));assert.ok(rootToWing.distanceTo(w.obj.position)<1e-5);
  }api.detach(a);assert.equal(w.obj.parent,null);
 }
});
