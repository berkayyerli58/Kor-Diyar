const test=require('node:test'),assert=require('node:assert/strict');
const {makeRoom}=require('../../oyun/sohbet.js');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function game(){
 let t=100;const {handle}=makeRoom(()=>t);
 function join(name,x=0){
  const pose={cls:'war',x,z:0,face:0,clip:'walk',password:'private'};
  const {token}=handle({op:'join',name,pose});
  return (hits=[],extra={})=>handle({op:'poll',pose,token,hits,...extra}).world;
 }
 return {join,advance:ms=>t+=ms};
}
const hit=(damage,key='hunt_0_0_0',x=1)=>({key,damage,x,z:0});
test('three independent players: shared health, one credit per contributor, none for spectator and timed respawn',()=>{
 const {join,advance}=game(),a=join('Ay'),b=join('Kor'),c=join('Seyirci');
 assert.equal(a([hit(22)]).state[0].hp,147);
 assert.equal(b([hit(150)]).state[0].credit,true);
 assert.equal(c().state[0].credit,false);
 assert.equal(a([hit(50)]).state[0].credit,true);
 assert.equal(a().state[0].credit,false);
 assert.equal(b().state[0].credit,false);
 advance(13000);assert.equal(a().state.length,0);
});
test('nearby poses only, no credentials, reject invalid attacks, transfer control after disconnect',()=>{
 const {join,advance}=game(),a=join('Ay'),b=join('Kor'),c=join('Uzak',200);
 assert.equal(a().peers.length,1);assert.equal(c().peers.length,0);
 assert.ok(!JSON.stringify(a()).includes('private'));
 assert.equal(a([hit(-1),hit(1,'bad'),hit(90,'hunt_0_0_0',99)]).state.length,0);
 assert.ok(a([hit(10)]).state[0].lead);assert.ok(!b().state[0].lead);
 advance(4100);assert.ok(b().state[0].lead);
});
test('each Kor stone uses its own health pool, personal credit and cooldown',()=>{
 for(const [id,hp,cd] of [[1,1950,60],[2,6900,90],[8,1120,45]]){
  const {join}=game(),a=join('A'),b=join('B'),key='kor'+id;
  assert.equal(a([hit(hp/2,key)]).state[0].hp,hp/2);
  assert.equal(b([hit(hp/2,key)]).state[0].remaining,cd*1000);
  assert.ok(a().state[0].credit);assert.ok(!a().state[0].credit);
 }
});
test('Kor chest consumes one box and cannot be opened twice',()=>{
 const src=fs.readFileSync(path.join(__dirname,'../src/game_yelkor_starter.js'),'utf8');
 const ctx={P:{gold:0,mats:{chest_kor:1}},MATDEF:{},openChest(){},playSnd(){},save(){},refreshWins(){},log(){}};
 vm.runInNewContext(src.slice(src.indexOf('MATDEF.chest_kor='),src.indexOf('{const old=kill;')),ctx);
 ctx.openChest('kor');ctx.openChest('kor');assert.deepEqual(ctx.P,{gold:200,mats:{chest_kor:0,upstone:2,change:1}});
});
test('two actual client frame handlers queue damage and grant one kill each',()=>{
 const src=fs.readFileSync(path.join(__dirname,'../src/game_chat.js'),'utf8');
 const {handle}=makeRoom();
 function client(name){
  const e={huntSlot:{id:'hunt_0_0_0'},x:1,z:0,hx:1,hz:0,hp:169,maxhp:169};
  let kills=0;
  const ctx={kdDuel:{},now:0,atkInterval:()=>.53,S:{hp:100},me:{an:{}},P:{cls:'war',x:0,z:0,hp:100},face:0,dead:false,started:true,DGS:{on:false},navRegion:()=> 'yelkor',performance,ents:[e],d2:()=>1,target:null,clamp:Math.min,log(){},cfgOf:()=>({name:'Tekir'}),kill(o){kills++;o.dead=true},kdClassAvailable:c=>c==='war',clsModel:()=>new Promise(()=>{})};
  vm.runInNewContext(src.slice(src.indexOf('const kdPeers='),src.indexOf('{const tick=update')),ctx);
  const {token}=handle({op:'join',name,...ctx.kdPublicFrame()});
  return {e,kills:()=>kills,hit:()=>assert.ok(ctx.kdCoopStrike(e,100)),poll:()=>ctx.kdWorldReply(handle({op:'poll',token,...ctx.kdPublicFrame()}).world)};
 }
 const a=client('Ada'),b=client('Ali');a.poll();b.poll();a.hit();a.poll();b.poll();
 assert.equal(b.e.hp,69);b.hit();b.poll();a.poll();a.poll();b.poll();assert.equal(a.kills(),1);assert.equal(b.kills(),1);
});
test('all three crystal geometries are finite Three.js meshes',async()=>{
 const THREE=await import('three'),{mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js');
 const src=fs.readFileSync(path.join(__dirname,'../base_pre.js'),'utf8');
 const ctx={THREE,mergeGeometries,R:(a,b)=>(a+b)/2,reg:m=>m,buildStone:null};
 vm.runInNewContext(src.slice(src.indexOf('const SEALDEF='),src.indexOf('let RUNE=')),ctx);
 for(const type of ['s1','s3','s4']){
  const mesh=ctx.buildStone({color:'#fa4931'},type);
  const geo=mesh.userData.cr.geometry;geo.computeBoundingSphere();assert.ok(Number.isFinite(geo.boundingSphere.radius)&&geo.boundingSphere.radius>1);
 }
});
test('Ayaz Dağları: iki oyuncu aynı kurdu, taşı ve Buz Kralını paylaşır; süreler odadan gelir',()=>{
 const H=l=>Math.round(120+44*l+5.2*l*l);
 for(const [key,hp,sn] of [['ay46_12',H(46),13],['ay48_3',Math.round(1.8*H(48)),15],['ay46bh_9',Math.round(1.3*6*H(46)),600],['ay60b_7',Math.round(3*H(60)),12],['aym45_1',42000,180],['aym65_0',68000,900],['ayr_0',Math.round(16*H(50)),1200],['ayr_3',Math.round(30*H(65)),3600]]){
  const {join,advance}=game(),a=join('A'),b=join('B');let left=hp;assert.equal(a([hit(100,key)]).state.find(s=>s.key===key).hp,left-=100,key);assert.equal(b([hit(50,key)]).state.find(s=>s.key===key).hp,left-=50,key);
  let s;while(left>0){advance(900);const v=Math.min(5000,left);s=a([hit(v,key)]).state.find(q=>q.key===key);left-=v;if(left>0)b()}assert.equal(s.hp,0,key);assert.ok(s.credit);assert.equal(Math.round(s.remaining/1000),sn,key);assert.ok(b().state.find(q=>q.key===key).credit)}
 const {join}=game(),a=join('A');assert.equal(a([hit(10,'ay61_1'),hit(10,'aym46_1'),hit(10,'ayr_4'),hit(10,'aym45_40')]).state.length,0)});
