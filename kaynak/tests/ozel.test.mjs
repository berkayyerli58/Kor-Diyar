import './denge-ortak.cjs';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const oku=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),s=oku('src/ozel_denge.js'),g=oku('src/game_ozel.js'),ef=oku('src/game_efsun.js');
const A=new Function(s+';return{kdOzAt,kdOzDuz,kdOzRenk,KD_OZ_VARS,KD_URETIM,KD_OZ_RENK_ORT,KD_OZ_RENK_BEC,kdOzMu}')();
let t=20261224;const r=()=>((t=(t*48271)%2147483647)-1)/2147483646;
test('bir milyondan fazla silah: sınırlar, tip payı ve dağılım tablosu tutuyor',()=>{
 const N=1500000;for(const [k,j,ust] of [['ort',0,60],['bec',1,30]]){const T={...A.KD_OZ_VARS,tip:{ort:0,bec:0,den:0,[k]:100}},W=T[k],S=W.map(()=>0);let mx=-99,en=99;
  for(let i=0;i<N;i++){const v=A.kdOzAt(r,T);if(!Number.isInteger(v[0])||!Number.isInteger(v[1])||v[1-j]>0)assert.fail(v.join());mx=Math.max(mx,v[j]);en=Math.min(en,v[1-j]);S[W.findIndex(w=>v[j]>=w[0]&&v[j]<=w[1])]++}
  console.log(k,S.map((n,i)=>W[i].slice(0,2).join('-')+' %'+(n/N*100).toFixed(3)).join(' · '),'| en yüksek',mx,'karşı en düşük',en);assert.equal(mx,ust);assert.ok(en>=-30);S.forEach((n,i)=>{const p=W[i][2]/100;assert.ok(Math.abs(n/N-p)<5*Math.sqrt(p/N)+1e-6,W[i].join())})}
 let den=0;for(let i=0;i<N;i++){const [o,b]=A.kdOzAt(r);if(o>0&&b>0){den++;if(o<5||o>25||b>10)assert.fail(o+' '+b)}}assert.ok(Math.abs(den/N-.05)<.001);
});
test('yüksek ana değer ağır eksi getirir; tablolar yüzde yüz eder',()=>{for(const k of ['ort','bec'])assert.ok(Math.abs(A.KD_OZ_VARS[k].reduce((a,w)=>a+w[2],0)-100)<.001);for(let i=0;i<400000;i++){const [o,b]=A.kdOzAt(r);if(o>=50)assert.ok(b<=-18,o+' '+b);if(b>=28)assert.ok(o<=-22,o+' '+b)}});
test('renk ve ad sınırları',()=>{const o=v=>A.kdOzRenk(A.KD_OZ_RENK_ORT,v).slice(1).join(),b=v=>A.kdOzRenk(A.KD_OZ_RENK_BEC,v)[1];
 assert.deepEqual([-1,19,20,30,40,45,50,55,60].map(o),['kir,','bey,Sıradan','yes,İyi','mavi,Değerli','mor,Çok değerli','tur,Nadir','alt,Efsanevi','palt,Olağanüstü','son,Kusursuz']);assert.deepEqual([-1,9,10,15,20,25,28,30].map(b),['kir','bey','yes','mavi','mor','tur','alt','son'])});
test('bozuk kayıt sınıra çekilir; efsun değiştirme ve geliştirme özel değere dokunmaz',()=>{assert.deepEqual(A.kdOzDuz([999,-999]),[60,-30]);assert.deepEqual(A.kdOzDuz([NaN,31]),[0,30]);assert.ok(ef.includes('if(kdOsVar(it)&&!kdOzMu(it))it.os=kdOsAt()'));assert.ok(!/\.os=/.test(oku('base_pre.js')));assert.ok(!A.kdOzMu({type:'silah',tier:12})&&!A.kdOzMu({type:'zirh',tier:13}))});
test('üretim tarifi istenen malzemeyi ve bedeli ister, eksikte hiçbir şey harcamaz',()=>{const q=A.KD_URETIM.find(x=>x.id==='silah70');assert.deepEqual(q.need,{buzul_cekirdek:10,buz_kristal:5,orumcek_parca:5,inci_siyah:3,kader_muhur:1});assert.equal(q.gold,5000000);assert.deepEqual(q.kay,{tier:12,plus:7});
 const f=g.slice(g.indexOf('function kdUrYap'),g.indexOf('function kdUrCiz'));assert.ok(f.indexOf('kdUrEksik(r,it)')<f.indexOf('P.gold-='));assert.ok(f.indexOf('if(i<0)return null')<f.indexOf('P.gold-='))});
test('65 ve 70 dükkânda yok ve rastgele düşmez',()=>{assert.match(oku('src/game_items.js'),/KD_TIER_LV\[t\]>KD_DUSME_LV\)\)continue/);assert.match(oku('base_pre.js'),/Math\.min\(lvl,KD_DUSME_LV\)/)});
