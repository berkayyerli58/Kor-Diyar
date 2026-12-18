const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const combat=fs.readFileSync(__dirname+'/../src/game_combat.js','utf8'),pre=fs.readFileSync(__dirname+'/../base_pre.js','utf8');
function setup(cls='war'){
 const e={P:{cls,x:0,y:0,z:0,eq:{silah:{tier:0}}},S:{aspd:0},dead:false,dash:null,mount:null,moving:false,atkCd:0,now:0,combo:0,comboT:0,face:0,target:null,ents:[],hits:[],shots:[],sounds:[],clips:[],speeds:[],sizeOf:e=>{assert.ok(e);return 1},moveOk:()=>true,H:()=>0,d2:t=>Math.hypot(t.x-e.P.x,t.z-e.P.z),slashArc(){},flash(){},lightBurst(){},handPos:()=>[0,1.4,0]};
 e.me={an:{c:{acts:Object.fromEntries(['atk1','atk2','atk3'].map(n=>[n,{getClip:()=>({duration:1.6})}]))},lock:0,once(name,ts,fade){e.clips.push(name);e.speeds.push([ts,fade]);this.lock=.8}}};e.setTarget=t=>e.target=t;e.faceTo=t=>e.face=Math.atan2(t.x,t.z);e.hurtEnt=(t,m,kind)=>e.hits.push([t,m,kind]);e.playSnd=(...a)=>e.sounds.push(a);e.cls=()=>({proj:cls==='asn'?'arrow':cls==='mag'?'fire':'spirit',col:0xffffff});e.shoot=(...a)=>e.shots.push(a);
 const ctx=vm.createContext(e);
 vm.runInContext('let pReach,basicAttack;'+combat.slice(combat.indexOf('const WPN_ARCH'),combat.indexOf('function tickKnock'))+'\n'+combat.slice(combat.indexOf('function nearestAuto'))+'\nthis.attack=basicAttack;this.tick=tickAtk;this.advanceMotion=tickAttackAdvance;this.interval=atkInterval;this.state=ATK;',ctx);
 const advance=()=>{const dt=ctx.interval()+.01;ctx.now+=dt;ctx.advanceMotion();ctx.tick(dt);ctx.atkCd=0};
 return {ctx,advance};
}
test('SPACE has a three-step melee combo without a monster or phantom damage, with short forward steps',()=>{
 const {ctx,advance}=setup();for(let i=0;i<3;i++){ctx.attack();ctx.attack();advance()}
 assert.deepEqual(ctx.clips,['atk1','atk2','atk3']);assert.equal(ctx.hits.length,0);assert.equal(ctx.sounds.length,3);assert.equal(ctx.target,null);assert.equal(ctx.face,0);assert.ok(Math.abs(ctx.P.z-1.82)<1e-6);assert.equal(ctx.P.x,0);
 assert.ok(pre.includes("if(keys.Space&&!(CMD?.k==='attack'&&moving))basicAttack()"));assert.ok(!pre.includes('keys.Space&&target&&!target.dead'));
});
test('ranged classes do not animate, advance, launch or consume cooldown without a real target',()=>{
 for(const id of ['asn','mag']){const {ctx,advance}=setup(id);ctx.face=Math.PI/2;ctx.attack();advance();assert.equal(ctx.clips.length,0);assert.equal(ctx.shots.length,0);assert.equal(ctx.hits.length,0);assert.equal(ctx.P.z,0);assert.equal(ctx.atkCd,0)}
});
function installFanChain(ctx){
 const clip={name:'kd_fan_atk_chain',duration:2.06,userData:{kdFanChain:true,kdContacts:[.34,.98,1.65],kdSwings:[0,.66,1.34]}};
 ctx.me.an.c.acts[clip.name]={getClip:()=>clip};
 const old=ctx.me.an.once;ctx.me.an.once=function(...args){old.apply(this,args);this.cur=this.c.acts[args[0]]};
 return (dt)=>{ctx.now+=dt;ctx.advanceMotion();ctx.tick(dt);ctx.atkCd=Math.max(0,ctx.atkCd-dt)};
}
test('Ay Işığı swings the entire chain from one input without phantom damage',()=>{
 const {ctx}=setup('spi'),tick=installFanChain(ctx);ctx.attack();
 for(let i=0;i<145;i++)tick(1/60);
 assert.deepEqual(ctx.clips,['kd_fan_atk_chain']);assert.equal(ctx.hits.length,0);assert.equal(ctx.shots.length,0);assert.equal(ctx.sounds.length,3);
 assert.ok(Math.abs(ctx.P.z-1.32)<1e-6);assert.equal(ctx.state.on,false);
});
test('Ay Işığı lands three continuous physical hits and finishes once',()=>{
 const {ctx}=setup('spi'),tick=installFanChain(ctx),mob={kind:'mob',x:0,z:2.1,dead:false,obj:{visible:true}};ctx.ents.push(mob);
 ctx.attack();const hits=[...ctx.state.chain.hits];let last=0;
 for(let i=0;i<3;i++){tick(hits[i]-last-.001);assert.equal(ctx.hits.length,i);ctx.attack();tick(.002);last=hits[i]+.001;assert.equal(ctx.hits.length,i+1);assert.ok(ctx.state.on)}
 tick(.6);assert.deepEqual(ctx.clips,['kd_fan_atk_chain']);assert.equal(ctx.hits.length,3);assert.equal(ctx.shots.length,0);assert.ok(ctx.P.z>.6);
 assert.deepEqual(ctx.hits.map(h=>h[2]),['normal','normal','finisher']);assert.equal(ctx.sounds.length,3);assert.equal(ctx.state.on,false);
 ctx.attack();assert.equal(ctx.clips.length,2);ctx.P.eq.silah=null;tick(3);assert.equal(ctx.hits.length,3);ctx.attack();assert.equal(ctx.clips.length,2);
});
test('fan chain catches up on slow frames and cancels remaining contacts when interrupted',()=>{
 for(const cancel of [null,'unequip','cast']){const {ctx}=setup('spi'),tick=installFanChain(ctx),mob={kind:'mob',x:0,z:2.1,dead:false,obj:{visible:true}};ctx.ents.push(mob);ctx.attack();tick(.5);assert.equal(ctx.hits.length,1);
 if(cancel==='unequip')ctx.P.eq.silah=null;if(cancel==='cast')ctx.me.an.cur={getClip:()=>({name:'cast'})};tick(2.5);tick(1);
 assert.equal(ctx.hits.length,cancel?1:3);assert.equal(ctx.state.on,false);assert.equal(ctx.clips.length,1);}
});
test('targets in range still receive exactly one hit; far or dead targets do not prevent free swings',()=>{
 const {ctx,advance}=setup();const mob={kind:'mob',x:0,z:2,dead:false,obj:{visible:true}};ctx.ents.push(mob);ctx.attack();advance();ctx.tick(1);assert.equal(ctx.hits.length,1);assert.equal(ctx.target,mob);
 mob.z=20;ctx.attack();advance();assert.equal(ctx.hits.length,1);assert.equal(ctx.clips.length,2);mob.dead=true;ctx.attack();advance();assert.equal(ctx.clips.length,3);assert.equal(ctx.hits.length,1);
 ctx.dead=true;ctx.attack();assert.equal(ctx.clips.length,3);
});

