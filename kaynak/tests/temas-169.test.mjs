import './denge-ortak.cjs';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as THREE from 'three';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),temas=read('../src/game_temas.js'),pre=read('../base_pre.js');
const {olcu,agirlik}=new Function('basicAttack','tickAttackAdvance','kdWeaponRigAfterPose','kdWeaponRigRestore',temas+';return {olcu:kdTemasOlcu,agirlik:kdTemasAgirlik}')(()=>{},()=>{},()=>{},()=>{});
test('low targets lower the weapon, tall targets keep the authored swing, and the lunge closes only a real gap',()=>{
 for(const cls of ['war','spi','nin','dagger'])for(let i=0;i<(cls==='nin'?6:4);i++){
  const uzak=cls==='nin'||cls==='dagger'?1.3:2.1,alcak=olcu(cls,i,uzak,.28,.3,.2),uzun=olcu(cls,i,uzak,.4,1.9,.2),dip=olcu(cls,i,.9,.5,.3,.2);
  assert.ok(alcak.aci>.25&&alcak.aci<=.66,cls+i+' leans '+alcak.aci);assert.equal(uzun.aci,0,cls+i+' tall target');
  assert.ok(alcak.ek>=0&&alcak.ek<=.62);assert.equal(dip.ek,0,cls+i+' already in reach');
 }
 assert.deepEqual(olcu('mag',0,2,.3,.3,0),{aci:0,ek:0});assert.deepEqual(olcu('war',0,NaN,.3,.3,0),{aci:0,ek:0});
});
test('the lean peaks at the damage frame and is fully released before the strike ends',()=>{
 assert.ok(Math.abs(agirlik(.2,.2,.43)-1)<.02);assert.equal(agirlik(0,.2,.43),0);assert.ok(agirlik(.43,.2,.43)<1e-6);
 let son=0;for(let t=0;t<=.2;t+=.005){const w=agirlik(t,.2,.43);assert.ok(w>=son-1e-9);son=w}
});
test('effects are hidden until their first update and sparks follow elapsed time instead of frame count',()=>{
 const bas=pre.indexOf('const fx=[];'),son=pre.indexOf('const tele=[];'),G={b:new THREE.BoxGeometry(1,1,1)},scene=new THREE.Scene();
 const mk=()=>{const api=new Function('THREE','G','scene','fxMat','R','H',pre.slice(bas,son)+';return {fx,sparkFx}')(THREE,G,scene,()=>new THREE.MeshBasicMaterial(),(a,b)=>(a+b)/2+.1,()=>0);
  return {api,tik(dt){for(const f of api.fx){f.t+=dt;if(f.yeni){f.yeni=false;f.mesh.visible=true}f.upd(f,Math.min(1,f.t/f.life))}}}};
 const a=mk(),b=mk();a.api.sparkFx(0,1,0,0xffffff,3);b.api.sparkFx(0,1,0,0xffffff,3);
 assert.ok(a.api.fx.every(f=>!f.mesh.visible),'no unit cube flash');
 for(let i=0;i<12;i++)a.tik(1/120);for(let i=0;i<3;i++)b.tik(1/30);
 a.api.fx.forEach((f,i)=>{assert.ok(f.mesh.visible&&Math.max(...f.mesh.scale.toArray())<.25);assert.ok(f.mesh.position.distanceTo(b.api.fx[i].mesh.position)<1e-6,'same path at 120 and 30 FPS')});
});
