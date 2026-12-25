import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const src=fs.readFileSync(new URL('../src/game_secim.js',import.meta.url),'utf8');
function kur({walk=()=>true}={}){
 const P={x:0,z:0},st={now:0,moving:true,face:0,ents:[],peers:new Map(),npcs:[]};
 const api=new Function('P','st','walk','THREE',`let mount=null,dead=false,dash=null,started=true,me={an:{lock:0}},target=null,kdKorPush=()=>{},tickMarks=()=>{},kdPlayerMenu=()=>{};
  const window={},kdFast=new Map(),kdPeers=st.peers,NPCS=st.npcs,ents=st.ents,kdTogether=()=>false,kdDrives=()=>true,kdBodyRadius=e=>e.r,moveOk=(a,b,x,z)=>walk(x,z);
  `+src.slice(0,src.indexOf('/* ---- seçim halkası')).replace(/\bnow\b/g,'st.now').replace(/\bmoving\b/g,'st.moving').replace(/\bface\b/g,'st.face')+`;return {tick:dt=>{st.now+=dt;kdKorPush()},G:kdGovde,mesafe:kdGovdeMesafe}`)(P,st,walk,{});
 return {P,st,...api}}
const mob=(x,z,r=.8)=>({x,z,r,kind:'mob',obj:{visible:true,userData:{}}});
test('running straight at a creature never enters its body and slides past it at any frame rate',()=>{
 for(const dt of [1/120,1/60,1/20]){const k=kur(),e=mob(0,4);k.st.ents.push(e);let yakin=9;
  for(let t=0;t<3;t+=dt){k.P.z+=6*dt;k.tick(dt);yakin=Math.min(yakin,Math.hypot(k.P.x-e.x,k.P.z-e.z))}
  assert.ok(yakin>1.22-.02,dt+' closest '+yakin);assert.ok(k.P.z>6,dt+' passed around, z='+k.P.z)}
});
test('overlapping bodies separate gradually without a jump, and never sink deeper',()=>{
 const k=kur();assert.equal(k.mesafe(2,2,1,.1),2);assert.ok(Math.abs(k.mesafe(.3,.5,1.2,.1)-.66)<1e-9);assert.equal(k.mesafe(1.19,1.19,1.2,.1),1.2);
});
test('a full circle of bodies cannot imprison the player',()=>{
 const k=kur();for(let i=0;i<10;i++)k.st.ents.push(mob(Math.sin(i*.6283)*2.2,Math.cos(i*.6283)*2.2));
 for(let t=0;t<4;t+=1/60){k.P.z+=6/60;k.tick(1/60)}assert.ok(Math.hypot(k.P.x,k.P.z)>4,'escaped '+k.P.z);
});
test('while standing still a creature is held off instead of pushing the player; dead and hidden bodies are ignored',()=>{
 const k=kur(),e=mob(.6,0);k.st.moving=false;k.st.ents.push(e);for(let i=0;i<60;i++)k.tick(1/60);assert.deepEqual([k.P.x,k.P.z],[0,0]);assert.ok(e.x>1.2);
 const q=kur();q.st.ents.push({...mob(0,1),dead:true});for(let i=0;i<30;i++){q.P.z+=.1;q.tick(1/60)}assert.ok(q.P.z>2.9&&Math.abs(q.P.x)<1e-9);
});
