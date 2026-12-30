require('./denge-ortak.cjs');const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {makeRoom}=require('../../oyun/sohbet.js');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
function session(){
 let time=3000;const {handle}=makeRoom(()=>time),pose={x:0,z:0,face:0,cls:'war',lvl:10};
 function add(name,mod=false){
  const {id,token}=handle({op:'join',name,pose},mod,mod);
  return {id,do:(op='poll',to,kind,extra={})=>handle({op,pose,token,to:to?.id,kind,...extra})};
 }
 const a=add('Ay',true),b=add('Bora'),c=add('Kor');
 const tick=(ms=500)=>time+=ms;
 const accept=kind=>{tick(2500);assert.equal(a.do('invite',b,kind).error,null);assert.equal(b.do().social.invites[0].kind,kind);assert.equal(b.do('answer',a,kind,{accept:true}).error,null)};
 return {a,b,c,tick,accept};
}
test('friendship is bilateral, with no acceptance by another client and no stale identity after leave',()=>{
 const {a,b,c,tick}=session();a.do('invite',b,'friend');
 assert.ok(c.do('answer',a,'friend',{accept:true}).error);
 assert.ok(!a.do().players.some(v=>v.friend));b.do('answer',a,'friend',{accept:true});
 assert.ok(a.do().players.find(v=>v.id===b.id).friend);assert.ok(b.do().players.find(v=>v.id===a.id).friend);
 b.do('leave');tick();assert.ok(!a.do().players.some(v=>v.friend));
});
test('both hitters share one enlarged pool, guild remains separate, and solo party disbands',()=>{
 const {a,b,tick,accept}=session();accept('party');
 const hit=p=>p.do('poll',null,null,{hits:[{key:'hunt_0_0_0',damage:101,x:0,z:0}]}).world.state[0];
 assert.ok(!hit(a).credit);assert.equal(hit(b).share,.55);assert.equal(a.do().world.state[0].share,.55);
 tick();assert.match(a.do('guild',null,null,{name:'Yelkor'}).error,/Muhtar/);tick();assert.equal(a.do('guild',null,null,{name:'Yelkor',pose:{x:-82,z:37,face:0,cls:'war'}}).error,null);accept('guild');assert.equal(b.do().social.guild,'Yelkor');
 tick();b.do('quit',null,'party');assert.ok(!a.do().social.party);assert.equal(a.do().social.guild,'Yelkor');
});
test('duel uses consent and rejects the obsolete fixed damage packet',()=>{
 const {a,b,c,tick,accept}=session();accept('duel');
 assert.ok(a.do('strike',b).error);tick(3100);assert.ok(c.do('strike',b).error);
 assert.ok(a.do('strike',b).error);assert.ok(a.do().social.duel.key);
});
test('room GM moderation rejects ordinary users, mutes expire, events and announcements expire',()=>{
 const {a,b,c,tick}=session();for(const op of ['announce','kick','silence','event']){assert.ok(b.do(op,c,null,{body:'x',moderator:true}).error);tick()}
 a.do('announce',null,null,{body:'Deneme'});assert.equal(c.do().social.notice.body,'Deneme');
 tick();a.do('event');assert.ok(c.do().social.event);tick();a.do('silence',b);
 const send=()=>b.do('send',{id:''},null,{body:'selam'});assert.ok(send().error);
 for(let i=0;i<11;i++){tick(55000);a.do();b.do();c.do()}
 assert.equal(send().error,null);assert.ok(!c.do().social.event);assert.equal(c.do().social.notice,null);
 a.do('kick',c);assert.ok(c.do().kicked);
});
test('boss damage table excludes overkill and broadcasts respawn',()=>{
 const {a,b,c,tick}=session();
 const hit=(p,damage)=>p.do('poll',null,null,{hits:[{key:'chief0',x:1,z:1,damage}]});
 assert.equal(hit(a,1200).world.state[0].hp,2200);assert.ok(hit(b,5000).world.state[0].credit);
 assert.match(c.do().social.report.body,/1. Bora 2200 · 2. Ay 1200/);
 for(let i=0;i<18;i++){tick(50000);c.do()}
 assert.match(c.do().social.report.body,/yeniden doğdu/);
});
const src=read('src/game_chat.js'),ctx={};vm.runInNewContext(src.slice(src.indexOf('function kdJournal('),src.indexOf('let kdRoomEvent=')),ctx);
test('rare set and allocated points apply; removed Kor Ruhu refunds its stones once',()=>{
 const p={eq:{silah:{r:3,tier:2},zirh:{r:4,tier:2}}},j=ctx.kdJournal(p);j.stats=[1,2,4,1,0,5];j.rank=4;j.spirit=0;
 {
  const s={atk:0,def:0,crit:0,aspd:0,leech:0};ctx.kdProgressBonus(p,s);
  for(const [k,v] of Object.entries({atk:5,def:6,crit:.6,aspd:1,leech:0,reduce:.1,pierce:.12,ort:.05,dropb:.4,hp:14,dodge:.5}))assert.ok(Math.abs(s[k]-v)<1e-9,k);
 }
 p.mats={upstone:1};ctx.kdRetireOld(p);assert.equal(p.mats.upstone,13);ctx.kdRetireOld(p);assert.equal(p.mats.upstone,13);
});
test('saldırı: savaşçıda Güç, büyücüde Zekâ; efsun puanı aynı sayılır; eski büyücü puanı bir kez iade',()=>{
 const f=(cls,stats,ek={})=>{const s={atk:0,def:0,crit:0,aspd:0,mp:0,...ek},p={cls,eq:{}};ctx.kdJournal(p).stats=stats;ctx.kdProgressBonus(p,s);return s};
 assert.equal(f('war',[10,0,0,0,10,0]).atk,10);assert.equal(f('mag',[0,0,0,0,10,0]).atk,10);assert.equal(f('mag',[10,0,0,0,0,0]).atk,3);
 assert.equal(f('war',[0,0,0,0,0,0],{guc:7}).atk,7);assert.equal(f('war',[0,0,0,0,0,0],{zeka:7}).atk,0);assert.equal(f('spi',[0,0,0,0,0,0],{zeka:7}).atk,7);
 const m={cls:'mag',eq:{},korJournal:{kills:0,stats:[9,1,0,0,5,0]}};ctx.kdRetireOld(m);assert.equal(m.korJournal.stats.join(),'0,1,0,0,0,0');m.korJournal.stats[4]=8;ctx.kdRetireOld(m);assert.equal(m.korJournal.stats[4],8);
 const w={cls:'war',eq:{},korJournal:{kills:0,stats:[9,1,0,0,5,0]}};ctx.kdRetireOld(w);assert.equal(w.korJournal.stats[0],9);
});
test('five bosses use distinct walkable terrain in their level bands',()=>{
 const s=read('src/game_yelkor_starter.js'),pre=read('base_pre.js'),maps=read('src/game_maps.js');
 const world=vm.createContext({...KD_ORTAK,console,Math});
 vm.runInContext(pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'))+'\n'+read('src/yelkor_terrain.js')+`
 const COL=[],ents=[],SAFE={x:VILLAGE.x,z:VILLAGE.z,r:96};let walkable;
 function deckY(){return -1e9}
 const isWater=(x,z,h)=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
 `+read('src/navigation.js')+'\n'+maps.slice(maps.indexOf('let COLG=null'),maps.indexOf('// ---- Tepegöz ve arenası'))+
 s.slice(s.indexOf('const HUNT_BANDS='),s.indexOf('const STARTER_MODELS='))+s.slice(s.indexOf('function huntBandAt'),s.indexOf('// Root-space combat'))+
 `const DEF={monsters:{}},CFG={monsters:{}},YELKOR_ATLAS=[],now=0;
 for(const [id,c] of Object.entries(YELKOR_STARTERS))DEF.monsters[id]=CFG.monsters[id]={...c};
 function spawnMob(type,guard,x,z){const e={type,x,z,obj:{scale:{setScalar(){}}}};ents.push(e);return e}
 `+s.slice(s.indexOf('const HUNT_POOL='),s.indexOf('function releaseHuntSlot'))+s.slice(s.indexOf('const kdBossSites='),s.indexOf('function kdBossSlam'))+'\nbuildHuntCamps();kdPlaceBosses();kdPlaceBosses()',world);
 assert.equal(vm.runInContext('ents.length',world),5);
 assert.ok(vm.runInContext('ents.every(e=>huntSafe(e.chief.band,e.x,e.z))',world));
});
test('GM can hide the model and summon only after the player accepts',()=>{
 const {a,b,tick}=session();assert.ok(b.do('hide').error);a.do('hide');assert.ok(!b.do().world.peers.some(v=>v.id===a.id));
 tick();assert.equal(a.do('summon',b).error,null);assert.ok(!b.do().social.travel);
 assert.deepEqual(b.do('answer',a,'summon',{accept:true}).social.travel,{x:0,z:0});
 assert.ok(!b.do().social.travel);
});
test('retired bank returns its balance once and clears self-claimed titles',()=>{
 const p={gold:100,title:'Efsane',korJournal:{kills:900,stats:[0,0,0],spirit:-1,rank:1,bank:70}};
 assert.equal(ctx.kdRetireOld(p),70);assert.equal(p.gold,170);assert.equal(p.title,'');assert.equal(ctx.kdRetireOld(p),0);assert.equal(p.gold,170);
 const q={gold:1,title:'Bey',titleBy:'Bey'};ctx.kdRetireOld(q);assert.equal(q.title,'Bey');
});
test('only the founder leads a party, chooses the share; only members who took part recently are paid',()=>{
 const {a,b,c,tick,accept}=session();accept('party');tick(2500);
 let p=b.do().social.party;assert.equal(p.leader,a.id);assert.equal(p.members.length,2);assert.equal(p.share,'lvl');
 assert.match(b.do('invite',c,'party').error,/lider/);tick(2500);assert.match(b.do('pshare',null,null,{v:'eq'}).error,/lider/);tick();
 assert.equal(a.do('invite',c,'party').error,null);tick();assert.equal(c.do('answer',a,'party',{accept:true}).error,null);tick();
 assert.equal(a.do('pshare',null,null,{v:'eq'}).error,null);tick();b.do();c.do();
 b.do('poll',null,null,{hits:[{key:'hunt_0_0_1',damage:1,x:0,z:0}]});c.do('poll',null,null,{pose:{x:0,z:0,face:0,cls:'spi',lvl:10,destek:1}});
 const s=a.do('poll',null,null,{hits:[{key:'hunt_0_0_0',damage:500,x:0,z:0}]}).world.state.find(q=>q.key==='hunt_0_0_0');
 assert.ok(s.credit&&s.own);assert.ok(Math.abs(s.share-1.15/3)<.002);
 const al=p=>p.do().world.state.find(q=>q.key==='hunt_0_0_0'),q=al(b);assert.ok(!q.credit&&!q.own);assert.equal(q.share,s.share);assert.equal(al(b).share,undefined,'one payment');assert.equal(al(c).share,s.share);
 for(let i=0;i<35;i++){tick(1000);b.do();c.do();a.do()}b.do('poll',null,null,{hits:[{key:'hunt_0_1_0',damage:500,x:0,z:0}]});assert.equal(a.do().world.state.find(q=>q.key==='hunt_0_1_0').share,undefined,'idle members take nothing');
 tick();assert.ok(b.do('pkick',c).error);tick();assert.equal(a.do('pkick',c).error,null);assert.equal(c.do().social.party,null);
 tick();a.do('quit',null,'party');assert.equal(b.do().social.party,null);
});

test('every playable class, Ninja included, has a room position and can duel; refusals name the real reason',()=>{
 const cls=[...read('src/game_cls.js').match(/KD_PLAYABLE_CLASSES=Object\.freeze\(\[([^\]]+)\]/)[1].matchAll(/'(\w+)'/g)].map(m=>m[1]);assert.ok(cls.includes('nin'));
 for(const x of cls)for(const y of cls){
  let time=3000;const {handle}=makeRoom(()=>time),P=(c,z)=>({x:0,z,face:0,cls:c,lvl:10}),a=handle({op:'join',name:'Ay',pose:P(x,0)}),b=handle({op:'join',name:'Bora',pose:P(y,9)});
  const go=(p,op,to,z,c,kind='duel',extra={})=>{time+=1250;return handle({op,token:p.token,to,kind,pose:P(c,z),...extra})};
  assert.equal(go(a,'poll',undefined,0,x).world.peers.length,1,x+' sees '+y);
  assert.equal(go(a,'invite',b.id,0,x).error,null);assert.equal(go(b,'answer',a.id,9,y,'duel',{accept:true}).error,null,x+' vs '+y);
  assert.ok(go(a,'poll',undefined,0,x).social.duel);
 }
 let time=3000;const {handle}=makeRoom(()=>time),P=z=>({x:0,z,face:0,cls:'nin',lvl:10}),a=handle({op:'join',name:'Ay',pose:P(0)}),b=handle({op:'join',name:'Bora',pose:P(40)});
 time+=2500;handle({op:'invite',token:a.token,to:b.id,kind:'duel',pose:P(0)});time+=500;assert.ok(handle({op:'answer',token:b.token,to:a.id,kind:'duel',accept:true,pose:P(40)}).social.duel.key);
});
