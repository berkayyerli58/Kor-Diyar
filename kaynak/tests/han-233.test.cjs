const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {openHan}=require('../server/han.cjs'),{makeRoom}=require('../../oyun/sohbet.js');
const nonce=()=>crypto.randomUUID();
test('Escrow, price binding, overdraft and replay protection survive restart',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'han-')),file=path.join(dir,'db');
 let db=openHan(file);
 t.after(()=>{db.close();fs.rmSync(dir,{recursive:true,force:true})});
 const key=db.issue('Mert',100,0),a=db.login('Mert',key).id,b=db.login('Ada',db.issue('Ada',40,2)).id;
 const item=db.snapshot(a).bag[0].id;
 const post={mode:'sell',item,price:45,nonce:nonce()};
 assert.throws(()=>db.trade(b,post));
 for(const price of [0,-1,.2,'5',1000001])assert.throws(()=>db.trade(a,{...post,price}));
 db.trade(a,post);db.trade(a,post);
 assert.equal(db.snapshot(a).bag.length,0);
 const id=db.snapshot(b).shop[0].id;
 for(const price of [1,45])assert.throws(()=>db.trade(b,{mode:'buy',item:id,price,nonce:nonce()}));
 assert.throws(()=>db.trade(b,{mode:'cancel',item:id,nonce:nonce()}));
 db.trade(a,{mode:'cancel',item:id,nonce:nonce()});
 db.trade(a,{...post,price:25,nonce:nonce()});
 const buy={mode:'buy',item:db.snapshot(b).shop[0].id,price:25,nonce:nonce()};
 db.trade(b,buy);db.trade(b,buy);
 assert.throws(()=>db.trade(b,{...buy,nonce:nonce()}));
 db.trade(b,{mode:'wear',item,nonce:nonce()});
 db.win('fight',a,b);db.win('fight2',a,b);
 db.close();db=openHan(file);
 assert.equal(db.title(b),'Kızıl Kor');
 assert.equal(db.snapshot(a).hero.coins,125);assert.equal(db.snapshot(b).hero.coins,15);
 assert.equal(db.snapshot(b).history.length,1);assert.equal(db.snapshot(a).ranks[0].score,1);
});
test('Room authenticates characters, guild survives logout, duplicate sessions denied',()=>{
 const db=openHan(':memory:'),pass=db.issue('Berkay',110,1);
 let t=10000;const {handle}=makeRoom(()=>t,db),join={op:'join',name:'Berkay',pass};
 assert.ok(!handle({...join,pass:'wrong'}).token);
 const {token}=handle(join);assert.ok(token);assert.ok(!handle(join).token);
 const a=.36+7*Math.PI*2/9,pose={cls:'war',face:0,x:-70+14*Math.sin(a),z:30+14*Math.cos(a)};
 assert.equal(handle({token,op:'guild',name:'Gözcüler',pose}).social.guild,'Gözcüler');
 handle({op:'leave',token});t+=1000;
 const h=handle(join);assert.equal(h.social.guild,'Gözcüler');
 const r=handle({token:h.token,op:'han',mode:'view'});
 assert.equal(r.market.roster[0].lead,1);assert.ok(!JSON.stringify(r).includes(pass));db.close()
});
test('Rest layer releases both bones on interrupt and remains frame-rate independent',()=>{
 const THREE=require('three'),s=fs.readFileSync(path.join(__dirname,'../src/game_bekle.js'),'utf8');
 const {tick,undo}=new Function('kdRigBone',s.slice(s.indexOf('const kdRestMedia'))+';return {tick:kdRestTick,undo:kdRestUndo}')((o,n)=>o[n]);
 const run=(cls,hz)=>{
  const obj={id:17,Head:new THREE.Bone(),Spine2:new THREE.Bone()},actor={obj,an:{cur:{getClip:()=>({name:'idle'})}}};
  for(let i=0;i<hz*9.5;i++){undo(actor);tick(actor,cls,1/hz,true)}
  const angle=obj.Head.rotation.y;
  undo(actor);tick(actor,cls,.01,false);assert.ok(Math.abs(obj.Head.rotation.y)<1e-8);assert.ok(Math.abs(obj.Spine2.rotation.x)<1e-8);
  return angle
 };
 for(const c of ['war','mag','nin','spi'])assert.ok(Math.abs(run(c,30)-run(c,120))<1e-5);
 assert.ok(run('nin',60)<-.1);assert.ok(run('war',60)>.05)
});
