require('./denge-ortak.cjs');const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const combat=fs.readFileSync(__dirname+'/../src/game_combat.js','utf8'),pre=fs.readFileSync(__dirname+'/../base_pre.js','utf8');
function setup(cls='war'){
 const e={keys:{Space:false},P:{cls,x:0,y:0,z:0,eq:{silah:{tier:0}}},S:{aspd:0},dead:false,dash:null,mount:null,moving:false,atkCd:0,now:0,combo:0,comboT:0,face:0,target:null,ents:[],hits:[],shots:[],sounds:[],clips:[],speeds:[],sizeOf:e=>{assert.ok(e);return 1},moveOk:()=>true,H:()=>0,d2:t=>Math.hypot(t.x-e.P.x,t.z-e.P.z),slashArc(){},flash(){},lightBurst(){},handPos:()=>[0,1.4,0]};
 e.me={an:{c:{acts:Object.fromEntries(['atk1','atk2','atk3'].map(n=>[n,{getClip:()=>({duration:1.6})}]))},lock:0,once(name,ts,fade){e.clips.push(name);e.speeds.push([ts,fade]);this.lock=.8}}};e.setTarget=t=>e.target=t;e.faceTo=t=>e.face=Math.atan2(t.x-e.P.x,t.z-e.P.z);e.hurtEnt=(t,m,kind)=>e.hits.push([t,m,kind]);e.playSnd=(...a)=>e.sounds.push(a);e.kdFlowFree=()=>false;e.kdFlowClip=()=>e.me.an.cur?.getClip?.()?.name||'';e.cls=()=>({proj:cls==='asn'?'arrow':cls==='mag'?'fire':'spirit',col:0xffffff});e.shoot=(...a)=>e.shots.push(a);
 Object.assign(e,KD_ORTAK);const ctx=vm.createContext(e);
 vm.runInContext('let pReach,basicAttack;'+combat.slice(combat.indexOf('const WPN_ARCH'),combat.indexOf('// hareket tuşuna basmak'))+'\n'+combat.slice(combat.indexOf('function nearestAuto'))+'\nthis.attack=basicAttack;this.tick=tickAtk;this.knock=tickKnock;this.advanceMotion=tickAttackAdvance;this.interval=atkInterval;this.state=ATK;this.requested=kdFanAttackRequested;this.queue=kdQueueFanAttack;this.contactTime=kdContactTime;this.guard=kdCombatIdle;',ctx);
 const advance=()=>{const dt=ctx.interval()+.01;ctx.now+=dt;ctx.advanceMotion();ctx.tick(dt);ctx.atkCd=0};
 return {ctx,advance};
}
test('SPACE has a 1-2-3 plus finisher melee combo without a monster or phantom damage, with short forward steps',()=>{
 const {ctx,advance}=setup();for(let i=0;i<4;i++){ctx.attack();ctx.attack();advance();advance()}
 assert.deepEqual(ctx.clips,['atk1','atk2','atk1','atk3']);assert.equal(ctx.hits.length,0);assert.equal(ctx.sounds.length,4);assert.equal(ctx.target,null);assert.equal(ctx.face,0);assert.ok(Math.abs(ctx.P.z-2.32)<1e-6);assert.equal(ctx.P.x,0);
 assert.ok(pre.includes("if(kdFanAttackRequested()&&!(CMD?.k==='attack'&&moving))basicAttack()"));assert.ok(!pre.includes('keys.Space&&target&&!target.dead'));
});
test('ranged classes do not animate, advance, launch or consume cooldown without a real target',()=>{
 for(const id of ['asn','mag']){const {ctx,advance}=setup(id);ctx.face=Math.PI/2;ctx.attack();advance();assert.equal(ctx.clips.length,0);assert.equal(ctx.shots.length,0);assert.equal(ctx.hits.length,0);assert.equal(ctx.P.z,0);assert.equal(ctx.atkCd,0)}
});
function installFanStrikes(ctx){
 for(const [i,d,hit] of [[1,.70,.31],[2,.71,.32],[3,1.02,.72],[4,.66,.29]]){const clip={name:'kd_fan_atk'+i,duration:d,userData:{kdFanStrike:true,kdFanWrist:true,kdContact:hit,kdSpin:i===3}};ctx.me.an.c.acts[clip.name]={getClip:()=>clip}}
 const old=ctx.me.an.once;ctx.me.an.once=function(...args){old.apply(this,args);this.cur=this.c.acts[args[0]]};
 return (dt)=>{if(ctx.requested())ctx.attack();ctx.now+=dt;ctx.advanceMotion();ctx.tick(dt);ctx.atkCd=Math.max(0,ctx.atkCd-dt)};
}
test('a single press gives exactly one fan strike, with no phantom damage',()=>{
 const {ctx}=setup('spi'),tick=installFanStrikes(ctx);ctx.queue();for(let i=0;i<145;i++)tick(1/60);
 assert.deepEqual(ctx.clips,['kd_fan_atk1']);assert.equal(ctx.hits.length,0);assert.equal(ctx.shots.length,0);assert.equal(ctx.sounds.length,1);assert.ok(Math.abs(ctx.P.z-.44)<1e-6);assert.equal(ctx.state.on,false);
});
test('holding attack executes right, left, spin as individual contacts and advances',()=>{
 const {ctx}=setup('spi'),tick=installFanStrikes(ctx),mob={kind:'mob',x:0,z:2.1,dead:false,obj:{visible:true}};ctx.ents.push(mob);ctx.keys.Space=true;
 for(let i=0;i<240&&ctx.clips.length<4;i++)tick(1/60);
 assert.deepEqual(ctx.clips,['kd_fan_atk1','kd_fan_atk2','kd_fan_atk4','kd_fan_atk3']);assert.equal(ctx.hits.length,3);ctx.keys.Space=false;
 for(let i=0;i<100;i++)tick(1/60);
 assert.equal(ctx.hits.length,4);assert.deepEqual(ctx.hits.map(h=>h[2]),['normal','normal','normal','finisher']);assert.equal(ctx.shots.length,0);assert.ok(ctx.P.z>.6);assert.equal(ctx.sounds.length,4);assert.equal(ctx.state.on,false);
});
test('tapping during recovery queues one follow-up and an unequipped fan cancels',()=>{
 const {ctx}=setup('spi'),tick=installFanStrikes(ctx),mob={kind:'mob',x:0,z:2.1,dead:false,obj:{visible:true}};ctx.ents.push(mob);ctx.queue();tick(.1);ctx.queue();tick(.1);
 for(let i=0;i<100;i++)tick(1/60);
 assert.deepEqual(ctx.clips,['kd_fan_atk1','kd_fan_atk2']);assert.equal(ctx.hits.length,2);
 ctx.queue();tick(.1);ctx.P.eq.silah=null;tick(2);assert.equal(ctx.hits.length,2);assert.equal(ctx.state.on,false);
});
test('targets in range still receive exactly one hit; far or dead targets do not prevent free swings',()=>{
 const {ctx,advance}=setup();const mob={kind:'mob',x:0,z:2,dead:false,obj:{visible:true}};ctx.ents.push(mob);ctx.attack();advance();ctx.tick(1);assert.equal(ctx.hits.length,1);assert.equal(ctx.target,mob);
 mob.z=20;ctx.attack();advance();assert.equal(ctx.hits.length,1);assert.equal(ctx.clips.length,2);mob.dead=true;ctx.attack();advance();assert.equal(ctx.clips.length,3);assert.equal(ctx.hits.length,1);
 ctx.dead=true;ctx.attack();assert.equal(ctx.clips.length,3);
});

