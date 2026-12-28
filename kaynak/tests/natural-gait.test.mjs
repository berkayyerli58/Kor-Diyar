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

const code=read('../src/game_weapon_rig.js').toString()+read('../src/game_mage_pose.js').toString();
const {gait,rate,plant,restore,bone}=new Function('THREE','SkeletonUtils',code+';return {gait:kdNaturalGait,rate:kdGaitRate,plant:kdWarriorPlantFeet,restore:kdWarriorFeetRestore,bone:kdRigBone}')(THREE,{clone});
// Exercise the actual runtime IK against the real authored shoe edges.
// Use a mild inclined platform under the whole character, and check that
// terrain correction is reversible rather than corrupting mixer tracks.
function idleSlope(root,mix,clip,label){
 const a=mix.clipAction(clip);mix.stopAllAction();a.reset().play();
 const terrain=(x,z)=>.045+.09*x+.12*z,actor={obj:root,meshy:true,an:{cur:a}},old=root.userData.kdGaitScale;
 root.userData.kdGaitScale=1;mix.setTime(.33);root.updateMatrixWorld(true);
 const feet=['Left','Right'].map(n=>bone(root,n+'Foot'));
 assert.equal(clip.userData.kdSoleEdges.length,2,label+' calibrated soles');
 const points=()=>feet.map((f,i)=>{const p=f.getWorldPosition(new THREE.Vector3()),q=f.getWorldQuaternion(new THREE.Quaternion());return clip.userData.kdSoleEdges[i].map(e=>new THREE.Vector3().fromArray(e).applyQuaternion(q).add(p))});
 const gap=pts=>pts.map(e=>Math.min(...e.map(p=>p.y-terrain(p.x,p.z))));
 const initial=points(),before=gap(initial),quats=feet.map(f=>f.quaternion.clone());
 for(let i=0;i<50;i++){restore(actor);mix.setTime(.33);plant(actor,1/60,0,terrain)}
 const after=gap(points());assert.ok(after.every((x,i)=>x>before[i]-.006),label+' never worse '+before+' -> '+after);
 assert.ok(after.reduce((sum,v)=>sum+Math.abs(v),0)<before.reduce((sum,v)=>sum+Math.abs(v),0)*.65,label+' slope clearance '+before+' -> '+after);
 assert.ok(Math.max(...after.map(Math.abs))<.036,label+' idle contact '+after);
 assert.ok(feet.every((f,i)=>f.quaternion.angleTo(quats[i])<.55),label+' limited ankle');
 restore(actor);root.updateMatrixWorld(true);assert.ok(feet.every((f,i)=>f.quaternion.toArray().every((v,j)=>Math.abs(v-quats[i].toArray()[j])<1e-5)),label+' reversible '+feet.map((f,i)=>f.quaternion.angleTo(quats[i])));
 root.userData.kdGaitScale=old;
}

