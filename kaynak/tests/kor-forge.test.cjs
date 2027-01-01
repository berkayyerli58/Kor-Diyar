require('./denge-ortak.cjs');const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const base=src('base_pre.js'),starter=src('src/game_yelkor_starter.js');
const part=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const sites=Function(part(starter,'const kdKorSites','function kdPlaceKor')+'return kdKorOutposts')();
assert.equal(sites.length,36);
test('all thirty-six stones replicate damage, credit only once per contributor and respect cooldown',()=>{
 assert.deepEqual([...new Set(sites.map(s=>s[2]))].sort((a,b)=>a-b),[3,5,8,10,13,15,18,20,25]);
 for(const [key,,lvl,name,,,,cd] of sites){
  const hp=kdDengeTas(kdDn(),lvl);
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
test('taş üç kademede canavar çağırır; son kademede tek elit vardır, tekrar çağırmaz',()=>{
 const mobs=[];
 const waves=Function('R','kdDn','spawnMob','cfgOf','walkable','ringFx','THREE','H','log',part(starter,'function kdKorWaves','// Bounded spatial lookup')+'return kdKorWaves')(
 ()=>.3,()=>KD_ORTAK.kdDn(),()=>{const m={maxhp:100,obj:{scale:{multiplyScalar(){}}},an:{once(){}}};mobs.push(m);return m},e=>e,()=>true,()=>{},{Color:class{getHex(){return 0}}},()=>0,()=>{});
 const e={hp:80,maxhp:100,lvl:15,waveDone:0,x:0,z:0},say=[];for(const h of [80,75,60,50,30,25,10]){e.hp=h;waves(e);waves(e);say.push(mobs.length)}
 assert.deepEqual(say,[0,3,3,7,7,12,12]);assert.equal(mobs.filter(m=>m.elite).length,1);assert.equal(mobs[7].hp,288);assert.ok(mobs[0].kdGuc===1&&mobs[4].kdGuc>1&&mobs[8].kdGuc>mobs[4].kdGuc);
});
test('Z picks rare loot first and respects distance',()=>{
 const picks=[];
 const pick=Function('DROPS','pickDrop','loot','P','drank','log','dead',part(base,'function pickNear','function tickDrops')+'return pickNear')(
 [1,4,3].map(d=>({d,x:d===4?6:1,z:0})),o=>picks.push(o.d),()=>({pickRange:3}),{x:0,z:0},d=>d,()=>{},false);
 pick();assert.deepEqual(picks,[3,1]);
});
function forge(plus,roll,{bound,mats={}}={}){
 const it={type:'silah',tier:0,plus,...(bound?{bound:true}:{})},P={gold:100000,mats:{upstone:4,protect:1,luck:1,mz_tavsan:4,mz_tilki:2,mz_domuz:4,mz_yun:4,mz_geyik:4,mz_ayi:2,...mats}};
 const nodes={},$=k=>nodes[k]??={style:{},classList:{add(){},remove(){}},insertAdjacentHTML(){}};
 const ctx={kdArtisiz:i=>i.type==='kanat'||i.type==='kostum',$,P,CFG:{upgrade:Function('return '+part(base,'upgrade:{chance:','},').slice(8)+'}')()},getSel:()=>it,slotHTML:String,itemName:()=>'Kılıç',plusCol:String,esc:String,itemStat:i=>i.plus,fmt:String,TYPES:{silah:{sl:'Saldırı'}},MATDEF:Object.fromEntries([...Object.keys(KD_MALZ),'upstone'].map(k=>[k,{n:k}])),nearNpc:()=>true,clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),Math:Object.assign(Object.create(Math),{min:Math.min,max:Math.max,round:Math.round,random:()=>roll}),sfx:{up(){},burn(){}},sel:{src:'inv',i:0},confirm:()=>false};
 ctx.P.inv=[it];ctx.P.eq={};for(const key of ['save','qEvent','calc','tone','setTimeout','refreshWins2','banner','log'])ctx[key]=()=>{};
 const api=Function(...Object.keys(ctx),part(base,'const ZT=','// Tecrübe katı')+part(base,'const kdForgeChance=','function refreshWins2')+'return {renderUp,doUp} ')(...Object.values(ctx));
 api.renderUp();return {it,P,$,...api};
}
test('+6 dahil malzeme istenmez; başarısızlıkta eşya her artıda hemen yok olur',()=>{
 for(let p=0;p<6;p++){const a=forge(p,0),m=JSON.stringify(a.P.mats);a.doUp();assert.equal(a.it.plus,p+1);assert.equal(a.P.gold,100000-[150,300,600,1200,2500,5000][p]);assert.equal(JSON.stringify(a.P.mats),m)}
 for(const p of [0,2,3,5,7]){const a=forge(p,.999);a.doUp();assert.equal(a.P.inv.length,0,'+'+p);assert.equal(a.P.mats.protect,1)}
 const c=Function('return '+part(base,'upgrade:{chance:','},').slice(8)+'}')().chance;assert.ok(c.slice(0,3).every(v=>v>=90)&&c[3]<=75&&c[6]<=35&&c[7]<=25&&c[8]<=15&&c.every((v,i)=>!i||v<c[i-1]))
});
test('+7, +8 ve +9 kendi tarifini harcar; şans tılsımı 10 puan ekler',()=>{
 for(const [p,k] of [[6,['mz_tavsan','mz_tilki']],[7,['mz_domuz','mz_yun']],[8,['mz_geyik','mz_ayi','upstone']]]){const a=forge(p,0),b={...a.P.mats};a.doUp();assert.equal(a.it.plus,p+1);assert.deepEqual(Object.keys(b).filter(x=>b[x]!==a.P.mats[x]).sort(),k.sort())}
 const a=forge(8,0);a.$('#upLuck').checked=true;a.$('#upLuck').onchange();assert.equal(a.$('#upOdds').textContent,'%25');a.doUp();assert.equal(a.P.mats.luck,0);a.doUp();assert.equal(a.it.plus,9);assert.equal(a.P.gold,50000);
 const y=forge(6,0,{mats:{mz_tilki:0}});y.doUp();assert.equal(y.it.plus,6);assert.equal(y.P.gold,100000);
});
test('Koruma Tılsımı eşyayı kurtarır, korumasız eşya yanar',()=>{
 const a=forge(6,.99);a.$('#upProt').checked=true;a.doUp();assert.equal(a.it.plus,6);assert.ok(a.P.inv.includes(a.it));assert.equal(a.P.mats.protect,0);assert.equal(a.P.mats.mz_tavsan,2);
 const b=forge(6,.99);b.doUp();assert.equal(b.P.inv.length,0);assert.equal(b.P.mats.protect,1);
});
test('başlangıç eşyasının ilk +7 denemesi bir kez ücretsiz korunur',()=>{
 const a=forge(6,.99,{bound:true});a.$('#upProt').checked=true;a.doUp();assert.ok(a.P.inv.includes(a.it));assert.equal(a.P.mats.protect,1);assert.equal(a.P.ucretsizKoruma,1);a.$('#upProt').checked=false;a.doUp();assert.equal(a.P.inv.length,0);
});
test('thirty-six separate Kor sites use walkable ground off roads and fixed respawn locations',()=>{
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
 assert.equal(ents.length,36);assert.equal(YELKOR_ATLAS.filter(f=>f.kor).length,36);
 assert.ok(ents.every(e=>ents.every(q=>e===q||Math.hypot(q.x-e.x,q.z-e.z)>=65)));
 assert.equal(new Set(ents.map(e=>e.korKey)).size,36);
 assert.ok(HUNT_SLOTS.length>=800);
 for(const s of HUNT_SLOTS.filter(s=>CFG.monsters[s.type].coat))assert.equal(CFG.monsters[s.type].lvl,[3,5,8,10,15,19,24][s.band]);
 for(const [key,band] of sites){
  const e=ents.find(e=>e.korKey===key),c=CFG.stones[key];
  assert.ok(huntSafe(band,e.x,e.z));assert.equal(e.x,c.zx);assert.equal(e.z,c.zz);
  assert.ok(HUNT_SLOTS.every(s=>Math.hypot(s.pos[0]-e.x,s.pos[1]-e.z)>4),key);
 }
});
