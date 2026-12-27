import test from 'node:test';
import assert from 'node:assert/strict';
import {kur,olc,read,THREE} from './cift-lab.mjs';
const source=read('../src/game_cls.js').toString();
const code=source.slice(source.indexOf('function kdPreviewShowcase'),source.indexOf('let previewSpell=null'));
const scene=new THREE.Scene();
const api=new Function('THREE','previewScene','previewPlinth','prevFX','qk','previewLights','kdRigBone',code+';return {tick:kdCeremonyTick,select:kdPreviewShowcase}')(THREE,scene,{userData:{}},null,'high',[{},{},{intensity:1}],o=>o);
test('Selection effects follow menu clips only, reuse buffers and clear on idle',()=>{
 const actor={obj:new THREE.Object3D(),an:{cur:{time:0,getClip:()=>clip},c:{acts:{kd_ce_salute:{}}}}};
 const clip={duration:2.8,userData:{kdShowcase:true}};
 for(const cls of ['war','nin','mag','spi']){
  actor.kdCe=cls==='war';
  if(actor.kdCe)assert.equal(api.select(actor,cls),'kd_ce_salute');
  for(let i=1;i<=60;i++){
   actor.an.cur.time=i/60*clip.duration;api.tick(actor,cls);
   const mesh=scene.children[0];
   if(!mesh?.visible)continue;
   const g=mesh.geometry;
   assert.equal(g.attributes.color.itemSize,4);
   assert.equal(mesh.material.blending,THREE.NormalBlending);
   assert.ok(g.drawRange.count<=g.attributes.position.count);
   for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
  }
  assert.equal(scene.children[0].visible,false);
  assert.equal(scene.children.length,1);
 }
 clip.userData.kdShowcase=false;actor.an.cur.time=1.2;
 assert.equal(api.tick(actor,'war'),0);
 assert.equal(scene.children[0].visible,false);
});
test('Two-handed selection keeps the grip and weapon above the ground',async()=>{
 const rig=await kur(),o=olc(rig,'kd_ce_salute',84);
 assert.ok(o.hata<1&&o.bilek<45&&o.ucMin>0&&o.ar[1]-o.ar[0]<.01);
});
