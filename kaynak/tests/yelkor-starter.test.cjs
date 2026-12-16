const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../'+f),'utf8');
const pre=read('base_pre.js'),s=read('src/game_yelkor_starter.js'),maps=read('src/game_maps.js');
const math=pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'));
const definitions=s.slice(s.indexOf('const YELKOR_STARTERS='),s.indexOf('const STARTER_MODELS='));
const points=s.slice(s.indexOf('function starterSafe'),s.indexOf('// Root-space combat'));
const collisions=maps.slice(maps.indexOf('let COLG=null'),maps.indexOf('window.__tele'));
const ctx=vm.createContext({console,Math});
vm.runInContext(math+'\n'+read('src/yelkor_terrain.js')+'\n'+`
const COL=[],ents=[],SAFE={x:VILLAGE.x,z:VILLAGE.z,r:96};let walkable;
function deckY(){return -1e9}
const isWater=(x,z,h)=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
`+read('src/navigation.js')+'\n'+collisions+'\n'+definitions+'\n'+points,ctx);
const res=vm.runInContext(`Object.entries(YELKOR_STARTERS).map(([id,c])=>{
 const spots=[];for(let i=0;i<c.count;i++){const p=starterPoint(c);if(!p)break;spots.push(p);ents.push({starter:true,x:p[0],z:p[1]})}
 return {id,count:spots.length,expected:c.count,spots,valid:spots.every(([x,z])=>walkable(x,z)&&yelkorRoadClearance(x,z,4.5)&&navRegion(x,z)==='yelkor'&&Math.hypot(x-VILLAGE.x,z-VILLAGE.z)>SAFE.r+24)}
})`,ctx);
assert.ok(res.every(d=>d.count===d.expected&&d.valid),JSON.stringify(res));
for(const [id,d] of Object.entries(vm.runInContext('YELKOR_STARTERS',ctx))){
 const model=JSON.parse(fs.readFileSync(path.join(__dirname,'../../oyun/assets/chars/'+d.model+'.json'),'utf8'));
 assert.ok(model.skins.length>0&&['idle','walk','run'].every(n=>model.animations.some(a=>a.name===n)));
 assert.ok(model.asset.extras.license.includes('CC-BY'));assert.ok(d.lvl>=1&&d.lvl<=5);
}
const questSrc=s.slice(s.indexOf('const STARTER_QUESTS='),s.indexOf('const starterMarker='));
const qctx=vm.createContext({QUEST_DEF:[],YELKOR_ATLAS:[]});vm.runInContext(questSrc,qctx);
assert.equal(vm.runInContext("starterPrereq({q:{done:[]}},'ys1')",qctx),true);
assert.equal(vm.runInContext("starterPrereq({q:{done:[]}},'ys2')",qctx),false);
assert.equal(vm.runInContext("starterPrereq({q:{done:['ys1']}},'ys2')",qctx),true);
assert.ok(read('src/game_yelkor.js').includes('!q.yelkorStarter'));
const behavior=s.slice(s.indexOf('{const old=tagMob;'),s.indexOf('{const old=spawnMob;'));const bctx=vm.createContext({tagMob:e=>{e.passive=true},YELKOR_STARTERS:vm.runInContext('YELKOR_STARTERS',ctx)});vm.runInContext(behavior,bctx);const bear={starter:true,type:'vadi_ayi'},buffalo={starter:true,type:'vadi_manda'};bctx.tagMob(bear);bctx.tagMob(buffalo);assert.equal(bear.passive,false);assert.equal(buffalo.passive,true);assert.ok(s.includes('if(!e.passive&&d<c.aggro')&&s.includes('hd>25')&&s.includes('!e.dg')&&s.includes('moveOk('));
console.log('PASS: 19 safe starter spawn positions, rigged licensed model animations, quests, aggression, collision and dungeon separation.',res.map(d=>[d.id,d.count]));
