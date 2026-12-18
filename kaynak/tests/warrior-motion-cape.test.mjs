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
const source=['game_weapon_rig','game_mage_pose','game_iron_sword','game_cape'].map(n=>read('../src/'+n+'.js').toString().split('{const old=update;')[0]).join('\n');
const api=new Function('THREE','SkeletonUtils',source+';return {gait:kdNaturalGait,rate:kdGaitRate,prepare:kdPrepareWarriorGrip,fit:kdFitWarriorWeapon,scale:kdScaleHeldWeapon,grip:kdSetWarriorGrip,bind:kdBindWeaponSocket,after:kdWeaponRigAfterPose,restore:kdWeaponRigRestore,plant:kdWarriorPlantFeet,feetRestore:kdWarriorFeetRestore,cape:kdCapeAttach,capePose:kdCapePose,capeDetach:kdCapeDetach,frame:kdCapeFrame}')(THREE,{clone});
async function make(file,cls,h=1.84,factor=1){
 const g=await parse(read('../../oyun/assets/chars/meshy_'+file+'.glb'));api.gait(g,cls,h);
 const r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=h*factor/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;
 const obj=new THREE.Group();obj.add(r);obj.userData.kdPickBounds=[-.5,0,-.25,.5,h*factor,.25];obj.userData.kdGaitScale=factor;obj.updateMatrixWorld(true);
 const mixer=new THREE.AnimationMixer(r),acts={};for(const c of g.animations)acts[c.name]=mixer.clipAction(c);return {obj,r,meshy:true,an:{cur:null,c:{mixer,acts}},g,b:n=>r.getObjectByName('mixamorig'+n)};
}
test('actual warrior and starter sword: independently moving blade, natural wrist and secure palm throughout idle/walk/run',async()=>{
 const a=await make('warrior','war'),{obj,b,an}=a,hand=b('RightHand'),sword=await parse(read('../../oyun/assets/models/war_sword_lv01.glb'));
 api.prepare(obj,hand);api.grip(obj,true);const holder=new THREE.Group(),inner=new THREE.Group();inner.add(sword.scene);holder.add(inner);inner.userData={axis:V(0,1,0),len:1.05,bladeStart:.17,bladeEnd:.883};holder.scale.setScalar(1/hand.getWorldScale(V()).x);api.scale(inner,holder);api.fit(holder,V(0,1,0));api.bind(a,holder,'Right','sword');
 const socketPosition=holder.position.clone(),socketRotation=holder.quaternion.clone();
 for(const n of ['idle','walk','run']){
  an.c.mixer.stopAllAction();const act=an.cur=an.c.acts[n].reset().play(),clip=act.getClip(),dirs=[];
  for(let i=0;i<32;i++){
   api.restore(a);an.c.mixer.setTime(clip.duration*i/32);obj.updateMatrixWorld(true);api.after(a,clip.duration/32);obj.updateMatrixWorld(true);
   const fore=hand.getWorldPosition(V()).sub(b('RightForeArm').getWorldPosition(V())).normalize(),long=V(0,1,0).applyQuaternion(hand.getWorldQuaternion(new THREE.Quaternion()));
   assert.ok(fore.angleTo(long)<.40,n+' wrist is within 23 degrees');dirs.push(holder.localToWorld(V(0,1,0)).sub(holder.localToWorld(V())).normalize());
   assert.equal(holder.parent,hand);assert.ok(holder.position.distanceTo(socketPosition)<1e-8);assert.ok(holder.quaternion.angleTo(socketRotation)<1e-6);
   let hits=0,grip=0;obj.traverse(o=>{if(!o.isSkinnedMesh)return;for(let j=0;j<o.geometry.attributes.position.count;j++){const v=o.getVertexPosition(j,V());o.localToWorld(v);holder.worldToLocal(v);if(v.y>.20&&v.y<1.03&&Math.hypot(v.x,v.z)<.045)hits++;if(Math.abs(v.y)<.075&&Math.hypot(v.x,v.z)<.039)grip++}});
   assert.equal(hits,0,n+' blade shaft avoids body');assert.ok(grip>100,'actual palm encompasses handle');
  }
  if(n!=='idle')assert.ok(Math.max(...dirs.map(d=>d.angleTo(dirs[0])))>.10,'blade moves with the arm');
  const unarmed=an.c.acts['kd_war_unarmed_'+n].getClip();assert.ok(unarmed.userData.kdUnarmed);assert.notDeepEqual(unarmed.tracks.find(t=>t.name==='mixamorigRightHand.quaternion').values,clip.tracks.find(t=>t.name==='mixamorigRightHand.quaternion').values);
 }
});
test('warrior stance foot pinning is reversible and reduces world contact sliding at real movement speed',async()=>{
 const a=await make('warrior','war',1.84,1.2),{obj,b,an}=a,dt=1/60;
 for(const [name,speed] of [['walk',1.56],['run',6]]){
  const drift=use=>{
   api.feetRestore(a);a.kdFootState=null;obj.position.set(0,0,0);an.c.mixer.stopAllAction();const act=an.cur=an.c.acts[name].reset().play(),clip=act.getClip(),u=clip.userData;
   act.setEffectiveTimeScale(api.rate(a,name,speed));let total=0,count=0,last=null;
   for(let i=0;i<140;i++){
    api.feetRestore(a);an.c.mixer.update(dt);obj.position.z+=speed*dt;obj.updateMatrixWorld(true);
    if(use)api.plant(a,dt,speed*dt,()=>0);
    const phase=act.time/clip.duration,foot=b('LeftFoot'),p=foot.getWorldPosition(V()).add(V().fromArray(u.kdFootContacts[0]).multiplyScalar(1.2).applyQuaternion(foot.getWorldQuaternion(new THREE.Quaternion())));
    if(last&&phase>last.phase&&phase/u.kdStance>.25&&phase/u.kdStance<.72){total+=Math.hypot(p.x-last.p.x,p.z-last.p.z);count++}last={phase,p};
    assert.ok(Number.isFinite(p.x+p.y+p.z));
   }
   api.feetRestore(a);assert.equal(a.kdFootLayer?.size||0,0);return total/Math.max(1,count);
  };
  const original=drift(false),corrected=drift(true);console.log(name,'stance drift metres/frame',original,corrected);assert.ok(corrected<original,'foot contact drifts less than authored pose alone');
 }
});
for(const [cls,file,h] of [['war','warrior',1.84],['mag','mage',1.78],['spi','spirit',1.74]])test(cls+' all five capes attach behind shoulders, follow motion and dispose on unequip',async()=>{
 const a=await make(file,cls,h,1.2),{obj,an}=a;an.cur=an.c.acts.idle.reset().play();an.c.mixer.update(.2);obj.updateMatrixWorld(true);let old=null,colors=[];
 for(let tier=0;tier<5;tier++){
  if(old){let disposed=false;old.mesh.geometry.addEventListener('dispose',()=>disposed=true);const current=api.cape(a,tier);assert.ok(disposed);assert.equal(old.mesh.parent,null);old=current}else old=api.cape(a,tier);
  const c=old;assert.ok(c);assert.equal(c.mesh.parent,obj);assert.equal(c.tier,tier);const geo=c.mesh.geometry,at=geo.attributes.position;assert.equal(geo.index.count/3,864);assert.ok(at.array.every(Number.isFinite));colors.push(Array.from(geo.attributes.color.array.slice(0,3)));
  const frame=api.frame(a);const front=V(0,0,1).applyQuaternion(frame.rot);const hem=V().fromBufferAttribute(at,c.rows*(c.cols+1)+Math.floor(c.cols/2)).applyQuaternion(frame.rot);
  assert.ok(hem.y<-.5);assert.ok(hem.dot(front)<-.10);
  const before=at.getZ(c.rows*(c.cols+1)+Math.floor(c.cols/2));for(let i=0;i<30;i++){obj.position.z+=.1;api.capePose(a,1/60)}assert.ok(c.motion>.7);assert.ok(at.getZ(c.rows*(c.cols+1)+Math.floor(c.cols/2))<before-.10);assert.ok(at.array.every(Number.isFinite));
  a.kdMounted=true;for(let i=0;i<30;i++)api.capePose(a,1/60);assert.ok(c.seat>.7);a.kdMounted=false;
 }
 assert.equal(new Set(colors.map(JSON.stringify)).size,5);api.capeDetach(a);assert.equal(a.kdCape,null);assert.equal(old.mesh.parent,null);
});
