import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url));
const warrior=read('../../oyun/assets/chars/meshy_warrior.glb'),sword=read('../../oyun/assets/models/war_sword_lv01.glb');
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
const moduleCode=read('../src/game_weapon_rig.js').toString()+read('../src/game_iron_sword.js').toString(),cls=read('../src/game_cls.js').toString(),pre=read('../base_pre.js').toString();
const updater=cls.slice(cls.indexOf('updWeapon=function(){'),cls.indexOf('/* =================== YEREL HESAP'));
const correct=cls.match(/function correctWarriorGrip\(dt\)\{[^\n]+/)[0];
const trail=pre.slice(pre.indexOf('function bladePts(){'),pre.indexOf('function tickTrail(dt)'));
test('5,000-triangle GLB has complete PBR maps and authored grip pivot',()=>{
 const j=metadata(sword),p=j.meshes[0].primitives[0],mat=j.materials[0],pos=j.accessors[p.attributes.POSITION];
 assert.equal(j.accessors[p.indices].count/3,5000);
 assert.equal(j.images.length,3);
 assert.ok(mat.pbrMetallicRoughness.baseColorTexture&&mat.pbrMetallicRoughness.metallicRoughnessTexture&&mat.normalTexture);
 assert.ok(Math.abs(pos.max[1]-.883)<.005);assert.ok(Math.abs(pos.min[1]+.167)<.005);
 assert.equal(j.skins,undefined);
 assert.equal(j.animations,undefined);
 assert.ok(sword.length<3500000);
});
test('actual warrior equip/unequip, finger morph, fixed grip through idle/walk/attacks, and trail',async()=>{
 const g=await parse(warrior);g.scene.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(g.scene,true),s=1.84/(bounds.max.y-bounds.min.y);g.scene.scale.multiplyScalar(s);g.scene.position.y=-bounds.min.y*s;g.scene.updateMatrixWorld(true);
 const hand=g.scene.getObjectByName('mixamorigRightHand'),scene=g.scene;
 assert.ok(hand?.isBone);assert.equal(hand.children.length,0);
 const context=new Function('THREE','gltfL','cachedFetch','reg','scene','HAND',`
 const KD_GEAR_TIERS=10,kdKosYol=()=>'',KD_KOSTUM_NO=new Map();let P={cls:'war',eq:{silah:{tier:0,plus:0,r:0}}},me={obj:scene,meshy:true},FIT={grip:new THREE.Vector3(),dir:new THREE.Vector3(0,0,1),len:100},WPN=[],wHold=null,wKey='',updWeapon;
 ${moduleCode}
 ${updater}
 ${correct}
 ${trail}
 return {loadIronSword,kdPrepareWarriorGrip,kdSetWarriorGrip,updWeapon,correctWarriorGrip,bladePts,P,me,getHolder:()=>wHold,getModel:()=>KD_IRON_SWORD,WPN};`)(THREE,gltfL,async()=>({ok:true,arrayBuffer:async()=>ab(noImages(sword))}),m=>m,scene,hand);
 assert.ok(await context.loadIronSword());context.me.kdIronGrip=context.kdPrepareWarriorGrip(scene,hand);assert.ok(context.me.kdIronGrip);
 let mesh;scene.traverse(o=>{if(o.userData.kdIronGrip)mesh=o});assert.ok(mesh);assert.equal(mesh.morphTargetInfluences[0],0);
 const mixer=new THREE.AnimationMixer(scene);let current;
 const pose=(name,time)=>{if(current)current.stop();current=mixer.clipAction(g.animations.find(a=>a.name===name));current.reset().play();mixer.update(time);scene.updateMatrixWorld(true)};
 pose('idle',.1);context.updWeapon();const h=context.getHolder();assert.equal(h.parent,hand);assert.equal(mesh.morphTargetInfluences[0],1);assert.ok(h.userData.kdCalibratedGrip);
 const localPos=h.position.clone(),localRot=h.quaternion.clone();assert.ok(localPos.distanceTo(new THREE.Vector3(-2.7387,11.0971,-2.9465))<.002);
 const worldDir=new THREE.Vector3(0,1,0).applyQuaternion(h.getWorldQuaternion(new THREE.Quaternion()));assert.ok(worldDir.y>.3&&worldDir.z>.8);
 for(const name of ['idle','walk','run','atk1','atk2','atk3','cast']){pose(name,.3);context.correctWarriorGrip(.1);assert.ok(h.position.distanceTo(localPos)<1e-6);assert.ok(h.quaternion.angleTo(localRot)<1e-6);const [base,tip]=context.bladePts();assert.ok(Math.abs(base.distanceTo(tip)-.713*1.18)<.002);}
 context.P.eq.silah=null;context.updWeapon();assert.equal(context.getHolder(),null);assert.equal(h.parent,null);assert.equal(mesh.morphTargetInfluences[0],0);assert.equal(context.bladePts(),null);
 // All old weapon meshes have their own authored longitudinal axes. The same palm frame
 // must be used with each, and trails must follow the actual transformed holder.
 const ids=['antique_estoc','antique_katana_01','ornate_war_hammer','ornate_medieval_mace'];
 const toGLB=new Function(pre.slice(pre.indexOf('function b64(s)'),pre.indexOf('async function blobTex'))+';return toGLB')();
 const prep=new Function('THREE','reg','HEAVY',pre.slice(pre.indexOf('function prepWeapon('),pre.indexOf('function updWeapon()'))+';return prepWeapon')(THREE,m=>m,{ornate_war_hammer:1,ornate_medieval_mace:1});
 for(let i=0;i<ids.length;i++){
  const weapon=prep(await parse(Buffer.from(toGLB(read('../../oyun/assets/models/'+ids[i]+'_lod0.json').toString()))),ids[i]);
  const {axis,bladeStart:start,bladeEnd:end}=weapon.userData;assert.ok(start>0&&end>start);context.WPN.push(weapon);
  context.P.eq.silah={tier:i+1,plus:0,r:0};pose('idle',.1);context.updWeapon();const holder=context.getHolder();assert.equal(holder.parent,hand);assert.ok(holder.userData.kdCalibratedGrip);assert.equal(mesh.morphTargetInfluences[0],1);
  assert.ok(holder.position.distanceTo(localPos)<1e-6);assert.equal(holder.userData.bladeEnd,end*1.18);assert.equal(weapon.userData.bladeEnd,end);assert.ok(axis.clone().applyQuaternion(holder.quaternion).distanceTo(new THREE.Vector3(0,1,0).applyQuaternion(localRot))<1e-6);
  for(const anim of ['idle','walk','run','atk1','atk2','atk3']){pose(anim,.3);context.correctWarriorGrip(.1);const pair=context.bladePts();const expected=[start,end].map(n=>holder.localToWorld(axis.clone().multiplyScalar(n*1.18)));assert.ok(pair[0].distanceTo(expected[0])<1e-6);assert.ok(pair[1].distanceTo(expected[1])<1e-6);assert.ok(Math.abs(pair[0].distanceTo(pair[1])-(end-start)*1.18)<.002)}
 }
 context.P.eq.silah=null;context.updWeapon();assert.equal(context.bladePts(),null);assert.equal(mesh.morphTargetInfluences[0],0);
 context.P.eq.silah={tier:0,plus:7,r:0};context.updWeapon();assert.ok(context.getHolder());assert.equal(mesh.morphTargetInfluences[0],1);
 let glow=false;context.getHolder().traverse(o=>{if(o.isMesh&&o.material.emissiveIntensity>.6&&o.material.emissive.getHex()===0xffc840)glow=true});assert.ok(glow);
});
test('Meshy warrior normal attack segments preserve every track and sampled impact pose',async()=>{
 const g=await parse(warrior);
 const apply=new Function('THREE',cls.slice(cls.indexOf('const KD_WAR_STRIKES='),cls.indexOf('async function clsModel'))+';return kdWarriorStrikeClips')(THREE);
 const originals=g.animations.slice();apply(g);apply(g);
 assert.equal(g.animations.length,originals.length+3);
 const mixer=new THREE.AnimationMixer(g.scene),hand=g.scene.getObjectByName('mixamorigRightHand');
 for(const [name,start,contact] of [['atk1',.58,.95],['atk2',.68,1.05],['atk3',1.88,2.25]]){
  const src=g.animations.find(a=>a.name===name),cut=g.animations.find(a=>a.name==='kd_'+name);
  assert.ok(cut.duration>.70&&cut.duration<.82);assert.equal(cut.tracks.length,src.tracks.length);
  assert.ok(cut.validate());assert.ok(Math.abs(cut.userData.kdContact-(contact-start))<1e-6);
  const pose=(clip,t)=>{mixer.stopAllAction();mixer.clipAction(clip).reset().play();mixer.setTime(t);g.scene.updateMatrixWorld(true);return hand.getWorldPosition(new THREE.Vector3())};
  const a=pose(src,contact),b=pose(cut,cut.userData.kdContact);
  assert.ok(a.distanceTo(b)<.18,name+' contact hand pose delta '+a.distanceTo(b));
 }
});

// Also run the original archer asset/rig integration checks in the release gate.
import './starter-bow.test.mjs';
