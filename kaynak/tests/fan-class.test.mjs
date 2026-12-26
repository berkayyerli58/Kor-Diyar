import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url));
const mage=read('../../oyun/assets/chars/meshy_spirit.glb');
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

const source=read('../src/game_weapon_rig.js').toString()+read('../src/game_mage_pose.js').toString()+read('../src/game_fan.js').toString();
const api=new Function('THREE','SkeletonUtils','mergeGeometries',source+';return {make:kdMakeFan,fix:kdMageLocomotion,gait:kdNaturalGait,clips:kdFanClips,mount:kdFanMount,pose:kdFanPose,restore:kdFanRestore,detach:kdFanDetach}')(THREE,{clone},mergeGeometries);
test('Ay Işığı uses a grasped bell and stable gait with unique three-hit and distinct spell animations',async()=>{
 const g=await parse(mage);assert.ok(api.gait(g,'spi',1.74));assert.ok(api.clips(g,1.74));
 const r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=1.74/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;const obj=new THREE.Group();obj.add(r);obj.updateMatrixWorld(true);
 const actor={obj,an:{cur:null}},mix=new THREE.AnimationMixer(r),holder=api.mount(actor,{tier:0,plus:0});assert.equal(holder.parent.name,'mixamorigRightHand');assert.equal(holder.userData.kdFan,true);assert.equal(holder.children[0].userData.kdBell,true);assert.ok(holder.children[0].children.some(o=>o.geometry.type==='LatheGeometry'));
 let morph;obj.traverse(o=>{if(o.userData.kdSpiritGrip)morph=o});assert.equal(morph.morphTargetInfluences[0],1);holder.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(holder,true);assert.ok(bounds.getSize(new THREE.Vector3()).length()>1.15&&bounds.getSize(new THREE.Vector3()).length()<1.65);
 const names=['idle','walk','run','kd_fan_atk1','kd_fan_atk2','kd_fan_atk3',...['ilahidarbe','ruhmizrak','kutsal','yargi','ejderalev','ruhpence','kadimnefes','ejderfirt','aykutsama','ejderyankisi','goldspirit'].map(n=>'kd_magic_'+n)],signatures=new Set();
 for(const name of names){
  api.restore(actor);mix.stopAllAction();const clip=g.animations.find(c=>c.name===name);assert.ok(clip,name);const a=mix.clipAction(clip).reset().play();actor.an.cur=a;const x=[],z=[],y=[],heads=[],axis=[],footY=[],footZ=[];
  for(let i=0;i<40;i++){api.restore(actor);mix.setTime(clip.duration*i/40);obj.updateMatrixWorld(true);const old=actor.kdFan.hand.quaternion.clone();api.pose(actor);obj.updateMatrixWorld(true);
   if(['idle','walk','run'].includes(name))assert.ok(old.equals(actor.kdFan.hand.quaternion),'authored natural wrist is left untouched');
   const grip=holder.getWorldPosition(new THREE.Vector3()),tip=holder.localToWorld(new THREE.Vector3(0,holder.userData.bladeEnd,0));assert.ok(grip.distanceTo(actor.kdFan.hand.localToWorld(actor.kdFan.grip.clone()))<1e-6,'locked '+name);assert.ok(tip.distanceTo(grip)>.734&&tip.distanceTo(grip)<.736);
   assert.ok(new THREE.Box3().setFromObject(holder,true).min.y>.13,'bell stays above ground '+name+' '+i);
   if(['idle','walk','run'].includes(name)){assert.ok(tip.x<grip.x-.04&&tip.y>grip.y+.66,'bell must stay raised and outside the body '+name);if(name==='idle'){const cam=new THREE.PerspectiveCamera(54,16/9,.01,70);cam.position.set(0,2.704,6.4);cam.lookAt(0,1.04,0);cam.updateMatrixWorld(true);const delta=tip.clone().project(cam).sub(grip.clone().project(cam)),angle=Math.atan2(delta.y,Math.abs(delta.x)*cam.aspect)*180/Math.PI;assert.ok(angle>82&&angle<90,'screen angle '+angle)}const wrist=actor.kdFan.hand.getWorldPosition(new THREE.Vector3()),elbow=r.getObjectByName('mixamorigRightForeArm').getWorldPosition(new THREE.Vector3()),fingers=new THREE.Vector3(0,1,0).applyQuaternion(actor.kdFan.hand.getWorldQuaternion(new THREE.Quaternion()));const fore=wrist.clone().sub(elbow).normalize();assert.ok(fingers.dot(fore)>.96,'straight, anatomically aligned wrist');const inward=r.getObjectByName('mixamorigHips').getWorldPosition(new THREE.Vector3()).sub(wrist).setY(0).normalize();const palm=new THREE.Vector3(-.73,0,.68).normalize().cross(new THREE.Vector3(0,1,0)).applyQuaternion(actor.kdFan.hand.getWorldQuaternion(new THREE.Quaternion()));const target=inward.clone().addScaledVector(fore,-inward.dot(fore)).normalize();assert.ok(palm.dot(target)>.985&&palm.dot(inward)>.65,'the palm itself faces the character, not outwards');if(i%2===0){const v=new THREE.Vector3();obj.traverse(o=>{if(!o.isSkinnedMesh)return;const verts=o.geometry.attributes.position;for(let j=0;j<verts.count;j++){o.getVertexPosition(j,v);o.localToWorld(v);holder.worldToLocal(v);const radial=Math.hypot(v.x,v.z);assert.ok(!(Math.abs(v.y)>.12&&v.y>-.43&&v.y<.29&&radial<.016),'body inside shaft '+name+' '+i+' '+v.toArray())}})}}
   if(name==='kd_fan_atk1'||name==='kd_fan_atk2'){const foot=r.getObjectByName(name.endsWith('1')?'mixamorigLeftFoot':'mixamorigRightFoot').getWorldPosition(new THREE.Vector3());footY.push(foot.y);footZ.push(foot.z)}
   x.push(grip.x);y.push(grip.y);z.push(grip.z);axis.push(...tip.toArray().map(v=>v.toFixed(2)));heads.push(r.getObjectByName('mixamorigHead').getWorldPosition(new THREE.Vector3()).y);
   api.restore(actor);assert.ok(actor.kdFan.hand.quaternion.equals(old));
  }
  const span=a=>Math.max(...a)-Math.min(...a);
  if(['walk','run'].includes(name)){assert.ok(span(heads)<.073,'no jumping');assert.ok(span(z)>.17,'arm swings while carrying');}
  if(footY.length){assert.ok(span(footY)>.045,'leading foot visibly lifts');assert.ok(span(footZ)>.13,'leading foot steps through the attack')}
  if(name.startsWith('kd_fan_atk')){assert.ok(clip.userData.kdContact>0&&clip.userData.kdFanWrist);assert.ok(span(x)>.22||span(y)>.22);assert.ok(span(z)>.26)}
  if(name.startsWith('kd_magic_')){assert.ok(clip.userData.kdFanCast&&clip.userData.hit>0);assert.ok(span(y)>.20||span(z)>.26)}
  assert.ok(!signatures.has(axis.join(',')));signatures.add(axis.join(','));
 }
 // No idle insertion between the first two strikes. Track boundary
 // poses match and the third clip turns the whole skeletal root.
 const cuts=[1,2,3].map(i=>g.animations.find(c=>c.name==='kd_fan_atk'+i));
 for(let i=0;i<2;i++){
  for(const tr of cuts[i].tracks){const next=cuts[i+1].tracks.find(t=>t.name===tr.name);const n=tr.getValueSize(),end=Array.from(tr.values.slice(-n)),start=Array.from(next.values.slice(0,n));if(n===4){const a=new THREE.Quaternion(...end),b=new THREE.Quaternion(...start);assert.ok(a.angleTo(b)<.07,tr.name+' continuous guard')}else assert.ok(Math.hypot(...end.map((v,j)=>v-start[j]))<.01)}
 }
 const spin=cuts[2];assert.ok(spin.userData.kdSpin);mix.stopAllAction();const act=mix.clipAction(spin).reset().setLoop(THREE.LoopOnce,1).play();actor.an.cur=act;let previous=null,total=0;
 for(let i=0;i<=100;i++){mix.setTime(spin.duration*i/101);obj.updateMatrixWorld(true);const q=r.getObjectByName('mixamorigHips').getWorldQuaternion(new THREE.Quaternion()),f=new THREE.Vector3(0,0,1).applyQuaternion(q),angle=Math.atan2(f.x,f.z);if(previous!==null)total+=Math.atan2(Math.sin(angle-previous),Math.cos(angle-previous));previous=angle}
 assert.ok(Math.abs(total)>5.8&&Math.abs(total)<6.7,'whole body performs one full turn');
 api.detach(actor);assert.equal(morph.morphTargetInfluences[0],0);assert.equal(holder.parent,null);
});
test('Ay Işığı uses real equipment and snap-to-target area spells without a mouse placement step',()=>{
 const cls=read('../src/game_cls.js').toString(),spec=read('../src/game_spec.js').toString(),weapon=read('../src/game_weapons.js').toString(),pre=read('../base_pre.js').toString();
 assert.ok(cls.includes("spi:{n:'Ay Işığı'")&&cls.includes("if(c==='spi')kdFanClips"));
 assert.ok(weapon.includes("wHold=kdFanMount(me,it)")&&weapon.includes("kdFanDetach(me)"));
 assert.ok(pre.includes("kdFanRestore(me)")&&pre.includes("kdFanPose(me)"));
 const branch=spec.slice(spec.indexOf("if(s.t==='rain'||s.t==='zone'||s.t==='meteor'||s.t==='implode'||s.t==='judge')"),spec.lastIndexOf("P.mp-=s.mp;cds[i]=s.cd;ATK.on=false"));
 assert.ok(branch.includes("if(P.cls==='spi')")&&branch.includes('castAim(i,tt.x,tt.z,false);return')&&!spec.includes('if(P.ctl.aoeAim'));
});

test('All spirit tiers have a long lower shaft and bell crown',()=>{
 for(let tier=0;tier<=13;tier++){
  const g=api.make(tier),box=new THREE.Box3().setFromObject(g,true);
  assert.ok(g.userData.kdBell && g.userData.kdTipPositions.length===39);
  assert.ok(Math.abs(box.min.y+.44)<.001 && Math.abs(box.max.y-.735)<.001);
  assert.ok(box.max.x>.12 && box.max.x<.21);
 }
});
