require('./denge-ortak.cjs');const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),pre=read('../base_pre.js');
const line=k=>{const i=pre.indexOf('const '+k);return pre.slice(i,pre.indexOf('\n',i))};
const cut=['kdNeedKills=','KD_XP_CAP=','kdXpLimit=','need='].map(line).join('\n');
const api=new Function('P','S',cut+';return{need,kdNeedKills,kdXpLimit}');
const exp=l=>Math.round(10+5*l+.55*l*l);
test('hiçbir seviyede tek canavar, taş veya patron seviye atlatmaz',()=>{
 for(let l=1;l<100;l++){const a=api({lvl:l},{expb:0});for(const f of ['mob','stone','boss','quest'])assert.ok(a.kdXpLimit(1e9,f)<=a.need(l)*.31,f+l);assert.ok(a.need(l+1)>a.need(l),'artmalı '+l)}
});
test('aynı seviye canavarla gereken öldürme sayısı yükselir',()=>{
 const a=api({lvl:1},{expb:0});let last=0;for(const l of [1,5,10,15,20,30]){const n=a.need(l)/Math.min(exp(l),a.kdXpLimit(exp(l),'mob',l));assert.ok(n>=20&&n>last,l+':'+n);last=n}
});
test('etkinlik tecrübesi tavanın içinde kaybolmaz',()=>{const a=api({lvl:1},{expb:100});assert.ok(a.kdXpLimit(1e9,'mob')>api({lvl:1},{expb:0}).kdXpLimit(1e9,'mob')*1.9)});
test('istemci ve oda aynı canavar canını kullanır',()=>{assert.ok(read('../src/game_yelkor_starter.js').includes('kdMobHp=l=>kdDengeCan(kdDn(),l)'));const oda=new Function(read('../../oyun/sohbet.js').match(/const KD_CAN=[\s\S]*?const kdTasCan=.*\n/)[0]+'return{kdCanOf,kdTasCan}')();for(let l=1;l<=70;l++){assert.equal(oda.kdCanOf(l),kdDengeCan(kdDn(),l),'can '+l);assert.equal(oda.kdTasCan(l),kdDengeTas(kdDn(),l),'taş '+l)}});
test('etkinlik imzasız kabul edilmez, eski ve bozuk bildirim yok sayılır',()=>{
 const s=read('../src/game_event.js'),f=new Function('localStorage','started','calc','refreshWins',s.slice(s.indexOf('const kdEv='),s.indexOf('function kdEvCard'))+'return{kdEvSet,kdEv,kdEvOn}')({setItem(){}},false,()=>{},()=>{});
 const t=Date.now();assert.ok(f.kdEvSet({exp:9999,drop:-5,gold:'x',until:t+1e12},t,null));assert.equal(f.kdEv.exp,500);assert.equal(f.kdEv.drop,0);assert.equal(f.kdEv.gold,0);assert.ok(f.kdEv.until<=t+864e5);assert.ok(f.kdEvOn());
 assert.equal(f.kdEvSet({exp:1},t-1,null),false);assert.ok(f.kdEvSet({exp:0,drop:0,gold:0,until:0},t+1,null));assert.equal(f.kdEvOn(),false);assert.ok(/kdVerify\(m\.g\)/.test(s));
});
test('21 yeni tür: ayrı model, dosyası ve iskelet ölçüsü var',()=>{
 const s=read('../src/game_yelkor_starter.js'),r=new Function(s.slice(s.indexOf('const HUNT_TYPES='),s.indexOf('const KD_WILDLIFE_SCALE='))+'return{HUNT_TYPES,KD_WILD_KIN,KD_BEAST_SLOTS}')(),all=[...r.HUNT_TYPES,...r.KD_WILD_KIN],rig=read('../src/game_meshy_animals.js');
 const models=Object.values(r.KD_BEAST_SLOTS).map(b=>b[1]);assert.equal(models.length,21);assert.equal(new Set(models).size,21);
 for(const [id,b] of Object.entries(r.KD_BEAST_SLOTS)){const t=all.find(t=>t[0]===id);assert.equal(t[2],b[1]);assert.equal(t[5],undefined);assert.ok(rig.includes(b[1].slice(3)+":{profile:'beast'"),b[1]);assert.ok(fs.existsSync(path.join(__dirname,'../../oyun/assets/meshy/'+b[1].slice(3)+'.glb')),b[1])}
});
test('etkinlikte Kor Taşı ve patron orana göre fazladan sandık verir; etkinlik yokken vermez',()=>{
 const s=read('../src/game_event.js'),f=new Function('localStorage','started',s.slice(s.indexOf('const kdEv='),s.indexOf('function kdEvCard'))+s.slice(s.indexOf('const kdEvSandik='),s.indexOf('let kdEvEl='))+'return{kdEvSet,kdEvSandik}')({setItem(){}},false),t=Date.now(),v={exp:0,gold:0,until:t+6e4};
 assert.equal(f.kdEvSandik(()=>0),0);f.kdEvSet({...v,drop:50},t,null);assert.equal(f.kdEvSandik(()=>.49),1);assert.equal(f.kdEvSandik(()=>.51),0);f.kdEvSet({...v,drop:250},t+1,null);assert.equal(f.kdEvSandik(()=>.4),3);assert.equal(f.kdEvSandik(()=>.6),2);assert.match(pre,/s\.q=\(s\.q\|\|1\)\+kdEvSandik/)});
