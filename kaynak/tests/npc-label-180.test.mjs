import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../base_pre.js',import.meta.url),'utf8');
const body=src.slice(src.indexOf('const KD_NPC_LABEL_MEASURE='),src.indexOf('function talkNear()'));
assert.ok(body.includes('function tickNpcs(dt)'));
const ctx=vm.createContext({});
vm.runInContext(body+'\nthis.layout=kdNpcLabelLayout;this.tick=tickNpcs;',ctx);
const c=(id,x,y,d,w=100,h=28)=>({id,x,y,d,w,h});
const ids=a=>Array.from(ctx.layout(a,800,600),c=>c.id);
test('closer NPC wins; distant non-overlapping label stays visible',()=>{
 assert.deepEqual(ids([c('far',320,320,12),c('near',300,320,3),c('other',480,320,25)]),['near','other']);
});
test('gap prevents near-touching label borders; separated labels return',()=>{
 assert.deepEqual(ids([c('a',200,200,1),c('b',302,200,2)]),['a']);
 assert.deepEqual(ids([c('a',200,200,1),c('b',306,200,2)]),['a','b']);
 assert.deepEqual(ids([c('a',200,200,1),c('b',200,235,2)]),['a','b']);
});
test('stable equal-distance ordering and viewport rejection',()=>{
 assert.deepEqual(ids([c('b',300,300,5),c('a',300,300,5),c('off',-200,40,1),c('behind',NaN,40,1)]),['a']);
});
test('larger label uses its measured width; no overlap after resize',()=>{
 assert.deepEqual(ids([c('long',200,200,1,240),c('short',350,200,2,100)]),['long']);
});
test('tick hides overlapping NPC label, restores after separation and caches measurements',()=>{
 let reads=0,updates=0;
 const npc=(id,x,z)=>({id,x,z,an:{update(){updates++}},el:{style:{},textContent:id,get offsetWidth(){reads++;return 100},get offsetHeight(){reads++;return 28}}});
 const a=npc('a',0,0),b=npc('b',1,0);
 Object.assign(ctx,{NPCS:[a,b],P:{x:0,z:0},camera:{position:{x:0,z:0}},innerWidth:800,innerHeight:600,document:{body:{className:''},fonts:{status:'loaded'}},gY:()=>0,tv:{set(x,y,z){this.x=x/40;this.y=0;this.z=z/40;return this},project(){return this}}});
 ctx.tick(.016);assert.equal(a.el.style.display,'');assert.equal(b.el.style.display,'none');assert.equal(reads,4);
 ctx.tick(.016);assert.equal(reads,4);
 b.x=18;ctx.tick(.016);assert.equal(b.el.style.display,'');assert.equal(reads,4);
 ctx.innerWidth=900;ctx.tick(.016);assert.equal(reads,8);
 assert.equal(updates,8);
 b.z=100;ctx.tick(.016);assert.equal(b.el.style.display,'none');
});