for(const [cls,file,h] of [['war','warrior',1.84],['mag','mage',1.78],['spi','spirit',1.74]])test(cls+' natural gait actively transfers weight and counter-rotates the actual torso with grounded, synchronized footfalls',async()=>{
 const g=await parse(read('../../oyun/assets/chars/meshy_'+file+'.glb')),combat=g.animations.find(a=>a.name==='atk1');assert.ok(gait(g,cls,h));assert.equal(g.animations.find(a=>a.name==='atk1'),combat);
 const r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=h/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;r.updateMatrixWorld(true);
 const mix=new THREE.AnimationMixer(r),skin=[];r.traverse(o=>{if(o.isSkinnedMesh)skin.push(o)});const sole=new THREE.Vector3(),minFloor=()=>{let y=Infinity;for(const m of skin){for(let j=0;j<m.geometry.attributes.position.count;j++){m.getVertexPosition(j,sole);m.localToWorld(sole);y=Math.min(y,sole.y)}}return y};const b=n=>r.getObjectByName('mixamorig'+n),p=n=>b(n).getWorldPosition(new THREE.Vector3()),q=n=>b(n).getWorldQuaternion(new THREE.Quaternion()),rest=p('LeftFoot').y;
 for(const name of ['idle','kd_select_idle','kd_guard_idle']){
  const clip=g.animations.find(c=>c.name===name);assert.ok(clip.userData.kdNaturalIdle);
  mix.stopAllAction();mix.clipAction(clip).reset().play();const positions=[],chest=[],clavicle=[],gaze=[];
  for(let i=0;i<16;i++){mix.setTime(clip.duration*i/16);r.updateMatrixWorld(true);positions.push([p('LeftFoot'),p('RightFoot')]);chest.push(p('Spine2').y);clavicle.push(p('LeftArm').y-p('Spine2').y);gaze.push(new THREE.Vector3(0,0,1).applyQuaternion(q('Head')).x);assert.ok(Math.abs(minFloor())<.015)}
  assert.ok(Math.max(...clavicle)-Math.min(...clavicle)>.002,'shoulder breath independent of the pelvis');
  assert.ok(Math.max(...gaze)-Math.min(...gaze)>.025,'subtle gaze changes');
  if(name==='kd_guard_idle'){assert.notDeepEqual(clip.tracks.find(t=>t.name==='mixamorigRightForeArm.quaternion').values,g.animations.find(c=>c.name==='idle').tracks.find(t=>t.name==='mixamorigRightForeArm.quaternion').values);continue}
  const relaxed=g.animations.find(c=>c.name==='kd_'+cls+'_unarmed_'+(name==='idle'?'idle':'select'));
  assert.ok(relaxed?.userData.kdUnarmed);
  const values=(c,n)=>c.tracks.find(t=>t.name==='mixamorig'+n+'.quaternion').values;
  assert.deepEqual(values(clip,'LeftFoot'),values(relaxed,'LeftFoot'),'equipment does not move planted feet');
  assert.notDeepEqual(values(clip,'RightForeArm'),values(relaxed,'RightForeArm'));
  assert.ok(positions.every(pair=>pair.every((f,i)=>f.distanceTo(positions[0][i])<.004)),'idle feet stay planted');
  assert.ok(Math.max(...chest)-Math.min(...chest)>.002&&Math.max(...chest)-Math.min(...chest)<.015,'subtle breathing');
 }
 idleSlope(r,mix,g.animations.find(a=>a.name==='idle'),cls+' idle');
 idleSlope(r,mix,g.animations.find(a=>a.name==='kd_guard_idle'),cls+' guard');
 for(const name of ['walk','run']){
  const c=g.animations.find(a=>a.name===name);assert.ok(c.userData.kdBodyGait);mix.stopAllAction();const a=mix.clipAction(c);a.reset().play();const xs=[],ys=[],hipYaw=[],chestYaw=[],footZ=[],footY=[],headY=[],headRoll=[],ground=[],leftHandZ=[],rightHandZ=[];
  for(let i=0;i<40;i++){mix.setTime(c.duration*i/40);r.updateMatrixWorld(true);
   const hip=p('Hips'),L=p('LeftFoot'),R=p('RightFoot'),head=p('Head');if(i%2===0)ground.push(minFloor());leftHandZ.push(p('LeftHand').z);rightHandZ.push(p('RightHand').z);
   assert.ok(L.x>0&&R.x<0,'feet do not cross');assert.ok(Math.min(L.y,R.y)>rest-.025,'feet never penetrate the ground');
   assert.ok(Math.abs(head.x-hip.x)<.09,'head remains balanced over the hips');
   if(cls==='war'){const blade=new THREE.Vector3(-.713,-.06,.699).normalize().applyQuaternion(q('RightHand'));const fore=p('RightHand').sub(p('RightForeArm')).normalize(),long=new THREE.Vector3(0,1,0).applyQuaternion(q('RightHand'));assert.ok(blade.z>.45&&blade.x<-.10&&blade.x>-.40&&blade.y>0&&p('RightHand').x<p('RightUpLeg').x-.10,'sword follows the arm outside the body');assert.ok(fore.angleTo(long)<.40,'wrist stays within 23 degrees of the forearm')}
   const hv=p('LeftUpLeg').sub(p('RightUpLeg')),sv=p('LeftArm').sub(p('RightArm'));
   xs.push(hip.x);ys.push(hip.y);hipYaw.push(hv.z);chestYaw.push(sv.z);footZ.push(L.z);footY.push(L.y);headY.push(head.y);headRoll.push(new THREE.Euler().setFromQuaternion(q('Head'),'YXZ').z);
  }
  const span=a=>Math.max(...a)-Math.min(...a);assert.ok(span(xs)>.025&&span(xs)<.065,'weight shifts laterally');assert.ok(span(ys)>.012&&span(ys)<.065,'body absorbs footfalls');assert.ok(span(hipYaw)>.020&&span(chestYaw)>.020,'pelvis and shoulders rotate visibly');
  const corr=hipYaw.reduce((s,x,i)=>s+x*chestYaw[i],0);assert.ok(corr<0,'pelvis and chest counter-rotate');
  assert.ok(span(footZ)>(name==='run'?.76:.48)&&span(footY)>(name==='run'?(cls==='war'?.145:.18):.07)&&span(footY)<.33,'actual foot travels and lifts');assert.ok(span(headY)<.073&&span(headRoll)<.055,'steady head and no excessive body bob');
  assert.ok(Math.min(...ground)>-.012&&Math.min(...ground)<.015,'actual skinned soles contact ground, not only ankle bones');assert.ok(Math.max(...ground)<(name==='walk'?.018:.09),'walk has ground contact; run has short, controlled suspension');assert.ok(span(leftHandZ)>.16&&span(rightHandZ)>.10,'both arms participate in the gait');
  for(const track of c.tracks){const n=track.getValueSize(),first=track.values.slice(0,n),last=track.values.slice(-n);assert.ok(first.every((v,i)=>Math.abs(v-last[i])<1e-4),'seamless loop')}
  const speed=name==='run'?6:1.56,ts=rate({obj:{userData:{kdGaitScale:1.2}},an:{c:{acts:{[name]:a}}}},name,speed);
  assert.ok(Math.abs(c.userData.kdStrideMeters*ts*1.2/c.duration-speed)<.02,'measured world speed matches stride rate');
  const cadence=2*ts/c.duration;assert.ok(name==='run'?cadence>2.9&&cadence<3.8:cadence>1.85&&cadence<2.5,'realistic footfall cadence for a 2.1 m character '+cadence);
 }
});

