import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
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
const gear=read('../src/game_items.js').toString().split('/* Kor Diyar — özgün')[0];
const source=read('../src/game_armor.js').toString().split('{const old=setPlayerClass;')[0];
for(const [cls,name] of [['war','warrior'],['mag','mage'],['spi','spirit']])test(cls+' starter armor, original body mask, rig weights, idle/walk/run/attack/skill and restore',async()=>{
 const g=await parse(read('../../oyun/assets/chars/meshy_'+name+'.glb'));
 const raw=read('../../oyun/assets/armor/'+cls+'_armor_lv01.glb'),meta=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)));
 assert.equal(meta.images.length,3);assert.ok(raw.length<2e6);assert.ok(meta.accessors[meta.meshes[0].primitives[0].indices].count/3<=18000);
 const fitted=await parse(raw),root=clone(g.scene),actor={obj:root,meshy:true},P={cls,eq:{zirh:{type:'zirh',tier:0,gearClass:cls}}},getskin=r=>{let m;r.traverse(o=>{if(o.isSkinnedMesh&&!m)m=o});return m};
 let me=actor,body=getskin(root);const original=body.geometry,count=original.index.count;
 const api=new Function('THREE','me','P','Q','kdPbrMaterial','reg','HAND',gear+'\n'+source+'\nreturn {kdGearDefinition,kdGearAllowed,kdArmorAttach,kdArmorDetach}')(THREE,me,P,{shadow:'high'},()=>{},()=>{},null);
 const d=api.kdGearDefinition(P.eq.zirh);
 assert.ok(d.model.endsWith(cls+'_armor_lv01.glb'));assert.ok(!api.kdGearAllowed({...P.eq.zirh,gearClass:cls==='war'?'mag':'war'}));
 api.kdArmorAttach(actor,getskin(fitted.scene),d,false);
 assert.ok(actor.kdArmor);assert.equal(actor.kdArmor.skin.skeleton,body.skeleton);assert.ok(body.geometry.index.count<count*.35);assert.ok(body.geometry.index.count>150);
 const skin=actor.kdArmor.skin,w=skin.geometry.attributes.skinWeight;
 for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.002,'normalized weights');
 const mixer=new THREE.AnimationMixer(root);const boxes=[];
 for(const n of ['idle','walk','run','atk1','atk2','cast','death','ride']){
  const clip=g.animations.find(a=>a.name===n);assert.ok(clip);mixer.stopAllAction();mixer.clipAction(clip).play();
  for(const f of [.05,.3,.65,.9]){mixer.setTime(clip.duration*f);root.updateMatrixWorld(true);skin.computeBoundingBox();const box=skin.boundingBox.clone().applyMatrix4(skin.matrixWorld);const size=box.getSize(new THREE.Vector3()).toArray();
   assert.ok(size.every(Number.isFinite));assert.ok(size.every(a=>a<3.5),n+' '+size);boxes.push(box.min.toArray().map(v=>v.toFixed(3)).join(','));}
 }
 assert.ok(new Set(boxes).size>10,'armor actually deforms with animations');
 api.kdArmorDetach(actor);assert.equal(body.geometry,original);assert.equal(body.geometry.index.count,count);assert.equal(skin.parent,null);assert.equal(actor.kdArmor,null);
 assert.ok(fs.existsSync(new URL('../../oyun/assets/ui/'+d.icon,import.meta.url)));
});
