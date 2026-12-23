// Sakura İmparatorluğu: yerleşim planı, yükseklik haritası, bağlantılar ve sunucu anahtarları.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),test=require('node:test');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const L=new Function(read('src/sakura_layout.js')+';return {SKW,SK_ZONES,SK_RIVER_LINES,SK_LAKES,SK_ROAD_LINES,SK_BRIDGES,SK_BLD,SK_FP,skFoot,skRiverNear,skRoadNear}')();
const navRegion=new Function('const YELKOR_WALK_LIMIT=620;'+read('src/navigation.js').match(/function navRegion[\s\S]*?\n}/)[0]+';return navRegion')();
test('harita boyutu ve bölge ayrımı',()=>{
 assert.equal(L.SKW.half*2,1600);assert.equal(L.SK_ZONES.length,10);
 assert.equal(navRegion(L.SKW.ox,345),'sakura');assert.equal(navRegion(0,0),'yelkor');assert.equal(navRegion(1000,24),'');
});
test('her bölge en az bir yola bağlı ve seviyeler 20-30 aralığını kaplıyor',()=>{
 for(const z of L.SK_ZONES)assert.ok(L.SK_ROAD_LINES.some(r=>r.line.some(p=>Math.hypot(p[0]-z.x,p[1]-z.z)<z.r)),z.name);
 const c=L.SK_ZONES.filter(z=>z.min);assert.equal(Math.min(...c.map(z=>z.min)),20);assert.equal(Math.max(...c.map(z=>z.max)),30);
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
 const s=read('../oyun/sohbet.js');assert.ok(s.includes('>4200'));assert.match(s,/\^sk\(2\[5-9\]/);
});