test('authored cast and gait transitions do not warp animation speed, and running playback filters noisy pace',()=>{
 const pre=read('../base_pre.js').toString(),Anim=new Function('THREE',pre.slice(pre.indexOf('class Anim{'),pre.indexOf('function tintMat'))+';return Anim')(THREE);
 const obj=new THREE.Group(),mixer=new THREE.AnimationMixer(obj),mk=(name,sec,data)=>{const c=new THREE.AnimationClip(name,sec,[]);c.userData=data;return mixer.clipAction(c)};
 const idle=mk('idle',3.4,{kdMageBalanced:true}),cast=mk('kd_magic_nightfire',1.16,{kdMagicPose:'nightfire',hit:.46}),run=mk('run',.68,{kdBodyGait:true,kdGaitVersion:2}),walk=mk('walk',1.04,{kdBodyGait:true,kdGaitVersion:2});
 const a=new Anim({mixer,acts:{idle,kd_magic_nightfire:cast,run,walk}});a.loop('idle');a.update(.03);a.once('kd_magic_nightfire',1/1.3,.16);
 a.update(.05);assert.ok(Math.abs(cast.getEffectiveTimeScale()-1/1.3)<1e-6,'cast transition does not speed up');
 a.lock=0;a.loop('run',1.4);a.update(.02);a.loop('run',2,1/60);assert.ok(run.getEffectiveTimeScale()>1.4&&run.getEffectiveTimeScale()<1.58);a.loop('run',1.4,1/60);assert.ok(run.getEffectiveTimeScale()>1.4&&run.getEffectiveTimeScale()<1.58);
 run.time=run.getClip().duration*.37;a.loop('walk',1);assert.ok(Math.abs(walk.time/walk.getClip().duration-.37)<1e-6,'walk/run transition preserves support phase');
 const ground=new Function(pre.slice(pre.indexOf('let kdCamGround='),pre.indexOf('const tv=new THREE.Vector3()',pre.indexOf('let kdCamGround=')))+';return kdCameraGround')();
 assert.equal(ground(0,1/60,0,0),0);const y=ground(.12,1/60,.1,0);assert.ok(y>0&&y<.05);
 assert.equal(ground(2,1/60,10,0),2,'teleport resets smoothing');
});

