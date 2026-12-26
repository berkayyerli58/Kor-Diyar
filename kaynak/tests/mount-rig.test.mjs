import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url)),pre=read('../base_pre.js').toString(),world=read('../src/game_world2.js').toString();
const toGLB=new Function('b64',pre.slice(pre.indexOf('function toGLB('),pre.indexOf('async function blobTex'))+';return toGLB')(s=>new Uint8Array(Buffer.from(s,'base64')));
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function stripMaps(j){for(const m of j.materials||[]){delete m.normalTexture;delete m.occlusionTexture;delete m.emissiveTexture;if(m.pbrMetallicRoughness){delete m.pbrMetallicRoughness.baseColorTexture;delete m.pbrMetallicRoughness.metallicRoughnessTexture}}delete j.images;delete j.textures;delete j.samplers;return j}
function bytes(b){const len=b.readUInt32LE(12),j=stripMaps(JSON.parse(b.subarray(20,20+len))),bin=b.subarray(28+len);let d=Buffer.from(JSON.stringify(j));d=Buffer.concat([d,Buffer.alloc((4-d.length%4)%4,32)]);const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+d.length+bin.length,8);h.writeUInt32LE(d.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);const out=Buffer.concat([h,d,bh,bin]);return out.buffer.slice(out.byteOffset,out.byteOffset+out.byteLength)}
const parse=b=>new Promise((ok,fail)=>loader.parse(b,'',ok,fail));
const loadAnimal=async id=>parse(toGLB(JSON.stringify(stripMaps(JSON.parse(read('../../oyun/assets/chars/mnt_'+id+'.json'))))));
const loadHero=async f=>parse(bytes(read('../../oyun/assets/chars/meshy_'+f+'.glb')));
const code=read('../src/game_weapon_rig.js').toString()+read('../src/game_mount_rig.js').toString()+pre.slice(pre.indexOf('class Anim{'),pre.indexOf('function tintMat'))+world.slice(world.indexOf('function headYaw'),world.indexOf('const PETS='));
const api=new Function('THREE',code+';return {Anim,build:kdMountBuild,tick:kdMountTick,apply:kdMountApplyRider,restore:kdMountedRestore,lower:kdMountedLowerPose,reset:kdMountResetRider,dispose:kdMountDispose,read:kdMountReadSeat,bone:kdRigBone,contact:kdMountContactPoint}')(THREE);
const V=(...a)=>new THREE.Vector3(...a),point=b=>b.getWorldPosition(V());
function make(g,h){const root=clone(g.scene);root.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(root,true),s=h*1.2/(b.max.y-b.min.y);root.scale.multiplyScalar(s);root.position.multiplyScalar(s);root.position.y-=b.min.y*s;const obj=new THREE.Group();obj.add(root);obj.userData.kdPickBounds=[0,0,0,0,h*1.2,0];root.traverse(o=>{if(o.isMesh)o.material=o.material.clone()});const mixer=new THREE.AnimationMixer(root),acts=Object.fromEntries(g.animations.map(c=>[c.name,mixer.clipAction(c)]));obj.updateMatrixWorld(true);return {obj,mixer,acts}}
const data=[['donkey',1.75],['bear',1.55],['buffalo',1.75],['deer',1.9],['phoenix',2.2],['sedef',1.9,'deer'],['sancak',1.75,'buffalo']];
const heroFiles=[['warrior',1.84],['mage',1.78],['spirit',1.74]];
const heroes=await Promise.all(heroFiles.map(async ([id,h])=>[id,h,await loadHero(id)]));
for(const [id,h,rig] of data)test(id+' real mount surface keeps all three riders seated and phase-synchronized across real map motion',async()=>{
 const g=await loadAnimal(rig||id),D={h,rig,...(id==='phoenix'?{fly:2.2}:{})},ch=make(g,h),m=api.build(ch,id,D);
 if(rig)assert.ok(m.obj.getObjectByName('Yelkor_koşum')?.parent.isBone);
 const ground=new THREE.Box3().setFromObject(m.obj,true).min.y;assert.ok(Math.abs(ground)<.002,id+' grounded in idle '+ground);
 assert.ok(m.contacts[0].mesh,'exact triangle seat contact on shipped mesh');assert.ok(Math.abs(m.rest.p.x)<1e-5&&Math.abs(m.rest.p.z)<1e-5);
 console.log(id,'seat height',m.rest.p.y.toFixed(3),'contacts',m.contacts.filter(Boolean).length);
 assert.ok(m.rest.p.y>.7&&m.rest.p.y<2.2);
 let last=null,delta=0;
 for(const [file,height,hero] of heroes){const c=make(hero,height),actor={obj:c.obj,meshy:true,an:new api.Anim(c)};actor.an.kdBlend=true;actor.an.loop('ride');actor.an.update(0);
  const hip=api.bone(c.obj,'Hips'),head=api.bone(c.obj,'Head');let positions=[],angles=[],seatHeights=[];
  for(let i=0;i<170;i++){const dt=1/60,speed=i<25||i>=145?0:i<65?2.6:8.1,yaw=.2+i*.012,x=107+i*.054,z=-182+i*.025;api.restore(actor);actor.obj.position.set(x,8,z);actor.obj.rotation.set(0,yaw,0,'YXZ');actor.an.update(dt);
   api.tick(m,dt,x,8,z,yaw,speed,8.1,i*dt,D);api.lower(actor,true,dt,m.phase);api.apply(actor,m,dt);
   const target=m.obj.localToWorld(m.seat.p.clone()),v=point(hip).sub(target),up=V(0,1,0).applyQuaternion(actor.obj.quaternion),expected=up.multiplyScalar(Math.max(.12,Math.min(.19,.15*height*1.2/2.1)));
   assert.ok(v.distanceTo(expected)<1e-5,'hips held exactly above moving saddle '+id+' '+file+' '+v.distanceTo(expected));
   const local=m.obj.worldToLocal(point(hip));assert.ok(Math.abs(local.x)<.35&&Math.abs(local.z)<.40,'seat does not drift away');
   if(i===90&&id!=='phoenix')assert.equal(m.an.cur.getClip().name,'run');
   if(i>80&&i<140){positions.push(point(head).sub(point(hip)).applyQuaternion(actor.obj.quaternion.clone().invert()));angles.push(actor.obj.quaternion.clone());seatHeights.push(m.seat.p.y)}
   for(const s of ['Left','Right']){const f=m.obj.worldToLocal(point(api.bone(actor.obj,s+'Foot'))),rider=m.obj.worldToLocal(point(hip));assert.ok((f.x-rider.x)*(s==='Left'?1:-1)>.15,'feet straddle mount '+id+' '+file);}
   assert.ok(c.obj.position.toArray().every(Number.isFinite));
  }
  const variation=Math.max(...positions.map(p=>p.distanceTo(positions[0])));assert.ok(variation>.004,'upper body is no longer static');
  if(id!=='phoenix')assert.ok(Math.max(...seatHeights)-Math.min(...seatHeights)>.01,'follows changing actual mount height');
  api.reset(actor);assert.equal(actor.kdRideYaw,undefined);assert.equal(actor.obj.rotation.x,0);assert.equal(actor.obj.rotation.z,0);assert.equal(actor.kdSeatLayer.size,0);
 }
 api.dispose(m);
});
test('mount integration no longer uses a constant rider height or stale bind-pose yaw',()=>{
 assert.ok(!world.includes('D.seat-.85'));assert.ok(!world.includes('mount.ry+(D.ry||0)'));assert.match(pre,/tickMount\(dt,Math\.hypot\(P\.x-hairPX,P\.z-hairPZ\)\);kdMountedLowerPose\(me,!!mount,dt,mount\?\.phase\);if\(mount\)kdMountApplyRider/);
});

test('donkey keeps its chest aligned with travel through turns at 30/60/120 Hz',async()=>{
 const g=await loadAnimal('donkey');
 for(const fps of [30,60,120]){
  const m=api.build(make(g,1.75),'donkey',{h:1.75});
  const local=name=>m.obj.worldToLocal(point(m.obj.getObjectByName(name)));
  for(let j=0;j<3*fps;j++){
   const t=j/fps,yaw=t*2.8-3.2;
   api.tick(m,1/fps,12,0,t*7,yaw,t<.5?2.6:8.1,8.1,t,{});
   const axis=local('Neck_020').sub(local('Pelvis_02'));
   assert.ok(Math.abs(Math.atan2(axis.x,axis.z))<.045);
   assert.ok(Math.abs(m.seat.p.x)<.032);
   assert.ok(api.read(m).p.distanceTo(m.seat.p)<1e-5);
   assert.equal(m.obj.rotation.y,yaw);assert.equal(m.obj.position.x,12);
  }
  api.dispose(m);
 }
});
