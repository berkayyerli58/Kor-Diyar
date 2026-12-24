import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const oku=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8'),s=oku('src/game_efsun.js');
const bas=s.slice(s.indexOf('const KD_ORT_MAX'),s.indexOf('function kdOsSatir'));
const A=new Function('clamp','const kdOzMu=()=>false,kdOzDuz=x=>x;'+bas+';return{kdOsAt,kdOs,KD_ORT_W,KD_BEC_W}')((x,a,b)=>Math.max(a,Math.min(b,x)));
test('biri artıysa öbürü eksi; ortalama en çok 50, beceri en çok 20; 50 çok nadir',()=>{
 let tohum=7;const r=()=>(tohum=tohum*16807%2147483647)/2147483647;let mo=0,mb=0,elli=0,arti=0;const N=400000;
 for(let i=0;i<N;i++){const v=A.kdOsAt(r),[o,b]=v;assert.ok(Number.isInteger(o)&&Number.isInteger(b)&&o*b<0,v.join());assert.ok(o<=50&&o>=-30&&b<=20&&b>=-20);assert.deepEqual(A.kdOs({type:'silah',os:v}),v);mo=Math.max(mo,o);mb=Math.max(mb,b);if(o===50)elli++;if(o>0)arti++}
 assert.equal(mo,50);assert.equal(mb,20);assert.ok(elli/N>.0004&&elli/N<.0016,elli/N);assert.ok(arti/N>.55&&arti/N<.65);
 for(const W of [A.KD_ORT_W,A.KD_BEC_W])assert.ok(Math.abs(W.reduce((t,w)=>t+w[2],0)-100)<.01);
});
test('iki artılı eski ya da bozuk kayıt düzeltilir',()=>{for(const os of [[37,4],[999,999],[5,20],[0,0],[-9,-9]]){const [o,b]=A.kdOs({type:'silah',os});assert.ok(o*b<0&&o<=50&&b<=20)}assert.equal(A.kdOs({type:'zirh',os:[5,-5]}),null);assert.equal(A.kdOs({type:'silah'}),null)});
test('yalnız Daigo düşürür, değiştirme satırı silmez, ortalama normal vuruşa beceri yeteneğe işler',()=>{
 assert.match(s,/KD_HYD_TIP\.get\(e\.type\)!=='daigo'/);assert.match(s,/if\(kdOsVar\(it\)&&!kdOzMu\(it\)\)it\.os=kdOsAt\(\)/);assert.ok(!/delete it\.os/.test(s));
 assert.match(oku('base_pre.js'),/kind==='normal'\|\|kind==='finisher'\|\|kind==='secondary'\)&&S\.ort/);assert.match(s,/S\.skillp=\(S\.skillp\|\|0\)\+v\[1\]/);assert.match(oku('src/game_social.js'),/kdOsVar\(i\)\)o\.os=kdOs\(i\)/);
});
