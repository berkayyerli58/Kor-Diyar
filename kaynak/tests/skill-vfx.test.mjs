import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),vfx=read('../src/game_skill_vfx.js'),spec=read('../src/game_spec.js'),pre=read('../base_pre.js');
const make=(cls='war',quality=1)=>{
 const scene=new THREE.Scene(),kicks=[],lights=[],P={x:0,y:.2,z:0,cls};
 return new Function('THREE','scene','P','VQ','gY','innerHeight','renderer','kdImpactKick','lightBurst','PAUSED','update','KD_WEAPON_LENGTH_SCALE',vfx+
 ';return {KD_SPELL_FX,KD_FX_CAP,kdCastTiming,kdSkillStyle,kdSkillCastVfx,kdSkillImpactVfx,kdSkillField,kdSkillArc,kdSkillLink,kdSkillParticles,tickKdSkillVfx,scene,P};')(THREE,scene,P,()=>quality,(x,z)=>.2+x*.07+z*.04,1080,{getPixelRatio:()=>1},k=>kicks.push(k),(...a)=>lights.push(a),false,()=>{},1.18);
};
test('cast activation creates terrain-following floor aura, wisps and one batched particle system for every class',()=>{
 for(const [cls,col] of [['war',0x60c7ff],['asn',0x57e5a0],['mag',0xa37aff],['spi',0xffbc58]]){
  const c=make(cls);c.kdSkillCastVfx({t:'weaponAura',col,lv:12,mp:20});assert.equal(c.KD_SPELL_FX.length,4);
  const [field,veil,particles,echo]=c.KD_SPELL_FX.map(f=>f.obj);
  assert.ok(particles.isPoints);assert.equal(particles.geometry.attributes.position.count,39);assert.equal(echo.visible,false);
  assert.ok(veil.geometry.isBufferGeometry&&veil.material.depthWrite===false);
  const pos=field.geometry.attributes.position;for(let i=0;i<pos.count;i++)assert.ok(Math.abs(pos.getY(i)-(.285+pos.getX(i)*.07+pos.getZ(i)*.04))<1e-6);
  c.tickKdSkillVfx(.22);assert.ok(veil.material.uniforms.uAge.value>0);assert.equal(echo.visible,false);c.tickKdSkillVfx(.15);assert.equal(echo.visible,true);c.tickKdSkillVfx(1.0);assert.ok(c.scene.children.length>=3);c.tickKdSkillVfx(1);assert.equal(c.scene.children.length,0);
 }
});
test('every specialization type maps to an original visual style, links and arcs are finite, resources are bounded',()=>{
 const c=make('mag',.45),s={t:'meteor',id:'meteor',col:0xff5a10};
 const types=[...spec.matchAll(/t:'([a-zA-Z]+)'/g)].map(m=>m[1]);for(const t of types.filter(t=>!['a','p'].includes(t)))assert.ok(c.kdSkillStyle({t}));
 assert.equal(c.kdSkillStyle({t:'chain',id:'golgezincir'}),'void');
 c.kdSkillImpactVfx(s,1,2,8,1.6);c.kdSkillLink(s,[0,3,0],[2,1,4]);c.kdSkillArc(0,1,0,.5,2,0xff7a40);
 const arc=c.KD_SPELL_FX.at(-1).obj.geometry.attributes.position;
 let max=0;for(let i=0;i<arc.count;i++)max=Math.max(max,Math.hypot(arc.getX(i),arc.getZ(i)));assert.ok(Math.abs(max-2*1.18)<1e-6);
 for(const f of c.KD_SPELL_FX){assert.ok(Array.from(f.obj.geometry.attributes.position.array).every(Number.isFinite))}
 let disposed=0;c.KD_SPELL_FX[0].obj.geometry.addEventListener('dispose',()=>disposed++);
 for(let i=0;i<50;i++)c.kdSkillImpactVfx(s,i*.1,0,2,1.5);
 assert.ok(disposed>0);assert.ok(c.KD_SPELL_FX.length<=c.KD_FX_CAP);assert.ok(c.scene.children.length<=c.KD_FX_CAP);
 c.tickKdSkillVfx(2);assert.equal(c.scene.children.length,0);
});
test('activation shake is distinct from actual damage shake and remains bounded',()=>{
 const src=pre.slice(pre.indexOf('const KD_IMPACT='),pre.indexOf('function hurtEnt('));const a=new Function(src+';return {kdImpactKick,kdImpactOffset,KD_PULSE}')();
 for(const [profile,amp] of [['cast',.068],['castHeavy',.11],['invoke',.098]]){a.kdImpactKick(profile);assert.equal(a.KD_PULSE.amp,amp);let peak=0;for(let i=0;i<40;i++)peak=Math.max(peak,Math.hypot(...a.kdImpactOffset(1/120)));assert.ok(peak>0&&peak<.12);assert.equal(Math.hypot(...a.kdImpactOffset(.01)),0)}
 const c=make();c.kdSkillParticles({t:'slam',col:0xffaa33},0,0,0,70,1,.5,'rise');assert.equal(c.KD_SPELL_FX[0].obj.geometry.attributes.position.count,70);
});
test('skill casts trigger VFX only after successful payment and use fallback animation on missing clips',()=>{
 const s=spec.slice(spec.indexOf('function kdSkillPlay('),spec.indexOf('const skSnd='));
 const aura={n:'Çeliğin Ruhu',id:'weapon_aura',t:'weaponAura',mp:18,cd:42,v:12,dur:30,col:0x60c7ff,lv:1};
 const P={cls:'war',lvl:10,mp:100,fx:{},eq:{silah:{}}},cds=[0],events=[],me={an:{c:{acts:{cast:{},atk3:{},atk2:{},atk1:{}}},once(n){events.push(n)},lock:.3}};
 const api=new Function('P','cds','me','ATK','SKILLS','skOpen','skStat','dead','PAUSED','wHold','kdSkillCastVfx','calc','playSnd','log','renderHot','refreshWins','save','castT','skill','SPEC_LV','kdWarSequence','kdDevRush','kdMagicClass','kdIsBowClass','kdCastVoice','kdFlowReady','skSnd',s+';return {skill,kdSkillPlay}')(P,cds,me,{on:true},()=>[aura],()=>true,()=>aura,false,false,{},()=>events.push('fx'),()=>{},()=>{},()=>{},()=>{},()=>{},()=>{},0,null,10,false,false,()=>false,()=>false,()=>{},()=>true,()=>{});
 api.skill(0);assert.equal(P.mp,82);assert.deepEqual(events,['cast','fx']);api.skill(0);assert.deepEqual(events,['cast','fx']);api.kdSkillPlay('jumpatk');api.kdSkillPlay('kick');assert.deepEqual(events.slice(-2),['atk3','atk2']);
 assert.ok(spec.includes("if(cds[i]>0)return;if(P.mp<s.mp)")&&spec.includes("P.mp-=s.mp;cds[i]=s.cd;ATK.on=false;pop("));
});

