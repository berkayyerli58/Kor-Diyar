import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const source=name=>readFileSync(new URL('../src/game_'+name+'.js',import.meta.url),'utf8');
const bs=source('bs_fx'),nin=source('ninja_sanat');
const section=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
test('Keskinlik uses the actual segment, a stable uniform and increasing arc width',()=>{
 const update=new Function('kdBsRenkYaz',section(bs,'function kdBsArc(','function kdBsIsikKur(')+';return kdBsArc')((u,q)=>{u.rank=q.index});
 const dir=new THREE.Vector3(),v=()=>({value:0}),uniforms={uYon:{value:dir},uL:v(),uG:v(),uW:v(),uKat:v()};
 const arc={position:new THREE.Vector3(),material:{uniforms}};
 let width=0;
 for(let i=0;i<4;i++){
  const base=new THREE.Vector3(i,2,1),tip=new THREE.Vector3(i+1,4,3);
  update({arc},[base,tip],{index:i,power:1},1);
  assert.equal(uniforms.uYon.value,dir);
  assert.equal(uniforms.rank,i);
  assert.ok(arc.position.clone().addScaledVector(dir,uniforms.uL.value).distanceTo(tip)<1e-6);
  assert.ok(uniforms.uW.value>width);width=uniforms.uW.value
 }
});
test('Dagger sweep expands without changing the horizontal arrow rain',()=>{
 const calls=[];
 const ring=new Function('THREE','GEO','kdNinArt','kdNinMalz','kdNinSerili','kdFxAdd','gY',
 'const KD_NIN_HALKA_FS="";'+section(nin,'function kdNinHalka(','const KD_NIN_ISIN_FS')+';return kdNinHalka')(
 THREE,{plane:new THREE.PlaneGeometry()},()=>({power:1,index:1}),(_a,_b,u)=>u,(_x,_z,r)=>new THREE.PlaneGeometry(2*r,2*r),
 (m,t)=>calls.push([m.geometry.parameters.width*m.scale.x,t,m.material.uPower.value]),()=>0);
 ring(16,0,0,0,0,2,1,1);ring(16,0,0,0,0,2,1);
 assert.deepEqual(calls[0],[4,1,1]);
 assert.ok(calls[1][0]>4&&calls[1][1]>1.45&&calls[1][2]>1)
});
