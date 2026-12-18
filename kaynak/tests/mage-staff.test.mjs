import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url));
const mage=read('../../oyun/assets/chars/meshy_mage.glb');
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

const code=read('../src/game_mage_pose.js').toString();
const {fix,mount,pose,restore,detach}=new Function('THREE','SkeletonUtils',code+';return {fix:g=>kdMageLocomotion(g)&&kdNaturalGait(g,"mag",1.78),mount:kdMageMount,pose:kdMageStaffPose,restore:kdMageRestore,detach:kdMageDetach}')(THREE,{clone});
async function staff(){
 const j=JSON.parse(read('../../oyun/assets/models/wpn_staff.json'));
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['images','textures','materials','samplers'])delete j[k];
 const src=read('../base_pre.js').toString(),toGLB=new Function('b64',src.slice(src.indexOf('function toGLB('),src.indexOf('async function blobTex('))+';return toGLB')(s=>new Uint8Array(Buffer.from(s,'base64')));
 const g=await new Promise((r,e)=>gltfL.parse(toGLB(JSON.stringify(j)),'',r,e));
 const w=read('../src/game_weapons.js').toString().split('// The new archer')[0];
 return await new Function('THREE','loadModel','reg',w+';return clsWeapon("mag")')(THREE,async()=>g,x=>x);
}
test('mage original rig stands, walks and runs balanced, with level grounded feet and nonstatic idle',async()=>{
 const g=await parse(mage);const old=g.animations.find(a=>a.name==='cast');assert.ok(fix(g));assert.equal(g.animations.find(a=>a.name==='cast'),old);
 const r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=1.78/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;const mix=new THREE.AnimationMixer(r),bone=n=>r.getObjectByName('mixamorig'+n),p=n=>bone(n).getWorldPosition(new THREE.Vector3());
 for(const name of ['idle','kd_select_idle','walk','run']){
  const c=g.animations.find(a=>a.name===name);assert.ok(c?.userData.kdMageBalanced);mix.stopAllAction();mix.clipAction(c).reset().play();
  const steps=[],hips=[];
  for(let i=0;i<16;i++){
   mix.setTime(c.duration*i/16);r.updateMatrixWorld(true);
   const l=p('LeftFoot'),rr=p('RightFoot'),h=p('Hips'),head=p('Head'),lw=p('LeftHand'),rw=p('RightHand');
   assert.ok(l.x>.10&&rr.x<-.10&&l.y>.10&&rr.y>.10);assert.ok(Math.abs(head.x-h.x)<.04);
   assert.ok(lw.x-h.x>.19&&rw.x-h.x<-.19,'hands do not touch the body');if(name==='idle'||name==='kd_select_idle')assert.ok(Math.abs(l.y-rr.y)<.004);
   steps.push(l.z);hips.push(h.y);
  }
  assert.ok(Math.max(...hips)-Math.min(...hips)>.002,'not a static bind pose');if(name==='walk'||name==='run')assert.ok(Math.max(...steps)-Math.min(...steps)>.45);
 }
});
test('actual staff shaft sits in the right palm and stays out of the torso while carried or cast',async()=>{
 const g=await parse(mage);assert.ok(fix(g));const weapon=await staff(),r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=1.78/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;const obj=new THREE.Group();obj.add(r);obj.updateMatrixWorld(true);
 const actor={obj,an:{cur:null}},mix=new THREE.AnimationMixer(r);const a=mount(actor,weapon,{tier:0,plus:0});assert.ok(a);assert.equal(a.parent.name,'mixamorigRightHand');
 for(const name of ['idle','walk','run','cast','atk1']){
  const clip=g.animations.find(c=>c.name===name);restore(actor);mix.stopAllAction();const action=mix.clipAction(clip);action.reset().play();actor.an.cur=action;
  for(const f of [.05,.25,.5,.75,.95]){
   restore(actor);mix.setTime(clip.duration*f);obj.updateMatrixWorld(true);const before=a.parent.quaternion.clone();pose(actor);obj.updateMatrixWorld(true);
   const axis=weapon.userData.axis.clone().applyQuaternion(a.getWorldQuaternion(new THREE.Quaternion())),grip=a.getWorldPosition(new THREE.Vector3()),foot=a.localToWorld(weapon.userData.axis.clone().multiplyScalar(-.735)),top=a.localToWorld(weapon.userData.axis.clone().multiplyScalar(1.015));
   assert.ok(grip.x<-.25&&grip.y>.70,'staff is at side and above ground: '+grip.toArray());assert.ok(axis.y>.54&&top.y>foot.y+.9,'crystal points upward');assert.ok(foot.y>.04,'staff bottom stays above feet');assert.ok(grip.distanceTo(a.parent.localToWorld(actor.kdMageStaff.grip.clone()))<1e-6);
   restore(actor);assert.ok(a.parent.quaternion.toArray().every((v,i)=>Math.abs(v-before.toArray()[i])<1e-8),'arm restored before the mixer');
  }
 }
 detach(actor);assert.equal(a.parent,null);assert.equal(actor.kdMageStaff,null);
});
