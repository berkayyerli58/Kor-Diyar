require('./denge-ortak.cjs');const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../'+f),'utf8');
const pre=read('base_pre.js'),s=read('src/game_yelkor_starter.js'),maps=read('src/game_maps.js');
const math=pre.slice(pre.indexOf('function hash('),pre.indexOf('/* YELKOR_TERRAIN */'));
const definitions=s.slice(s.indexOf('const HUNT_BANDS='),s.indexOf('const STARTER_MODELS='));
const points=s.slice(s.indexOf('function huntBandAt'),s.indexOf('// Root-space combat'));
const camps=s.slice(s.indexOf('const HUNT_POOL='),s.indexOf('function releaseHuntSlot'));
const collisions=maps.slice(maps.indexOf('let COLG=null'),maps.indexOf('// ---- Tepegöz ve arenası'));
const ctx=vm.createContext({...KD_ORTAK,console,Math});
vm.runInContext(math+'\n'+read('src/yelkor_terrain.js')+'\n'+`
const COL=[],ents=[],SAFE={x:VILLAGE.x,z:VILLAGE.z,r:VILLAGE.r-4};let walkable;
function deckY(){return -1e9}
const isWater=(x,z,h)=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
`+read('src/navigation.js')+'\n'+collisions+'\n'+definitions+'\n'+points+'\nconst DEF={monsters:{}},CFG={monsters:{}},YELKOR_ATLAS=[],QUEST_DEF=[];for(const [id,c] of Object.entries(YELKOR_STARTERS)){DEF.monsters[id]={...c};CFG.monsters[id]={...c};}\n'+camps+'\nbuildHuntCamps()',ctx);
const result=vm.runInContext(`({bands:HUNT_BANDS.map((b,i)=>({min:b.min,max:b.max,camps:HUNT_CAMPS.filter(c=>c.band===i).length,slots:HUNT_SLOTS.filter(s=>s.band===i).length})),camps:HUNT_CAMPS.map(c=>c.slots.length),total:HUNT_SLOTS.length,valid:HUNT_SLOTS.every(s=>(+s.id.split('_')[2]>=KD_YOL_ILK[s.band]?huntYol:huntSafe)(s.band,...s.pos)&&huntBandAt(...s.pos)===s.band&&YELKOR_STARTERS[s.type].band===s.band),spaced:HUNT_SLOTS.every((s,i)=>HUNT_SLOTS.slice(i+1).every(t=>Math.hypot(s.pos[0]-t.pos[0],s.pos[1]-t.pos[1])>=3.4)),levels:[...new Set(HUNT_SLOTS.map(s=>YELKOR_STARTERS[s.type].lvl))].sort((a,b)=>a-b)})`,ctx);
console.log(result);assert.ok(result.camps.length>=128&&result.camps.length<=140,'yol sürüleri '+result.camps.length);assert.ok(result.camps.slice(0,74).every(n=>n%4===0&&n>=8));assert.ok(result.camps.slice(74).every(n=>n>=7),JSON.stringify(vm.runInContext('HUNT_CAMPS.slice(74).map(c=>[c.id,c.slots.length,[0,1,2,3].map(g=>c.slots.filter(s=>(+s.id.split("_")[3]>>2)===g).length)])',ctx)));assert.ok(vm.runInContext('HUNT_SLOTS.filter(s=>Math.hypot(s.pos[0]-70,s.pos[1]-45)<34).length>=12&&HUNT_SLOTS.every(s=>Math.hypot(s.pos[0]-YELKOR_SAFAK.x,s.pos[1]-YELKOR_SAFAK.z)>YELKOR_SAFAK.guven)',ctx),'Hisar yolunun boş kısmı dolu, Şafak Sırtı güvenli');assert.ok(result.total>=2000&&result.valid&&result.spaced);assert.deepEqual(Array.from(result.levels),Array.from({length:25},(_,i)=>i+1));
const defs=vm.runInContext('YELKOR_STARTERS',ctx);
for(const [id,d] of Object.entries(defs)){
 if(d.model.startsWith('kd_')){const model=fs.readFileSync(path.join(__dirname,'../../oyun/assets/meshy/'+(d.model==='kd_fox'?'red_fox':d.model.slice(3))+'.glb'));assert.equal(model.subarray(0,4).toString(),'glTF');assert.ok(model.length<(d.model==='kd_fox'?3300000:d.model.startsWith('kd_forest_')?2100000:1500000),id)}else{const model=JSON.parse(fs.readFileSync(path.join(__dirname,'../../oyun/assets/chars/'+d.model+'.json'),'utf8'));assert.ok(model.skins.length>0&&['idle','walk','run'].every(n=>model.animations.some(a=>a.name===n)),id);assert.ok(read('../ASSET_LICENSES.json').includes(d.model+'.json'),id)}
 if(d.lvl<=3)assert.equal(d.passive,true);
}
assert.equal(Object.values(defs).filter(d=>d.lvl===1).length,1);assert.ok(Object.values(defs).filter(d=>d.lvl===1).every(d=>d.model==='kd_rabbit'));assert.ok(Object.values(defs).every(d=>!['mutant','zombie','warrok','kd_cat_ginger','kd_cat_grey','kd_cat_goose','kd_horse_ivory','kd_horse_war','kd_lynxwolf','kd_wolf','kd_ram_regal','kd_ember'].includes(d.model)));
for(const id of ['kedi_sari','kedi_gri','kedi_kizil'])assert.equal(defs[id],undefined);
const questSrc=s.slice(s.indexOf('const KD_AV_ZINCIR='),s.indexOf('const starterMarker='));
vm.runInContext(questSrc,ctx);
assert.equal(vm.runInContext("starterPrereq({q:{done:[]}},'ys1')",ctx),true);
assert.equal(vm.runInContext("starterPrereq({q:{done:[]}},'ys2')",ctx),false);
assert.equal(vm.runInContext("starterPrereq({q:{done:['ys1']}},'ys2')",ctx),true);
assert.equal(vm.runInContext('STARTER_QUESTS.at(-1).lvl',ctx),25);
assert.ok(vm.runInContext('STARTER_QUESTS.filter(q=>q.ev==="kill").every(q=>HUNT_SLOTS.some(s=>s.type===q.t))',ctx));
assert.ok(read('src/game_yelkor.js').includes('!q.yelkorStarter'));
assert.ok(s.includes('if(!e.passive&&d<c.aggro')&&s.includes('hd>25')&&s.includes('!e.dg')&&s.includes('moveOk('));
const stream=s.slice(s.indexOf('let huntStreamT='),s.indexOf('syncCounts=function'));
vm.runInContext(`let now=100;const P={x:HUNT_SLOTS[0].pos[0],z:HUNT_SLOTS[0].pos[1]},DGS={on:false};
const d2=e=>Math.hypot(e.x-P.x,e.z-P.z);function releaseHuntSlot(s){ents.splice(ents.indexOf(s.ent),1);s.ent=null}
function spawnHuntSlot(s){const e={huntSlot:s,x:s.pos[0],z:s.pos[1],state:'idle'};s.ent=e;ents.push(e);return true}
`+stream+'\nfor(let i=0;i<30;i++)tickHuntStream(.23)',ctx);
assert.ok(vm.runInContext('ents.length>0&&ents.length<=76',ctx));
vm.runInContext('P.x=3000;P.z=0;tickHuntStream(.3)',ctx);
assert.equal(vm.runInContext('ents.length',ctx),0);
console.log('PASS: 74 separated camps, every level 1–25, safe slots and spacing, 22 quests, licensed models, stream cap and unload.');
const herds=vm.runInContext('HUNT_CAMPS',ctx);
const room=read('../oyun/sohbet.js');
const shared=Function(room.slice(room.indexOf('const KD_HERDS='),room.indexOf('function makeRoom('))+'return kdHerdLevel')();
const village=vm.runInContext('VILLAGE',ctx);
for(const camp of herds){
 const byRadius=camp.slots.map(slot=>{
  const [,band,ci,k]=slot.id.split('_').map(Number),c=defs[slot.type];
  const level=shared(band,ci,k);
  assert.equal(c.lvl,Math.abs(parseInt(level,10)),slot.id);
  assert.equal(['cig_tilkisi','kehribar_dis','tas_yele','gece_pencesi','orman_koru','lav_boynuz','ayaz_dis'].includes(slot.type),parseInt(level,10)<0,slot.id);
  return {kind:c.model,lvl:c.lvl,r:Math.hypot(slot.pos[0]-village.x,slot.pos[1]-village.z)};
 });
 // Bir küme tek türdür; yalnızca nadir hayvan aralarına karışabilir.
 for(const g of [0,1,2,3])assert.ok(new Set(byRadius.filter((_,i)=>(+camp.slots[i].id.split('_')[3])>>2===g).map(v=>v.kind)).size<=2,camp.id);
 // Her küme en çok dört hayvan; kümeler birbirinden ayrı durur.
 const packs=[0,1,2,3].map(g=>camp.slots.filter(s=>(+s.id.split('_')[3])>>2===g)).filter(p=>p.length);
 assert.ok(packs.every(p=>p.length<=4));
 for(let i=0;i<packs.length;i++)for(let j=i+1;j<packs.length;j++)for(const a of packs[i])for(const b of packs[j])assert.ok(Math.hypot(a.pos[0]-b.pos[0],a.pos[1]-b.pos[1])>(camp.patika?5:8),camp.id);
}
assert.ok(herds.some(camp=>[12,13,14,15].every(l=>camp.slots.some(s=>defs[s.type].lvl===l))));
assert.equal(new Set(herds.flatMap(c=>c.slots.map(s=>s.type))).size,Object.keys(defs).length);