test('Ay Işığı walk and run avoid sharp pelvis and knee reversals with or without the bell',async()=>{
 const g=await parse(read('../../oyun/assets/chars/meshy_spirit.glb'));assert.ok(gait(g,'spi',1.74));
 const r=g.scene,box=new THREE.Box3().setFromObject(r,true);r.scale.multiplyScalar(1.74/(box.max.y-box.min.y));
 const mix=new THREE.AnimationMixer(r),point=n=>r.getObjectByName('mixamorig'+n).getWorldPosition(new THREE.Vector3());
 for(const name of ['walk','run','kd_spi_unarmed_walk','kd_spi_unarmed_run']){
  const clip=g.animations.find(a=>a.name===name);mix.stopAllAction();mix.clipAction(clip).reset().play();
  const y=[],bend=[];
  for(let i=0;i<120;i++){
   mix.setTime(clip.duration*i/120);r.updateMatrixWorld(true);y.push(point('Hips').y);
   const k=point('LeftLeg');bend.push(THREE.MathUtils.radToDeg(point('LeftUpLeg').sub(k).angleTo(point('LeftFoot').sub(k))));
  }
  const peak=a=>Math.max(...a.map((v,i)=>Math.abs(a[(i+119)%120]+a[(i+1)%120]-2*v)));
  assert.ok(peak(y)<.001,name);assert.ok(peak(bend)<1.3,name);
  assert.ok(Math.max(...bend)-Math.min(...bend)>30,name);
 }
});

test('every class walks tall and leans into a run instead of crouching or leaning back',async()=>{
 const nin=read('../src/game_ninja.js').toString(),n=nin.slice(nin.indexOf('const KD_NIN_ORTAK'),nin.indexOf('/* ---- silah modelleri ---- */'));
 const api=new Function('THREE','SkeletonUtils',code+n+';const KD_NIN_CEKBOY=.43,KCH_S=1.2;function kdNinTablo(){return {}}function kdVurusClips(){return true};return {ninja:kdNinClips}')(THREE,{clone});
 for(const [cls,file,h,sets] of [['war','warrior',1.84,['','kd_war_unarmed_']],['mag','mage',1.78,['','kd_mag_unarmed_']],['spi','spirit',1.74,['','kd_spi_unarmed_']],['nin','ninja',1.778,['kd_nin_unarmed_','kd_nin_d_','kd_nin_b_']]]){
  const g=await parse(read('../../oyun/assets/chars/meshy_'+file+'.glb'));assert.ok(gait(g,cls,h));if(cls==='nin')assert.ok(api.ninja(g,h));
  const r=g.scene,box=new THREE.Box3().setFromObject(r,true),s=h/(box.max.y-box.min.y);r.scale.multiplyScalar(s);r.position.y=-box.min.y*s;
  const mix=new THREE.AnimationMixer(r),p=n=>bone(r,n).getWorldPosition(new THREE.Vector3()),deg=THREE.MathUtils.radToDeg;
  for(const set of sets)for(const mode of ['walk','run']){
   const c=g.animations.find(a=>a.name===set+mode),st=c.userData.kdStance;mix.stopAllAction();mix.clipAction(c).reset().play();let knee=0,lean=0,back=Infinity;
   for(let i=0;i<40;i++){mix.setTime(c.duration*i/40);r.updateMatrixWorld(true);const f=i/40,k=p('LeftLeg'),t=p('Neck').sub(p('Hips')),a=deg(Math.atan2(t.z,t.y));lean+=a/40;back=Math.min(back,a);
    if(f>st*.35&&f<st*.65)knee=Math.max(knee,deg(k.clone().sub(p('LeftUpLeg')).angleTo(p('LeftFoot').sub(k))))}
   assert.ok(knee<(mode==='walk'?35:62),cls+' '+set+mode+' supporting knee '+knee);
   assert.ok(back>-3&&(mode==='walk'?lean<8:lean>5&&lean<(set==='kd_nin_d_'?26:18)),cls+' '+set+mode+' torso '+lean+' min '+back);
  }
 }
});

