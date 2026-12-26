import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as THREE from 'three';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const rig=read('../src/game_weapon_rig.js'),mix=read('../src/game_magic.js'),kara=read('../src/game_kara.js'),cls=read('../src/game_cls.js'),combat=read('../src/game_combat.js'),pose=read('../src/game_mage_pose.js');
test('weapon clearance measures each socket point against terrain and caps the displacement',()=>{
 const lift=new Function('THREE',rig.slice(rig.indexOf('function kdRigGroundLift'),rig.indexOf('function kdWeaponRigAfterPose'))+';return kdRigGroundLift')(THREE),holder=new THREE.Group();
 holder.position.set(4,.55,2);holder.rotation.z=Math.PI/2;const r={holder,points:[V(0,.5,0),V(0,-.5,0),V(0,0,0)]};
 const pos=holder.position.clone(),rot=holder.quaternion.clone();
 assert.equal(lift(r,()=>0),0);assert.ok(Math.abs(lift(r,(x,z)=>x<4?.57:.3)-.045)<1e-7);assert.equal(lift(r,()=>5),.12);assert.equal(lift(r,()=>NaN),0);
 assert.ok(holder.position.equals(pos)&&holder.quaternion.equals(rot));
 assert.match(rig,/groundedCarry=!mounted&&!actor\.kdPortrait/);assert.match(rig,/if\(r\.profile==='bow'&&actor\.kdNin\)push\.set\(0,0,0\)/);
});
test('three newly authored mage clips keep original release times and distinct gestures',()=>{
 const src=pose.slice(pose.indexOf('const KD_MAGIC_REST'),pose.indexOf('/* ---- Vuruşta gövde sırası')),api=new Function('THREE',src+';return {moves:KD_MAGIC_MOVES,motion:kdMagicMotion}')(THREE);
 const clip=new Function('P',mix.slice(mix.indexOf('function kdMagicClass('),mix.indexOf('function kdMagicRelease('))+';return kdMagicClipName')({cls:'mag'});
 for(const [id,old] of [['golgepence','golgezincir'],['alevdarbe','yildirim'],['runhalka','nightfire']]){
  const a=api.moves[id],b=api.moves[old];assert.equal(a.hit,b.hit);assert.equal(a.d,b.d);assert.equal(clip({id}), 'kd_magic_'+id);assert.notDeepEqual(api.motion(id,a.hit),api.motion(old,b.hit));assert.ok(!a.plant);
 }
});
test('dark orb charges in the left palm and reaches a moving target at the original contact deadline',()=>{
 const effects=[],palm=V(1,1.2,2),target=V(8,1,6),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
 const f=new Function('THREE','kdSkillRank','kdFxAdd','kdKaraPalm','kdMagicFocus','gY','me','wHold','camera','smoothstepMagic',kara.slice(0,kara.indexOf('// Seçili hedefe atılır'))+';let now=0;return {fx:kdKureFx,time:v=>now=v}')(THREE,()=>({index:1}),(o,life,own,update)=>{scene.add(o);effects.push({o,life,own,update})},()=>palm.clone(),()=>null,()=>0,{},null,camera,x=>Math.max(0,Math.min(1,x)));
 const wait=.25,len=8,spd=20,flight=len/spd;f.fx({lv:20},0,1,0,1,0,len,spd,wait,()=>target.clone());
 assert.equal(effects.length,4);const tick=t=>{f.time(t);for(const e of effects){e.o.visible=true;e.update(e.o,t/e.life)}};
 tick(.10);assert.ok(effects[0].o.position.distanceTo(palm.clone().add(V(0,.14,0)))<1e-6);palm.x=1.4;tick(.20);assert.ok(Math.abs(effects[0].o.position.x-1.4)<1e-6);
 tick(wait+.01);palm.x=20;target.set(9,1.5,8);tick(wait+flight);assert.ok(effects[0].o.position.distanceTo(target)<1e-6);assert.ok(effects[1].o.position.distanceTo(target)>.1);assert.ok(effects.every(e=>e.life===wait+flight+.22&&!e.own));
});
test('ice spear is a pooled faceted mesh, actual leading tip is the projectile position',()=>{
 const src=mix.slice(mix.indexOf('let KD_ICE_LANCE_GEO'),mix.indexOf('function kdMagicShoot(')),ice=new Function('THREE',src+';return kdIceLance')(THREE);
 const p={g:new THREE.Group(),m:{visible:true},tail:{material:{opacity:1}}},m={core:new THREE.Color(0xe8faff),hi:new THREE.Color(0x79c9ff),scale:1};
 ice(p,m);const obj=p.ice;assert.ok(obj.visible&&!p.m.visible&&obj.children.length===2);obj.children[0].geometry.computeBoundingBox();assert.ok(Math.abs(obj.children[0].geometry.boundingBox.max.z)<1e-7);assert.ok(obj.children[0].geometry.boundingBox.min.z<-1.2);
 const q={g:new THREE.Group(),m:{visible:true},tail:{material:{opacity:1}}};ice(q,m);assert.equal(q.ice.children[0].geometry,obj.children[0].geometry);
 obj.visible=false;p.m.visible=true;ice(p,{...m,scale:1.5});assert.equal(p.ice,obj);assert.equal(obj.scale.x,1.45);
 assert.match(cls,/if\(p\.ice\)p\.ice\.visible=false/);assert.match(cls,/p\.ice\.quaternion\.setFromUnitVectors\(KD_PJ_FORWARD,d\)/);
});
test('finisher still stronger, physical recoil reduced by class and no damage multiplier change',()=>{
 const f=new Function(combat.slice(combat.indexOf('const KD_FINISHER_RECOIL'),combat.indexOf('function landImpact'))+';return kdMeleeRecoil')();
 for(const c of ['war','spi','mag','nin'])assert.ok(f(c,true)>f(c,false)&&f(c,true)<9);
 assert.equal(f('nin',true),3.3);assert.equal(f('war',false),1.4);assert.match(combat,/KD_DUZ_GUC=1\.15/);
});
