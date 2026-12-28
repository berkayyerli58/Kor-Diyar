import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read=name=>readFileSync(new URL('../src/game_'+name+'.js',import.meta.url),'utf8');
const ay=read('ay'),fx=read('skill_vfx');
function setup(){
 const calls=[],kicks=[],c=vm.createContext({calls,kicks,P:{fx:{}},now:1,kdReplay:false,kdAySakin:()=>false,
 kdAyFx:(...a)=>calls.push(a),kdImpactKick:k=>kicks.push(k),gY:()=>0,sizeOf:()=>1,kdAyStat:()=>1,kdAttackable:()=>true,
 skHit(e){if(!e.miss)e.hp--},throttle(k,s){if(c.until>c.now)return false;c.until=c.now+s;return true}});
 vm.runInContext(fx.slice(fx.indexOf('const KD_SKILL_RANK_ART'),fx.indexOf('const KD_UNRANKED_ART'))+
 'let kdZihinSonVurus;'+ay.slice(ay.indexOf('function kdAyVur('),ay.indexOf('function kdAyBellContact'))+
 ay.slice(ay.indexOf('function kdAyBellContact'),ay.indexOf('\n}',ay.indexOf('function kdAyBellContact'))+2),c);
 return c;
}
test('Dragon and healing attacks use shared rank feedback only once per hit cluster',()=>{
 for(const branch of ['darbe','pence'])for(const lv of [1,16,25,34]){
  const c=setup(),s={ay:branch,lv,mult:1},e={hp:10,x:1,z:2,miss:true};
  c.kdAyVur(s,e,1,0);assert.equal(c.calls.length,0);
  e.miss=false;for(let i=0;i<6;i++)c.kdAyVur(s,e,1,0);
  assert.equal(e.hp,4);assert.equal(c.calls.length,1);assert.deepEqual(c.calls[0].slice(0,2),['echo',lv]);
  assert.deepEqual(c.kicks,[c.kdSkillRank(lv).shake]);
  c.now+=.2;c.kdAyVur(s,e,1,0);assert.equal(c.calls.length,2);
  c.now++;c.kdReplay=true;c.kdAyVur(s,e,1,0);assert.equal(c.calls.length,2);
 }
});
test('Bell inherits active offensive buff colour, returns to pearl after expiry',()=>{
 const c=setup(),f=c.P.fx;
 f.aySaldiri={t:2,lv:25};f.ayYardim={t:1,lv:34};
 for(const lv of [34,25,1]){
  assert.equal(c.kdAyBellContact({x:1,z:2},1,true,false),c.kdSkillRank(lv).hi);
  assert.equal(c.calls.at(-1)[1],lv);
  if(lv===34)f.ayYardim.t=0;else f.aySaldiri.t=0;
 }
});
test('Healing spiral and ground wave inherit the rank instead of a fixed green accent',()=>{
 const src=read('ay_fx'),c=setup(),tones=[];
 Object.assign(c,{me:null,kdAyIz:()=>null,kdAyAyak(){},KD_AY_DALGA_FS:'',
 kdAySarmal:(...a)=>tones.push(a.at(-1).vurgu),kdAyYer:(...a)=>tones.push(a.at(-1).vurgu)});
 vm.runInContext('const draw={'+src.slice(src.indexOf(' sifa(C,'),src.indexOf(' cabuk(C,'))+'};',c);
 for(const lv of [1,16,25,34]){
  const art=c.kdSkillRank(lv);c.art=art;
  vm.runInContext('draw.sifa({i:art.index,r:[art.core,art.base,art.hi]},0,0,0,0,0,0,2)',c);
  assert.deepEqual(tones.splice(0),[art.base,art.base]);
 }
});
