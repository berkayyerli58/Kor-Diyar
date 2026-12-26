const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const pre=fs.readFileSync(__dirname+'/../base_pre.js','utf8'),post=fs.readFileSync(__dirname+'/../base_post.js','utf8');
const combat=fs.readFileSync(__dirname+'/../src/game_combat.js','utf8');
const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const pulse=slice(pre,'const KD_IMPACT=','function hurtEnt(');
function setup(){
 const ctx=vm.createContext({P:{hp:100,x:0,y:0,z:0},S:{def:0,reduce:0},god:false,dead:false,shield:0,now:1,lastHurt:0,SHIELD_R:50,fmt:String,pops:[],reactions:[],die(){ctx.dead=true},pop(...args){ctx.pops.push(args)},hitReact(k){ctx.reactions.push(k)}});
 vm.runInContext(pulse+slice(pre,'function hurtMe(','function die(')+';this.kick=kdImpactKick;this.offset=kdImpactOffset;this.damage=hurtMe;this.pulse=KD_PULSE;',ctx);
 return ctx;
}
test('outgoing, incoming, finisher and boss pulses are subtle, directional and expire without drift',()=>{
 const peaks={};
 for(const kind of ['hit','finisher','critical','skill','hurt','elite','boss']){
  const c=setup();c.kick(kind);let peak=0;
  for(let i=0;i<30;i++){const o=c.offset(1/120);assert.ok(o.every(Number.isFinite));peak=Math.max(peak,Math.hypot(...o));if(i===3)assert.ok(kind==='hurt'||kind==='elite'||kind==='boss'?o[1]<0:o[1]>0)}
  assert.ok(peak>0&&peak<.1,kind);peaks[kind]=peak;assert.equal(Math.hypot(...c.offset(.03)),0);
 }
 assert.ok(peaks.finisher>peaks.hit&&peaks.hurt>peaks.hit&&peaks.boss>peaks.elite);
});
test('simultaneous impacts do not accumulate; disabling shake consumes the outstanding impulse',()=>{
 const c=setup();c.kick('boss');c.offset(.02);const age=c.pulse.age;
 for(let i=0;i<15;i++)c.kick('boss');
 assert.equal(c.pulse.age,age);assert.equal(c.pulse.amp,.095);
 assert.equal(Math.hypot(...c.offset(.01,false)),0);assert.equal(Math.hypot(...c.offset(.01,true)),0);
 assert.ok(post.includes('camera.translateX(sx)')&&post.includes('camera.position.copy(original)')&&post.includes('prefers-reduced-motion')&&post.includes('P.ctl?.impactShake!==false'));
});
test('real animal hits trigger incoming feedback while prevented damage does not',()=>{
 const c=setup();assert.equal(c.damage(12,false,{kind:'mob'}),12);assert.equal(c.P.hp,88);assert.equal(c.pulse.amp,.055);assert.equal(c.reactions.at(-1),'mob');
 c.offset(1);c.god=true;assert.equal(c.damage(20,false,{kind:'boss'},true),0);assert.equal(c.P.hp,88);assert.equal(Math.hypot(...c.offset(.02)),0);
 c.god=false;c.S.reduce=100;assert.equal(c.damage(12,false,{kind:'mob'}),0);assert.equal(c.pops.length,1);assert.equal(c.reactions.length,1);
 assert.equal(c.damage(NaN,false),0);assert.equal(c.damage(-5,false),0);
 c.S.reduce=0;c.shield=1;assert.equal(c.damage(20,true,{kind:'boss'},true),10);assert.equal(c.pulse.amp,.095);assert.equal(c.reactions.at(-1),'boss');
 c.shield=0;assert.equal(c.damage(999,true,{kind:'boss'},true),78);assert.ok(c.dead);assert.equal(c.P.hp,0);
 assert.equal(c.damage(10,false),0);
});
test('animal attack only has feedback at a contact marker and not through water, obstacles, safe zone or range',()=>{
 const pending=[],hits=[];const e={starter:true,kind:'mob',x:0,z:0,dead:false,an:{once:()=>1,c:{acts:{atk1:{getClip:()=>({})}}}},elite:false};
 const ctx=vm.createContext({kdFuryRisk:()=>1,P:{x:0,y:0,z:0},later:(t,f)=>pending.push([t,f]),H:()=>0,sizeOf:()=>1,pop(){},ringFx(){},cfgOf:()=>({quad:true}),R:()=>1,canBeHit:()=>true,inSafe:()=>false,d2:()=>1,reach:()=>2,moveOk:()=>true,hurtMe:(...a)=>hits.push(a)});
 vm.runInContext(slice(pre,'function kdPickAttack(','function updMob(')+';this.attack=mobAttack;',ctx);
 const attack=()=>{ctx.attack(e,{atk:10,skill:'test'},1);const [t,f]=pending.shift();assert.ok(t>.25&&t<.35);return f};
 const contact=attack();assert.equal(hits.length,0);contact();assert.ok(Math.abs(hits[0][0]-6.6)<1e-9);assert.equal(hits[0][2],e);
 ctx.moveOk=()=>false;attack()();ctx.moveOk=()=>true;ctx.inSafe=()=>true;attack()();ctx.inSafe=()=>false;ctx.d2=()=>15;attack()();ctx.d2=()=>1;e.dead=true;attack()();assert.equal(hits.length,1);
});
test('idle player flinch is short and rate limited; never interrupts movement, mount or normal combo',()=>{
 const events=[];const ctx=vm.createContext({P:{},me:{an:{lock:0,c:{acts:{hit:{getClip:()=>({duration:.8})}}},once(name,ts){events.push([name,ts]);this.lock=.8}}},dead:false,moving:false,mount:null,ATK:{on:false},now:1,log(){}});
 vm.runInContext('let castT=0,lastFlinch=-Infinity;'+slice(combat,'function hitReact(','/* ---- sürekli')+';this.react=hitReact;',ctx);
 ctx.react('mob');assert.equal(events.length,1);assert.ok(ctx.me.an.lock<=.18);ctx.me.an.lock=0;ctx.now=1.2;ctx.react('mob');assert.equal(events.length,1);
 ctx.now=2;ctx.ATK.on=true;ctx.react('boss');ctx.ATK.on=false;ctx.moving=true;ctx.react('mob');ctx.moving=false;ctx.mount={};ctx.react('elite');assert.equal(events.length,1);
 ctx.mount=null;ctx.react('elite');assert.equal(events.length,2);assert.ok(ctx.me.an.lock<=.22);
});
test('damage source is forwarded through all damage wrappers and cooldown or dodge prevents rage',()=>{
 const files=['game_menus','game_spec','game_audio','game_maps'].map(n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8'));
 const ctx=vm.createContext({P:{hp:100,x:0,y:0,z:0},S:{dodge:0},god:false,dead:false,protT:0,CUR_ATT:null,ATT_LATE:null,damageCalls:[],rage:0,voices:[],pop(){},throttle:()=>true,playSnd(){},monsterHitSnd(e){ctx.voices.push(e)},RAGE:{add(n){ctx.rage+=n}},d2:()=>1,reach:()=>3,hurtMe(d,r,e,h){ctx.damageCalls.push([d,r,e,h]);ctx.P.hp-=d;return d}});
 for(const f of files){const re=/^(?:\{const _h\w*=hurtMe;hurtMe=|hurtMe=\(_h=>).*$/gm;for(const [line] of f.matchAll(re))vm.runInContext(line,ctx)}
 const e={kind:'boss',dead:false};assert.equal(ctx.hurtMe(12,true,e,true),12);assert.equal(ctx.damageCalls[0][2],e);assert.equal(ctx.damageCalls[0][3],true);assert.equal(ctx.rage,4);assert.equal(ctx.voices[0],e);
 ctx.protT=1;assert.equal(ctx.hurtMe(10,false,e),0);ctx.protT=0;ctx.S.dodge=100;assert.equal(ctx.hurtMe(10,false,e),0);assert.equal(ctx.rage,4);assert.equal(ctx.damageCalls.length,1);
});
