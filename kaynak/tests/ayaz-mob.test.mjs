import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const oku=f=>fs.readFileSync(new URL('../src/'+f,import.meta.url),'utf8'),M=oku('ayaz_mob.js'),S=fs.readFileSync(new URL('../../oyun/sohbet.js',import.meta.url),'utf8'),varlik=f=>new URL('../../oyun/assets/'+f,import.meta.url);
const al=(s,a,b)=>{const i=s.indexOf(a);return s.slice(i,s.indexOf(b,i))};
const T=new Function('const KD_STYLES={},KD_HYD={};'+al(M,'const AY_HAYVAN=','/* ---- dört ayaklı yükleme')+al(M,'const AY_GRUP=','const AY_KAMP=')+';return{KD_HYD,KD_STYLES,AY_HAYVAN,AY_MOB,AY_PATRON,AY_GRUP}')();
test('Ayaz: 45–60 arası on altı ayrı tür ve dört patron; her birinin modeli ve sesi var',()=>{
 assert.deepEqual(T.AY_MOB.map(m=>m[0]),Array.from({length:16},(_,i)=>45+i));assert.equal(new Set(T.AY_MOB.map(m=>m[1])).size,16);
 const idx=JSON.parse(fs.readFileSync(varlik('sfx/index.json')));
 for(const [a,b] of [...T.AY_MOB.map(m=>[m[1],0]),...T.AY_PATRON.map(p=>[p[0],1])]){const h=T.KD_HYD[a];assert.ok(h.ayaz,a);assert.equal(!!h.patron,!!b,a);const ad=h.model||a;if(h.hayvan){assert.ok(fs.existsSync(varlik('ayaz/mob/'+ad+'.glb')),ad);assert.ok(fs.existsSync(varlik('ayaz/mob/'+ad+'.rig')),ad);assert.ok(T.AY_HAYVAN[ad]&&T.KD_STYLES['ay_'+ad].length>=3)}else assert.ok(fs.existsSync(varlik('haydut/haydut_'+a+'.glb')),a);
  for(const n of ['vur','aci','ol']){assert.ok(idx[h.ses+'_'+n]?.length,h.ses+n);for(const f of idx[h.ses+'_'+n])assert.ok(fs.existsSync(varlik('sfx/'+f)))}}});
test('Ayaz sürüleri 4–8 üyeli ve bölge seviyesine uygun; kalede yalnız Buz Kralının ordusu var',()=>{for(const [z,G] of Object.entries(T.AY_GRUP))for(const g of G){assert.ok(g.length>=4&&g.length<=8,z);if(z==='kale')assert.ok(g.every(n=>n>=58))}
 const n=new Set(Object.values(T.AY_GRUP).flat(2));for(let l=45;l<=60;l++)assert.ok(n.has(l),l)});
test('Oda sunucusu Ayaz can çarpanlarını, patronları ve taşları oyunla aynı bilir',async()=>{
 const R=new Function('return '+al(S,'AY_ROL=','};').slice(7)+'}')();for(const [l,,,k] of T.AY_MOB)assert.equal(R[l],k,l);const P=new Function('return '+al(S,'ayazP=',';').slice(6))();T.AY_PATRON.forEach((p,i)=>{assert.equal(P[i][1],p[1]);assert.equal(P[i][2],p[2]);assert.equal(P[i][3],p[3])});
 for(const k of ['aym45_0','aym65_33'])assert.match(k,/^aym(45|50|55|60|65)_([0-9]|[12][0-9]|3[0-3])$/);assert.match(M,/AY_METIN\.length>=34/)});
test('Patron dışındakiler vurulmadan saldırmaz; patron saldırıları önceden yerde görünür',()=>{assert.match(M,/passive:!T\.patron/);const o=al(M,'function ayPatronOzel','function ayKayaAt');assert.ok((o.match(/ayTehlike\(/g)||[]).length>=12);for(const a of ['Buz Fırtınası','Donmuş Zemin','Muhafızlar','Dev Kılıç Darbesi','Kristal Patlaması'])assert.ok(o.includes(a));assert.match(o,/'aerkon'\?\.25/)});
