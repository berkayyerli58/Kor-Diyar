const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const pre=read('base_pre.js'),menus=read('src/game_menus.js'),combat=read('src/game_combat.js');
const input=pre.slice(pre.indexOf('const typing=e=>'),pre.indexOf('/* fare girdisi'));
const listeners={};const keys={};const names=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
const ctx=vm.createContext({keys,ESC:{hidden:true,contains:()=>false},started:true,PAUSED:false,PAUSED_LD:false,dead:false,MOVE_KEYS:new Set(names),addEventListener:(n,f)=>(listeners[n]??=[]).push(f),document:{hidden:false},toggleWin(){},talkNear(){},pickNear(){},tabTarget(){},mountSoon(){},closeAll(){},$(){return{hidden:false}},console});
vm.runInContext(input,ctx);
function emit(n,code,target={matches:()=>false}){let prevented=false,stop=false;for(const h of listeners[n]||[]){h({code,target,repeat:false,stopImmediatePropagation(){stop=true},preventDefault(){prevented=true}});if(stop)break}return prevented}
for(const code of names){assert.ok(emit('keydown',code));assert.equal(keys[code],true);emit('keyup',code);assert.equal(keys[code],false)}
emit('keydown','KeyW');emit('keydown','KeyI');assert.equal(keys.KeyW,true,'opening inventory preserves held W');emit('focusin','',{matches:()=>false});assert.equal(keys.KeyW,true,'ordinary panel button focus preserves W');
assert.ok(!menus.includes('new MutationObserver'),'decorative hidden mutations cannot clear movement');
assert.ok(!combat.includes("addEventListener('contextmenu',()=>{for(const k of MOVE_KEYS)"),'right click does not clear movement');
emit('focusin','',{matches:()=>true});assert.equal(keys.KeyW,false,'editing field clears movement');
emit('keydown','KeyW',{matches:()=>true});assert.equal(keys.KeyW,false,'typing does not move');
emit('keydown','KeyW');emit('blur');assert.equal(keys.KeyW,false,'focus loss clears movement');
for(const flag of ['PAUSED','PAUSED_LD','dead']){ctx[flag]=true;emit('keydown','KeyW');assert.equal(keys.KeyW,false,flag+' blocks input');ctx[flag]=false}
ctx.ESC.hidden=false;
assert.ok(emit('keydown','KeyW'));assert.equal(keys.KeyW,false,'menu blocks movement');
assert.ok(emit('keydown','Space'));assert.equal(keys.Space,undefined,'menu blocks attack');
assert.equal(ctx.PAUSED,false);
ctx.ESC.hidden=true;
emit('keydown','KeyW');assert.equal(keys.KeyW,true,'movement resumes after closing menu');
console.log('PASS: panel movement continuity, arrow scroll prevention, safe text focus, blur, pause/loading/death guards.');
