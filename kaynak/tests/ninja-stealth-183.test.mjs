import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const source=readFileSync(new URL('../src/game_ninja_sanat.js',import.meta.url),'utf8');
const body=source.slice(source.indexOf('function kdNinSaydam('),source.indexOf('{const o=kdDualDaggerPose;'));
function setup(remote=false){
 const a={obj:new THREE.Group()},P={fx:{gizli:{t:8}}};
 const tick=new Function('P','me','kdReplay','kdNinRuzgar',body+';return kdNinSuren')(P,a,remote,()=>{});
 const add=(opacity,transparent=false)=>{const m=new THREE.MeshStandardMaterial({opacity,transparent}),mesh=new THREE.Mesh(new THREE.BufferGeometry(),m);a.obj.add(mesh);return mesh};
 const skin=add(1);
 return {a,P,skin,add,step:()=>tick(a)};
}
test('late armor, same model replacement and removal preserve original opacity',()=>{
 const {a,P,skin,add,step}=setup();step();
 const first=add(.8,true);a.kdArmor={model:'x',skin:first};step();
 assert.equal(first.material.opacity,.8*.38);assert.equal(skin.material.opacity,.38);
 first.removeFromParent();const next=add(.9);a.kdArmor={model:'x',skin:next};step();
 assert.equal(first.material.opacity,.8);assert.equal(first.material.transparent,true);
 assert.ok(!a.kdGizMat.has(first.material));assert.equal(next.material.opacity,.9*.38);
 next.removeFromParent();a.kdArmor=null;step();assert.equal(next.material.opacity,.9);assert.equal(next.material.transparent,false);
 P.fx={};step();assert.equal(skin.material.opacity,1);assert.equal(a.kdGizMat,null);assert.equal(a.kdGizZirh,null);
});
test('remote armor remains at remote opacity and steady frames skip traversal',()=>{
 const {a,add,step}=setup(true);step();const mesh=add(1);a.kdArmor={skin:mesh};step();assert.equal(mesh.material.opacity,.16);
 a.obj.traverse=()=>assert.fail('unexpected traversal');for(let i=0;i<100;i++)step();
});
test('shadow buff takes over without compounding opacity; expiry restores armor',()=>{
 const {a,P,add,step}=setup();const mesh=add(.7);a.kdArmor={skin:mesh};step();
 P.fx={golge:{t:1}};step();assert.equal(mesh.material.opacity,.7*.25);
 P.fx={};step();assert.equal(mesh.material.opacity,.7);assert.equal(mesh.material.transparent,false);
});
