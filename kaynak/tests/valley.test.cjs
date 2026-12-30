require('./denge-ortak.cjs');const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'../',f),'utf8');
const pre=read('base_pre.js'),maps=read('src/game_maps.js'),s=read('src/game_yelkor_starter.js');
const sample=new Function(pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'))+'\n'+read('src/yelkor_terrain.js')+`
const COL=[],ents=[];let walkable;
function deckY(x,z){for(const b of YELKOR_BRIDGES)if(Math.abs(x-b.cx)<=b.half&&Math.abs(z-b.z)<=b.w)return b.y0+b.rise*(1-((x-b.cx)/b.half)**2);return -1e9}
const isWater=(x,z,h)=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
`+read('src/navigation.js')+'\n'+maps.slice(maps.indexOf('let COLG=null'),maps.indexOf('// ---- Tepegöz ve arenası'))+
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
  for(const p of [r.points[0],r.points.at(-1)])if(r.id!=='safak'||p!==r.points[0])assert.ok(roads.some(o=>o!==r&&o.points.some(q=>q.every((v,i)=>v===p[i]))),r.id);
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
 assert.ok(early.length>=120&&close.length>=early.length*.6);
 assert.ok(early.every(v=>pathDist(...v.pos)>(+v.id.split('_')[2]>=(v.band?8:20)?2:v.id.match(/^hunt_0_([89]|1\d)_/)?4:7)));
});

test('no timed raid or raid rewards remain in the room',()=>{
 for(const time of [3300000,3600000,4500000]){
  const {handle}=require('../../oyun/sohbet.js').makeRoom(()=>time);
  const pose={x:-86,z:-111,cls:'war',face:0};
  const a=handle({op:'join',name:'Ada',pose});
  assert.equal(a.world.raid,undefined);
  const r=handle({op:'poll',token:a.token,pose,hits:[{x:-86,z:-111,key:'raid_3600000_0_0',damage:5000}]});
  assert.equal(r.world.raid,undefined);assert.ok(!JSON.stringify(r.world).includes('raid_'));
 }
});
