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
const fix=new Function('THREE','SkeletonUtils',read('../src/game_weapon_rig.js').toString()+read('../src/game_assassin_pose.js').toString()+';return kdAssassinLocomotion')(THREE,{clone});
const code=read('../src/game_weapon_rig.js').toString()+read('../src/game_bow.js').toString().split('// Keep the existing generic equipment slot')[0];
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
 return {mount:()=>wHold=kdBowMount(actor,model,P.eq.silah),pose:clock=>kdBowPose(actor,.016,clock),restore:()=>kdBowRestore(actor),detach:()=>kdBowDetach(actor),has:kdBowEquipped,source:kdBowSource,length:KD_ARROW_LENGTH,P,actor};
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
 anim('idle');const bone=n=>root.getObjectByName('mixamorig'+n),point=n=>bone(n).getWorldPosition(new THREE.Vector3());
 const idleL=point('LeftFoot'),idleR=point('RightFoot'),idleHip=point('Hips');
 assert.equal(actor.kdBow.faces.length,1,'focus morph built on the original character');
 const faceMorph=actor.kdBow.faces[0],delta=faceMorph.mesh.geometry.morphAttributes.position[0].array;
 assert.ok(delta.some(x=>Math.abs(x)>1e-5),'focused expression has a real bounded mesh deformation');
 assert.ok(delta.every(x=>Math.abs(x)<.012),'face is not exaggerated or distorted');
 actor.an.cur={getClip:()=>({name:'kd_bow_atk'})};actor.kdBow.shot={start:0,release:.5,end:.85,pitch:0};
 env.pose(.47);obj.updateMatrixWorld(true);let mesh;actor.kdBow.bow.traverse(o=>{if(o.isMesh&&o.morphTargetInfluences)mesh=o});
 assert.ok(mesh.morphTargetInfluences[0]>.9);assert.equal(actor.kdBow.arrow.visible,true);
 assert.ok(new THREE.Vector3(0,1,0).applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion())).y>.95,'bow is upright only when aiming');
 const nock=h.localToWorld(actor.kdBow.arrow.position.clone()),right=actor.kdBow.R.hand.localToWorld(actor.kdBow.R.grip.clone());
 console.log('full draw hand/nock gap',right.distanceTo(nock));assert.ok(right.distanceTo(nock)<.045,'draw palm meets the string');
 const L=point('LeftFoot'),R=point('RightFoot'),hip=point('Hips');
 assert.ok(L.z-idleL.z>.15&&idleR.z-R.z>.065,'left foot leads and right foot braces');
 assert.ok(Math.abs(L.y-idleL.y)<.015&&Math.abs(R.y-idleR.y)<.015,'both feet are planted at full draw');
 assert.ok(hip.z-idleHip.z>.035&&hip.y<idleHip.y-.025,'weight shifts forward and down');
 assert.ok(point('LeftArm').z-point('RightArm').z>.11,'chest turns into the archery stance');
 assert.ok(point('RightForeArm').x<point('RightArm').x-.13,'drawing elbow opens away from the torso');
 assert.ok(faceMorph.mesh.morphTargetInfluences[faceMorph.index]>.9);
 assert.ok(env.length>.8);
 const tip=h.localToWorld(actor.kdBow.arrow.position.clone().add(new THREE.Vector3(-env.length,0,0)));
 assert.ok(tip.distanceTo(new THREE.Vector3(...env.source()))<.001,'projectile starts at the drawn arrowhead');
 env.restore();assert.equal(faceMorph.mesh.morphTargetInfluences[faceMorph.index],0);obj.updateMatrixWorld(true);assert.ok(point('Hips').distanceTo(idleHip)<1e-6,'hip offset is restored before next mixer update');
 env.pose(.59);assert.ok(mesh.morphTargetInfluences[0]<.05);assert.equal(actor.kdBow.arrow.visible,false);
 assert.ok(new THREE.Vector3(...env.source()).distanceTo(tip)<.001,'release retains the arrowhead instead of jumping to the bow grip');
 env.restore();env.pose(.86);assert.ok(point('LeftFoot').distanceTo(idleL)<1e-5&&point('RightFoot').distanceTo(idleR)<1e-5,'stance fully recovers');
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

