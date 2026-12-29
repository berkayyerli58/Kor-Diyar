import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
const S=p=>fs.readFileSync(new URL('../src/'+p,import.meta.url),'utf8'),dh=S('game_bs_dehset.js'),fx=S('game_bs_fx.js'),el=S('game_ay_el.js');
test('Dehşet: havuz, yükselen karanlık ve yüz güçlendirme sürdükçe birlikte durur, bitince birlikte söner',()=>{
 const g=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},f=new Function('THREE','kdBsS',"const KD_FX_VS='',KD_KARE_GEO=new THREE.PlaneGeometry(),texL={},innerHeight=900,renderer={},VQ=()=>1,gY=(x,z)=>.2*x;"+S('game_bs_ruh.js')+dh+';return {kur:kdDhKur,kare:kdDhKare}')(THREE,g);
 const v=()=>({value:new THREE.Vector3()}),s={hiz:new THREE.Vector3(),fear:{position:new THREE.Vector3(0,2.6,0)}},o=new THREE.Vector3(3,.6,0),q={index:3,base:1,hi:2,core:3},git=(n,...a)=>{for(let i=0;i<n;i++){for(const k of ['havuz','hale','kor'])s[k].visible=false;f.kare(s,o,q,...a,0,1,false,1/60)}};f.kur(s,{value:0},[v(),v(),v()]);
 git(20,.4,0,false);assert.ok(s.havuz.visible&&s.dhA>.4,'havuz önce');git(60,-1,1,true);assert.ok(s.havuz.visible&&s.hale.visible&&s.kor.visible);assert.ok(s.dhA>.99&&s.dhY>.99);
 const p=s.havuz.geometry.attributes.position,k=s.havuz.scale.x;for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-.2*(o.x+p.getX(i)*k)-.024)<1e-5,'yamaca oturur');
 git(40,-1,.2,false);assert.ok(!s.havuz.visible&&!s.hale.visible)});
test('Koruyucu ruh eski yüzünde kalır; Dehşet kendi yumuşak yüzünü kullanır, karede nesne üretilmez',()=>{
 assert.match(fx,/ekle\('guard',KD_RUH_KAFA_GEO,KD_RUH_KAFA_VS,KD_RUH_KAFA_FS/);assert.match(fx,/ekle\('fear',KD_DH_YUZ_GEO/);assert.ok(!/PointLight|TorusGeometry|CircleGeometry/.test(dh));assert.ok(!/new THREE\./.test(dh.slice(dh.indexOf('function kdDhKare'))));
 const d=JSON.parse(fs.readFileSync(new URL('../../oyun/assets/fx/ruh_yuz.json',import.meta.url)));assert.ok(d.i.length>1000)});
test('Geniş etek düzeltmesi birikmez ve saldırıda bırakır',()=>{
 const obj=new THREE.Object3D(),ust=new THREE.Object3D(),on=new THREE.Object3D();obj.add(ust);ust.add(on);on.position.y=-.3;ust.quaternion.setFromEuler(new THREE.Euler(.1,.2,.3));const ilk=ust.quaternion.clone(),B={LeftArm:ust,LeftForeArm:on};let ad='idle';
 const k=new Function('THREE','kdRigBone','performance','let kdFanRestore=()=>{},kdFanPose=()=>{};'+el.slice(el.indexOf('const KD_AY_ETEK'))+';return {ac:kdAyKolAc,geri:kdAyKolGeri}')(THREE,(o,n)=>B[n],performance),a={obj,kdArmor:{model:'x/spi_armor_t10.glb'},an:{cur:{getClip:()=>({name:ad})}}};
 for(let i=0;i<300;i++){k.geri(a);k.ac(a,1/60)}const x=ust.quaternion.angleTo(ilk);assert.ok(x>.3&&x<.4,String(x));ad='kd_fan_atk1';for(let i=0;i<60;i++){k.geri(a);k.ac(a,1/60)}k.geri(a);assert.ok(ust.quaternion.angleTo(ilk)<1e-6);
 const b={...a,kdAyKol:null,kdArmor:{model:'x/spi_armor_t1.glb'}};k.ac(b,1/60);assert.ok(!b.kdAyKol)});
