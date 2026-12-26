import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
const rig=read('game_ninja.js'),fx=read('game_ninja_sanat.js');
const poseTime=new Function(rig.slice(rig.indexOf('function kdNinSkillTime'),rig.indexOf('function kdNinClips'))+';return kdNinSkillTime')();
const moves=new Function('const KD_NIN_MOVES={};'+fx.slice(fx.indexOf('Object.assign(KD_NIN_MOVES'),fx.indexOf('/* ---- görünüş'))+';return KD_NIN_MOVES')();
test('Ninja · on yetenekte işaretler ve klip sonu sabit, toparlanma ileri akar',()=>{
 assert.equal(Object.keys(moves).length,10);
 for(const m of Object.values(moves)){
  for(const t of [0,m.hit,...m.hits||[],...m.ok?.flat()||[],m.d])assert.equal(poseTime(m,t),t);
  let last=0;
  for(let i=1;i<=120;i++){
   const t=m.d*i/120,v=poseTime(m,t);
   assert.ok(v>last&&v<=t+1e-8);last=v;
   if(m.devir)assert.equal(v,t);
  }
  if(!m.devir){const t=((m.hits?.at(-1)??m.hit)+m.d)/2;assert.ok(poseTime(m,t)<t)}
 }
 assert.equal(poseTime({d:.9,hit:.4},.7),.7);
});
