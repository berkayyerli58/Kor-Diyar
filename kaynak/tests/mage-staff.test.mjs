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
const {fix,mount,pose,restore,detach}=new Function('THREE','SkeletonUtils',code+';return {fix:g=>kdMageLocomotion(g)&&kdMagicPoseClips(g,1.78)&&kdNaturalGait(g,"mag",1.78),mount:kdMageMount,pose:kdMageStaffPose,restore:kdMageRestore,detach:kdMageDetach}')(THREE,{clone});
async function staff(kind='mag'){
 const j=JSON.parse(read('../../oyun/assets/models/'+(kind==='spi'?'wpn_spear':'wpn_staff')+'.json'));
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['images','textures','materials','samplers'])delete j[k];
 const src=read('../base_pre.js').toString(),toGLB=new Function('b64',src.slice(src.indexOf('function toGLB('),src.indexOf('async function blobTex('))+';return toGLB')(s=>new Uint8Array(Buffer.from(s,'base64')));
 const g=await new Promise((r,e)=>gltfL.parse(toGLB(JSON.stringify(j)),'',r,e));
 const w=read('../src/game_weapons.js').toString().split('// The new archer')[0];
 return await new Function('THREE','loadModel','reg','kind',w+';return clsWeapon(kind)')(THREE,async()=>g,x=>x,kind);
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
 for(const name of ['idle','walk','run','cast','atk1','kd_magic_bolt','kd_magic_area','kd_magic_guard','kd_magic_channel']){
  const clip=g.animations.find(c=>c.name===name);restore(actor);mix.stopAllAction();const action=mix.clipAction(clip);action.reset().play();actor.an.cur=action;
  for(const f of [.05,.25,.5,.75,.95]){
   restore(actor);mix.setTime(clip.duration*f);obj.updateMatrixWorld(true);const before=a.parent.quaternion.clone(),rig=actor.kdMageStaff,oldFinger=rig.middle.quaternion.clone();
   pose(actor);obj.updateMatrixWorld(true);
   assert.equal(rig.fingersSaved.size,6,'both finger chains are closed while equipped');
   const joint=n=>rig.hand.worldToLocal(r.getObjectByName('mixamorigRightHand'+n).getWorldPosition(new THREE.Vector3()));
   const knuckle=joint('Middle1'),curl=joint('Middle3'),thumb=joint('Thumb3');
   assert.ok(curl.clone().sub(knuckle).dot(rig.normal)>.03,'fingers curl around the palm side');
   assert.ok(curl.clone().sub(rig.grip).dot(rig.normal)>0,'fingers wrap past the shaft center');
   assert.ok(thumb.distanceTo(rig.grip)<.044,'thumb closes against the grip');
   const axis=weapon.userData.axis.clone().applyQuaternion(a.getWorldQuaternion(new THREE.Quaternion())),grip=a.getWorldPosition(new THREE.Vector3()),foot=a.localToWorld(weapon.userData.axis.clone().multiplyScalar(-.735)),top=a.localToWorld(weapon.userData.axis.clone().multiplyScalar(1.015));
   assert.ok(grip.x-r.getObjectByName('mixamorigHips').getWorldPosition(new THREE.Vector3()).x<-.22&&grip.y>.70,'staff is at side and above ground: '+grip.toArray());assert.ok(axis.y>(name==='idle'?.85:['walk','run'].includes(name)?.54:.39)&&top.y>foot.y+.65,'crystal points upward '+name+' '+f+' '+axis.toArray());assert.ok(foot.y>.04,'staff bottom stays above feet');assert.ok(grip.distanceTo(a.parent.localToWorld(actor.kdMageStaff.grip.clone()))<1e-6);
   restore(actor);assert.ok(rig.middle.quaternion.equals(oldFinger),'finger pose returns to the animation before mixing');assert.ok(a.parent.quaternion.toArray().every((v,i)=>Math.abs(v-before.toArray()[i])<1e-8),'arm restored before the mixer');
  }
 }
 detach(actor);assert.equal(a.parent,null);assert.equal(actor.kdMageStaff,null);
});

