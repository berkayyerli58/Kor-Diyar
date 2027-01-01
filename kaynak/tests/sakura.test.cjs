require('./denge-ortak.cjs');// Sakura İmparatorluğu: yerleşim planı, yükseklik haritası, bağlantılar ve sunucu anahtarları.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const L=new Function(read('src/sakura_layout.js')+';return {SKW,SK_ZONES,SK_RIVER_LINES,SK_LAKES,SK_ROAD_LINES,SK_BRIDGES,SK_BLD,SK_FP,skFoot,skRiverNear,skRoadNear}')();
const navRegion=new Function('const YELKOR_WALK_LIMIT=620;'+read('src/navigation.js').match(/function navRegion[\s\S]*?\n}/)[0]+';return navRegion')();
test('harita boyutu ve bölge ayrımı',()=>{
 assert.equal(L.SKW.half*2,1600);assert.equal(L.SK_ZONES.length,10);
 assert.equal(navRegion(L.SKW.ox,345),'sakura');assert.equal(navRegion(0,0),'yelkor');assert.equal(navRegion(1000,24),'');
});
test('her bölge en az bir yola bağlı ve seviyeler 25-45 aralığını kaplıyor',()=>{
 for(const z of L.SK_ZONES)assert.ok(L.SK_ROAD_LINES.some(r=>r.line.some(p=>Math.hypot(p[0]-z.x,p[1]-z.z)<z.r)),z.name);
 const c=L.SK_ZONES.filter(z=>z.min);assert.equal(Math.min(...c.map(z=>z.min)),25);assert.equal(Math.max(...c.map(z=>z.max)),45);
});
test('şehirde 25+ yapı var; hiçbir yapı başka yapının içinde değil',()=>{
 assert.ok(L.SK_BLD.filter(b=>Math.hypot(b[1],b[2]-240)<215).length>=25);
 for(const b of L.SK_BLD){assert.ok(L.SK_FP[b[0]],b[0]);const o=L.skFoot(b[1],b[2],0,L.SK_BLD.filter(q=>q!==b));assert.equal(o,null,b[0]+' '+b[1]+','+b[2])}
});
test('yol-nehir kesişimlerinde köprü var',()=>{
 assert.ok(L.SK_BRIDGES.length>=8);
 for(const r of L.SK_ROAD_LINES)for(const p of r.line){const w=L.skRiverNear(p[0],p[1]);if(w&&w.d<w.w*.6)assert.ok(L.SK_BRIDGES.some(b=>Math.hypot(b.x-p[0],b.z-p[1])<=b.half+3),r.id+' '+p.slice(0,2))}
});
test('üretilmiş varlıklar depoda',()=>{
 for(const f of ['maps/sakura_h','maps/sakura_m1','maps/sakura_m2','maps/sakura_map','sakura/blossom','sakura/maple','sakura/pine','sakura/bamboo','sakura/meadow','sakura/kawara_d','sakura/kawara_n','sakura/thatch_d','sakura/thatch_n'])assert.ok(fs.statSync(path.join(root,'../oyun/assets',f+'.webp')).size>2000,f);
});
test('sunucu Sakura konumlarını ve av anahtarlarını kabul ediyor',()=>{
 const s=read('../oyun/sohbet.js');assert.ok(s.includes('>8200'));assert.match(s,/\^sk\(2\[5-9\]/);
});
test('Gülçan haydutları: her türün modeli, sesi, vuruşları ve kampı var; köylü modeli kullanılmıyor',()=>{
 const h=read('src/game_haydut.js'),t=read('src/sakura_town.js'),ix=JSON.parse(read('../oyun/assets/sfx/index.json'));
 const M=new Function(t.slice(t.indexOf('const SK_MOBS='),t.indexOf('const SK_STONES='))+';return {SK_MOBS,SK_GRUP}')();
 const H=new Function(h.slice(h.indexOf('const KD_HYD={'),h.indexOf('const KD_HYD_NO='))+';return KD_HYD')();
 const hazir=M.SK_MOBS.filter(m=>m[3]);assert.ok(hazir.length>=7);
 for(const [no,ad,,model] of hazir){const k=model.slice(4),T=H[k];assert.ok(T,ad);assert.equal(T.no,no);assert.equal(T.ad,ad);
  const f=path.join(root,'../oyun/assets/haydut/haydut_'+k+'.glb'),b=fs.readFileSync(f),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));assert.ok(j.extras.kavrama.r&&j.extras.kavrama.l,k);
  const n=j.meshes.reduce((s,m)=>s+m.primitives.reduce((q,p)=>q+j.accessors[p.indices].count/3,0),0);assert.ok(n>8000&&n<36000,k+' '+n);
  for(const s of ['vur','aci','ol'])assert.ok(ix[T.ses+'_'+s]?.length,k+s)}
 for(const g of Object.values(M.SK_GRUP).flat())assert.ok(g.length===6);
 assert.ok(!/npc_|koylu/.test(h));
 const s=read('../oyun/sohbet.js');assert.match(s,/sakura\?\+sakura\[1\]/);
});
test('Gülçan: her bölgenin kampı dolu, yan yana kamplar farklı, on dakikada bir el değiştirir',()=>{
 const t=read('src/sakura_town.js'),M=new Function(t.slice(t.indexOf('const skSv='),t.indexOf('const SK_STONES='))+';return {SK_MOBS,SK_GRUP,skGrup,skSlotTazele}')();
 for(const z of L.SK_ZONES)if(z.min){const G=M.SK_GRUP[z.id];assert.ok(G&&G.length>=3,z.name);const tur=new Set(G.flat());assert.ok(tur.size>=4,z.name+' '+tur.size);
  for(let i=0;i<8;i++){const a=JSON.stringify(M.skGrup(z.id,i,5)),b=JSON.stringify(M.skGrup(z.id,i+1,5)),c=JSON.stringify(M.skGrup(z.id,i,6));assert.notEqual(a,b);assert.notEqual(a,c)}
  for(const n of tur)assert.ok(M.SK_MOBS.find(m=>m[0]===n)?.[3],String(n))}
 assert.ok(M.SK_MOBS.every(m=>m[3]));
 const s={id:'sk0_12',type:'x',zn:'mezar',ci:0,k:0};M.skSlotTazele(s);assert.match(s.id,/^sk(3[0-9]|4[0-5])b?f?_12$/);assert.equal(parseInt(s.type.slice(3),10),s.lvl);assert.equal(s.type.slice(3),s.id.slice(2,-3));
});