test('arrow projectile uses a larger tip, camera-aligned trail and safe pooled reuse',()=>{
 const cls=read('../src/game_cls.js').toString(),projectiles=cls.slice(cls.indexOf('const PJ='),cls.indexOf('let handPos='));
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(55,1.6,.1,100);
 camera.position.set(3,2,6);camera.lookAt(0,1,0);camera.updateMatrixWorld(true);
 const env=new Function('THREE','scene','camera',`
 const TX={soft:new THREE.Texture(),arc:new THREE.Texture()},effects=[];
 const poolMat=(map,col,opacity)=>new THREE.MeshBasicMaterial({map,color:col,opacity,transparent:true});
 const flash=(...a)=>effects.push(a),sparkFx=(...a)=>effects.push(a),H=()=>0,sizeOf=()=>1;
 ${code}
 ${projectiles}
 return {shoot,tick:tickProj,active:PJ,free:PJP,effects,length:KD_ARROW_LENGTH,TX};
 `)(THREE,scene,camera);
 let hits=0;env.shoot(0,1,0,0,1,10,'arrow',0xb0ffb0,46,()=>hits++);
 const p=env.active[0];assert.ok(p.arrow.visible&&p.m.visible);
 assert.ok(Math.abs(p.arrow.position.z+env.length)<1e-6);
 assert.ok(p.tail.position.z<-1.3&&p.tail.scale.y>.18&&p.tail.material.map===env.TX.soft);
 env.tick(.05);assert.equal(hits,0);assert.ok(p.pos.z>2&&p.pos.z<3);
 env.tick(.3);assert.equal(hits,1);assert.equal(env.active.length,0);assert.equal(env.free.length,1);
 env.shoot(0,1,0,2,1,0,'orb',0xff99ff,20);assert.equal(env.active[0],p);assert.equal(p.arrow.visible,false);assert.equal(p.tail.material.map,env.TX.arc);assert.ok(p.tail.position.lengthSq()<1e-8);
});

test('assassin portrait polish is localized, keeps the skin rig, and has a separate grounded selection loop',async()=>{
 const g=await parse(assassin);let mesh;g.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o});const geo=mesh.geometry;
 const old=Float32Array.from(geo.attributes.position.array),normals=Float32Array.from(geo.attributes.normal.array);
 const skin=Array.from(geo.attributes.skinWeight.array),indices=Array.from(geo.index.array),walk=g.animations.find(a=>a.name==='walk');
 assert.ok(fix(g));assert.ok(g.userData.kdFaceRefined);
 const p=geo.attributes.position,mask=geo.attributes.kdFaceMask,n=geo.attributes.normal;
 let touched=0,changed=0,largest=0;
 for(let i=0;i<p.count;i++){
  const d=Math.hypot(p.getX(i)-old[i*3],p.getY(i)-old[i*3+1],p.getZ(i)-old[i*3+2]);
  const w=mask.getX(i);assert.ok(w>=0&&w<=1.00001);
  assert.ok(Number.isFinite(n.getX(i)+n.getY(i)+n.getZ(i)));
  if(w===0){assert.ok(d<1e-9);assert.equal(n.getX(i),normals[i*3]);assert.equal(n.getY(i),normals[i*3+1]);assert.equal(n.getZ(i),normals[i*3+2])}
  else touched++;
  if(d>1e-6)changed++;largest=Math.max(largest,d);
 }
 assert.ok(changed>80&&touched<1500&&touched>100);assert.ok(largest<.009,'facial correction bounded to millimeters');
 assert.deepEqual(Array.from(geo.attributes.skinWeight.array),skin);assert.deepEqual(Array.from(geo.index.array),indices);
 assert.notEqual(g.animations.find(a=>a.name==='walk'),walk);const pose=g.animations.find(a=>a.name==='kd_select_idle');assert.ok(pose?.userData.kdSelectionPortrait);
 for(const tr of pose.tracks){const k=tr.getValueSize(),first=Array.from(tr.values.slice(0,k)),last=Array.from(tr.values.slice(-k));assert.ok(first.every((x,i)=>Math.abs(x-last[i])<1e-4),'select loop is seamless')}
 const r=clone(g.scene);r.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(r,true),s=1.72/(box.max.y-box.min.y);r.scale.multiplyScalar(s);r.position.y=-box.min.y*s;
 const mixer=new THREE.AnimationMixer(r);mixer.clipAction(pose).play();const position=n=>r.getObjectByName('mixamorig'+n).getWorldPosition(new THREE.Vector3());
 for(let k=0;k<12;k++){
  mixer.setTime(k*pose.duration/12);r.updateMatrixWorld(true);
  const L=position('LeftFoot'),R=position('RightFoot'),head=position('Head'),hip=position('Hips');
  assert.ok(L.z-R.z>.10&&L.x>.10&&R.x<-.10,'natural staggered stance');
  assert.ok(Math.abs(L.y-R.y)<.015&&L.y>.105&&R.y>.105,'both shoes grounded');
  assert.ok(head.y>1.44&&Math.abs(head.x-hip.x)<.10,'head upright and balanced');
 }
 const source=read('../src/game_cls.js').toString(),shaderCode=source.slice(source.indexOf('function kdAssassinFaceMaterial('),source.indexOf('function playerModelMaterial('));
 const shaderFn=new Function('THREE',shaderCode+';return kdAssassinFaceMaterial')(THREE);
 const mat=shaderFn(new THREE.MeshStandardMaterial());
 const sh={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};
 mat.onBeforeCompile(sh,null);
 assert.ok(sh.vertexShader.includes('attribute float kdFaceMask'));
 assert.ok(sh.fragmentShader.includes('texture2D( map, kdEyeUv )')&&sh.fragmentShader.includes('normal=normalize(mix(normal,kdSkinNormal'));
 // The new menu applies the no-stretch rule to every class, not just the
 // legacy assassin portrait. Guard the actual reset and separate gesture.
 const menu=source.slice(source.indexOf('function kdPreviewGrade'),source.indexOf('window.__previewAudit'));
 assert.ok(menu.includes("preview.an.loop(preview.idleClip||'idle')"));
 assert.ok(menu.includes('preview.obj.scale.y=preview.obj.userData.idleBaseY;preview.obj.rotation.z=0;'));
 assert.ok(!menu.includes('preview.obj.userData.idleBaseY*'),'selection must never stretch the body');
 assert.ok(menu.includes('const clip=kdPreviewShowcase(preview,prevCls)')&&menu.includes('preview.an.once(clip,1,.22)'));

});