test('fan melee cadence is deliberate, other classes keep their prior attack speeds',()=>{
 for(const [id,expected] of Object.entries({war:.66,asn:.65,mag:.75,spi:.86})){
  const {ctx,advance}=setup(id);const mob={kind:'mob',x:0,z:id==='spi'?2:1.6,obj:{visible:true},dead:false};ctx.ents.push(mob);
  let interval=ctx.interval();assert.equal(interval,expected,id);ctx.attack();assert.ok(1.6/ctx.speeds[0][0]<=interval*.88+.00001);assert.ok(ctx.me.an.lock>=interval*.95);
  ctx.attack();assert.equal(ctx.clips.length,1);advance();ctx.attack();assert.equal(ctx.clips.length,2);
  ctx.S.aspd=10000;assert.ok(ctx.interval()>=(id==='spi'?.64:.32));
 }
});
test('frontal melee sweeps cap hits, ignore invisible/blocked/rear mobs and do not push bosses',()=>{
 const {ctx,advance}=setup();ctx.P.eq={silah:{tier:0}};const mob=(x,z,kind='mob')=>({x,z,kind,obj:{visible:true},dead:false});
 const first=mob(0,1.2),left=mob(-.7,1.5),right=mob(.7,1.5),farther=mob(0,2.4),rear=mob(0,-1),blocked=mob(1.2,1.5),boss=mob(0,1.8,'boss'),hidden=mob(0,1);hidden.obj.visible=false;
 ctx.ents.push(first,left,right,farther,rear,blocked,boss,hidden);ctx.moveOk=(x,z,nx,nz)=>nx<1;
 ctx.attack();advance();assert.equal(ctx.target,first);assert.deepEqual(ctx.hits.map(h=>h[0]),[first,left,right]);assert.equal(ctx.hits[0][1],1);assert.equal(ctx.hits[1][1],.55);assert.deepEqual(ctx.hits.map(h=>h[2]),['normal','secondary','secondary']);
 assert.ok(first.kz>0);assert.equal(rear.kt,undefined);assert.equal(blocked.kt,undefined);assert.equal(boss.kt,undefined);
 ctx.target=boss;ctx.ents=[boss];ctx.attack();advance();assert.equal(ctx.hits.at(-1)[0],boss);assert.equal(boss.kt,undefined);
});
test('third hit has stronger recoil; cancelled swings and delayed ranged misses never damage',()=>{
 const {ctx,advance}=setup();const mob={kind:'mob',x:0,z:1.5,obj:{visible:true},dead:false};ctx.ents.push(mob);
 ctx.attack();advance();const light=mob.kz*mob.kt;ctx.attack();advance();ctx.attack();advance();assert.ok(mob.kz*mob.kt>light*3);assert.equal(ctx.hits.at(-1)[1],1.3);assert.equal(ctx.hits.at(-1)[2],'finisher');
 ctx.attack();ctx.me.an.cur={getClip:()=>({name:'cast'})};advance();assert.equal(ctx.hits.length,3);
 const r=setup('mag'),enemy={kind:'mob',x:0,z:4,obj:{visible:true},dead:false};r.ctx.ents.push(enemy);r.ctx.attack();r.advance();
 assert.equal(r.ctx.hits.length,0);assert.equal(r.ctx.shots.length,1);enemy.dead=true;r.ctx.shots[0][9]();assert.equal(r.ctx.hits.length,0);
});
test('normal combat uses short measured warrior clip contact rather than whole sequences',()=>{
 const {ctx,advance}=setup();ctx.me.an.c.acts.kd_atk1={getClip:()=>({duration:.77,userData:{kdContact:.37}})};ctx.attack();
 assert.equal(ctx.clips[0],'kd_atk1');assert.ok(Math.abs(ctx.state.hitAt-.37/ctx.speeds[0][0])<1e-6);advance();
 ctx.P.eq={silah:{tier:3}};assert.ok(ctx.interval()>.66&&ctx.interval()<.8);
});

