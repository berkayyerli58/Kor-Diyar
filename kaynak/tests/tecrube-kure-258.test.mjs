import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const S=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8'),k=S('../src/game_kure.js'),ara=S('../src/game_interface.js'),hud=S('../src/game_hud.js'),css=S('../arayuz.css');
const api=new Function(k.slice(k.indexOf('const KD_ORB='),k.indexOf('let kdOrbS='))+k.slice(k.indexOf('const kdOrbSayi='),k.indexOf('function kdOrbBilgi'))+ara.slice(ara.indexOf('function kdExperienceFrame'),ara.indexOf('let kdExpView'))+';return {dolu:kdOrbDolu,adim:kdOrbAdim,sayi:kdOrbSayi,kare:kdExperienceFrame}')();
const kos=(o,sev,exp,ger,sn,dt,kim)=>{let {v,s}=o,ses=0,yan=new Set();for(let t=0;t<sn;t+=dt){v=api.kare(v,sev,exp,ger,dt,kim);s=api.adim(s,v,dt);ses+=s.ses;s.isik.forEach((q,i)=>q>=0&&yan.add(i));if(s.sev>=0)yan.add('sev')}return {v,s,ses,yan:[...yan]}};
test('Her küre seviyenin dörtte biridir',()=>{
 const y=f=>api.dolu(f).map(x=>+x.toFixed(3)).join();assert.equal(y(0),'0,0,0,0');assert.equal(y(.125),'0.5,0,0,0');assert.equal(y(.25),'1,0,0,0');assert.equal(y(.375),'1,0.5,0,0');assert.equal(y(.5),'1,1,0,0');assert.equal(y(.625),'1,1,0.5,0');assert.equal(y(.75),'1,1,1,0');assert.equal(y(.999),'1,1,1,0.996');assert.equal(y(1),'1,1,1,1')});
for(const fps of [20,30,60,120])test('Işık yalnız çeyrek dolunca bir kez yanar · '+fps+' kare',()=>{
 const kim={},a=kos({},10,200,1000,.5,1/fps,kim);assert.equal(a.ses,0,'girişte ışık yok');const b=kos(a,10,240,1000,1,1/fps,kim);assert.equal(b.ses,0);assert.equal(b.yan.length,0);
 const c=kos(b,10,270,1000,1.2,1/fps,kim);assert.equal(c.ses,1);assert.deepEqual(c.yan,[0]);assert.ok(Math.abs(c.s.f-.27)<.002);assert.equal(kos(c,10,270,1000,2,1/fps,kim).s.degis,false,'duran küre çizilmez');
 const d=kos(c,10,800,1000,1.6,1/fps,kim);assert.deepEqual(d.yan,[1,2]);
 const e=kos(d,10,600,1000,1.2,1/fps,kim);assert.equal(e.ses,0,'ölümde ışık yok');assert.ok(Math.abs(e.s.f-.6)<.002);
 const g=kos(e,13,90,2000,2.4,1/fps,kim);assert.ok(g.yan.includes('sev'));assert.equal(g.ses,0,'seviye sesi tektir');assert.ok(Math.abs(g.s.f-.045)<.002,'artan tecrübe kalır')});
test('Karakter değişince ışık ve ses olmaz; azami seviyede dördü de doludur',()=>{
 const a=kos({},40,900,1000,.5,1/60,{}),b=kos(a,60,500,1000,.5,1/60,{});assert.equal(b.ses,0);assert.equal(b.yan.length,0);assert.equal(b.s.f,.5);assert.equal(kos({},100,0,1000,.2,1/60,{}).s.f,1)});
test('Yüzde aşağı yuvarlanır, kalan eksilmez',()=>{
 assert.deepEqual(api.sayi(6228,10000,false),{oran:'%62,28',kalan:3772});assert.equal(api.sayi(99999,100000,false).oran,'%99,99');assert.deepEqual(api.sayi(0,500,true),{oran:'%100,00',kalan:0})});
test('Eski tecrübe çubuğu kalktı; küreler çubuğun içinde ve tek tuvalde',()=>{
 assert.ok(!/id="kxp"/.test(hud));assert.ok(!/#kxp/.test(css));const bar=hud.slice(hud.indexOf('<div id="kbar"'),hud.indexOf('<nav id="kmicro"'));assert.equal((bar.match(/<canvas/g)||[]).length,1);assert.match(bar,/id="kdKure"/);assert.match(bar,/data-w="wChar"/);
 assert.ok(!/WebGL|gainExp|P\.exp\s*[-+]?=[^=]/.test(k),'küre tecrübeyi değiştirmez');const ciz=k.slice(k.indexOf('function kdOrbCiz'),k.indexOf('const kdOrbSayi'));assert.ok(!/createElement/.test(ciz));for(const a of ['yuva','altin','ust','isik'])assert.ok(fs.existsSync(new URL('../../oyun/assets/ui/klasik/kure_'+a+'.webp',import.meta.url)))});
