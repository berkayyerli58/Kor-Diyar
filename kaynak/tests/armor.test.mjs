import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const read=p=>fs.readFileSync(new URL(p,import.meta.url));
function geometryOnly(raw){
 const n=raw.readUInt32LE(12),j=JSON.parse(raw.subarray(20,20+n)),bin=raw.subarray(28+n);
 for(const m of j.meshes)for(const p of m.primitives)delete p.material;
 for(const k of ['images','textures','samplers','materials'])delete j[k];
 let js=Buffer.from(JSON.stringify(j));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)]);
 const out=Buffer.alloc(28+js.length+bin.length);out.write('glTF');out.writeUInt32LE(2,4);out.writeUInt32LE(out.length,8);out.writeUInt32LE(js.length,12);out.writeUInt32LE(0x4e4f534a,16);js.copy(out,20);out.writeUInt32LE(bin.length,20+js.length);out.writeUInt32LE(0x004e4942,24+js.length);bin.copy(out,28+js.length);
 return out.buffer.slice(out.byteOffset,out.byteOffset+out.byteLength)
}
const parse=b=>new Promise((r,j)=>new GLTFLoader().parse(geometryOnly(b),'',r,j));
const gear='const KD_TIER_LV=[1,8,15,20,25,30,35,40,45,50];'+read('../src/game_items.js').toString().split('/* Kor Diyar — özgün')[0];
const source=read('../src/game_armor.js').toString().split('{const old=setPlayerClass;')[0];
const fit=new Function('THREE',source+';return kdFitPhysique')(THREE);
const motion=read('../src/game_weapon_rig.js').toString()+read('../src/game_mage_pose.js').toString()+read('../src/game_fan.js').toString();
const anim=new Function('THREE','SkeletonUtils','mergeGeometries',motion+';return {gait:kdNaturalGait,magic:kdMagicPoseClips,fan:kdFanClips,mount:kdFanMount,pose:kdFanPose,restore:kdFanRestore,prepare:kdPrepareSpiritGrip,grip:kdSpiritGrip}')(THREE,{clone},mergeGeometries);
for(const [cls,name,height] of [['war','warrior',1.84],['mag','mage',1.78],['spi','spirit',1.74]])for(const tier of [0,1,2,3,4,5,6,7,8,9])test(cls+' tier '+tier+' armor, original body mask, rig weights, idle/walk/run/attack/skill and restore',async()=>{
 const g=await parse(read('../../oyun/assets/chars/meshy_'+name+'.glb'));
 const joint=n=>g.scene.getObjectByName('mixamorig'+n).getWorldPosition(new THREE.Vector3());
 const shoulders=()=>joint('LeftArm').distanceTo(joint('RightArm'));
 const before=shoulders(),face=joint('Head').clone();
 fit(g,cls);const after=shoulders();fit(g,cls);
 assert.ok(after>before*.95&&after<before*1.15,cls+' '+after/before);
 assert.ok(face.distanceTo(joint('Head'))<1e-6);assert.equal(shoulders(),after);
 anim.gait(g,cls,height);if(cls!=='war')anim.magic(g,height);if(cls==='spi')anim.fan(g,height);
 const raw=read('../../oyun/assets/armor/'+cls+(tier?'_armor_t'+tier:'_armor_lv01')+'.glb'),meta=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)));
 assert.equal(meta.images.length,3);assert.ok(raw.length<2e6);assert.ok(meta.accessors[meta.meshes[0].primitives[0].indices].count/3<=(tier?30000:18000));
 const fitted=await parse(raw);fit(fitted,cls,true);const root=clone(g.scene),actor={obj:root,meshy:true,an:{cur:null}},P={cls,eq:{zirh:{type:'zirh',tier,gearClass:cls}}},getskin=r=>{let m;r.traverse(o=>{if(o.isSkinnedMesh&&!m)m=o});return m};
 root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root,true),scale=height/(bb.max.y-bb.min.y);root.scale.multiplyScalar(scale);root.position.y=-bb.min.y*scale;root.updateMatrixWorld(true);
 if(cls==='spi')anim.mount(actor,{tier:0,plus:0});
 let me=actor,body=getskin(root);const original=body.geometry,count=original.index.count;
 const api=new Function('THREE','me','P','Q','kdPbrMaterial','reg','HAND','kdPrepareSpiritGrip','kdSpiritGrip',gear+'\n'+source+'\nreturn {kdGearDefinition,kdGearAllowed,kdArmorAttach,kdArmorDetach,kdSyncArmor}')(THREE,me,P,{shadow:'high'},()=>{},()=>{},null,anim.prepare,anim.grip);
 const d=api.kdGearDefinition(P.eq.zirh);
 assert.ok(d.model.endsWith(cls+(tier?'_armor_t'+tier:'_armor_lv01')+'.glb'));assert.ok(!api.kdGearAllowed({...P.eq.zirh,gearClass:cls==='war'?'mag':'war'}));
 api.kdArmorAttach(actor,getskin(fitted.scene),d,false);
 assert.ok(actor.kdArmor);assert.equal(actor.kdArmor.skin.skeleton,body.skeleton);assert.ok(body.geometry.index.count<count*.35);assert.ok(body.geometry.index.count>150);
 const {skin,gloves}=actor.kdArmor,w=skin.geometry.attributes.skinWeight;
 assert.equal(gloves.skeleton,body.skeleton);assert.ok(gloves.geometry.index.count>90&&gloves.geometry.index.count<count*.15);
 if(cls==='spi'){assert.ok(gloves.userData.kdSpiritGrip);assert.equal(gloves.morphTargetInfluences[0],1)}
 // A garment edge may bend or stretch a little, but may never be pulled
 // across the torso by an unrelated arm joint. Check real posed meshes.
 const idx=skin.geometry.index.array,rest=skin.geometry.attributes.position.array,edges=[];
 for(let i=0;i<idx.length;i+=3)for(let j=0;j<3;j++){
  const a=idx[i+j]*3,b=idx[i+(j+1)%3]*3;
  edges.push([a,b,scale*Math.hypot(rest[a]-rest[b],rest[a+1]-rest[b+1],rest[a+2]-rest[b+2])]);
 }
 const posed=new Float32Array(rest.length),v=new THREE.Vector3();
 function checkStretch(name){
  for(let i=0;i<posed.length/3;i++){skin.getVertexPosition(i,v);skin.localToWorld(v);v.toArray(posed,i*3)}
  let worst=0;for(const [a,b,r] of edges)worst=Math.max(worst,Math.hypot(posed[a]-posed[b],posed[a+1]-posed[b+1],posed[a+2]-posed[b+2])-r);
  assert.ok(worst<(name==='kd_select_idle'?(tier?.09:.045):tier?.22:.14),name+' garment edge stretched '+worst.toFixed(3)+' m');
 }
 for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.002,'normalized weights');
 const mixer=new THREE.AnimationMixer(root);const boxes=[];
 for(const n of ['kd_select_idle','idle','walk','run','atk1','atk2','cast','death','ride',...(cls==='war'?[]:g.animations.filter(a=>a.name.startsWith('kd_magic_')||a.name.startsWith('kd_fan_atk')).map(a=>a.name))]){
  const clip=g.animations.find(a=>a.name===n);assert.ok(clip);anim.restore(actor);mixer.stopAllAction();actor.an.cur=mixer.clipAction(clip).reset().play();
  for(const f of [.05,.3,.65,.9]){anim.restore(actor);mixer.setTime(clip.duration*f);root.updateMatrixWorld(true);if(actor.kdFan){anim.pose(actor);root.updateMatrixWorld(true)}checkStretch(n);skin.computeBoundingBox();const box=skin.boundingBox.clone().applyMatrix4(skin.matrixWorld);const size=box.getSize(new THREE.Vector3()).toArray();
   assert.ok(size.every(Number.isFinite));assert.ok(size.every(a=>a<3.5),n+' '+size);boxes.push(box.min.toArray().map(v=>v.toFixed(3)).join(','));}
 }
 assert.ok(new Set(boxes).size>10,'armor actually deforms with animations');
 actor.kdArmorRequest=null;assert.equal(await api.kdSyncArmor(actor,cls,null),true);assert.equal(body.geometry,original);assert.equal(body.geometry.index.count,count);assert.equal(skin.parent,null);assert.equal(gloves.parent,null);assert.equal(actor.kdArmor,null);
 assert.ok(fs.existsSync(new URL('../../oyun/assets/ui/'+d.icon,import.meta.url)));
});
