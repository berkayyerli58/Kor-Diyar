const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ids=['demirci','tuccar','simyaci','silahci','zirhci','depocu','muhtar','ustasi','seyis0','isinlayici1','seyis'];
const NPCS=ids.map(id=>({id,x:3000,z:0,f:0})),VILLAGE={x:-70,z:30},ents=[{kind:'mob'},{kind:'boss'},{kind:'stone'},{kind:'mob',dg:1}];
const ctx={Math,NPCS,VILLAGE,ents,ANG:(r,t)=>[VILLAGE.x+r*Math.sin(t),VILLAGE.z+r*Math.cos(t)],buildVillage(){},syncCounts(){},spawnBoss:t=>({type:t}),removeEnt:e=>ents.splice(ents.indexOf(e),1),qAccept(){},renderSysBody(){},renderTut(){},window:{}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/game_yelkor.js'),'utf8'),ctx);
for(const n of NPCS.slice(0,8)){const dx=VILLAGE.x-n.x,dz=VILLAGE.z-n.z;assert.ok(Math.abs(Math.hypot(dx,dz)-14)<.01);assert.ok(Math.abs(Math.sin(n.f)-dx/14)<.01);assert.ok(Math.abs(Math.cos(n.f)-dz/14)<.01)}
assert.ok(NPCS.slice(0,8).every(n=>NPCS.slice(0,8).filter(m=>m!==n).every(m=>Math.hypot(m.x-n.x,m.z-n.z)>8)));
const stable=NPCS.find(n=>n.id==='seyis0');assert.ok(Math.hypot(stable.x-VILLAGE.x,stable.z-VILLAGE.z)>40);assert.ok(Math.hypot(stable.x-VILLAGE.x,stable.z-VILLAGE.z)<90);
const local=vm.runInContext("yelkorStableLocal(NPCS.find(n=>n.id==='seyis0').x,NPCS.find(n=>n.id==='seyis0').z)",ctx);assert.ok(Math.abs(local[0]+8)<.01&&Math.abs(local[1]+7)<.01);
assert.equal(NPCS.find(n=>n.id==='seyis').x,3000,'Karataş stable unchanged');
ctx.syncCounts();assert.equal(ents.length,1);assert.equal(ents[0].dg,1);
assert.equal(ctx.spawnBoss('alkarisi'),null);assert.equal(ctx.spawnBoss('zindan').type,'zindan');
console.log('PASS: plaza NPC positions and facing, stable placement, no roaming spawns, dungeon content preserved.');

const city=fs.readFileSync(path.join(__dirname,'../src/game_city.js'),'utf8');assert.ok(!city.includes("['han',")&&!city.includes("addNpc('hanci'")&&city.includes("addNpc('seyis0'"));
for(const file of ['game_city.js','game_city2.js','game_city3.js'])assert.ok(!fs.readFileSync(path.join(__dirname,'../src',file),'utf8').includes('B.han'));
console.log('PASS: Yelkor inn footprint and innkeeper removed; stable and groom remain.');
