import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
const S=p=>fs.readFileSync(new URL('../src/'+p,import.meta.url),'utf8'),el=S('game_ay_el.js'),ui=S('game_arayuz.js');
function kur(){
 const kemik={LeftHand:[1,1,0],LeftHandMiddle1:[1,.92,0],LeftHandThumb1:[1,.96,.05],LeftForeArm:[1,1.25,0],Head:[.7,1.6,0]},B={};for(const k in kemik){B[k]=new THREE.Object3D();B[k].position.set(...kemik[k]);B[k].updateMatrixWorld()}
 const scene=new THREE.Scene(),obj=new THREE.Object3D(),camera=new THREE.PerspectiveCamera();scene.add(obj);camera.position.set(0,2,5);camera.updateMatrixWorld();
 const c={P:{fx:{}},me:{obj,an:{cur:null}},dead:false,now:0,camera,scene,B};
 const f=new Function('THREE','c','KD_KARE_GEO','KD_BS_SERIT_GEO',"const KD_FX_VS='',KD_BS_SERIT_VS='',texL={},kdReplay=0,innerHeight=900,renderer={},kdPeers=new Map(),VQ=()=>1,kdZhUzak=()=>0,kdSkillRank=l=>({index:l>=34?3:l>=25?2:l>=16?1:0,base:1,hi:2,core:3}),kdRigBone=(o,n)=>c.B[n];let kdTickBlessing=()=>{},kdRemovePeer=()=>{},backToSelect=()=>{},update=()=>{},kdAyOrnekler=()=>[],kdFanRestore=()=>{},kdFanPose=()=>{},P,me,dead,now,camera=c.camera,scene=c.scene;"+S('game_bs_ruh.js')+el+';return {tik(dt){P=c.P;me=c.me;dead=c.dead;c.now+=dt;now=c.now;kdElTick(dt)}}')(THREE,c,new THREE.PlaneGeometry(),new THREE.PlaneGeometry());
 return {c,kos(n,dt=1/60){for(let i=0;i<n;i++)f.tik(dt)}}}
const say=c=>c.scene.children.filter(o=>o.name==='ay_el_buyu').length;
test('El büyüsü gerçek güçlendirme kadar yaşar, yenilenince çoğalmaz, bitince temizlenir',()=>{
 const {c,kos}=kur();kos(5);assert.equal(say(c),0);c.P.fx.aySaldiri={ay:1,t:185,lv:34};kos(40);assert.equal(say(c),1);const s=c.me.kdElBuyu;assert.ok(s.el.visible&&!s.bas.visible,'baş üstü küre kalıcı değil');
 c.P.fx.aySaldiri={ay:1,t:185,lv:20};kos(40);assert.equal(say(c),1);assert.equal(s.el.material.uniforms.uKat.value,1);kos(4000);assert.ok(s.el.visible);
 delete c.P.fx.aySaldiri;kos(12);assert.equal(say(c),1,'yumuşak söner');kos(20);assert.equal(say(c),0);assert.equal(c.me.kdElBuyu,null);
 c.P.fx.aySaldiri={ay:1,t:9,lv:5};kos(30);c.dead=true;kos(40);assert.equal(say(c),0)});
test('Enerji elden ayrılmaz; hızlı harekette yalnız kısa iz bırakır',()=>{
 for(const dt of [1/30,1/120]){const {c,kos}=kur();c.P.fx.aySaldiri={ay:1,t:99,lv:28};kos(40,dt);const s=c.me.kdElBuyu;assert.ok(!s.iz.visible);for(let i=0;i<60;i++){for(const b of Object.values(c.B)){b.position.z+=7*dt;b.updateMatrixWorld()}kos(1,dt)}const h=c.B.LeftHand.position;assert.ok(s.el.position.distanceTo(h)<.12);assert.ok(s.iz.visible&&s.kay.length()<=.2801)}});
test('Baş üstündeki küre yalnız harekette, bırakma anında en güçlü',()=>{
 const {c,kos}=kur();const kl={time:0,getClip:()=>({name:'kd_magic_aysaldiri'})};c.me.an.cur=kl;c.me.kdCeLv=34;const g=t=>{kl.time=t;kos(1);const s=c.me.kdElBuyu;return s?.bas.visible?s.bas.material.uniforms.uG.value:0};assert.equal(g(.1),0);const a=g(.3),b=g(.56),d=g(.9);assert.ok(b>a&&b>d&&b>.9);assert.equal(g(1.12),0)});
test('Karede yeni nesne ve gerçek ışık yok; ayarlar penceresinde küçültme yok',()=>{
 const k=el.slice(el.indexOf('function kdElTick'),el.indexOf('{const o=kdTickBlessing'));assert.ok(!/new THREE\./.test(k));assert.ok(!/PointLight|TorusGeometry|SphereGeometry/.test(el));assert.match(ui,/if\(w\.id==='wAyar'\)w\.classList\.remove\('kd-kucuk'\);else\{/)});