test('all classes attack at a close cadence and similar strength',()=>{
 for(const [id,expected] of Object.entries({war:.53,asn:.56,mag:.59,spi:.54})){
  const {ctx,advance}=setup(id);const mob={kind:'mob',x:0,z:id==='spi'?2:1.6,obj:{visible:true},dead:false};ctx.ents.push(mob);
  let interval=ctx.interval();assert.equal(interval,expected,id);ctx.attack();assert.ok(1.6/ctx.speeds[0][0]<=interval*1.05*.88+.00001);assert.ok(ctx.me.an.lock>=interval*.80);
  ctx.attack();assert.equal(ctx.clips.length,1);advance();advance();ctx.attack();assert.equal(ctx.clips.length,2);
  ctx.S.aspd=10000;assert.ok(ctx.interval()>=.24);
 }
});
test('frontal melee sweeps cap hits, ignore invisible/blocked/rear mobs and do not push bosses',()=>{
 const {ctx,advance}=setup();ctx.P.eq={silah:{tier:0}};const mob=(x,z,kind='mob')=>({x,z,kind,obj:{visible:true},dead:false});
 const first=mob(0,1.2),left=mob(-.7,1.5),right=mob(.7,1.5),farther=mob(0,2.4),rear=mob(0,-1),blocked=mob(1.2,1.5),boss=mob(0,1.8,'boss'),hidden=mob(0,1);hidden.obj.visible=false;
 ctx.ents.push(first,left,right,farther,rear,blocked,boss,hidden);ctx.moveOk=(x,z,nx,nz)=>nx<1;
 ctx.attack();advance();assert.equal(ctx.target,first);assert.deepEqual(ctx.hits.map(h=>h[0]),[first,left,right]);assert.equal(ctx.hits[0][1],kdDn().vurus.duz*.93);assert.ok(Math.abs(ctx.hits[1][1]/ctx.hits[0][1]-.80)<1e-9&&Math.abs(ctx.hits[2][1]/ctx.hits[0][1]-.65)<1e-9);assert.deepEqual(ctx.hits.map(h=>h[2]),['normal','secondary','secondary']);
 assert.ok(first.kz>0);assert.equal(rear.kt,undefined);assert.equal(blocked.kt,undefined);assert.equal(boss.kt,undefined);
 ctx.target=boss;ctx.ents=[boss];ctx.attack();advance();assert.equal(ctx.hits.at(-1)[0],boss);assert.equal(boss.kt,undefined);
});
test('fourth hit has stronger recoil; cancelled swings and delayed ranged misses never damage',()=>{
 const {ctx,advance}=setup();const mob={kind:'mob',x:0,z:1.5,obj:{visible:true},dead:false};ctx.ents.push(mob);
 ctx.attack();advance();const light=mob.kz*mob.kt;for(let i=0;i<3;i++){ctx.attack();advance()}assert.ok(mob.kz*mob.kt>light*3);assert.equal(ctx.hits.at(-1)[1],kdDn().vurus.duz*.93);assert.equal(new Set(ctx.hits.map(h=>h[1])).size,1);assert.equal(ctx.hits.at(-1)[2],'finisher');
 ctx.attack();ctx.me.an.cur={getClip:()=>({name:'cast'})};advance();assert.equal(ctx.hits.length,4);
 const r=setup('mag'),enemy={kind:'mob',x:0,z:4,obj:{visible:true},dead:false};r.ctx.ents.push(enemy);r.ctx.attack();r.advance();
 assert.equal(r.ctx.hits.length,0);assert.equal(r.ctx.shots.length,1);enemy.dead=true;r.ctx.shots[0][9]();assert.equal(r.ctx.hits.length,0);
});
test('normal combat uses short measured warrior clip contact rather than whole sequences',()=>{
 const {ctx,advance}=setup();ctx.me.an.c.acts.kd_atk1={getClip:()=>({duration:.77,userData:{kdContact:.37}})};ctx.attack();
 assert.equal(ctx.clips[0],'kd_atk1');assert.ok(Math.abs(ctx.state.hitAt-.37/ctx.speeds[0][0])<1e-6);advance();
 ctx.P.eq={silah:{tier:3}};assert.ok(ctx.interval()>.53&&ctx.interval()<.6);ctx.attack();assert.equal(ctx.state.advance,.58,'heavy weapon changes cadence but not the shared step');
});