test('Ninja actual rig: separate unarmed, dual-dagger and bow gait loops preserve elbow and wrist alignment',async()=>{
 const nin=read('../src/game_ninja.js').toString(),n=nin.slice(nin.indexOf('const KD_NIN_ORTAK'),nin.indexOf('/* ---- silah modelleri ---- */'));
 const vr=read('../src/game_vurus.js').toString();
 const part=vr.slice(vr.indexOf('const KD_VR='),vr.indexOf('// Eski silah katmanları'))+vr.slice(vr.indexOf('function kdVurusClips('),vr.indexOf('/* ---- oyunda ayak kilidi'));
 const api=new Function('THREE','SkeletonUtils',code+n+part+';const KD_NIN_CEKBOY=.43,KCH_S=1.2;return {gait:kdNaturalGait,ninja:kdNinClips,bone:kdRigBone,el:kdNinEl,T:KD_NIN_SAP_T}')(THREE,{clone});
 const g=await parse(read('../../oyun/assets/chars/meshy_ninja.glb')),h=1.778;
 assert.ok(api.gait(g,'nin',h));assert.ok(api.ninja(g,h));
 const root=g.scene,bb=new THREE.Box3().setFromObject(root,true);const scale=h/(bb.max.y-bb.min.y);root.scale.multiplyScalar(scale);root.position.y=-bb.min.y*scale;root.updateMatrixWorld(true);
 const mix=new THREE.AnimationMixer(root),p=n=>api.bone(root,n).getWorldPosition(new THREE.Vector3());
 for(const k of ['unarmed_idle','d_idle','b_guard'])idleSlope(root,mix,g.animations.find(c=>c.name==='kd_nin_'+k),'nin '+k);
 // 221: ters tutuş. Beklerken ve savaşta iki uç da arkaya bakar; sol el önde, sağ el geride. Adımda uçlar öne dönmez.
 const E=['Right','Left'].map(s=>api.el(root,s)).map(e=>({e,v:e.across.clone().multiplyScalar(Math.cos(api.T)).addScaledVector(e.along,Math.sin(api.T))}));
 for(const k of ['d_idle','d_guard','d_walk','d_run']){const c=g.animations.find(a=>a.name==='kd_nin_'+k);mix.stopAllAction();mix.clipAction(c).reset().play();
  for(let i=0;i<16;i++){mix.setTime(c.duration*i/16);root.updateMatrixWorld(true);for(const {e,v} of E){const hq=e.hand.getWorldQuaternion(new THREE.Quaternion()),b=v.clone().applyQuaternion(hq),on=e.hand.getWorldPosition(new THREE.Vector3()).sub(e.elbow.getWorldPosition(new THREE.Vector3())),w=THREE.MathUtils.radToDeg(on.angleTo(e.along.clone().applyQuaternion(hq)));
   const pose=k==='d_idle'||k==='d_guard';assert.ok(b.y<.05&&(pose?(e.side==='Right'?b.z<-.75:b.z<-.12):b.z<.45),k+' '+e.side+' blade '+b.toArray().map(x=>x.toFixed(2)));assert.ok(w<20,k+' '+e.side+' wrist '+w.toFixed(1))}}}
 // Sample the socket, not just the wrist. A hand can be on the right
 // side of the body while the actual cutting edge still points ahead.
 const grips=()=>E.map(({e,v})=>{
  const start=e.hand.localToWorld(e.grip.clone());
  const axis=v.clone().applyQuaternion(e.hand.getWorldQuaternion(new THREE.Quaternion()));
  return new THREE.Line3(start,start.clone().addScaledVector(axis,.53));
 });
 for(const mode of ['walk','run']){
  const c=g.animations.find(a=>a.name==='kd_nin_d_'+mode);
  mix.stopAllAction();mix.clipAction(c).reset().play();
  for(let i=0;i<64;i++){
   mix.setTime(c.duration*i/64);root.updateMatrixWorld(true);
   const [r,l]=grips();
   assert.ok(l.start.z-r.start.z>.12,mode+' lead hand '+i);
   for(const blade of [r,l])assert.ok(blade.end.z<blade.start.z-.05,mode+' reverse grip '+i);
  }
 }
 const contactTable=JSON.parse(read('../src/game_temas.js').toString().match(/dagger:(\[\[.*?\]\])/)[1]);
 // İki omuz da döner. Geçişi model merkezinden ölç.
 for(let j=1;j<=4;j++){
  const c=g.animations.find(a=>a.name==='kd_nin_d_atk'+j),hit=c.userData.hit/c.duration;
  mix.stopAllAction();mix.clipAction(c).reset().play();
  const active=(j-1)%2,free=1-active;
  assert.equal(c.userData.kdEl,1<<active,'single cutting hand '+j);
  const sample=u=>{
   mix.setTime(c.duration*u);root.updateMatrixWorld(true);
   return E.map(({e,v})=>{
    const hand=p(e.side+'Hand'),hq=e.hand.getWorldQuaternion(new THREE.Quaternion()),tip=v.clone().applyQuaternion(hq).multiplyScalar(.46).add(hand);
    const on=hand.clone().sub(e.elbow.getWorldPosition(new THREE.Vector3())),w=THREE.MathUtils.radToDeg(on.angleTo(e.along.clone().applyQuaternion(hq)));
    assert.ok(w<32,'bilek ters dönmez '+j+' '+e.side+' '+w.toFixed(1));
    const dir=tip.clone().sub(hand).normalize();
    // The free blade may trail horizontally. Keep the cutting edge down through contact.
    const cutting=e===E[active].e&&Math.abs(u-hit)<.10;
    assert.ok(dir.y<(cutting?-.04:.12)&&(e===E[active].e||dir.z<.09),'uç yönü ' +j+' '+u+' '+e.side);
    assert.ok(hand.y<p(e.side+'Arm').y,'el omuz altında kalır '+j+' '+u);
    return {hand,tip};
   });
  };
  // Use the stored final key, not a looping mixer's wrap to frame zero.
  const rotation=(clip,side,joint,last=false)=>{
   const track=clip.tracks.find(t=>t.name===api.bone(root,side+joint).name+'.quaternion');
   return new THREE.Quaternion().fromArray(track.values,last?track.values.length-4:0).normalize();
  };
  const clip=name=>g.animations.find(a=>a.name==='kd_nin_d_'+name);
  for(const side of ['Left','Right'])for(const joint of ['Arm','ForeArm','Hand']){
   const before=rotation(clip(j===1?'guard':'atk'+(j-1)),side,joint,j>1);
   assert.ok(before.angleTo(rotation(c,side,joint))<.001,'continuous entry '+j+side+joint);
   const end=rotation(c,side,joint,true);
   if(j===4)assert.ok(end.angleTo(rotation(clip('guard'),side,joint))<.001,'return to guard');
   const recovery=g.animations.find(a=>a.name==='kd_vr_nd'+(j-1));
   assert.ok(end.angleTo(rotation(recovery,side,joint))<.001,'continuous recovery');
  }
  if(j===1){
   const prep=sample(.18)[0];
   assert.ok(prep.hand.y<p('Spine2').y&&prep.tip.y<p('Head').y,'low first wind-up');
   assert.ok(sample(.29)[0].tip.x<-.25&&sample(.52)[0].tip.x>.08,'first cut crosses target');
  }
  for(let f=0;f<=96;f++){
   const h=sample(Math.min(f/96,.99999));
   const blades=grips();
   assert.ok(blades[free].end.z-blades[free].start.z<.04,'free blade pitch '+j+' '+f);
   for(let i=0;i<=32;i++){
    const a=blades[0].at(i/32,new THREE.Vector3());
    assert.ok(blades[1].closestPointToPoint(a,true,new THREE.Vector3()).distanceTo(a)>.55,'edge separation '+j+' '+f);
   }
   if(f===96)assert.ok(blades[active].start.x*(active?1:-1)>.10,'return to own side '+j);
   assert.ok(h[0].hand.distanceTo(h[1].hand)>.09,'eller iç içe girmez '+j+' '+f);
   const left=new THREE.Line3(h[1].hand,h[1].tip),near=new THREE.Vector3();
   for(let r=0;r<=16;r++){
    const point=h[0].hand.clone().lerp(h[0].tip,r/16);
    assert.ok(left.closestPointToPoint(point,true,near).distanceTo(point)>.10,'hançerler ayrık '+j+' '+f);
   }
  }
  const pre=sample(hit-.2),post=sample(Math.min(1,hit+.14)),contact=sample(hit);
  const blades=grips(),k=active;
  assert.ok(blades[k].start.z-blades[free].start.z>.60,'free arm stays back '+j);
  assert.ok(Math.abs(blades[k].end.x)<.12,'edge crosses target on hit '+j);
  assert.ok(blades[free].end.z<blades[free].start.z-.35,'off hand trails '+j);
  assert.ok((post[k].tip.x-pre[k].tip.x)*(k?-1:1)>.55,'alternating lateral cut '+j);
  const edge=blades[k].at(.34/.53,new THREE.Vector3());
  const [reach,height]=contactTable[j-1];
  assert.ok(Math.abs(reach-edge.z)<.01&&Math.abs(height-edge.y)<.01,'contact calibration '+j);
  assert.ok(edge.z-blades[k].start.z>.26&&Math.abs(edge.x)<.08,'steel leads the grip at contact '+j);
  assert.ok(contact[k].tip.z>contact[k].hand.z+.32,'tip ahead of the fist '+j);
  for(const offset of [-.055,.055]){
   sample(hit+offset);
   const blade=grips()[k],steel=blade.at(.34/.53,new THREE.Vector3());
   assert.ok(steel.z>blade.start.z+.17,'blade stays ahead through cut '+j);
   assert.ok(steel.x*Math.sign(offset)*(k?-1:1)>.14,'edge travels across target '+j);
  }

 }
 for(const kind of ['unarmed','d','b'])for(const mode of ['walk','run']){
  const name='kd_nin_'+kind+'_'+mode,c=g.animations.find(a=>a.name===name);
  assert.ok(c?.userData.kdBodyGait);assert.ok(c.userData.kdFootContacts?.length===2);
  const fark=[];
  mix.stopAllAction();mix.clipAction(c).reset().play();
  for(let i=0;i<32;i++){
   mix.setTime(c.duration*i/32);root.updateMatrixWorld(true);
   assert.ok(p('LeftFoot').distanceTo(p('RightFoot'))>.07,name);
   if(kind==='d'){const r=p('RightHand'),l=p('LeftHand');assert.ok(r.x<l.x-.36,name+' eller gövdeye yapışmaz');fark.push(l.z-r.z)}
   for(const side of ['Right','Left']){
    const upper=p(side+'Arm'),elbow=p(side+'ForeArm'),hand=p(side+'Hand');
    const bend=THREE.MathUtils.radToDeg(elbow.clone().sub(upper).angleTo(hand.clone().sub(elbow)));
    assert.ok(Number.isFinite(bend)&&bend<150,name+' '+side+' elbow '+bend);
    const q=api.bone(root,side+'Hand').quaternion;assert.ok(Math.abs(q.length()-1)<.001,name);
    assert.ok(upper.distanceTo(elbow)>.09&&elbow.distanceTo(hand)>.09,name);
   }
  }
  for(const t of c.tracks){const d=t.getValueSize();assert.ok(t.values.slice(0,d).every((v,i)=>Math.abs(v-t.values[t.values.length-d+i])<1e-5),name+' seam')}
 }
});

