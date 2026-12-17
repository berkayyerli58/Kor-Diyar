import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url));
const assassin=read('../../oyun/assets/chars/meshy_assassin.glb'),bow=read('../../oyun/assets/models/asn_bow_lv01.glb');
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
const fix=new Function('THREE','SkeletonUtils',read('../src/game_assassin_pose.js').toString()+';return kdAssassinLocomotion')(THREE,{clone});
const code=read('../src/game_bow.js').toString().split('// Keep the existing generic equipment slot')[0];
test('optimized original bow includes PBR textures and a draw morph at the string',()=>{
 const j=metadata(bow),p=j.meshes[0].primitives[0],mat=j.materials[0],pos=j.accessors[p.attributes.POSITION],morph=j.accessors[p.targets[0].POSITION];
 assert.equal(j.accessors[p.indices].count/3,5500);assert.equal(j.images.length,3);assert.ok(mat.normalTexture&&mat.pbrMetallicRoughness.baseColorTexture&&mat.pbrMetallicRoughness.metallicRoughnessTexture);
 assert.ok(Math.abs(pos.max[1]-pos.min[1]-1.15)<.005);assert.ok(morph.max[0]>.20&&morph.max[0]<.23);assert.equal(j.skins,undefined);assert.ok(bow.length<2600000);
});
test('actual assassin rig carries, runs, draws, releases and unequips the bow',async()=>{
 const g=await parse(assassin),asset=await parse(bow);assert.ok(fix(g));const root=g.scene;root.updateMatrixWorld(true);
 const bb=new THREE.Box3().setFromObject(root,true),scale=1.72/(bb.max.y-bb.min.y);
 root.scale.multiplyScalar(scale);root.position.y=-bb.min.y*scale;
 const obj=new THREE.Group();obj.add(root);obj.updateMatrixWorld(true);
 const actor={obj,an:{cur:null,c:{acts:{}}}};const mixer=new THREE.AnimationMixer(root);
 const env=new Function('THREE','actor','model',`
 let P={cls:'asn',eq:{silah:{tier:0,plus:0}}},me=actor,wHold=null,dead=false,now=0;
 const reg=m=>m;
 ${code}
 return {mount:()=>wHold=kdBowMount(actor,model,P.eq.silah),pose:clock=>kdBowPose(actor,.016,clock),restore:()=>kdBowRestore(actor),detach:()=>kdBowDetach(actor),has:kdBowEquipped,P,actor};
 `)(THREE,actor,asset.scene);
 function anim(name,t=0){env.restore();mixer.stopAllAction();const a=mixer.clipAction(g.animations.find(a=>a.name===name));a.reset().play();mixer.update(t);obj.updateMatrixWorld(true);actor.an.cur=a;}
 anim('idle');const h=env.mount();assert.ok(h);assert.equal(h.parent,root.getObjectByName('mixamorigLeftHand'));assert.ok(env.has());
 const grip=h.position.clone();
 for(const n of ['idle','run','walk'])for(const t of [.05,.16,.29,.42]){
  anim(n,t);env.pose(t);obj.updateMatrixWorld(true);
  assert.ok(h.position.distanceTo(grip)<.00001);
  const center=h.getWorldPosition(new THREE.Vector3());assert.ok(center.x>.12&&center.y>.67&&center.z<.7);
  const low=h.localToWorld(new THREE.Vector3(0,-.60,0));assert.ok(low.y>.12);
  // Carry must span across the hips, not up beside the shoulder.
  const axis=new THREE.Vector3(0,1,0).applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion()));
  assert.ok(Math.abs(axis.x)>.92&&Math.abs(axis.y)<.27);
  assert.ok(center.y>.78&&center.y<1.08&&center.z>.13);
  const tips=[-.60,.55].map(y=>h.localToWorld(new THREE.Vector3(.28,y,0)));
  assert.ok(tips.every(p=>p.y<1.33&&p.z>.15));
 }
 anim('idle');actor.an.cur={getClip:()=>({name:'kd_bow_atk'})};actor.kdBow.shot={start:0,release:.5,end:.85,pitch:0};
 env.pose(.47);obj.updateMatrixWorld(true);let mesh;actor.kdBow.bow.traverse(o=>{if(o.isMesh&&o.morphTargetInfluences)mesh=o});
 assert.ok(mesh.morphTargetInfluences[0]>.9);assert.equal(actor.kdBow.arrow.visible,true);
 assert.ok(new THREE.Vector3(0,1,0).applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion())).y>.95,'bow is upright only when aiming');
 const nock=h.localToWorld(actor.kdBow.arrow.position.clone()),right=actor.kdBow.R.hand.localToWorld(actor.kdBow.R.grip.clone());
 console.log('full draw hand/nock gap',right.distanceTo(nock));assert.ok(right.distanceTo(nock)<.14);
 env.restore();env.pose(.59);assert.ok(mesh.morphTargetInfluences[0]<.05);assert.equal(actor.kdBow.arrow.visible,false);
 env.P.eq.silah=null;env.detach();assert.equal(h.parent,null);assert.equal(actor.kdBow,null);assert.equal(env.has(),false);
});

