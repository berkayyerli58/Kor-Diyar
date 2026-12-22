const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const base=src('base_pre.js'),starter=src('src/game_yelkor_starter.js');
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const sites=Function(part(starter,'const kdKorSites','function kdPlaceKor')+'return kdKorOutposts')();
test('all twenty-seven stones replicate damage, credit only once per contributor and respect cooldown',()=>{
 assert.deepEqual([...new Set(sites.map(s=>s[2]))].sort((a,b)=>a-b),[3,5,8,10,13,15,18,20,25]);
 for(const [key,,,name,,,hp,cd] of sites){
  const {handle}=require('../../oyun/sohbet.js').makeRoom(()=>1500000);
  const pose={x:80,z:168,cls:'war',face:0};
  const join=name=>handle({op:'join',name,pose}).token;
  const a=join('Ada'),b=join('Bora');
  const hit=(token,d)=>handle({op:'poll',token,pose,hits:d?[{key,x:80,z:168,damage:d}]:[]}).world.state.find(f=>f.key===key);
  assert.equal(hit(a,100).hp,hp-100,name);assert.equal(hit(b).hp,hp-100);
  let end;for(let n=hp-100;n>0;n-=5000)end=hit(b,Math.min(n,5000));
  assert.equal(end.remaining,cd*1000);assert.ok(end.credit);assert.ok(hit(a).credit);
  assert.ok(!hit(a).credit&&!hit(b).credit);
 }
});
test('stone loot includes exactly one chest and enough material for a forge attempt',()=>{
 const spawn=[],ZT=['claw','hide','bone','shade','frost'];
 const kill=Function('kill','spawnDrop','cfgOf','ZT',part(starter,'{const old=kill;kill=function(e)','function starterMove')+'return kill')(e=>e.dead=true,d=>spawn.push(d),e=>e,ZT);
 for(const [korKey,,lvl] of sites){
  const e={korKey,lvl,x:0,z:0};kill(e);kill(e);
  assert.deepEqual(spawn.splice(0),[{kind:'mat',id:ZT[Math.ceil(lvl/5)-1],q:lvl>15?4:2},{kind:'mat',id:'chest_kor',q:1}]);
 }
});
test('last wave of higher tier stones has one elite, repeat ticks do not spawn more',()=>{
 const mobs=[];
 const waves=Function('spawnMob','cfgOf','walkable','ringFx','THREE','H','log',part(starter,'function kdKorWaves','MATDEF.chest_kor=')+'return kdKorWaves')(
 ()=>{const m={maxhp:100,obj:{scale:{multiplyScalar(){}}},an:{once(){}}};mobs.push(m);return m},e=>e,()=>true,()=>{},{Color:class{getHex(){return 0}}},()=>0,()=>{});
 const e={hp:20,maxhp:100,lvl:15,waveDone:0,waves:3,gCount:2,x:0,z:0};waves(e);waves(e);
 assert.equal(mobs.length,6);assert.equal(mobs.filter(m=>m.elite).length,1);assert.equal(mobs[4].hp,160);
});
test('Z picks rare loot first and respects distance',()=>{
 const picks=[];
 const pick=Function('DROPS','pickDrop','loot','P','drank','log','dead',part(base,'function pickNear','function tickDrops')+'return pickNear')(
 [1,4,3].map(d=>({d,x:d===4?6:1,z:0})),o=>picks.push(o.d),()=>({pickRange:3}),{x:0,z:0},d=>d,()=>{},false);
 pick();assert.deepEqual(picks,[3,1]);
});
function forge(plus,roll){
 const it={type:'silah',tier:0,plus},P={gold:100000,mats:{upstone:4,claw:8,protect:1,luck:1}};
 const nodes={},$=k=>nodes[k]??={style:{},classList:{add(){},remove(){}}};
 const ctx={$,P,CFG:{upgrade:Function('return '+part(base,'upgrade:{chance:', '},').slice(8)+'}')()},getSel:()=>it,slotHTML:String,itemName:()=> 'Kılıç',plusCol:String,esc:String,itemStat:i=>i.plus,fmt:String,TYPES:{silah:{sl:'Saldırı'}},MATDEF:{upstone:{},claw:{}},nearNpc:()=>true,clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),Math:{...Math,min:Math.min,random:()=>roll},sfx:{up(){}},confirm:()=>false};
 for(const key of ['save','qEvent','calc','tone','setTimeout','refreshWins2','banner'])ctx[key]=()=>{};
 const api=Function(...Object.keys(ctx),part(base,'const ZT=','function lvlMult')+part(base,'function kdForgeChance','function refreshWins2')+'return {renderUp,doUp} ')(...Object.values(ctx));
 api.renderUp();return {it,P,$,...api};
}
test('forge +9 finishes and saves without another attempt, no cost on cancelled destruction',()=>{
 const {it,P,$,doUp}=forge(8,0);
 $('#upGo').onclick();assert.equal(P.gold,100000);
 $('#upLuck').checked=true;$('#upLuck').onchange();assert.equal($('#upOdds').textContent,'%25');
 $('#upProt').checked=true;$('#upGo').onclick();assert.equal(it.plus,9);
 assert.equal(P.gold,40000);assert.equal(P.mats.upstone,2);assert.equal(P.mats.claw,4);
 assert.match($('#upBd').innerHTML,/En yüksek/);doUp();assert.equal(P.gold,40000);
});
test('protect consumes one charm on failed risky upgrade and keeps item',()=>{
 const {it,P,$}=forge(5,.99);$('#upProt').checked=true;$('#upGo').onclick();
 assert.equal(it.plus,5);assert.equal(P.mats.protect,0);assert.equal(P.mats.luck,1);
});
test('twenty-seven separate Kor sites use walkable ground off roads and fixed respawn locations',()=>{
 const maps=src('src/game_maps.js');
 const create=Function(part(base,'function hash(','/* YELKOR_TERRAIN */')+src('src/yelkor_terrain.js')+`
 const COL=[],ents=[];let walkable;
 function deckY(x,z){for(const b of YELKOR_BRIDGES)if(Math.abs(x-b.cx)<=b.half&&Math.abs(z-b.z)<=b.w)return b.y0+b.rise*(1-((x-b.cx)/b.half)**2);return -1e9}
 const isWater=(x,z,h)=>Math.abs(x-riverX(z))<30&&h<waterY(z)+.25;
 `+src('src/navigation.js')+part(maps,'let COLG=null','// ---- Tepegöz ve arenası')+part(starter,'const HUNT_BANDS=','const STARTER_MODELS=')+part(starter,'function huntBandAt','// Root-space combat')+
 `const DEF={monsters:{}},CFG={monsters:{},stones:{}},YELKOR_ATLAS=[],SEALDEF={s1:{shape:'cluster'},s2:{shape:'obelisk'},s3:{shape:'float'},s4:{shape:'spires'}},gY=H;
 const ZT=['claw','hide','bone','shade','frost'],MATDEF=Object.fromEntries(ZT.map(n=>[n,{n}]));
 for(const [id,d] of Object.entries(YELKOR_STARTERS))DEF.monsters[id]=CFG.monsters[id]={...d};
 function spawnStone(type){const e={type,obj:{position:{set(){}}}};ents.push(e);return e}
 `+part(starter,'const HUNT_POOL=','function releaseHuntSlot')+part(starter,'const kdKorSites=','function kdKorWaves')+
 `buildHuntCamps();kdPlaceKor();kdPlaceKor();return {ents,CFG,huntSafe,HUNT_SLOTS,YELKOR_ATLAS}`);
 const {ents,CFG,huntSafe,HUNT_SLOTS,YELKOR_ATLAS}=create();
 assert.equal(ents.length,27);assert.equal(YELKOR_ATLAS.filter(f=>f.kor).length,27);
 assert.ok(ents.every(e=>ents.every(q=>e===q||Math.hypot(q.x-e.x,q.z-e.z)>=65)));
 assert.equal(new Set(ents.map(e=>e.korKey)).size,27);
 assert.ok(HUNT_SLOTS.length>=800);
 for(const s of HUNT_SLOTS.filter(s=>CFG.monsters[s.type].coat))assert.equal(CFG.monsters[s.type].lvl,[3,5,8,10,15,19,24][s.band]);
 for(const [key,band] of sites){
  const e=ents.find(e=>e.korKey===key),c=CFG.stones[key];
  assert.ok(huntSafe(band,e.x,e.z));assert.equal(e.x,c.zx);assert.equal(e.z,c.zz);
  assert.ok(HUNT_SLOTS.every(s=>Math.hypot(s.pos[0]-e.x,s.pos[1]-e.z)>4),key);
 }
});