test('attack advance is smooth, frame-rate independent, and follows the starting aim',()=>{
 const travel=(fps,heading=0)=>{const {ctx}=setup();ctx.face=heading;ctx.attack();let last=0;for(let i=0;i<fps;i++){ctx.now+=1/fps;ctx.advanceMotion();ctx.tick(1/fps);const d=Math.hypot(ctx.P.x,ctx.P.z);assert.ok(d>=last-1e-8);last=d}return Math.hypot(ctx.P.x,ctx.P.z)};
 for(const f of [20,30,60,120])assert.ok(Math.abs(travel(f)-.44)<1e-6);
 const {ctx,advance}=setup();ctx.face=Math.PI/2;ctx.attack();ctx.face=0;advance();assert.ok(Math.abs(ctx.P.x-.44)<1e-6);assert.ok(Math.abs(ctx.P.z)<1e-6);
});
test('swing steps stop at terrain obstacles and creature clearance; untargeted ranged, mounted or cancelled swings do not move',()=>{
 const wall=setup();wall.ctx.moveOk=(x,z,nx,nz)=>nz<.2;wall.ctx.attack();wall.advance();assert.ok(wall.ctx.P.z>0&&wall.ctx.P.z<.2);
 const mob=setup(),e={kind:'mob',x:0,z:1.45,obj:{visible:true},dead:false};mob.ctx.ents.push(e);mob.ctx.attack();mob.advance();assert.ok(e.z-mob.ctx.P.z>=1.24-1e-6);assert.equal(mob.ctx.hits.length,1);
 for(const id of ['asn','mag']){const r=setup(id);r.ctx.attack();r.advance();assert.equal(r.ctx.P.z,0)}
 const mounted=setup();mounted.ctx.mount={};mounted.ctx.attack();mounted.advance();assert.equal(mounted.ctx.P.z,0);
 const cancelled=setup();cancelled.ctx.attack();cancelled.ctx.me.an.cur={getClip:()=>({name:'cast'})};cancelled.advance();assert.equal(cancelled.ctx.P.z,0);
});

