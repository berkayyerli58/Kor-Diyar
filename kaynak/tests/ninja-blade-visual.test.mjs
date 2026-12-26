import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const S=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8'),A=f=>readFileSync(new URL('../../oyun/assets/'+f,import.meta.url));
function oku(b){const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),bin=b.subarray(28+n),p=j.meshes[0].primitives[0],a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView],P=[];
 assert.equal(a.componentType,5126);const o=(v.byteOffset||0)+(a.byteOffset||0),st=v.byteStride||12;for(let i=0;i<a.count;i++)P.push([0,4,8].map(k=>bin.readFloatLE(o+i*st+k)));return {j,p,P,tri:j.accessors[p.indices].count/3}}
const T=[...Array(14).keys()],kutu=P=>[0,1,2].map(k=>[Math.min(...P.map(p=>p[k])),Math.max(...P.map(p=>p[k]))]);
test('14 hançer: geniş ağız, avuca oturan kabza, kısa kılıca dönüşmeyen boy, her biri ayrı çizgi',()=>{
 const iz=new Set();for(const t of T){const {j,p,P,tri}=oku(A('silah/nin_h'+t+'.glb')),b=kutu(P),en=b[0][1]-b[0][0],boy=b[1][1]-b[1][0];
  assert.ok(boy>.53&&boy<.67,'boy '+t+' '+boy);assert.ok(en>(t<2?.09:.14)&&en<.32,'en '+t+' '+en);
  for(const q of P)/* yumruğun dışına (6 cm+) taşan boynuz uçları serbest */if(Math.abs(q[1])<.022&&Math.abs(q[0])<.060)assert.ok(Math.abs(q[0])<.024&&Math.abs(q[2])<.024,'kabza '+t+' '+q);
  assert.ok(tri<9500);assert.ok(p.attributes.TEXCOORD_0!==undefined&&j.materials[0].normalTexture);if(t>=2)assert.ok(j.materials[0].emissiveTexture,'ışık '+t);
  const d=Array(24).fill(0);for(const q of P){const k=Math.min(23,Math.floor((q[1]-b[1][0])/boy*24));d[k]=Math.max(d[k],Math.abs(q[0]))}iz.add(d.map(x=>Math.round(x*200)).join())}
 assert.equal(iz.size,14)});
test('14 yay: iki ucu kirişe yetişir, kol ok yolunu kapatmaz, her biri ayrı çizgi',()=>{
 const n=S('game_ninja.js'),UC=JSON.parse(n.match(/const KD_NIN_UC=(\[\[.*?\]\])/)[1]);assert.equal(UC.length,14);const iz=new Set();
 for(const t of T){const {P,tri}=oku(A('silah/nin_y'+t+'.glb')),b=kutu(P),[x,y]=UC[t];
  for(const s of [1,-1])assert.ok(Math.min(...P.map(q=>Math.hypot(q[0]-x,q[1]-s*y)))<.025,'uç '+t);
  for(const q of P)if(Math.abs(q[1])<.03)assert.ok(q[0]<.045,'ok yolu '+t);
  assert.ok(tri<22000);assert.ok(Math.abs(b[1][0]+b[1][1])<.01);iz.add([b[0][0],b[0][1],b[1][1],tri].map(v=>Math.round(v*500)).join())}
 assert.equal(iz.size,14)});
test('14 zırh: oyuncunun iskeletini kullanır, geometrileri ayrıdır, ağırlıkları tamdır',()=>{
 const iz=new Set(),g=oku(A('chars/meshy_ninja.glb')).j,ad=j=>j.skins[0].joints.map(i=>j.nodes[i].name).join();
 for(const t of T){const {j,p,P,tri}=oku(A('armor/nin_armor_t'+t+'.glb'));assert.equal(ad(j),ad(g));assert.ok(tri<56000,'üçgen '+t+' '+tri);assert.ok(P.length<65535);if(t!==1)assert.ok(p.attributes._KUMAS!==undefined,'kumaş '+t);iz.add(P.length+':'+tri);assert.ok(j.materials[0].normalTexture)}
 assert.equal(iz.size,14)});
test('Set yalnız görünüştür ve her kademede üç parça aynı aileden adlanır',()=>{
 const items=S('game_items.js'),set=S('game_ninja_set.js'),adlar=[...set.matchAll(/\{id:'\w+',ad:'([^']+)'/g)].map(m=>m[1]);assert.equal(adlar.length,14);
 for(const t of T){const L=[...items.matchAll(new RegExp("\\{cls:'nin',type:'\\w+',tier:"+t+",name:'([^']+)'",'g'))].map(m=>m[1]);assert.equal(L.length,3);for(const n of L)assert.ok(n.startsWith(adlar[t]),n)}
 assert.doesNotMatch(set,/\bS\.(atk|def|crit|aspd|hp|mspd)\s*[+*-]?=|P\.gold|\.dmg/)});
test('Hançerin bütün hareketleri ters tutuşta; avuçta döndüren kod kalmadı',()=>{
 const n=S('game_ninja.js');assert.doesNotMatch(n,/kdNinCevir|kdDuz/);assert.match(n,/kdNin:ad,\.\.\.\(m\.yay\?\{\}:\{kdReverse:true\}\)/);assert.match(n,/,false,normal,!m\.yay\)/)});