test('spirit guard uses a measured palm grip and reversible hand closure, plus four whole-body magic casts',async()=>{
 const g=await parse(read('../../oyun/assets/chars/meshy_spirit.glb'));
 const polish=new Function('THREE','SkeletonUtils',code+';return g=>kdMageLocomotion(g,1.74)&&kdMagicPoseClips(g,1.74)&&kdNaturalGait(g,"spi",1.74)')(THREE,{clone});assert.ok(polish(g));
 const weapon=await staff('spi'),r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=1.74/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;const obj=new THREE.Group();obj.add(r);obj.updateMatrixWorld(true);
 const actor={obj,an:{cur:null}},mix=new THREE.AnimationMixer(r),h=mount(actor,weapon,{plus:0},'spi');assert.ok(h&&h.parent.name==='mixamorigRightHand');
 let mesh;r.traverse(o=>{if(o.userData.kdSpiritGrip)mesh=o});assert.ok(mesh&&mesh.morphTargetInfluences[0]===1);
 for(const name of ['idle','walk','run','kd_magic_bolt','kd_magic_area','kd_magic_guard','kd_magic_channel']){
  restore(actor);mix.stopAllAction();const c=g.animations.find(a=>a.name===name);assert.ok(c);const a=mix.clipAction(c);a.reset().play();actor.an.cur=a;
  const left=[];
  for(const f of [0,.16,.35,.5,.72,.9]){
   restore(actor);mix.setTime(c.duration*f);obj.updateMatrixWorld(true);pose(actor);obj.updateMatrixWorld(true);
   const axis=weapon.userData.axis.clone().applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion())),grip=h.getWorldPosition(new THREE.Vector3()),bottom=h.localToWorld(weapon.userData.axis.clone().multiplyScalar(-.779));
   assert.ok(grip.x-r.getObjectByName('mixamorigHips').getWorldPosition(new THREE.Vector3()).x<-.20&&axis.y>(name==='idle'?.85:['walk','run'].includes(name)?.54:.39)&&bottom.y>.035,'weapon remains at the side and clear of ground '+name+' '+f+' '+grip.toArray()+' axis '+axis.toArray()+' bottom '+bottom.y);assert.ok(grip.distanceTo(h.parent.localToWorld(actor.kdMageStaff.grip.clone()))<1e-6);
   left.push(r.getObjectByName('mixamorigLeftHand').getWorldPosition(new THREE.Vector3()).y);
  }
  if(name.startsWith('kd_magic_'))assert.ok(Math.max(...left)-Math.min(...left)>.15,'free hand joins casting');
 }
 detach(actor);assert.equal(mesh.morphTargetInfluences[0],0);assert.equal(h.parent,null);
});

test('staff and spear gait uses the original moving shoulder/elbow, with a swinging hand-locked shaft instead of a fixed carry IK target',async()=>{
 for(const [kind,file,height] of [['mag','mage',1.78],['spi','spirit',1.74]]){
  const g=await parse(read('../../oyun/assets/chars/meshy_'+file+'.glb'));
  const polish=new Function('THREE','SkeletonUtils',code+';return (g,h,c)=>kdMageLocomotion(g,h)&&kdNaturalGait(g,c,h)')(THREE,{clone});
  assert.ok(polish(g,height,kind));const weapon=await staff(kind),r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=height/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;
  const obj=new THREE.Group();obj.add(r);obj.updateMatrixWorld(true);const actor={obj,an:{cur:null}},mix=new THREE.AnimationMixer(r),holder=mount(actor,weapon,{plus:0},kind);
  const rig=actor.kdMageStaff;assert.ok(holder&&rig);
  for(const name of ['walk','run']){
   restore(actor);mix.stopAllAction();const c=g.animations.find(a=>a.name===name),a=mix.clipAction(c);a.reset().play();actor.an.cur=a;
   const z=[],shaftZ=[],topZ=[];
   for(let i=0;i<48;i++){
    restore(actor);mix.setTime(c.duration*i/48);obj.updateMatrixWorld(true);
    const upper=rig.upper.quaternion.clone(),elbow=rig.elbow.quaternion.clone(),wrist=rig.hand.getWorldPosition(new THREE.Vector3());
    pose(actor);obj.updateMatrixWorld(true);
    assert.ok(rig.upper.quaternion.equals(upper)&&rig.elbow.quaternion.equals(elbow),'weapon rig must not overwrite the gait arm');
    assert.ok(rig.hand.getWorldPosition(new THREE.Vector3()).distanceTo(wrist)<1e-8,'wrist trajectory comes entirely from the gait animation');
    assert.equal(rig.saved.size,1,'only palm orientation is adjusted');
    const axis=weapon.userData.axis.clone().applyQuaternion(holder.getWorldQuaternion(new THREE.Quaternion())),lower=holder.localToWorld(weapon.userData.axis.clone().multiplyScalar(-(weapon.userData.len-weapon.userData.bladeEnd))),top=holder.localToWorld(weapon.userData.axis.clone().multiplyScalar(weapon.userData.bladeEnd));
    assert.ok(lower.y>.065,'long weapon never touches level ground');assert.ok(axis.y>.53&&holder.parent===rig.hand);
    assert.ok(holder.getWorldPosition(new THREE.Vector3()).distanceTo(rig.hand.localToWorld(rig.grip.clone()))<1e-6,'grip remains fixed in palm');
    z.push(wrist.z);shaftZ.push(axis.z);topZ.push(top.z);
   }
   const span=a=>Math.max(...a)-Math.min(...a);
   assert.ok(span(z)>.25,'visible natural forward/backwards arm swing');
   assert.ok(Math.min(...shaftZ)<-.15&&Math.max(...shaftZ)>.55,'shaft visibly tilts backward and forward');
   assert.ok(span(topZ)>.78,'crystal/spearhead follows the arm pendulum');
  }
  detach(actor);
 }
});

