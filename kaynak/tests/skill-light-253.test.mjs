import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const src=readFileSync(new URL('../src/game_bs_fx.js',import.meta.url),'utf8');
const part=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const ruh=readFileSync(new URL('../src/game_bs_ruh.js',import.meta.url),'utf8');
const make=new Function('THREE','KD_FX_VS','KD_KARE_GEO','KD_BS_SERIT_GEO','KD_BS_SERIT_VS','KD_DEV_GURULTU',
 ruh+readFileSync(new URL('../src/game_bs_dehset.js',import.meta.url),'utf8')+part('const KD_BS_NOKTA_GEO=', 'const kdBsBedenler=')+part('function kdBsSpirit(', 'const KD_BS_HAZ=')+
 'return {create:kdBsIsikKur,orbit:kdBsOrbit,show:kdBsSpirit}')(
 THREE,'',new THREE.PlaneGeometry(),new THREE.PlaneGeometry(),'','');
test('One skull at waist height follows a moving wearer through a full orbit',()=>{
 const s=make.create({}),cam=new THREE.Camera(),q={base:1,hi:2,core:3,power:1,index:2};
 const geo=s.guard.geometry,material=s.guard.material;
 assert.equal(s.ward.geometry.type,"SphereGeometry");assert.equal(s.ward.material.side,THREE.DoubleSide);
 for(const fps of [30,60,120]){
  for(let i=0;i<=4*fps;i++){
   const t=i/fps,o=new THREE.Vector3(t,t*.1,-t);
   make.orbit(s,o,q,1,t,cam);
   assert.ok(Math.abs(Math.hypot(s.guard.position.x-s.ward.position.x,s.guard.position.z-s.ward.position.z)-s.ward.scale.x)<1e-6);
   assert.ok(Math.abs(s.guard.position.y-o.y-1.02)<=.0701);
   if(i===fps)assert.ok(s.guard.position.x>o.x+.8);
   if(i===4*fps)assert.ok(s.guard.position.z>o.z+.8);
   assert.equal(s.guard.material,material);assert.equal(s.guard.geometry,geo)
  }
 }
});
test('Independent actor and buff colours, shared geometry, initially hidden',()=>{
 const a=make.create({}),b=make.create({}),cam=new THREE.Camera();
 for(const k of ['ward','guard','grip','fear','arc']){
  assert.equal(a[k].visible,false);assert.equal(a[k].geometry,b[k].geometry);
  assert.notEqual(a[k].material,b[k].material)
 }
 const q={base:1,hi:2,core:3,power:1,index:1};
 make.show(a.fear,q,1,1,cam);make.orbit(a,new THREE.Vector3(),{...q,index:3},1,0,cam);
 assert.equal(a.fear.material.uniforms.uKat.value,1);assert.equal(a.guard.material.uniforms.uKat.value,3);
 assert.equal(b.guard.visible,false)
});
