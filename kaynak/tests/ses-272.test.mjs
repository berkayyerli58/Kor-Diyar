import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const src=read('../src/game_audio.js'),ses=read('../src/game_ses.js');
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
test('only successful pickups count and 150 ms batches use total amount',()=>{
 const played=[],queue=[],ctx={P:{},pickDrop:o=>!!o.ok,playSnd:k=>played.push(k),setTimeout:(f,t)=>{assert.equal(t,150);queue.push(f)}};
 vm.runInNewContext(part(src,'let kdAkceSepet','{const _g=gainExp'),ctx);
 const gold=(q,ok=true)=>ctx.pickDrop({d:{kind:'gold',q},ok});
 gold(10,false);assert.equal(queue.length,0);
 gold(95);gold(5);assert.equal(queue.length,1);queue.shift()();
 for(const q of [99,1000,10000,100000]){gold(q);queue.shift()()}
 assert.deepEqual(played,['akce1','akce0','akce2','akce3','akce4']);
 assert.doesNotMatch(part(read('../base_pre.js'),'function pickDrop(','function pickNear('),/playSnd|sfx.drop/);
});
test('material takes priority, critical and piercing share one accent, secondary targets stay quiet',()=>{
 const calls=[],ctx={P:{cls:'spi'},cfgOf:e=>e,playSnd:k=>calls.push(k)};
 vm.runInNewContext(part(src,'function kdImpactSurface','// Original')+part(src,'function kdTemasSes','// ok ve'),ctx);
 for(const name of ['ayı','iskelet','buz devi','kabuk','guard','wood'])ctx.kdTemasSes({name},'normal');
 ctx.kdTemasSes({kind:'stone'},'finisher',true,true);
 ctx.kdTemasSes({},'secondary');ctx.kdTemasSes({},'dot');
 assert.deepEqual(calls,['canvur','kemik','kirik','kabuk','metal','woodhit','stonehit','metal']);
});
test('damage scales by actual HP loss, lethal hit bypasses cooldown',()=>{
 const calls=[],ctx={P:{cls:'nin'},S:{hp:100},kdNidaAcik:()=>true,kdKadin:()=>true,kdNidaTon:{},throttle:()=>true,kdNida:(h,v)=>calls.push(v),playSnd:c=>calls.push(c)};
 vm.runInNewContext(part(ses,'function kdYaraSes','{const _o=optsHTML'),ctx);
 for(const n of [0,1,5,15,30])ctx.kdYaraSes(n,false);
 ctx.throttle=()=>false;ctx.kdYaraSes(25,false);ctx.kdYaraSes(25,true);
 assert.deepEqual(calls,[.095,.16,.23,.31,'olum_nin']);
});
test('all new Foley groups have three shipped variants',()=>{
 const root='../../oyun/assets/sfx/',idx=JSON.parse(read(root+'index.json'));
 for(const k of ['akce0','akce1','akce2','akce3','akce4','kemik','kabuk','kirik','canvur','yaytel']){
  assert.equal(new Set(idx[k]).size,3);
  for(const f of idx[k])assert.ok(fs.statSync(new URL(root+f,import.meta.url)).size>500);
 }
});
test('remote volume multiplies the correct group without changing the local mix',()=>{
 const ui=read('../src/game_arayuz.js'),ctx={VOL:{uzak:.5,ganimet:.3,karakter:.8,yara:.2,vurus:.7,binek:.6,yaratik:.4}};
 vm.runInNewContext(part(ui,'const kdSesTur=',"for(const ad of ['tickAmb'"),ctx);
 for(const [k,v] of Object.entries({akce2:.3,nida_war:.8,aci_e:.2,yaytel:.7,at_islik:.6,sv_ot:.4})){
  assert.equal(ctx.kdSesPay(k),v);assert.equal(ctx.kdSesPay(k,{}),v*.5)
 }
});
test('four classes have separate normal effort banks, using each original take once',async()=>{
 const ctx={SND:{list:{}},cachedFetch:async f=>({ok:true,arrayBuffer:async()=>f})};
 vm.runInNewContext(part(read('../base_pre.js'),'async function loadSnd','function playSnd('),ctx);
 for(const group of ['nida_e','nida_k'])await ctx.loadSnd(group,[0,1,2,3].map(i=>group+i));
 const banks=['war','mag','spi','nin'].map(k=>ctx.SND.list['nida_'+k]);
 assert.ok(banks.every(b=>b.length===2));assert.equal(new Set(banks.flat()).size,8);
});

test('retired voices stay out of combat and breath pools',()=>{
 const idx=JSON.parse(read('../../oyun/assets/sfx/index.json'));
 for(const f of ['nida_e_0','nida_k_0','effort_high_0','nida_kb_0','nida_kb_1','aci_k_1','aci_k_2']){
  assert.ok(!Object.values(idx).flat().includes(f+'.mp3'),f);
 }
 for(const k of ['nida_e','nida_k'])assert.equal(new Set(idx[k]).size,4);
});

