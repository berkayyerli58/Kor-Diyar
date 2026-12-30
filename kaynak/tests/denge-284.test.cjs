// 284 · Sınıf dengesi: oyuncuya karşı savunma hızlı vuruşu ezmez, dayanıklılık farkı sınırlı, menü ve derece kuralları.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const S=f=>fs.readFileSync(path.join(__dirname,'..','src',f),'utf8');
const D=new Function(S('denge_veri.js')+';return{V:KD_DENGE_VARS(),oy:kdDengeOyuncu,al:kdDengeAlinan,ham:kdVurusHamOf}')();
const mods=Object.fromEntries([...S('game_cls.js').matchAll(/(?:^ |CLASSES\.)(war|mag|spi|nin)(?::|=)\{n:.*?mods:\{hp:([\d.]+),mp:[\d.]+,atk:([\d.]+),def:([\d.]+)/gm)].map(m=>[m[1],{hp:+m[2],atk:+m[3],def:+m[4]}]));
// +3 takımlı oyuncunun sınıf çarpanından önceki can, savunma ve saldırısı (oyunda ölçüldü)
const B={10:[1034,69,92],30:[2554,379,340],60:[3934,1502,840]};
test('aynı canavarın vuruşu en dayanıksız sınıfı savaşçının en çok iki katı yaralar',()=>{
 assert.equal(Object.keys(mods).length,4);
 for(const l in B){const pay=c=>D.al(D.V,D.ham(D.V,+l),B[l][1]*mods[c].def)/(B[l][0]*mods[c].hp),w=pay('war');
  assert.ok(w<pay('spi')&&pay('spi')<pay('nin')&&pay('nin')<pay('mag'),'sıra korunur '+l);assert.ok(pay('mag')/w<2,l+' '+pay('mag')/w)}});
test('oyuncuya karşı: küçük ve hızlı vuruş aynı oranda zayıflar, ağır zırh hasarı sıfırlamaz',()=>{
 const tam=D.oy(D.V,1000,500,1);assert.ok(Math.abs(D.oy(D.V,300,500,.3)/300-tam/1000)<.002);
 assert.ok(D.oy(D.V,900,5000,1)>=900*.15-1);assert.equal(D.oy(D.V,900,500),D.oy(D.V,900,500,1),'eski istemci');for(const q of [NaN,-5,0,99,undefined])assert.ok(Number.isFinite(D.oy(D.V,900,500,q)));
 for(const f of ['game_pvp.js','game_duel.js']){const s=S(f);assert.match(s,/q:kdR\(Math\.min\(1,mult\)\)/);assert.match(s,/kdDengeOyuncu\(kdDn\(\),d,S\.def,m\.q\)/)}});
test('beceri düzeltmeleri yalnız var olan hasar becerilerine yazılır',()=>{
 const hepsi=['game_spec.js','game_zihin.js','game_ay.js','game_bs.js','game_ninja_sanat.js'].map(S).join('');
 for(const [id,v] of Object.entries(D.V.beceri.ozel)){assert.ok(hepsi.includes("id:'"+id+"'"),id);assert.ok(v>=80&&v<=160,id)}});
test('Ana Menü: devam, ana menüye dön, oturumu kapat ve iptal yok; çarpı ve Esc oyuna döndürür',()=>{
 const s=S('game_arayuz.js'),b=s.slice(s.indexOf('escItems=function'),s.indexOf('renderEsc=(o'));
 const L=new Function('DGS','let escItems;'+b.replace('escItems=function','escItems=function')+';return escItems()')({on:false}).map(x=>x[2]);
 assert.deepEqual(L,['Yardım','Sistem Ayarları','Oyun Ayarları','Karakter Değiştir','Oyundan Çık']);assert.match(b,/data-esc="resume" aria-label="Kapat"/)});
test('depo: tek ızgara, ayrı çanta ve iksir bölümü yok; aktarım kuralları tek yerden geçer',()=>{
 const d=S('game_depo.js'),i=S('game_items.js');
 assert.doesNotMatch(i,/İksir ve malzeme|Çantaya al/);assert.doesNotMatch(d,/<b>Çanta<\/b>/);
 const B=t=>({pot:3,mats:{claw:2},cry:{}}),log=[];
 const f=new Function('P','kdDepotState','kdStacks','itemName','kdItemIcon','fmt','esc','kdPackCells','KD_DEPOT_CAP','$','document','addEventListener','kdTipTarget','openSys','Image',d.slice(0,d.indexOf('/* Karşı tarafa geçirir.')).replace('const kdDepoAcik','var kdDepoAcik')+';return{hepsi:kdDepoHepsi,bul:kdDepoBul}');
 const it={u:7,type:'zirh'},P={depot:[it]},st=[{id:'hp',count:3},{id:'cry:ice_1',count:1}];
 const r=f(P,()=>({}),()=>st,()=>'',()=>'',String,String,()=>[],80,()=>null,{},()=>{},()=>null,()=>{},class{});
 assert.equal(r.hepsi().length,3);assert.equal(r.bul('e:7').it,it);assert.equal(r.bul('s:cry:ice_1').st,st[1]);assert.equal(r.bul('e:9'),null);assert.equal(r.bul('s:yok'),null);
 assert.match(d,/setDragImage\(KD_TASI_BOS,0,0\)/)});