test('attack advance is smooth, frame-rate independent, and follows the starting aim',()=>{
 const travel=(fps,heading=0)=>{const {ctx}=setup();ctx.face=heading;ctx.attack();let last=0;for(let i=0;i<fps;i++){ctx.now+=1/fps;ctx.advanceMotion();ctx.tick(1/fps);const d=Math.hypot(ctx.P.x,ctx.P.z);assert.ok(d>=last-1e-8);last=d}return Math.hypot(ctx.P.x,ctx.P.z)};
 for(const f of [20,30,60,120])assert.ok(Math.abs(travel(f)-.44)<1e-6);
 const {ctx,advance}=setup();ctx.face=Math.PI/2;ctx.attack();ctx.face=0;advance();assert.ok(Math.abs(ctx.P.x-.44)<1e-6);assert.ok(Math.abs(ctx.P.z)<1e-6);
});
test('swing steps stop at terrain obstacles and creature clearance; ranged, mounted or cancelled swings do not move',()=>{
 const wall=setup();wall.ctx.moveOk=(x,z,nx,nz)=>nz<.2;wall.ctx.attack();wall.advance();assert.ok(wall.ctx.P.z>0&&wall.ctx.P.z<.2);
 const mob=setup(),e={kind:'mob',x:0,z:1.45,obj:{visible:true},dead:false};mob.ctx.ents.push(e);mob.ctx.attack();mob.advance();assert.ok(e.z-mob.ctx.P.z>=1.24-1e-6);assert.equal(mob.ctx.hits.length,1);
 for(const id of ['asn','mag']){const r=setup(id);r.ctx.attack();r.advance();assert.equal(r.ctx.P.z,0)}
 const mounted=setup();mounted.ctx.mount={};mounted.ctx.attack();mounted.advance();assert.equal(mounted.ctx.P.z,0);
 const cancelled=setup();cancelled.ctx.attack();cancelled.ctx.me.an.cur={getClip:()=>({name:'cast'})};cancelled.advance();assert.equal(cancelled.ctx.P.z,0);
});
