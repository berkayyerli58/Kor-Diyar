import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/game_vurus.js',import.meta.url),'utf8');
const {KD_VR,kdVrOku,kdVrFaz}=new Function(src.slice(src.indexOf('const KD_VR='),src.indexOf('// Eski silah katmanları'))+';return {KD_VR,kdVrOku,kdVrFaz}')();
for(const cls of ['war','mag','spi'])test(cls+' · dört vuruşun temas pozu, zincir uçları ve hız sınırları',()=>{
 const moves=KD_VR[cls].v;
 assert.equal(moves.length,4);
 for(const m of moves){
  const ref={...m,akici:false};
  assert.equal(m.akici,true);
  for(const u of [0,m.hit,1])assert.deepEqual(kdVrOku(m,u),kdVrOku(ref,u));
  let last=0;
  for(let i=1;i<=1000;i++){
   const phase=kdVrFaz(i/1000,m.hit),speed=(phase-last)*1000;
   assert.ok(speed>=.86&&speed<=1.14);last=phase
  }
  const dx=.0001;
  assert.ok((kdVrFaz(m.hit+dx,m.hit)-kdVrFaz(m.hit-dx,m.hit))/(2*dx)>1.139)
 }
});
