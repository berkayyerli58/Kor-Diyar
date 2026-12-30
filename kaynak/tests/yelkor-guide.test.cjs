const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const src=read('src/game_yelkor_starter.js'),base=read('base_pre.js');
function game(){
 const P={x:0,z:0,lvl:1,exp:0,gold:0,mats:{},inv:[],eq:{},q:{act:{},done:[]}};
 const slots=[{id:'wrong',type:'fox',pos:[2,0]},{id:'rabbit',type:'vadi_manda',pos:[20,0]},{id:'other',type:'vadi_manda',pos:[40,0]}];
 const npc={id:'muhtar',x:-10,z:1},noop=()=>{},span={};
 const ctx={P,NPCS:[npc],now:10,HUNT_SLOTS:slots,YELKOR_STARTERS:{fox:{name:'Tilki',lvl:3},vadi_manda:{name:'Tavşan',lvl:2}},
  ZMAT:{vadi_manda:'hide'},...require('./denge-ortak.cjs'),KD_TUR_AD:{zirh:'Zırh',silah:'Silah',ayak:'Ayakkabı',kask:'Miğfer',bilezik:'Bilezik',kolye:'Kolye'},eq:{},KD_DUSME_LV:70,newItem:type=>({type,b:[]}),kdTagClassGear:noop,invFree:()=>9,itemName:i=>i.type+' +'+i.plus,STARTER_MODELS:new Map([['vadi_manda',{}],['fox',{}]]),QUEST_DEF:[],
  MATDEF:{pot_hp_m:{n:'İksir'},upstone:{n:'Taş'}},atlasWay:null,started:true,DGS:{on:false},dead:false,PAUSED:false,PAUSED_LD:false,dash:null,
  navRegion:()=>'yelkor',nearNpc:()=>ctx.near,need:()=>220,log:noop,sfx:{up:noop,lvl:noop},save:noop,banner:noop,
  gainExp:x=>P.exp+=x,kdXpLimit:x=>x,refreshWins:noop,fmt:String,esc:String,renderTut:noop,renderSysBody:noop,renderQT:noop,
  TUTEL:{classList:{add:noop,remove:noop},querySelector:()=>span,addEventListener:(k,f)=>ctx.click=f},sysKind:'', $:()=>({hidden:true}),
  setTarget:noop,cancelCmd:()=>ctx.CMD=null,cmdNpc:n=>ctx.CMD={k:'npc',n},findPath:(x,z,a,b)=>[[a,b]]};
 for(const [id,name,lvl] of vm.runInNewContext(src.slice(src.indexOf('const HUNT_TYPES='),src.indexOf('const KD_WILDLIFE_SCALE'))+';HUNT_TYPES.map(([id,n,m,l])=>[id,n,l])'))ctx.YELKOR_STARTERS[id]={name,lvl};
 vm.createContext(ctx);
 vm.runInContext(base.slice(base.indexOf('const qDef=id=>'),base.indexOf('function renderQT()'))+src.slice(src.indexOf('const STARTER_QUESTS='),src.indexOf('window.__huntAudit=')),ctx);
 return ctx;
}
test('first hunt routes to the right animal, returns to Tolun and grants rewards only once',()=>{
 const g=game();g.renderTut();g.click({target:{closest:()=>true}});assert.equal(g.CMD.n.id,'muhtar');
 g.qAccept('ys1');assert.equal(g.P.q.act.ys1,undefined);
 g.near=true;g.qAccept('ys1');assert.equal(g.atlasWay.id,'rabbit');
 g.starterWalk();assert.equal(g.CMD.k,'move');assert.equal(g.CMD.path[0][0],16.5);
 g.HUNT_SLOTS[1].ent={dead:true};g.renderTut();assert.equal(g.atlasWay.id,'other');
 g.qEvent('kill','fox');assert.equal(g.P.q.act.ys1,0);
 g.qEvent('kill','vadi_manda',4);g.renderTut();assert.equal(g.atlasWay.id,'muhtar');
 g.starterWalk();assert.equal(g.CMD.k,'npc');
 g.near=false;g.qTurn('ys1');assert.equal(g.P.gold,0);
 g.near=true;g.qTurn('ys1');g.qTurn('ys1');assert.equal(g.P.gold,240);assert.equal(g.P.mats.pot_hp_m,3);assert.equal(g.atlasWay,null);
 g.P.lvl=1;g.renderTut();assert.match(g.TUTEL.innerHTML,/2\. görev/);assert.match(g.TUTEL.innerHTML,/\+1 Zırh/);
});
test('restored quests follow live targets, preserve custom map pins and respect clearing',()=>{
 const g=game();g.P.q.act.ys1=2;g.HUNT_SLOTS[1].ent={x:18,z:3};g.renderTut();assert.equal(g.atlasWay.x,18);
 const custom={id:'bridge'};g.atlasWay=custom;g.P.q.act.ys1=4;g.renderTut();assert.equal(g.atlasWay,custom);
 g.starterWalk();assert.equal(g.atlasWay.id,'muhtar');g.atlasWay=null;g.renderTut();assert.equal(g.atlasWay,null);
});
test('leather objective follows actual stock, blocked paths and death do not start movement',()=>{
 const g=game();g.P.q.done=['ys1','ys2'];g.P.lvl=4;g.P.mats.hide=3;g.near=true;g.qAccept('ys3');assert.equal(g.atlasWay.id,'muhtar');
 g.P.mats.hide=1;g.renderTut();assert.equal(g.P.q.act.ys3,1);assert.equal(g.atlasWay.id,'rabbit');
 g.findPath=()=>null;g.starterWalk();assert.equal(g.CMD,null);g.dead=true;g.P.mats.hide=3;g.starterWalk();assert.equal(g.CMD,null);
});
test('nameplate diamonds identify only live and outstanding quest targets',()=>{
 const g=game(),e={starter:true,type:'vadi_manda'},q=g.starterNext();
 assert.equal(g.starterTarget(q,e),false);
 g.P.q.act.ys1=1;assert.equal(g.starterTarget(q,e),true);
 assert.equal(g.starterTarget(q,{...e,type:'fox'}),false);
 assert.equal(g.starterTarget(q,{...e,dead:true}),false);
 g.P.q.act.ys1=4;assert.equal(g.starterTarget(q,e),false);
});

test('Yelkor card distinguishes talking, hunting, reward and unavailable targets',()=>{
 const g=game();g.renderTut();
 assert.match(g.TUTEL.innerHTML,/Vadiye İlk Av/);
 assert.match(g.TUTEL.innerHTML,/<strong>Muhtar Tolun<\/strong>/);
 assert.match(g.TUTEL.innerHTML,/konuşma açılır/);
 assert.match(g.TUTEL.innerHTML,/240 akçe · 88 TP/);
 g.P.q.act.ys1=1;g.renderTut();assert.match(g.TUTEL.innerHTML,/avı sen başlat/);
 g.P.q.act.ys1=4;g.renderTut();assert.match(g.TUTEL.innerHTML,/Muhtar’a dön/);
 g.NPCS.length=0;g.renderTut();assert.doesNotMatch(g.TUTEL.innerHTML,/data-hunt-walk|Karta tıkla/);
});