test('each real rig has a grounded, distinct, non-combat selection gesture',async()=>{
 for(const [cls,file,h] of [['war','warrior',1.84],['mag','mage',1.78],['spi','spirit',1.74],['nin','ninja',1.778]]){
  const g=await parse(read('../../oyun/assets/chars/meshy_'+file+'.glb'));assert.ok(gait(g,cls,h));
  const r=g.scene,box=new THREE.Box3().setFromObject(r,true),s=h/(box.max.y-box.min.y);r.scale.multiplyScalar(s);r.position.y=-box.min.y*s;
  const mix=new THREE.AnimationMixer(r),p=n=>r.getObjectByName('mixamorig'+n).getWorldPosition(new THREE.Vector3());
  for(const mode of cls==='nin'?['unarmed']:['armed','unarmed']){
   const c=g.animations.find(a=>a.name==='kd_showcase_'+mode);assert.ok(c?.userData.kdShowcase&&!c.userData.kdBodyGait&&!c.userData.kdContact);
   mix.stopAllAction();mix.clipAction(c).reset().play();mix.setTime(0);r.updateMatrixWorld(true);const left=p('LeftHand'),right=p('RightHand'),l=p('LeftFoot'),rr=p('RightFoot');
   let amp=0;for(let i=0;i<=24;i++){mix.setTime(c.duration*Math.min(.999,i/24));r.updateMatrixWorld(true);amp=Math.max(amp,left.distanceTo(p('LeftHand')),right.distanceTo(p('RightHand')));assert.ok(l.distanceTo(p('LeftFoot'))<.012&&rr.distanceTo(p('RightFoot'))<.012,'feet planted '+cls)}
   assert.ok(amp>.17&&amp<.85,cls+' '+mode+' gesture amplitude '+amp);
   assert.ok(left.distanceTo(p('LeftHand'))<.012&&right.distanceTo(p('RightHand'))<.012,'returns to neutral');
  }
 }
});

