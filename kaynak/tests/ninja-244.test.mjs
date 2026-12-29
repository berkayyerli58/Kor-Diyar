import './denge-ortak.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const between=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const nin=read('src/game_ninja_sanat.js'),fx=read('src/game_skill_vfx.js');
test('Both Ninja paths share the four warrior profiles and the impact gate',()=>{
 const events=[];
 const api=new Function('kdImpactKick','kdNinIsin','kdNinBoy',
  between(fx,'const KD_SKILL_RANK_ART','const KD_UNRANKED_ART')+
  between(nin,'const KD_NIN_ART','const kdNinMalz')+
  'let now=2,kdReplay=false;'+between(nin,'let kdNinLastImpact','function kdNinSkill(')+
  'return {kdNinArt,kdSkillRank,kdNinImpact}')(k=>events.push(k),()=>{},()=>1);
 for(const lv of [1,15,16,24,25,33,34]){
  const a=api.kdNinArt(lv),b=api.kdSkillRank(lv);
  assert.deepEqual(a.edge,[b.base,b.hi,b.core]);assert.equal(a.power,b.power);
 }
 for(let i=0;i<8;i++)api.kdNinImpact({nin:'kasirga',lv:34},{});
 assert.deepEqual(events,['rankPerfect']);
});
test('Dagger four launches once, falls, then gets up. Resistant targets do not launch',()=>{
 const pre=read('base_pre.js'),duel=read('src/game_duel.js'),combat=read('src/game_combat.js');
 const api=new Function('THREE',between(pre,'class Anim{','function tintMat')+
  'const now=10,kdTogether=()=>false,later=()=>{},P={x:0,z:0,cls:"nin"},ATK={},mount=null,face=0,kdAttackable=e=>!e.dead,d2=()=>1,kdContactVisual=()=>{},hurtEnt=()=>{},WPN_ARCH={war:{}},KD_DUZ_GUC=1,kdDuzBirim=()=>1,kdBinekKat=()=>1;'+
  between(duel,'function kdDownLift','function kdDust(')+
  "const KD_HYD={},KD_HYD_TIP=new Map(),ayHk=()=>false;"+read("src/ayaz_mob.js").split("\n").find(l=>l.startsWith("{const _k=kdKnockDown;"))+
  between(combat,'const KD_FINISHER_RECOIL','function kdWaitImpact')+
  between(combat,'function landImpact','function kdBodyRadius')+
  'return {Anim,ATK,kdDownLift,kdKnockDown,landImpact}')(THREE);
 const make=()=>{
  const mixer=new THREE.AnimationMixer(new THREE.Group()),death=mixer.clipAction(new THREE.AnimationClip('death',1,[]));
  return {kind:'mob',obj:{},an:new api.Anim({mixer,acts:{death}}),x:0,z:1};
 };
 for(const fps of [30,60,120]){
  const e=make();
  for(let i=1;i<=4;i++){
   api.ATK.clip='kd_nin_d_atk'+i;api.landImpact(e,i===4,true);
   assert.equal(!!e.an.kdDown,i===4);
  }
  assert.ok(e.kz>4&&e.an.kdDown.launch);
  assert.equal(api.kdKnockDown(e,0,true),false);
  let max=0;
  for(let i=0;i<fps*1.5;i++){e.an.update(1/fps);max=Math.max(max,api.kdDownLift(e.an))}
  assert.ok(max>.23&&max<=.24);assert.equal(api.kdDownLift(e.an),0);assert.equal(e.an.kdDown,null);
 }
 for(const flag of [{elite:true},{chief:true},{dead:true},{kind:'stone'},{kind:'boss'},{kdUpAt:11}]){
  assert.equal(api.kdKnockDown({...make(),...flag},0,true),false);
 }
});
test('Ninja impact uses the same core, light and intensity for each rank',()=>{
 const lights=[],meshes=[];
 const api=new Function('THREE','GEO','kdDevMalz','kdFxAdd','lightBurst',
  between(fx,'const KD_SKILL_RANK_ART','const KD_UNRANKED_ART')+
  'const KD_FX_VS="",KD_NIN_ISIN_FS="";'+between(nin,'const KD_NIN_ART','const KD_NIN_HALKA_FS')+
  between(nin,'function kdNinIsin','const KD_NIN_BUHAR_FS')+
  'return {kdNinIsin,kdSkillRank}')(THREE,{plane:new THREE.PlaneGeometry()},(p,vs,fs,u)=>({p,u}),(m,d)=>meshes.push({m,d}),(...args)=>lights.push(args));
 for(const lv of [1,16,25,34]){
  api.kdNinIsin(lv,1,2,3,1,.4);
  const a=api.kdSkillRank(lv),{m,d}=meshes.at(-1);
  assert.equal(m.material.p.base.getHex(),a.base);
  assert.equal(m.material.u.uCore.value.getHex(),a.core);
  assert.equal(m.material.u.uPower.value,a.power);
  assert.equal(d,.5*a.life);
  assert.deepEqual(lights.at(-1).slice(3,5),[a.hi,12*a.power]);
 }
});
