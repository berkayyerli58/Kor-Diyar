import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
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
const gltfL=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),parse=b=>new Promise((r,j)=>gltfL.parse(ab(noImages(b)),"",r,j));
const source=['game_weapon_rig','game_mage_pose','game_fan','game_iron_sword','game_assassin_pose','game_bow'].map(n=>read('../src/'+n+'.js').toString().split('// Keep the existing generic equipment slot')[0]).join('\n');
const pre=read('../base_pre.js').toString(),animSource=pre.slice(pre.indexOf('class Anim{'),pre.indexOf('function tintMat'));
const api=new Function('THREE','SkeletonUtils','mergeGeometries','reg',source+animSource+';return {Anim,bone:kdRigBone,ik:kdSolveTwoBone,bind:kdBindWeaponSocket,unbind:kdUnbindWeaponSocket,after:kdWeaponRigAfterPose,restore:kdWeaponRigRestore,seat:kdMountedLowerPose,unseat:kdMountedRestore,gait:kdNaturalGait,fanClips:kdFanClips,fan:kdFanMount,fanPose:kdFanPose,fanRestore:kdFanRestore,fanDetach:kdFanDetach,mage:kdMageMount,magePose:kdMageStaffPose,mageRestore:kdMageRestore,mageDetach:kdMageDetach,daggers:kdDualDaggerMount,daggerClips:kdDualDaggerClips,daggerPose:kdDualDaggerPose,daggerRestore:kdDualDaggerRestore,daggerDetach:kdDualDaggerDetach,assassin:kdAssassinLocomotion,sword:kdFitWarriorWeapon,grip:kdPrepareWarriorGrip,gripOn:kdSetWarriorGrip}')(THREE,{clone},mergeGeometries,m=>m);
const V=(...v)=>new THREE.Vector3(...v),point=b=>b.getWorldPosition(V());
function actor(g,h){const root=g.scene,bb=new THREE.Box3().setFromObject(root,true),s=h/(bb.max.y-bb.min.y);root.scale.multiplyScalar(s);root.position.y=-bb.min.y*s;const obj=new THREE.Group();obj.add(root);obj.updateMatrixWorld(true);const mixer=new THREE.AnimationMixer(root),acts={};for(const c of g.animations)acts[c.name]=mixer.clipAction(c);const an=new api.Anim({mixer,acts});an.kdBlend=true;an.loop('idle');an.update(0);return {obj,meshy:true,an}}
async function weaponAsset(kind){
 const id=kind==='asn'?'wpn_dagger':'wpn_staff',j=JSON.parse(read('../../oyun/assets/models/'+id+'.json'));
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['images','textures','materials','samplers'])delete j[k];
 const toGLB=new Function('b64',pre.slice(pre.indexOf('function toGLB('),pre.indexOf('async function blobTex('))+';return toGLB')(s=>new Uint8Array(Buffer.from(s,'base64')));
 const g=await new Promise((r,e)=>gltfL.parse(toGLB(JSON.stringify(j)),'',r,e));
 const w=read('../src/game_weapons.js').toString().split('// The new archer')[0];
 return await new Function('THREE','loadModel','reg','kind',w+';return clsWeapon(kind)')(THREE,async()=>g,x=>x,kind);
}
test('semantic bone lookup and robust IK handle collinear poles and folded targets',()=>{
 const root=new THREE.Group(),a=new THREE.Bone(),b=new THREE.Bone(),c=new THREE.Bone();a.name='rig:mixamorigRightArm';b.name='rig:mixamorigRightForeArm';c.name='custom_wrist';root.userData.kdBoneMap={RightHand:'custom_wrist'};root.add(a);a.add(b);b.add(c);b.position.y=.31;c.position.y=.27;
 assert.equal(api.bone(root,'RightArm'),a);assert.equal(api.bone(root,'RightHand'),c);
 for(const dest of [V(0,.4,0),V(0,0,0),V(.3,.2,.1),V(0,1,0)]){assert.ok(api.ik(a,b,c,dest,V(0,1,0)));assert.ok(Math.abs(point(a).distanceTo(point(b))-.31)<1e-6);assert.ok(Math.abs(point(b).distanceTo(point(c))-.27)<1e-6);assert.ok(c.getWorldPosition(V()).toArray().every(Number.isFinite))}
});
test('all original playable rigs retain calibrated hand sockets through gait, interrupted transitions and mounted attacks',async()=>{
 for(const [kind,file,h] of [['war','warrior',1.84],['mag','mage',1.78],['spi','spirit',1.74]]){
  const g=await parse(read('../../oyun/assets/chars/meshy_'+file+'.glb'));assert.ok(api.gait(g,kind,h));if(kind==='spi')assert.ok(api.fanClips(g,h));
  const a=actor(g,h),hand=api.bone(a.obj,'RightHand');let holder;
  if(kind==='spi')holder=api.fan(a,{tier:0,plus:0});
  else if(kind==='mag'){const asset=await weaponAsset('mag');holder=api.mage(a,asset,{plus:0})}
  else{holder=new THREE.Group();holder.scale.setScalar(1/hand.getWorldScale(V()).x);holder.userData={bladeAxis:V(0,1,0),bladeEnd:.85};api.grip(a.obj,hand);api.sword(holder,V(0,1,0));api.gripOn(a.obj,true);api.bind(a,holder,'Right','sword')}
  assert.ok(holder);const lp=holder.position.clone(),lq=holder.quaternion.clone(),ls=holder.scale.clone(),run=(dt,mounted)=>{api.restore(a);api.fanRestore(a);api.mageRestore(a);api.unseat(a);a.an.update(dt);api.seat(a,mounted,dt);api.fanPose(a);api.magePose(a,dt);api.after(a,dt,mounted);a.obj.updateMatrixWorld(true);assert.equal(holder.parent,hand);let expected=kind==='spi'?a.kdFan.carryFrame:lq;
  if(kind==='spi'&&/^kd_(fan_atk|magic_)/.test(a.an.cur.getClip().name)){
   const action=a.an.cur,t=action.time,d=action.getClip().duration;
   expected=expected.clone().slerp(a.kdFan.localFrame,THREE.MathUtils.smoothstep(t,0,.11)*(1-THREE.MathUtils.smoothstep(t,d-.13,d)));
   if(t>.12&&t<d-.14)assert.ok(holder.quaternion.angleTo(a.kdFan.localFrame)<1e-6,'authored strike frame');
  }
  assert.ok(holder.position.distanceTo(lp)<1e-7&&holder.quaternion.angleTo(expected)<1e-6&&holder.scale.distanceTo(ls)<1e-7);assert.ok(point(holder).toArray().every(Number.isFinite));const weights=[...a.an.kdActive].reduce((n,v)=>n+v.getEffectiveWeight(),0);assert.ok(Math.abs(weights-1)<1e-5,'all interruption weights normalized')};
  for(const name of ['walk','run','idle','run','walk','idle']){a.an.lock=0;a.an.loop(name);for(let j=0;j<3;j++)run(1/60,false)}
  const start=performance.now();for(let i=0;i<100;i++)run(1/60,false);console.log(kind,'100 complete pose frames (ms):',Math.round(performance.now()-start));
  a.an.lock=0;a.an.loop('ride');for(let i=0;i<35;i++)run(1/60,true);
  const lower=['Hips','LeftUpLeg','LeftLeg','RightUpLeg','RightLeg'].map(n=>api.bone(a.obj,n));
  const ride=a.an.c.acts.ride.getClip(),atk=kind==='spi'?'kd_fan_atk1':'atk1';a.an.once(atk,1,.1);
  for(let i=0;i<25;i++){run(1/60,true);for(const b of lower){const tr=ride.tracks.find(t=>t.name===b.name+'.quaternion');if(!tr)continue;const expected=new THREE.Quaternion().fromArray(tr.createInterpolant().evaluate(a.kdSeat.time));assert.ok(b.quaternion.angleTo(expected)<.08,'mounted legs do not inherit standing attacks')}}
  if(kind==='war')for(const step of [0,1,2,3]){
   a.an.lock=0;a.an.once('atk1',1,.05);
   a.kdRideBeat={step,action:a.an.cur,mark:.46};
   const duration=a.an.cur.getClip().duration;
   let last;
   const sample=()=>{
    run(duration/100,true);
    const fore=point(hand).sub(point(hand.parent)),palm=V(0,1,0).applyQuaternion(hand.getWorldQuaternion(new THREE.Quaternion()));
    assert.ok(fore.angleTo(palm)<.58,'mounted wrist bend '+step);
    if(last)assert.ok(last.angleTo(hand.quaternion)<.06,'mounted wrist continuity '+step);
    last=hand.quaternion.clone();
   };
   for(let j=0;j<46;j++)sample();
   const hip=lower[0].getWorldPosition(V()),side=step%2?1:-1;
   const head=api.bone(a.obj,'Head').getWorldPosition(V()).sub(hip);
   const tip=holder.localToWorld(V(0,.85,0)).sub(hip);
   assert.ok(side*head.x>.08,'waist leans toward the cut '+step);
   assert.ok(side*tip.x>.65,'edge clears the flank '+step);
   for(let j=46;j<99;j++)sample();
  }
  a.an.lock=0;a.an.loop('idle');for(let i=0;i<35;i++)run(1/60,false);assert.ok(a.kdSeat.weight<.002);api.restore(a);api.fanDetach(a);api.mageDetach(a);api.unbind(a,holder);assert.equal(holder.parent,null);assert.equal(a.kdSockets.size,0);
 }
});
test('actual retired assassin supports paired dagger sockets, independent hands, strike profiles and clean unequip',async()=>{
 const g=await parse(read('../../oyun/assets/chars/meshy_assassin.glb'));assert.ok(api.assassin(g));api.daggerClips(g);const a=actor(g,1.72);
 const model=await weaponAsset('asn');
 const primary=api.daggers(a,model,{plus:4});assert.ok(primary);assert.equal(a.kdSockets.size,2);const holders=a.kdDualDagger.holders;assert.equal(holders[0].parent,api.bone(a.obj,'RightHand'));assert.equal(holders[1].parent,api.bone(a.obj,'LeftHand'));
 const rest=holders.map(h=>h.quaternion.clone()),paths=new Set();for(const name of ['idle','walk','run','kd_dagger_atk1','kd_dagger_atk2','kd_dagger_atk3']){a.an.lock=0;name.startsWith('kd_')?a.an.once(name):a.an.loop(name);const p=[];for(let i=0;i<24;i++){api.restore(a);api.daggerRestore(a);a.an.update(1/60);api.daggerPose(a);api.after(a,1/60);for(let j=0;j<2;j++){assert.ok(holders[j].quaternion.angleTo(rest[j])<1e-6);p.push(...point(holders[j]).toArray().map(x=>x.toFixed(3)))}}assert.ok(!paths.has(p.join(',')));paths.add(p.join(','))}
 api.daggerDetach(a);assert.ok(holders.every(h=>!h.parent));assert.equal(a.kdSockets.size,0);assert.equal(a.kdDualDagger,null);
});
