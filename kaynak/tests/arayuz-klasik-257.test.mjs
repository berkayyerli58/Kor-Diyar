import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync,statSync} from 'node:fs';
const oku=p=>readFileSync(new URL(p,import.meta.url),'utf8'),css=oku('../arayuz.css'),js=oku('../src/game_arayuz.js'),K='../../oyun/assets/ui/klasik/';
test('stil katmanındaki bütün parçalar dosyada var ve toplamı hafif',()=>{
 const u=[...new Set([...css.matchAll(/url\((assets\/[^)]+)\)/g)].map(m=>m[1]))];assert.ok(u.length>35);let n=0;
 for(const a of u){const p=new URL('../../oyun/'+a,import.meta.url);assert.ok(existsSync(p),a);if(a.includes('klasik'))n+=statSync(p).size}assert.ok(n<700e3,String(n))});
test('stil dosyasında ayraçlar dengeli, dış adres ve emoji yok',()=>{
 assert.equal(css.split('{').length,css.split('}').length);assert.ok(!/https?:/.test(css));assert.ok(!/\p{Extended_Pictographic}/u.test(css+js))});
test('simge sırası resimle aynı',()=>{
 const L=JSON.parse(js.match(/KD_SIMGE=(\[[^\]]+\])/)[1].replaceAll("'",'"')),j=JSON.parse(oku(K+'simge.json'));assert.deepEqual(Object.keys(j.idx),L)});
test('otomatik ölçek çözünürlükle büyür, uçlarda sınırlı kalır',()=>{
 const f=new Function('return '+js.match(/const kdUiOto=(.*);/)[1])();
 assert.equal(f(1920,1080),1);const L=[[1366,768],[1600,900],[1920,1080],[2560,1440],[3840,2160]].map(a=>f(...a));for(let i=1;i<L.length;i++)assert.ok(L[i]>L[i-1]);assert.ok(L[0]>=.75&&L.at(-1)<=2)});
test('her ses kategorisi bir ayar grubuna düşer; arayüz sesi başka oyuncuya gönderilmez',()=>{
 const f=new Function('return '+js.match(/const kdSesTur=(.*);/)[1])(),L=Object.keys(JSON.parse(oku('../../oyun/assets/sfx/index.json')));
 assert.equal(f('ui_ac'),'arayuz');assert.equal(f('bs_parmak'),'skill');assert.equal(f('swing'),'vurus');assert.equal(f('step_grass'),'ortam');assert.equal(f('nida_e'),'karakter');for(const c of L)assert.ok(['arayuz','skill','vurus','ortam','karakter'].includes(f(c)));
 assert.match(oku('../src/game_coop.js'),/!\/\^step\|amb\|music\|\^ui\/\.test\(c\)/)});
test('ESC en üstteki pencereyi kapatır, hepsini birden değil',()=>{
 assert.match(oku('../src/game_menus.js'),/if\(anyWinOpen\(\)\)\{kdUstKapat\(\);return\}/)});