test('new skill timing is deliberately visible for longer, with staged expansion and bounded priority',()=>{
 const c=make('war');for(const [s,min] of [[{t:'cone',mp:14},1.2],[{t:'slam',mp:40},1.6],[{t:'weaponAura',mp:18},2.1]]){
  const profile=c.kdCastTiming(s);assert.ok(profile.life>=min&&profile.delay>=.20&&profile.r>=1.6&&profile.h>=3.4);
  c.kdSkillCastVfx({...s,col:0x60c7ff,lv:1});const effects=c.KD_SPELL_FX.slice(-4);assert.ok(effects.every(f=>f.priority===2));assert.equal(effects[3].obj.visible,false);
  c.tickKdSkillVfx(profile.delay+.01);assert.equal(effects[3].obj.visible,true);c.tickKdSkillVfx(.45);assert.ok(effects.every(f=>c.KD_SPELL_FX.includes(f)));
  for(let i=0;i<80;i++)c.kdSkillImpactVfx({t:'meteor',col:0xff5a10},i*.1,0,3,1.4);
  assert.ok(effects.every(f=>c.KD_SPELL_FX.includes(f)));assert.ok(c.KD_SPELL_FX.length<=c.KD_FX_CAP);c.tickKdSkillVfx(3);assert.equal(c.scene.children.length,0);
 }
});