test('dedicated banks stay in class through normal, heavy, skill, breath, pain and death',()=>{
 const index=JSON.parse(read('../../oyun/assets/sfx/index.json'));
 assert.ok(!Object.values(index).flat().includes('nida_k_2.mp3'));
 for(const cls of ['war','spi','nin','mag']){
  const events=[],ctx={P:{cls},dead:false,S:{hp:100},throttle:()=>true,playSnd:c=>events.push(c)};
  vm.runInNewContext(part(ses,'const kdKadin','{const onceki=atkLand')+part(ses,'function kdYaraSes','{const _o=optsHTML'),ctx);
  ctx.kdNida(false,.2,'duz');ctx.kdNida(true,.3,'duz');ctx.kdNida(true);ctx.kdNida(false,.1,'sessiz');ctx.kdYaraSes(25,false);ctx.kdYaraSes(25,true);
  assert.deepEqual(events,[['war','nin'].includes(cls)?'nida_'+cls+'_1':'nida_'+cls,'nida_'+cls+'_agir','nida_'+cls+'_agir','effort_'+cls,'aci_'+cls,'olum_'+cls]);
  for(const k of events.slice(1))for(const f of index[k]){
   if(cls==='nin')assert.ok(f.startsWith(k==='effort_nin'?'kd272v5_nin_nefes':'kd272v7_nin_'));
   if(cls==='war')assert.ok(f.startsWith(k==='effort_war'?'kd272v8_war_nefes':'kd272v9_war_'));
   if(cls==='mag'&&k.endsWith('_agir'))assert.ok(f.startsWith('kd272v8_'+cls+'_'));
   if(cls==='spi')assert.ok(f.startsWith('kd272_spi_'));
   assert.ok(fs.statSync(new URL('../../oyun/assets/sfx/'+f,import.meta.url)).size>1000)
  }
 }
});

test('Ninja attacks and mage finishers use new takes exclusively',()=>{
 const idx=JSON.parse(read('../../oyun/assets/sfx/index.json'));
 const clips=Object.values(idx).flat();
 assert.ok(!clips.some(f=>/^kd272v5_(nin_(?!nefes)|mag_guclu|mag_olum)/.test(f)));
 for(const f of idx.nida_k.slice(0,2))assert.match(f,/^kd272v7_nin_v/);
 assert.equal(new Set(clips.filter(f=>f.startsWith('kd272v6_'))).size,1);
});

test('Ninja combo uses four ordered vocal takes and no spoken slate from v6',async()=>{
 const index=JSON.parse(read('../../oyun/assets/sfx/index.json'));
 assert.ok(!Object.values(index).flat().some(f=>f.startsWith('kd272v6_nin_')));
 const calls=[],ctx={P:{cls:'nin'},dead:false,SND:{list:{}},cachedFetch:async f=>({ok:true,arrayBuffer:async()=>f}),playSnd:k=>calls.push(ctx.SND.list[k][0])};
 vm.runInNewContext(part(read('../base_pre.js'),'async function loadSnd','function playSnd(')+part(ses,'const kdKadin','{const onceki=atkLand'),ctx);
 for(const k of ['nida_k','nida_nin_3','nida_nin_agir'])await ctx.loadSnd(k,index[k]);
 for(let j=0;j<4;j++)ctx.kdNida(j===3,.2,'duz',j);
 assert.deepEqual(calls,['v1','v2','v3','guclu'].map(n=>'assets/sfx/kd272v7_nin_'+n+'.mp3'));
});

test('warrior has individual combo grunts and long mage yells are absent',()=>{
 const idx=JSON.parse(read('../../oyun/assets/sfx/index.json'));
 const files=Object.values(idx).flat();
 assert.ok(!files.some(f=>/^kd272v6_mag_guclu|^kd272_war_/.test(f)));
 assert.equal(new Set(idx.nida_mag_agir).size,2);
 const strikes=[...idx.nida_e.slice(0,2),...idx.nida_war_3,...idx.nida_war_agir];
 assert.equal(new Set(strikes).size,5);
 assert.ok(strikes.every(f=>f.startsWith('kd272v9_war_')&&fs.existsSync(new URL('../../oyun/assets/sfx/'+f,import.meta.url))));
 const events=[],ctx={P:{cls:'war'},dead:false,playSnd:c=>events.push(c)};
 vm.runInNewContext(part(ses,'const kdKadin','{const onceki=atkLand'),ctx);
 for(let i=0;i<4;i++)ctx.kdNida(i===3,.2,'duz',i);
 assert.deepEqual(events,['nida_war_1','nida_war_2','nida_war_3','nida_war_agir']);
});
