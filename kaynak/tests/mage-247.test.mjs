import './denge-ortak.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as THREE from 'three';
const part=(file,start,end)=>{
 const s=readFileSync(new URL('../src/game_'+file+'.js',import.meta.url),'utf8');
 const a=s.indexOf(start),b=s.indexOf(end,a);
 assert.ok(a>=0&&b>a,file);
 return s.slice(a,b)+'\n';
};
function setup(){
 const hits=[],kicks=[],c=vm.createContext({THREE,P:{cls:'mag'},hits,kicks,me:{},dead:false,kdReplay:false,now:0,face:0,S:{},ATK:{},performance,SKHIT:false,KD_SKILL_DMG:1,kdBeceriKat:()=>1,
 kdHitFx:(...args)=>hits.push(args),kdImpactKick:x=>kicks.push(x),kdGovdeY:()=>1,gY:()=>0,sizeOf:()=>1,sfx:{hit(){}},sparkFx(){},
 throttle(k,d){if(c.next>c.now)return false;c.next=c.now+d;return true},
 hurtEnt(e,m,k){if(e.kdDuel||e.kdPvp)c.kdWaitImpact(e,7,k);else e.hp-=m}});
 vm.runInContext(part('skill_vfx','const KD_SKILL_RANK_ART','const KD_UNRANKED_ART')+
 part('skill_vfx','const KD_CASTER_TONE','const KD_SIGIL')+
 part('karabuyu','const KD_KARA_RENK','const kdPix')+
 part('hit_fx','const KD_MAGE_MARK','const KD_HIT_FX')+
 part('karabuyu','function kdMageContact','function kdKaraAt(')+
 part('combat','function kdWaitImpact','function kdContactVisual')+
 part('spec','function skHit(','// Öfke yalnızca')+'globalThis.palette=kdKaraRenk;',c);
 return c;
}
test('Both mage sets, projectiles and persistent buffs share the Three Way rank art',()=>{
 const c=setup();
 for(const lv of [1,15,16,24,25,33,34]){
  const a=c.kdSkillRank(lv);
  for(const tur of ['kor','tas','ates','vur','hay'])assert.deepEqual([...c.palette(tur,lv)],[a.base,a.hi,a.core]);
  for(const id of ['karakure','buzmizrak','golgepence','alevdarbe','runhalka','ateshayalet','ruhpatl','golgezincir','bosluk','weapon_aura']){
   const p=c.kdCasterTone({id,lv});assert.deepEqual([p.base.getHex(),p.hi.getHex(),p.core.getHex()],[a.base,a.hi,a.core]);
  }
 }
});
test('Mage hit effects require damage, clustered hits and passive shots avoid repeated shake',()=>{
 const c=setup(),e={hp:30},s={t:'cevre',id:'alevdarbe',lv:34};
 c.skHit.call(s,e,0);assert.equal(c.hits.length,0);
 for(let i=0;i<5;i++)c.skHit.call(s,e,2);
 assert.equal(e.hp,20);assert.equal(c.hits.length,5);assert.deepEqual(c.kicks,['rankPerfect']);
 c.now=1;c.skHit.call({id:'ateshayalet_mermi',t:'ates',lv:16},e,2);
 assert.equal(c.kicks.length,1);assert.equal(c.hits.length,6);
});
test('Duel and PvP marks wait for acknowledgement, ignore duplicates and preserve the cast rank',()=>{
 for(const key of ['kdDuel','kdPvp']){
  const c=setup(),e={hp:30,[key]:true},s={id:'golgepence',t:'karavur',lv:25};
  c.skHit.call(s,e,2);s.lv=1;
  assert.equal(c.hits.length,0);assert.equal(e.kdPendingMage,undefined);
  assert.equal(c.kdConfirmImpact(e,{n:7,d:2}),true);
  assert.equal(c.kdConfirmImpact(e,{n:7,d:2}),false);
  assert.deepEqual(c.kicks,['rankGrand']);assert.equal(c.hits.length,1);
 }
});
test('Staff marks follow the strongest active rank and skip secondary hits',()=>{
 const c=setup();
 Object.assign(c,{mount:null,H:()=>0,flash(){},lightBurst(){}});
 vm.runInContext(part('combat','function kdContactVisual','function landImpact'),c);
 c.P.fx={atesHayalet:{t:10,lv:16},runHalka:{t:5,lv:25},weaponAura:{t:0,lv:34}};
 c.kdContactVisual({},true,false,{},false);
 c.P.fx.runHalka.t=0;
 c.kdContactVisual({},false,false,{},false);
 c.kdContactVisual({},true,false,{secondary:true},false);
 assert.deepEqual(c.hits.map(x=>x.slice(0,2)),[['mageStaff',25],['mageStaff',16]]);
});
