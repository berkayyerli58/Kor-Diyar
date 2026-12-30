const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const src=read('src/game_yelkor_starter.js'),base=read('base_pre.js');
function game(){
 const P={x:0,z:0,lvl:1,exp:0,gold:0,mats:{},inv:[],eq:{},q:{act:{},done:[]}};
 const slots=[{id:'wrong',type:'fox',pos:[2,0]},{id:'rabbit',type:'vadi_manda',pos:[20,0]},{id:'other',type:'vadi_manda',pos:[40,0]}];
 const npc={id:'muhtar',x:-10,z:1},noop=()=>{},span={};
 const ctx={P,NPCS:[npc],now:10,HUNT_SLOTS:slots,YELKOR_STARTERS:{fox:{name:'Tilki',lvl:3},vadi_manda:{name:'Tavşan',lvl:2}},
  ZMAT:{vadi_manda:'hide'},...require('./denge-ortak.cjs'),KD_TUR_AD:{zirh:'Zırh',silah:'Silah',ayak:'Ayakkabı',kask:'Miğfer',kalkan:'Kalkan',bilezik:'Bilezik',kolye:'Kolye'},eq:{},KD_DUSME_LV:70,newItem:type=>({type,b:[]}),kdTagClassGear:noop,invFree:()=>9,itemName:i=>i.type+' +'+i.plus,STARTER_MODELS:new Map([['vadi_manda',{}],['fox',{}]]),QUEST_DEF:[],
  MATDEF:{pot_hp_m:{n:'İksir'},pot_mp_s:{n:'Mana'},hide:{n:'Deri'},upstone:{n:'Taş'}},atlasWay:null,started:true,DGS:{on:false},dead:false,PAUSED:false,PAUSED_LD:false,dash:null,
  navRegion:()=>'yelkor',nearNpc:()=>ctx.near,need:()=>220,log:noop,sfx:{up:noop,lvl:noop},save:noop,banner:noop,
  gainExp:x=>P.exp+=x,kdXpLimit:x=>x,refreshWins:noop,fmt:String,esc:String,renderTut:noop,renderSysBody:noop,renderQT:noop,
  TUTEL:{classList:{add:noop,remove:noop},querySelector:()=>span,addEventListener:(k,f)=>ctx.click=f},sysKind:'', $:()=>({hidden:true}),
  setTarget:noop,cancelCmd:()=>ctx.CMD=null,cmdNpc:n=>ctx.CMD={k:'npc',n},findPath:(x,z,a,b)=>[[a,b]]};
 for(const [id,name,lvl] of vm.runInNewContext(src.slice(src.indexOf('const HUNT_TYPES='),src.indexOf('const KD_WILDLIFE_SCALE'))+';HUNT_TYPES.map(([id,n,m,l])=>[id,n,l])'))ctx.YELKOR_STARTERS[id]={name,lvl};
 vm.createContext(ctx);
 vm.runInContext(base.slice(base.indexOf('const qDef=id=>'),base.indexOf('function renderQT()'))+src.slice(src.indexOf('const KD_AV_ZINCIR='),src.indexOf('window.__huntAudit=')),ctx);
 return ctx;
}
test('first hunt starts by itself, routes to the right animal and pays once on the spot',()=>{
 const g=game();g.renderTut();assert.equal(g.P.q.act.ys1,0);assert.equal(g.atlasWay.id,'rabbit');
 g.click({target:{closest:()=>true}});assert.equal(g.CMD.k,'move');assert.equal(g.CMD.path[0][0],16.5);
 g.HUNT_SLOTS[1].ent={dead:true};g.renderTut();assert.equal(g.atlasWay.id,'other');
 g.qEvent('kill','fox');assert.equal(g.P.q.act.ys1,0);
 g.qEvent('kill','vadi_manda',1);assert.equal(g.P.q.act.ys1,1);g.qTurn('ys1');assert.ok(!g.P.q.done.includes('ys1'));// tek av görevi bitirmez
 g.qEvent('kill','vadi_manda',4);g.renderTut();assert.match(g.TUTEL.innerHTML,/Ödülü al/);
 g.near=false;g.starterWalk();g.qTurn('ys1');assert.equal(g.P.gold,100);assert.equal(g.P.inv.length,0);
 g.renderTut();assert.equal(g.P.q.act.ys2,0);assert.match(g.TUTEL.innerHTML,/2\. görev/);assert.match(g.TUTEL.innerHTML,/\+0 Zırh/);
 g.qEvent('kill','vadi_manda',6);g.starterWalk();assert.deepEqual([g.P.inv[0].type,g.P.inv[0].plus,g.P.gold],['zirh',0,250]);
});
test('rewards alternate: weapon only at start, then armour, potions, bracelet, pure TP and shield, all +0',()=>{
 const g=game(),Q=vm.runInContext('STARTER_QUESTS',g),E=vm.runInContext('KD_GOREV_ESYA',g),r=i=>Q[i-1].rw,e=i=>E['ys'+i]?.[0];
 assert.deepEqual([e(1),e(2),e(3),e(4),e(5),e(6)],[undefined,'zirh',undefined,'bilezik',undefined,'kalkan']);
 assert.ok(r(3).pot>0&&r(3).gold>0);assert.equal(r(5).gold,0);assert.deepEqual({...r(5).mats},{});assert.ok(r(5).exp>0);
 assert.ok(Object.values(E).every(x=>x[1]===0));Q.forEach((q,i)=>{if(i)assert.ok(!(e(i)&&e(i+1)),q.id);assert.ok(q.n>=4&&q.n<=15,q.id);if(i)assert.ok(q.lvl>=Q[i-1].lvl)});
});
test('restored quests follow live targets, preserve custom map pins and respect clearing',()=>{
 const g=game();g.P.q.act.ys1=2;g.HUNT_SLOTS[1].ent={x:18,z:3};g.renderTut();assert.equal(g.atlasWay.x,18);
 const custom={id:'bridge'};g.atlasWay=custom;g.P.q.act.ys1=4;g.renderTut();assert.equal(g.atlasWay,custom);
 g.P.q.act.ys1=5;g.renderTut();assert.equal(g.atlasWay,custom);
});
test('leather objective follows actual stock, blocked paths and death do not start movement',()=>{
 const g=game();g.P.q.done=['ys1','ys2','ys3','ys4','ys5','ys6','ys7'];g.P.lvl=4;g.P.mats.hide=1;g.renderTut();assert.equal(g.P.q.act.ys8,1);assert.equal(g.atlasWay.id,'rabbit');
 g.findPath=()=>null;g.starterWalk();assert.equal(g.CMD,null);g.dead=true;g.P.mats.hide=4;g.starterWalk();assert.equal(g.CMD,null);assert.ok(!g.P.q.done.includes('ys8'));
 g.dead=false;g.renderTut();g.starterWalk();assert.ok(g.P.q.done.includes('ys8'));assert.equal(g.P.mats.hide,0);
});
test('nameplate diamonds identify only live and outstanding quest targets',()=>{
 const g=game(),e={starter:true,type:'vadi_manda'},q=g.starterNext();
 assert.equal(g.starterTarget(q,e),false);
 g.P.q.act.ys1=1;assert.equal(g.starterTarget(q,e),true);
 assert.equal(g.starterTarget(q,{...e,type:'fox'}),false);
 assert.equal(g.starterTarget(q,{...e,dead:true}),false);
 g.P.q.act.ys1=5;assert.equal(g.starterTarget(q,e),false);
});

test('Yelkor card distinguishes hunting, reward and training',()=>{
 const g=game();g.renderTut();
 assert.match(g.TUTEL.innerHTML,/Vadiye İlk Av/);assert.match(g.TUTEL.innerHTML,/avı sen başlat/);assert.match(g.TUTEL.innerHTML,/0\/5 · 100 akçe · 53 TP/);
 g.P.q.act.ys1=5;g.renderTut();assert.match(g.TUTEL.innerHTML,/Ödülü al/);assert.doesNotMatch(g.TUTEL.innerHTML,/Karta tıkla/);
 g.P.q.act={};g.P.q.done=['ys1','ys2','ys3'];g.YELKOR_STARTERS.vadi_manda.lvl=1;g.renderTut();assert.match(g.TUTEL.innerHTML,/Sv\. 2 için 220 TP kaldı/);assert.equal(g.P.q.act.ys4,undefined);
});
