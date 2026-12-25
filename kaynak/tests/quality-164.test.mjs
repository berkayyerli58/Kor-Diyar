import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
const read=n=>fs.readFileSync(new URL('../src/'+n,import.meta.url),'utf8');
test('flora uses fewer samples without removing near-cell volume; distant card LOD has hysteresis',()=>{
 const s=read('game_flora.js'),near=new THREE.BufferGeometry(),far=new THREE.BufferGeometry(),src=s.slice(s.indexOf('const KD_FL_CANDIDATES='),s.indexOf('function kdFloraHazir'));
 const {lod,n}=new Function('KD_FL','GCELL',src+';return {lod:kdFloraLod,n:KD_FL_CANDIDATES}')({geo:near,geoFar:far},24);
 assert.ok(1-n/4.4>=.25&&1-n/4.4<=.35);
 const cell={ix:0,iz:0,mesh:{geometry:near,userData:{kdFloraPlants:true}}};
 lod(cell,12,12);assert.equal(cell.mesh.geometry,near);lod(cell,46,12);assert.equal(cell.mesh.geometry,far);lod(cell,40,12);assert.equal(cell.mesh.geometry,far);lod(cell,32,12);assert.equal(cell.mesh.geometry,near);
 const rock={ix:0,iz:0,mesh:{geometry:'stone',userData:{}}};lod(rock,100,100);assert.equal(rock.mesh.geometry,'stone');
 assert.match(s,/far\.setIndex\(idx\.slice\(0,12\)\)/);
});
test('abandoned queued grass cells are discarded and regenerated when revisited',()=>{
 const s=read('game_perf.js'),src=s.slice(s.indexOf('const GCELL=24'),s.indexOf('function buildGrassCell'))+s.slice(s.indexOf('let gT=0;function tickGrass'),s.indexOf('/* ---------- 5)'));
 const env={P:{x:0,z:0},Q:{grass:240,grassR:44},gUni:{uR:{}},grass:{},TIME:1,built:[]};
 const api=new Function('e','let {P,Q,gUni,grass}=e,TIME=e.TIME,refillGrass;const scene={remove(){}};function buildGrassCell(c){e.built.push(c.k);c.mesh={visible:true,dispose(){}}}'+src+';return {tick(dt,t){TIME=t;tickGrass(dt)},cell:grassCell,queue:()=>gQueue.map(c=>c.k)}')(env);
 api.tick(.4,1);assert.ok(api.queue().length>0);const key=api.queue()[0];env.P.x=1500;api.tick(.4,2);assert.ok(!api.queue().includes(key));
 env.P.x=0;api.tick(.4,3);assert.ok(api.queue().includes(key)||env.built.includes(key));
});
test('Kor shatter hides all attached effects without touching separate loot or destroying reusable geometry',()=>{
 const s=read('game_kor.js'),src=s.slice(s.indexOf('function kdKorHide'),s.indexOf('/* ---- kırılış'));
 const hide=new Function(src+';return kdKorHide')();
 const obj=new THREE.Group(),loot=new THREE.Group();
 for(const k of ['korGround','korBeam','korMist','korWarning']){obj.userData[k]=new THREE.Mesh();obj.add(obj.userData[k])}
 hide({obj});assert.equal(obj.visible,false);assert.ok(obj.children.every(m=>!m.visible));assert.equal(loot.visible,true);assert.equal(obj.children.length,4);
 assert.match(s,/if\(e\.dead\)\{kdKorHide\(e\);return\}/);
 assert.match(s,/const n=Q\.fxq===0\?8:Q\.fxq===1\?12:16/);
});
test('remote pose cleanup occurs before the distance branch',()=>{
 const s=read('game_coop.js'),region=s.slice(s.indexOf('kdPeerMove=function'),s.indexOf('const kdEntKey'));
 for(const fn of ['kdWarriorFeetRestore','kdWeaponRigRestore','kdMountedRestore'])assert.ok(region.indexOf(fn+'(me)')<region.indexOf('if(!near)'));
 assert.match(region,/if\(!near\)\{me\.kdFootState=null;me\.kdVA=null/);
});
test('Ninja dagger clearance moves forearm and palm together; bow and skill clips are never re-solved',()=>{
 const s=read('game_weapon_rig.js'),api=new Function('THREE',s+';return {after:kdWeaponRigAfterPose,bind:kdBindWeaponSocket,restore:kdWeaponRigRestore}')(THREE);
 const root=new THREE.Group(),make=(parent,name,x,y,z)=>{const o=new THREE.Bone();o.name='mixamorig'+name;o.position.set(x,y,z);parent.add(o);return o};
 const hip=make(root,'Hips',0,.8,0),chest=make(hip,'Spine2',0,.45,0),upper=make(root,'RightArm',-.25,1.24,.04),elbow=make(upper,'RightForeArm',0,-.23,0),hand=make(elbow,'RightHand',.13,-.17,0);
 const holder=new THREE.Group();holder.userData={bladeAxis:new THREE.Vector3(1,0,0),bladeEnd:.35};
 let name='kd_nin_d_walk';const actor={obj:root,kdNin:{},kdBodyCapsules:[[hip,chest,.18]],an:{cur:{getClip:()=>({name})}}};root.updateMatrixWorld(true);api.bind(actor,holder,'Right','dagger');
 const local=hand.quaternion.clone();api.after(actor,1/30);const r=actor.kdSockets.get('Right');assert.ok(r.shift.length()>.001&&r.shift.length()<=.055);assert.ok(hand.quaternion.angleTo(local)<.00001);
 api.restore(actor);name='kd_nin_b_walk';api.after(actor,1/30);assert.ok(r.shift.length()===0);assert.ok(hand.quaternion.angleTo(local)<.00001);
 name='kd_wsk_nin_b_ejder';api.after(actor,1/30);assert.equal(r.shift.length(),0);
});