test('warrior, Ay Işığı and targeted ranged classes share identical first, second and third forward distances',()=>{
 for(const id of ['war','spi','mag','asn'])for(const fps of [20,30,60,120]){
  const {ctx}=setup(id);if(id==='spi')installFanStrikes(ctx);
  if(id==='mag'||id==='asn')ctx.ents.push({kind:'mob',x:0,z:8,dead:false,obj:{visible:true}});
  const steps=[.44,.58,.50,.80];let previous=0;
  for(let i=0;i<4;i++){ctx.attack();assert.equal(ctx.state.step,i,id);assert.equal(ctx.state.advance,steps[i],id);
   const end=ctx.state.end;while(ctx.now<end+1e-6){ctx.now+=1/fps;ctx.advanceMotion();ctx.tick(1/fps)}
   assert.ok(Math.abs(ctx.P.z-previous-steps[i])<1e-6,id+' at '+fps+' FPS: '+(ctx.P.z-previous));previous=ctx.P.z;ctx.atkCd=0;
  }
 }
});
test('Ay Işığı and targeted mage stop at a wall or creature and cannot slide after cancellation',()=>{
 for(const id of ['spi','mag']){
  const {ctx}=setup(id);if(id==='spi')installFanStrikes(ctx);const mob={kind:'mob',x:0,z:3,dead:false,obj:{visible:true}};ctx.ents.push(mob);ctx.moveOk=(ax,az,bx,bz)=>bz<.24||bz===3;
  ctx.attack();for(let i=0;i<75;i++){ctx.now+=1/60;ctx.advanceMotion();ctx.tick(1/60)}assert.ok(ctx.P.z>.12&&ctx.P.z<.24,id);
  ctx.moveOk=()=>true;ctx.atkCd=0;ctx.attack();const old=ctx.P.z;ctx.me.an.cur={getClip:()=>({name:'cast'})};ctx.now+=.3;ctx.advanceMotion();ctx.tick(.3);assert.equal(ctx.P.z,old);
 }
 const t=setup('mag'),ctx=t.ctx;const enemy={kind:'mob',x:0,z:5,dead:false,obj:{visible:true}};ctx.ents.push(enemy);ctx.attack();enemy.dead=true;ctx.now+=.2;ctx.advanceMotion();assert.equal(ctx.P.z,0);
});