test('Gülçan patronları: modeli, sesi, yeri ve sunucu kaydı var; Öfkeli hâl yalnız seçili türlerde',()=>{
 const h=read('src/game_haydut.js'),t=read('src/sakura_town.js'),s=read('../oyun/sohbet.js'),ix=JSON.parse(read('../oyun/assets/sfx/index.json'));
 const A=new Function(t.match(/const SK_ARENAS=.*/)[0]+';return SK_ARENAS')();assert.equal(A.length,4);
 for(const a of A){const k=a[6];assert.ok(h.includes("['"+k+"',"+a[2]+","),k);assert.ok(fs.statSync(path.join(root,'../oyun/assets/haydut/haydut_'+k+'.glb')).size>5e5);assert.ok(ix['hy_'+k+'_vur']);assert.ok(s.includes(a[0]),a[0])}
 assert.ok(s.includes('/^skr_[0-3]$/'));
 const N=new Function(t.slice(t.indexOf('const skSv='),t.indexOf('const SK_STONES='))+';return {skOfkeVar,SK_MOBS}')();
 const L=new Function(h.match(/const KD_HYD_OFKE=.*/)[0]+'\nreturn KD_HYD_OFKE')();
 for(const m of N.SK_MOBS)assert.equal(N.skOfkeVar(m[0]),L.includes(m[3].slice(4)),m[1]);
 assert.ok(L.length<=N.SK_MOBS.length*.45);
});

test('Gülçan canavar rolleri istemcide ve sunucuda aynı; Öfkeli canı iki kat',()=>{
 const al=f=>new Function(read(f).match(/const SK_ROL=\{[^}]*\}/)[0]+';return SK_ROL')();const a=al('src/sakura_town.js'),b=al('../oyun/sohbet.js');assert.deepEqual(a,b);
 for(const k of [32,33,38,43,44])assert.ok(a[k]>1.3);for(const k of [27,31,36,41])assert.ok(a[k]<1);
 const s=read('../oyun/sohbet.js');assert.ok(s.includes("(SK_ROL[sakura[1]+sakura[2]]||1)*(sakura[3]?2:1)"));
});
