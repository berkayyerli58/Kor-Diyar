import './denge-ortak.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const b=read('base_pre.js'),s=read('src/game_yelkor_starter.js');
const defs=part(s,'const HUNT_BANDS=','const STARTER_MODELS=');
const wildlife=Function(defs+'return YELKOR_STARTERS')();
const kin=Object.entries(wildlife).filter(([id])=>['cig_tilkisi','kehribar_dis','tas_yele','gece_pencesi','orman_koru','lav_boynuz','ayaz_dis'].includes(id));
const meshy=(await import('node:fs')).readFileSync(new URL('../src/game_meshy_animals.js',import.meta.url),'utf8');
test('only woodland species in every hunting band, rare coats and shared stats',()=>{
 const allowed=[...Object.values(wildlife).map(c=>c.model).filter(m=>meshy.includes(m.slice(3)+":{profile:'beast'")),'kd_rabbit','kd_fox','kd_pig','mnt_deer','kd_forest_bear','kd_forest_ox','kd_forest_tiger','kd_forest_bison'];
 assert.equal(Object.keys(wildlife).length,33);
 assert.ok(Object.values(wildlife).every(c=>allowed.includes(c.model)&&!c.crystal));
 assert.ok(s.includes('if(c.coat)kdLuminousRidge(ch.obj,c)'));
 assert.equal(kin.length,7);
 for(const [id,c] of kin){
  assert.equal(c.exp,Math.round(Math.round(10+5*c.lvl+.55*c.lvl*c.lvl)*1.2));
  const {handle}=require('../../oyun/sohbet.js').makeRoom(()=>1500000),pose={x:90,z:180,face:0,cls:'war'};
  const {token}=handle({op:'join',name:'Ada',pose});
  for(const k of [7,15]){
   const key='hunt_'+c.band+'_'+[2,0,1,0,1,2,4][c.band]+'_'+k;
   const hit={key,x:90,z:180,damage:1};
   const w=handle({op:'poll',token,pose,hits:[hit]}).world;
   assert.equal(w.state.find(f=>f.key===key).hp,c.hp-1,id);
  }
 }
});
test('XP chain requires in-range kills, caps at 15%, expires and resets on character switch',()=>{
 const hit=Function('log','let P={lvl:10},now=0,me={};'+part(b,'let kdStreak=null','function kill(e)')+'return (lvl=10,dt=1,opt={},swap=false)=>{now+=dt;if(swap)me={};return kdHuntBonus({starter:true,huntSlot:{},...opt},{lvl})}')(()=>{});
 for(let n=1;n<=21;n++){
  assert.equal(hit(1,0),0);assert.equal(hit(10,0,{guard:true}),0);
  assert.equal(hit(),Math.min(15,Math.floor(n/5)*5));
 }
 assert.equal(hit(10,21),0);
 for(let i=0;i<5;i++)hit();
 assert.equal(hit(10,1,{},true),0);
});
test('ten canopy presets, clear camp cores, no trees in fields and wider paths',()=>{
 const sample=Function(part(b,'function hash(','/* YELKOR_TERRAIN */')+read('src/yelkor_terrain.js')+
 part(s,'const HUNT_CENTERS=','function buildHuntCamps')+part(b,'const rnd=','/* ---------------- Ağaçlar')+
 part(b,'const kinds=[[\'Oak Medium\'','for(const [preset,hgt]')+
 'const Q={treeMul:1},COL=[],M4=(...args)=>args,yelkorScenicReserved=()=>false,kdKeep=()=>false;for(const k of kinds)groups.push([]);'+
 part(b,'const mixTree=','// savaş alanında kuru').replaceAll('.add(M4(','.push(M4(')+
 'return {groups,kinds,placed,clear:COL.every(({x,z})=>!yelkorFieldAt(x,z)&&yelkorRoadClearance(x,z,8)&&HUNT_CENTERS.flat().every(([a,b])=>Math.hypot(a-x,b-z)>=14)),old:1320+YELKOR_GROVES.reduce((v,g)=>v+g.n,0)}')();
 console.log('trees',sample.placed,'old target',sample.old);
 assert.equal(sample.kinds.length,10);assert.ok(sample.groups.every(g=>g.length>0));assert.ok(sample.clear);
 assert.ok(sample.placed<sample.old*.73&&sample.placed>sample.old*.55);
});
test('G guide picks closest living stone at the nearest level, handles empty field',()=>{
 const guide=read('src/game_yelkor.js'),nodes={},$=k=>nodes[k]??={hidden:false};
 const ents=[{lvl:10,d:3,dead:true,korKey:'kor2'},{lvl:5,d:10,korKey:'kor1'},{lvl:10,d:500,korKey:'kor2a'},{lvl:10,d:300,korKey:'kor2b'}];
 const mark=Function('$','ents',defs+`
 const sysKind='guide',esc=String,YELKOR_FIELDS=[],DGS={on:false},P={lvl:9},cfgOf=e=>e,d2=e=>e.d,navRegion=()=>'yelkor',atlasPoint=k=>({id:k}),log=()=>{};
 let atlasWay=null,atlasSelected=null;
 function render(){`+part(guide,"  if(sysKind==='guide'",'  render();')+`}
 render();$('#kdNearestKor').onclick();return atlasWay?.id;`);
 assert.equal(mark($,ents),'kor2b');assert.ok($('#wSys').hidden);
 $('#wSys').hidden=false;assert.equal(mark($,[]),undefined);
});
const behaviour=part(s,'function kdForestStep','{const old=updMob;updMob=function(e,dt){\n if(!e.starter)');
function forest(ents,options={}){
 const {target=null,clear=true,safe=false}=options;
 return Function('target','clear','safe','ents',`
 const R=()=>.5,now=50,P={x:0,z:0},dead=false,inSafe=()=>safe,starterSafe=()=>clear,moveOk=()=>clear,starterMove=()=>false,cfgOf=o=>o,d2=o=>Math.hypot(o.x,o.z);
 `+behaviour+';return {step:kdForestStep,defend:kdSlotKalk}')(target,clear,safe,ents);
}
const actor=(i,x,model='kd_pig',camp=4)=>({model,state:'idle',x,z:0,an:{lock:0,once(){}},huntSlot:{id:'hunt_4_'+camp+'_'+i,band:4}});
test('deer and rabbits retreat briefly, keep blocked paths and quest targets playable',()=>{
 for(const model of ['mnt_deer','kd_rabbit']){
  const e=actor(1,2,model);
  assert.equal(forest([e],{clear:false}).step(e,e,2,.1),false);
  e.fleeAfter=0;
  assert.equal(forest([e],{target:e}).step(e,e,2,.1),false);
  const {step}=forest([e]);assert.equal(step(e,e,2,.1),true);assert.ok(e.wp[0]>2);
  step(e,e,2,2);assert.equal(e.state,'idle');assert.equal(step(e,e,2,.1),false);
 }
});
test('birine vurunca kendi dörtlü slotunun tamamı saldırır; yandaki slot, komşu kamp ve köy içi karışmaz',()=>{
 for(const model of ['kd_pig','kd_rabbit','mnt_deer']){
  const slot=[0,1,2,3].map(i=>actor(i,2+i,model)),yan=actor(4,6,model),kamp=actor(1,3,model,5),olu={...actor(2,3,model),dead:true};
  const hepsi=[...slot,yan,kamp,olu];slot[0].state='chase';slot[2].state='flee';
  forest(hepsi,{safe:true}).defend(slot[0]);assert.equal(slot[1].state,'idle');
  forest(hepsi).defend(slot[0]);assert.ok(slot.every(o=>o.state==='chase'),model);assert.equal(yan.state,'idle');assert.equal(kamp.state,'idle');assert.equal(olu.state,'idle');
 }
 assert.match(s,/if\(!was&&idle&&e\.starter\)kdSlotKalk\(e\)/,'ilk vuruşta ölse bile slot gelir');
 const h=fs.readFileSync(new URL('../src/game_haydut.js',import.meta.url),'utf8');assert.match(h,/if\(!oldu&&o==='idle'\)kdHydGrup\(e\)/);assert.match(h,/Y\.slice\(0,7\)/);
});
test('existing first hunt accepts both rabbits and retains saved progress',()=>{
 const q={id:'ys1',t:'vadi_manda',also:['vadi_geyik'],n:4,ev:'kill'};
 const P={q:{act:{ys1:1}}};
 const hit=Function('P','qDef','const renderQT=()=>{},refreshWins=()=>{};'+part(b,'function kdQuestMatch','function qAccept')+';return qEvent')(P,()=>q);
 for(const id of ['vadi_manda','vadi_geyik','vadi_tilki'])hit('kill',id);
 assert.equal(P.q.act.ys1,3);assert.match(s,/t:'vadi_manda',also:\['vadi_geyik'\]/);
});
