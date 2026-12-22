const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const code=fs.readFileSync(path.join(__dirname,'../src/game_guard.js'),'utf8');
function world(){
 const L={},c={keys:{},P:{x:0,z:0},CMD:null,t:0,logs:[],paths:0,performance:{now:()=>c.t},addEventListener:(n,f)=>(L[n]??=[]).push(f),document:{addEventListener:(n,f)=>(L[n]??=[]).push(f)},window:{confirm:()=>{c.keys.KeyW=true;return true}},log:m=>c.logs.push(m),runCmd:()=>!!c.CMD,cancelCmd:()=>{c.CMD=null},findPath:()=>{c.paths++;return [[5,5]]},goTo:(x,z)=>{c.CMD={k:'move',path:[[x,z]],i:0};return true},update(){},kdTickFit(){},Math};
 vm.createContext(c);vm.runInContext(code,c);return {c,emit:(n,e={})=>(L[n]||[]).forEach(f=>f(e))};
}
test('lost key release, drag and dialogs never leave the character walking',()=>{
 const {c,emit}=world();
 emit('keydown',{code:'KeyW',repeat:false});c.keys.KeyW=true;c.t=600;c.update(.016);assert.equal(c.keys.KeyW,true);
 emit('keydown',{code:'KeyW',repeat:true});c.t=1400;c.update(.016);assert.equal(c.keys.KeyW,true);
 c.t=1700;c.update(.016);assert.equal(c.keys.KeyW,false,'tekrar olayı kesilen tuş bırakılır');
 c.keys.KeyD=true;emit('dragstart');assert.equal(c.keys.KeyD,false);
 c.window.confirm('?');assert.equal(c.keys.KeyW,false);
});
test('held key without auto-repeat keeps working',()=>{const {c,emit}=world();emit('keydown',{code:'KeyA',repeat:false});c.keys.KeyA=true;c.t=9000;c.update(.016);assert.equal(c.keys.KeyA,true)});
test('blocked automatic walking replans once and then stops',()=>{
 const {c}=world();c.goTo(9,9);for(let i=0;i<400&&c.CMD;i++)c.runCmd(.02);
 assert.equal(c.CMD,null);assert.equal(c.paths,1);assert.equal(c.logs.length,1);
 c.goTo(9,9);for(let i=0;i<400;i++){c.P.x+=.05;c.runCmd(.02)}assert.ok(c.CMD,'ilerleyen yürüyüş sürer');
});