test('both melee classes follow a real target recoil during the same strike without passing through it',()=>{
 for(const id of ['war','spi']){
  const {ctx}=setup(id);if(id==='spi')installFanStrikes(ctx);const mob={kind:'mob',x:0,z:1.24,dead:false,obj:{visible:true}};ctx.ents.push(mob);
  ctx.attack();const end=ctx.state.end;let atHit=0;
  while(ctx.now<end+.01){ctx.now+=1/60;ctx.advanceMotion();ctx.tick(1/60);if(ctx.hits.length===0)atHit=ctx.P.z;ctx.knock(1/60);assert.ok(mob.z-ctx.P.z>=1.24-1e-6)}
  assert.equal(ctx.hits.length,1);assert.ok(ctx.P.z>atHit+.05,id+' follows the target after impact');
 }
});
test('short taps carry exactly one follow-up through recovery on sword and staff',()=>{
 for(const cls of ['war','mag']){
  const {ctx}=setup(cls);ctx.ents.push({kind:'mob',x:0,z:1.9,obj:{visible:true}});
  ctx.queue();ctx.attack();assert.equal(ctx.requested(),false);
  ctx.now=.16;ctx.queue();ctx.queue();ctx.now=ctx.interval()+.01;ctx.tick(.5);ctx.atkCd=0;
  assert.equal(ctx.requested(),true);ctx.attack();assert.equal(ctx.requested(),false);assert.equal(ctx.clips.length,2);
  ctx.queue();ctx.me={};assert.equal(ctx.requested(),false,'no queued command transfers to a new player');
 }
});
test('staff quartet launches at three authored release markers, single delayed impact per shot',()=>{
 const {ctx}=setup('mag'),mob={kind:'mob',x:0,z:6,obj:{visible:true}};ctx.ents.push(mob);
 const V=[[1,.72,.30],[2,.74,.34],[3,.89,.51]];for(const [i,d,hit] of V){const name='kd_magic_volley'+i;ctx.me.an.c.acts[name]={getClip:()=>({name,duration:d,userData:{kdContact:hit}})}}
 for(const [i,k] of [[1,0],[2,1],[3,0],[4,2]]){
  const [v,d,hit]=V[k],name='kd_magic_volley'+v;ctx.attack();assert.equal(ctx.clips.at(-1),name);assert.ok(Math.abs(ctx.state.hitAt-ctx.now-hit/ctx.speeds.at(-1)[0])<1e-6);
  ctx.now=ctx.state.hitAt-.001;ctx.tick(.01);assert.equal(ctx.shots.length,i-1);
  ctx.now+=.002;ctx.tick(.01);ctx.tick(.01);assert.equal(ctx.shots.length,i);assert.equal(ctx.hits.length,i-1);
  ctx.shots.at(-1)[9]();ctx.now=ctx.state.end+.2;ctx.atkCd=0;ctx.tick(.5);
 }
 assert.deepEqual(ctx.hits.map(h=>h[2]),['normal','normal','normal','finisher']);assert.ok(mob.kz>0);
});
test('contact hold affects the striking action only, repays time and releases guard',()=>{
 for(const fps of [30,60,120]){
  const {ctx}=setup();ctx.ents.push({kind:'mob',x:0,z:1.6,obj:{visible:true}});
  ctx.me.an.c.acts.kd_guard_idle={};ctx.me.an.cur={getClip:()=>({name:'atk1'})};ctx.attack();
  ctx.now=ctx.state.hitAt;ctx.tick(.01);const dt=1/fps;let elapsed=0,played=0;
  for(let i=0;i<Math.floor((ctx.state.end-ctx.now)*fps);i++){const step=ctx.contactTime(ctx.me.an,dt);if(!i)assert.ok(step<dt);elapsed+=dt;played+=step}
  assert.ok(Math.abs(elapsed-played)<1e-6);assert.equal(ctx.guard(ctx.me),'kd_guard_idle');ctx.now+=4;assert.equal(ctx.guard(ctx.me),'kd_guard_idle');ctx.now+=4;assert.equal(ctx.guard(ctx.me),'idle');
 }
 const {ctx}=setup();ctx.me.an.cur={getClip:()=>({name:'atk1'})};ctx.attack();ctx.now=ctx.state.hitAt;ctx.tick(.01);assert.equal(ctx.contactTime(ctx.me.an,.02),.02);
});
test('decelerating knockback is frame independent, respects blockers and committed leaps',()=>{
 for(const fps of [20,60,144]){
  const {ctx,advance}=setup(),m={kind:'mob',x:0,z:1.55,obj:{visible:true}};ctx.ents.push(m);advance();ctx.attack();advance();
  const start=m.z,span=m.kt*m.kz;ctx.knock(.07);assert.ok(m.z-start>span*.65);
  for(let i=0;i<fps;i++)ctx.knock(1/fps);assert.ok(Math.abs(m.z-start-span)<1e-6);
  m.kdSaberAtk=true;ctx.attack();advance();assert.equal(m.kt,0);
  m.kdSaberAtk=false;ctx.attack();advance();const wall=m.z+.21;ctx.moveOk=(x,z,nx,nz)=>nz<wall;ctx.knock(.3);assert.ok(m.z<wall);assert.equal(m.kt,0);
 }
});
