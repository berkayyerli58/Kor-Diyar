import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
const source=fs.readFileSync(new URL('../src/game_fan.js',import.meta.url),'utf8');
const [start,tick]=new Function('THREE','dead','mount',source.slice(source.indexOf('function kdBellPearlStart'),source.indexOf('function kdFanTipTick'))+';return [kdBellPearlStart,kdBellPearlTick]')(THREE,false,null);
function model(){
 const hand=new THREE.Group(),holder=new THREE.Group(),inner=new THREE.Group();
 hand.add(holder);holder.add(inner);holder.position.x=.1;holder.rotation.z=.4;
 return {an:{cur:{}},kdFan:{hand,holder,inner,raised:true}}
}
test('Kutsama • yalnız başlangıç çanı, düşükte bilek yok, halka büyür ve söner',()=>{
 const actor=model(),r=actor.kdFan;r.raised=false;start(actor,1);assert.ok(!r.pearl);
 r.raised=true;start(actor,0);assert.ok(!r.pearl);start(actor,.45);
 const p=r.pearl;assert.ok(!p.wrist.visible);tick(actor,.2);assert.ok(p.wave.scale.x>1);
 tick(actor,.53);assert.ok(!p.group.visible);start(actor,1);tick(actor,.15);
 assert.equal(r.inner.children.length,1);assert.ok(p.wrist.visible);
 assert.ok(p.wrist.getWorldPosition(new THREE.Vector3()).length()<1e-6);
 actor.an.cur={};tick(actor,.01);assert.ok(!p.group.visible);
 start(actor,1);r.holder.removeFromParent();tick(actor,.01);assert.ok(!p.group.visible)
});