test('anatomical facial landmarks face forward with level eyes rather than following the misaligned head bone',async()=>{
 const g=await parse(assassin);assert.ok(fix(g));const r=g.scene;
 const faceFrame=new Function('THREE','SkeletonUtils',read('../src/game_weapon_rig.js').toString()+read('../src/game_assassin_pose.js').toString()+';return kdAssassinFaceFrame')(THREE,{clone});
 const box=new THREE.Box3().setFromObject(r,true),s=1.72/(box.max.y-box.min.y);r.scale.multiplyScalar(s);r.position.y=-box.min.y*s;
 const mixer=new THREE.AnimationMixer(r);
 for(const name of ['idle','kd_select_idle','walk','run']){
  const clip=g.animations.find(a=>a.name===name);mixer.stopAllAction();mixer.clipAction(clip).reset().play();
  for(let k=0;k<5;k++){
   mixer.setTime(clip.duration*k/5);r.updateMatrixWorld(true);
   const q=faceFrame(r);assert.ok(q,'real mesh facial landmarks resolved');
   const gaze=new THREE.Vector3(0,0,1).applyQuaternion(q),eyes=new THREE.Vector3(1,0,0).applyQuaternion(q);
   assert.ok(gaze.z>.97&&Math.abs(gaze.x)<.13&&Math.abs(gaze.y)<.10,`${name}: face looks forward (${gaze.toArray()})`);
   assert.ok(Math.abs(eyes.y)<.055,`${name}: eyes are level`);
  }
 }
 const source=read('../src/game_cls.js').toString();
 assert.ok(source.includes('kd-assassin-soft-skin-v3')&&source.includes('vec3(.78,.68,.62)'),'skin tone is no longer bleached');
 assert.ok(source.includes("kdPreviewGrade(prevCls==='asn')"),'other class lighting remains separate');
});

// The release workflow runs this entry point; include the actual mage rig tests.
import './mage-staff.test.mjs';

import './retired-class.test.mjs';

import './natural-gait.test.mjs';

import './magic-vfx.test.mjs';
