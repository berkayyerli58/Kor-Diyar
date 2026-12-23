import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const oku=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),s=oku('src/game_efsun.js');
const bas=s.slice(s.indexOf('const KD_ORT_MAX'),s.indexOf('function kdOsSatir'));
const A=new Function('clamp',bas+';return{kdOsAt,kdOs,kdOsTavan,KD_ORT_W}')((x,a,b)=>Math.max(a,Math.min(b,x)));
test('ortalama 1-50, beceri 1-20; biri yükselince öbürünün tavanı düşer; 50 çok nadir',()=>{
 let tohum=7;const r=()=>(tohum=tohum*16807%2147483647)/2147483647;let en=0,elli=0,otuz=0;const N=400000,bec={d:[],y:[]};
 for(let i=0;i<N;i++){const [o,b]=A.kdOsAt(r);assert.ok(Number.isInteger(o)&&o>=1&&o<=50);assert.ok(Number.isInteger(b)&&b>=1&&b<=20&&b<=A.kdOsTavan(o));en=Math.max(en,b);if(o===50){elli++;assert.equal(b,1)}if(o>30)otuz++;(o<=10?bec.d:o>=31?bec.y:[]).push(b)}
 assert.equal(en,20);assert.ok(elli/N>.0002&&elli/N<.001,elli/N);assert.ok(otuz/N<.1);const ort=a=>a.reduce((x,y)=>x+y,0)/a.length;assert.ok(ort(bec.d)>ort(bec.y)*2);
 assert.ok(Math.abs(A.KD_ORT_W.reduce((t,w)=>t+w[2],0)-100)<.01);
});
test('bozuk kayıt sınır dışına çıkamaz',()=>{assert.deepEqual(A.kdOs({type:'silah',os:[999,999]}),[50,1]);assert.deepEqual(A.kdOs({type:'silah',os:[1,99]}),[1,20]);assert.equal(A.kdOs({type:'zirh',os:[5,5]}),null);assert.equal(A.kdOs({type:'silah'}),null)});
test('yalnız Daigo düşürür, değiştirme satırı silmez, ortalama normal vuruşa beceri yeteneğe işler',()=>{
 assert.match(s,/KD_HYD_TIP\.get\(e\.type\)!=='daigo'/);assert.match(s,/if\(kdOsVar\(it\)\)it\.os=kdOsAt\(\)/);assert.ok(!/delete it\.os/.test(s));
 assert.match(oku('base_pre.js'),/kind==='normal'\|\|kind==='finisher'\|\|kind==='secondary'\)&&S\.ort/);assert.match(s,/S\.skillp=\(S\.skillp\|\|0\)\+v\[1\]/);assert.match(oku('src/game_social.js'),/kdOsVar\(i\)\)o\.os=kdOs\(i\)/);
});