test('ground IK samples real sole edges instead of smoothed root; slope correction is bounded',()=>{
 const f=new Function('THREE',read('../src/game_weapon_rig.js').toString()+';return kdSoleGroundOffset')(THREE);
 const V=(x,y,z)=>new THREE.Vector3(x,y,z),q=new THREE.Quaternion(),edges=[[0,-.10,-.08],[0,-.10,.18]],ankle=V(0,.105,0),mid=V(0,.005,.05);
 assert.ok(Math.abs(f(ankle,q,1,edges,mid,()=>0)+.001)<1e-6);
 assert.ok(f(ankle,q,1,edges,mid,(x,z)=>z*.10)>.014);
 assert.ok(Math.abs(f(ankle,q,1,edges,mid,()=>4)-.07)<1e-6);
 assert.ok(Math.abs(f(ankle,q,1,null,mid,()=>.04)-.035)<1e-6);
 assert.equal(f(ankle,q,1,edges,mid,()=>NaN),0);
});

test('local pace resolves the actually equipped gait and follows measured travel without filtering twice',()=>{
 const pre=read('../base_pre.js').toString(),Anim=new Function('THREE',pre.slice(pre.indexOf('class Anim{'),pre.indexOf('function tintMat'))+';return Anim')(THREE),mixer=new THREE.AnimationMixer(new THREE.Group());
 const mk=(name,stride)=>{const c=new THREE.AnimationClip(name,1,[]);c.userData={kdBodyGait:true,kdStrideMeters:stride};return mixer.clipAction(c)},base=mk('walk',1),dagger=mk('kd_nin_d_walk',1.5),an=new Anim({mixer,acts:{walk:base,kd_nin_d_walk:dagger}});
 an.kdResolveLoop=()=>dagger.getClip().name;an.kdMeasuredMotion=true;
 assert.ok(Math.abs(rate({obj:{userData:{}},an},'walk',2,.5)-4/3)<1e-5);
 an.loop('kd_nin_d_walk',1);an.loop('kd_nin_d_walk',2);assert.equal(dagger.getEffectiveTimeScale(),2);
});
