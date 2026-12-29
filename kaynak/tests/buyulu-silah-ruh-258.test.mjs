import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
const S=p=>fs.readFileSync(new URL('../src/'+p,import.meta.url),'utf8'),ruh=S('game_bs_ruh.js'),fx=S('game_bs_fx.js'),har=S('game_bs_hareket.js');
const api=new Function('THREE',ruh+';return {gur:kdRuhGurultu,oku:kdRuhKafaOku,kart:KD_RUH_DUMAN_GEO,renk:kdRuhRenk,u:kdRuhU}')(THREE);
test('Kafatası: özgün, iki parçalı gerçek yüzey; çene ayrı oynar, yüz öne bakar, bütçe içindedir',()=>{
 const d=JSON.parse(fs.readFileSync(new URL('../../oyun/assets/fx/ruh_kafa.json',import.meta.url))),g=api.oku(d,new THREE.BufferGeometry()),p=g.attributes.position,c=g.attributes.aC,b=[new THREE.Box3(),new THREE.Box3()],v=new THREE.Vector3();
 assert.ok(g.index.count/3>3000&&g.index.count/3<=6500);assert.equal(p.count,c.count);assert.equal(p.count,g.attributes.uv.count);let en=0;for(const i of g.index.array)en=Math.max(en,i);assert.ok(en<p.count);
 for(let i=0;i<p.count;i++)b[c.getX(i)].expandByPoint(v.fromBufferAttribute(p,i));assert.ok(b[1].min.y<b[0].min.y-.1,'alt çene altta');assert.ok(b[0].max.y>.35);const s=b[0].getSize(v);assert.ok(s.z>s.x,'kafatası derinlikli, düz resim değil');
 for(const k of ['n','m'])assert.ok(fs.statSync(new URL('../../oyun/assets/fx/ruh_kafa_'+k+'.webp',import.meta.url)).size<140000)});
test('Gürültü: bir kez üretilir, dört alan dengeli ve kenarları kusursuz birleşir',()=>{
 const t=api.gur();assert.equal(api.gur(),t);const {data,width:n}=t.image;assert.equal(data.length,n**3*4);
 for(let c=0;c<4;c++){let s=0,k=0,ek=0,ic=0;for(let z=0;z<n;z++)for(let y=0;y<n;y++){const A=x=>data[((z*n+y)*n+x)*4+c];for(let x=0;x<n;x++){s+=A(x);k++}ek+=Math.abs(A(0)-A(n-1));ic+=Math.abs(A(9)-A(8))}assert.ok(Math.abs(s/k-127)<4);assert.ok(ek<ic*1.6,'dikiş '+c)}});
test('Kademe renkleri ortak düzenden gelir; oyuncular dokuyu paylaşır, rengi paylaşmaz',()=>{
 const T={value:0},a=api.u(T),b=api.u(T);assert.equal(a.uN.value,b.uN.value);api.renk(a,{index:3,base:1,hi:2,core:3});api.renk(b,{index:1,base:4,hi:5,core:6});assert.equal(a.uKat.value,3);assert.equal(b.uKat.value,1);assert.notEqual(a.uKoyu.value.getHex(),b.uKoyu.value.getHex());assert.ok(api.kart[1].instanceCount<api.kart[0].instanceCount,'uzakta az duman')});
test('Etki anları, süreler ve ışık kuralı değişmez; darbe yeni geometri üretmez',()=>{
 for(const [k,d,h] of [['keskin',1.25,.66],['dehset',1.55,.55],['zirh',1.30,.555]])assert.match(har,new RegExp(k+':\\{d:'+d.toFixed(2).replace('.','\\.')+',hit:'+String(h).replace('0.','\\.')+',bit:1,asa:1'));
 const kare=fx.slice(fx.indexOf('function kdBsIsik(dt)'),fx.indexOf('{const o=kdTickBlessing'));assert.ok(!/new THREE\./.test(kare));assert.ok(!/PointLight|SpotLight/.test(ruh+fx));assert.match(ruh,/uHitDirection/);assert.match(ruh,/uHitTime/);assert.match(ruh,/uShieldRadius/);
 const kor=fx.slice(fx.indexOf(' korudu(C'),fx.indexOf(' yansidi(C'));assert.ok(!/kdBsLevha|kdZhKare/.test(kor),'darbede ek yüzey yok');
 const kal=ruh.slice(ruh.indexOf('const KD_BS_WARD_FS'),ruh.indexOf('/* Koruyucu ruhun arkasında'));assert.match(kal,/max\(1\.,tav/,'kalkan beyaza patlamaz')});
