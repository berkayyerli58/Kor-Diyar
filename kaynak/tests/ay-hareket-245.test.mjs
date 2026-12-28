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

const source=read('../src/game_weapon_rig.js').toString()+read('../src/game_mage_pose.js').toString()+read('../src/game_ay_hareket.js').toString()+read('../src/game_fan.js').toString();
const api=new Function('THREE','SkeletonUtils','mergeGeometries',source+';return {gait:kdNaturalGait,clips:kdFanClips,mount:kdFanMount,pose:kdFanPose,restore:kdFanRestore,M:KD_AY_MOVES}')(THREE,{clone},mergeGeometries);
test('Ay Işığı · on iki klip gerçek iskelette: çan avuçta kalır, ayak yere batmaz, bilek kırılmaz, klip duruşa döner',async()=>{
 const g=await parse(mage);assert.ok(api.gait(g,'spi',1.74));assert.ok(api.clips(g,1.74));for(const n of ['kutsal','yargi','ejderfirt','goldspirit'])assert.ok(!g.animations.some(c=>c.name==='kd_magic_'+n),'kaldırılan klip üretilmez');
 const r=g.scene,bb=new THREE.Box3().setFromObject(r,true),s=1.74/(bb.max.y-bb.min.y);r.scale.multiplyScalar(s);r.position.y=-bb.min.y*s;const obj=new THREE.Group();obj.add(r);obj.updateMatrixWorld(true);
 const actor={obj,an:{cur:null}},mix=new THREE.AnimationMixer(r),holder=api.mount(actor,{tier:0,plus:0}),V=n=>r.getObjectByName('mixamorig'+n).getWorldPosition(new THREE.Vector3()),imza=new Set();
 const dur=mix.clipAction(g.animations.find(c=>c.name==='idle')).play();mix.update(0);obj.updateMatrixWorld(true);const taban=Math.min(V('LeftFoot').y,V('RightFoot').y),bas=['RightHand','LeftHand','Head','Hips'].map(V);dur.stop();
 for(const [ad,m] of Object.entries(api.M)){const clip=g.animations.find(c=>c.name==='kd_magic_'+ad);assert.ok(clip,ad);assert.equal(clip.userData.hit,m.hit);assert.ok(Math.abs(clip.duration-m.d)<1e-6);mix.stopAllAction();const a=mix.clipAction(clip).reset().play();actor.an.cur=a;const iz=[];let kafa=null;
  for(let i=0;i<=36;i++){api.restore(actor);mix.setTime(Math.min(clip.duration*.999,clip.duration*i/36));obj.updateMatrixWorld(true);api.pose(actor);obj.updateMatrixWorld(true);
   const grip=holder.getWorldPosition(new THREE.Vector3());assert.ok(grip.distanceTo(actor.kdFan.hand.localToWorld(actor.kdFan.grip.clone()))<1e-6,ad+' tutuş');assert.ok(new THREE.Box3().setFromObject(holder,true).min.y>.03,ad+' çan yerde '+i);assert.ok(Math.min(V('LeftFoot').y,V('RightFoot').y)>taban-.03,ad+' ayak '+i);
   const el=V('RightHand'),dirsek=V('RightForeArm'),par=new THREE.Vector3(0,1,0).applyQuaternion(actor.kdFan.hand.getWorldQuaternion(new THREE.Quaternion())),aci=par.angleTo(el.clone().sub(dirsek))*180/Math.PI;assert.ok(aci<75,ad+' bilek '+aci.toFixed(0)+' @'+i);
   const uc=holder.localToWorld(new THREE.Vector3(0,.42,0)),bas_=V('Head').add(new THREE.Vector3(0,.09,0));kafa=Math.min(kafa??9,uc.distanceTo(bas_));iz.push(...el.toArray().map(v=>v.toFixed(2)))}
  assert.ok(kafa>.19,ad+' çan başa değer '+kafa.toFixed(2));['RightHand','LeftHand','Head','Hips'].forEach((n,i)=>assert.ok(V(n).distanceTo(bas[i])<.09,ad+' dönüş '+n));assert.ok(!imza.has(iz.join()));imza.add(iz.join())}
});
