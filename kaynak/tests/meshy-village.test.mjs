import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url)),animal=read('../src/game_meshy_animals.js').toString(),wing=read('../src/game_wings.js').toString();
const animalCode=animal.slice(0,animal.indexOf('// Retired horses')),wingCode=wing.slice(0,wing.indexOf('let kdWingSeq='));
const api=new Function('THREE','TYPES','SLOTS','SkeletonUtils',animalCode+wingCode+';return {animals:KD_MESHY_ANIMALS,rig:kdRigAnimal,wingRig:kdWingRig,wingFrame:kdWingFrame,wingPose:kdWingPose,wingDetach:kdWingDetach,wingTypes:KD_WING_TYPES}')(THREE,{},[],{clone});
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function stripTextures(b){const l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+l)),bin=b.subarray(28+l);for(const m of j.meshes)for(const p of m.primitives)delete p.material;for(const k of ['materials','textures','images','samplers'])delete j[k];let data=Buffer.from(JSON.stringify(j));data=Buffer.concat([data,Buffer.alloc((4-data.length%4)%4,32)]);const h=Buffer.alloc(20),bh=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+data.length+bin.length,8);h.writeUInt32LE(data.length,12);h.writeUInt32LE(0x4e4f534a,16);bh.writeUInt32LE(bin.length,0);bh.writeUInt32LE(0x004e4942,4);return Buffer.concat([h,data,bh,bin])}
async function model(id){const raw=read('../../oyun/assets/meshy/'+id+'.glb'),b=stripTextures(raw);assert.ok(raw.length<510000,id);return await new Promise((r,j)=>loader.parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'',r,j))}
test('all eight retained creature models are real optimized models with valid locomotion and separate cloned skeletons',async()=>{
 assert.equal(Object.keys(api.animals).length,8);
 for(const id of ['cat_ginger','horse_ivory','horse_war','lynxwolf','wolf','ram_regal','ember'])assert.ok(!api.animals[id],id);
 for(const [id,o] of Object.entries(api.animals)){
  const g=await model(id),a=api.rig(g,o),m=a.scene.children[0],p=m.geometry.attributes.position,w=m.geometry.attributes.skinWeight;assert.ok(p.count>100,id);assert.ok(a.animations.length===9,id+' animations '+a.animations.length);assert.ok(m.geometry.index.count/3<13000,id);assert.equal(m.skeleton.bones.length,id==='saber'?20:12,id);
  for(let i=0;i<w.count;i++){assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-5,id)}
  const b=clone(a.scene),m2=b.children[0];assert.notEqual(m2.skeleton,m.skeleton);const mix=new THREE.AnimationMixer(b);const run=a.animations.find(c=>c.name==='run');mix.clipAction(run).play();mix.setTime(run.duration*.25);b.updateMatrixWorld(true);
  assert.ok(m2.skeleton.bones.some(b=>Math.abs(b.rotation.x)>.08),id+' moving bones');assert.ok(m2.skeleton.bones.every(b=>b.quaternion.toArray().every(Number.isFinite)),id);
 }
});
test('all three wing models have a two-sided skinned mount, stable spine attachment and disposal',async()=>{
 const actor={obj:new THREE.Group()};const spine=new THREE.Bone(),neck=new THREE.Bone(),L=new THREE.Bone(),R=new THREE.Bone();spine.name='mixamorigSpine2';spine.position.set(0,1.25,0);neck.name='mixamorigNeck';neck.position.set(0,.25,0);L.name='mixamorigLeftArm';L.position.set(.2,.10,0);R.name='mixamorigRightArm';R.position.set(-.2,.10,0);spine.add(neck,L,R);actor.obj.add(spine);
 for(const [i,w] of api.wingTypes.entries()){const g=await model(w.id),scene=api.wingRig(g,w.width),obj=clone(scene),m=obj.children[0],weight=m.geometry.attributes.skinWeight;assert.ok(m.isSkinnedMesh);m.geometry.computeBoundingBox();assert.ok(Math.abs(m.geometry.boundingBox.getSize(new THREE.Vector3()).x-w.width)<.01);let left=0,right=0;for(let j=0;j<weight.count;j++)if(weight.getY(j)>.9){const k=m.geometry.attributes.skinIndex.getY(j);if(k===1)left++;else if(k===2)right++}assert.ok(left>100&&right>100);
 actor.obj.add(obj);actor.kdWings={tier:i,obj,left:obj.getObjectByName('KDWingLeft'),right:obj.getObjectByName('KDWingRight'),age:0,motion:0};api.wingPose(actor,.1,0);assert.ok(obj.position.z<-.16);const p=obj.position.clone();spine.rotation.x=.18;for(let k=0;k<20;k++)api.wingPose(actor,.05,1);assert.ok(p.distanceTo(obj.position)>.01);assert.ok(Math.abs(actor.kdWings.left.rotation.y)<.12);assert.ok(Math.abs(actor.kdWings.left.rotation.y+actor.kdWings.right.rotation.y)<1e-8);api.wingDetach(actor);assert.equal(obj.parent,null);spine.rotation.x=0;
 }
});

test('retired mount ownership refunds purchase once and selects a valid remaining mount',()=>{
 const code=animal.slice(animal.indexOf('function kdRetireHorses('),animal.indexOf('{const old=migrateP;'));
 const retire=new Function('MOUNTS',code+';return kdRetireHorses;')({donkey:{},bear:{}});
 const p={mounts:['ivory','warhorse','ivory','donkey'],mnt:'warhorse',ride:'ivory',gold:100};
 assert.equal(retire(p),50000);assert.deepEqual(p,{mounts:['donkey'],mnt:'donkey',ride:null,gold:50100});
 assert.equal(retire(p),0);assert.equal(p.gold,50100);
 const q={mounts:['ivory'],mnt:'ivory',ride:'ivory',gold:0};assert.equal(retire(q),18000);assert.equal(q.mnt,null);assert.equal(q.ride,null);
});

