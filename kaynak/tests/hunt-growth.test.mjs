import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const b=read('base_pre.js'),s=read('src/game_yelkor_starter.js');
const defs=part(s,'const HUNT_BANDS=','const STARTER_MODELS=');
const kin=Function(defs+'return Object.entries(YELKOR_STARTERS).filter(([,c])=>c.crystal)')();
test('7 crystal breeds with torso attachments and shared combat stats for extra slots',()=>{
 const crest=Function('THREE','mergeGeometries',part(s,'const kdCrests=','{const old=charFor;')+'return kdWildCrest')(THREE,mergeGeometries);
 assert.equal(kin.length,7);
 for(const [id,c] of kin){
  const actor=new THREE.Group(),joint=new THREE.Bone();
  joint.name=c.model==='kd_saber'?'KDSaber_Chest':'KDAnimalBody';actor.add(joint);crest(actor,c);
  const mesh=actor.getObjectByName('Yelkor_Kristal');assert.equal(mesh.parent,joint);
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  assert.equal(c.exp,Math.round(Math.round(10+5*c.lvl+.55*c.lvl*c.lvl)*1.2));
  const {handle}=require('../../oyun/sohbet.js').makeRoom(()=>1500000),pose={x:90,z:180,face:0,cls:'war'};
  const {token}=handle({op:'join',name:'Ada',pose});
  for(const k of [8,9,10]){
   const key='hunt_'+c.band+'_0_'+k;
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
 assert.equal(hit(10,19),0);
 for(let i=0;i<5;i++)hit();
 assert.equal(hit(10,1,{},true),0);
});
test('ten canopy presets, clear camp cores, no trees in fields and wider paths',()=>{
 const sample=Function(part(b,'function hash(','/* YELKOR_TERRAIN */')+read('src/yelkor_terrain.js')+
 part(s,'const HUNT_CENTERS=','function buildHuntCamps')+part(b,'const rnd=','/* ---------------- Ağaçlar')+
 part(b,'const kinds=[[\'Oak Medium\'','for(const [preset,hgt]')+
 'const Q={treeMul:1},COL=[],M4=(...args)=>args,yelkorScenicReserved=()=>false;for(const k of kinds)groups.push([]);'+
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