test('assassin has centered upper/lower body, balanced forward stride and grounded feet',async()=>{
 const g=await parse(assassin),oldAtk=g.animations.find(a=>a.name==='atk1');assert.ok(fix(g));
 assert.equal(g.animations.find(a=>a.name==='atk1'),oldAtk,'combat clips preserved');
 const root=g.scene;root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),scale=1.72/(bb.max.y-bb.min.y);
 root.scale.multiplyScalar(scale);root.position.y=-bb.min.y*scale;
 const bone=n=>root.getObjectByName('mixamorig'+n),pos=n=>bone(n).getWorldPosition(new THREE.Vector3()),mixer=new THREE.AnimationMixer(root);
 for(const name of ['idle','walk','run']){
  const clip=g.animations.find(a=>a.name===name);assert.ok(clip.userData.kdBalancedLocomotion);mixer.stopAllAction();const action=mixer.clipAction(clip);action.reset().play();
  const samples={L:[],R:[]};
  for(let i=0;i<48;i++){
   mixer.setTime(clip.duration*i/48);root.updateMatrixWorld(true);
   const hips=pos('LeftUpLeg').sub(pos('RightUpLeg')),shoulders=pos('LeftArm').sub(pos('RightArm')),head=pos('Head'),pelvis=pos('Hips');
   assert.ok(Math.abs(hips.z)<.035&&Math.abs(hips.y)<.03,'hip sockets aligned');
   assert.ok(Math.abs(shoulders.z)<.045&&Math.abs(shoulders.y)<.038,'shoulders aligned');
   assert.ok(Math.abs(head.x-pelvis.x)<.065,'head centered over waist');
   const L=pos('LeftFoot'),R=pos('RightFoot');assert.ok(L.x>.085&&R.x<-.085,'legs never cross');
   assert.ok(L.y>.11&&R.y>.11,'feet do not sink below ankle level');
   if(name==='idle')assert.ok(Math.abs(L.z-R.z)<.065&&Math.abs(L.y-R.y)<.025&&head.y>1.45);
   samples.L.push(L.z);samples.R.push(R.z);
  }
  if(name!=='idle'){const extent=a=>Math.max(...a)-Math.min(...a);assert.ok(extent(samples.L)>.43&&extent(samples.R)>.43);assert.ok(Math.abs(extent(samples.L)-extent(samples.R))<.035,'both legs take equal strides')}
  for(const tr of clip.tracks){const size=tr.getValueSize(),a=Array.from(tr.values.slice(0,size)),b=Array.from(tr.values.slice(-size));assert.ok(Math.max(...a.map((v,i)=>Math.abs(v-b[i])))<.0001,'loop closes without a jump')}
 }
});
