import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const base=read('base_pre.js'),cls=read('src/game_cls.js');
const aura=cls.slice(cls.indexOf('let auraWeapon='),cls.indexOf('{const oldUpdate=update;update=function(dt){oldUpdate(dt);tickWeaponAura(dt)'));
const pos=(obj,i)=>new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().fromArray(obj.instanceMatrix.array,i*16));
for(const id of ['war','mag','spi'])test('forge ranks, movement, buff transition and disposal: '+id,()=>{
 const holder=new THREE.Group(),P={cls:id,eq:{silah:{plus:6}},fx:{}};
 holder.userData={bladeAxis:new THREE.Vector3(0,1,0),bladeStart:.17,bladeEnd:1,kdFan:id==='spi'};
 const c=vm.createContext({THREE,mergeGeometries,P,dead:false,wHold:holder,calc(){}});
 vm.runInContext(read('src/game_fan.js')+'\n'+aura,c);
 if(id==='spi'){const f=c.kdMakeFan(0);holder.add(f);c.kdFanConfigureLight(holder,f,0)}
 const batch=()=>holder.getObjectByName('kd_forge_glints');
 c.tickWeaponAura(.2);assert.equal(batch(),undefined);
 for(const [plus,n,col] of [[7,3,0x84ccff],[8,7,0xb08aff],[9,13,0xffbf54]]){
  P.eq.silah.plus=plus;c.tickWeaponAura(.3);
  const b=batch();assert.equal(b.count,n);assert.equal(b.material.color.getHex(),col);
  const initial=b.instanceMatrix.array.slice();c.tickWeaponAura(.1);
  assert.equal(batch(),b);assert.notDeepEqual(initial,b.instanceMatrix.array);
  for(let i=0;i<n;i++){
   const p=pos(b,i);assert.ok(p.toArray().every(Number.isFinite));
   if(id==='war')assert.ok(p.y>=.169&&p.y<=1.001);
   if(id==='mag')assert.ok(p.y>=.81&&p.y<=1);
   if(id==='spi')assert.ok(p.distanceTo(new THREE.Vector3().fromBufferAttribute(holder.kdFanLight.points.geometry.attributes.position,Math.floor(i*13/n)))<.05);
  }
 }
 P.fx.weaponAura={cls:id,t:5,col:0x224488};c.tickWeaponAura(.4);assert.equal(batch().material.color.getHex(),0xffbf54);
 assert.ok(batch().material.opacity<.6);
 P.fx.weaponAura.t=0;c.tickWeaponAura(.4);assert.ok(batch().material.opacity>.8);
 let disposed=0;const last=batch();for(const obj of [last,last.geometry,last.material])obj.addEventListener('dispose',()=>disposed++);
 c.dead=true;c.tickWeaponAura(.1);assert.equal(batch(),undefined);assert.equal(disposed,3);
});
test('Kor warning hugs sloped terrain, precedes damage and fades outside radius',()=>{
 const H=(x,z)=>10+x*.3-z*.15, c=vm.createContext({THREE,H,clamp:THREE.MathUtils.clamp,canBeHit:()=>true});
 vm.runInContext(base.slice(base.indexOf('function kdKorVisual'),base.indexOf('function updStone')),c);
 for(const lvl of [5,10,15,20,25]){
  const obj=new THREE.Group(),u=obj.userData,e={x:16,z:19,obj,hp:100,maxhp:100,sT:6},cfg={lvl,color:'#ff963d'};
  obj.position.set(e.x,H(e.x,e.z),e.z);u.rune=new THREE.Mesh();u.mat={};
  const tick=d=>c.kdKorVisual(e,cfg,.1,d);
  tick(70);assert.equal(u.korMist,undefined);tick(10);
  assert.equal(u.korMist.count,8+lvl/5);assert.equal(u.korWarning.visible,false);
  assert.equal(u.korMist.material.uniforms.tint.value.getHex(),0xff963d);assert.equal(u.korMist.geometry.type,'PlaneGeometry');assert.ok(u.korMist.instanceMatrix.array.every(Number.isFinite));const a=u.korWarning.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   assert.ok(Math.abs(a.getY(i)+obj.position.y-H(e.x+a.getX(i),e.z+a.getZ(i))-.13)<.001);
   assert.ok(Math.hypot(a.getX(i),a.getZ(i))<=8.001);
  }
  const clock=u.korClock;e.hp=12;e.sT=.5;tick(9);
  assert.ok(u.korClock-clock>clock);assert.ok(u.korWarning.visible);
  tick(13);assert.ok(!u.korWarning.visible);tick(80);assert.ok(!u.korMist.visible);
  e.sT=6;e.hp=100;tick(5);assert.equal(obj.children.length,2);assert.ok(!u.korWarning.visible);
 }
});