test('Kutsama is a self-only timed defense and Ejderin Yankısı hits reachable enemies immediately, once, even without a selected target',()=>{
 const code=spec.slice(spec.indexOf('function kdSkillPlay('),spec.indexOf('const skSnd='));
 const bless={id:'aykutsama',n:'Kutsama',t:'blessing',v:25,dur:35,mp:28,cd:50},roar={id:'ejderyankisi',n:'Ejderin Yankısı',t:'dragonRoar',radius:7.3,mult:4,stun:.85,mp:40,cd:16,anim:'atk3'};
 const P={cls:'spi',lvl:22,mp:100,x:0,y:0,z:0,fx:{},eq:{silah:{}}},cds=[0,0],log=[],hits=[],queue=[],a={x:0,z:3,dead:false},b={x:3,z:0,dead:false},wall={x:5,z:3,dead:false},hidden={x:2,z:2,dead:false,hidden:true};const me={an:{lock:0,c:{acts:{atk3:{}}},once(){}}};
 const env={P,S:{xrange:0},cds,me,ATK:{on:true},SKILLS:()=>[bless,roar],skOpen:()=>true,skStat:i=>[bless,roar][i],dead:false,PAUSED:false,wHold:{},kdSkillCastVfx:s=>log.push(s.id),calc(){},playSnd(){},log(){},renderHot(){},refreshWins(){},save(){},castT:0,skill:null,SPEC_LV:10,kdWarSequence:false,kdDevRush:false,kdMagicClass:()=>true,kdIsBowClass:()=>false,kdCastVoice(){},kdFlowReady:()=>true,kdMagicClipName:()=>'',kdBowEquipped:()=>false,kdHasBow:()=>false,kdAttackable:e=>!!e&&!e.dead&&!e.hidden,target:null,nearestAuto:()=>null,setTarget(){throw Error('Roar must not select a target')},cancelCmd(){},d2:e=>Math.hypot(e.x,e.z),faceTo(){},spec:()=>({}),stageOf:()=>0,skLv:()=>1,VQ:()=>1,pop(){},skSnd:()=> 'magic',fwd:()=>[0,1],later:(t,fn)=>queue.push(fn),kdMagicRelease:()=>1,kdDragonRoarVfx:()=>log.push('roar'),inR:()=>[a,b,wall,hidden],moveOk:(x,z,nx)=>nx<5,skHit:(e,n,o)=>hits.push([e,n,o.stun])};
 const api=new Function(...Object.keys(env),code+';return {skill} ')(...Object.values(env));api.skill(0);assert.equal(P.mp,72);assert.equal(P.fx.ayBlessing.t,35);assert.equal(hits.length,0);api.skill(0);assert.equal(P.mp,72);
 api.skill(1);assert.equal(P.mp,32);assert.equal(queue.length,0);assert.deepEqual(hits,[[a,4,.85],[b,4,.85]]);assert.equal(log.filter(x=>x==='roar').length,1);api.skill(1);assert.equal(P.mp,32);assert.equal(hits.length,2);assert.equal(queue.length,0);
});

test('normal cast has fewer particles and visibly dimmer, smaller visual layers than Master',()=>{
 const normal=make(),master=make();
 for(const [c,lv] of [[normal,15],[master,16]])c.kdSkillCastVfx({t:'weaponAura',lv,mp:20});
 const [nf,nv,np]=normal.KD_SPELL_FX.map(f=>f.obj),[mf,mv,mp]=master.KD_SPELL_FX.map(f=>f.obj);
 nf.geometry.computeBoundingBox();mf.geometry.computeBoundingBox();
 assert.ok(nf.geometry.boundingBox.max.x<mf.geometry.boundingBox.max.x*.70);
 assert.ok(nf.material.uniforms.uPower.value<mf.material.uniforms.uPower.value*.5);
 assert.ok(nv.scale.y<mv.scale.y*.70);
 assert.ok(np.geometry.attributes.position.count<mp.geometry.attributes.position.count*.70);
});

test('Ninja signature casts preserve the same budget, with distinct paths and no impact override',()=>{
 for(const quality of [.45,1]){
  const c=make('asn',quality),paths=new Set();
  for(const id of ['olumpence','katliam','okyagmur','other']){
   const s={id,t:'cone',mp:22,lv:16};
   c.kdSkillCastVfx(s);
   assert.equal(c.KD_SPELL_FX.length,4);
   const points=c.KD_SPELL_FX[2].obj,attr=points.geometry.attributes;
   assert.equal(attr.position.count,Math.round(40*(1+.55/3)*quality));
   assert.equal(points.material.uniforms.uSwirl.value,id==='other'?.95:.045);
   for(const k of ['position','aVel','aSize','aSeed'])assert.ok(attr[k].array.every(Number.isFinite));
   paths.add(JSON.stringify([...attr.position.array.slice(0,9)]));
   c.tickKdSkillVfx(5);assert.equal(c.scene.children.length,0);
   const impact=c.kdSkillParticles(s,0,0,0,20,1,.7,'burst');
   assert.equal(impact.material.uniforms.uSwirl.value,.24);c.tickKdSkillVfx(5);
  }
  assert.equal(paths.size,4);
 }
});