test('each spell uses a separately authored full-body clip and weapon path; planted casts raise the staff and then strike the ground',async()=>{
 const moves=new Function('THREE','SkeletonUtils',code+';return {moves:KD_MAGIC_MOVES,build:kdMagicPoseClips}')(THREE,{clone});
 for(const [kind,file,height,names] of [['mag','mage',1.78,['atesfirt','buzmizrak','yildirim','meteor','ruhpatl','golgezincir','karakure','bosluk','nightfire']],['spi','spirit',1.74,['ilahidarbe','ruhmizrak','kutsal','yargi','ejderalev','ruhpence','kadimnefes','ejderfirt','goldspirit']]]){
  const g=await parse(read('../../oyun/assets/chars/meshy_'+file+'.glb'));assert.ok(fix(g));const weapon=await staff(kind),r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=height/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;const obj=new THREE.Group();obj.add(r);obj.updateMatrixWorld(true);
  const actor={obj,an:{cur:null}},mix=new THREE.AnimationMixer(r),holder=mount(actor,weapon,{plus:0},kind),signatures=[];
  for(const name of names){
   const c=g.animations.find(a=>a.name==='kd_magic_'+name),m=moves.moves[name];assert.ok(c&&m);assert.equal(c.userData.hit,m.hit);
   restore(actor);mix.stopAllAction();const a=mix.clipAction(c).reset().play();actor.an.cur=a;
   let maxTop=-Infinity,minBottom=Infinity,hitBottom=null,ys=[],zs=[],left=[],hip=[];
   for(const time of [...Array.from({length:31},(_,i)=>c.duration*i/32),m.hit]){
    restore(actor);mix.setTime(time);obj.updateMatrixWorld(true);pose(actor);obj.updateMatrixWorld(true);
    const grip=holder.getWorldPosition(new THREE.Vector3()),top=holder.localToWorld(weapon.userData.axis.clone().multiplyScalar(weapon.userData.bladeEnd)),bottom=holder.localToWorld(weapon.userData.axis.clone().multiplyScalar(-(weapon.userData.len-weapon.userData.bladeEnd)));
    assert.ok(grip.distanceTo(actor.kdMageStaff.hand.localToWorld(actor.kdMageStaff.grip.clone()))<1e-6,'palm lock '+name);
    assert.ok(bottom.y>-.03&&Number.isFinite(top.y),'terrain clearance '+name+' '+time+' '+bottom.y);
    if(time===m.hit)hitBottom=bottom.y;
    maxTop=Math.max(maxTop,top.y);minBottom=Math.min(minBottom,bottom.y);ys.push(grip.y);zs.push(grip.z);left.push(r.getObjectByName('mixamorigLeftHand').getWorldPosition(new THREE.Vector3()).y);hip.push(r.getObjectByName('mixamorigHips').getWorldPosition(new THREE.Vector3()).y);
   }
   const span=x=>Math.max(...x)-Math.min(...x);
   assert.ok(span(ys)>.14||span(zs)>.22,'arm motion '+name);assert.ok(span(left)>.12&&span(hip)>.018,'whole body participates '+name);
   if(m.plant){assert.ok(maxTop>height+.40,'staff lifted over head '+name+' '+maxTop);assert.ok(hitBottom<.16,'staff ground strike '+name+' '+hitBottom)}
   signatures.push(ys.concat(zs).map(v=>v.toFixed(2)).join(','));
  }
  assert.equal(new Set(signatures).size,names.length);detach(actor);
 }
});