test('saber anatomy has a rigid skull, independent support paws, and authored contact frames',async()=>{
 const a=api.rig(await model('saber'),api.animals.saber),m=a.scene.children[0],p=m.geometry.attributes.position;
 const verts=Array.from({length:p.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(p,i));
 const face=verts.map((v,i)=>v.z>.68?i:-1).filter(i=>i>=0);assert.ok(face.length>80);
 const r=face[0],s=face.reduce((best,i)=>verts[r].distanceTo(verts[i])>verts[r].distanceTo(verts[best])?i:best,r);
 const root=a.scene,clips=a.animations,clip=n=>clips.find(c=>c.name===n),mixer=new THREE.AnimationMixer(root),paw=name=>root.getObjectByName('KDSaber_'+name+'_Paw');
 const check=(n,t)=>{mixer.stopAllAction();const c=clip(n),act=mixer.clipAction(c);act.reset().setLoop(THREE.LoopOnce,1);act.clampWhenFinished=true;act.play();mixer.setTime(t);root.updateMatrixWorld(true);m.skeleton.update();
  const posed=verts.map((_,i)=>m.getVertexPosition(i,new THREE.Vector3()));assert.ok(posed.every(v=>v.toArray().every(Number.isFinite)));
  assert.ok(Math.abs(posed[r].distanceTo(posed[s])-verts[r].distanceTo(verts[s]))<.0002,n+' skull deformation');
  assert.ok(Math.min(...posed.map(p=>p.y))>-.045,n+' ground penetration');
  return {left:paw('ForeL').getWorldPosition(new THREE.Vector3()),right:paw('ForeR').getWorldPosition(new THREE.Vector3()),height:root.getObjectByName('KDSaber_Root').position.y};
 };
 for(const c of clips){for(let i=0;i<=8;i++)check(c.name,c.duration*i/8)}
 const idle=check('idle',0),wind=check('atk1',.23),claw=check('atk1',.46),bite=check('atk2',.53),pounce=check('atk3',.50);
 assert.ok(wind.left.y>idle.left.y+.20);assert.ok(claw.left.z>idle.left.z+.30);assert.ok(claw.left.x>idle.left.x+.10);
 assert.ok(pounce.height>idle.height+.17);assert.ok(pounce.right.y>idle.right.y+.20);
 assert.ok(bite.right.z>idle.right.z+.17);assert.ok(claw.left.distanceTo(bite.left)>.15);
 for(const [name,t] of [['atk1',.46],['atk2',.53],['atk3',.69]])assert.equal(clip(name).userData.contact,t);
});
test('saber damage lands once at contact, supports dodging, cancellation and terrain blocking',()=>{
 const starter=read('../src/game_yelkor_starter.js').toString(),attack=animal.slice(animal.indexOf('const KD_SABER_ATTACKS='),animal.indexOf('function kdRigSaber('));
 const code=starter.slice(starter.indexOf('function kdSaberGaitRate('),starter.indexOf('{const old=updMob;updMob=function(e,dt){'));
 const env=new Function(attack+code+`
 let P={x:0,y:0,z:1.55},hits=0,blocked=false,safe=false;
 const H=()=>0,R=()=>1,canBeHit=()=>true,inSafe=()=>safe,moveOk=()=>!blocked,pop=()=>{},playSnd=()=>{},sparkFx=()=>{},hurtMe=()=>++hits;
 function actor(){const an={cur:{},once(n){this.cur={name:n};return KD_SABER_ATTACKS[n].duration}};return{x:0,z:0,face:0,an,state:'chase',dead:false}}
 const c={size:.6,atk:10,sCd:8,spd:4.52};
 return {start:(e,m)=>kdSaberStart(e,c,m),step:(e,dt)=>kdSaberTick(e,c,dt),actor,hits:()=>hits,set:(x,z)=>Object.assign(P,{x,z}),block:v=>blocked=v,safe:v=>safe=v,rate:w=>kdSaberGaitRate(c,w)};
 `)();
 const a=env.actor();env.start(a,1);env.step(a,.45);assert.equal(env.hits(),0);env.step(a,.02);assert.equal(env.hits(),1);env.step(a,.7);assert.equal(env.hits(),1);assert.equal(a.kdSaberAtk,null);
 const b=env.actor();env.start(b,1.5);env.set(0,-1);env.step(b,.8);assert.equal(env.hits(),1);env.set(0,1.55);env.step(b,.1);assert.equal(env.hits(),1);
 const c=env.actor();env.start(c,1);c.an.cur={name:'hit'};env.step(c,.6);assert.equal(env.hits(),1);assert.equal(c.kdSaberAtk,null);
 const d=env.actor();env.start(d,1);env.block(true);env.step(d,.6);assert.equal(env.hits(),1);env.block(false);
 const e=env.actor();env.start(e,1.5);env.safe(true);env.step(e,.8);assert.equal(env.hits(),1);env.safe(false);
 const f=env.actor();env.start(f,1.5);env.step(f,.68);assert.equal(env.hits(),1);env.step(f,.02);assert.equal(env.hits(),2);
 assert.ok(env.rate(true)>0&&env.rate(false)>0);
});
