import './denge-ortak.cjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
const read=name=>readFileSync(new URL('../src/game_'+name+'.js',import.meta.url),'utf8');
const part=(s,start,end)=>{const i=s.indexOf(start),j=s.indexOf(end,i);assert.ok(i>=0&&j>i,start);return s.slice(i,j)};
test('Muhtar sınırda tekrar tekrar dönmez ve uzaklaşınca dinlenir',()=>{
 const turn=new Function(part(read('yelkor_life'),'function kdTolunGaze','function kdVillageMotion')+';return kdTolunGaze')();
 const n={};let t=0;
 const tick=d=>{for(let i=0;i<60;i++)n.gaze=turn(n,d,Math.PI/3,1/60,t+=1/60);return n.gaze};
 const a=tick(5.99);assert.ok(a>.04&&a<.07);
 assert.ok(Math.abs(tick(6.01)-a)<.003);
 assert.ok(tick(7)<.012);assert.ok(tick(6.1)<.001);
});
test('Güneş huzmesi kapalıyken ara hedef ayrılmaz, ayar ve boyut geçişleri temizdir',()=>{
 const Q={fxq:1},kdFxP={rt:[]},size=new THREE.Vector2(1920,1080);
 const gfx=new Function('THREE','renderer','Q','kdFxP',part(read('gfx'),'function kdFxSize','function kdFxDraw')+';return {resize:kdFxSize,free:kdFxFree}')(THREE,{getDrawingBufferSize:v=>v.copy(size)},Q,kdFxP);
 gfx.resize();assert.equal(kdFxP.rt[1],null);const first=kdFxP.rt[0];gfx.resize();assert.equal(kdFxP.rt[0],first);
 let released=0;first.addEventListener('dispose',()=>released++);
 Q.fxq=2;gfx.resize();assert.equal(released,1);assert.equal(kdFxP.rt[1].width,480);
 size.set(1366,768);gfx.resize();assert.equal(kdFxP.rt[1].height,192);
 Q.fxq=1;gfx.resize();assert.equal(kdFxP.rt[1],null);gfx.free();assert.equal(kdFxP.rt.length,0);
});
for(const mode of ['duel','pvp'])test(mode+' · reddedilen ve yinelenen vuruş temas üretmez',()=>{
 const net=read(mode),combat=read('combat'),pvp=mode==='pvp',id='rival',p={id},events=[],packets=[];
 const e={kdPvp:pvp?id:null,kdDuel:true,x:1,z:0,obj:{},kdCfg:{}},ATK={on:true,start:1},state={ok:false};
 const env={e,p,ATK,me:{},now:1,dead:false,kdReplay:false,hurtEnt(){},kdAttackable:()=>true,KD_DUZ_GUC:1,kdDn:()=>({sinif:{}}),kdSinifAd:()=>'hancer',kdR:n=>n,WPN_ARCH:{},P:{cls:'nin',x:0,z:0},H:()=>1,sizeOf:()=>1,isRanged:()=>false,
  kdPvp:{ent:new Map([[id,e]]),vur:new Map(),ilk:new Map(),n:0},kdPvpAlan:()=>state.ok,kdFast:new Map([[id,{netId:id}]]),kdPvpTaze:()=>false,KD_PVP:{},kdPvpP:()=>({mod:'free'}),kdIdOf:p=>p.id,
  kdDuel:{get on(){return state.ok},ent:e,seq:0},kdPvpO:()=>null,kdDuelNet:()=>id,kdR:x=>x,kdNet:{on:{},send:(_,packet)=>packets.push(packet)},S:{atk:10,crit:0,pierce:0},kdZar:()=>1,kdNum:()=>true,gY:()=>0,clamp:THREE.MathUtils.clamp,target:null,fmt:String,
  kdMarkContact:()=>events.push('pause'),kdStrikeSparks:()=>events.push('cut'),pop:()=>events.push('damage'),kdImpactKick:()=>events.push('kick'),sparkFx:()=>events.push('spark'),sfx:{hit:()=>events.push('sound')}};
 const code=part(net,'{const old=hurtEnt;hurtEnt=',pvp?'function kdPvpKabul':'const kdFoe=')+
  part(combat,'function kdWaitImpact','// Karakterin ayakları fiziksel')+
  part(net,pvp?'kdNet.on.pr=':'kdNet.on.dr=',pvp?'kdNet.on.ps=':'kdNet.on.ds=');
 const api=new Function(...Object.keys(env),code+';return {hit:()=>landImpact(e,false,true),reply:m=>kdNet.on.'+(pvp?'pr':'dr')+'(m,p)}')(...Object.values(env));
 api.hit();assert.equal(packets.length,0);assert.deepEqual(events,[]);
 state.ok=true;api.hit();assert.equal(packets.length,1);assert.deepEqual(events,[]);
 const ack={n:packets[0].n,d:10,h:90,m:100,c:0};
 api.reply({...ack,n:99});assert.deepEqual(events,[]);
 api.reply(ack);api.reply(ack);assert.deepEqual(events,['kick','sound','spark','pause','cut','damage']);
 api.hit();ATK.start++;api.reply({...ack,n:packets[1].n});assert.equal(events.filter(x=>x==='pause').length,1);
});
test('Ninja kıvılcımı dört kesişte etkin eli takip eder, ıskada tetiklenmez',()=>{
 const seen=[],target={},ATK={t:target,heavy:false,clip:'kd_nin_d_atk1',step:0};
 const src=part(read('combat'),'function atkLand()', '// A short spray');
 const land=new Function('ATK','P','ents','kdReachable','landImpact',src+';return atkLand')(ATK,{cls:'nin'},[],t=>!!t,(t,h,m,o)=>seen.push(o.step));
 for(let i=0;i<4;i++){ATK.clip='kd_nin_d_atk'+(i+1);ATK.adim=i;ATK.heavy=i===3;ATK.step=ATK.heavy?3:i%3;land()}
 ATK.t=null;land();assert.deepEqual(seen,[0,1,0,1]);
});

test('Yelkor yüz ifadesi HD malzemenin yazdığı değişkeni salt okunur yapmaz',()=>{
 const src=part(read('npc_identity'),'function kdNpcAuthenticAppearance','function npcAppearance');
 const appearance=new Function('KD_NPC_MODELS','KD_NPC_READY','makeChar','reg','KCH_S','hash',src+';return kdNpcAuthenticAppearance')(
  {muhtar:'a',tuccar:'b',depocu:'c'},new Map(['a','b','c'].map(k=>[k,{}])),
  (_,h,make)=>make({clone:()=>({map:{}})}),m=>m,1,()=>0);
 const hd=read('hd');
 for(const id of ['muhtar','tuccar','depocu']){
  const shader={uniforms:{},...THREE.ShaderLib.standard};
  appearance({id},{h:2}).onBeforeCompile(shader);
  const mask=shader.fragmentShader.match(/varying float (\w+);/)[1];
  assert.ok(shader.vertexShader.includes('varying float '+mask+';'));
  assert.doesNotMatch(hd,new RegExp('\\\\b'+mask+'\\\\b'));
 }
});
