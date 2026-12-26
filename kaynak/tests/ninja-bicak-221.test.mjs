import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const S=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8'),n=S('game_ninja.js'),c=S('game_combat.js'),k=S('game_kilic.js');
test('Çift bıçakta iz yalnız kesen elde ve kesiş anında açılır',()=>{
 const f=new Function(k.slice(k.indexOf('function kdNinIzAcik'),k.indexOf('function kdBladeTrail('))+';return kdNinIzAcik')();
 const a=(el,t,name='kd_nin_d_atk1')=>({time:t,getClip:()=>({name,duration:1,userData:{kdEl:el,kdIz:[.3,.6]}})});
 assert.deepEqual([0,1].map(i=>f(a(1,.4),i)),[true,false]);assert.deepEqual([0,1].map(i=>f(a(2,.4),i)),[false,true]);assert.deepEqual([0,1].map(i=>f(a(3,.4),i)),[true,true]);
 assert.equal(f(a(3,.7),0),false);assert.equal(f(a(3,.4,'kd_nin_b_atk1'),0),false);
});
test('Dört vuruşun hasar payı ortalaması bozulmaz, bitiriş en güçlüsüdür',()=>{
 const p=c.match(/nin:\{pay:\[([^\]]+)\]/)[1].split(',').map(Number);assert.equal(p.length,4);assert.ok(Math.abs(p.reduce((a,b)=>a+b)/4-1)<.01);assert.equal(Math.max(...p),p[3]);
 const [,iv,dmg]=n.match(/hancer:\{iv:([.\d]+),hit:[.\d]+,range:0,dmg:([.\d]+)\}/).map(Number);assert.ok(Math.abs(dmg/iv-.587/.36)<.01,'saniyelik hasar aynı');
});
test('Bitiriş rakibi art arda yerde tutamaz',()=>{
 const src=n.slice(n.indexOf("if(typeof kdKnockDown==='function')"),n.indexOf('/* ---- normal saldırı ---- */'));
 const e={kdUpAt:0};const f=new Function('P','later','playSnd','kdReplay','let kdKnockDown=(e)=>{e.kdUpAt=1.85;return true};'+src+';return kdKnockDown');
 f({cls:'nin'},()=>{},()=>{},false)(e);assert.ok(e.kdUpAt>3.4);const w={};f({cls:'war'},()=>{},()=>{},false)(w);assert.equal(w.kdUpAt,1.85);
});
