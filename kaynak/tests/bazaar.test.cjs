require('./denge-ortak.cjs');const test=require('node:test'),assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const baz=require('../src/bazaar.cjs');
const sell=()=>({op:'sell',prev:null,key:randomUUID(),title:'Berkay Pazarı',x:-65,z:33,hours:6,price:350,pack:true,cargo:{it:{type:'silah',tier:3,plus:7,r:2,b:[{k:'str',v:5}]},qty:1}});
const buy=()=>({op:'buy',id:1,price:350,key:randomUUID(),prev:null});
test('Competing buyers, replay, refunds and offline payout',()=>{
 const db={},go=(who,m)=>baz(db,who,who,m,1);
 const s=sell(),b=buy();
 assert.equal(go('a',s).result.pack,true);
 assert.equal(go('a',s).list.length,1);
 assert.ok(go('c',{...buy(),price:1}).result.error);
 assert.ok(go('d',{...buy(),op:'cancel'}).result.error);
 assert.deepEqual(go('b',b).result.cargo,s.cargo);
 assert.deepEqual(go('b',b).result.cargo,s.cargo);
 assert.ok(go('e',buy()).result.error);
 const pay={op:'collect',key:randomUUID(),prev:s.key};
 assert.equal(go('a',pay).result.amount,340);
 assert.equal(go('a',{op:'view'}).cash,0);
 assert.throws(()=>go('a',s));
});
test('One package per stall, invalid position, expiry and material return',()=>{
 const db={},s=sell(),go=(m,t=0)=>baz(db,'a','A',m,t);
 assert.ok(baz({},'a','A',{...s,x:0},0).result.error);
 assert.ok(baz({},'a','A',{...s,pack:false},0).result.error);
 go(s);const second={...sell(),pack:false,prev:s.key,cargo:{id:'claw',qty:3}};
 assert.equal(go(second).result.pack,false);
 assert.equal(db.list[1].stall,1);
 const time=21600000;
 assert.ok(baz(db,'b','B',buy(),time).result.error);
 assert.deepEqual(go({op:'cancel',key:randomUUID(),prev:second.key,id:2},time).result.cargo,second.cargo)
});
test('Two authenticated players, SQLite room restart, server retains unclaimed gold',()=>{
 const fs=require('node:fs'),dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'pazar-'));
 const {openHan}=require('../server/han.cjs'),{makeRoom}=require('../../oyun/sohbet.js');
 let t=10000,han;const clock=()=>t+=300;
 const old=process.env.KD_TEST_BAZAAR;
 try{
  process.env.KD_TEST_BAZAAR='1';
  han=openHan(dir+'/test',clock);
  let room=makeRoom(clock,han);
  const a=han.issue('Ada',1000,1),b=han.issue('Bora',1000,2);
  const join=(name,pass)=>room.handle({op:'join',name,pass});
  const run=(token,command)=>room.handle({op:'bazaar',token,command}).board;
  const x=join('Ada',a),y=join('Bora',b);
  assert.ok(x.bazaarId&&y.bazaarId);
  const s=sell();
  assert.equal(run(x.token,s).list.length,1);
  room.handle({op:'leave',token:x.token});
  assert.deepEqual(run(y.token,buy()).result.cargo,s.cargo);
  han.close();han=openHan(dir+'/test',clock);room=makeRoom(clock,han);
  const again=join('Ada',a);
  assert.equal(again.bazaarId,x.bazaarId);
  assert.equal(run(again.token,{op:'view'}).cash,340);
  assert.equal(run(again.token,{op:'collect',prev:s.key,key:randomUUID()}).result.amount,340)
 }finally{han?.close();fs.rmSync(dir,{recursive:true,force:true});if(old===undefined)delete process.env.KD_TEST_BAZAAR;else process.env.KD_TEST_BAZAAR=old}
});
test('Client reserves once, restores after stale sale and retries a lost reply',async()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const source=fs.readFileSync(__dirname+'/../src/game_bazaar.js','utf8');
 const P={gold:10,inv:[],mats:{},bazId:'b'},db={},s=sell();
 baz(db,'a','Ada',s,0);
 let free=0,lost=true;
 const ctx={crypto,P,started:true,dead:false,kdTrade:null,ACC:{},save(){},ls:()=>P,charKey(){},TYPES:{silah:{tiers:['a','b','c','d']}},refreshWins(){},log(){},kdTrItem:i=>i,invFree:()=>free,server:{id:'test',request:async m=>{
  const reply=baz(db,'b','Bora',m,1);
  if(lost&&m.op==='buy'){lost=false;throw Error('lost')}
  return reply
 }}};
 vm.runInNewContext(source.slice(0,source.indexOf('function kdBazOpen('))+';let kdBazNext=0;kdBazLink=()=>server;this.send=kdBazSend',ctx);
 await ctx.send();
 await assert.rejects(ctx.send(buy()),/yer aç/);free=1;
 await assert.rejects(ctx.send(buy()),/bakiyeni/);assert.equal(P.gold,10);
 P.gold=500;await assert.rejects(ctx.send(buy()),/lost/);
 assert.equal(P.gold,150);assert.ok(P.bazPending);
 await ctx.send();await ctx.send();assert.equal(P.inv.length,1);assert.equal(P.gold,150);assert.equal(db.people.a.cash,340);
 const s2={...sell(),prev:s.key};baz(db,'a','Ada',s2,2);await ctx.send();
 baz(db,'c','Can',{...buy(),id:2},3);await assert.rejects(ctx.send({...buy(),id:2}),/bakiyeni/);
 P.gold=400;await assert.rejects(ctx.send({...buy(),id:2}),/artık yok/);
 assert.equal(P.gold,400);assert.equal(P.inv.length,1);assert.equal(P.bazPending,undefined)
});
