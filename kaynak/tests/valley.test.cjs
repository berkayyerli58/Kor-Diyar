const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../',f),'utf8');
const pre=read('base_pre.js'),maps=read('src/game_maps.js'),s=read('src/game_yelkor_starter.js');
const sample=new Function(pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'))+'\n'+read('src/yelkor_terrain.js')+`
const COL=[],ents=[];let walkable;
function deckY(x,z){for(const b of YELKOR_BRIDGES)if(Math.abs(x-b.cx)<=b.half&&Math.abs(z-b.z)<=b.w)return b.y0+b.rise*(1-((x-b.cx)/b.half)**2);return -1e9}
const isWater=(x,z,h)=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
`+read('src/navigation.js')+'\n'+maps.slice(maps.indexOf('let COLG=null'),maps.indexOf('window.__tele'))+
s.slice(s.indexOf('const HUNT_BANDS='),s.indexOf('const STARTER_MODELS='))+s.slice(s.indexOf('function huntBandAt'),s.indexOf('// Root-space combat'))+
`const DEF={monsters:{}},CFG={monsters:{}},YELKOR_ATLAS=[];
for(const [id,d] of Object.entries(YELKOR_STARTERS))DEF.monsters[id]=CFG.monsters[id]={...d};
`+s.slice(s.indexOf('const HUNT_POOL='),s.indexOf('function releaseHuntSlot'))+`
buildHuntCamps();
return {fields:YELKOR_FIELDS.slice(0,7),roads:YELKOR_ROADS,bridges:YELKOR_BRIDGES,slots:HUNT_SLOTS,walkable,pathDist,moveOk,findPath,losOk};
`)();
test('new branches join at both ends, all lanes walkable, all crossings open',()=>{
 const {roads,bridges,moveOk}=sample;
 assert.equal(bridges.length,4);
 for(const r of roads.slice(10)){
  for(const p of [r.points[0],r.points.at(-1)])assert.ok(roads.some(o=>o!==r&&o.points.some(q=>q.every((v,i)=>v===p[i]))),r.id);
  for(let i=1;i<r.points.length;i++){
   const [x,z]=r.points[i-1],[a,b]=r.points[i];assert.ok(moveOk(x,z,a,b),r.id+' '+i);
  }
 }
});
test('seven valley floors accessible, young creatures beside trails and clear of roads',()=>{
 const {fields,slots,pathDist,findPath,walkable,losOk}=sample;
 for(const f of fields){
  assert.ok(walkable(f.x,f.z),f.name);
  let x=-70,z=37;const route=findPath(x,z,f.x,f.z);assert.ok(route,f.name);
  for(const p of route){assert.ok(losOk(x,z,...p),f.name);[x,z]=p}
  assert.ok(Math.hypot(x-f.x,z-f.z)<3,f.name);
 }
 const early=slots.filter(v=>v.band<2),close=early.filter(v=>pathDist(...v.pos)<20);
 console.log('trail slots',close.length,early.length,'total',slots.length);
 assert.ok(early.length>=120&&close.length>=early.length*.85);
 assert.ok(early.every(v=>pathDist(...v.pos)>7));
});
test('invasion warning, two shared waves, captain and contribution reward, expiry',()=>{
 let t=3300000;
 const {handle}=require('../../oyun/sohbet.js').makeRoom(()=>t);
 const pose={x:-86,z:-111,cls:'war',face:0};
 const join=name=>handle({op:'join',name,pose});
 assert.equal(join('early').world.raid.wave,-1);t=3600000;
 const a=join('Ada'),b=join('Bora'),c=join('Cem');
 const hit=(p,w,i,d=5000)=>handle({op:'poll',token:p.token,pose,hits:[{x:-86,z:-111,key:'raid_3600000_'+w+'_'+i,damage:d}]}).world.raid;
 assert.equal(hit(a,2,0).wave,0);hit(b,0,0);hit(a,0,1);assert.equal(hit(b,0,2).wave,1);
 for(let i=0;i<4;i++)hit(a,1,i);
 const win=hit(a,2,0);assert.equal(win.wave,3);assert.ok(win.hero&&win.reward);
 assert.ok(hit(b,2,0).reward);assert.ok(!hit(c,0,0).reward);
 t=4500000;assert.equal(join('after').world.raid,null);
});
